import { body, param } from "express-validator";
import mongoose from "mongoose";

const isValidObjectId = (value) => mongoose.Types.ObjectId.isValid(value);

// TRUCK VALIDATORS
export const createTruckValidator = [
  body("plateNumber")
    .trim()
    .notEmpty()
    .withMessage("Plate number is required"),

  body("truckNumber")
    .trim()
    .notEmpty()
    .withMessage("Truck number is required"),

  body("capacity")
    .optional()
    .isNumeric()
    .withMessage("Capacity must be a number"),

  body("status")
    .optional()
    .isIn(["available", "in_use", "maintenance"])
    .withMessage("Invalid truck status"),
];

export const truckIdValidator = [
  param("id").custom((value) => {
    if (!isValidObjectId(value)) {
      throw new Error("Invalid truck ID");
    }
    return true;
  }),
];

export const updateTruckStatusValidator = [
  ...truckIdValidator,
  body("status")
    .notEmpty()
    .withMessage("Status is required")
    .isIn(["available", "in_use", "maintenance"])
    .withMessage("Invalid truck status"),
];

// COLLECTOR VALIDATORS
export const createCollectorValidator = [
  body("firstName")
    .trim()
    .notEmpty()
    .withMessage("First name is required"),

  body("lastName")
    .trim()
    .notEmpty()
    .withMessage("Last name is required"),

  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Invalid email address")
    .normalizeEmail(),

  body("password")
    .notEmpty()
    .withMessage("Password is required")
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters"),

  body("phone")
    .optional()
    .trim(),

  body("assignedTruck")
    .optional({ nullable: true })
    .custom((value) => {
      if (value && !isValidObjectId(value)) {
        throw new Error("Invalid assigned truck ID");
      }
      return true;
    }),
];

export const collectorIdValidator = [
  param("id").custom((value) => {
    if (!isValidObjectId(value)) {
      throw new Error("Invalid collector ID");
    }
    return true;
  }),
];

export const updateCollectorStatusValidator = [
  ...collectorIdValidator,
  body("isActive")
    .not()
    .isEmpty()
    .withMessage("isActive is required")
    .isBoolean()
    .withMessage("isActive must be true or false"),
];

export const updateCollectorProfileValidator = [
  ...collectorIdValidator,

  body("firstName").optional().trim().notEmpty().withMessage("First name cannot be empty"),
  body("lastName").optional().trim().notEmpty().withMessage("Last name cannot be empty"),

  body("email")
    .optional()
    .trim()
    .isEmail()
    .withMessage("Invalid email address")
    .normalizeEmail(),

  body("phone").optional().trim(),

  body("password")
    .optional()
    .isLength({ min: 8 })
    .withMessage("Password must be at least 8 characters"),
];

export const assignTruckToCollectorValidator = [
  ...collectorIdValidator,
  body("truckId")
    .notEmpty()
    .withMessage("truckId is required")
    .custom((value) => {
      if (!isValidObjectId(value)) {
        throw new Error("Invalid truck ID");
      }
      return true;
    }),
];

// PICKUP REQUEST VALIDATORS
export const pickupRequestIdValidator = [
  param("id").custom((value) => {
    if (!isValidObjectId(value)) {
      throw new Error("Invalid pickup request ID");
    }
    return true;
  }),
];

export const assignCollectorToPickupRequestValidator = [
  ...pickupRequestIdValidator,

  body("collectorId")
    .notEmpty()
    .withMessage("collectorId is required")
    .custom((value) => {
      if (!isValidObjectId(value)) {
        throw new Error("Invalid collector ID");
      }
      return true;
    }),
];

// DROP OFF VALIDATORS
export const createDropOffAreaValidator = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Name is required"),

  // barangay is REQUIRED
  body("barangay")
    .trim()
    .notEmpty()
    .withMessage("Barangay is required"),

  body("province").optional().trim(),
  body("municipality").optional().trim(),
  body("address").optional().trim(),

  body("provinceCode").optional().trim(),
  body("municipalityCode").optional().trim(),
  body("barangayCode").optional().trim(),

  // validate location safely
  body("location.lat")
    .optional({ nullable: true })
    .isFloat({ min: -90, max: 90 })
    .withMessage("Latitude must be valid"),

  body("location.lng")
    .optional({ nullable: true })
    .isFloat({ min: -180, max: 180 })
    .withMessage("Longitude must be valid"),

  body("areaType")
    .optional()
    .isIn(["mrf", "collection_point"])
    .withMessage("Invalid area type"),

  body("status")
    .optional()
    .isIn(["active", "inactive"])
    .withMessage("Invalid status"),
];

export const updateDropOffAreaValidator = [
  param("id").custom((value) => {
    if (!isValidObjectId(value)) {
      throw new Error("Invalid drop-off area ID");
    }
    return true;
  }),

  body("name")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Name cannot be empty"),

  body("barangay")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Barangay cannot be empty"),

  body("province").optional().trim(),
  body("municipality").optional().trim(),
  body("address").optional().trim(),

  body("provinceCode").optional().trim(),
  body("municipalityCode").optional().trim(),
  body("barangayCode").optional().trim(),

  body("location.lat")
    .optional({ nullable: true })
    .isFloat({ min: -90, max: 90 })
    .withMessage("Latitude must be valid"),

  body("location.lng")
    .optional({ nullable: true })
    .isFloat({ min: -180, max: 180 })
    .withMessage("Longitude must be valid"),

  body("areaType")
    .optional()
    .isIn(["mrf", "collection_point"])
    .withMessage("Invalid area type"),

  body("status")
    .optional()
    .isIn(["active", "inactive"])
    .withMessage("Invalid status"),
];

