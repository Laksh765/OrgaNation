const { executeQuery } = require("../config/db");
const { catchAsync, AppError } = require("../middleware/errorHandler");

// Get all recipients (Admin only)
const getAllRecipients = catchAsync(async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const offset = (page - 1) * limit;

  const recipients = await executeQuery(
    `SELECT * FROM v_recipient_details LIMIT ? OFFSET ?`,
    [limit, offset]
  );

  const totalCount = await executeQuery(
    "SELECT COUNT(*) as count FROM recipients WHERE is_active = TRUE"
  );

  res.status(200).json({
    success: true,
    data: {
      recipients,
      pagination: {
        page,
        limit,
        total: totalCount[0].count,
        pages: Math.ceil(totalCount[0].count / limit),
      },
    },
  });
});

// Get recipient by ID
const getRecipientById = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const recipient = await executeQuery(
    "SELECT * FROM v_recipient_details WHERE recipient_id = ?",
    [id]
  );

  if (recipient.length === 0) {
    return next(new AppError("Recipient not found", 404));
  }

  res.status(200).json({
    success: true,
    data: {
      recipient: recipient[0],
    },
  });
});

// Get recipient's transplant requests
const getRecipientRequests = catchAsync(async (req, res, next) => {
  const recipientId = req.params.id || req.user.userId;

  const requests = await executeQuery(
    `SELECT tr.*, 
                COUNT(om.match_id) as potential_matches,
                COUNT(CASE WHEN om.match_status = 'Confirmed' THEN 1 END) as confirmed_matches
         FROM transplant_requests tr
         LEFT JOIN organ_matches om ON tr.request_id = om.request_id
         WHERE tr.recipient_id = ?
         GROUP BY tr.request_id
         ORDER BY tr.requested_at DESC`,
    [recipientId]
  );

  res.status(200).json({
    success: true,
    data: {
      requests,
    },
  });
});

// Submit new transplant request
const submitTransplantRequest = catchAsync(async (req, res, next) => {
  const recipientId = req.user.userId;
  const { organ_type, urgency_level, medical_reason, doctor_recommendation } =
    req.body;

  // Validate required fields
  if (!organ_type || !medical_reason) {
    return next(
      new AppError("Organ type and medical reason are required", 400)
    );
  }

  // Check if recipient already has a pending request for this organ type
  const existingRequest = await executeQuery(
    `SELECT request_id FROM transplant_requests 
         WHERE recipient_id = ? AND organ_type = ? 
         AND request_status IN ('Pending', 'Under Review', 'Approved')`,
    [recipientId, organ_type]
  );

  if (existingRequest.length > 0) {
    return next(
      new AppError(`You already have a pending request for ${organ_type}`, 400)
    );
  }

  const result = await executeQuery(
    `INSERT INTO transplant_requests 
         (recipient_id, organ_type, urgency_level, medical_reason, doctor_recommendation) 
         VALUES (?, ?, ?, ?, ?)`,
    [
      recipientId,
      organ_type,
      urgency_level || "Medium",
      medical_reason,
      doctor_recommendation,
    ]
  );

  const newRequest = await executeQuery(
    "SELECT * FROM transplant_requests WHERE request_id = ?",
    [result.insertId]
  );

  res.status(201).json({
    success: true,
    message: "Transplant request submitted successfully",
    data: {
      request: newRequest[0],
    },
  });
});

// Update transplant request
const updateTransplantRequest = catchAsync(async (req, res, next) => {
  const { requestId } = req.params;
  const recipientId = req.user.userId;
  const updateFields = req.body;

  // Check if request belongs to recipient and is still editable
  const request = await executeQuery(
    `SELECT * FROM transplant_requests 
         WHERE request_id = ? AND recipient_id = ? 
         AND request_status IN ('Pending', 'Under Review')`,
    [requestId, recipientId]
  );

  if (request.length === 0) {
    return next(new AppError("Request not found or cannot be updated", 404));
  }

  const fields = Object.keys(updateFields)
    .map((key) => `${key} = ?`)
    .join(", ");
  const values = [...Object.values(updateFields), requestId];

  await executeQuery(
    `UPDATE transplant_requests SET ${fields} WHERE request_id = ?`,
    values
  );

  const updatedRequest = await executeQuery(
    "SELECT * FROM transplant_requests WHERE request_id = ?",
    [requestId]
  );

  res.status(200).json({
    success: true,
    message: "Transplant request updated successfully",
    data: {
      request: updatedRequest[0],
    },
  });
});

// Get recipient matches
const getRecipientMatches = catchAsync(async (req, res, next) => {
  const recipientId = req.params.id || req.user.userId;

  const matches = await executeQuery(
    `SELECT om.*, o.organ_type, o.organ_condition, o.viability_hours,
                d.name as donor_name, d.blood_type as donor_blood_type,
                d.age as donor_age, d.city as donor_city,
                tr.urgency_level, tr.medical_reason,
                CASE 
                    WHEN o.harvested_at IS NOT NULL 
                    THEN TIMESTAMPDIFF(HOUR, o.harvested_at, NOW())
                    ELSE NULL
                END as hours_since_harvest
         FROM organ_matches om
         JOIN organs o ON om.organ_id = o.organ_id
         JOIN donors d ON o.donor_id = d.donor_id
         JOIN transplant_requests tr ON om.request_id = tr.request_id
         WHERE tr.recipient_id = ?
         ORDER BY om.compatibility_score DESC, om.matched_at DESC`,
    [recipientId]
  );

  res.status(200).json({
    success: true,
    data: {
      matches,
    },
  });
});

// Get recipient dashboard stats
const getRecipientDashboard = catchAsync(async (req, res, next) => {
  const recipientId = req.user.userId;

  // Get recipient stats
  const stats = await executeQuery(
    `SELECT 
            COUNT(tr.request_id) as total_requests,
            COUNT(CASE WHEN tr.request_status = 'Pending' THEN 1 END) as pending_requests,
            COUNT(CASE WHEN tr.request_status = 'Approved' THEN 1 END) as approved_requests,
            COUNT(CASE WHEN tr.request_status = 'Matched' THEN 1 END) as matched_requests,
            COUNT(DISTINCT om.match_id) as total_matches,
            COUNT(CASE WHEN om.match_status = 'Confirmed' THEN 1 END) as confirmed_matches
         FROM transplant_requests tr
         LEFT JOIN organ_matches om ON tr.request_id = om.request_id
         WHERE tr.recipient_id = ?`,
    [recipientId]
  );

  // Get recent matches
  const recentMatches = await executeQuery(
    `SELECT om.*, o.organ_type, o.organ_condition,
                d.name as donor_name, d.blood_type as donor_blood_type
         FROM organ_matches om
         JOIN organs o ON om.organ_id = o.organ_id
         JOIN donors d ON o.donor_id = d.donor_id
         JOIN transplant_requests tr ON om.request_id = tr.request_id
         WHERE tr.recipient_id = ?
         ORDER BY om.matched_at DESC
         LIMIT 5`,
    [recipientId]
  );

  // Get upcoming surgeries
  const upcomingSurgeries = await executeQuery(
    `SELECT s.*, s.scheduled_at, ms.name as surgeon_name,
                h.name as hospital_name
         FROM surgeries s
         JOIN organ_matches om ON s.match_id = om.match_id
         JOIN transplant_requests tr ON om.request_id = tr.request_id
         JOIN medical_staff ms ON s.lead_surgeon_id = ms.staff_id
         JOIN hospitals h ON s.hospital_id = h.hospital_id
         WHERE tr.recipient_id = ? AND s.surgery_status IN ('Scheduled', 'In Progress')
         ORDER BY s.scheduled_at ASC`,
    [recipientId]
  );

  res.status(200).json({
    success: true,
    data: {
      stats: stats[0],
      recentMatches,
      upcomingSurgeries,
    },
  });
});

// Get recipient notifications
const getRecipientNotifications = catchAsync(async (req, res, next) => {
  const recipientId = req.user.userId;
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const offset = (page - 1) * limit;

  const notifications = await executeQuery(
    `SELECT * FROM notifications 
         WHERE user_type = 'recipient' AND user_id = ?
         ORDER BY created_at DESC
         LIMIT ? OFFSET ?`,
    [recipientId, limit, offset]
  );

  // Mark notifications as read
  await executeQuery(
    `UPDATE notifications 
         SET is_read = TRUE 
         WHERE user_type = 'recipient' AND user_id = ? AND is_read = FALSE`,
    [recipientId]
  );

  res.status(200).json({
    success: true,
    data: {
      notifications,
    },
  });
});

// Cancel transplant request
const cancelTransplantRequest = catchAsync(async (req, res, next) => {
  const { requestId } = req.params;
  const recipientId = req.user.userId;

  // Check if request belongs to recipient and can be cancelled
  const request = await executeQuery(
    `SELECT * FROM transplant_requests 
         WHERE request_id = ? AND recipient_id = ? 
         AND request_status NOT IN ('Matched', 'Rejected')`,
    [requestId, recipientId]
  );

  if (request.length === 0) {
    return next(new AppError("Request not found or cannot be cancelled", 404));
  }

  await executeQuery(
    `UPDATE transplant_requests 
         SET request_status = 'Rejected' 
         WHERE request_id = ?`,
    [requestId]
  );

  res.status(200).json({
    success: true,
    message: "Transplant request cancelled successfully",
  });
});

module.exports = {
  getAllRecipients,
  getRecipientById,
  getRecipientRequests,
  submitTransplantRequest,
  updateTransplantRequest,
  getRecipientMatches,
  getRecipientDashboard,
  getRecipientNotifications,
  cancelTransplantRequest,
};
