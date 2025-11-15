const express = require("express");
const { body } = require("express-validator");
const donorController = require("../controllers/donorController");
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

// Organ validation
const organValidation = [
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
  body("organ_condition")
    .optional()
    .isIn(["Excellent", "Good", "Fair", "Poor"])
    .withMessage("Organ condition must be Excellent, Good, Fair, or Poor"),
  body("viability_hours")
    .optional()
    .isInt({ min: 1, max: 168 })
    .withMessage("Viability hours must be between 1 and 168 hours"),
  body("storage_location")
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage("Storage location must not exceed 100 characters"),
  body("preservation_method")
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage("Preservation method must not exceed 100 characters"),
  body("medical_notes")
    .optional()
    .trim()
    .isLength({ max: 1000 })
    .withMessage("Medical notes must not exceed 1000 characters"),
];

// ============================================================================
// ADMIN ONLY ROUTES
// ============================================================================

// Get all donors (Admin only)
router.get(
  "/",
  authenticateToken,
  authorize("admin"),
  donorController.getAllDonors
);

// Get donor by ID (Admin only)
router.get(
  "/:id",
  authenticateToken,
  authorize("admin"),
  donorController.getDonorById
);

// ============================================================================
// DONOR ROUTES (Own data only)
// ============================================================================

// Get donor's dashboard
router.get(
  "/dashboard/me",
  authenticateToken,
  authorize("donor"),
  donorController.getDonorDashboard
);

// Get donor's organs
router.get(
  "/organs/me",
  authenticateToken,
  authorize("donor"),
  donorController.getDonorOrgans
);

// Get specific donor's organs (Admin can access any, Donor only own)
router.get(
  "/:id/organs",
  authenticateToken,
  authorize("donor", "admin"),
  requireOwnership,
  donorController.getDonorOrgans
);

// Add new organ donation
router.post(
  "/organs",
  authenticateToken,
  authorize("donor"),
  organValidation,
  checkValidation,
  donorController.addOrganDonation
);

// Update organ information
router.put(
  "/organs/:organId",
  authenticateToken,
  authorize("donor"),
  organValidation,
  checkValidation,
  donorController.updateOrgan
);

// ============================================================================
// NOTIFICATION ROUTES
// ============================================================================

// Get donor's notifications
router.get(
  "/notifications/me",
  authenticateToken,
  authorize("donor"),
  donorController.getDonorNotifications
);

// Mark notifications as read
router.put(
  "/notifications/read",
  authenticateToken,
  authorize("donor"),
  [
    body("notificationIds")
      .isArray()
      .withMessage("Notification IDs must be an array"),
    body("notificationIds.*")
      .isInt()
      .withMessage("Each notification ID must be an integer"),
  ],
  checkValidation,
  donorController.markNotificationsRead
);

module.exports = router;
