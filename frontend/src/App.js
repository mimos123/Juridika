import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Import pages
import Login from './pages/Login';
import SignupSelect from './pages/SignupSelect';
import SignupClient from './pages/SignupClient';
import SignupAvocat from './pages/SignupAvocat';
import AuthPage from './pages/AuthPage'; // Import the unified authentication page

// Dashboard components (we'll create these)
const AdminDashboard = () => <div className="p-8"><h1 className="text-2xl font-bold">Admin Dashboard - Welcome to Control Panel</h1></div>;
const ClientDashboard = () => <div className="p-8"><h1 className="text-2xl font-bold">Client Dashboard - Welcome</h1></div>;
const AvocatDashboard = () => <div className="p-8"><h1 className="text-2xl font-bold">Avocat Dashboard - Welcome Lawyer</h1></div>;

function App() {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <Routes>
            {/* Public routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/signup" element={<SignupSelect />} />
            <Route path="/signup/client" element={<SignupClient />} />
            <Route path="/signup/avocat" element={<SignupAvocat />} />
            <Route path="/auth" element={<AuthPage />} /> {/* Unified authentication page route */}
            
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
            
            {/* Default redirect */}
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
