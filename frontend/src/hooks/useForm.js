import { useState } from 'react';

/**
 * Custom hook for handling form state and validation
 * @param {Object} initialValues - Initial form values
 * @param {Function} validationRules - Function that returns validation errors
 */
const useForm = (initialValues = {}, validationRules = null) => {
    const [values, setValues] = useState(initialValues);
    const [errors, setErrors] = useState({});
    const [touched, setTouched] = useState({});

    // Handle input changes
    const handleChange = (e) => {
        const { name, value } = e.target;
        setValues(prev => ({
            ...prev,
            [name]: value
        }));

        // Clear specific field error when user starts typing
        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    // Handle input blur (when user leaves field)
    const handleBlur = (e) => {
        const { name } = e.target;
        setTouched(prev => ({
            ...prev,
            [name]: true
        }));

        // Validate on blur if validation rules provided
        if (validationRules) {
            const fieldErrors = validationRules(values);
            if (fieldErrors[name]) {
                setErrors(prev => ({
                    ...prev,
                    [name]: fieldErrors[name]
                }));
            }
        }
    };

    // Validate all fields
    const validate = () => {
        if (!validationRules) return true;

        const newErrors = validationRules(values);
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    // Reset form
    const reset = () => {
        setValues(initialValues);
        setErrors({});
        setTouched({});
    };

    // Clear all errors
    const clearErrors = () => {
        setErrors({});
    };

    // Clear specific error
    const clearError = (fieldName) => {
        setErrors(prev => ({
            ...prev,
            [fieldName]: ''
        }));
    };

    return {
        values,
        errors,
        touched,
        handleChange,
        handleBlur,
        validate,
        reset,
        clearErrors,
        clearError,
        setValues,
        setErrors
    };
};

export default useForm;