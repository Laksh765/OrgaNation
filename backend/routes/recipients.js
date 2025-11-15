const express = require("express");
const { body } = require("express-validator");
const recipientController = require("../controllers/recipientController");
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

// Transplant request validation
const requestValidation = [
  body("organ_type")
    .isIn([
      "Heart",
      "Liver",
      "Kidney",
      "Lung",
      "Pancreas",
      "Cornea",
      "Bone Marrow",
      "Small Intestine",
    ])
    .withMessage("Invalid organ type"),
  body("urgency_level")
    .optional()
    .isIn(["Critical", "High", "Medium", "Low"])
    .withMessage("Urgency level must be Critical, High, Medium, or Low"),
  body("medical_reason")
    .trim()
    .isLength({ min: 10, max: 1000 })
    .withMessage("Medical reason must be between 10 and 1000 characters"),
  body("doctor_recommendation")
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage("Doctor recommendation must not exceed 1000 characters"),
];

// ============================================================================
// ADMIN ONLY ROUTES
// ============================================================================

// Get all recipients (Admin only)
router.get(
  "/",
  authenticateToken,
  authorize("admin"),
  recipientController.getAllRecipients
);

// Get recipient by ID (Admin only)
router.get(
  "/:id",
  authenticateToken,
  authorize("admin"),
  recipientController.getRecipientById
);

// ============================================================================
// RECIPIENT ROUTES (Own data only)
// ============================================================================

// Get recipient's dashboard
router.get(
  "/dashboard/me",
  authenticateToken,
  authorize("recipient"),
  recipientController.getRecipientDashboard
);

// Get recipient's transplant requests
router.get(
  "/requests/me",
  authenticateToken,
  authorize("recipient"),
  recipientController.getRecipientRequests
);

// Get specific recipient's requests (Admin can access any, Recipient only own)
router.get(
  "/:id/requests",
  authenticateToken,
  authorize("recipient", "admin"),
  requireOwnership,
  recipientController.getRecipientRequests
);

// Create new transplant request
router.post(
  "/requests",
  authenticateToken,
  authorize("recipient"),
  requestValidation,
  checkValidation,
  recipientController.submitTransplantRequest
);

// Update transplant request
router.put(
  "/requests/:requestId",
  authenticateToken,
  authorize("recipient"),
  requestValidation,
  checkValidation,
  recipientController.updateTransplantRequest
);

// Cancel transplant request
router.delete(
  "/requests/:requestId",
  authenticateToken,
  authorize("recipient"),
  recipientController.cancelTransplantRequest
);

// ============================================================================
// MATCH ROUTES
// ============================================================================

// Get recipient's organ matches
router.get(
  "/matches/me",
  authenticateToken,
  authorize("recipient"),
  recipientController.getRecipientMatches
);

// Get specific recipient's matches (Admin can access any, Recipient only own)
router.get(
  "/:id/matches",
  authenticateToken,
  authorize("recipient", "admin"),
  requireOwnership,
  recipientController.getRecipientMatches
);

// ============================================================================
// NOTIFICATION ROUTES
// ============================================================================

// Get recipient's notifications
router.get(
  "/notifications/me",
  authenticateToken,
  authorize("recipient"),
  recipientController.getRecipientNotifications
);

// Mark notifications as read (reuse donor controller logic)
router.put(
  "/notifications/read",
  authenticateToken,
  authorize("recipient"),
  [
    body("notificationIds")
      .isArray()
      .withMessage("Notification IDs must be an array"),
    body("notificationIds.*")
      .isInt()
      .withMessage("Each notification ID must be an integer"),
  ],
  checkValidation,
  // Note: We'll need to create this function or adapt the donor one
  (req, res, next) => {
    // Temporary implementation - reuse notification logic
    req.user.userType = "recipient";
    next();
  }
);

module.exports = router;
