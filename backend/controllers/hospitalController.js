const { executeQuery } = require("../config/db");
const { catchAsync, AppError } = require("../middleware/errorHandler");

// Get all hospitals (Admin only)
const getAllHospitals = catchAsync(async (req, res, next) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const offset = (page - 1) * limit;

  const hospitals = await executeQuery(
    "SELECT * FROM v_hospital_info ORDER BY created_at DESC LIMIT ? OFFSET ?",
    [limit, offset]
  );

  const totalCount = await executeQuery(
    "SELECT COUNT(*) as count FROM hospitals WHERE is_active = TRUE"
  );
  const total = totalCount[0].count;

  res.status(200).json({
    success: true,
    data: {
      hospitals,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    },
  });
});

// Get hospital by ID
const getHospitalById = catchAsync(async (req, res, next) => {
  const { id } = req.params;

  const hospital = await executeQuery(
    "SELECT * FROM v_hospital_info WHERE hospital_id = ?",
    [id]
  );

  if (hospital.length === 0) {
    return next(new AppError("Hospital not found", 404));
  }

  res.status(200).json({
    success: true,
    data: {
      hospital: hospital[0],
    },
  });
});

// Get hospital's medical staff
const getHospitalStaff = catchAsync(async (req, res, next) => {
  const hospitalId =
    req.user.userType === "hospital" ? req.user.userId : req.params.id;

  const staff = await executeQuery(
    `SELECT staff_id, name, email, phone, specialization, license_number, 
                years_experience, role, created_at, is_active
         FROM medical_staff 
         WHERE hospital_id = ? AND is_active = TRUE
         ORDER BY name ASC`,
    [hospitalId]
  );

  res.status(200).json({
    success: true,
    data: {
      staff,
    },
  });
});

// Get hospital's recipients
const getHospitalRecipients = catchAsync(async (req, res, next) => {
  const hospitalId =
    req.user.userType === "hospital" ? req.user.userId : req.params.id;

  const recipients = await executeQuery(
    `SELECT r.recipient_id, r.name, r.email, r.phone, r.age, r.gender, 
                r.blood_type, r.medical_condition, r.urgency_level, r.doctor_name, r.created_at,
                COUNT(tr.request_id) as total_requests,
                COUNT(CASE WHEN tr.request_status = 'Pending' THEN 1 END) as pending_requests
         FROM recipients r
         LEFT JOIN transplant_requests tr ON r.recipient_id = tr.recipient_id
         WHERE r.hospital_id = ? AND r.is_active = TRUE
         GROUP BY r.recipient_id
         ORDER BY r.created_at DESC`,
    [hospitalId]
  );

  res.status(200).json({
    success: true,
    data: {
      recipients,
    },
  });
});

// Get hospital's surgeries
const getHospitalSurgeries = catchAsync(async (req, res, next) => {
  const hospitalId =
    req.user.userType === "hospital" ? req.user.userId : req.params.id;
  const { status } = req.query;

  let query = `
        SELECT s.surgery_id, s.surgery_type, s.scheduled_at, s.started_at, 
               s.completed_at, s.surgery_status, s.outcome, s.created_at,
               ms.name as surgeon_name, ms.specialization,
               r.name as recipient_name, r.age as recipient_age,
               o.organ_type, o.organ_condition
        FROM surgeries s
        JOIN medical_staff ms ON s.lead_surgeon_id = ms.staff_id
        JOIN organ_matches om ON s.match_id = om.match_id
        JOIN transplant_requests tr ON om.request_id = tr.request_id
        JOIN recipients r ON tr.recipient_id = r.recipient_id
        JOIN organs o ON om.organ_id = o.organ_id
        WHERE s.hospital_id = ?
    `;

  const params = [hospitalId];

  if (status) {
    query += " AND s.surgery_status = ?";
    params.push(status);
  }

  query += " ORDER BY s.scheduled_at DESC";

  const surgeries = await executeQuery(query, params);

  res.status(200).json({
    success: true,
    data: {
      surgeries,
    },
  });
});

// Add new medical staff
const addMedicalStaff = catchAsync(async (req, res, next) => {
  const hospitalId = req.user.userId;
  const {
    name,
    email,
    password,
    phone,
    specialization,
    license_number,
    years_experience,
    role,
  } = req.body;

  console.log("Incoming request payload:", req.body);

  // Check if staff email already exists
  const existingStaff = await executeQuery(
    "SELECT staff_id FROM medical_staff WHERE email = ?",
    [email]
  );

  console.log("Existing staff check result:", existingStaff);

  if (existingStaff.length > 0) {
    return next(
      new AppError("Staff member with this email already exists", 400)
    );
  }

  // Hash password
  const bcrypt = require("bcryptjs");
  const passwordHash = await bcrypt.hash(
    password,
    parseInt(process.env.BCRYPT_SALT_ROUNDS) || 10
  );

  console.log("Password hashed successfully");

  const result = await executeQuery(
    `INSERT INTO medical_staff (hospital_id, name, email, password_hash, phone, 
                                   specialization, license_number, years_experience, role)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      hospitalId,
      name,
      email,
      passwordHash,
      phone,
      specialization,
      license_number,
      years_experience,
      role,
    ]
  );

  console.log("Insert result:", result);

  const newStaff = await executeQuery(
    "SELECT staff_id, name, email, phone, specialization, license_number, years_experience, role, created_at FROM medical_staff WHERE staff_id = ?",
    [result.insertId]
  );

  console.log("New staff member added:", newStaff);

  res.status(201).json({
    success: true,
    message: "Medical staff added successfully",
    data: {
      staff: newStaff[0],
    },
  });
});

// Update medical staff
const updateMedicalStaff = catchAsync(async (req, res, next) => {
  const { staffId } = req.params;
  const hospitalId = req.user.userId;
  const updateFields = req.body;

  // Verify staff belongs to hospital
  const staff = await executeQuery(
    "SELECT * FROM medical_staff WHERE staff_id = ? AND hospital_id = ?",
    [staffId, hospitalId]
  );

  if (staff.length === 0) {
    return next(new AppError("Staff member not found or access denied", 404));
  }

  if (Object.keys(updateFields).length === 0) {
    return next(new AppError("No valid fields to update", 400));
  }

  // If email is being updated, check for duplicates
  if (updateFields.email) {
    const existingStaff = await executeQuery(
      "SELECT staff_id FROM medical_staff WHERE email = ? AND staff_id != ?",
      [updateFields.email, staffId]
    );

    if (existingStaff.length > 0) {
      return next(new AppError("Email already in use", 400));
    }
  }

  const fields = Object.keys(updateFields)
    .map((key) => `${key} = ?`)
    .join(", ");
  const values = [...Object.values(updateFields), staffId];

  await executeQuery(
    `UPDATE medical_staff SET ${fields} WHERE staff_id = ?`,
    values
  );

  const updatedStaff = await executeQuery(
    "SELECT staff_id, name, email, phone, specialization, license_number, years_experience, role FROM medical_staff WHERE staff_id = ?",
    [staffId]
  );

  res.status(200).json({
    success: true,
    message: "Staff information updated successfully",
    data: {
      staff: updatedStaff[0],
    },
  });
});

// Deactivate medical staff
const deactivateStaff = catchAsync(async (req, res, next) => {
  const { staffId } = req.params;
  const hospitalId = req.user.userId;

  // Verify staff belongs to hospital
  const staff = await executeQuery(
    "SELECT * FROM medical_staff WHERE staff_id = ? AND hospital_id = ?",
    [staffId, hospitalId]
  );

  if (staff.length === 0) {
    return next(new AppError("Staff member not found or access denied", 404));
  }

  // Check if staff has pending surgeries
  const pendingSurgeries = await executeQuery(
    'SELECT COUNT(*) as count FROM surgeries WHERE lead_surgeon_id = ? AND surgery_status IN ("Scheduled", "In Progress")',
    [staffId]
  );

  if (pendingSurgeries[0].count > 0) {
    return next(
      new AppError("Cannot deactivate staff with pending surgeries", 400)
    );
  }

  await executeQuery(
    "UPDATE medical_staff SET is_active = FALSE WHERE staff_id = ?",
    [staffId]
  );

  res.status(200).json({
    success: true,
    message: "Staff member deactivated successfully",
  });
});

// Get hospital's notifications
const getHospitalNotifications = catchAsync(async (req, res, next) => {
  const hospitalId = req.user.userId;

  const notifications = await executeQuery(
    `SELECT * FROM notifications 
         WHERE user_type = 'hospital' AND user_id = ? 
         ORDER BY created_at DESC LIMIT 20`,
    [hospitalId]
  );

  res.status(200).json({
    success: true,
    data: {
      notifications,
    },
  });
});

// Get hospital dashboard statistics
const getHospitalDashboard = catchAsync(async (req, res, next) => {
  const hospitalId = req.user.userId;

  // Get hospital statistics
  const stats = await executeQuery(
    `SELECT 
            COUNT(DISTINCT ms.staff_id) as total_staff,
            COUNT(DISTINCT r.recipient_id) as total_recipients,
            COUNT(DISTINCT s.surgery_id) as total_surgeries,
            COUNT(CASE WHEN s.surgery_status = 'Scheduled' THEN 1 END) as scheduled_surgeries,
            COUNT(CASE WHEN s.surgery_status = 'Completed' AND s.outcome = 'Successful' THEN 1 END) as successful_surgeries,
            COUNT(CASE WHEN s.surgery_status = 'In Progress' THEN 1 END) as ongoing_surgeries
         FROM hospitals h
         LEFT JOIN medical_staff ms ON h.hospital_id = ms.hospital_id AND ms.is_active = TRUE
         LEFT JOIN recipients r ON h.hospital_id = r.hospital_id AND r.is_active = TRUE
         LEFT JOIN surgeries s ON h.hospital_id = s.hospital_id
         WHERE h.hospital_id = ?`,
    [hospitalId]
  );

  // Get recent activities
  const recentActivities = await executeQuery(
    `SELECT 
            'staff_added' as activity_type,
            CONCAT('New staff: ', ms.name) as description,
            ms.created_at as date
         FROM medical_staff ms
         WHERE ms.hospital_id = ?
         UNION ALL
         SELECT 
            'surgery_scheduled' as activity_type,
            CONCAT(s.surgery_type, ' scheduled') as description,
            s.created_at as date
         FROM surgeries s
         WHERE s.hospital_id = ?
         ORDER BY date DESC LIMIT 5`,
    [hospitalId, hospitalId]
  );

  // Get unread notifications count
  const unreadCount = await executeQuery(
    `SELECT COUNT(*) as count FROM notifications 
         WHERE user_type = 'hospital' AND user_id = ? AND is_read = FALSE`,
    [hospitalId]
  );

  res.status(200).json({
    success: true,
    data: {
      statistics: stats[0],
      recentActivities,
      unreadNotifications: unreadCount[0].count,
    },
  });
});

module.exports = {
  getAllHospitals,
  getHospitalById,
  getHospitalStaff,
  getHospitalRecipients,
  getHospitalSurgeries,
  addMedicalStaff,
  updateMedicalStaff,
  deactivateStaff,
  getHospitalNotifications,
  getHospitalDashboard,
};
