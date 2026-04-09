import mongoose from "mongoose";
import Collector from "../../models/collectorModel.js";
import User from "../../models/userModel.js";


export const getProfile = async (req, res) => {
    try {
        //check if request user is exist
        if (!req.user || !req.user.id) {
            return res.status(401).json({
                message: "Unauthorized. Please login!"
            });
        }

        const userId = req.user.id;

        if (!userId) {
            return res.status(404).json({
                message: "User not found!"
            });
        }

        const collectorId = await Collector.findOne({ user: userId});

         if (!collectorId) {
            return res.status(403).json({
                message: "Not authorized as collector"
            });
        }

        const profileRecord = await Collector.aggregate([
            {
                $match: {
                    _id: new mongoose.Types.ObjectId(collectorId._id),
                }
            },
            {
                $lookup: {
                    from: "users",
                    localField: "user",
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
            {
                $lookup: {
                    from: "trucks",
                    localField: "assignedTruck",
                    foreignField: "_id",
                    as: "assignedTruck"
                }
            },
            {
                $unwind: {
                    path: "$assignedTruck",
                    preserveNullAndEmptyArrays: true
                }
            },
            {
                $project: {
                    fullname: {
                        $trim: {
                            input: {
                                $concat: [
                                    { $ifNull: ["$user.firstName", ""]}, " ",
                                    { $ifNull: ["$user.lastName", ""]}
                                ]
                            }
                        }
                    },
                    email: "$user.email",
                    phone: "$user.phone",
                    truckDetails: {
                        truckNumber: "$assignedTruck.truckNumber",
                        plateNumber: "$assignedTruck.plateNumber",
                    },
                    assignedTruck: {
                        $trim: {
                            input: {
                                $concat: [
                                    { $ifNull: ["$assignedTruck.truckNumber", ""]}, " - ",
                                    { $ifNull: ["$assignedTruck.plateNumber", ""]}
                                ]
                            }
                        }
                    },
                }
            }
        ]);

        res.status(200).json({
            success: true,
            data: profileRecord 
        });
    } catch (error) {
        return res.status(500).json({ 
            success: false,
            message: error.message || "Server Error!"
        });
    }
};

export const updateProfile = async (req, res) => {
    try { 
         if (!req.user || !req.user.id) {
            return res.status(401).json({
                message: "Unauthorized. Please login!"
            });
        }

        const userId = req.user.id;
    
        const user = await User.findOne({ _id: userId}).select("-password");
       
        const { phone } = req.body;

        if (user.phone === phone) {
            return res.status(200).json({
                message: "No changes detected. Phone number is already the same."
            });
        }
        //update only if has value
        if ( phone ) user.phone = phone;

        await user.save()

        res.status(200).json({
            success: true,
            message: "Profile updated successfully!",
            data: {phone: user.phone}
        });

    } catch (error) {
        return res.status(500).json({
            success: false,
            message: error.message || "Server errror!"
        });
    }
};