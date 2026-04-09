import mongoose from "mongoose";
import PickupRequest from "../../models/pickupRequestModel.js";
import "../../models/userModel.js";
import "../../models/collectorModel.js";
import "../../models/truckModel.js";
import Collector from "../../models/collectorModel.js";
import "../../models/residentModel.js";
import Payment from "../../models/paymentModel.js";
import { getIO } from "../../utils/socket.js";

const isLGU = (req) => req.user?.role === "lgu";

// ADDED: helper to format current billing month as YYYY-MM
const getBillingMonth = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${year}-${month}`;
};

// GET ALL REQUESTS
export const getAllPickupRequests = async (req, res) => {
  try {
    const { status, wasteType } = req.query;

    const allowedStatuses = [
      "pending",
      "assigned",
      "en_route",
      "completed",
      "cancelled",
    ];

    const allowedWasteTypes = [
      "general",
      "recyclable",
      "organic",
      "hazardous",
    ];

    const filter = {};

    if (status) {
      if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid status value",
        });
      }

      filter.status = status;
    }

    if (wasteType) {
      if (!allowedWasteTypes.includes(wasteType)) {
        return res.status(400).json({
          success: false,
          message: "Invalid waste type value",
        });
      }

      filter.wasteType = wasteType;
    }

    const pickupRequests = await PickupRequest.find(filter)
      .populate({
        path: "resident",
        populate: {
          path: "user",
          select: "firstName lastName email phone",
        },
      })
      .populate({
        path: "assignedCollector",
        populate: {
          path: "user",
          select: "firstName lastName email phone",
        },
      })
      .populate("assignedTruck", "truckNumber plateNumber status")
      .sort({ createdAt: -1 });

    // CHANGED : get current date/time for active payment checking
    const now = new Date();

    // CHANGED : find all paid payments first
    // IMPORTANT: do not rely only on billingMonth because payment should stay valid for 30 days
    const paidPayments = await Payment.find({
      status: "paid",
    }).select("resident paidAt expiresAt createdAt");

    // ADDED: helper to compute active expiry safely
    // Uses expiresAt if available, otherwise falls back to paidAt + 30 days
    const getEffectiveExpiryDate = (payment) => {
      if (!payment) return null;

      if (payment.expiresAt) {
        return new Date(payment.expiresAt);
      }

      if (payment.paidAt) {
        const expiresAt = new Date(payment.paidAt);
        expiresAt.setDate(expiresAt.getDate() + 30);
        return expiresAt;
      }

      return null;
    };

    // ADDED: create fast lookup set of resident IDs with still-active payments
    const paidResidentIds = new Set(
      paidPayments
        .filter((payment) => {
          if (!payment.resident) return false;

          const expiryDate = getEffectiveExpiryDate(payment);
          return expiryDate && expiryDate > now;
        })
        .map((payment) => payment.resident.toString())
    );

    // ADDED: attach computed payment priority fields to each pickup request
    const pickupRequestsWithPriority = pickupRequests.map((request) => {
      const residentId = request?.resident?._id?.toString();

      const isPriority = residentId
        ? paidResidentIds.has(residentId)
        : false;

      return {
        ...request.toObject(),
        isPriority,
        paymentStatus: isPriority ? "paid" : "unpaid",
      };
    });

    // ADDED: sort paid/priority requests first, then newest first
    pickupRequestsWithPriority.sort((a, b) => {
      if (a.isPriority !== b.isPriority) {
        return a.isPriority ? -1 : 1;
      }

      return new Date(b.createdAt) - new Date(a.createdAt);
    });

    res.status(200).json({
      success: true,
      count: pickupRequestsWithPriority.length,
      data: pickupRequestsWithPriority,
    });
  } catch (error) {
    console.error("Error fetching pickup requests:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET REQUEST BY ID
export const getPickupRequestById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid pickup request ID",
      });
    }

    const pickupRequest = await PickupRequest.findById(id)
      .populate({
        path: "resident",
        populate: {
          path: "user",
          select: "firstName lastName email phone",
        },
      })
      .populate({
        path: "assignedCollector",
        populate: {
          path: "user",
          select: "firstName lastName email phone",
        },
      })
      .populate("assignedTruck", "truckNumber plateNumber status");

    if (!pickupRequest) {
      return res.status(404).json({
        success: false,
        message: "Pickup request not found",
      });
    }

    res.status(200).json({
      success: true,
      data: pickupRequest,
    });
  } catch (error) {
    console.error("Error fetching pickup request:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ASSIGN COLLECTOR TO A REQUEST
export const assignCollectorToPickupRequest = async (req, res) => {
  try {
    // SAFE ROLE CHECK
    if (!isLGU(req)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const { id } = req.params;
    const { collectorId } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid pickup request ID",
      });
    }

    if (!collectorId || !mongoose.Types.ObjectId.isValid(collectorId)) {
      return res.status(400).json({
        success: false,
        message: "Valid collectorId is required",
      });
    }

    const pickupRequest = await PickupRequest.findById(id);

    if (!pickupRequest) {
      return res.status(404).json({
        success: false,
        message: "Pickup request not found",
      });
    }

    const collector = await Collector.findById(collectorId);

    if (!collector) {
      return res.status(404).json({
        success: false,
        message: "Collector not found",
      });
    }

    if (!collector.isActive) {
      return res.status(400).json({
        success: false,
        message: "Collector is inactive",
      });
    }

    if (!collector.assignedTruck) {
      return res.status(400).json({
        success: false,
        message: "Collector has no assigned truck",
      });
    }

    pickupRequest.assignedCollector = collector._id;
    pickupRequest.assignedTruck = collector.assignedTruck;
    pickupRequest.status = "assigned";
    pickupRequest.assignedAt = new Date();

    await pickupRequest.save();

    const updatedPickupRequest = await PickupRequest.findById(id)
      .populate({
        path: "resident",
        populate: {
          path: "user",
          select: "firstName lastName email phone",
        },
      })
      .populate({
        path: "assignedCollector",
        populate: {
          path: "user",
          select: "firstName lastName email phone",
        },
      })
      .populate("assignedTruck", "truckNumber plateNumber status");

    try {
      const io = getIO();
      const residentUserId = updatedPickupRequest.resident?.user?._id;
      io.to("lgu").emit("pickup:updated", { pickupId: id });
      io.to(`collector:${collector.user}`).emit("pickup:assigned", { pickupId: id });
      if (residentUserId) io.to(`resident:${residentUserId}`).emit("pickup:updated", { pickupId: id });
    } catch {}

    res.status(200).json({
      success: true,
      message: "Collector assigned successfully",
      data: updatedPickupRequest,
    });
  } catch (error) {
    console.error("Error assigning collector:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};