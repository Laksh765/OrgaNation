const { executeQuery } = require("../config/db");
const { catchAsync, AppError } = require("../middleware/errorHandler");

// Get all system statistics
const getSystemStatistics = catchAsync(async (req, res, next) => {
  // Overall system stats
  const systemStats = await executeQuery(`
        SELECT
            (SELECT COUNT(*) FROM donors WHERE is_active = TRUE) as total_donors,
            (SELECT COUNT(*) FROM recipients WHERE is_active = TRUE) as total_recipients,
            (SELECT COUNT(*) FROM hospitals WHERE is_active = TRUE) as total_hospitals,
            (SELECT COUNT(*) FROM medical_staff WHERE is_active = TRUE) as total_staff,
            (SELECT COUNT(*) FROM administrators WHERE is_active = TRUE) as total_administrators,
            (SELECT COUNT(*) FROM organs WHERE is_available = TRUE) as available_organs,
            (SELECT COUNT(*) FROM transplant_requests WHERE request_status = 'Pending') as pending_requests,
            (SELECT COUNT(*) FROM organ_matches WHERE match_status = 'Potential') as potential_matches,
            (SELECT COUNT(*) FROM surgeries WHERE surgery_status = 'Scheduled') as scheduled_surgeries,
            (SELECT COUNT(*) FROM surgeries WHERE outcome = 'Successful') as successful_surgeries
    `);

  res.status(200).json({
    success: true,
    data: {
      statistics: systemStats[0],
    },
  });
});

// Get all data from views for admin dashboard
const getAllViewsData = catchAsync(async (req, res, next) => {
  const [donors, recipients, hospitals, staff, administrators] =
    await Promise.all([
      executeQuery(
        "SELECT * FROM v_donor_details ORDER BY created_at DESC LIMIT 10"
      ),
      executeQuery(
        "SELECT * FROM v_recipient_details ORDER BY created_at DESC LIMIT 10"
      ),
      executeQuery(
        "SELECT * FROM v_hospital_info ORDER BY created_at DESC LIMIT 10"
      ),
      executeQuery(
        "SELECT * FROM v_staff_details ORDER BY created_at DESC LIMIT 10"
      ),
      executeQuery(
        "SELECT * FROM v_admin_details ORDER BY created_at DESC LIMIT 10"
      ),
    ]);

  res.status(200).json({
    success: true,
    data: {
      donors,
      recipients,
      hospitals,
      staff,
      administrators,
    },
  });
});

// Get specific view data
const getViewData = (viewName) =>
  catchAsync(async (req, res, next) => {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const offset = (page - 1) * limit;

    const validViews = [
      "v_donor_details",
      "v_recipient_details",
      "v_hospital_info",
      "v_staff_details",
      "v_admin_details",
      "v_organ_details",
    ];

    if (!validViews.includes(viewName)) {
      return next(new AppError("Invalid view name", 400));
    }

    const data = await executeQuery(
      `SELECT * FROM ${viewName} ORDER BY created_at DESC LIMIT ? OFFSET ?`,
      [limit, offset]
    );

    // Get total count for pagination
    const tableName = viewName.replace("v_", "").replace("_details", "s");
    const adjustedTableName =
      tableName === "staffs"
        ? "medical_staff"
        : tableName === "admins"
        ? "administrators"
        : tableName;

    const totalCount = await executeQuery(
      `SELECT COUNT(*) as count FROM ${adjustedTableName} WHERE is_active = TRUE`
    );

    res.status(200).json({
      success: true,
      data: {
        [viewName]: data,
        pagination: {
          page,
          limit,
          total: totalCount[0].count,
          pages: Math.ceil(totalCount[0].count / limit),
        },
      },
    });
  });

// Manage transplant requests (Approve/Reject)
const manageTransplantRequest = catchAsync(async (req, res, next) => {
  const { requestId } = req.params;
  const { action, notes } = req.body; // action: 'approve' or 'reject'
  const adminId = req.user.userId;

  if (!["approve", "reject"].includes(action)) {
    return next(new AppError('Invalid action. Use "approve" or "reject"', 400));
  }

  // Check if request exists and is pending
  const request = await executeQuery(
    'SELECT * FROM transplant_requests WHERE request_id = ? AND request_status IN ("Pending", "Under Review")',
    [requestId]
  );

  if (request.length === 0) {
    return next(new AppError("Request not found or already processed", 404));
  }

  const newStatus = action === "approve" ? "Approved" : "Rejected";

  await executeQuery(
    `UPDATE transplant_requests 
         SET request_status = ?, approved_by = ?, approved_at = CURRENT_TIMESTAMP
         WHERE request_id = ?`,
    [newStatus, adminId, requestId]
  );

  // Add notification to recipient
  const recipient = await executeQuery(
    "SELECT recipient_id FROM transplant_requests WHERE request_id = ?",
    [requestId]
  );

  if (recipient.length > 0) {
    await executeQuery(
      `INSERT INTO notifications (user_type, user_id, title, message, type, related_entity_type, related_entity_id)
             VALUES ('recipient', ?, ?, ?, ?, 'request', ?)`,
      [
        recipient[0].recipient_id,
        `Request ${action}d`,
        notes ||
          `Your transplant request has been ${action}d by administration.`,
        action === "approve" ? "success" : "warning",
        requestId,
      ]
    );
  }

  res.status(200).json({
    success: true,
    message: `Request ${action}d successfully`,
  });
});

// Verify organ matches
const verifyOrganMatch = catchAsync(async (req, res, next) => {
  const { matchId } = req.params;
  const { action, notes } = req.body; // action: 'verify' or 'reject'
  const adminId = req.user.userId;

  if (!["verify", "reject"].includes(action)) {
    return next(new AppError('Invalid action. Use "verify" or "reject"', 400));
  }

  // Check if match exists and is potential
  const match = await executeQuery(
    'SELECT * FROM organ_matches WHERE match_id = ? AND match_status = "Potential"',
    [matchId]
  );

  if (match.length === 0) {
    return next(new AppError("Match not found or already processed", 404));
  }

  const newStatus = action === "verify" ? "Verified" : "Rejected";

  await executeQuery(
    `UPDATE organ_matches 
         SET match_status = ?, verified_by = ?, verified_at = CURRENT_TIMESTAMP, notes = ?
         WHERE match_id = ?`,
    [newStatus, adminId, notes, matchId]
  );

  res.status(200).json({
    success: true,
    message: `Match ${
      action === "verify" ? "verified" : "rejected"
    } successfully`,
  });
});

// Create organ match manually
const createOrganMatch = catchAsync(async (req, res, next) => {
  const {
    organ_id,
    request_id,
    compatibility_score,
    blood_compatibility,
    tissue_compatibility,
    size_compatibility,
    notes,
  } = req.body;

  // Verify organ and request exist
  const [organ, request] = await Promise.all([
    executeQuery(
      "SELECT * FROM organs WHERE organ_id = ? AND is_available = TRUE",
      [organ_id]
    ),
    executeQuery(
      'SELECT * FROM transplant_requests WHERE request_id = ? AND request_status = "Approved"',
      [request_id]
    ),
  ]);

  if (organ.length === 0) {
    return next(new AppError("Organ not found or not available", 404));
  }

  if (request.length === 0) {
    return next(new AppError("Request not found or not approved", 404));
  }

  // Check if match already exists
  const existingMatch = await executeQuery(
    "SELECT * FROM organ_matches WHERE organ_id = ? AND request_id = ?",
    [organ_id, request_id]
  );

  if (existingMatch.length > 0) {
    return next(
      new AppError("Match already exists for this organ and request", 400)
    );
  }

  const result = await executeQuery(
    `INSERT INTO organ_matches (organ_id, request_id, compatibility_score, 
                                   blood_compatibility, tissue_compatibility, size_compatibility, 
                                   match_status, notes, verified_by, verified_at)
         VALUES (?, ?, ?, ?, ?, ?, 'Verified', ?, ?, CURRENT_TIMESTAMP)`,
    [
      organ_id,
      request_id,
      compatibility_score,
      blood_compatibility,
      tissue_compatibility,
      size_compatibility,
      notes,
      req.user.userId,
    ]
  );

  const newMatch = await executeQuery(
    "SELECT * FROM organ_matches WHERE match_id = ?",
    [result.insertId]
  );

  res.status(201).json({
    success: true,
    message: "Organ match created successfully",
    data: {
      match: newMatch[0],
    },
  });
});

// Schedule surgery
const scheduleSurgery = catchAsync(async (req, res, next) => {
  const { match_id, hospital_id, lead_surgeon_id, surgery_type, scheduled_at } =
    req.body;

  // Verify match is confirmed
  const match = await executeQuery(
    'SELECT * FROM organ_matches WHERE match_id = ? AND match_status = "Verified"',
    [match_id]
  );

  if (match.length === 0) {
    return next(new AppError("Match not found or not verified", 404));
  }

  // Check if surgery already scheduled for this match
  const existingSurgery = await executeQuery(
    "SELECT * FROM surgeries WHERE match_id = ?",
    [match_id]
  );

  if (existingSurgery.length > 0) {
    return next(new AppError("Surgery already scheduled for this match", 400));
  }

  // Verify surgeon exists and belongs to hospital
  const surgeon = await executeQuery(
    "SELECT * FROM medical_staff WHERE staff_id = ? AND hospital_id = ? AND is_active = TRUE",
    [lead_surgeon_id, hospital_id]
  );

  if (surgeon.length === 0) {
    return next(
      new AppError(
        "Surgeon not found or not associated with this hospital",
        404
      )
    );
  }

  const result = await executeQuery(
    `INSERT INTO surgeries (match_id, hospital_id, lead_surgeon_id, surgery_type, scheduled_at)
         VALUES (?, ?, ?, ?, ?)`,
    [match_id, hospital_id, lead_surgeon_id, surgery_type, scheduled_at]
  );

  // Update match status to confirmed
  await executeQuery(
    'UPDATE organ_matches SET match_status = "Confirmed" WHERE match_id = ?',
    [match_id]
  );

  const newSurgery = await executeQuery(
    "SELECT * FROM surgeries WHERE surgery_id = ?",
    [result.insertId]
  );

  res.status(201).json({
    success: true,
    message: "Surgery scheduled successfully",
    data: {
      surgery: newSurgery[0],
    },
  });
});

// Get audit logs
const getAuditLogs = catchAsync(async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const offset = (page - 1) * limit;
  const { user_type, action, table_name } = req.query;

  let query = "SELECT * FROM audit_logs WHERE 1=1";
  const params = [];

  if (user_type) {
    query += " AND user_type = ?";
    params.push(user_type);
  }

  if (action) {
    query += " AND action = ?";
    params.push(action);
  }

  if (table_name) {
    query += " AND table_name = ?";
    params.push(table_name);
  }

  query += " ORDER BY created_at DESC LIMIT ? OFFSET ?";
  params.push(limit, offset);

  const logs = await executeQuery(query, params);

  const totalCount = await executeQuery(
    "SELECT COUNT(*) as count FROM audit_logs"
  );

  res.status(200).json({
    success: true,
    data: {
      logs,
      pagination: {
        page,
        limit,
        total: totalCount[0].count,
        pages: Math.ceil(totalCount[0].count / limit),
      },
    },
  });
});

// Delete user (soft delete)
const deleteUser = catchAsync(async (req, res, next) => {
  const { userType, userId } = req.params;

  const validUserTypes = ["donor", "recipient", "hospital", "staff", "admin"];
  if (!validUserTypes.includes(userType)) {
    return next(new AppError("Invalid user type", 400));
  }

  const tableName =
    userType === "staff"
      ? "medical_staff"
      : userType === "admin"
      ? "administrators"
      : `${userType}s`;
  const idField =
    userType === "staff"
      ? "staff_id"
      : userType === "admin"
      ? "admin_id"
      : `${userType}_id`;

  // Check if user exists
  const user = await executeQuery(
    `SELECT * FROM ${tableName} WHERE ${idField} = ?`,
    [userId]
  );

  if (user.length === 0) {
    return next(new AppError("User not found", 404));
  }

  // Soft delete by setting is_active to FALSE
  await executeQuery(
    `UPDATE ${tableName} SET is_active = FALSE WHERE ${idField} = ?`,
    [userId]
  );

  res.status(200).json({
    success: true,
    message: "User deactivated successfully",
  });
});

// Get admin dashboard
const getAdminDashboard = catchAsync(async (req, res, next) => {
  // Get comprehensive statistics
  const stats = await executeQuery(`
        SELECT 
            (SELECT COUNT(*) FROM donors WHERE is_active = TRUE) as total_donors,
            (SELECT COUNT(*) FROM recipients WHERE is_active = TRUE) as total_recipients,
            (SELECT COUNT(*) FROM hospitals WHERE is_active = TRUE) as total_hospitals,
            (SELECT COUNT(*) FROM medical_staff WHERE is_active = TRUE) as total_staff,
            (SELECT COUNT(*) FROM organs WHERE is_available = TRUE) as available_organs,
            (SELECT COUNT(*) FROM transplant_requests WHERE request_status = 'Pending') as pending_requests,
            (SELECT COUNT(*) FROM organ_matches WHERE match_status = 'Potential') as potential_matches,
            (SELECT COUNT(*) FROM surgeries WHERE surgery_status = 'Scheduled') as scheduled_surgeries,
            (SELECT COUNT(*) FROM surgeries WHERE outcome = 'Successful') as successful_surgeries,
            (SELECT ROUND(AVG(CASE WHEN outcome = 'Successful' THEN 100.0 ELSE 0.0 END), 2) FROM surgeries WHERE outcome IS NOT NULL) as success_rate
    `);

  // Get recent activities across all entities
  const recentActivities = await executeQuery(`
        SELECT 'donor_registered' as activity_type, d.name as description, d.created_at as date
        FROM donors d WHERE d.created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
        UNION ALL
        SELECT 'recipient_registered' as activity_type, r.name as description, r.created_at as date
        FROM recipients r WHERE r.created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
        UNION ALL
        SELECT 'organ_donated' as activity_type, CONCAT(o.organ_type, ' donated') as description, o.created_at as date
        FROM organs o WHERE o.created_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
        UNION ALL
        SELECT 'surgery_completed' as activity_type, CONCAT(s.surgery_type, ' - ', s.outcome) as description, s.completed_at as date
        FROM surgeries s WHERE s.surgery_status = 'Completed' AND s.completed_at >= DATE_SUB(NOW(), INTERVAL 7 DAY)
        ORDER BY date DESC LIMIT 10
    `);

  res.status(200).json({
    success: true,
    data: {
      statistics: stats[0],
      recentActivities,
    },
  });
});

// Add a function to verify users
const verifyUser = catchAsync(async (req, res, next) => {
  const { userId, userType } = req.body; // userType: 'administrator', 'donor', 'recipient'

  if (!["administrator", "donor", "recipient"].includes(userType)) {
    return next(new AppError("Invalid user type", 400));
  }

  const tableName = `${userType}s`; // Pluralize userType to match table names
  const query = `UPDATE ${tableName} SET is_verified = TRUE WHERE id = ?`;

  try {
    const result = await executeQuery(query, [userId]);

    if (result.affectedRows === 0) {
      return next(new AppError("User not found or already verified", 404));
    }

    res.status(200).json({
      success: true,
      message: `${userType} verified successfully`,
    });
  } catch (error) {
    return next(new AppError("Failed to verify user", 500));
  }
});

// Add a new staff member
const addStaffMember = catchAsync(async (req, res, next) => {
  const {
    hospital_id,
    name,
    email,
    phone,
    specialization,
    license_number,
    years_experience,
    role,
  } = req.body;

  // Validate required fields
  if (!hospital_id || !name || !email || !phone || !role) {
    return next(new AppError("Missing required fields", 400));
  }

  // Check if the hospital exists
  const hospital = await executeQuery(
    "SELECT * FROM hospitals WHERE hospital_id = ? AND is_active = TRUE",
    [hospital_id]
  );

  if (hospital.length === 0) {
    return next(new AppError("Hospital not found or inactive", 404));
  }

  // Insert the new staff member
  const result = await executeQuery(
    `INSERT INTO medical_staff (hospital_id, name, email, phone, specialization, license_number, years_experience, role, is_active) 
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, TRUE)`,
    [
      hospital_id,
      name,
      email,
      phone,
      specialization,
      license_number,
      years_experience,
      role,
    ]
  );

  // Fetch the newly added staff member
  const newStaff = await executeQuery(
    "SELECT * FROM medical_staff WHERE staff_id = ?",
    [result.insertId]
  );

  res.status(201).json({
    success: true,
    message: "Staff member added successfully",
    data: newStaff[0],
  });
});

module.exports = {
  getSystemStatistics,
  getAllViewsData,
  getViewData,
  manageTransplantRequest,
  verifyOrganMatch,
  createOrganMatch,
  scheduleSurgery,
  getAuditLogs,
  deleteUser,
  getAdminDashboard,
  verifyUser,
  addStaffMember,
};
