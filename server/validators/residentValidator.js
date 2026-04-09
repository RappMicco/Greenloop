import { body } from "express-validator";

const normalizeSpaces = (value) =>
  typeof value === "string" ? value.replace(/\s+/g, " ").trim() : value;

const optionalAddressRules = [
  body("street")
    .optional({ values: "falsy" })
    .customSanitizer(normalizeSpaces)
    .isLength({ max: 150 })
    .withMessage("Street must not exceed 150 characters"),

  body("barangay")
    .optional({ values: "falsy" })
    .customSanitizer(normalizeSpaces)
    .isLength({ max: 100 })
    .withMessage("Barangay must not exceed 100 characters"),

  body("city")
    .optional({ values: "falsy" })
    .customSanitizer(normalizeSpaces)
    .isLength({ max: 100 })
    .withMessage("City must not exceed 100 characters"),

  body("province")
    .optional({ values: "falsy" })
    .customSanitizer(normalizeSpaces)
    .isLength({ max: 100 })
    .withMessage("Province must not exceed 100 characters"),
];

const optionalLocationRules = [
  body("lat")
    .optional({ values: "falsy" })
    .isFloat({ min: -90, max: 90 })
    .withMessage("Latitude must be a valid number between -90 and 90"),

  body("lng")
    .optional({ values: "falsy" })
    .isFloat({ min: -180, max: 180 })
    .withMessage("Longitude must be a valid number between -180 and 180"),
];

const optionalPhoneRule = body("phone")
  .optional({ values: "falsy" })
  .trim()
  .isLength({ min: 7, max: 20 })
  .withMessage("Phone number must be between 7 and 20 characters");

export const updateProfileValidator = [
  ...optionalAddressRules,
  ...optionalLocationRules,
  optionalPhoneRule,
];

export const updatePickupRequestValidator = [
  body("wasteType")
    .optional({ values: "falsy" })
    .trim()
    .isIn(["general", "recyclable", "organic", "hazardous"])
    .withMessage("wasteType must be general, recyclable, organic, or hazardous"),

  body("pickupMode")
    .optional({ values: "falsy" })
    .trim()
    .isIn(["household", "dropoff"])
    .withMessage("pickupMode must be household or dropoff"),

  body("dropOffArea")
    .if(body("pickupMode").equals("dropoff"))
    .notEmpty()
    .withMessage("dropOffArea is required when pickupMode is dropoff"),

  body("preferredPickupDate")
    .optional({ values: "falsy" })
    .isISO8601()
    .withMessage("preferredPickupDate must be a valid date"),

  body("preferredPickupTime")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 50 })
    .withMessage("preferredPickupTime must not exceed 50 characters"),

  body("notes")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 500 })
    .withMessage("Notes must not exceed 500 characters"),
];

export const createPickupRequestValidator = [
  body("wasteType")
    .trim()
    .notEmpty()
    .withMessage("wasteType is required")
    .isIn(["general", "recyclable", "organic", "hazardous"])
    .withMessage("wasteType must be general, recyclable, organic, or hazardous"),

  body("pickupMode")
    .trim()
    .notEmpty()
    .withMessage("pickupMode is required")
    .isIn(["household", "dropoff"])
    .withMessage("pickupMode must be household or dropoff"),

  body("dropOffArea")
    .if(body("pickupMode").equals("dropoff"))
    .notEmpty()
    .withMessage("dropOffArea is required when pickupMode is dropoff"),

  body("preferredPickupDate")
    .optional({ values: "falsy" })
    .isISO8601()
    .withMessage("preferredPickupDate must be a valid date"),

  body("preferredPickupTime")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 50 })
    .withMessage("preferredPickupTime must not exceed 50 characters"),

  body("notes")
    .optional({ values: "falsy" })
    .trim()
    .isLength({ max: 500 })
    .withMessage("Notes must not exceed 500 characters"),
];
