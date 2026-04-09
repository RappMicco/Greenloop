import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

import User from "../../models/userModel.js";
import Resident from "../../models/residentModel.js";
import LGUAdmin from "../../models/lguAdminModel.js";

import { sendOTPEmail } from "../../utils/emailUtils.js";

import { isExpiredUnverifiedResident } from "../../utils/isExpiredUtils.js";

import {
  setOtpForUser,
  verifyUserOtp,
  clearOtpForUser,
} from "../../services/otpService.js";

// added role in the payload
const generateToken = (user) => {
  return jwt.sign(
    { 
    id: user._id,
    role: user.role, 
    }, 
    process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
};

const isProduction = process.env.NODE_ENV === "production";

const setTokenCookie = (res, token) => {
  res.cookie("token", token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "None" : "Lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

const sanitizeUser = (user) => ({
  _id: user._id,
  firstName: user.firstName,
  lastName: user.lastName,
  email: user.email,
  phone: user.phone,
  role: user.role,
  isVerified: user.isVerified,
});

// Delete only unverified user/residents
const deleteUserAndProfiles = async (user) => {
  // CHANGED:
  // guard clause so this wont crash if null/undefined is passed
  if (!user) return;

  const { _id, role } = user;

  if (role === "resident") {
    await Promise.all([
      Resident.deleteOne({ user: _id }),
      User.deleteOne({ _id }),
    ]);
  }

  // ADDED: also cleanup LGU admin profile if registration fails before verification
  if (role === "lgu") {
    await Promise.all([
      LGUAdmin.deleteOne({ user: _id }),
      User.deleteOne({ _id }),
    ]);
    return;
  }

  // Do nothing for Collector
};

const FIVE_DAYS = 5 * 24 * 60 * 60 * 1000;

const deleteExpiredUnverifiedUserByEmail = async (email) => {
  const existingUser = await User.findOne({ email });

  if (isExpiredUnverifiedResident(existingUser, FIVE_DAYS)) {
    await deleteUserAndProfiles(existingUser); // CHANGED: pass full user object
    return true;
  }

  return false;
};

export const registerUser = async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      password,
      phone,
      // role, - better to be removed since this is default already
      address, // qq: Let's put dropdowns in the frontend?
      location, // qq: are we going to use an option to pin a map upon registration? or can this be generated based on user's address?
      dataPrivacyConsent, // ADDED
    } = req.body;

    await deleteExpiredUnverifiedUserByEmail(email);

    const existingUser = await User.findOne({ email });

    if (existingUser) { // checks if existing and verified
      return res.status(400).json({
        message: existingUser.isVerified
          ? "User already exists with this email"
          : "An unverified account already exists. Please verify your email or resend OTP.", // should have a modal to verify in frontend
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // ADDED: Data Privacy Consent validation
    // ========================
    if (!dataPrivacyConsent) {
      return res.status(400).json({
        message: "You must agree to the Data Privacy Policy before registering",
      });
    }
    // ========================

    const user = await User.create({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      role: "resident",
      phone: phone || null,
      isVerified: false,

      // ADDED: Data Privacy Consent
      // ========================
      dataPrivacyConsent: true,
      dataPrivacyConsentAt: new Date(),
      // ========================

      otp: null,
      otpExpires: null,
    });

    try {
      await Resident.create({
        user: user._id,
        address: {
          street: address?.street || null,
          barangay: address?.barangay || null,
          city: address?.city || null,
          province: address?.province || null,
        },
        location: {
          lat: location?.lat ?? null,
          lng: location?.lng ?? null,
        },
      });
    } catch (error) {
      await User.deleteOne({ _id: user._id }); // this deletes saved data if registration failed

      return res.status(500).json({
        message: "Resident profile creation failed",
        error: error.message,
      });
    }

    try { //sending OTP
      const plainOtp = await setOtpForUser(user);
      await sendOTPEmail(user.email, "Verify Your Email", plainOtp);
    } catch (error) {
      await deleteUserAndProfiles(user); // CHANGED: pass full user object

      return res.status(500).json({
        message: "Registration failed because OTP could not be sent",
        error: error.message,
      });
    }

    return res.status(201).json({
      message: "Resident registered successfully. Please verify your email.",
      user: sanitizeUser(user),
    });
  } catch (error) {
    console.error("Register error:", error);
    return res.status(500).json({
      message: "Server error during registration",
      error: error.message,
    });
  }
};

export const verifyEmail = async (req, res) => {
  try {
    const { email, otp } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    if (user.isVerified) {
      return res.status(400).json({
        message: "Email is already verified",
      });
    }

    const otpCheck = await verifyUserOtp(user, otp);

    if (!otpCheck.valid) {
      if (otpCheck.reason === "NO_OTP") {
        return res.status(400).json({
          message: "No verification OTP found. Please request a new one.",
        });
      }

      if (otpCheck.reason === "EXPIRED") {
        await deleteUserAndProfiles(user); // CHANGED: Pass full user

        return res.status(400).json({
          message: "Verification OTP expired. Please register again.",
        });
      }

      return res.status(400).json({
        message: "Invalid OTP",
      });
    }

    user.isVerified = true;

    // CHANGED: save isVerified before issuing token
    await user.save();

    await clearOtpForUser(user); // clears OTP after successful verification

    let resident = null;
    let lguAdmin = null;

    if (user.role === "resident") {
      resident = await Resident.findOne({ user: user._id });
    }

    if (user.role === "lgu") {
      lguAdmin = await LGUAdmin.findOne({ user: user._id });
    }

    const token = generateToken(user);

    setTokenCookie(res, token);

    return res.status(200).json({
      message: "Email verified successfully",
      user: sanitizeUser(user),
      resident,
      lguAdmin,
    });
  } catch (error) {
    console.error("Verify email error:", error);
    return res.status(500).json({
      message: "Server error during email verification",
      error: error.message,
    });
  }
};

export const resendVerificationOtp = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    if (user.isVerified) {
      return res.status(400).json({
        message: "Email is already verified",
      });
    }

    if (isExpiredUnverifiedResident(user, FIVE_DAYS)) { // let's stick to 5 days limit from the created date
      await deleteUserAndProfiles(user); // CHANGED: pass full user object, not user._id

      return res.status(400).json({
        message: "Unverified account expired and was deleted. Please register again.",
      });
    }

    const plainOtp = await setOtpForUser(user);
    await sendOTPEmail(user.email, "Resend Email Verification OTP", plainOtp);

    return res.status(200).json({
      message: "Verification OTP resent successfully",
    });
  } catch (error) {
    console.error("Resend verification OTP error:", error);
    return res.status(500).json({
      message: "Server error while resending verification OTP",
      error: error.message,
    });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    const user = await User.findOne({ email });
    
    if (!user) {
      return res.status(401).json({
        message: "Invalid credentials",
      });
    }

    const isPasswordMatch = await bcrypt.compare(password, user.password);
    
    if (!isPasswordMatch) {
      return res.status(401).json({
        message: "Invalid credentials",
      });
    }

    if (isExpiredUnverifiedResident(user, FIVE_DAYS)) {
      await deleteUserAndProfiles(user); // CHANGED: pass full user object, not user._id

      return res.status(400).json({
        message: "Unverified account expired and was deleted. Please register again.",
      });
    }

    // CHANGED: block login for any unverified account, including LGU
    if (!user.isVerified) {
      return res.status(403).json({
        message: "Please verify your email before logging in",
      });
    }

    let resident = null;
    let lguAdmin = null;

    if (user.role === "resident") {
      resident = await Resident.findOne({ user: user._id });
    }

    if (user.role === "lgu") {
      lguAdmin = await LGUAdmin.findOne({ user: user._id });
    }

    const token = generateToken(user);

    // CHANGED: store JWT in cookie instead of returning token in JSON
    setTokenCookie(res, token);

    return res.status(200).json({
      message: "Login successful",
      user: sanitizeUser(user),
      resident,
      lguAdmin,
    });
  } catch (error) {
    // console.error("Login error:", error);
    return res.status(500).json({
      message: "Server error during login",
      error: error.message,
    });
  }
};

export const getMe = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        message: "Unauthorized: User not found",
      });
    }

    return res.status(200).json({
      message: "Logged-in user fetched successfully",
      user: req.user,
    });
  } catch (error) {
    console.error("Get me error:", error);
    return res.status(500).json({
      message: "Server error while fetching logged-in user",
      error: error.message,
    });
  }
};

export const logoutUser = async (req, res) => {
  try {

    // CHANGED: clear auth cookie on logout
    res.clearCookie("token", {
      httpOnly: true,
      secure: isProduction,
      sameSite: isProduction ? "None" : "Lax",
    });

    return res.status(200).json({
      message: "Logout successful",
    });
    
  } catch (error) {
    console.error("Logout error:", error);
    return res.status(500).json({
      message: "Server error during logout",
      error: error.message,
    });
  }
};

export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        message: "Account does not exist",//"No account found with that email",
      });
    }

    const plainOtp = await setOtpForUser(user);
    await sendOTPEmail(user.email, "Reset Your Password", plainOtp);

    return res.status(200).json({
      message: "Password reset OTP sent successfully",
    });
  } catch (error) {
    // console.error("Forgot password error:", error);
    return res.status(500).json({
      message: "Server error during forgot password",
      error: error.message,
    });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const otpCheck = await verifyUserOtp(user, otp);

    if (!otpCheck.valid) {
      if (otpCheck.reason === "NO_OTP") {
        return res.status(400).json({
          message: "No reset OTP found for this account",
        });
      }

      if (otpCheck.reason === "EXPIRED") {
        await clearOtpForUser(user);

        return res.status(400).json({
          message: "OTP has expired",
        });
      }

      return res.status(400).json({
        message: "Invalid OTP",
      });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);

    user.password = hashedPassword;
    await user.save(); // CHANGED: save new password
    await clearOtpForUser(user);

    return res.status(200).json({
      message: "Password reset successful",
    });
  } catch (error) {
    console.error("Reset password error:", error);
    return res.status(500).json({
      message: "Server error during password reset",
      error: error.message,
    });
  }
};

export const registerLGUAdmin = async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      email,
      password,
      phone,
      department,
      position,
      municipality,
      province,
      dataPrivacyConsent
    } = req.body;

    await deleteExpiredUnverifiedUserByEmail(email);

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        message: existingUser.isVerified
          ? "User already exists with this email"
          : "An unverified account already exists. Please verify your email or resend OTP.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    // ADDED: Data Privacy Consent validation
    if (!dataPrivacyConsent) {
      return res.status(400).json({
        message: "You must agree to the Data Privacy Policy before registering",
      });
    }

    const user = await User.create({
      firstName,
      lastName,
      email,
      password: hashedPassword,
      role: "lgu",
      phone: phone || null,
      isVerified: false,

      dataPrivacyConsent: true,
      dataPrivacyConsentAt: new Date(),

      otp: null,
      otpExpires: null,
    });

    try {
      await LGUAdmin.create({
        user: user._id,
        department: department || null,
        position: position || null,
        municipality: municipality || null,
        province: province || null,
        isActive: true,
      });
    } catch (error) {
      await User.deleteOne({ _id: user._id });

      return res.status(500).json({
        message: "LGU Admin profile creation failed",
        error: error.message,
      });
    }

    try {
      const plainOtp = await setOtpForUser(user);
      await sendOTPEmail(user.email, "Verify Your Email", plainOtp);
    } catch (error) {
      await deleteUserAndProfiles(user);

      return res.status(500).json({
        message: "Registration failed because OTP could not be sent",
        error: error.message,
      });
    }

    return res.status(201).json({
      message: "LGU Admin registered successfully. Please verify your email.",
      user: sanitizeUser(user),
    });
  } catch (error) {
    console.error("LGU Admin register error:", error);
    return res.status(500).json({
      message: "Server error during LGU Admin registration",
      error: error.message,
    });
  }
};