import mongoose from "mongoose";
import Truck from "../../models/truckModel.js";
import Collector from "../../models/collectorModel.js";

const isLGU = (req) => req.user?.role === "lgu";

// CREATE / ADD TRUCK
export const createTruck = async (req, res) => {
  try {
    if (!isLGU(req)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    let { plateNumber, truckNumber, capacity, status } = req.body;

    if (!plateNumber || !truckNumber) {
      return res.status(400).json({
        success: false,
        message: "Plate number and truck number are required",
      });
    }

    // normalize inputs
    plateNumber = plateNumber.trim().toUpperCase();
    truckNumber = truckNumber.trim();

    const existingTruck = await Truck.findOne({
      $or: [{ plateNumber }, { truckNumber }],
    });

    if (existingTruck) {
      return res.status(400).json({
        success: false,
        message: "Truck with this plate number or truck number already exists",
      });
    }

    const truck = await Truck.create({
      plateNumber,
      truckNumber,
      capacity: capacity || null,
      status: status || "available",
      assignedCollector: null,
    });

    res.status(201).json({
      success: true,
      message: "Truck created successfully",
      data: truck,
    });
  } catch (error) {
    console.error("Error creating truck:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET ALL TRUCKS
export const getAllTrucks = async (req, res) => {
  try {
    const trucks = await Truck.find()
      .populate({
        path: "assignedCollector",
        populate: {
          path: "user",
          select: "firstName lastName email phone",
        },
      })
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: trucks.length,
      data: trucks,
    });
  } catch (error) {
    console.error("Error fetching trucks:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET TRUCK BY ID
export const getTruckById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid truck ID",
      });
    }

    const truck = await Truck.findById(id).populate({
      path: "assignedCollector",
      populate: {
        path: "user",
        select: "firstName lastName email phone",
      },
    });

    if (!truck) {
      return res.status(404).json({
        success: false,
        message: "Truck not found",
      });
    }

    res.status(200).json({
      success: true,
      data: truck,
    });
  } catch (error) {
    console.error("Error fetching truck:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// GET AVAILABLE TRUCKS
export const getAvailableTrucks = async (req, res) => {
  try {
    const trucks = await Truck.find({
      status: "available",
      assignedCollector: null,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: trucks.length,
      data: trucks,
    });
  } catch (error) {
    console.error("Error fetching available trucks:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE TRUCK STATUS
export const updateTruckStatus = async (req, res) => {
  try {
    if (!isLGU(req)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const { id } = req.params;
    const { status } = req.body;

    const allowedStatuses = ["available", "in_use", "maintenance"];

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid truck ID",
      });
    }

    if (!status || !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid truck status",
      });
    }

    const truck = await Truck.findById(id);

    if (!truck) {
      return res.status(404).json({
        success: false,
        message: "Truck not found",
      });
    }

    // MAINTENANCE
    if (status === "maintenance") {
      if (truck.assignedCollector) {
        const collector = await Collector.findById(truck.assignedCollector);

        if (collector) {
          collector.assignedTruck = null;
          await collector.save();
        }
      }

      truck.assignedCollector = null;
      truck.status = "maintenance";
      await truck.save();

      return res.status(200).json({
        success: true,
        message: "Truck moved to maintenance and unassigned from collector",
        data: truck,
      });
    }

    // AVAILABLE
    if (status === "available") {
      if (truck.assignedCollector) {
        const collector = await Collector.findById(truck.assignedCollector);

        if (collector) {
          collector.assignedTruck = null;
          await collector.save();
        }
      }

      truck.assignedCollector = null;
      truck.status = "available";
      await truck.save();

      return res.status(200).json({
        success: true,
        message: "Truck marked as available and unassigned from collector",
        data: truck,
      });
    }

    // IN USE
    if (status === "in_use" && !truck.assignedCollector) {
      return res.status(400).json({
        success: false,
        message: "Cannot set truck to in_use without an assigned collector",
      });
    }

    truck.status = status;
    await truck.save();

    res.status(200).json({
      success: true,
      message: "Truck status updated successfully",
      data: truck,
    });
  } catch (error) {
    console.error("Error updating truck status:", error);
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// UPDATE TRUCK DETAILS + STATUS (Truck Management only)
export const updateTruckDetails = async (req, res) => {
  try {
    if (!isLGU(req)) {
      return res.status(403).json({
        success: false,
        message: "Access denied",
      });
    }

    const { id } = req.params;
    let { truckNumber, plateNumber, status } = req.body; // ADDED: accept optional truckNumber, plateNumber, and status

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid truck ID",
      });
    }

    const truck = await Truck.findById(id);

    if (!truck) {
      return res.status(404).json({
        success: false,
        message: "Truck not found",
      });
    }

    // ADDED: normalize optional inputs
    if (typeof truckNumber === "string") {
      truckNumber = truckNumber.trim();
    }

    if (typeof plateNumber === "string") {
      plateNumber = plateNumber.trim().toUpperCase();
    }

    if (typeof status === "string") {
      status = status.trim().toLowerCase();
    }

    // ADDED: only allow available or maintenance in this controller
    const allowedStatuses = ["available", "maintenance"];

    if (status && !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid truck status. Only available or maintenance is allowed.",
      });
    }

    // ADDED: build duplicate check only for non-empty provided fields
    const duplicateConditions = [];

    if (truckNumber && truckNumber !== truck.truckNumber) {
      duplicateConditions.push({ truckNumber });
    }

    if (plateNumber && plateNumber !== truck.plateNumber) {
      duplicateConditions.push({ plateNumber });
    }

    // ADDED: only check duplicates if there are fields to validate
    if (duplicateConditions.length > 0) {
      const duplicateTruck = await Truck.findOne({
        _id: { $ne: id },
        $or: duplicateConditions,
      });

      if (duplicateTruck) {
        return res.status(400).json({
          success: false,
          message: "Truck number or plate number already exists",
        });
      }
    }

    // CHANGED: only update fields if they are not empty
    if (truckNumber) {
      truck.truckNumber = truckNumber;
    }

    if (plateNumber) {
      truck.plateNumber = plateNumber;
    }

    // ADDED: update status only if provided
    if (status) {
      // ADDED: if changing to maintenance or available, unassign collector safely
      if (truck.assignedCollector) {
        const collector = await Collector.findById(truck.assignedCollector);

        if (collector) {
          collector.assignedTruck = null;
          await collector.save();
        }

        truck.assignedCollector = null; // ADDED
      }

      truck.status = status;
    }

    await truck.save();

    // ADDED: populate assignedCollector before returning response
    const updatedTruck = await Truck.findById(truck._id).populate({
      path: "assignedCollector",
      populate: {
        path: "user",
        select: "firstName lastName email phone",
      },
    });

    return res.status(200).json({
      success: true,
      message: "Truck details updated successfully",
      data: updatedTruck,
    });
  } catch (error) {
    console.error("Error updating truck details and status:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};