const express = require("express");
const { body } = require("express-validator");
const authController = require("../controllers/authController");
const { handleValidationError } = require("../middleware/errorHandler");

const router = express.Router();

// Validation middleware
const validateRegistration = [
  body("name")
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage("Name must be between 2 and 100 characters"),
  body("email")
    .isEmail()
    .normalizeEmail()
    .withMessage("Please provide a valid email"),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters long"),
  body("phone")
    .optional()
    .isMobilePhone()
    .withMessage("Please provide a valid phone number"),
];

const validateLogin = [
  body("email")
    .isEmail()
    .normalizeEmail()
    .withMessage("Please provide a valid email"),
  body("password").notEmpty().withMessage("Password is required"),
];

// Check validation results
// Enhance validation error handling
const checkValidation = (req, res, next) => {
  const { validationResult } = require("express-validator");
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation failed",
      errors: errors.array().map((error) => ({
        field: error.param,
        message: error.msg,
        value: error.value,
      })),
    });
  }
  next();
};

// ============================================================================
// DONOR ROUTES
// ============================================================================
const donorValidation = [
  ...validateRegistration,
  body("age")
    .isInt({ min: 18, max: 80 })
    .withMessage("Age must be between 18 and 80"),
  body("gender")
    .isIn(["Male", "Female", "Other"])
    .withMessage("Gender must be Male, Female, or Other"),
  body("blood_type")
    .isIn(["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"])
    .withMessage("Invalid blood type"),
  body("consent_given")
    .isBoolean()
    .withMessage("Consent must be true or false"),
];

router.post(
  "/donor/register",
  donorValidation,
  checkValidation,
  authController.register("donor")
);
router.post(
  "/donor/login",
  validateLogin,
  checkValidation,
  authController.login("donor")
);

// ============================================================================
// RECIPIENT ROUTES
// ============================================================================
const recipientValidation = [
  ...validateRegistration,
  body("hospital_id")
    .isInt()
    .withMessage("Hospital ID must be a valid integer"),
  body("age")
    .isInt({ min: 1, max: 100 })
    .withMessage("Age must be between 1 and 100"),
  body("gender")
    .isIn(["Male", "Female", "Other"])
    .withMessage("Gender must be Male, Female, or Other"),
  body("blood_type")
    .isIn(["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"])
    .withMessage("Invalid blood type"),
  body("medical_condition")
    .trim()
    .isLength({ min: 10, max: 500 })
    .withMessage("Medical condition must be between 10 and 500 characters"),
  body("urgency_level")
    .optional()
    .isIn(["Critical", "High", "Medium", "Low"])
    .withMessage("Invalid urgency level"),
];

router.post(
  "/recipient/register",
  recipientValidation,
  checkValidation,
  authController.register("recipient")
);
router.post(
  "/recipient/login",
  validateLogin,
  checkValidation,
  authController.login("recipient")
);

// ============================================================================
// HOSPITAL ROUTES
// ============================================================================
const hospitalValidation = [
  ...validateRegistration,
  body("address")
    .trim()
    .isLength({ min: 10, max: 200 })
    .withMessage("Address must be between 10 and 200 characters"),
  body("city")
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage("City must be between 2 and 50 characters"),
  body("state")
    .trim()
    .isLength({ min: 2, max: 50 })
    .withMessage("State must be between 2 and 50 characters"),
  body("postal_code")
    .trim()
    .isLength({ min: 5, max: 10 })
    .withMessage("Postal code must be between 5 and 10 characters"),
  body("license_number")
    .trim()
    .isLength({ min: 5, max: 50 })
    .withMessage("License number must be between 5 and 50 characters"),
  body("accreditation_level")
    .optional()
    .isIn(["A", "B", "C"])
    .withMessage("Accreditation level must be A, B, or C"),
];

router.post(
  "/hospital/register",
  hospitalValidation,
  checkValidation,
  authController.register("hospital")
);
router.post(
  "/hospital/login",
  validateLogin,
  checkValidation,
  authController.login("hospital")
);

// ============================================================================
// MEDICAL STAFF ROUTES
// ============================================================================
const staffValidation = [
  ...validateRegistration,
  body("hospital_id")
    .isInt()
    .withMessage("Hospital ID must be a valid integer"),
  body("specialization")
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage("Specialization must be between 2 and 100 characters"),
  body("license_number")
    .trim()
    .isLength({ min: 5, max: 50 })
    .withMessage("License number must be between 5 and 50 characters"),
  body("years_experience")
    .optional()
    .isInt({ min: 0, max: 50 })
    .withMessage("Years of experience must be between 0 and 50"),
  body("role")
    .optional()
    .isIn(["surgeon", "coordinator", "nurse"])
    .withMessage("Role must be surgeon, coordinator, or nurse"),
];

router.post(
  "/staff/register",
  staffValidation,
  checkValidation,
  authController.register("staff")
);
router.post(
  "/staff/login",
  validateLogin,
  checkValidation,
  authController.login("staff")
);

// ============================================================================
// ADMIN ROUTES
// ============================================================================
const adminValidation = [
  ...validateRegistration,
  body("role")
    .optional()
    .isIn(["super_admin", "admin"])
    .withMessage("Role must be super_admin or admin"),
];

router.post(
  "/admin/register",
  adminValidation,
  checkValidation,
  authController.register("admin")
);
router.post(
  "/admin/login",
  validateLogin,
  checkValidation,
  authController.login("admin")
);

// ============================================================================
// COMMON AUTHENTICATED ROUTES
// ============================================================================
const { authenticateToken } = require("../middleware/auth");

// Profile routes (all user types)
router.get(
  "/profile/donor",
  authenticateToken,
  authController.getProfile("donor")
);
router.get(
  "/profile/recipient",
  authenticateToken,
  authController.getProfile("recipient")
);
router.get(
  "/profile/hospital",
  authenticateToken,
  authController.getProfile("hospital")
);
router.get(
  "/profile/staff",
  authenticateToken,
  authController.getProfile("staff")
);
router.get(
  "/profile/admin",
  authenticateToken,
  authController.getProfile("admin")
);

// Update profile routes
router.put(
  "/profile/donor",
  authenticateToken,
  authController.updateProfile("donor")
);
router.put(
  "/profile/recipient",
  authenticateToken,
  authController.updateProfile("recipient")
);
router.put(
  "/profile/hospital",
  authenticateToken,
  authController.updateProfile("hospital")
);
router.put(
  "/profile/staff",
  authenticateToken,
  authController.updateProfile("staff")
);
router.put(
  "/profile/admin",
  authenticateToken,
  authController.updateProfile("admin")
);

// Change password routes
router.put(
  "/password/donor",
  authenticateToken,
  authController.changePassword("donor")
);
router.put(
  "/password/recipient",
  authenticateToken,
  authController.changePassword("recipient")
);
router.put(
  "/password/hospital",
  authenticateToken,
  authController.changePassword("hospital")
);
router.put(
  "/password/staff",
  authenticateToken,
  authController.changePassword("staff")
);
router.put(
  "/password/admin",
  authenticateToken,
  authController.changePassword("admin")
);

// Logout route (common for all users)
router.post("/logout", authController.logout);

module.exports = router;
