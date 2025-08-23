
import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import ClientAppointments from '../components/ClientAppointments';

const ClientDashboard = () => {
  const { user } = useAuth();
  const [activeSection, setActiveSection] = useState('dashboard');

  const renderContent = () => {
    switch (activeSection) {
      case 'appointments':
        return <ClientAppointments />;
      case 'dashboard':
      default:
        return (
          <div style={{ 
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', 
            minHeight: '100vh',
            fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif'
          }}>
            {/* Top Navigation */}
            <nav style={{
              background: 'rgba(255, 255, 255, 0.1)',
              backdropFilter: 'blur(20px)',
              padding: '20px 40px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderBottom: '1px solid rgba(255, 255, 255, 0.2)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                <div style={{
                  background: 'rgba(255, 255, 255, 0.2)',
                  borderRadius: '12px',
                  padding: '8px 16px',
                  color: 'white',
                  fontWeight: '600'
                }}>
                  🏛️ Juridika
                </div>
                <div style={{ color: 'rgba(255, 255, 255, 0.8)', fontSize: '14px' }}>
                  Client Portal
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                <div style={{
                  background: 'rgba(255, 255, 255, 0.1)',
                  borderRadius: '50px',
                  padding: '8px 16px',
                  color: 'white',
                  fontSize: '14px'
                }}>
                  {new Date().toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                </div>
                <div style={{
                  background: 'rgba(255, 255, 255, 0.2)',
                  borderRadius: '50%',
                  width: '40px',
                  height: '40px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontWeight: 'bold'
                }}>
                  {user?.fullName?.charAt(0) || 'U'}
                </div>
              </div>
            </nav>

            {/* Main Content */}
            <div style={{ padding: '60px 40px' }}>
              {/* Hero Section */}
              <div style={{ textAlign: 'center', marginBottom: '60px' }}>
                <h1 style={{ 
                  color: 'white', 
                  fontSize: '3rem', 
                  fontWeight: '700', 
                  margin: '0 0 16px 0',
                  textShadow: '0 4px 20px rgba(0, 0, 0, 0.3)'
                }}>
                  Welcome back, {user?.fullName?.split(' ')[0]}!
                </h1>
                <p style={{ 
                  color: 'rgba(255, 255, 255, 0.8)', 
                  fontSize: '1.2rem', 
                  margin: 0,
                  maxWidth: '600px',
                  marginLeft: 'auto',
                  marginRight: 'auto'
                }}>
                  Manage your legal matters and connect with qualified lawyers
                </p>
              </div>

              {/* Quick Actions Grid */}
              <div style={{ 
                display: 'grid', 
                gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', 
                gap: '30px',
                maxWidth: '1200px',
                margin: '0 auto'
              }}>
                {/* Book Appointment Card */}
                <div style={{
                  background: 'rgba(255, 255, 255, 0.95)',
                  borderRadius: '20px',
                  padding: '40px',
                  boxShadow: '0 20px 60px rgba(0, 0, 0, 0.1)',
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                  backdropFilter: 'blur(20px)',
                  textAlign: 'center',
                  transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                  cursor: 'pointer'
                }}
                onMouseOver={e => {
                  e.target.style.transform = 'translateY(-10px)';
                  e.target.style.boxShadow = '0 30px 80px rgba(0, 0, 0, 0.15)';
                }}
                onMouseOut={e => {
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = '0 20px 60px rgba(0, 0, 0, 0.1)';
                }}
                onClick={() => window.location.href = '/lawyers'}
                >
                  <div style={{
                    width: '80px',
                    height: '80px',
                    background: 'linear-gradient(135deg, #667eea, #764ba2)',
                    borderRadius: '20px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '2rem',
                    margin: '0 auto 24px auto'
                  }}>
                    📅
                  </div>
                  <h3 style={{ 
                    color: '#2d3748', 
                    fontSize: '1.5rem', 
                    fontWeight: '600', 
                    margin: '0 0 12px 0' 
                  }}>
                    Book Appointment
                  </h3>
                  <p style={{ 
                    color: '#64748b', 
                    fontSize: '1rem', 
                    margin: '0 0 24px 0',
                    lineHeight: '1.6'
                  }}>
                    Find and book consultations with verified lawyers
                  </p>
                  <button style={{
                    background: 'linear-gradient(135deg, #667eea, #764ba2)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '12px',
                    padding: '12px 24px',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
                  }}>
                    Find Lawyers
                  </button>
                </div>

                {/* My Appointments Card */}
                <div style={{
                  background: 'rgba(255, 255, 255, 0.95)',
                  borderRadius: '20px',
                  padding: '40px',
                  boxShadow: '0 20px 60px rgba(0, 0, 0, 0.1)',
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                  backdropFilter: 'blur(20px)',
                  textAlign: 'center',
                  transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                  cursor: 'pointer'
                }}
                onMouseOver={e => {
                  e.target.style.transform = 'translateY(-10px)';
                  e.target.style.boxShadow = '0 30px 80px rgba(0, 0, 0, 0.15)';
                }}
                onMouseOut={e => {
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = '0 20px 60px rgba(0, 0, 0, 0.1)';
                }}
                onClick={() => setActiveSection('appointments')}
                >
                  <div style={{
                    width: '80px',
                    height: '80px',
                    background: 'linear-gradient(135deg, #4ecdc4, #44a08d)',
                    borderRadius: '20px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '2rem',
                    margin: '0 auto 24px auto'
                  }}>
                    📋
                  </div>
                  <h3 style={{ 
                    color: '#2d3748', 
                    fontSize: '1.5rem', 
                    fontWeight: '600', 
                    margin: '0 0 12px 0' 
                  }}>
                    My Appointments
                  </h3>
                  <p style={{ 
                    color: '#64748b', 
                    fontSize: '1rem', 
                    margin: '0 0 24px 0',
                    lineHeight: '1.6'
                  }}>
                    View and manage your scheduled consultations
                  </p>
                  <button style={{
                    background: 'linear-gradient(135deg, #4ecdc4, #44a08d)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '12px',
                    padding: '12px 24px',
                    fontSize: '14px',
                    fontWeight: '600',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
                  }}>
                    View Appointments
                  </button>
                </div>

                {/* Profile Card */}
                <div style={{
                  background: 'rgba(255, 255, 255, 0.95)',
                  borderRadius: '20px',
                  padding: '40px',
                  boxShadow: '0 20px 60px rgba(0, 0, 0, 0.1)',
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                  backdropFilter: 'blur(20px)',
                  textAlign: 'center'
                }}>
                  <div style={{
                    width: '80px',
                    height: '80px',
                    background: 'linear-gradient(135deg, #f093fb, #f5576c)',
                    borderRadius: '20px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '2rem',
                    margin: '0 auto 24px auto'
                  }}>
                    👤
                  </div>
                  <h3 style={{ 
                    color: '#2d3748', 
                    fontSize: '1.5rem', 
                    fontWeight: '600', 
                    margin: '0 0 12px 0' 
                  }}>
                    My Profile
                  </h3>
                  <div style={{ textAlign: 'left', marginTop: '20px' }}>
                    <div style={{ marginBottom: '12px' }}>
                      <strong style={{ color: '#4a5568' }}>Name:</strong>
                      <span style={{ color: '#64748b', marginLeft: '8px' }}>{user?.fullName}</span>
                    </div>
                    <div style={{ marginBottom: '12px' }}>
                      <strong style={{ color: '#4a5568' }}>Email:</strong>
                      <span style={{ color: '#64748b', marginLeft: '8px' }}>{user?.email}</span>
                    </div>
                    <div>
                      <strong style={{ color: '#4a5568' }}>Phone:</strong>
                      <span style={{ color: '#64748b', marginLeft: '8px' }}>{user?.phone || 'Not provided'}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
    }
  };

  return renderContent();
};

export default ClientDashboard;
