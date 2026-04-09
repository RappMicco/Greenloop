import PickupRequest from "../../models/pickupRequestModel.js";
import DropOffArea from "../../models/dropoffAreaModel.js";
import Collector from "../../models/collectorModel.js";
import { getIO } from "../../utils/socket.js";

// GET /api/resident/dropoff-areas
export const getDropOffAreas = async (req, res) => {
  try {
    const dropOffAreas = await DropOffArea.find({ status: "active" }).select(
      "name address barangay areaType location"
    );

    return res.status(200).json({
      message: "Drop-off areas retrieved successfully",
      dropOffAreas,
    });
  } catch (error) {
    console.error("Get drop-off areas error:", error);
    return res.status(500).json({
      message: "Server error while retrieving drop-off areas",
      error: error.message,
    });
  }
};

// GET /api/resident/pickup-requests/summary
export const getPickupRequestSummary = async (req, res) => {
  try {
    const [total, pending, assigned, en_route, completed, cancelled] = await Promise.all([
      PickupRequest.countDocuments({ resident: req.resident._id }),
      PickupRequest.countDocuments({ resident: req.resident._id, status: "pending" }),
      PickupRequest.countDocuments({ resident: req.resident._id, status: "assigned" }),
      PickupRequest.countDocuments({ resident: req.resident._id, status: "en_route" }),
      PickupRequest.countDocuments({ resident: req.resident._id, status: "completed" }),
      PickupRequest.countDocuments({ resident: req.resident._id, status: "cancelled" }),
    ]);

    return res.status(200).json({
      message: "Pickup request summary retrieved successfully",
      summary: { total, pending, assigned, en_route, completed, cancelled },
    });
  } catch (error) {
    console.error("Get pickup request summary error:", error);
    return res.status(500).json({
      message: "Server error while retrieving summary",
      error: error.message,
    });
  }
};

// POST /api/resident/pickup-requests
export const createPickupRequest = async (req, res) => {
  try {
    const {
      wasteType,
      pickupMode,
      dropOffArea,
      preferredPickupDate,
      preferredPickupTime,
      notes,
    } = req.body;

    const { street, barangay, city, province } = req.resident.address;

    if (!street && !barangay && !city && !province) {
      return res.status(400).json({
        message: "Please update your profile address before making a pickup request",
      });
    }

    const pickupAddress = [street, barangay, city, province]
      .filter(Boolean)
      .join(", ");

    const pickupRequest = await PickupRequest.create({
      resident: req.resident._id,
      wasteType,
      pickupMode,
      dropOffArea: dropOffArea || null,
      pickupAddress,
      location: {
        lat: req.body.location?.lat ?? req.resident.location?.lat ?? null,
        lng: req.body.location?.lng ?? req.resident.location?.lng ?? null,
      },
      preferredPickupDate: preferredPickupDate ?? null,
      preferredPickupTime: preferredPickupTime ?? null,
      notes: notes ?? null,
    });

    try { getIO().to("lgu").emit("pickup:new", { pickupId: pickupRequest._id }); } catch {}

    return res.status(201).json({
      message: "Pickup request created successfully",
      pickupRequest,
    });
  } catch (error) {
    console.error("Create pickup request error:", error);
    return res.status(500).json({
      message: "Server error while creating pickup request",
      error: error.message,
    });
  }
};

// GET /api/resident/pickup-requests
export const getMyPickupRequests = async (req, res) => {
  try {
    const pickupRequests = await PickupRequest.find({
      resident: req.resident._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      message: "Pickup requests retrieved successfully",
      pickupRequests,
    });
  } catch (error) {
    console.error("Get pickup requests error:", error);
    return res.status(500).json({
      message: "Server error while retrieving pickup requests",
      error: error.message,
    });
  }
};

// GET /api/resident/pickup-requests/:id
export const getPickupRequestById = async (req, res) => {
  try {
    const pickupRequest = await PickupRequest.findOne({
      _id: req.params.id,
      resident: req.resident._id,
    });

    if (!pickupRequest) {
      return res.status(404).json({
        message: "Pickup request not found",
      });
    }

    return res.status(200).json({
      message: "Pickup request retrieved successfully",
      pickupRequest,
    });
  } catch (error) {
    console.error("Get pickup request by ID error:", error);
    return res.status(500).json({
      message: "Server error while retrieving pickup request",
      error: error.message,
    });
  }
};

// PUT /api/resident/pickup-requests/:id
export const updatePickupRequest = async (req, res) => {
  try {
    const { wasteType, pickupMode, dropOffArea, preferredPickupDate, preferredPickupTime, notes } = req.body;

    const pickupRequest = await PickupRequest.findOne({
      _id: req.params.id,
      resident: req.resident._id,
    });

    if (!pickupRequest) {
      return res.status(404).json({
        message: "Pickup request not found",
      });
    }

    if (pickupRequest.status !== "pending") {
      return res.status(400).json({
        message: `Cannot edit a request that is already ${pickupRequest.status}`,
      });
    }

    pickupRequest.wasteType = wasteType ?? pickupRequest.wasteType;
    pickupRequest.pickupMode = pickupMode ?? pickupRequest.pickupMode;
    pickupRequest.dropOffArea = dropOffArea ?? pickupRequest.dropOffArea;
    pickupRequest.preferredPickupDate = preferredPickupDate ?? pickupRequest.preferredPickupDate;
    pickupRequest.preferredPickupTime = preferredPickupTime ?? pickupRequest.preferredPickupTime;
    pickupRequest.notes = notes ?? pickupRequest.notes;
    await pickupRequest.save();

    return res.status(200).json({
      message: "Pickup request updated successfully",
      pickupRequest,
    });
  } catch (error) {
    console.error("Update pickup request error:", error);
    return res.status(500).json({
      message: "Server error while updating pickup request",
      error: error.message,
    });
  }
};

// PUT /api/resident/pickup-requests/:id/cancel
export const cancelPickupRequest = async (req, res) => {
  try {
    const pickupRequest = await PickupRequest.findOne({
      _id: req.params.id,
      resident: req.resident._id,
    });

    if (!pickupRequest) {
      return res.status(404).json({
        message: "Pickup request not found",
      });
    }

    if (pickupRequest.status !== "pending") {
      return res.status(400).json({
        message: `Cannot cancel a request that is already ${pickupRequest.status}`,
      });
    }

    pickupRequest.status = "cancelled";
    await pickupRequest.save();

    return res.status(200).json({
      message: "Pickup request cancelled successfully",
      pickupRequest,
    });
  } catch (error) {
    console.error("Cancel pickup request error:", error);
    return res.status(500).json({
      message: "Server error while cancelling pickup request",
      error: error.message,
    });
  }
};

// PUT /api/resident/pickup-requests/:id/review
export const submitReview = async (req, res) => {
  try {
    const { confirmed, rating, comment } = req.body;

    const pickupRequest = await PickupRequest.findOne({
      _id: req.params.id,
      resident: req.resident._id,
    });

    if (!pickupRequest)
      return res.status(404).json({ message: "Pickup request not found." });

    if (pickupRequest.status !== "completed")
      return res.status(400).json({ message: "Only completed pickups can be reviewed." });

    if (pickupRequest.review?.reviewedAt)
      return res.status(400).json({ message: "You have already submitted a review for this pickup." });

    pickupRequest.review = {
      confirmed: confirmed ?? null,
      rating: rating ?? null,
      comment: comment?.trim() || null,
      reviewedAt: new Date(),
    };

    await pickupRequest.save();

    try {
      const io = getIO();
      io.to("lgu").emit("pickup:updated", { pickupId: pickupRequest._id });
      const collector = await Collector.findById(pickupRequest.assignedCollector, "user");
      if (collector?.user) io.to(`collector:${collector.user}`).emit("pickup:updated", { pickupId: pickupRequest._id });
    } catch {}

    return res.status(200).json({ message: "Review submitted.", pickupRequest });
  } catch (error) {
    return res.status(500).json({ message: "Server error while submitting review.", error: error.message });
  }
};
