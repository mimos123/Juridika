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
      
    </DashboardLayout>
  );
};

export default ClientDashboard;
