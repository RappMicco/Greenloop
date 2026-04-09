import express from "express";
import {
  createDropOffArea,
  getAllDropOffAreas,
  getDropOffAreaById,
  updateDropOffArea,
  toggleDropOffAreaStatus,
  deleteDropOffArea,
} from "../controllers/admin/dropOffAreaController.js";

import { protect, authorizeRoles } from "../middleware/auth/authMiddleware.js"

const router = express.Router();

// protect everything below this line
router.use(protect, authorizeRoles("lgu"));

// Create drop-off area
// POST /api/area/
router.post("/", createDropOffArea);

// Get all drop-off areas
// GET /api/area/
router.get("/", getAllDropOffAreas);

// Get one drop-off area by ID
// GET /api/area/:id
router.get("/:id", getDropOffAreaById);

// Update drop-off area
// PUT /api/area/:id
router.put("/:id", updateDropOffArea);

// Toggle active/inactive
// PATCH /api/area/:id/toggle-status
router.patch("/:id/toggle-status", toggleDropOffAreaStatus);

// Delete drop-off area
// DELETE /api/area/:id
router.delete("/:id", deleteDropOffArea);

export default router;