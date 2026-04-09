import mongoose from "mongoose";
import bcrypt from "bcrypt";

import User from "../../models/userModel.js";
import Collector from "../../models/collectorModel.js";
import Truck from "../../models/truckModel.js";
import PickupRequest from "../../models/pickupRequestModel.js";

const isLGU = (req) => req.user?.role === "lgu";

// CREATE COLLECTOR
export const createCollector = async (req, res) => {
  try {
    if (!isLGU(req)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const { firstName, lastName, email, password, phone, truckId } = req.body;

    if (!firstName || !lastName || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "First name, last name, email, and password are required",
      });
    }

    if (truckId && !mongoose.Types.ObjectId.isValid(truckId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid truck ID",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "Email already exists",
      });
    }

    let truck = null;

    if (truckId) {
      truck = await Truck.findById(truckId);

      if (!truck) {
        return res.status(404).json({
          success: false,
          message: "Truck not found",
        });
      }

      if (truck.status !== "available") {
        return res.status(400).json({
          success: false,
          message: "Selected truck is not available",
        });
      }

      if (truck.assignedCollector) {
        return res.status(400).json({
          success: false,
          message: "Truck is already assigned to another collector",
        });
      }
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      phone: phone?.trim() || "",
      role: "collector",
      isVerified: true,
    });

    const collector = await Collector.create({
      user: user._id,
      assignedTruck: truck ? truck._id : null,
      isActive: true,
    });

    if (truck) {
      truck.assignedCollector = collector._id;
      truck.status = "in_use";
      await truck.save();
    }

    const createdCollector = await Collector.findById(collector._id)
      .populate("user", "firstName lastName email phone role")
      .populate("assignedTruck", "truckNumber plateNumber status capacity");

    res.status(201).json({
      success: true,
      message: "Collector created successfully",
      data: createdCollector,
    });
  } catch (error) {
    console.error("Error creating collector:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// GET ALL COLLECTORS
export const getAllCollectors = async (req, res) => {
  try {
    const collectors = await Collector.find()
      .populate("user", "firstName lastName email phone role isVerified")
      .populate("assignedTruck", "truckNumber plateNumber status capacity")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: collectors.length,
      data: collectors,
    });
  } catch (error) {
    console.error("Error fetching collectors:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET COLLECTOR BY ID
export const getCollectorById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid collector ID",
      });
    }

    const collector = await Collector.findById(id)
      .populate("user", "firstName lastName email phone role isVerified")
      .populate("assignedTruck", "truckNumber plateNumber status capacity");

    if (!collector) {
      return res.status(404).json({
        success: false,
        message: "Collector not found",
      });
    }

    res.status(200).json({
      success: true,
      data: collector,
    });
  } catch (error) {
    console.error("Error fetching collector:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


// UPDATE COLLECTOR STATUS
export const updateCollectorStatus = async (req, res) => {
  try {
    if (!isLGU(req)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid collector ID",
      });
    }

    const collector = await Collector.findById(id);

    if (!collector) {
      return res.status(404).json({
        success: false,
        message: "Collector not found",
      });
    }

    // Toggle automatically based on current DB value
    const nextIsActive = !collector.isActive;

    // If deactivating collector, free assigned truck
    if (!nextIsActive && collector.assignedTruck) {
      const truck = await Truck.findById(collector.assignedTruck);

      if (truck) {
        truck.assignedCollector = null;
        truck.status = "available";
        await truck.save();
      }

      collector.assignedTruck = null;
    }

    collector.isActive = nextIsActive;
    await collector.save();

    const updatedCollector = await Collector.findById(id)
      .populate("user", "firstName lastName email phone role isVerified")
      .populate("assignedTruck", "truckNumber plateNumber status capacity");

    return res.status(200).json({
      success: true,
      message: `Collector ${
        nextIsActive ? "activated" : "deactivated"
      } successfully`,
      data: updatedCollector,
    });
  } catch (error) {
    console.error("Error updating collector status:", error);
    return res.status(500).json({
      success: false,
      message: "Failed to update collector status",
      error: error.message,
    });
  }
};

// UPDATE COLLECTOR PROFILE
export const updateCollectorProfile = async (req, res) => {
  try {
    if (!isLGU(req)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const { id } = req.params;
    const { firstName, lastName, email, phone, password } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid collector ID",
      });
    }

    const collector = await Collector.findById(id);

    if (!collector) {
      return res.status(404).json({
        success: false,
        message: "Collector not found",
      });
    }

    const user = await User.findById(collector.user);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "Linked user account not found",
      });
    }

    // Changed Email, must check if email is used by others
    if (email && email.trim().toLowerCase() !== user.email) {
      const normalizedEmail = email.trim().toLowerCase();

      const existingUser = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: user._id },
      });

      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: "Email already exists",
        });
      }

      user.email = normalizedEmail;
    }

    if (firstName !== undefined) user.firstName = firstName.trim();
    if (lastName !== undefined) user.lastName = lastName.trim();
    if (phone !== undefined) user.phone = phone?.trim() || "";

    if (password) {
      user.password = await bcrypt.hash(password, 10);
    }

    await user.save();

    const updatedCollector = await Collector.findById(id)
      .populate("user", "firstName lastName email phone role isVerified")
      .populate("assignedTruck", "truckNumber plateNumber status capacity");

    res.status(200).json({
      success: true,
      message: "Collector profile updated successfully",
      data: updatedCollector,
    });
  } catch (error) {
    console.error("Error updating collector profile:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// ASSIGN or RE_ASSIGN A TRUCK TO A COLLECTOR
export const assignTruckToCollector = async (req, res) => {
  try {
    if (!isLGU(req)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const { id } = req.params; // collector id
    const { truckId } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid collector ID",
      });
    }

    if (!truckId || !mongoose.Types.ObjectId.isValid(truckId)) {
      return res.status(400).json({
        success: false,
        message: "Valid truckId is required",
      });
    }

    const collector = await Collector.findById(id);

    if (!collector) {
      return res.status(404).json({
        success: false,
        message: "Collector not found",
      });
    }

    if (!collector.isActive) {
      return res.status(400).json({
        success: false,
        message: "Cannot assign truck to an inactive collector",
      });
    }

    const truck = await Truck.findById(truckId);

    if (!truck) {
      return res.status(404).json({
        success: false,
        message: "Truck not found",
      });
    }

    // prevent reassigning the exact same truck
    if (
      collector.assignedTruck &&
      collector.assignedTruck.toString() === truck._id.toString()
    ) {
      return res.status(400).json({
        success: false,
        message: "This truck is already assigned to the collector",
      });
    }

    if (truck.status !== "available") {
      return res.status(400).json({
        success: false,
        message: "Only available trucks can be assigned",
      });
    }

    if (truck.assignedCollector) {
      return res.status(400).json({
        success: false,
        message: "Truck is already assigned to another collector",
      });
    }

    // If collector already has a truck, release the old one first
    if (collector.assignedTruck) {
      const oldTruck = await Truck.findById(collector.assignedTruck);

      if (oldTruck) {
        oldTruck.assignedCollector = null;
        oldTruck.status = "available";
        await oldTruck.save();
      }
    }

    collector.assignedTruck = truck._id;
    await collector.save();

    truck.assignedCollector = collector._id;
    truck.status = "in_use";
    await truck.save();

    // sync related pickup requests that are still editable before dispatch
    await PickupRequest.updateMany(
      {
        assignedCollector: collector._id,
        status: { $in: ["pending", "assigned"] },
      },
      {
        $set: {
          assignedTruck: truck._id,
        },
      }
    );

    const updatedCollector = await Collector.findById(id)
      .populate("user", "firstName lastName email phone role isVerified")
      .populate("assignedTruck", "truckNumber plateNumber status capacity");

    res.status(200).json({
      success: true,
      message: "Truck assigned to collector successfully",
      data: updatedCollector,
    });
  } catch (error) {
    console.error("Error assigning truck to collector:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// REMOVE ASSIGNED TRUCK TO A COLLECTOR
export const removeTruckFromCollector = async (req, res) => {
  try {
    if (!isLGU(req)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid collector ID",
      });
    }

    const collector = await Collector.findById(id);

    if (!collector) {
      return res.status(404).json({
        success: false,
        message: "Collector not found",
      });
    }

    if (!collector.assignedTruck) {
      return res.status(400).json({
        success: false,
        message: "Collector has no assigned truck",
      });
    }

    const truck = await Truck.findById(collector.assignedTruck);

    if (truck) {
      truck.assignedCollector = null;
      truck.status = "available";
      await truck.save();
    }

    collector.assignedTruck = null;
    await collector.save();

    const updatedCollector = await Collector.findById(id)
      .populate("user", "firstName lastName email phone role isVerified")
      .populate("assignedTruck", "truckNumber plateNumber status capacity");

    res.status(200).json({
      success: true,
      message: "Truck removed from collector successfully",
      data: updatedCollector,
    });
  } catch (error) {
    console.error("Error removing truck from collector:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};