const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { executeQuery } = require("../config/db");
const { catchAsync, AppError } = require("../middleware/errorHandler");

// Generate JWT token
const signToken = (userId, userType) => {
  return jwt.sign({ userId, userType }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "24h",
  });
};

// Create and send token response
const createSendToken = (user, statusCode, res, userType) => {
  const token = signToken(user[`${userType}_id`] || user.id, userType);

  // Remove password from output
  delete user.password_hash;

  res.status(statusCode).json({
    success: true,
    token,
    data: {
      user: {
        id: user[`${userType}_id`] || user.id,
        name: user.name,
        email: user.email,
        userType: userType,
      },
    },
  });
};

// Helper function to get table name and ID field
const getTableAndIdField = (userType) => {
  if (userType === "staff") {
    return { tableName: "medical_staff", idField: "staff_id" };
  }
  if (userType === "admin") {
    return { tableName: "administrators", idField: "admin_id" };
  }
  return { tableName: `${userType}s`, idField: `${userType}_id` };
};

// Register new user (generic for all user types)
const register = (userType) =>
  catchAsync(async (req, res, next) => {
    const { name, email, password, ...additionalFields } = req.body;

    // Check if user already exists
    const { tableName, idField } = getTableAndIdField(userType);

    const existingUser = await executeQuery(
      `SELECT ${idField} FROM ${tableName} WHERE email = ?`,
      [email]
    );

    if (existingUser.length > 0) {
      return next(new AppError("User with this email already exists", 400));
    }

    // Hash password
    const passwordHash = await bcrypt.hash(
      password,
      parseInt(process.env.BCRYPT_SALT_ROUNDS) || 10
    );

    // Prepare fields for insertion
    const fields = ["name", "email", "password_hash"];
    const values = [name, email, passwordHash];
    const placeholders = ["?", "?", "?"];

    // Define explicit allowed columns per user type to avoid inserting non-existent columns
    const allowedFieldMap = {
      donor: [
        "phone",
        "age",
        "gender",
        "blood_type",
        "address",
        "city",
        "state",
        "medical_history",
        "emergency_contact_name",
        "emergency_contact_phone",
        "consent_given",
        "urgency_level", // present in current donors table
        "role", // present in current donors table
      ],
      recipient: [
        "hospital_id",
        "phone",
        "age",
        "gender",
        "blood_type",
        "address",
        "city",
        "state",
        "medical_condition",
        "urgency_level",
        "doctor_name",
        "insurance_info",
      ],
      hospital: [
        "address",
        "city",
        "state",
        "postal_code",
        "phone",
        "license_number",
        "accreditation_level",
      ],
      staff: [
        "hospital_id",
        "phone",
        "specialization",
        "license_number",
        "years_experience",
        "role",
      ],
      admin: ["phone", "role"],
    };

    const allowed = allowedFieldMap[userType] || [];

    // Add only allowed and non-empty fields
    Object.keys(additionalFields).forEach((key) => {
      if (
        allowed.includes(key) &&
        additionalFields[key] !== undefined &&
        additionalFields[key] !== null
      ) {
        fields.push(key);
        values.push(additionalFields[key]);
        placeholders.push("?");
      }
    });

    // Insert user into database
    await executeQuery(
      `INSERT INTO ${tableName} (${fields.join(
        ", "
      )}) VALUES (${placeholders.join(", ")})`,
      values
    );

    // Fetch the newly created user
    const newUser = await executeQuery(
      `SELECT * FROM ${tableName} WHERE email = ?`,
      [email]
    );

    createSendToken(newUser[0], 201, res, userType);
  });

// Update user profile
const updateProfile = (userType) =>
  catchAsync(async (req, res, next) => {
    const tableName = userType === "staff" ? "medical_staff" : `${userType}s`;
    const idField = userType === "staff" ? "staff_id" : `${userType}_id`;

    const { password, email, ...updateFields } = req.body;

    // If email is being updated, check for duplicates
    if (email) {
      const existingUser = await executeQuery(
        `SELECT ${idField} FROM ${tableName} WHERE email = ? AND ${idField} != ?`,
        [email, req.user.userId]
      );

      if (existingUser.length > 0) {
        return next(new AppError("Email already in use", 400));
      }
      updateFields.email = email;
    }

    // If password is being updated, hash it
    if (password) {
      updateFields.password_hash = await bcrypt.hash(
        password,
        parseInt(process.env.BCRYPT_SALT_ROUNDS) || 10
      );
    }

    if (Object.keys(updateFields).length === 0) {
      return next(new AppError("No valid fields to update", 400));
    }

    const fields = Object.keys(updateFields)
      .map((key) => `${key} = ?`)
      .join(", ");
    const values = [...Object.values(updateFields), req.user.userId];

    await executeQuery(
      `UPDATE ${tableName} SET ${fields} WHERE ${idField} = ?`,
      values
    );

    // Get updated user
    const updatedUser = await executeQuery(
      `SELECT * FROM ${tableName} WHERE ${idField} = ?`,
      [req.user.userId]
    );

    delete updatedUser[0].password_hash;

    res.status(200).json({
      success: true,
      message: "Profile updated successfully",
      data: {
        user: updatedUser[0],
      },
    });
  });

// Change password
const changePassword = (userType) =>
  catchAsync(async (req, res, next) => {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return next(new AppError("Please provide current and new password", 400));
    }

    const tableName = userType === "staff" ? "medical_staff" : `${userType}s`;
    const idField = userType === "staff" ? "staff_id" : `${userType}_id`;

    // Get user with password
    const user = await executeQuery(
      `SELECT password_hash FROM ${tableName} WHERE ${idField} = ?`,
      [req.user.userId]
    );

    if (user.length === 0) {
      return next(new AppError("User not found", 404));
    }

    // Check if current password matches
    const isPasswordValid = await bcrypt.compare(
      currentPassword,
      user[0].password_hash
    );

    if (!isPasswordValid) {
      return next(new AppError("Current password is incorrect", 401));
    }

    // Hash new password
    const newPasswordHash = await bcrypt.hash(
      newPassword,
      parseInt(process.env.BCRYPT_SALT_ROUNDS) || 10
    );

    // Update password
    await executeQuery(
      `UPDATE ${tableName} SET password_hash = ? WHERE ${idField} = ?`,
      [newPasswordHash, req.user.userId]
    );

    res.status(200).json({
      success: true,
      message: "Password changed successfully",
    });
  });

// Add new organ for a donor
const addOrgan = catchAsync(async (req, res, next) => {
  const {
    organ_type,
    organ_condition,
    viability_hours,
    storage_location,
    preservation_method,
    medical_notes,
  } = req.body;

  // Validate donor
  const donorId = req.user.userId;
  const donorExists = await executeQuery(
    `SELECT donor_id FROM donors WHERE donor_id = ?`,
    [donorId]
  );

  if (donorExists.length === 0) {
    return next(new AppError("Donor not found", 404));
  }

  // Insert organ into database
  await executeQuery(
    `INSERT INTO organs (donor_id, organ_type, organ_condition, viability_hours, storage_location, preservation_method, medical_notes) 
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

  res.status(201).json({
    success: true,
    message: "Organ added successfully",
  });
});

// Login user (generic for all user types)
const login = (userType) =>
  catchAsync(async (req, res, next) => {
    const { email, password } = req.body;

    if (!email || !password) {
      return next(new AppError("Please provide email and password", 400));
    }

    const { tableName, idField } = getTableAndIdField(userType);

    // Get user with password
    const user = await executeQuery(
      `SELECT * FROM ${tableName} WHERE email = ?`,
      [email]
    );

    if (user.length === 0) {
      return next(new AppError("Invalid email or password", 401));
    }

    // Check if password matches
    const isPasswordValid = await bcrypt.compare(
      password,
      user[0].password_hash
    );

    if (!isPasswordValid) {
      return next(new AppError("Invalid email or password", 401));
    }

    // Create and send token
    createSendToken(user[0], 200, res, userType);
  });

// Get user profile (generic for all user types)
const getProfile = (userType) =>
  catchAsync(async (req, res, next) => {
    const { tableName, idField } = getTableAndIdField(userType);

    // Fetch user details
    const user = await executeQuery(
      `SELECT * FROM ${tableName} WHERE ${idField} = ?`,
      [req.user.userId]
    );

    if (user.length === 0) {
      return next(new AppError("User not found", 404));
    }

    // Remove sensitive fields
    delete user[0].password_hash;

    res.status(200).json({
      success: true,
      data: {
        user: user[0],
      },
    });
  });

// Logout user (invalidate token on client-side)
const logout = catchAsync(async (req, res, next) => {
  res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
});

module.exports = {
  register,
  updateProfile,
  changePassword,
  addOrgan,
  login,
  getProfile,
  logout,
};
