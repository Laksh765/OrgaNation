const { executeQuery } = require("../config/db");
const { catchAsync, AppError } = require("../middleware/errorHandler");

// Get all donors (Admin only)
const getAllDonors = catchAsync(async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const offset = (page - 1) * limit;

  const donors = await executeQuery(
    `SELECT * FROM v_donor_details LIMIT ? OFFSET ?`,
    [limit, offset]
  );

  const totalCount = await executeQuery(
    "SELECT COUNT(*) as count FROM donors WHERE is_active = TRUE"
  );

  res.status(200).json({
    success: true,
    data: {
      donors,
      pagination: {
        page,
        limit,
        total: totalCount[0].count,
        pages: Math.ceil(totalCount[0].count / limit),
      },
    },
  });
});

// Get donor by ID
const getDonorById = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const donor = await executeQuery(
    "SELECT * FROM v_donor_details WHERE donor_id = ?",
    [id]
  );

  if (donor.length === 0) {
    return next(new AppError("Donor not found", 404));
  }

  res.status(200).json({
    success: true,
    data: {
      donor: donor[0],
    },
  });
});

// Get donor's organs
const getDonorOrgans = catchAsync(async (req, res, next) => {
  const donorId = req.params.id || req.user.userId;

  const organs = await executeQuery(
    `SELECT o.*, 
                CASE 
                    WHEN o.harvested_at IS NOT NULL 
                    THEN TIMESTAMPDIFF(HOUR, o.harvested_at, NOW())
                    ELSE NULL
                END as hours_since_harvest,
                CASE 
                    WHEN EXISTS (
                        SELECT 1 FROM organ_matches om 
                        WHERE om.organ_id = o.organ_id 
                        AND om.match_status IN ('Verified', 'Confirmed')
                    ) THEN TRUE
                    ELSE FALSE
                END as is_matched
         FROM organs o 
         WHERE o.donor_id = ? 
         ORDER BY o.created_at DESC`,
    [donorId]
  );

  res.status(200).json({
    success: true,
    data: {
      organs,
    },
  });
});

// Add new organ donation
const addOrganDonation = catchAsync(async (req, res, next) => {
  const donorId = req.user.userId;
  const {
    organ_type = null,
    organ_condition = "Good",
    viability_hours = 24,
    storage_location = null,
    preservation_method = null,
    medical_notes = null,
  } = req.body;

  console.log("User:", req.user);
  console.log("Request Body:", req.body);

  // Validate required fields
  if (!organ_type) {
    return next(new AppError("Organ type is required", 400));
  }

  const result = await executeQuery(
    `INSERT INTO organs 
         (donor_id, organ_type, organ_condition, viability_hours, 
          storage_location, preservation_method, medical_notes) 
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      donorId,
      organ_type,
      organ_condition || "Good",
      viability_hours || 24,
      storage_location,
      preservation_method,
      medical_notes,
    ]
  );

  const newOrgan = await executeQuery(
    "SELECT * FROM organs WHERE organ_id = ?",
    [result.insertId]
  );

  res.status(201).json({
    success: true,
    message: "Organ donation added successfully",
    data: {
      organ: newOrgan[0],
    },
  });
});

// Update organ information
const updateOrgan = catchAsync(async (req, res, next) => {
  const { organId } = req.params;
  const donorId = req.user.userId;
  const updateFields = req.body;

  // Check if organ belongs to donor
  const organ = await executeQuery(
    "SELECT * FROM organs WHERE organ_id = ? AND donor_id = ?",
    [organId, donorId]
  );

  if (organ.length === 0) {
    return next(new AppError("Organ not found or access denied", 404));
  }

  // Check if organ is already matched
  const isMatched = await executeQuery(
    `SELECT om.* FROM organ_matches om 
         WHERE om.organ_id = ? AND om.match_status IN ('Verified', 'Confirmed')`,
    [organId]
  );

  if (isMatched.length > 0) {
    return next(
      new AppError("Cannot update organ - already matched for transplant", 400)
    );
  }

  // Update organ
  const fields = Object.keys(updateFields)
    .map((key) => `${key} = ?`)
    .join(", ");
  const values = [...Object.values(updateFields), organId];

  await executeQuery(`UPDATE organs SET ${fields} WHERE organ_id = ?`, values);

  const updatedOrgan = await executeQuery(
    "SELECT * FROM organs WHERE organ_id = ?",
    [organId]
  );

  res.status(200).json({
    success: true,
    message: "Organ information updated successfully",
    data: {
      organ: updatedOrgan[0],
    },
  });
});

// Get donor dashboard stats
const getDonorDashboard = catchAsync(async (req, res, next) => {
  const donorId = req.user.userId;

  // Get donor stats
  const stats = await executeQuery(
    `SELECT 
            COUNT(o.organ_id) as total_organs,
            COUNT(CASE WHEN o.is_available = TRUE THEN 1 END) as available_organs,
            COUNT(CASE WHEN o.is_available = FALSE THEN 1 END) as used_organs,
            COUNT(DISTINCT om.match_id) as total_matches,
            COUNT(CASE WHEN om.match_status = 'Confirmed' THEN 1 END) as confirmed_matches
         FROM organs o
         LEFT JOIN organ_matches om ON o.organ_id = om.organ_id
         WHERE o.donor_id = ?`,
    [donorId]
  );

  // Get recent activities
  const recentMatches = await executeQuery(
    `SELECT om.*, o.organ_type, r.name as recipient_name,
                h.name as hospital_name
         FROM organ_matches om
         JOIN organs o ON om.organ_id = o.organ_id
         JOIN transplant_requests tr ON om.request_id = tr.request_id
         JOIN recipients r ON tr.recipient_id = r.recipient_id
         JOIN hospitals h ON r.hospital_id = h.hospital_id
         WHERE o.donor_id = ?
         ORDER BY om.matched_at DESC
         LIMIT 5`,
    [donorId]
  );

  res.status(200).json({
    success: true,
    data: {
      stats: stats[0],
      recentMatches,
    },
  });
});

// Get donor notifications
const getDonorNotifications = catchAsync(async (req, res, next) => {
  const donorId = req.user.userId;
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 20;
  const offset = (page - 1) * limit;

  const notifications = await executeQuery(
    `SELECT * FROM notifications 
         WHERE user_type = 'donor' AND user_id = ?
         ORDER BY created_at DESC
         LIMIT ? OFFSET ?`,
    [donorId, limit, offset]
  );

  // Mark notifications as read
  await executeQuery(
    `UPDATE notifications 
         SET is_read = TRUE 
         WHERE user_type = 'donor' AND user_id = ? AND is_read = FALSE`,
    [donorId]
  );

  res.status(200).json({
    success: true,
    data: {
      notifications,
    },
  });
});

// Mark notifications as read
const markNotificationsRead = catchAsync(async (req, res, next) => {
  const { notificationIds } = req.body;
  const donorId = req.user.id;

  // Update notifications as read for this donor
  const result = await executeQuery(
    `UPDATE notifications 
     SET is_read = TRUE, read_at = NOW() 
     WHERE notification_id IN (?) AND recipient_id = ? AND recipient_type = 'donor'`,
    [notificationIds, donorId]
  );

  res.status(200).json({
    success: true,
    message: `${result.affectedRows} notifications marked as read`,
    data: {
      markedCount: result.affectedRows,
    },
  });
});

module.exports = {
  getAllDonors,
  getDonorById,
  getDonorOrgans,
  addOrganDonation,
  updateOrgan,
  getDonorDashboard,
  getDonorNotifications,
  markNotificationsRead,
};
