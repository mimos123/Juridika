import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import PublicRoute from './components/PublicRoute';
import SmartRedirect from './components/SmartRedirect';
import Navbar from './components/Navbar';

// Import pages
import SignupSelect from './pages/SignupSelect';
import SignupAvocat from './pages/SignupAvocat';
import AvocatDashboard from './components/AvocatDashboard';

// Dashboard components with Navbar
const AdminDashboard = () => (
  <div className="min-h-screen bg-gray-50">
    <Navbar />
    <div className="p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Admin Dashboard</h1>
          <p className="text-gray-600">Welcome to the Control Panel</p>
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg text-center">
              <h3 className="text-sm font-medium text-gray-700 mb-1">Total Users</h3>
              <p className="text-2xl font-bold text-blue-600">0</p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg text-center">
              <h3 className="text-sm font-medium text-gray-700 mb-1">Verified Lawyers</h3>
              <p className="text-2xl font-bold text-green-600">0</p>
            </div>
            <div className="bg-yellow-50 p-4 rounded-lg text-center">
              <h3 className="text-sm font-medium text-gray-700 mb-1">Pending Verification</h3>
              <p className="text-2xl font-bold text-yellow-600">0</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
);

const ClientDashboard = () => (
  <div className="min-h-screen bg-gray-50">
    <Navbar />
    <div className="p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Client Dashboard</h1>
          <p className="text-gray-600">Welcome to your client portal</p>
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg text-center">
              <h3 className="text-sm font-medium text-gray-700 mb-1">Active Cases</h3>
              <p className="text-2xl font-bold text-blue-600">0</p>
            </div>
            <div className="bg-green-50 p-4 rounded-lg text-center">
              <h3 className="text-sm font-medium text-gray-700 mb-1">Completed Cases</h3>
              <p className="text-2xl font-bold text-green-600">0</p>
            </div>
            <div className="bg-purple-50 p-4 rounded-lg text-center">
              <h3 className="text-sm font-medium text-gray-700 mb-1">Consultations</h3>
              <p className="text-2xl font-bold text-purple-600">0</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
);

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Routes>
            {/* Public routes - redirect to dashboard if already logged in */}
            <Route 
              path="/login" 
              element={
                <PublicRoute>
                  <SignupSelect />
                </PublicRoute>
              } 
            />
            <Route 
              path="/signup" 
              element={
                <PublicRoute>
                  <SignupSelect />
                </PublicRoute>
              } 
            />
            <Route 
              path="/signup/avocat" 
              element={
                <PublicRoute>
                  <SignupAvocat />
                </PublicRoute>
              } 
            />
            
            {/* Protected routes */}
            <Route 
              path="/admin/dashboard" 
              element={
                <ProtectedRoute allowedRoles={['admin']}>
                  <AdminDashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/client/dashboard" 
              element={
                <ProtectedRoute allowedRoles={['client']}>
                  <ClientDashboard />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/avocat/dashboard" 
              element={
                <ProtectedRoute allowedUserTypes={['Avocat']}>
                  <AvocatDashboard />
                </ProtectedRoute>
              } 
            />
            
            {/* Default redirect - smart redirect based on auth status */}
            <Route path="/" element={<SmartRedirect />} />
            <Route path="*" element={<SmartRedirect />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
