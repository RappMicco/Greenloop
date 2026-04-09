import mongoose from "mongoose";
import PickupRequest from "../../models/pickupRequestModel.js";
import Collector from "../../models/collectorModel.js";


//get today assigned pickup
    const todayStartDate = new Date();
    todayStartDate.setHours(0, 0, 0, 0); //start to 00:00

    const todayEndDate = new Date();
    todayEndDate.setHours(23, 59, 59, 999); //end to 23:59


//fetch status "enroute"
export const fecthEnRouteRecord = async (req, res) => {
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

        const recordRequestOfCollector = await PickupRequest.aggregate([
            {
                $match: {
                    assignedCollector: new mongoose.Types.ObjectId(collectorId._id),
                 // preferredPickupDate: {
                //         $gte: todayStartDate,
                //         $lte: todayEndDate
                //     },
                    status: "en_route"
                },
            },
            //resident user data
            {
                $lookup: {
                    from: "residents",
                    localField: "resident",
                    foreignField: "_id",
                    as: "resident"
                }
            },
            {
                $unwind: {
                    path: "$resident",
                    preserveNullAndEmptyArrays: true
                }
            },
            //resident user data
            {
                $lookup: {
                    from: "users",
                    localField: "resident.user",
                    foreignField: "_id",
                    as: "user"
                }
            },
            {
                $unwind:  {
                    path: "$user",
                    preserveNullAndEmptyArrays: true
                }
            },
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
                    notes: 1,
                    status: 1,
                    residentLocation: "$resident.location",
                    residentAddress: "$resident.address",
                    residentUserId: "$resident.user",
                    notes: 1,
                    dropOfflocation: "$dropOffArea.location"
                }
            }

        ]);

        //count the assignedPickups
        res.status(200).json({
            success: true,
            data: recordRequestOfCollector,
        });


    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message || "Server error!"
        });
    };
};