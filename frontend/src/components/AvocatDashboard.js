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
                        <div className="mb-4">
                            <div className="mx-auto flex items-center justify-center h-10 w-10 rounded-full bg-yellow-100">
                                <svg className="h-5 w-5 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.732-.833-2.5 0L4.232 16.5c-.77.833.192 2.5 1.732 2.5z" />
                                </svg>
                            </div>
                        </div>
                        
                        <h1 className="text-xl font-bold text-gray-900 mb-3">Account Under Review</h1>
                        
                        <p className="text-gray-600 mb-4 text-sm">
                            Welcome, <span className="font-medium text-gray-900">{user?.fullName}</span>!
                            <br />
                            Your avocat account is being reviewed by our admin team.
                        </p>
                        
                        <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3 mb-4">
                            <div className="flex items-center">
                                <svg className="h-4 w-4 text-yellow-400 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                </svg>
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
                <div className="max-w-4xl mx-auto">
                    <div className="bg-white rounded-lg shadow p-6">
                        <div className="text-center mb-6">
                            <div className="mx-auto flex items-center justify-center h-10 w-10 rounded-full bg-green-100 mb-3">
                                <svg className="h-5 w-5 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            
                            <h1 className="text-2xl font-bold text-gray-900 mb-1">
                                Welcome, {user?.fullName}!
                            </h1>
                            
                            <p className="text-gray-600">
                                Your avocat account is verified and active.
                            </p>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="bg-gray-50 p-4 rounded-lg text-center">
                                <h3 className="text-sm font-medium text-gray-700 mb-1">Cases</h3>
                                <p className="text-2xl font-bold text-blue-600">0</p>
                                <p className="text-xs text-gray-500">Active cases</p>
                            </div>
                            
                            <div className="bg-gray-50 p-4 rounded-lg text-center">
                                <h3 className="text-sm font-medium text-gray-700 mb-1">Clients</h3>
                                <p className="text-2xl font-bold text-green-600">0</p>
                                <p className="text-xs text-gray-500">Total clients</p>
                            </div>
                            
                            <div className="bg-gray-50 p-4 rounded-lg text-center">
                                <h3 className="text-sm font-medium text-gray-700 mb-1">Status</h3>
                                <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-green-100 text-green-800">
                                    Verified
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default AvocatDashboard;
