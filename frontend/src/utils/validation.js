// Input validation utilities for orgaNation

// Email validation
export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

// Password validation
export const validatePassword = (password) => {
  const errors = [];

  if (password.length < 8) {
    errors.push("Password must be at least 8 characters long");
  }

  if (!/(?=.*[a-z])/.test(password)) {
    errors.push("Password must contain at least one lowercase letter");
  }

  if (!/(?=.*[A-Z])/.test(password)) {
    errors.push("Password must contain at least one uppercase letter");
  }

  if (!/(?=.*\d)/.test(password)) {
    errors.push("Password must contain at least one number");
  }

  if (!/(?=.*[@$!%*?&])/.test(password)) {
    errors.push(
      "Password must contain at least one special character (@$!%*?&)"
    );
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
};

// Phone number validation
export const validatePhone = (phone) => {
  const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
  return phoneRegex.test(phone.replace(/[\s\-\(\)]/g, ""));
};

// Date validation
export const validateDate = (date) => {
  const dateObj = new Date(date);
  return dateObj instanceof Date && !isNaN(dateObj);
};

// Blood type validation
export const validateBloodType = (bloodType) => {
  const validBloodTypes = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
  return validBloodTypes.includes(bloodType);
};

// Medical ID validation (format: MED-XXXXXX)
export const validateMedicalId = (medicalId) => {
  const medicalIdRegex = /^MED-\d{6}$/;
  return medicalIdRegex.test(medicalId);
};

// License number validation (format: LIC-XXXXXXXX)
export const validateLicenseNumber = (licenseNumber) => {
  const licenseRegex = /^LIC-[A-Z0-9]{8}$/;
  return licenseRegex.test(licenseNumber);
};

// Organ type validation
export const validateOrganType = (organType) => {
  const validOrgans = [
    "Heart",
    "Liver",
    "Kidney",
    "Lung",
    "Pancreas",
    "Small Intestine",
    "Cornea",
    "Bone",
    "Skin",
    "Heart Valve",
  ];
  return validOrgans.includes(organType);
};

// Priority level validation
export const validatePriority = (priority) => {
  const validPriorities = ["Low", "Medium", "High", "Critical"];
  return validPriorities.includes(priority);
};

// Status validation
export const validateStatus = (status, type) => {
  const statusMap = {
    organ: ["Available", "Processing", "Matched", "Transplanted", "Expired"],
    request: ["Pending", "Approved", "Matched", "Completed", "Cancelled"],
    user: ["Active", "Inactive", "Suspended", "Pending Approval"],
  };

  return statusMap[type] && statusMap[type].includes(status);
};

// Form validation wrapper
export const validateForm = (formData, rules) => {
  const errors = {};
  let isValid = true;

  Object.keys(rules).forEach((field) => {
    const value = formData[field];
    const fieldRules = rules[field];

    // Required field validation
    if (fieldRules.required && (!value || value.toString().trim() === "")) {
      errors[field] = `${fieldRules.label || field} is required`;
      isValid = false;
      return;
    }

    // Skip other validations if field is empty and not required
    if (!value) return;

    // Length validations
    if (fieldRules.minLength && value.length < fieldRules.minLength) {
      errors[field] = `${fieldRules.label || field} must be at least ${
        fieldRules.minLength
      } characters`;
      isValid = false;
    }

    if (fieldRules.maxLength && value.length > fieldRules.maxLength) {
      errors[field] = `${fieldRules.label || field} must not exceed ${
        fieldRules.maxLength
      } characters`;
      isValid = false;
    }

    // Type-specific validations
    if (fieldRules.type === "email" && !validateEmail(value)) {
      errors[field] = "Please enter a valid email address";
      isValid = false;
    }

    if (fieldRules.type === "password") {
      const passwordValidation = validatePassword(value);
      if (!passwordValidation.isValid) {
        errors[field] = passwordValidation.errors[0]; // Show first error
        isValid = false;
      }
    }

    if (fieldRules.type === "phone" && !validatePhone(value)) {
      errors[field] = "Please enter a valid phone number";
      isValid = false;
    }

    if (fieldRules.type === "date" && !validateDate(value)) {
      errors[field] = "Please enter a valid date";
      isValid = false;
    }

    if (fieldRules.type === "bloodType" && !validateBloodType(value)) {
      errors[field] = "Please select a valid blood type";
      isValid = false;
    }

    // Custom validation function
    if (fieldRules.validator) {
      const customResult = fieldRules.validator(value, formData);
      if (customResult !== true) {
        errors[field] = customResult;
        isValid = false;
      }
    }

    // Pattern matching
    if (fieldRules.pattern && !fieldRules.pattern.test(value)) {
      errors[field] =
        fieldRules.patternMessage ||
        `${fieldRules.label || field} format is invalid`;
      isValid = false;
    }
  });

  return { isValid, errors };
};

// Sanitization functions
export const sanitizeInput = (input) => {
  if (typeof input !== "string") return input;

  return input
    .trim()
    .replace(/[<>]/g, "") // Remove potential HTML tags
    .replace(/javascript:/gi, "") // Remove javascript: protocol
    .replace(/on\w+=/gi, ""); // Remove event handlers
};

export const sanitizeHtml = (html) => {
  // Basic HTML sanitization - in production, use a library like DOMPurify
  return html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, "")
    .replace(/javascript:/gi, "")
    .replace(/on\w+\s*=/gi, "");
};

// Common validation rules
export const commonRules = {
  email: {
    required: true,
    type: "email",
    label: "Email",
  },
  password: {
    required: true,
    type: "password",
    label: "Password",
  },
  firstName: {
    required: true,
    minLength: 2,
    maxLength: 50,
    pattern: /^[a-zA-Z\s]+$/,
    patternMessage: "First name can only contain letters and spaces",
    label: "First Name",
  },
  lastName: {
    required: true,
    minLength: 2,
    maxLength: 50,
    pattern: /^[a-zA-Z\s]+$/,
    patternMessage: "Last name can only contain letters and spaces",
    label: "Last Name",
  },
  phone: {
    required: true,
    type: "phone",
    label: "Phone Number",
  },
  dateOfBirth: {
    required: true,
    type: "date",
    validator: (value) => {
      const birthDate = new Date(value);
      const today = new Date();
      const age = today.getFullYear() - birthDate.getFullYear();

      if (age < 18) return "You must be at least 18 years old";
      if (age > 100) return "Please enter a valid date of birth";

      return true;
    },
    label: "Date of Birth",
  },
  bloodType: {
    required: true,
    type: "bloodType",
    label: "Blood Type",
  },
};

export default {
  validateEmail,
  validatePassword,
  validatePhone,
  validateDate,
  validateBloodType,
  validateMedicalId,
  validateLicenseNumber,
  validateOrganType,
  validatePriority,
  validateStatus,
  validateForm,
  sanitizeInput,
  sanitizeHtml,
  commonRules,
};
