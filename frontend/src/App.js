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

import AdminDashboard from './pages/AdminDashboard';
import AvocatDashboard from './pages/AvocatDashboard';
import ClientDashboard from './pages/ClientDashboard';
import NotFound from './pages/NotFound';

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
            <Route path="*" element={<NotFound />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;
