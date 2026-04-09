import express from "express";
import { createPaymentLink, paymongoWebhook, getMyCurrentPaymentStatus, simulatePaymentSuccess } from "../controllers/paymentController.js";
import { protect } from "../middleware/auth/authMiddleware.js";

const router = express.Router();

// ADDED: create payment link for logged-in resident
router.post("/create-link", protect, createPaymentLink);

// ADDED: PayMongo webhook route
// IMPORTANT: no protect middleware here
router.post("/webhook", paymongoWebhook);

// ADDED: get current payment status for logged-in resident
router.get("/my-status", protect, getMyCurrentPaymentStatus);

// ADDED: demo-only simulate payment success
router.patch("/simulate-success", protect, simulatePaymentSuccess);

export default router;