import mongoose from "mongoose";
import PickupRequest from "../../models/pickupRequestModel.js";
import Collector from "../../models/collectorModel.js";


//fetch status "completed"
export const listOfAllCompletedRequest = async (req, res) => {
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
                    status: "completed"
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
                    fullAddress: {
                        $concat: [
                            "$resident.address.street", ", ",
                            "Brgy. ","$resident.address.barangay", ", ",
                            "$resident.address.city", ", ",
                            "$resident.address.province"
                        ]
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
                    completedAt: 1,
                    status: 1,
                    notes: 1,
                    proofOfPickup: 1,
                    review: 1,
                }
            }

        ]);

        //count the assignedPickups
        res.status(200).json({
            success: true,
            data: recordRequestOfCollector,
            count: recordRequestOfCollector.length
        });


    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message || "Server error!"
        });
    };
};