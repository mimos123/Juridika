import React, { useState, useEffect } from 'react';
import { adminAPI } from '../services/api';
import DocumentViewer from '../components/DocumentViewer';
import Navbar from '../components/Navbar';

const AdminDashboard = () => {
    const [pendingLawyers, setPendingLawyers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        fetchPendingLawyers();
    }, []);

    const fetchPendingLawyers = async () => {
        try {
            setLoading(true);
            const response = await adminAPI.getPendingLawyers();
            setPendingLawyers(response.data.lawyers || []);
            setError('');
        } catch (err) {
            console.error('Error fetching pending lawyers:', err);
            setError('Failed to fetch pending lawyers');
        } finally {
            setLoading(false);
        }
    };

    const handleVerification = async (lawyerId, action) => {
        try {
            await adminAPI.verifyLawyer(lawyerId, action);
            
            // Remove the lawyer from pending list
            setPendingLawyers(prev => 
                prev.filter(lawyer => lawyer._id !== lawyerId)
            );
            
            // Show success message
            alert(`Lawyer ${action}d successfully!`);
        } catch (err) {
            console.error('Error verifying lawyer:', err);
            alert('Failed to update lawyer status');
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50">
                <Navbar />
                <div className="flex items-center justify-center h-64">
                    <div className="text-lg text-gray-600">Loading...</div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            <Navbar />
            
            <div className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
                <div className="px-4 py-6 sm:px-0">
                    <div className="mb-6">
                        <h1 className="text-2xl font-bold text-gray-900">Admin Dashboard</h1>
                        <p className="text-gray-600">Review and verify lawyer applications</p>
                    </div>

                    {error && (
                        <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-6">
                            <div className="text-red-800">{error}</div>
                        </div>
                    )}

                    {pendingLawyers.length === 0 ? (
                        <div className="bg-white shadow rounded-lg p-6">
                            <div className="text-center">
                                <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                                <h3 className="mt-2 text-sm font-medium text-gray-900">No pending applications</h3>
                                <p className="mt-1 text-sm text-gray-500">All lawyer applications have been reviewed.</p>
                            </div>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {pendingLawyers.map((lawyer) => (
                                <div key={lawyer._id} className="bg-white shadow rounded-lg p-6">
                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                        {/* Lawyer Information */}
                                        <div>
                                            <h3 className="text-lg font-medium text-gray-900 mb-4">
                                                Lawyer Application
                                            </h3>
                                            
                                            <div className="space-y-3">
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-500">Full Name</label>
                                                    <p className="text-sm text-gray-900">{lawyer.fullName}</p>
                                                </div>
                                                
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-500">Email</label>
                                                    <p className="text-sm text-gray-900">{lawyer.email}</p>
                                                </div>
                                                
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-500">Phone</label>
                                                    <p className="text-sm text-gray-900">{lawyer.phone}</p>
                                                </div>
                                                
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-500">City</label>
                                                    <p className="text-sm text-gray-900">{lawyer.ville}</p>
                                                </div>
                                                
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-500">Specialties</label>
                                                    <p className="text-sm text-gray-900">{lawyer.specialites}</p>
                                                </div>
                                                
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-500">Diploma</label>
                                                    <p className="text-sm text-gray-900">{lawyer.diplome}</p>
                                                </div>
                                                
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-500">Applied On</label>
                                                    <p className="text-sm text-gray-900">
                                                        {new Date(lawyer.createdAt).toLocaleDateString()}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Document and Actions */}
                                        <div>
                                            <h4 className="text-lg font-medium text-gray-900 mb-4">
                                                Verification Document
                                            </h4>
                                            
                                            <DocumentViewer 
                                                documentUrl={lawyer.documentsVerif}
                                                fileName={`${lawyer.fullName}-verification`}
                                            />
                                            
                                            {/* Action Buttons */}
                                            <div className="mt-6 flex space-x-3">
                                                <button
                                                    onClick={() => handleVerification(lawyer._id, 'approve')}
                                                    className="flex-1 bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-md transition duration-200"
                                                >
                                                    ✓ Approve
                                                </button>
                                                
                                                <button
                                                    onClick={() => handleVerification(lawyer._id, 'reject')}
                                                    className="flex-1 bg-red-600 hover:bg-red-700 text-white font-medium py-2 px-4 rounded-md transition duration-200"
                                                >
                                                    ✗ Reject
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminDashboard;
