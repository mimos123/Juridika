
import { useState, useCallback } from 'react';

/**
 * Custom hook for handling API calls with loading and error states
 */
const useApi = () => {
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    /**
     * Execute an API call with automatic loading and error handling
     * @param {Function} apiFunction - The API function to call
     * @param {Object} options - Options for the API call
     */
    const execute = useCallback(async (apiFunction, ...args) => {
        try {
            setLoading(true);
            setError(null);

            const result = await apiFunction(...args);
            return result;
        } catch (err) {
            const errorMessage = err.response?.data?.message || err.message || 'An error occurred';
            setError(errorMessage);
            throw err;
        } finally {
            setLoading(false);
        }
    }, []);

    /**
     * Clear the current error
     */
    const clearError = useCallback(() => {
        setError(null);
    }, []);

    /**
     * Reset all states
     */
    const reset = useCallback(() => {
        setLoading(false);
        setError(null);
    }, []);

    return {
        loading,
        error,
        execute,
        clearError,
        reset
    };
};

export default useApi;
