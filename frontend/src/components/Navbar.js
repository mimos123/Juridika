import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';

const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            await logout();
            navigate('/login');
        } catch (error) {
            console.error('Logout error:', error);
            // Even if there's an error, still redirect to login
            navigate('/login');
        }
    };

    return (
        <nav className="bg-black shadow-lg border-b border-gray-200">
            <div className="px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16">
                    {/* Logo */}
                    <div className="flex items-center">
                        <h1 className="text-xl font-bold text-white">
                            Juridika
                        </h1>
                    </div>

                    {/* User info and logout */}
                    <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-3">
                            <div className="text-right">
                                <div className="text-sm font-medium text-white">
                                    {user?.fullName || 'User'}
                                </div>
                                <div className="text-xs text-gray-400 capitalize">
                                    {user?.userType?.toLowerCase() || 'User'}
                                    {user?.role === 'admin' && ' (Admin)'}
                                    {user?.userType === 'Avocat' && !user?.verified && ' (Pending)'}
                                    {user?.userType === 'Avocat' && user?.verified && ' (Verified)'}
                                </div>
                            </div>

                            {/* Avatar */}
                            <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                                <span className="text-sm font-medium text-blue-600">
                                    {user?.fullName?.charAt(0)?.toUpperCase() || 'U'}
                                </span>
                            </div>
                        </div>

                        {/* Logout button */}
                        <button
                            onClick={handleLogout}
                            className="px-3 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 hover:text-red-600 hover:border-red-300 transition duration-200"
                        >
                            Logout
                        </button>
                    </div>
                </div>
            </div>
        </nav>

    );
};

export default Navbar;
