import Resident from "../models/residentModel.js";

export const getResidentLeaderboard = async (req, res) => {
  try {
    const residents = await Resident.find({ points: { $gt: 0 } })
      .populate("user", "firstName lastName")
      .sort({ points: -1 })
      .limit(20);

    const data = residents.map((r, i) => ({
      rank: i + 1,
      name: `${r.user?.firstName || ""} ${r.user?.lastName || ""}`.trim() || "Resident",
      barangay: r.address?.barangay || "—",
      city: r.address?.city || "—",
      points: r.points,
    }));

    return res.status(200).json({ success: true, data });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getBarangayLeaderboard = async (req, res) => {
  try {
    const data = await Resident.aggregate([
      { $match: { "address.barangay": { $ne: null } } },
      {
        $group: {
          _id: "$address.barangay",
          totalPoints: { $sum: "$points" },
          households: { $sum: 1 },
        },
      },
      { $sort: { totalPoints: -1 } },
      { $limit: 20 },
      {
        $project: {
          _id: 0,
          barangay: "$_id",
          totalPoints: 1,
          households: 1,
        },
      },
    ]);

    const ranked = data.map((d, i) => ({ rank: i + 1, ...d }));
    return res.status(200).json({ success: true, data: ranked });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getMyRank = async (req, res) => {
  try {
    const userId = req.user?._id || req.user?.id;
    const resident = await Resident.findOne({ user: userId });

    if (!resident) return res.status(404).json({ success: false, message: "Resident not found" });

    const rank = await Resident.countDocuments({ points: { $gt: resident.points } }) + 1;

    return res.status(200).json({
      success: true,
      points: resident.points,
      rank,
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
