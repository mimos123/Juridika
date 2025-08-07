// Validation utilities for forms

export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePassword = (password) => {
  return password && password.length >= 6;
};

export const validateRequired = (value) => {
  return value && value.toString().trim().length > 0;
};

export const validatePhoneNumber = (phone) => {
  // Basic phone validation - allows various formats
  const phoneRegex = /^[+]?[1-9]?[\d\s\-()]{8,15}$/;
  return phoneRegex.test(phone.replace(/\s/g, ''));
};

// Common validation messages
export const VALIDATION_MESSAGES = {
  required: (field) => `${field} is required`,
  email: 'Please enter a valid email address',
  password: 'Password must be at least 6 characters',
  passwordMatch: 'Passwords do not match',
  phone: 'Please enter a valid phone number',
  fileType: 'Only PDF, JPG, JPEG, and PNG files are allowed',
  fileSize: (maxSize) => `File size must be less than ${maxSize}MB`
};
