const jwt = require("jsonwebtoken");
const { executeQuery } = require("../config/db");

// Authentication middleware
const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers["authorization"];
    const token = authHeader && authHeader.split(" ")[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Access token required",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;

    // Verify user still exists and is active
    const userTable = `${decoded.userType}s`;
    let userIdField;

    switch (decoded.userType) {
      case "admin":
        userIdField = "admin_id";
        break;
      case "donor":
        userIdField = "donor_id";
        break;
      case "recipient":
        userIdField = "recipient_id";
        break;
      case "hospital":
        userIdField = "hospital_id";
        break;
      case "staff":
        userIdField = "staff_id";
        userTable = "medical_staff";
        break;
      default:
        return res.status(401).json({
          success: false,
          message: "Invalid user type",
        });
    }

    const query = `SELECT ${userIdField}, is_active FROM ${userTable} WHERE ${userIdField} = ? AND is_active = TRUE`;
    const user = await executeQuery(query, [decoded.userId]);

    if (user.length === 0) {
      return res.status(401).json({
        success: false,
        message: "User not found or inactive",
      });
    }

    next();
  } catch (error) {
    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({
        success: false,
        message: "Invalid token",
      });
    } else if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        success: false,
        message: "Token expired",
      });
    }

    console.error("Authentication error:", error);
    return res.status(500).json({
      success: false,
      message: "Authentication failed",
    });
  }
};

// Authorization middleware for specific user types
const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    if (!allowedRoles.includes(req.user.userType)) {
      return res.status(403).json({
        success: false,
        message: "Insufficient permissions",
      });
    }

    next();
  };
};

// Admin-only authorization
const requireAdmin = authorize("admin");

// Hospital or Admin authorization
const requireHospitalOrAdmin = authorize("hospital", "admin");

// Staff, Hospital or Admin authorization
const requireStaffOrHospitalOrAdmin = authorize("staff", "hospital", "admin");

// User can only access their own data
const requireOwnership = (req, res, next) => {
  const { userId, userType } = req.user;
  const resourceId = req.params.id || req.body.userId || req.query.userId;

  // Admin can access everything
  if (userType === "admin") {
    return next();
  }

  // Check if user is accessing their own data
  if (parseInt(resourceId) !== parseInt(userId)) {
    return res.status(403).json({
      success: false,
      message: "Access denied - can only access own data",
    });
  }

  next();
};

module.exports = {
  authenticateToken,
  authorize,
  requireAdmin,
  requireHospitalOrAdmin,
  requireStaffOrHospitalOrAdmin,
  requireOwnership,
};
