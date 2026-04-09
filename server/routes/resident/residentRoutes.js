import express from "express";
import {
  getResidentProfile,
  updateResidentProfile,
} from "../../controllers/resident/residentController.js";
import {
  getDropOffAreas,
  getPickupRequestSummary,
  createPickupRequest,
  getMyPickupRequests,
  getPickupRequestById,
  updatePickupRequest,
  cancelPickupRequest,
  submitReview,
} from "../../controllers/resident/pickupRequestController.js";

import { protect } from "../../middleware/auth/authMiddleware.js";
import { residentOnly } from "../../middleware/auth/residentMiddleware.js";
import { validateRequest } from "../../middleware/auth/validateRequest.js";
import {
  updateProfileValidator,
  createPickupRequestValidator,
  updatePickupRequestValidator,
} from "../../validators/residentValidator.js";

const router = express.Router();

router.get("/profile", protect, residentOnly, getResidentProfile);
router.put("/profile", protect, residentOnly, updateProfileValidator, validateRequest, updateResidentProfile);

router.get("/dropoff-areas", protect, residentOnly, getDropOffAreas);
router.get("/pickup-requests/summary", protect, residentOnly, getPickupRequestSummary);
router.post("/pickup-requests", protect, residentOnly, createPickupRequestValidator, validateRequest, createPickupRequest);
router.get("/pickup-requests", protect, residentOnly, getMyPickupRequests);
router.get("/pickup-requests/:id", protect, residentOnly, getPickupRequestById);
router.put("/pickup-requests/:id", protect, residentOnly, updatePickupRequestValidator, validateRequest, updatePickupRequest);
router.put("/pickup-requests/:id/cancel", protect, residentOnly, cancelPickupRequest);
router.put("/pickup-requests/:id/review", protect, residentOnly, submitReview);

export default router;
