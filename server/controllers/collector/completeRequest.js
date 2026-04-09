import PickupRequest from "../../models/pickupRequestModel.js";
import Resident from "../../models/residentModel.js";
import Collector from "../../models/collectorModel.js";
import cloudinary from "../../configs/cloudinary.js";
import { getIO } from "../../utils/socket.js";

export const completeRequest = async (req, res) => {
    try {
        const requestId = req.params.id;

        const requestRecord = await PickupRequest.findById(requestId);
        
        if (!requestRecord) {
            return res.status(404).json({
                message: "Request not found!",
            });
        }

        //only en_route will update
        if (requestRecord.status !== "en_route") {
            return res.status(400).json({
                message: "Only en_route request can be completed!"
            });
        }

        //error-handling for proof image 
        if (!req.file) {
            return res.status(400).json({
                message: "Upload failed. Please retake the image!"
            });
        }

        //delete old image (to replace)
        if (requestRecord.proofOfPickup?.publicId) {
            try {
                await cloudinary.uploader.destroy(
                    requestRecord.proofOfPickup.publicId
                );
            } catch (error) {
                console.warn("Old image delete failed:", error.message);
            }
        }

        //save new image
        requestRecord.proofOfPickup = { 
            url: req.file.path,           //cloudinary URL
            publicId: req.file.filename, //cloudinary public_id
        };

        requestRecord.status = "completed";
        requestRecord.completedAt = Date.now();

        await requestRecord.save();

        await Resident.findByIdAndUpdate(requestRecord.resident, { $inc: { points: 10 } });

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

        return res.status(200).json({
            message: "Request completed successfully!",
            data: requestRecord
        });

    } catch (error) {
        return res.status(500).json({
            message: "Failed to complete request!",
            error: error.message
        });
    }
};