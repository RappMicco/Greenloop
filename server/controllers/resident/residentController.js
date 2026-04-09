import User from "../../models/userModel.js";
import Resident from "../../models/residentModel.js";

// GET /api/resident/profile
export const getResidentProfile = async (req, res) => {
  try {
    const resident = await Resident.findOne({ user: req.user._id }).populate(
      "user",
      "firstName lastName email phone role"
    );

    if (!resident) {
      return res.status(404).json({
        message: "Resident profile not found",
      });
    }

    return res.status(200).json({
      message: "Resident profile retrieved successfully",
      user: resident.user,
      address: resident.address,
      location: resident.location,
    });
  } catch (error) {
    console.error("Get resident profile error:", error);
    return res.status(500).json({
      message: "Server error while retrieving resident profile",
      error: error.message,
    });
  }
};

// PUT /api/resident/profile
export const updateResidentProfile = async (req, res) => {
  try {
    const { street, barangay, city, province, lat, lng, phone } = req.body;

    const resident = req.resident;

    await Resident.findByIdAndUpdate(
      resident._id,
      {
        $set: {
          "address.street": street ?? resident.address.street,
          "address.barangay": barangay ?? resident.address.barangay,
          "address.city": city ?? resident.address.city,
          "address.province": province ?? resident.address.province,
          "location.lat": lat ?? resident.location.lat,
          "location.lng": lng ?? resident.location.lng,
        },
      },
      { returnDocument: "after" }
    );

    if (phone !== undefined) {
      await User.findByIdAndUpdate(req.user._id, {
        $set: { phone },
      });
    }

    const updatedResident = await Resident.findById(resident._id).populate(
      "user",
      "firstName lastName email phone role"
    );

    return res.status(200).json({
      message: "Resident profile updated successfully",
      user: updatedResident.user,
      address: updatedResident.address,
      location: updatedResident.location,
    });
  } catch (error) {
    console.error("Update resident profile error:", error);
    return res.status(500).json({
      message: "Server error while updating resident profile",
      error: error.message,
    });
  }
};
