import express from "express";
import { isAuthenticated } from "../../middleware/collector/isAuthenticated.js";
import { 
    getCollectorPickups,
    viewPickupRequestDetails,
    updatePickupStatusEnRoute,
    collectorDashBoard,
 } from "../../controllers/collector/getCollectorPickUps.js";
import { protect } from "../../middleware/collector/protect.js"; 
import { fecthEnRouteRecord } from "../../controllers/collector/enRouteRequestDashboard.js";
import { upload } from "../../middleware/collector/upload.js";
import { completeRequest } from "../../controllers/collector/completeRequest.js";
import { listOfAllCompletedRequest } from "../../controllers/collector/listOfCompletedRequest.js";
import { getProfile, updateProfile } from "../../controllers/collector/getProfile.js"; 
import { updateProfileValidator } from "../../validators/collectorValidator.js";
import { validate } from "../../middleware/collector/validate.js";



const router = express.Router();

router.get("/pickups", isAuthenticated, getCollectorPickups);
router.get("/pickups/:id", isAuthenticated, viewPickupRequestDetails);
router.get("/dashboard", isAuthenticated, collectorDashBoard);
router.get("/dashboard-enroute", isAuthenticated, fecthEnRouteRecord);
router.get("/list-of-completed-request", isAuthenticated, listOfAllCompletedRequest);
router.get("/get/me", isAuthenticated, getProfile);
router.put("/pickups/:id/complete", (req, res, next) => {
  upload.single("proof")(req, res, (err) => {
    if (err) return res.status(400).json({ message: err.message || "Upload failed." });
    next();
  });
}, completeRequest);
router.patch("/pickups/:id/en-route", isAuthenticated, updatePickupStatusEnRoute);
router.patch("/patch/me", protect, updateProfileValidator, validate, updateProfile);

export default router;