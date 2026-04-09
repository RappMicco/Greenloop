import express from "express";
import { protect } from "../middleware/auth/authMiddleware.js";
import { getResidentLeaderboard, getBarangayLeaderboard, getMyRank } from "../controllers/leaderboardController.js";

const router = express.Router();

router.get("/residents", protect, getResidentLeaderboard);
router.get("/barangay", protect, getBarangayLeaderboard);
router.get("/me", protect, getMyRank);

export default router;
