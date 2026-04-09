import Resident from "../../models/residentModel.js";

export const residentOnly = async (req, res, next) => {
  try {
    if (req.user.role !== "resident") {
      return res.status(403).json({
        message: "Access denied. Residents only.",
      });
    }

    const resident = await Resident.findOne({ user: req.user._id });

    if (!resident) {
      return res.status(404).json({
        message: "Resident profile not found",
      });
    }

    req.resident = resident;
    next();
  } catch (error) {
    return res.status(500).json({
      message: "Server error in resident middleware",
      error: error.message,
    });
  }
};
