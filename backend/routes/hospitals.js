const express = require("express");
const { body } = require("express-validator");
const hospitalController = require("../controllers/hospitalController");
const {
  authenticateToken,
  authorize,
  requireOwnership,
} = require("../middleware/auth");
const { handleValidationError } = require("../middleware/errorHandler");

const router = express.Router();

// Check validation results
const checkValidation = (req, res, next) => {
  const { validationResult } = require("express-validator");
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json(handleValidationError(errors));
  }
  next();
};

// Medical staff validation
const staffValidation = [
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

// ============================================================================
// ADMIN ONLY ROUTES
// ============================================================================

// Get all hospitals (Admin only)
router.get(
  "/",
  authenticateToken,
  authorize("admin"),
  hospitalController.getAllHospitals
);

// Get hospital by ID (Admin only)
router.get(
  "/:id",
  authenticateToken,
  authorize("admin"),
  hospitalController.getHospitalById
);

// ============================================================================
// HOSPITAL ROUTES (Own data only)
// ============================================================================

// Get hospital's dashboard
router.get(
  "/dashboard/me",
  authenticateToken,
  authorize("hospital"),
  hospitalController.getHospitalDashboard
);

// ============================================================================
// STAFF MANAGEMENT ROUTES
// ============================================================================

// Get hospital's medical staff
router.get(
  "/staff/me",
  authenticateToken,
  authorize("hospital"),
  hospitalController.getHospitalStaff
);

// Get specific hospital's staff (Admin can access any, Hospital only own)
router.get(
  "/:id/staff",
  authenticateToken,
  authorize("hospital", "admin"),
  requireOwnership,
  hospitalController.getHospitalStaff
);

// Add new medical staff
router.post(
  "/staff",
  authenticateToken,
  authorize("hospital"),
  staffValidation,
  checkValidation,
  (req, res, next) => {
    console.log("/staff route hit");
    next();
  },
  hospitalController.addMedicalStaff
);

// Update medical staff
router.put(
  "/staff/:staffId",
  authenticateToken,
  authorize("hospital"),
  [
    body("name")
      .optional()
      .trim()
      .isLength({ min: 2, max: 100 })
      .withMessage("Name must be between 2 and 100 characters"),
    body("email")
      .optional()
      .isEmail()
      .normalizeEmail()
      .withMessage("Please provide a valid email"),
    body("phone")
      .optional()
      .isMobilePhone()
      .withMessage("Please provide a valid phone number"),
    body("specialization")
      .optional()
      .trim()
      .isLength({ min: 2, max: 100 })
      .withMessage("Specialization must be between 2 and 100 characters"),
    body("years_experience")
      .optional()
      .isInt({ min: 0, max: 50 })
      .withMessage("Years of experience must be between 0 and 50"),
    body("role")
      .optional()
      .isIn(["surgeon", "coordinator", "nurse"])
      .withMessage("Role must be surgeon, coordinator, or nurse"),
  ],
  checkValidation,
  hospitalController.updateMedicalStaff
);

// Deactivate medical staff
router.delete(
  "/staff/:staffId",
  authenticateToken,
  authorize("hospital"),
  hospitalController.deactivateStaff
);

// ============================================================================
// RECIPIENT MANAGEMENT ROUTES
// ============================================================================

// Get hospital's recipients
router.get(
  "/recipients/me",
  authenticateToken,
  authorize("hospital"),
  hospitalController.getHospitalRecipients
);

// Get specific hospital's recipients (Admin can access any, Hospital only own)
router.get(
  "/:id/recipients",
  authenticateToken,
  authorize("hospital", "admin"),
  requireOwnership,
  hospitalController.getHospitalRecipients
);

// ============================================================================
// SURGERY MANAGEMENT ROUTES
// ============================================================================

// Get hospital's surgeries
router.get(
  "/surgeries/me",
  authenticateToken,
  authorize("hospital"),
  hospitalController.getHospitalSurgeries
);

// Get specific hospital's surgeries (Admin can access any, Hospital only own)
router.get(
  "/:id/surgeries",
  authenticateToken,
  authorize("hospital", "admin"),
  requireOwnership,
  hospitalController.getHospitalSurgeries
);

// ============================================================================
// NOTIFICATION ROUTES
// ============================================================================

// Get hospital's notifications
router.get(
  "/notifications/me",
  authenticateToken,
  authorize("hospital"),
  hospitalController.getHospitalNotifications
);

// Mark notifications as read
router.put(
  "/notifications/read",
  authenticateToken,
  authorize("hospital"),
  [
    body("notificationIds")
      .isArray()
      .withMessage("Notification IDs must be an array"),
    body("notificationIds.*")
      .isInt()
      .withMessage("Each notification ID must be an integer"),
  ],
  checkValidation,
  // Note: We'll need to create a general notification controller
  (req, res, next) => {
    req.user.userType = "hospital";
    next();
  }
);

module.exports = router;
