const express = require("express");
const { body } = require("express-validator");
const adminController = require("../controllers/adminController");
const { authenticateToken, authorize } = require("../middleware/auth");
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

// All admin routes require authentication and admin role
router.use(authenticateToken);
router.use(authorize("admin"));

// ============================================================================
// DASHBOARD AND STATISTICS
// ============================================================================

// Get admin dashboard with comprehensive statistics
router.get("/dashboard", adminController.getAdminDashboard);

// Get system-wide statistics
router.get("/statistics", adminController.getSystemStatistics);

// ============================================================================
// VIEW DATA ROUTES (MySQL Views Integration)
// ============================================================================

// Get all view data at once
router.get("/views/all", adminController.getAllViewsData);

// Get specific view data
router.get("/views/donors", adminController.getViewData("v_donor_details"));
router.get(
  "/views/recipients",
  adminController.getViewData("v_recipient_details")
);
router.get("/views/hospitals", adminController.getViewData("v_hospital_info"));
router.get("/views/staff", adminController.getViewData("v_staff_details"));
router.get(
  "/views/administrators",
  adminController.getViewData("v_admin_details")
);
router.get("/views/organs", adminController.getViewData("v_organ_details"));

// ============================================================================
// TRANSPLANT REQUEST MANAGEMENT
// ============================================================================

// Manage transplant requests (Approve/Reject)
router.put(
  "/requests/:requestId/manage",
  [
    body("action")
      .isIn(["approve", "reject"])
      .withMessage("Action must be approve or reject"),
    body("notes")
      .optional()
      .trim()
      .isLength({ max: 500 })
      .withMessage("Notes must not exceed 500 characters"),
  ],
  checkValidation,
  adminController.manageTransplantRequest
);

// ============================================================================
// ORGAN MATCH MANAGEMENT
// ============================================================================

// Verify organ matches
router.put(
  "/matches/:matchId/verify",
  [
    body("action")
      .isIn(["verify", "reject"])
      .withMessage("Action must be verify or reject"),
    body("notes")
      .optional()
      .trim()
      .isLength({ max: 500 })
      .withMessage("Notes must not exceed 500 characters"),
  ],
  checkValidation,
  adminController.verifyOrganMatch
);

// Create organ match manually
router.post(
  "/matches",
  [
    body("organ_id").isInt().withMessage("Organ ID must be an integer"),
    body("request_id").isInt().withMessage("Request ID must be an integer"),
    body("compatibility_score")
      .isDecimal({ min: 0, max: 100 })
      .withMessage("Compatibility score must be between 0 and 100"),
    body("blood_compatibility")
      .isBoolean()
      .withMessage("Blood compatibility must be true or false"),
    body("tissue_compatibility")
      .isBoolean()
      .withMessage("Tissue compatibility must be true or false"),
    body("size_compatibility")
      .isBoolean()
      .withMessage("Size compatibility must be true or false"),
    body("notes")
      .optional()
      .trim()
      .isLength({ max: 500 })
      .withMessage("Notes must not exceed 500 characters"),
  ],
  checkValidation,
  adminController.createOrganMatch
);

// ============================================================================
// SURGERY MANAGEMENT
// ============================================================================

// Schedule surgery
router.post(
  "/surgeries/schedule",
  [
    body("match_id").isInt().withMessage("Match ID must be an integer"),
    body("hospital_id").isInt().withMessage("Hospital ID must be an integer"),
    body("lead_surgeon_id")
      .isInt()
      .withMessage("Lead surgeon ID must be an integer"),
    body("surgery_type")
      .trim()
      .isLength({ min: 5, max: 100 })
      .withMessage("Surgery type must be between 5 and 100 characters"),
    body("scheduled_at")
      .isISO8601()
      .withMessage("Scheduled time must be a valid date"),
  ],
  checkValidation,
  adminController.scheduleSurgery
);

// ============================================================================
// USER MANAGEMENT
// ============================================================================

// Delete/Deactivate user (soft delete)
router.delete("/users/:userType/:userId", adminController.deleteUser);

// Add route for verifying users
router.put(
  "/verify-user",
  [
    body("userId").isInt().withMessage("User ID must be an integer"),
    body("userType")
      .isIn(["administrator", "donor", "recipient"])
      .withMessage("Invalid user type"),
  ],
  checkValidation,
  adminController.verifyUser
);

// ============================================================================
// AUDIT AND LOGGING
// ============================================================================

// Get audit logs
router.get("/audit-logs", adminController.getAuditLogs);

// ============================================================================
// SYSTEM MAINTENANCE ROUTES
// ============================================================================

// Get system health check
router.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "System is running normally",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// Get database connection status
router.get("/database/status", async (req, res) => {
  try {
    const { executeQuery } = require("../config/db");
    await executeQuery("SELECT 1 as status");
    res.status(200).json({
      success: true,
      message: "Database connection is healthy",
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Database connection failed",
      error: error.message,
    });
  }
});

module.exports = router;
