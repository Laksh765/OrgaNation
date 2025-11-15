const express = require("express");
const { body } = require("express-validator");
const staffController = require("../controllers/staffController");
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

// Surgery update validation
const surgeryUpdateValidation = [
  body("surgery_status")
    .optional()
    .isIn(["Scheduled", "In Progress", "Completed", "Cancelled", "Failed"])
    .withMessage("Invalid surgery status"),
  body("operation_notes")
    .optional()
    .trim()
    .isLength({ max: 2000 })
    .withMessage("Operation notes must not exceed 2000 characters"),
  body("complications")
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage("Complications must not exceed 1000 characters"),
  body("recovery_notes")
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage("Recovery notes must not exceed 1000 characters"),
  body("outcome")
    .optional()
    .isIn(["Successful", "Partial Success", "Failed"])
    .withMessage("Outcome must be Successful, Partial Success, or Failed"),
];

// ============================================================================
// ADMIN ONLY ROUTES
// ============================================================================

// Get all medical staff (Admin only)
router.get(
  "/",
  authenticateToken,
  authorize("admin"),
  staffController.getAllMedicalStaff
);

// Get staff member by ID (Admin only)
router.get(
  "/:id",
  authenticateToken,
  authorize("admin"),
  staffController.getStaffById
);

// ============================================================================
// STAFF ROUTES (Own data only)
// ============================================================================

// Get staff member's dashboard
router.get(
  "/dashboard/me",
  authenticateToken,
  authorize("staff"),
  staffController.getStaffDashboard
);

// ============================================================================
// SURGERY MANAGEMENT ROUTES
// ============================================================================

// Get staff's assigned surgeries
router.get(
  "/surgeries/me",
  authenticateToken,
  authorize("staff"),
  staffController.getStaffSurgeries
);

// Get specific staff's surgeries (Admin can access any, Staff only own)
router.get(
  "/:id/surgeries",
  authenticateToken,
  authorize("staff", "admin"),
  requireOwnership,
  staffController.getStaffSurgeries
);

// Update surgery details
router.put(
  "/surgeries/:surgeryId",
  authenticateToken,
  authorize("staff"),
  surgeryUpdateValidation,
  checkValidation,
  staffController.updateSurgery
);

// Start surgery
router.post(
  "/surgeries/:surgeryId/start",
  authenticateToken,
  authorize("staff"),
  [
    body("operation_notes")
      .optional()
      .trim()
      .isLength({ max: 2000 })
      .withMessage("Operation notes must not exceed 2000 characters"),
  ],
  checkValidation,
  staffController.startSurgery
);

// Complete surgery
router.post(
  "/surgeries/:surgeryId/complete",
  authenticateToken,
  authorize("staff"),
  [
    body("outcome")
      .isIn(["Successful", "Partial Success", "Failed"])
      .withMessage("Outcome must be Successful, Partial Success, or Failed"),
    body("complications")
      .optional()
      .trim()
      .isLength({ max: 1000 })
      .withMessage("Complications must not exceed 1000 characters"),
    body("recovery_notes")
      .optional()
      .trim()
      .isLength({ max: 1000 })
      .withMessage("Recovery notes must not exceed 1000 characters"),
    body("operation_notes")
      .optional()
      .trim()
      .isLength({ max: 2000 })
      .withMessage("Operation notes must not exceed 2000 characters"),
  ],
  checkValidation,
  staffController.completeSurgery
);

// ============================================================================
// ORGAN MANAGEMENT ROUTES
// ============================================================================

// Get available organs (for surgery planning)
router.get(
  "/organs/available",
  authenticateToken,
  authorize("staff", "admin"),
  staffController.getAvailableOrgans
);

// ============================================================================
// NOTIFICATION ROUTES
// ============================================================================

// Get staff's notifications
router.get(
  "/notifications/me",
  authenticateToken,
  authorize("staff"),
  staffController.getStaffNotifications
);

// Mark notifications as read
router.put(
  "/notifications/read",
  authenticateToken,
  authorize("staff"),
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
    req.user.userType = "staff";
    next();
  }
);

module.exports = router;
