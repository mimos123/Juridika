
import { useContext } from 'react';
import { useNavigate } from 'react-router-dom';

// Note: Import this from your AuthContext
// import { AuthContext } from '../contexts/AuthContext';

/**
 * Custom hook for authentication operations
 * This hook provides easy access to auth methods and handles redirects
 */
const useAuthOperations = () => {
    // Uncomment this when using the real context
    // const auth = useContext(AuthContext);

    const navigate = useNavigate();

    /**
     * Handle login with automatic redirect based on user role
     */
    const handleLogin = async (credentials, loginFunction) => {
        try {
            const response = await loginFunction(credentials);

            // Redirect based on user type and role
            if (response.user.userType === 'Client') {
                if (response.user.role === 'admin') {
                    navigate('/admin/dashboard');
                } else {
                    navigate('/client/dashboard');
                }
            } else if (response.user.userType === 'Avocat') {
                navigate('/avocat/dashboard');
            } else {
                navigate('/dashboard');
            }

            return response;
        } catch (error) {
            console.error('Login error:', error);
            throw error;
        }
    };

    /**
     * Handle client signup with redirect
     */
    const handleClientSignup = async (userData, signupFunction) => {
        try {
            const response = await signupFunction(userData);
            navigate('/client/dashboard');
            return response;
        } catch (error) {
            console.error('Client signup error:', error);
            throw error;
        }
    };

    /**
     * Handle avocat signup with redirect
     */
    const handleAvocatSignup = async (userData, signupFunction) => {
        try {
            const response = await signupFunction(userData);
            navigate('/avocat/dashboard');
            return response;
        } catch (error) {
            console.error('Avocat signup error:', error);
            throw error;
        }
    };

    /**
     * Handle logout with redirect
     */
    const handleLogout = async (logoutFunction) => {
        try {
            await logoutFunction();
            navigate('/login');
        } catch (error) {
            console.error('Logout error:', error);
            // Still redirect to login even if logout fails
            navigate('/login');
        }
    };

    return {
        handleLogin,
        handleClientSignup,
        handleAvocatSignup,
        handleLogout
    };
};

export default useAuthOperations;
