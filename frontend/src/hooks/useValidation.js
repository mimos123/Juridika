/**
 * Custom hook for form validation rules
 * Contains common validation functions used across the app
 */
const useValidation = () => {

    // Email validation
    const validateEmail = (email) => {
        if (!email || !email.trim()) {
            return 'Email is required';
        }
        if (!/\S+@\S+\.\S+/.test(email)) {
            return 'Invalid email format';
        }
        return '';
    };

    // Password validation
    const validatePassword = (password) => {
        if (!password) {
            return 'Password is required';
        }
        if (password.length < 6) {
            return 'Password must be at least 6 characters';
        }
        return '';
    };

    // Confirm password validation
    const validateConfirmPassword = (password, confirmPassword) => {
        if (!confirmPassword) {
            return 'Password confirmation is required';
        }
        if (password !== confirmPassword) {
            return 'Passwords do not match';
        }
        return '';
    };

    // Name validation
    const validateName = (name, fieldName = 'Name') => {
        if (!name || !name.trim()) {
            return `${fieldName} is required`;
        }
        if (name.trim().length < 2) {
            return `${fieldName} must be at least 2 characters`;
        }
        return '';
    };

    // Phone validation
    const validatePhone = (phone) => {
        if (!phone || !phone.trim()) {
            return 'Phone number is required';
        }
        // Basic phone validation - can be customized for specific formats
        if (!/^\+?[\d\s\-\(\)]{8,}$/.test(phone.trim())) {
            return 'Invalid phone number format';
        }
        return '';
    };

    // License number validation (for avocats)
    const validateLicenseNumber = (licenseNumber) => {
        if (!licenseNumber || !licenseNumber.trim()) {
            return 'License number is required';
        }
        return '';
    };

    // Bar association validation
    const validateBarAssociation = (barAssociation) => {
        if (!barAssociation || !barAssociation.trim()) {
            return 'Bar association is required';
        }
        return '';
    };

    // Specialization validation
    const validateSpecialization = (specialization) => {
        if (!specialization || !specialization.trim()) {
            return 'Specialization is required';
        }
        return '';
    };

    // Login validation rules
    const loginValidationRules = (values) => {
        const errors = {};

        const emailError = validateEmail(values.email);
        if (emailError) errors.email = emailError;

        const passwordError = validatePassword(values.password);
        if (passwordError) errors.password = passwordError;

        return errors;
    };

    // Client signup validation rules
    const clientSignupValidationRules = (values) => {
        const errors = {};

        const firstNameError = validateName(values.firstName, 'First name');
        if (firstNameError) errors.firstName = firstNameError;

        const lastNameError = validateName(values.lastName, 'Last name');
        if (lastNameError) errors.lastName = lastNameError;

        const emailError = validateEmail(values.email);
        if (emailError) errors.email = emailError;

        const passwordError = validatePassword(values.password);
        if (passwordError) errors.password = passwordError;

        const confirmPasswordError = validateConfirmPassword(values.password, values.confirmPassword);
        if (confirmPasswordError) errors.confirmPassword = confirmPasswordError;

        const phoneError = validatePhone(values.phone);
        if (phoneError) errors.phone = phoneError;

        return errors;
    };

    // Avocat signup validation rules
    const avocatSignupValidationRules = (values) => {
        const errors = {};

        // Include all client validation rules
        const clientErrors = clientSignupValidationRules(values);
        Object.assign(errors, clientErrors);

        // Add avocat-specific validations
        const licenseNumberError = validateLicenseNumber(values.licenseNumber);
        if (licenseNumberError) errors.licenseNumber = licenseNumberError;

        const barAssociationError = validateBarAssociation(values.barAssociation);
        if (barAssociationError) errors.barAssociation = barAssociationError;

        const specializationError = validateSpecialization(values.specialization);
        if (specializationError) errors.specialization = specializationError;

        return errors;
    };

    return {
        // Individual validators
        validateEmail,
        validatePassword,
        validateConfirmPassword,
        validateName,
        validatePhone,
        validateLicenseNumber,
        validateBarAssociation,
        validateSpecialization,

        // Validation rule functions
        loginValidationRules,
        clientSignupValidationRules,
        avocatSignupValidationRules
    };
};

export default useValidation;