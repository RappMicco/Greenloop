import express from "express";

import {
  createTruck,
  getAllTrucks,
  getTruckById,
  getAvailableTrucks,
  updateTruckStatus,
  updateTruckDetails, // ADDED
} from "../../controllers/admin/adminTruckController.js";

import {
  createCollector,
  getAllCollectors,
  getCollectorById,
  updateCollectorStatus,
  updateCollectorProfile,
  assignTruckToCollector,
  removeTruckFromCollector,
} from "../../controllers/admin/adminCollectorController.js";

import {
  getAllPickupRequests,
  getPickupRequestById,
  assignCollectorToPickupRequest,
  // cancelPickupRequestByAdmin,
} from "../../controllers/admin/adminPickupReqController.js";

import { getDashboardAnalytics, getDashboardSummary } from "../../controllers/admin/adminAnalyticsController.js";
import { protect, authorizeRoles } from "../../middleware/auth/authMiddleware.js";

import { getRuleGuidedInsights } from "../../controllers/admin/insightsController.js";

const router = express.Router();

// protect everything below this line
router.use(protect, authorizeRoles("lgu"));

router.post("/trucks", createTruck);
router.get("/trucks/available", getAvailableTrucks);
router.get("/trucks", getAllTrucks);
router.get("/trucks/:id", getTruckById);
router.patch("/trucks/:id/status", updateTruckStatus);
router.patch("/trucks/:id/details", updateTruckDetails); // ADDED

router.post("/collectors", createCollector);
router.get("/collectors", getAllCollectors);
router.get("/collectors/:id", getCollectorById);
router.patch("/collectors/:id/status", updateCollectorStatus);
router.patch("/collectors/:id", updateCollectorProfile);
router.patch("/collectors/:id/assign-truck", assignTruckToCollector);
router.patch("/collectors/:id/remove-truck", removeTruckFromCollector);

router.get("/pickup-requests", getAllPickupRequests);
router.get("/pickup-requests/:id", getPickupRequestById);
router.patch("/pickup-requests/:id/assign", assignCollectorToPickupRequest);
// router.patch("/pickup-requests/:id/cancel", cancelPickupRequestByAdmin);

router.get("/dashboard/analytics", getDashboardAnalytics);
router.get("/dashboard/summary", getDashboardSummary);
router.get("/dashboard/insights", getRuleGuidedInsights); // ADDED


export default router;