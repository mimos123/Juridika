import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import Navbar from './Navbar';


const AvocatDashboard = () => {
    const { user } = useAuth();

    // Check if the avocat account is verified
    const isVerified = user?.verified === true;

    if (!isVerified) {
        return (
            <div className="min-h-screen bg-gray-50">
                <Navbar />
                <div className="flex items-center justify-center p-4" style={{ minHeight: 'calc(100vh - 64px)' }}>
                    <div className="max-w-lg w-full bg-white rounded-lg shadow-lg p-6 text-center">
                        <h1 className="text-xl font-bold text-gray-900 mb-3">Account Under Review</h1>
                        <p className="text-gray-600 mb-4 text-sm">
                            Welcome, <span className="font-medium text-gray-900">{user?.fullName}</span>!
                            <br />
                            Your lawyer account is being reviewed by our admin team.
                        </p>
                        <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3 mb-4">
                            <div className="flex items-center">
                                <div className="text-left">
                                    <h3 className="text-sm font-medium text-yellow-800">Verification in Progress</h3>
                                    <p className="text-xs text-yellow-700">Review takes 1-3 business days</p>
                                </div>
                            </div>
                        </div>
                        <button 
                            onClick={() => window.location.reload()} 
                            className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition duration-200 text-sm"
                        >
                            Refresh Status
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // If verified, show the normal dashboard
    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            <div className="p-4">
                <div className="mx-auto">
                    <div className="bg-white rounded-lg shadow p-6">
                        <div className="text-center mb-6">
                            <div className="mx-auto flex items-center justify-center h-10 w-10 rounded-full bg-green-100 mb-3">
                                {/* You can add an icon or image here if needed */}
                            </div>
                            <h1 className="text-2xl font-bold text-gray-900 mb-1">
                                Welcome, {user?.fullName}!
                            </h1>
                            <p className="text-gray-600">
                                Your avocat account is verified and active.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AvocatDashboard;
