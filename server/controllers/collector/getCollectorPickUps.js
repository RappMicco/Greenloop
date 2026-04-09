import mongoose from "mongoose";
import PickupRequest from "../../models/pickupRequestModel.js";
import Collector from "../../models/collectorModel.js";
import Resident from "../../models/residentModel.js";
import { getIO } from "../../utils/socket.js";

//get today assigned pickup
    const todayStartDate = new Date();
    todayStartDate.setUTCHours(0, 0, 0, 0); //start to 00:00

    const todayEndDate = new Date();
    todayEndDate.setUTCHours(23, 59, 59, 999); //end to 23:59


//view all records of collector
export const getCollectorPickups = async (req, res) => {
    try {
        //check if request user is exist
        if (!req.user || !req.user.id) {
            return res.status(401).json({
                message: "Unauthorized. Please login!"
            });
        }

        const userId = req.user.id;
           
        const collectorId = await Collector.findOne({ user: userId});

        if (!collectorId) {
            return res.status(403).json({
                message: "Not authorized as collector"
            });
        }
        //assigned pickups query where status === "assigned"
        const assignedPickups = await PickupRequest.aggregate([
            //WHERE or FILTER
            {
                $match: {
                assignedCollector: new mongoose.Types.ObjectId(collectorId._id),
                // preferredPickupDate: {
                //         $gte: todayStartDate,
                //         $lte: todayEndDate
                //     }
                },
            },

            //join resident
            {
                $lookup: {
                    from: "residents",
                    localField: "resident",
                    foreignField: "_id",
                    as: "resident"
                }
            },
            {
                $unwind: "$resident"
            },

            // join to user
            {
                $lookup: {
                    from: "users",
                    localField: "resident.user",
                    foreignField: "_id",
                    as: "user"
                }
            },
            {
                $unwind: {
                    path: "$user",
                    preserveNullAndEmptyArrays: true
                }
            },

            //join to trucks
            {
                $lookup: {
                    from: "trucks",
                    localField: "assignedTruck",
                    foreignField: "_id",
                    as: "truck"
                }
            },
            {
                $unwind: {
                    path: "$truck",
                    preserveNullAndEmptyArrays: true
                }
            },
            // drop-off
            {
                $lookup: {
                    from: "dropoffareas",
                    localField: "dropOffArea",
                    foreignField: "_id",
                    as: "dropOffArea",
                }
            },
            {
                $unwind: {
                    path: "$dropOffArea",
                    preserveNullAndEmptyArrays: true
                }
            },
            //Output
            {
                $project: {
                    fullName: {
                        $trim: {
                            input: {
                                $concat: [
                                    { $ifNull: ["$user.firstName", ""]}, " ",
                                    { $ifNull: ["$user.lastName", ""]}
                                ]
                            }
                        }
                    },
                    dropOffArea: {
                        $trim: {
                            input: {
                                $concat: [
                            { $ifNull: ["$dropOffArea.address", ""]}, " ",
                            "Brgy. ","$dropOffArea.barangay", ", ",
                            "$dropOffArea.municipality", ", ",
                            "$dropOffArea.province"
                        ]
                            },
                        },
                        
                    },
                    wasteType: 1,
                    pickupMode: 1,
                    pickupAddress: 1,
                    preferredPickupDate: 1,
                    pickupDateTime: {
                        $concat: [
                                {
                                    $ifNull: [
                                        {
                                        $dateToString: {
                                            format: "%m/%d/%Y",
                                            date: "$preferredPickupDate"
                                        }
                                        },
                                        ""
                                    ]
                                },
                                " ",
                                { $ifNull: ["$preferredPickupTime", ""] }
                            ]
                    },
                    preferredPickupTime: 1,
                    status: 1,
                }
            }
        ]);

        if (!assignedPickups) {
            return res.status(200).json({
                success: true,
                data: [],
                message: "No assigned pickups!"
            });
        }
        //count the assignedPickups
        res.status(200).json({
            success: true,
            data: assignedPickups,
            message: assignedPickups.length ? 
            "You have assigned garbage pickups." :
            "No assigned garbage pickups for today."
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message || "Server Error!"
        });
    }
};

// Dashboard
export const collectorDashBoard = async (req, res) => {
  try {
    // check auth
    if (!req.user || !req.user.id) {
      return res.status(401).json({
        message: "Unauthorized. Please login!",
      });
    }

    const userId = req.user.id;

    // get collector
    const collector = await Collector.findOne({ user: userId });

    if (!collector) {
      return res.status(403).json({
        message: "Not authorized as collector",
      });
    }

    const todayStartDate = new Date();
    todayStartDate.setHours(0, 0, 0, 0);

    const todayEndDate = new Date();
    todayEndDate.setHours(23, 59, 59, 999);

    const resultZero = {
      total: 0,
      assigned: 0,
      en_route: 0,
      completed: 0,
      cancelled: 0,
    };

    const stats = await PickupRequest.aggregate([
  {
    $match: {
      assignedCollector: collector._id
    }
  },
  {
    $group: {
      _id: null,

      total: {
        $sum: {
          $cond: [
            {
              $or: [
                {
                  $and: [
                    { $ne: ["$status", "completed"] },
                    { $gte: ["$preferredPickupDate", todayStartDate] },
                    { $lte: ["$preferredPickupDate", todayEndDate] }
                  ]
                },
                {
                  $and: [
                    { $eq: ["$status", "completed"] },
                    { $gte: ["$completedAt", todayStartDate] },
                    { $lte: ["$completedAt", todayEndDate] }
                  ]
                }
              ]
            },
            1,
            0
          ]
        }
      },
    // total assigned
      assigned: {
        $sum: {
          $cond: [ 
                { $eq: ["$status", "assigned"] }, 
            1,
            0
          ]
        }
      },
    //   total enroute
      en_route: {
        $sum: {
          $cond: [
            {
              $and: [
                { $eq: ["$status", "en_route"] },
                { $gte: ["$preferredPickupDate", todayStartDate] },
                { $lte: ["$preferredPickupDate", todayEndDate] }
              ]
            },
            1,
            0
          ]
        }
      },
    //   completed request
      completed: {
        $sum: {
          $cond: [
            {
              $and: [
                { $eq: ["$status", "completed"] },
                { $gte: ["$completedAt", todayStartDate] },
                { $lte: ["$completedAt", todayEndDate] }
              ]
            },
            1,
            0
          ]
        }
      },
    }
  },
  {
    $project: { _id: 0 }
  }
]);

    res.status(200).json({
      success: true,
      data: stats[0] || resultZero,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || "Server error!",
    });
  }
};

//View specific assigned task / request 
export const viewPickupRequestDetails = async (req, res) => {
    try {

        const pickupRequestId = req.params.id;

        const requestDetails = await PickupRequest.aggregate([
            {
                $match: {
                    _id: new mongoose.Types.ObjectId(pickupRequestId),
                    
                }
            },
            {
                $lookup: {
                    from: "residents",
                    localField: "resident",
                    foreignField: "_id",
                    as: "residentAddress"
                }
            },
            {
                $unwind: {
                    path:"$residentAddress",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $lookup: {
                    from: "users",
                    localField: "residentAddress.user",
                    foreignField: "_id",
                    as: "user"
                }
            },
            {
                $unwind: {
                    path:"$user",
                    preserveNullAndEmptyArrays: true
                }
            },
              // drop-off
            {
                $lookup: {
                    from: "dropoffareas",
                    localField: "dropOffArea",
                    foreignField: "_id",
                    as: "dropOffArea",
                }
            },
            {
                $unwind: {
                    path: "$dropOffArea",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $project: {
                    fullName: {
                        $trim: {
                            input: {
                                $concat: [
                                    { $ifNull: ["$user.firstName", ""]}, " ",
                                    { $ifNull: ["$user.lastName", ""]}
                                ]
                            }
                        }
                    },
                    status: 1,
                    wasteType: 1,
                    pickupMode: 1,
                    pickupAddress: 1,
                    preferredPickupDate: 1,
                    preferredPickupTime: 1,
                    dropOffArea: {
                        $trim: {
                            input: {
                                $concat: [
                            { $ifNull: ["$dropOffArea.address", ""]}, " ",
                            "Brgy. ","$dropOffArea.barangay", ", ",
                            "$dropOffArea.municipality", ", ",
                            "$dropOffArea.province"
                        ]
                            },
                        },
                        
                    },
                    residentLocation: "$residentAddress.location",
                    notes: 1,
                    dropOfflocation: "$dropOffArea.location"
                }
            }
        ]);
        //

        if (!requestDetails || requestDetails.length === 0) {
            return res.status(404).json({
                success: false,
                message: "Request not found!"
            });
        }
        res.status(200).json({
            success: true,
            data: requestDetails[0]  
        });


    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || "Server Error!"
        });
    }
};
//update status to EN_ROUTE
export const updatePickupStatusEnRoute = async (req, res) => {
    try {
        const requestId = req.params.id;

        const requestRecord = await PickupRequest.findById(requestId);

        if (!requestRecord) {
            return res.status(404).json({
                message: "Request not found!"
            });
        }

        requestRecord.status = "en_route";
        await requestRecord.save();

        try {
            const io = getIO();
            const [resident, collector] = await Promise.all([
                Resident.findById(requestRecord.resident, "user"),
                Collector.findById(requestRecord.assignedCollector, "user"),
            ]);
            io.to("lgu").emit("pickup:updated", { pickupId: requestId });
            if (resident?.user) io.to(`resident:${resident.user}`).emit("pickup:updated", { pickupId: requestId });
            if (collector?.user) io.to(`collector:${collector.user}`).emit("pickup:updated", { pickupId: requestId });
        } catch {}

        res.status(200).json({
            message: "Status updated successfully!",
            data: requestRecord
        });


    } catch (error) {
        return res.status(500).json({
            message: "Unable to update the status. Please try again!"
        });
    }
};