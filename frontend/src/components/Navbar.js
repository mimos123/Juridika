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
        <nav className="bg-black shadow-lg border-b border-gray-200 flex items-stretch justify-between px-4 py-3">
            <div className="mx-auto px-4 sm:px-6 lg:px-8 flex items-stretch justify-between w-full">
                <div className="flex items-stretch justify-between w-full">
                    {/* Logo and brand */}
                        <h1 className="text-xl font-bold text-white w-10 ">Juridika</h1>
                    {/* User info and logout */}
                    <div className="flex items-center space-x-4">
                        {/* User information */}
                        <div className="flex items-center space-x-3">
                            <div className="text-right">
                                <p className="text-sm font-medium text-white">
                                    {user?.fullName || 'User'}
                                </p>
                                <p className="text-xs text-gray-400 capitalize">
                                    {user?.userType?.toLowerCase() || 'User'}
                                    {user?.role === 'admin' && ' (Admin)'}
                                    {user?.userType === 'Avocat' && !user?.verified && ' (Pending)'}
                                    {user?.userType === 'Avocat' && user?.verified && ' (Verified)'}
                                </p>
                            </div>

                            {/* User avatar */}
                            <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                                <span className="text-sm font-medium text-blue-600">
                                    {user?.avatarUrl || 'U'}
                                </span>
                            </div>
                        </div>

                        {/* Logout button */}
                        <button
                            onClick={handleLogout}
                            className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 hover:text-red-600 hover:border-red-300 transition duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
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
