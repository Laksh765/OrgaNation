const { executeQuery } = require("../config/db");
const { catchAsync, AppError } = require("../middleware/errorHandler");

// Get all medical staff (Admin only)
const getAllMedicalStaff = catchAsync(async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const offset = (page - 1) * limit;

  const staff = await executeQuery(
    "SELECT * FROM v_staff_details ORDER BY created_at DESC LIMIT ? OFFSET ?",
    [limit, offset]
  );

  const totalCount = await executeQuery(
    "SELECT COUNT(*) as count FROM medical_staff WHERE is_active = TRUE"
  );
  const total = totalCount[0].count;

  res.status(200).json({
    success: true,
    data: {
      staff,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    },
  });
});

// Get staff member by ID
const getStaffById = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const staff = await executeQuery(
    "SELECT * FROM v_staff_details WHERE staff_id = ?",
    [id]
  );

  if (staff.length === 0) {
    return next(new AppError("Staff member not found", 404));
  }

  res.status(200).json({
    success: true,
    data: {
      staff: staff[0],
    },
  });
});

// Get staff's assigned surgeries
const getStaffSurgeries = catchAsync(async (req, res, next) => {
  const staffId =
    req.user.userType === "staff" ? req.user.userId : req.params.id;
  const { status } = req.query;

  let query = `
        SELECT s.surgery_id, s.surgery_type, s.scheduled_at, s.started_at, 
               s.completed_at, s.surgery_status, s.outcome, s.operation_notes,
               s.complications, s.recovery_notes, s.created_at,
               r.name as recipient_name, r.age as recipient_age, r.blood_type as recipient_blood_type,
               o.organ_type, o.organ_condition, o.viability_hours,
               d.name as donor_name, d.blood_type as donor_blood_type,
               h.name as hospital_name
        FROM surgeries s
        JOIN organ_matches om ON s.match_id = om.match_id
        JOIN transplant_requests tr ON om.request_id = tr.request_id
        JOIN recipients r ON tr.recipient_id = r.recipient_id
        JOIN organs o ON om.organ_id = o.organ_id
        JOIN donors d ON o.donor_id = d.donor_id
        JOIN hospitals h ON s.hospital_id = h.hospital_id
        WHERE s.lead_surgeon_id = ?
    `;

  const params = [staffId];

  if (status) {
    query += " AND s.surgery_status = ?";
    params.push(status);
  }

  query += " ORDER BY s.scheduled_at ASC";

  const surgeries = await executeQuery(query, params);

  res.status(200).json({
    success: true,
    data: {
      surgeries,
    },
  });
});

// Get available organs for medical staff
const getAvailableOrgans = catchAsync(async (req, res, next) => {
  const { organ_type, blood_type, condition } = req.query;

  let query = "SELECT * FROM v_organ_details WHERE 1=1";
  const params = [];

  if (organ_type) {
    query += " AND organ_type = ?";
    params.push(organ_type);
  }

  if (blood_type) {
    query += " AND donor_blood_type = ?";
    params.push(blood_type);
  }

  if (condition) {
    query += " AND organ_condition = ?";
    params.push(condition);
  }

  // Only show organs that are still viable
  query +=
    " AND (hours_since_harvest IS NULL OR hours_since_harvest < viability_hours)";
  query += " ORDER BY created_at DESC";

  const organs = await executeQuery(query, params);

  res.status(200).json({
    success: true,
    data: {
      organs,
    },
  });
});

// Update surgery details
const updateSurgery = catchAsync(async (req, res, next) => {
  const { surgeryId } = req.params;
  const staffId = req.user.userId;
  const updateFields = req.body;

  // Verify surgery is assigned to this staff member
  const surgery = await executeQuery(
    "SELECT * FROM surgeries WHERE surgery_id = ? AND lead_surgeon_id = ?",
    [surgeryId, staffId]
  );

  if (surgery.length === 0) {
    return next(new AppError("Surgery not found or access denied", 404));
  }

  if (Object.keys(updateFields).length === 0) {
    return next(new AppError("No valid fields to update", 400));
  }

  // Handle surgery status updates with timestamps
  if (updateFields.surgery_status) {
    switch (updateFields.surgery_status) {
      case "In Progress":
        updateFields.started_at = new Date();
        break;
      case "Completed":
      case "Failed":
        updateFields.completed_at = new Date();
        break;
    }
  }

  const fields = Object.keys(updateFields)
    .map((key) => `${key} = ?`)
    .join(", ");
  const values = [...Object.values(updateFields), surgeryId];

  await executeQuery(
    `UPDATE surgeries SET ${fields} WHERE surgery_id = ?`,
    values
  );

  const updatedSurgery = await executeQuery(
    "SELECT * FROM surgeries WHERE surgery_id = ?",
    [surgeryId]
  );

  res.status(200).json({
    success: true,
    message: "Surgery updated successfully",
    data: {
      surgery: updatedSurgery[0],
    },
  });
});

// Start surgery
const startSurgery = catchAsync(async (req, res, next) => {
  const { surgeryId } = req.params;
  const staffId = req.user.userId;
  const { operation_notes } = req.body;

  // Verify surgery is assigned to this staff member and is scheduled
  const surgery = await executeQuery(
    'SELECT * FROM surgeries WHERE surgery_id = ? AND lead_surgeon_id = ? AND surgery_status = "Scheduled"',
    [surgeryId, staffId]
  );

  if (surgery.length === 0) {
    return next(
      new AppError(
        "Surgery not found, not assigned to you, or not scheduled",
        404
      )
    );
  }

  await executeQuery(
    `UPDATE surgeries 
         SET surgery_status = 'In Progress', started_at = CURRENT_TIMESTAMP, operation_notes = ?
         WHERE surgery_id = ?`,
    [operation_notes, surgeryId]
  );

  res.status(200).json({
    success: true,
    message: "Surgery started successfully",
  });
});

// Complete surgery
const completeSurgery = catchAsync(async (req, res, next) => {
  const { surgeryId } = req.params;
  const staffId = req.user.userId;
  const { outcome, complications, recovery_notes, operation_notes } = req.body;

  // Verify surgery is assigned to this staff member and is in progress
  const surgery = await executeQuery(
    'SELECT * FROM surgeries WHERE surgery_id = ? AND lead_surgeon_id = ? AND surgery_status = "In Progress"',
    [surgeryId, staffId]
  );

  if (surgery.length === 0) {
    return next(
      new AppError(
        "Surgery not found, not assigned to you, or not in progress",
        404
      )
    );
  }

  // Update surgery as completed
  await executeQuery(
    `UPDATE surgeries 
         SET surgery_status = 'Completed', completed_at = CURRENT_TIMESTAMP, 
             outcome = ?, complications = ?, recovery_notes = ?, operation_notes = ?
         WHERE surgery_id = ?`,
    [outcome, complications, recovery_notes, operation_notes, surgeryId]
  );

  // If surgery was successful, mark the organ as no longer available
  if (outcome === "Successful") {
    await executeQuery(
      `UPDATE organs o
             JOIN organ_matches om ON o.organ_id = om.organ_id
             JOIN surgeries s ON om.match_id = s.match_id
             SET o.is_available = FALSE
             WHERE s.surgery_id = ?`,
      [surgeryId]
    );
  }

  res.status(200).json({
    success: true,
    message: "Surgery completed successfully",
  });
});

// Get staff notifications
const getStaffNotifications = catchAsync(async (req, res, next) => {
  const staffId = req.user.userId;

  const notifications = await executeQuery(
    `SELECT * FROM notifications 
         WHERE user_type = 'staff' AND user_id = ? 
         ORDER BY created_at DESC LIMIT 20`,
    [staffId]
  );

  res.status(200).json({
    success: true,
    data: {
      notifications,
    },
  });
});

// Get staff dashboard statistics
const getStaffDashboard = catchAsync(async (req, res, next) => {
  const staffId = req.user.userId;

  // Get staff statistics
  const stats = await executeQuery(
    `SELECT 
            COUNT(s.surgery_id) as total_surgeries,
            COUNT(CASE WHEN s.surgery_status = 'Scheduled' THEN 1 END) as scheduled_surgeries,
            COUNT(CASE WHEN s.surgery_status = 'In Progress' THEN 1 END) as ongoing_surgeries,
            COUNT(CASE WHEN s.surgery_status = 'Completed' THEN 1 END) as completed_surgeries,
            COUNT(CASE WHEN s.outcome = 'Successful' THEN 1 END) as successful_surgeries,
            ROUND(AVG(CASE WHEN s.outcome = 'Successful' THEN 100.0 ELSE 0.0 END), 2) as success_rate
         FROM surgeries s
         WHERE s.lead_surgeon_id = ?`,
    [staffId]
  );

  // Get upcoming surgeries
  const upcomingSurgeries = await executeQuery(
    `SELECT s.surgery_id, s.surgery_type, s.scheduled_at, 
                r.name as recipient_name, o.organ_type
         FROM surgeries s
         JOIN organ_matches om ON s.match_id = om.match_id
         JOIN transplant_requests tr ON om.request_id = tr.request_id
         JOIN recipients r ON tr.recipient_id = r.recipient_id
         JOIN organs o ON om.organ_id = o.organ_id
         WHERE s.lead_surgeon_id = ? AND s.surgery_status = 'Scheduled'
         ORDER BY s.scheduled_at ASC LIMIT 5`,
    [staffId]
  );

  // Get recent activities
  const recentActivities = await executeQuery(
    `SELECT 
            'surgery_assigned' as activity_type,
            CONCAT(s.surgery_type, ' assigned') as description,
            s.created_at as date
         FROM surgeries s
         WHERE s.lead_surgeon_id = ?
         ORDER BY date DESC LIMIT 5`,
    [staffId]
  );

  // Get unread notifications count
  const unreadCount = await executeQuery(
    `SELECT COUNT(*) as count FROM notifications 
         WHERE user_type = 'staff' AND user_id = ? AND is_read = FALSE`,
    [staffId]
  );

  res.status(200).json({
    success: true,
    data: {
      statistics: stats[0],
      upcomingSurgeries,
      recentActivities,
      unreadNotifications: unreadCount[0].count,
    },
  });
});

module.exports = {
  getAllMedicalStaff,
  getStaffById,
  getStaffSurgeries,
  getAvailableOrgans,
  updateSurgery,
  startSurgery,
  completeSurgery,
  getStaffNotifications,
  getStaffDashboard,
};
