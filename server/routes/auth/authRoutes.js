import express from "express";

import {
  registerUser,
  verifyEmail,
  resendVerificationOtp,
  loginUser,
  logoutUser,
  forgotPassword,
  resetPassword,
  getMe,
  registerLGUAdmin,
} from "../../controllers/auth/authController.js";

import { protect } from "../../middleware/auth/authMiddleware.js";
import { validateRequest } from "../../middleware/auth/validateRequest.js";
import {
  registerValidator,
  verifyEmailValidator,
  resendVerificationOtpValidator,
  loginValidator,
  forgotPasswordValidator,
  resetPasswordValidator,
} from "../../validators/authValidator.js";

const router = express.Router();

router.post("/register", registerValidator, validateRequest, registerUser); //ok
router.post("/register-lgu", registerValidator, validateRequest, registerLGUAdmin);
router.post("/verify-email", verifyEmailValidator, validateRequest, verifyEmail); //ok
router.post(
  "/resend-verification-otp",
  resendVerificationOtpValidator,
  validateRequest,
  resendVerificationOtp
);
router.post("/login", loginValidator, validateRequest, loginUser); //ok
router.post("/logout", logoutUser);
router.post(
  "/forgot-password",
  forgotPasswordValidator, 
  validateRequest,
  forgotPassword
); // ok
router.post(
  "/reset-password",
  resetPasswordValidator,
  validateRequest,
  resetPassword
); // ok

// CHANGED: current logged-in user
router.get("/me", protect, getMe);


export default router;