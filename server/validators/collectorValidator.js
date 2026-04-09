import { body } from "express-validator";

export const updateProfileValidator = [
    //phone validation
    body("phone")
    .notEmpty()
    .withMessage("Phone is required")
    .isLength({ min: 10, max: 15})
    .withMessage("Phone must be between to 10 to 15 digits")
    .matches(/^[0-9]+$/)
    .withMessage("Phone must contain only numbers"),
];