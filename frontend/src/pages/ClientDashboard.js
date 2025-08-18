import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import DashboardLayout from '../components/DashboardLayout';

const ClientDashboard = () => {
  const { user } = useAuth();

  return (
    <DashboardLayout 
      userType="client" 
      title={`Welcome, ${user?.fullName}!`}
      subtitle="Manage your legal matters and connect with qualified lawyers."
    >
      {/* Dashboard Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-blue-100 text-blue-600">
              📁
            </div>
            <div className="ml-4">
              <h3 className="text-sm font-medium text-gray-500">Active Cases</h3>
              <p className="text-2xl font-semibold text-gray-900">0</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-green-100 text-green-600">
              ⚖️
            </div>
            <div className="ml-4">
              <h3 className="text-sm font-medium text-gray-500">My Lawyers</h3>
              <p className="text-2xl font-semibold text-gray-900">0</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-yellow-100 text-yellow-600">
              📅
            </div>
            <div className="ml-4">
              <h3 className="text-sm font-medium text-gray-500">Appointments</h3>
              <p className="text-2xl font-semibold text-gray-900">0</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-purple-100 text-purple-600">
              💬
            </div>
            <div className="ml-4">
              <h3 className="text-sm font-medium text-gray-500">Messages</h3>
              <p className="text-2xl font-semibold text-gray-900">0</p>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white rounded-lg shadow mb-8">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Quick Actions</h3>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-left">
              <div className="flex items-center">
                <div className="p-2 bg-blue-100 text-blue-600 rounded-lg mr-3">
                  🔍
                </div>
                <div>
                  <h4 className="font-medium text-gray-900">Find a Lawyer</h4>
                  <p className="text-sm text-gray-500">Browse qualified lawyers</p>
                </div>
              </div>
            </button>

            <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-left">
              <div className="flex items-center">
                <div className="p-2 bg-green-100 text-green-600 rounded-lg mr-3">
                  📝
                </div>
                <div>
                  <h4 className="font-medium text-gray-900">New Case</h4>
                  <p className="text-sm text-gray-500">Start a new legal case</p>
                </div>
              </div>
            </button>

            <button className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-left">
              <div className="flex items-center">
                <div className="p-2 bg-purple-100 text-purple-600 rounded-lg mr-3">
                  📞
                </div>
                <div>
                  <h4 className="font-medium text-gray-900">Book Consultation</h4>
                  <p className="text-sm text-gray-500">Schedule an appointment</p>
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Recent Cases</h3>
          </div>
          <div className="p-6">
            <div className="text-center text-gray-500">
              <p>No recent cases</p>
              <p className="text-sm">Your legal matters will appear here</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Upcoming Appointments</h3>
          </div>
          <div className="p-6">
            <div className="text-center text-gray-500">
              <p>No upcoming appointments</p>
              <p className="text-sm">Schedule a consultation with a lawyer</p>
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default ClientDashboard;
