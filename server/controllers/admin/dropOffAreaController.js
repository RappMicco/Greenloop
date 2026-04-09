import mongoose from "mongoose";
import DropOffArea from "../../models/dropoffAreaModel.js";

// CREATE drop-off area
export const createDropOffArea = async (req, res) => {
  try {
    const {
      name,
      address,
      province,
      municipality,
      barangay,
      provinceCode,
      municipalityCode,
      barangayCode,
      location,
      areaType,
      status,
    } = req.body;

    if (!name || !province || !municipality || !barangay) {
      return res.status(400).json({
        success: false,
        message: "Name, province, municipality, and barangay are required",
      });
    }

    if (
      location?.lat === null ||
      location?.lat === undefined ||
      location?.lng === null ||
      location?.lng === undefined
    ) {
      return res.status(400).json({
        success: false,
        message: "Location pin is required",
      });
    }

    const existingArea = await DropOffArea.findOne({
      name: name.trim(),
      barangay: barangay.trim(),
      municipality: municipality?.trim() || "",
      province: province?.trim() || "",
    });

    if (existingArea) {
      return res.status(400).json({
        success: false,
        message: "Drop-off area already exists",
      });
    }

    const dropOffArea = await DropOffArea.create({
      name: name.trim(),
      address: address?.trim() || "",
      province: province?.trim() || "",
      municipality: municipality?.trim() || "",
      barangay: barangay.trim(),
      provinceCode: provinceCode?.trim() || "",
      municipalityCode: municipalityCode?.trim() || "",
      barangayCode: barangayCode?.trim() || "",
      location: {
        lat: Number(location.lat),
        lng: Number(location.lng),
      },
      areaType: areaType || "mrf",
      status: status || "active",
    });

    return res.status(201).json({
      success: true,
      message: "Drop-off area created successfully",
      data: dropOffArea,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to create drop-off area",
      error: error.message,
    });
  }
};

// GET all drop-off areas
export const getAllDropOffAreas = async (req, res) => {
  try {
    const { status, areaType, province, municipality, barangay, search } = req.query;

    const filter = {};

    if (status) filter.status = status;
    if (areaType) filter.areaType = areaType;
    if (province) filter.province = new RegExp(`^${province}$`, "i");
    if (municipality) filter.municipality = new RegExp(`^${municipality}$`, "i");
    if (barangay) filter.barangay = new RegExp(`^${barangay}$`, "i");

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { address: { $regex: search, $options: "i" } },
        { province: { $regex: search, $options: "i" } },
        { municipality: { $regex: search, $options: "i" } },
        { barangay: { $regex: search, $options: "i" } },
      ];
    }

    const dropOffAreas = await DropOffArea.find(filter).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: dropOffAreas.length,
      data: dropOffAreas,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch drop-off areas",
      error: error.message,
    });
  }
};

// GET single drop-off area
export const getDropOffAreaById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid drop-off area ID",
      });
    }

    const dropOffArea = await DropOffArea.findById(id);

    if (!dropOffArea) {
      return res.status(404).json({
        success: false,
        message: "Drop-off area not found",
      });
    }

    return res.status(200).json({
      success: true,
      data: dropOffArea,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch drop-off area",
      error: error.message,
    });
  }
};

// UPDATE drop-off area
export const updateDropOffArea = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      address,
      province,
      municipality,
      barangay,
      provinceCode,
      municipalityCode,
      barangayCode,
      location,
      areaType,
      status,
    } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid drop-off area ID",
      });
    }

    const dropOffArea = await DropOffArea.findById(id);

    if (!dropOffArea) {
      return res.status(404).json({
        success: false,
        message: "Drop-off area not found",
      });
    }

    if (name !== undefined) dropOffArea.name = name.trim();
    if (address !== undefined) dropOffArea.address = address.trim();
    if (province !== undefined) dropOffArea.province = province.trim();
    if (municipality !== undefined) dropOffArea.municipality = municipality.trim();
    if (barangay !== undefined) dropOffArea.barangay = barangay.trim();
    if (provinceCode !== undefined) dropOffArea.provinceCode = provinceCode.trim();
    if (municipalityCode !== undefined) dropOffArea.municipalityCode = municipalityCode.trim();
    if (barangayCode !== undefined) dropOffArea.barangayCode = barangayCode.trim();
    if (areaType !== undefined) dropOffArea.areaType = areaType;
    if (status !== undefined) dropOffArea.status = status;

    if (location) {
      if (
        location.lat === null ||
        location.lat === undefined ||
        location.lng === null ||
        location.lng === undefined
      ) {
        return res.status(400).json({
          success: false,
          message: "Location pin is required",
        });
      }

      dropOffArea.location = {
        lat: Number(location.lat),
        lng: Number(location.lng),
      };
    }

    await dropOffArea.save();

    return res.status(200).json({
      success: true,
      message: "Drop-off area updated successfully",
      data: dropOffArea,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update drop-off area",
      error: error.message,
    });
  }
};

// TOGGLE status (active/inactive)
export const toggleDropOffAreaStatus = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid drop-off area ID",
      });
    }

    const dropOffArea = await DropOffArea.findById(id);

    if (!dropOffArea) {
      return res.status(404).json({
        success: false,
        message: "Drop-off area not found",
      });
    }

    dropOffArea.status =
      dropOffArea.status === "active" ? "inactive" : "active";

    await dropOffArea.save();

    return res.status(200).json({
      success: true,
      message: `Drop-off area is now ${dropOffArea.status}`,
      data: dropOffArea,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to update drop-off area status",
      error: error.message,
    });
  }
};

// DELETE drop-off area
export const deleteDropOffArea = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid drop-off area ID",
      });
    }

    const dropOffArea = await DropOffArea.findById(id);

    if (!dropOffArea) {
      return res.status(404).json({
        success: false,
        message: "Drop-off area not found",
      });
    }

    await DropOffArea.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Drop-off area deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to delete drop-off area",
      error: error.message,
    });
  }
};