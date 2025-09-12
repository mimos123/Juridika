import { useState, useCallback } from 'react';
import { validatePassword as validatePwdUtil, PASSWORD_POLICY_MESSAGE } from '../utils/password';

// Validation functions
const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

const validatePassword = (password) => validatePwdUtil(password);

const validateRequired = (value) => {
  return value && value.toString().trim().length > 0;
};

const validatePhoneNumber = (phone) => {
  // Tunisia phone validation - must start with +216 followed by exactly 8 digits
  const tunisianPhoneRegex = /^\+216\d{8}$/;
  return tunisianPhoneRegex.test(phone.replace(/\s/g, ''));
};

// Validation messages
const VALIDATION_MESSAGES = {
  required: (field) => `${field} is required`,
  email: 'Please enter a valid email address',
  password: PASSWORD_POLICY_MESSAGE,
  passwordMatch: 'Passwords do not match',
  phone: 'Please enter a valid Tunisian phone number (+216 followed by 8 digits)',
  fileType: 'Only PDF, JPG, JPEG, and PNG files are allowed',
  fileSize: (maxSize) => `File size must be less than ${maxSize}MB`
};

export const useValidation = () => {
  const [errors, setErrors] = useState({});

  // Clear specific error
  const clearError = useCallback((fieldName) => {
    setErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors[fieldName];
      return newErrors;
    });
  }, []);

  // Clear all errors
  const clearAllErrors = useCallback(() => {
    setErrors({});
  }, []);

  // Set error for specific field
  const setError = useCallback((fieldName, message) => {
    setErrors(prev => ({
      ...prev,
      [fieldName]: message
    }));
  }, []);

  // Validate single field
  const validateField = useCallback((fieldName, value, rules = {}) => {
    const { required = false, type = 'text', minLength, maxLength, custom } = rules;
    
    // Required validation
    if (required && !validateRequired(value)) {
      const message = VALIDATION_MESSAGES.required(fieldName);
      setError(fieldName, message);
      return false;
    }

    // Skip other validations if field is empty and not required
    if (!validateRequired(value)) {
      clearError(fieldName);
      return true;
    }

    // Type-specific validations
    switch (type) {
      case 'email':
        if (!validateEmail(value)) {
          setError(fieldName, VALIDATION_MESSAGES.email);
          return false;
        }
        break;
      
      case 'password':
        if (!validatePassword(value)) {
          setError(fieldName, VALIDATION_MESSAGES.password);
          return false;
        }
        break;
      
      case 'phone':
        if (!validatePhoneNumber(value)) {
          setError(fieldName, VALIDATION_MESSAGES.phone);
          return false;
        }
        break;
      
      default:
        break;
    }

    // Length validations
    if (minLength && value.length < minLength) {
      setError(fieldName, `${fieldName} must be at least ${minLength} characters`);
      return false;
    }

    if (maxLength && value.length > maxLength) {
      setError(fieldName, `${fieldName} must be less than ${maxLength} characters`);
      return false;
    }

    // Custom validation
    if (custom && typeof custom === 'function') {
      const customResult = custom(value);
      if (customResult !== true) {
        setError(fieldName, customResult);
        return false;
      }
    }

    // Clear error if validation passed
    clearError(fieldName);
    return true;
  }, [setError, clearError]);

  // Validate multiple fields
  const validateFields = useCallback((formData, validationRules) => {
    let isValid = true;

    Object.keys(validationRules).forEach(fieldName => {
      const rules = validationRules[fieldName];
      const value = formData[fieldName];
      
      if (!validateField(fieldName, value, rules)) {
        isValid = false;
      }
    });

    return isValid;
  }, [validateField]);

  // Special validation for password confirmation
  const validatePasswordMatch = useCallback((password, confirmPassword) => {
    if (!validateRequired(confirmPassword)) {
      setError('confirmPassword', VALIDATION_MESSAGES.required('Password confirmation'));
      return false;
    }
    
    if (password !== confirmPassword) {
      setError('confirmPassword', VALIDATION_MESSAGES.passwordMatch);
      return false;
    }
    
    clearError('confirmPassword');
    return true;
  }, [setError, clearError]);

  // File validation
  const validateFile = useCallback((file, options = {}) => {
    const { maxSize = 10, allowedTypes = ['application/pdf', 'image/jpeg', 'image/jpg', 'image/png'] } = options;
    
    if (!file) {
      return { isValid: false, error: 'File is required' };
    }

    // Check file type
    if (!allowedTypes.includes(file.type)) {
      return { isValid: false, error: VALIDATION_MESSAGES.fileType };
    }

    // Check file size
    if (file.size > maxSize * 1024 * 1024) {
      return { isValid: false, error: VALIDATION_MESSAGES.fileSize(maxSize) };
    }

    return { isValid: true, error: null };
  }, []);

  return {
    errors,
    setError,
    clearError,
    clearAllErrors,
    validateField,
    validateFields,
    validatePasswordMatch,
    validateFile,
    // Export validation functions for direct use
    validators: {
      validateEmail,
      validatePassword,
      validateRequired,
      validatePhoneNumber
    },
    messages: VALIDATION_MESSAGES
  };
};
