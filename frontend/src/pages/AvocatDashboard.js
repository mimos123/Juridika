
import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { rendezVousAPI } from '../services/rendezVousApi';
import { authAPI } from '../services/api';
import Navbar from '../components/Navbar';

const AvocatDashboard = () => {
  const { user, updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({
    totalAppointments: 0,
    pendingRequests: 0,
    confirmedAppointments: 0,
    todayAppointments: 0
  });
  const [profileData, setProfileData] = useState({
    fullName: '',
    email: '',
    phone: '',
    specialization: '',
    experience: '',
    barNumber: '',
    address: '',
    bio: '',
    languages: []
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [updating, setUpdating] = useState(false);

  // Check if the avocat account is verified
  const isVerified = user?.verified === true;

  useEffect(() => {
    if (user && user._id && isVerified) {
      setLoading(true);
      rendezVousAPI.getLawyerRendezVous(user._id)
        .then(res => {
          const appointmentData = res.data || [];
          setAppointments(appointmentData);
          const today = new Date().toDateString();
          
          setStats({
            totalAppointments: appointmentData.length,
            pendingRequests: appointmentData.filter(a => a.statut === 'en_attente').length,
            confirmedAppointments: appointmentData.filter(a => a.statut === 'confirmé').length,
            todayAppointments: appointmentData.filter(a => 
              new Date(a.date).toDateString() === today && a.statut === 'confirmé'
            ).length
          });
        })
        .catch(err => console.error('Error loading stats:', err))
        .finally(() => setLoading(false));
    }
  }, [user, isVerified]);

  // Initialize profile data when user loads
  useEffect(() => {
    if (user) {
      setProfileData({
        fullName: user.fullName || '',
        email: user.email || '',
        phone: user.phone || '',
        specialization: user.specialization || '',
        experience: user.experience || '',
        barNumber: user.barNumber || '',
        address: user.address || '',
        bio: user.bio || '',
        languages: user.languages || []
      });
    }
  }, [user]);

  // Profile form handlers
  const handleProfileChange = (field, value) => {
    setProfileData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleLanguageChange = (language, checked) => {
    setProfileData(prev => ({
      ...prev,
      languages: checked 
        ? [...prev.languages, language]
        : prev.languages.filter(lang => lang !== language)
    }));
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setUpdating(true);
    try {
      const response = await authAPI.updateProfile(profileData);
      if (response.data.user) {
        updateUser(response.data.user);
        alert('Profile updated successfully!');
      }
    } catch (error) {
      console.error('Profile update error:', error);
      alert('Failed to update profile. Please try again.');
    } finally {
      setUpdating(false);
    }
  };

  const handlePasswordChange = (field, value) => {
    setPasswordData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert('New passwords do not match!');
      return;
    }
    if (passwordData.newPassword.length < 6) {
      alert('New password must be at least 6 characters long!');
      return;
    }
    
    setUpdating(true);
    try {
      await authAPI.changePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      });
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
      alert('Password changed successfully!');
    } catch (error) {
      console.error('Password change error:', error);
      alert(error.response?.data?.message || 'Failed to change password. Please try again.');
    } finally {
      setUpdating(false);
    }
  };

  const handleResetProfile = () => {
    if (user) {
      setProfileData({
        fullName: user.fullName || '',
        email: user.email || '',
        phone: user.phone || '',
        specialization: user.specialization || '',
        experience: user.experience || '',
        barNumber: user.barNumber || '',
        address: user.address || '',
        bio: user.bio || '',
        languages: user.languages || []
      });
    }
  };

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: '📊' },
    { id: 'appointments', label: 'Appointments', icon: '📅', badge: stats.pendingRequests },
    { id: 'clients', label: 'Clients', icon: '👥' },
    { id: 'calendar', label: 'Calendar', icon: '🗓️' },
    { id: 'documents', label: 'Documents', icon: '📄' },
    { id: 'analytics', label: 'Analytics', icon: '📈' },
    { id: 'settings', label: 'Settings', icon: '⚙️' }
  ];

  const handleApprove = async (id) => {
    try {
      await rendezVousAPI.approveRendezVous(id);
      setAppointments(apps => apps.map(a => a._id === id ? { ...a, statut: 'confirmé' } : a));
      // Update stats
      const updatedAppointments = appointments.map(a => a._id === id ? { ...a, statut: 'confirmé' } : a);
      const today = new Date().toDateString();
      setStats({
        totalAppointments: updatedAppointments.length,
        pendingRequests: updatedAppointments.filter(a => a.statut === 'en_attente').length,
        confirmedAppointments: updatedAppointments.filter(a => a.statut === 'confirmé').length,
        todayAppointments: updatedAppointments.filter(a => 
          new Date(a.date).toDateString() === today && a.statut === 'confirmé'
        ).length
      });
    } catch (error) {
      console.error('Error approving appointment:', error);
    }
  };

  const handleReject = async (id) => {
    try {
      await rendezVousAPI.rejectRendezVous(id);
      setAppointments(apps => apps.map(a => a._id === id ? { ...a, statut: 'annulé' } : a));
      // Update stats
      const updatedAppointments = appointments.map(a => a._id === id ? { ...a, statut: 'annulé' } : a);
      const today = new Date().toDateString();
      setStats({
        totalAppointments: updatedAppointments.length,
        pendingRequests: updatedAppointments.filter(a => a.statut === 'en_attente').length,
        confirmedAppointments: updatedAppointments.filter(a => a.statut === 'confirmé').length,
        todayAppointments: updatedAppointments.filter(a => 
          new Date(a.date).toDateString() === today && a.statut === 'confirmé'
        ).length
      });
    } catch (error) {
      console.error('Error rejecting appointment:', error);
    }
  };

  if (!isVerified) {
    return (
      <div style={{ 
        background: '#f8fafc', 
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif'
      }}>
        <div style={{
          background: 'white',
          borderRadius: '12px',
          padding: '60px',
          textAlign: 'center',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.1)',
          maxWidth: '500px',
          margin: '0 20px'
        }}>
          <div style={{ fontSize: '4rem', marginBottom: '20px' }}>⚖️</div>
          <h2 style={{ color: '#1f2937', fontSize: '2rem', margin: '0 0 20px 0' }}>
            Account Verification Required
          </h2>
          <p style={{ color: '#6b7280', fontSize: '1.1rem', lineHeight: 1.6, margin: '0 0 30px 0' }}>
            Your lawyer account is pending verification. Please wait for admin approval to access your dashboard.
          </p>
          <div style={{
            background: '#fef3c7',
            color: '#92400e',
            borderRadius: '8px',
            padding: '12px 20px',
            fontSize: '14px',
            fontWeight: '500'
          }}>
            🕐 Verification in progress...
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === 'appointments') {
    // Appointments will be rendered in renderMainContent
  }

  const renderMainContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <div>
            {/* Header */}
            <div style={{ marginBottom: '32px' }}>
              <h1 style={{ 
                fontSize: '2rem', 
                fontWeight: '700', 
                color: '#1f2937', 
                margin: '0 0 8px 0' 
              }}>
                Welcome back, {user?.fullName?.split(' ')[0]}!
              </h1>
              <p style={{ color: '#6b7280', fontSize: '1rem' }}>
                Here's what's happening with your practice today.
              </p>
            </div>

            {/* Statistics Grid */}
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', 
              gap: '24px',
              marginBottom: '32px'
            }}>
              <div style={{
                background: 'white',
                borderRadius: '12px',
                padding: '24px',
                border: '1px solid #e5e7eb',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <p style={{ color: '#6b7280', fontSize: '14px', margin: '0 0 4px 0' }}>Total Appointments</p>
                    <p style={{ color: '#1f2937', fontSize: '2rem', fontWeight: '700', margin: 0 }}>
                      {stats.totalAppointments}
                    </p>
                  </div>
                  <div style={{
                    width: '48px',
                    height: '48px',
                    background: '#dbeafe',
                    borderRadius: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '20px'
                  }}>
                    📅
                  </div>
                </div>
              </div>

              <div style={{
                background: 'white',
                borderRadius: '12px',
                padding: '24px',
                border: '1px solid #e5e7eb',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <p style={{ color: '#6b7280', fontSize: '14px', margin: '0 0 4px 0' }}>Pending Requests</p>
                    <p style={{ color: '#1f2937', fontSize: '2rem', fontWeight: '700', margin: 0 }}>
                      {stats.pendingRequests}
                    </p>
                  </div>
                  <div style={{
                    width: '48px',
                    height: '48px',
                    background: '#fef3c7',
                    borderRadius: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '20px'
                  }}>
                    ⏳
                  </div>
                </div>
              </div>

              <div style={{
                background: 'white',
                borderRadius: '12px',
                padding: '24px',
                border: '1px solid #e5e7eb',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <p style={{ color: '#6b7280', fontSize: '14px', margin: '0 0 4px 0' }}>Confirmed Today</p>
                    <p style={{ color: '#1f2937', fontSize: '2rem', fontWeight: '700', margin: 0 }}>
                      {stats.confirmedAppointments}
                    </p>
                  </div>
                  <div style={{
                    width: '48px',
                    height: '48px',
                    background: '#dcfce7',
                    borderRadius: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '20px'
                  }}>
                    ✅
                  </div>
                </div>
              </div>

              <div style={{
                background: 'white',
                borderRadius: '12px',
                padding: '24px',
                border: '1px solid #e5e7eb',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div>
                    <p style={{ color: '#6b7280', fontSize: '14px', margin: '0 0 4px 0' }}>Today's Schedule</p>
                    <p style={{ color: '#1f2937', fontSize: '2rem', fontWeight: '700', margin: 0 }}>
                      {stats.todayAppointments}
                    </p>
                  </div>
                  <div style={{
                    width: '48px',
                    height: '48px',
                    background: '#e0e7ff',
                    borderRadius: '12px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '20px'
                  }}>
                    📍
                  </div>
                </div>
              </div>
            </div>

            {/* Recent Activity */}
            <div style={{
              background: 'white',
              borderRadius: '12px',
              padding: '24px',
              border: '1px solid #e5e7eb',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
              marginBottom: '24px'
            }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#1f2937', margin: '0 0 16px 0' }}>
                Recent Activity
              </h3>
              <div style={{ color: '#6b7280' }}>
                <p>No recent activity to display.</p>
              </div>
            </div>

            {/* Quick Actions */}
            <div style={{
              background: 'white',
              borderRadius: '12px',
              padding: '24px',
              border: '1px solid #e5e7eb',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)'
            }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#1f2937', margin: '0 0 16px 0' }}>
                Quick Actions
              </h3>
              <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <button 
                  onClick={() => setActiveTab('appointments')}
                  style={{
                    background: '#3b82f6',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    padding: '12px 20px',
                    fontSize: '14px',
                    fontWeight: '500',
                    cursor: 'pointer'
                  }}
                >
                  View Appointments
                </button>
                <button style={{
                  background: '#f3f4f6',
                  color: '#374151',
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  padding: '12px 20px',
                  fontSize: '14px',
                  fontWeight: '500',
                  cursor: 'pointer'
                }}>
                  Add New Client
                </button>
                <button style={{
                  background: '#f3f4f6',
                  color: '#374151',
                  border: '1px solid #d1d5db',
                  borderRadius: '8px',
                  padding: '12px 20px',
                  fontSize: '14px',
                  fontWeight: '500',
                  cursor: 'pointer'
                }}>
                  Generate Report
                </button>
              </div>
            </div>
          </div>
        );
      
      case 'appointments':
        return (
          <div>
            {/* Header */}
            <div style={{ marginBottom: '32px' }}>
              <h1 style={{ 
                fontSize: '2rem', 
                fontWeight: '700', 
                color: '#1f2937', 
                margin: '0 0 8px 0' 
              }}>
                Appointment Management
              </h1>
              <p style={{ color: '#6b7280', fontSize: '1rem' }}>
                Review and manage client consultation requests.
              </p>
            </div>

            {/* Statistics */}
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
              gap: '20px',
              marginBottom: '32px'
            }}>
              <div style={{
                background: 'white',
                borderRadius: '12px',
                padding: '24px',
                border: '1px solid #e5e7eb',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '2rem', marginBottom: '8px' }}>📅</div>
                <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#3b82f6', marginBottom: '4px' }}>
                  {stats.totalAppointments}
                </div>
                <div style={{ fontSize: '14px', color: '#6b7280' }}>Total Appointments</div>
              </div>
              
              <div style={{
                background: 'white',
                borderRadius: '12px',
                padding: '24px',
                border: '1px solid #e5e7eb',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '2rem', marginBottom: '8px' }}>⏳</div>
                <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#f59e0b', marginBottom: '4px' }}>
                  {stats.pendingRequests}
                </div>
                <div style={{ fontSize: '14px', color: '#6b7280' }}>Pending</div>
              </div>
              
              <div style={{
                background: 'white',
                borderRadius: '12px',
                padding: '24px',
                border: '1px solid #e5e7eb',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '2rem', marginBottom: '8px' }}>✅</div>
                <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#22c55e', marginBottom: '4px' }}>
                  {stats.confirmedAppointments}
                </div>
                <div style={{ fontSize: '14px', color: '#6b7280' }}>Confirmed</div>
              </div>
              
              <div style={{
                background: 'white',
                borderRadius: '12px',
                padding: '24px',
                border: '1px solid #e5e7eb',
                boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
                textAlign: 'center'
              }}>
                <div style={{ fontSize: '2rem', marginBottom: '8px' }}>📊</div>
                <div style={{ fontSize: '1.5rem', fontWeight: '700', color: '#8b5cf6', marginBottom: '4px' }}>
                  {Math.round((stats.confirmedAppointments / (stats.totalAppointments || 1)) * 100)}%
                </div>
                <div style={{ fontSize: '14px', color: '#6b7280' }}>Approval Rate</div>
              </div>
            </div>

            {/* Appointments List */}
            <div style={{
              background: 'white',
              borderRadius: '12px',
              border: '1px solid #e5e7eb',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
              overflow: 'hidden'
            }}>
              <div style={{ padding: '24px', borderBottom: '1px solid #e5e7eb' }}>
                <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#1f2937', margin: 0 }}>
                  Recent Appointments
                </h3>
              </div>
              
              {loading ? (
                <div style={{ padding: '60px', textAlign: 'center' }}>
                  <div style={{
                    width: '40px',
                    height: '40px',
                    border: '4px solid #e5e7eb',
                    borderTop: '4px solid #3b82f6',
                    borderRadius: '50%',
                    animation: 'spin 1s linear infinite',
                    margin: '0 auto 16px auto'
                  }}></div>
                  <p style={{ color: '#6b7280' }}>Loading appointments...</p>
                </div>
              ) : appointments.length === 0 ? (
                <div style={{ padding: '60px', textAlign: 'center' }}>
                  <div style={{ fontSize: '3rem', marginBottom: '16px' }}>📋</div>
                  <h3 style={{ color: '#6b7280', fontSize: '1.25rem', margin: '0 0 8px 0' }}>
                    No appointments yet
                  </h3>
                  <p style={{ color: '#9ca3af', margin: 0 }}>
                    Appointment requests from clients will appear here.
                  </p>
                </div>
              ) : (
                <div style={{ maxHeight: '600px', overflowY: 'auto' }}>
                  {appointments.map((appointment, index) => (
                    <div
                      key={appointment._id}
                      style={{
                        padding: '24px',
                        borderBottom: index < appointments.length - 1 ? '1px solid #f3f4f6' : 'none',
                        transition: 'background-color 0.2s ease'
                      }}
                      onMouseOver={e => e.currentTarget.style.backgroundColor = '#f9fafb'}
                      onMouseOut={e => e.currentTarget.style.backgroundColor = 'transparent'}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <div style={{ flex: 1 }}>
                          {/* Status Badge */}
                          <div style={{ marginBottom: '12px' }}>
                            <span style={{
                              background: appointment.statut === 'confirmé' ? '#dcfce7' : 
                                         appointment.statut === 'en_attente' ? '#fef3c7' : '#fee2e2',
                              color: appointment.statut === 'confirmé' ? '#166534' : 
                                     appointment.statut === 'en_attente' ? '#92400e' : '#991b1b',
                              borderRadius: '20px',
                              padding: '4px 12px',
                              fontSize: '12px',
                              fontWeight: '500'
                            }}>
                              {appointment.statut === 'confirmé' ? '✅ Confirmed' : 
                               appointment.statut === 'en_attente' ? '⏳ Pending' : '❌ Cancelled'}
                            </span>
                          </div>

                          {/* Client Info */}
                          <h4 style={{ 
                            fontSize: '1.1rem', 
                            fontWeight: '600', 
                            color: '#1f2937', 
                            margin: '0 0 8px 0' 
                          }}>
                            {appointment.clientId?.fullName || 'Client Name'}
                          </h4>
                          
                          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', marginBottom: '12px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <span style={{ fontSize: '16px' }}>📅</span>
                              <span style={{ color: '#6b7280', fontSize: '14px' }}>
                                {new Date(appointment.date).toLocaleDateString('en-US', {
                                  weekday: 'short',
                                  month: 'short',
                                  day: 'numeric'
                                })}
                              </span>
                            </div>
                            
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <span style={{ fontSize: '16px' }}>🕐</span>
                              <span style={{ color: '#6b7280', fontSize: '14px' }}>
                                {appointment.heure}
                              </span>
                            </div>
                            
                            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                              <span style={{ fontSize: '16px' }}>
                                {appointment.type === 'visio' ? '💻' : '🏢'}
                              </span>
                              <span style={{ color: '#6b7280', fontSize: '14px' }}>
                                {appointment.type === 'visio' ? 'Video Call' : 'In Person'}
                              </span>
                            </div>
                          </div>

                          {appointment.clientId?.email && (
                            <p style={{ color: '#9ca3af', fontSize: '14px', margin: 0 }}>
                              📧 {appointment.clientId.email}
                            </p>
                          )}
                        </div>

                        {/* Actions */}
                        {appointment.statut === 'en_attente' && (
                          <div style={{ display: 'flex', gap: '8px', marginLeft: '16px' }}>
                            <button 
                              onClick={() => handleApprove(appointment._id)}
                              style={{
                                background: '#22c55e',
                                color: 'white',
                                border: 'none',
                                borderRadius: '8px',
                                padding: '8px 16px',
                                fontSize: '14px',
                                fontWeight: '500',
                                cursor: 'pointer',
                                transition: 'background-color 0.2s ease'
                              }}
                              onMouseOver={e => e.target.style.background = '#16a34a'}
                              onMouseOut={e => e.target.style.background = '#22c55e'}
                            >
                              ✅ Approve
                            </button>
                            <button 
                              onClick={() => handleReject(appointment._id)}
                              style={{
                                background: '#ef4444',
                                color: 'white',
                                border: 'none',
                                borderRadius: '8px',
                                padding: '8px 16px',
                                fontSize: '14px',
                                fontWeight: '500',
                                cursor: 'pointer',
                                transition: 'background-color 0.2s ease'
                              }}
                              onMouseOver={e => e.target.style.background = '#dc2626'}
                              onMouseOut={e => e.target.style.background = '#ef4444'}
                            >
                              ❌ Reject
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        );
      
      case 'clients':
        return (
          <div>
            <h1 style={{ fontSize: '2rem', fontWeight: '700', color: '#1f2937', margin: '0 0 24px 0' }}>
              Client Management
            </h1>
            <div style={{
              background: 'white',
              borderRadius: '12px',
              padding: '24px',
              border: '1px solid #e5e7eb',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '4rem', marginBottom: '16px' }}>👥</div>
              <p style={{ color: '#6b7280', fontSize: '1.1rem' }}>Client management features coming soon.</p>
            </div>
          </div>
        );

      case 'calendar':
        return (
          <div>
            <h1 style={{ fontSize: '2rem', fontWeight: '700', color: '#1f2937', margin: '0 0 24px 0' }}>
              Calendar
            </h1>
            <div style={{
              background: 'white',
              borderRadius: '12px',
              padding: '24px',
              border: '1px solid #e5e7eb',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '4rem', marginBottom: '16px' }}>🗓️</div>
              <p style={{ color: '#6b7280', fontSize: '1.1rem' }}>Calendar view coming soon.</p>
            </div>
          </div>
        );

      case 'documents':
        return (
          <div>
            <h1 style={{ fontSize: '2rem', fontWeight: '700', color: '#1f2937', margin: '0 0 24px 0' }}>
              Documents
            </h1>
            <div style={{
              background: 'white',
              borderRadius: '12px',
              padding: '24px',
              border: '1px solid #e5e7eb',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '4rem', marginBottom: '16px' }}>📄</div>
              <p style={{ color: '#6b7280', fontSize: '1.1rem' }}>Document management coming soon.</p>
            </div>
          </div>
        );

      case 'analytics':
        return (
          <div>
            <h1 style={{ fontSize: '2rem', fontWeight: '700', color: '#1f2937', margin: '0 0 24px 0' }}>
              Analytics
            </h1>
            <div style={{
              background: 'white',
              borderRadius: '12px',
              padding: '24px',
              border: '1px solid #e5e7eb',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
              textAlign: 'center'
            }}>
              <div style={{ fontSize: '4rem', marginBottom: '16px' }}>📈</div>
              <p style={{ color: '#6b7280', fontSize: '1.1rem' }}>Analytics dashboard coming soon.</p>
            </div>
          </div>
        );

      case 'settings':
        return (
          <div>
            <h1 style={{ fontSize: '2rem', fontWeight: '700', color: '#1f2937', margin: '0 0 24px 0' }}>
              Profile Settings
            </h1>
            
            {/* Profile Form */}
            <div style={{
              background: 'white',
              borderRadius: '12px',
              padding: '32px',
              border: '1px solid #e5e7eb',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
              maxWidth: '800px'
            }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#1f2937', margin: '0 0 24px 0' }}>
                Personal Information
              </h3>
              
              <form onSubmit={handleProfileSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
                {/* Profile Picture Section */}
                <div style={{ gridColumn: '1 / -1', textAlign: 'center', marginBottom: '24px' }}>
                  <div style={{
                    width: '120px',
                    height: '120px',
                    background: '#3b82f6',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontSize: '3rem',
                    fontWeight: '600',
                    margin: '0 auto 16px auto',
                    position: 'relative',
                    cursor: 'pointer',
                    transition: 'all 0.3s ease'
                  }}
                  onMouseOver={e => e.currentTarget.style.transform = 'scale(1.05)'}
                  onMouseOut={e => e.currentTarget.style.transform = 'scale(1)'}>
                    {profileData.fullName?.charAt(0) || user?.fullName?.charAt(0) || 'L'}
                    <div style={{
                      position: 'absolute',
                      bottom: '8px',
                      right: '8px',
                      width: '32px',
                      height: '32px',
                      background: 'white',
                      borderRadius: '50%',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '16px',
                      color: '#3b82f6',
                      border: '2px solid #3b82f6'
                    }}>
                      📷
                    </div>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    style={{ display: 'none' }}
                    id="profilePicture"
                  />
                  <label 
                    htmlFor="profilePicture"
                    style={{
                      background: '#f3f4f6',
                      color: '#374151',
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      padding: '8px 16px',
                      fontSize: '14px',
                      fontWeight: '500',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease'
                    }}
                    onMouseOver={e => {
                      e.target.style.background = '#e5e7eb';
                      e.target.style.borderColor = '#9ca3af';
                    }}
                    onMouseOut={e => {
                      e.target.style.background = '#f3f4f6';
                      e.target.style.borderColor = '#d1d5db';
                    }}
                  >
                    Change Photo
                  </label>
                </div>

                {/* Full Name */}
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '500',
                    color: '#374151',
                    marginBottom: '6px'
                  }}>
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={profileData.fullName}
                    onChange={(e) => handleProfileChange('fullName', e.target.value)}
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      fontSize: '14px',
                      outline: 'none',
                      transition: 'border-color 0.2s ease'
                    }}
                    onFocus={e => e.target.style.borderColor = '#3b82f6'}
                    onBlur={e => e.target.style.borderColor = '#d1d5db'}
                  />
                </div>

                {/* Email */}
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '500',
                    color: '#374151',
                    marginBottom: '6px'
                  }}>
                    Email Address *
                  </label>
                  <input
                    type="email"
                    value={profileData.email}
                    onChange={(e) => handleProfileChange('email', e.target.value)}
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      fontSize: '14px',
                      outline: 'none',
                      transition: 'border-color 0.2s ease'
                    }}
                    onFocus={e => e.target.style.borderColor = '#3b82f6'}
                    onBlur={e => e.target.style.borderColor = '#d1d5db'}
                  />
                </div>

                {/* Phone */}
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '500',
                    color: '#374151',
                    marginBottom: '6px'
                  }}>
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    value={profileData.phone}
                    onChange={(e) => handleProfileChange('phone', e.target.value)}
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      fontSize: '14px',
                      outline: 'none',
                      transition: 'border-color 0.2s ease'
                    }}
                    onFocus={e => e.target.style.borderColor = '#3b82f6'}
                    onBlur={e => e.target.style.borderColor = '#d1d5db'}
                  />
                </div>

                {/* Specialization */}
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '500',
                    color: '#374151',
                    marginBottom: '6px'
                  }}>
                    Specialization
                  </label>
                  <select
                    value={profileData.specialization}
                    onChange={(e) => handleProfileChange('specialization', e.target.value)}
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      fontSize: '14px',
                      outline: 'none',
                      transition: 'border-color 0.2s ease',
                      background: 'white'
                    }}
                    onFocus={e => e.target.style.borderColor = '#3b82f6'}
                    onBlur={e => e.target.style.borderColor = '#d1d5db'}
                  >
                    <option value="">Select Specialization</option>
                    <option value="civil">Civil Law</option>
                    <option value="criminal">Criminal Law</option>
                    <option value="corporate">Corporate Law</option>
                    <option value="family">Family Law</option>
                    <option value="immigration">Immigration Law</option>
                    <option value="real-estate">Real Estate Law</option>
                    <option value="tax">Tax Law</option>
                    <option value="employment">Employment Law</option>
                    <option value="intellectual-property">Intellectual Property</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                {/* Experience Years */}
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '500',
                    color: '#374151',
                    marginBottom: '6px'
                  }}>
                    Years of Experience
                  </label>
                  <input
                    type="number"
                    min="0"
                    max="50"
                    value={profileData.experience}
                    onChange={(e) => handleProfileChange('experience', e.target.value)}
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      fontSize: '14px',
                      outline: 'none',
                      transition: 'border-color 0.2s ease'
                    }}
                    onFocus={e => e.target.style.borderColor = '#3b82f6'}
                    onBlur={e => e.target.style.borderColor = '#d1d5db'}
                  />
                </div>

                {/* Bar Number */}
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '500',
                    color: '#374151',
                    marginBottom: '6px'
                  }}>
                    Bar Registration Number
                  </label>
                  <input
                    type="text"
                    value={profileData.barNumber}
                    onChange={(e) => handleProfileChange('barNumber', e.target.value)}
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      fontSize: '14px',
                      outline: 'none',
                      transition: 'border-color 0.2s ease'
                    }}
                    onFocus={e => e.target.style.borderColor = '#3b82f6'}
                    onBlur={e => e.target.style.borderColor = '#d1d5db'}
                  />
                </div>

                {/* Office Address */}
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '500',
                    color: '#374151',
                    marginBottom: '6px'
                  }}>
                    Office Address
                  </label>
                  <textarea
                    rows="3"
                    value={profileData.address}
                    onChange={(e) => handleProfileChange('address', e.target.value)}
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      fontSize: '14px',
                      outline: 'none',
                      transition: 'border-color 0.2s ease',
                      resize: 'vertical'
                    }}
                    onFocus={e => e.target.style.borderColor = '#3b82f6'}
                    onBlur={e => e.target.style.borderColor = '#d1d5db'}
                  />
                </div>

                {/* Bio */}
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '500',
                    color: '#374151',
                    marginBottom: '6px'
                  }}>
                    Professional Bio
                  </label>
                  <textarea
                    rows="4"
                    placeholder="Tell clients about your experience, approach, and what makes you unique..."
                    value={profileData.bio}
                    onChange={(e) => handleProfileChange('bio', e.target.value)}
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      fontSize: '14px',
                      outline: 'none',
                      transition: 'border-color 0.2s ease',
                      resize: 'vertical'
                    }}
                    onFocus={e => e.target.style.borderColor = '#3b82f6'}
                    onBlur={e => e.target.style.borderColor = '#d1d5db'}
                  />
                </div>

                {/* Languages */}
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '500',
                    color: '#374151',
                    marginBottom: '6px'
                  }}>
                    Languages Spoken
                  </label>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
                    {['English', 'French', 'Arabic', 'Spanish', 'German'].map(lang => (
                      <label key={lang} style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
                        <input 
                          type="checkbox" 
                          checked={profileData.languages.includes(lang)}
                          onChange={(e) => handleLanguageChange(lang, e.target.checked)}
                        />
                        <span style={{ fontSize: '14px', color: '#374151' }}>{lang}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Action Buttons */}
                <div style={{ gridColumn: '1 / -1', display: 'flex', gap: '12px', marginTop: '24px' }}>
                  <button
                    type="submit"
                    disabled={updating}
                    style={{
                      background: updating ? '#9ca3af' : '#3b82f6',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      padding: '12px 24px',
                      fontSize: '14px',
                      fontWeight: '600',
                      cursor: updating ? 'not-allowed' : 'pointer',
                      transition: 'all 0.2s ease'
                    }}
                    onMouseOver={e => !updating && (e.target.style.background = '#2563eb')}
                    onMouseOut={e => !updating && (e.target.style.background = '#3b82f6')}
                  >
                    {updating ? '⏳ Saving...' : '💾 Save Changes'}
                  </button>
                  
                  <button
                    type="button"
                    onClick={handleResetProfile}
                    disabled={updating}
                    style={{
                      background: '#f3f4f6',
                      color: '#374151',
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      padding: '12px 24px',
                      fontSize: '14px',
                      fontWeight: '500',
                      cursor: updating ? 'not-allowed' : 'pointer',
                      transition: 'all 0.2s ease'
                    }}
                    onMouseOver={e => !updating && (e.target.style.background = '#e5e7eb', e.target.style.borderColor = '#9ca3af')}
                    onMouseOut={e => !updating && (e.target.style.background = '#f3f4f6', e.target.style.borderColor = '#d1d5db')}
                  >
                    ↻ Reset
                  </button>
                </div>
              </form>
            </div>

            {/* Password Change Section */}
            <div style={{
              background: 'white',
              borderRadius: '12px',
              padding: '32px',
              border: '1px solid #e5e7eb',
              boxShadow: '0 1px 3px rgba(0, 0, 0, 0.1)',
              maxWidth: '800px',
              marginTop: '24px'
            }}>
              <h3 style={{ fontSize: '1.25rem', fontWeight: '600', color: '#1f2937', margin: '0 0 24px 0' }}>
                Change Password
              </h3>
              
              <form onSubmit={handlePasswordSubmit} style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '500',
                    color: '#374151',
                    marginBottom: '6px'
                  }}>
                    Current Password
                  </label>
                  <input
                    type="password"
                    value={passwordData.currentPassword}
                    onChange={(e) => handlePasswordChange('currentPassword', e.target.value)}
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      fontSize: '14px',
                      outline: 'none',
                      transition: 'border-color 0.2s ease'
                    }}
                    onFocus={e => e.target.style.borderColor = '#3b82f6'}
                    onBlur={e => e.target.style.borderColor = '#d1d5db'}
                  />
                </div>

                <div>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '500',
                    color: '#374151',
                    marginBottom: '6px'
                  }}>
                    New Password
                  </label>
                  <input
                    type="password"
                    value={passwordData.newPassword}
                    onChange={(e) => handlePasswordChange('newPassword', e.target.value)}
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      fontSize: '14px',
                      outline: 'none',
                      transition: 'border-color 0.2s ease'
                    }}
                    onFocus={e => e.target.style.borderColor = '#3b82f6'}
                    onBlur={e => e.target.style.borderColor = '#d1d5db'}
                  />
                </div>

                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{
                    display: 'block',
                    fontSize: '14px',
                    fontWeight: '500',
                    color: '#374151',
                    marginBottom: '6px'
                  }}>
                    Confirm New Password
                  </label>
                  <input
                    type="password"
                    value={passwordData.confirmPassword}
                    onChange={(e) => handlePasswordChange('confirmPassword', e.target.value)}
                    style={{
                      width: '100%',
                      padding: '12px',
                      border: '1px solid #d1d5db',
                      borderRadius: '8px',
                      fontSize: '14px',
                      outline: 'none',
                      transition: 'border-color 0.2s ease',
                      maxWidth: '300px'
                    }}
                    onFocus={e => e.target.style.borderColor = '#3b82f6'}
                    onBlur={e => e.target.style.borderColor = '#d1d5db'}
                  />
                </div>

                <div style={{ gridColumn: '1 / -1' }}>
                  <button
                    type="submit"
                    disabled={updating}
                    style={{
                      background: updating ? '#9ca3af' : '#ef4444',
                      color: 'white',
                      border: 'none',
                      borderRadius: '8px',
                      padding: '12px 24px',
                      fontSize: '14px',
                      fontWeight: '600',
                      cursor: updating ? 'not-allowed' : 'pointer',
                      transition: 'all 0.2s ease'
                    }}
                    onMouseOver={e => !updating && (e.target.style.background = '#dc2626')}
                    onMouseOut={e => !updating && (e.target.style.background = '#ef4444')}
                  >
                    {updating ? '⏳ Updating...' : '🔒 Update Password'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div style={{ 
      background: '#f8fafc', 
      minHeight: '100vh',
      fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif'
    }}>
      {/* Existing Navbar Component */}
      <Navbar />

      {/* Main Layout Container */}
      <div style={{ 
        display: 'flex',
        minHeight: 'calc(100vh - 80px)' // Account for navbar height
      }}>
      {/* Sidebar */}
      <div style={{
        width: '280px',
        background: 'white',
        borderRight: '1px solid #e5e7eb',
        height: 'calc(100vh - 80px)',
        position: 'fixed',
        left: 0,
        top: '80px',
        overflowY: 'auto'
      }}>
        {/* Logo/Header */}
        <div style={{
          padding: '24px',
          borderBottom: '1px solid #e5e7eb'
        }}>
          <h2 style={{
            fontSize: '1.5rem',
            fontWeight: '700',
            color: '#1f2937',
            margin: '0 0 4px 0'
          }}>
            ⚖️ Juridika
          </h2>
          <p style={{
            color: '#6b7280',
            fontSize: '14px',
            margin: 0
          }}>
            Lawyer Dashboard
          </p>
        </div>

        {/* User Info */}
        <div style={{
          padding: '20px 24px',
          borderBottom: '1px solid #e5e7eb'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: '40px',
              height: '40px',
              background: '#3b82f6',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontSize: '18px',
              fontWeight: '600'
            }}>
              {user?.fullName?.charAt(0) || 'L'}
            </div>
            <div>
              <p style={{
                color: '#1f2937',
                fontSize: '14px',
                fontWeight: '500',
                margin: '0 0 2px 0'
              }}>
                {user?.fullName || 'Lawyer'}
              </p>
              <p style={{
                color: '#6b7280',
                fontSize: '12px',
                margin: 0
              }}>
                {user?.email}
              </p>
            </div>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav style={{ padding: '16px 0' }}>
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              style={{
                width: '100%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 24px',
                border: 'none',
                background: activeTab === item.id ? '#eff6ff' : 'transparent',
                color: activeTab === item.id ? '#1d4ed8' : '#6b7280',
                fontSize: '14px',
                fontWeight: '500',
                cursor: 'pointer',
                textAlign: 'left',
                borderLeft: activeTab === item.id ? '3px solid #3b82f6' : '3px solid transparent',
                transition: 'all 0.2s ease'
              }}
              onMouseOver={e => {
                if (activeTab !== item.id) {
                  e.target.style.background = '#f9fafb';
                  e.target.style.color = '#374151';
                }
              }}
              onMouseOut={e => {
                if (activeTab !== item.id) {
                  e.target.style.background = 'transparent';
                  e.target.style.color = '#6b7280';
                }
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <span style={{ fontSize: '16px' }}>{item.icon}</span>
                <span>{item.label}</span>
              </div>
              {item.badge > 0 && (
                <span style={{
                  background: '#ef4444',
                  color: 'white',
                  borderRadius: '50%',
                  width: '20px',
                  height: '20px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '12px',
                  fontWeight: '600'
                }}>
                  {item.badge}
                </span>
              )}
            </button>
          ))}
        </nav>

        {/* Footer */}
        <div style={{
          position: 'absolute',
          bottom: '20px',
          left: '24px',
          right: '24px'
        }}>
          <button style={{
            width: '100%',
            background: '#f3f4f6',
            color: '#374151',
            border: '1px solid #d1d5db',
            borderRadius: '8px',
            padding: '8px 16px',
            fontSize: '14px',
            fontWeight: '500',
            cursor: 'pointer'
          }}>
            Sign Out
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div style={{
        marginLeft: '280px',
        flex: 1,
        padding: '32px',
        overflow: 'auto'
      }}>
        {renderMainContent()}
      </div>
      </div>

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default AvocatDashboard;
