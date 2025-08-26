
import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import Navbar from '../components/Navbar';
import { rendezVousAPI, authAPI } from '../services/api';

const ClientDashboard = () => {
  const { user, logout, updateUser } = useAuth();
  const [currentView, setCurrentView] = useState('appointments');
  const [loading, setLoading] = useState(true);
  const [appointments, setAppointments] = useState([]);
  const [statistics, setStatistics] = useState({
    totalAppointments: 0,
    pendingRequests: 0,
    confirmedAppointments: 0,
    upcomingAppointments: 0
  });

  // Profile editing states
  const [profileData, setProfileData] = useState({
    fullName: '',
    email: '',
    phone: '',
    address: ''
  });
  
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  const handleLogout = () => {
    logout();
  };

  // Load appointments and statistics
  useEffect(() => {
    if (user) {
      setLoading(true);
      const today = new Date();
      
      console.log('🔍 Loading appointments for client:', user);
      console.log('🔍 Client ID:', user.id || user._id);
      
      rendezVousAPI.getClientRendezVous(user.id || user._id)
        .then(response => {
          const appointmentData = response.data || response || [];
          console.log('✅ Received client appointments:', appointmentData);
          setAppointments(appointmentData);
          
          const upcomingCount = appointmentData.filter(a => {
            const appointmentDate = new Date(a.date);
            return appointmentDate >= today && a.statut === 'confirmé';
          }).length;
          
          setStatistics({
            totalAppointments: appointmentData.length,
            pendingRequests: appointmentData.filter(a => a.statut === 'en_attente').length,
            confirmedAppointments: appointmentData.filter(a => a.statut === 'confirmé').length,
            upcomingAppointments: upcomingCount
          });
        })
        .catch(err => {
          console.error('❌ Error loading client appointments:', err);
          console.error('❌ Error response:', err.response?.data);
        })
        .finally(() => setLoading(false));
    }
  }, [user]);

  // Initialize profile data when user loads
  useEffect(() => {
    if (user) {
      setProfileData({
        fullName: user.fullName || '',
        email: user.email || '',
        phone: user.phone || '',
        address: user.address || ''
      });
    }
  }, [user]);

  // Profile form handlers
  const handleProfileInputChange = (e) => {
    const { name, value } = e.target;
    setProfileData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePasswordInputChange = (e) => {
    const { name, value } = e.target;
    setPasswordData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setProfileLoading(true);

    try {
      console.log('🔍 Sending client profile update:', profileData);

      const response = await authAPI.updateProfile(profileData);

      if (response && response.data) {
        updateUser(response.data.user);
        setIsEditingProfile(false);
        alert('Profile updated successfully!');
      }
    } catch (error) {
      console.error('❌ Error updating profile:', error);
      const errorMessage = error.response?.data?.error || error.message || 'Error updating profile';
      alert('Error: ' + errorMessage);
    } finally {
      setProfileLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert('New password and confirmation do not match');
      return;
    }

    if (passwordData.newPassword.length < 6) {
      alert('New password must be at least 6 characters long');
      return;
    }

    setPasswordLoading(true);

    try {
      const response = await authAPI.changePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword
      });
      
      if (response.status === 200) {
        setPasswordData({
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        });
        setIsChangingPassword(false);
        alert('Password changed successfully!');
      }
    } catch (error) {
      console.error('Error changing password:', error);
      alert('Error changing password: ' + (error.response?.data?.message || error.message));
    } finally {
      setPasswordLoading(false);
    }
  };

  const renderAppointmentCard = (appointment) => {
    console.log('🔍 Rendering client appointment card for:', appointment);
    console.log('🔍 Avocat ID data:', appointment.avocatId);
    
    const getStatusColor = (status) => {
      switch (status) {
        case 'confirmé': return '#10b981';
        case 'en_attente': return '#f59e0b';
        case 'refusé': return '#ef4444';
        default: return '#6b7280';
      }
    };

    const getStatusText = (status) => {
      switch (status) {
        case 'confirmé': return 'Confirmed ✅';
        case 'en_attente': return 'Waiting for Response ⏳';
        case 'refusé': return 'Time Not Available ❌';
        default: return status;
      }
    };

    const getStatusDescription = (status) => {
      switch (status) {
        case 'confirmé': return 'Your consultation is confirmed! Please be on time.';
        case 'en_attente': return 'The lawyer will respond to your request soon.';
        case 'refusé': return 'This time slot was not available. You can book another time.';
        default: return '';
      }
    };

    const appointmentDate = new Date(appointment.date);
    const isUpcoming = appointmentDate >= new Date() && appointment.statut === 'confirmé';

    return (
      <div key={appointment._id} className={`appointment-card ${appointment.statut} ${isUpcoming ? 'upcoming' : ''}`}>
        <div className="appointment-header">
          <div className="appointment-lawyer-info">
            <h4 className="lawyer-name">
              <span className="lawyer-title">⚖️ </span>
              {appointment.avocatId?.fullName || 
               appointment.avocatId?.nom || 
               appointment.lawyerInfo?.nom || 
               appointment.lawyerNom || 
               'Legal Advisor'}
            </h4>
            <p className="lawyer-contact">
              📧 {appointment.avocatId?.email || 
               appointment.lawyerInfo?.email || 
               appointment.lawyerEmail || 
               'Contact via platform'}
            </p>
          </div>
          <span 
            className="status-badge"
            style={{ backgroundColor: getStatusColor(appointment.statut) }}
          >
            {getStatusText(appointment.statut)}
          </span>
        </div>
        
        <div className="status-description">
          <p>{getStatusDescription(appointment.statut)}</p>
        </div>

        <div className="appointment-details">
          <div className="appointment-detail">
            <span className="detail-icon">📅</span>
            <div className="detail-content">
              <span className="detail-label">Date:</span>
              <span className="detail-value">{appointmentDate.toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}</span>
            </div>
          </div>
          <div className="appointment-detail">
            <span className="detail-icon">🕐</span>
            <div className="detail-content">
              <span className="detail-label">Time:</span>
              <span className="detail-value">{appointment.heure}</span>
            </div>
          </div>
          <div className="appointment-detail">
            <span className="detail-icon">💬</span>
            <div className="detail-content">
              <span className="detail-label">Type:</span>
              <span className="detail-value">{appointment.type === 'visio' ? 'Video Call' : appointment.type || 'Consultation'}</span>
            </div>
          </div>
        </div>

        {appointment.message && (
          <div className="appointment-message">
            <p><strong>💬 Your Message:</strong> {appointment.message}</p>
          </div>
        )}

        {isUpcoming && (
          <div className="upcoming-notice">
            <p><strong>🔔 Reminder:</strong> Your consultation is coming up! Please prepare any relevant documents.</p>
          </div>
        )}

        {appointment.statut === 'refusé' && (
          <div className="appointment-actions">
            <button 
              className="rebook-btn"
              onClick={() => window.location.href = '/lawyers'}
            >
              📅 Book Different Time
            </button>
          </div>
        )}
      </div>
    );
  };

  const renderAppointmentsView = () => {
    if (loading) {
      return (
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Loading your appointments...</p>
        </div>
      );
    }

    const pendingAppointments = appointments.filter(a => a.statut === 'en_attente');
    const confirmedAppointments = appointments.filter(a => a.statut === 'confirmé');
    const rejectedAppointments = appointments.filter(a => a.statut === 'refusé');

    return (
      <div className="appointments-view">
        <div className="view-header">
          <h2 className="view-title">My Legal Consultations</h2>
          <p className="view-subtitle">Track your appointments and consultations with lawyers</p>
        </div>

        {/* Statistics Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">📊</div>
            <div className="stat-content">
              <h3>{statistics.totalAppointments}</h3>
              <p>Total Consultations</p>
            </div>
          </div>
          <div className="stat-card pending">
            <div className="stat-icon">⏳</div>
            <div className="stat-content">
              <h3>{statistics.pendingRequests}</h3>
              <p>Awaiting Response</p>
            </div>
          </div>
          <div className="stat-card confirmed">
            <div className="stat-icon">✅</div>
            <div className="stat-content">
              <h3>{statistics.confirmedAppointments}</h3>
              <p>Confirmed Meetings</p>
            </div>
          </div>
          <div className="stat-card today">
            <div className="stat-icon">🗓️</div>
            <div className="stat-content">
              <h3>{statistics.upcomingAppointments}</h3>
              <p>Upcoming Meetings</p>
            </div>
          </div>
        </div>

        {/* Book New Appointment Button */}
        <div className="quick-actions">
          <button 
            className="book-appointment-btn"
            onClick={() => window.location.href = '/lawyers'}
          >
            <span className="btn-icon">�</span>
            <span className="btn-text">Find & Book a Lawyer</span>
          </button>
          <div className="help-text">
            <p>💡 Need legal help? Browse our verified lawyers and book a consultation that fits your schedule.</p>
          </div>
        </div>

        {/* Pending Appointments */}
        {pendingAppointments.length > 0 && (
          <div className="appointments-section">
            <h3 className="section-title">
              <span className="section-icon">⏳</span>
              Waiting for Lawyer Response ({pendingAppointments.length})
            </h3>
            <div className="section-description">
              <p>These consultation requests are waiting for the lawyer to confirm. You'll receive an update soon!</p>
            </div>
            <div className="appointments-grid">
              {pendingAppointments.map(renderAppointmentCard)}
            </div>
          </div>
        )}

        {/* Confirmed Appointments */}
        {confirmedAppointments.length > 0 && (
          <div className="appointments-section">
            <h3 className="section-title">
              <span className="section-icon">✅</span>
              Confirmed Consultations ({confirmedAppointments.length})
            </h3>
            <div className="section-description">
              <p>These appointments are confirmed. Make sure to prepare any relevant documents beforehand.</p>
            </div>
            <div className="appointments-grid">
              {confirmedAppointments.map(renderAppointmentCard)}
            </div>
          </div>
        )}

        {/* Rejected Appointments */}
        {rejectedAppointments.length > 0 && (
          <div className="appointments-section">
            <h3 className="section-title">
              <span className="section-icon">❌</span>
              Unavailable Times ({rejectedAppointments.length})
            </h3>
            <div className="section-description">
              <p>These time slots weren't available. You can book a new consultation at a different time.</p>
            </div>
            <div className="appointments-grid">
              {rejectedAppointments.map(renderAppointmentCard)}
            </div>
          </div>
        )}

        {appointments.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon">⚖️</div>
            <h3>Welcome to Your Legal Hub!</h3>
            <p>You haven't scheduled any consultations yet. Our qualified lawyers are here to help with your legal needs.</p>
            <div className="empty-actions">
              <button 
                className="find-lawyers-btn primary"
                onClick={() => window.location.href = '/lawyers'}
              >
                Browse Lawyers
              </button>
              <div className="help-info">
                <p><strong>How it works:</strong></p>
                <ol>
                  <li>Browse our verified lawyers by specialty</li>
                  <li>Choose a convenient time slot</li>
                  <li>Get confirmation and meeting details</li>
                  <li>Meet with your lawyer online or in-person</li>
                </ol>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderProfileView = () => {
    return (
      <div className="profile-view">
        <div className="view-header">
          <h2 className="view-title">My Personal Information</h2>
          <p className="view-subtitle">Keep your contact details up to date for smooth communication with lawyers</p>
        </div>

        <div className="profile-sections">
          {/* Personal Information Section */}
          <div className="profile-section">
            <div className="section-header">
              <h3 className="section-title">
                <span className="section-icon">👤</span>
                Contact Information
              </h3>
              {!isEditingProfile && (
                <button 
                  className="edit-btn"
                  onClick={() => setIsEditingProfile(true)}
                >
                  ✏️ Update Info
                </button>
              )}
            </div>

            {isEditingProfile ? (
              <form onSubmit={handleUpdateProfile} className="profile-form">
                <div className="form-intro">
                  <p>📝 Please keep your information current so lawyers can contact you easily.</p>
                </div>
                <div className="form-grid">
                  <div className="form-group">
                    <label htmlFor="fullName">Full Name *</label>
                    <input
                      type="text"
                      id="fullName"
                      name="fullName"
                      value={profileData.fullName}
                      onChange={handleProfileInputChange}
                      className="form-input"
                      placeholder="Enter your full name"
                      required
                    />
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="email">Email Address *</label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={profileData.email}
                      onChange={handleProfileInputChange}
                      className="form-input"
                      placeholder="your.email@example.com"
                      required
                    />
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="phone">Phone Number</label>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={profileData.phone}
                      onChange={handleProfileInputChange}
                      className="form-input"
                      placeholder="(555) 123-4567"
                    />
                    <small className="field-help">📞 Lawyers may call you to confirm appointments</small>
                  </div>
                </div>
                
                <div className="form-group full-width">
                  <label htmlFor="address">Address</label>
                  <input
                    type="text"
                    id="address"
                    name="address"
                    value={profileData.address}
                    onChange={handleProfileInputChange}
                    className="form-input"
                    placeholder="123 Main St, City, State, ZIP"
                  />
                  <small className="field-help">🏠 Helpful for in-person consultations</small>
                </div>

                <div className="form-actions">
                  <button 
                    type="button" 
                    className="cancel-btn"
                    onClick={() => setIsEditingProfile(false)}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="save-btn"
                    disabled={profileLoading}
                  >
                    {profileLoading ? '💾 Saving...' : '💾 Save Changes'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="profile-display">
                <div className="profile-info-grid">
                  <div className="info-item">
                    <label>👤 Full Name</label>
                    <p>{user.fullName || 'Please add your name'}</p>
                  </div>
                  
                  <div className="info-item">
                    <label>📧 Email Address</label>
                    <p>{user.email || 'Please add your email'}</p>
                  </div>
                  
                  <div className="info-item">
                    <label>📞 Phone Number</label>
                    <p>{user.phone || 'Add phone for easier contact'}</p>
                  </div>
                  
                  <div className="info-item full-width">
                    <label>🏠 Address</label>
                    <p>{user.address || 'Add address for in-person meetings'}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Password Change Section */}
          <div className="profile-section">
            <div className="section-header">
              <h3 className="section-title">
                <span className="section-icon">🔒</span>
                Account Security
              </h3>
              {!isChangingPassword && (
                <button 
                  className="edit-btn"
                  onClick={() => setIsChangingPassword(true)}
                >
                  🔑 Change Password
                </button>
              )}
            </div>

            <div className="security-info">
              <p>🛡️ Keep your account secure by using a strong password. We recommend changing it regularly.</p>
            </div>

            {isChangingPassword && (
              <form onSubmit={handleChangePassword} className="password-form">
                <div className="form-group">
                  <label htmlFor="currentPassword">Current Password</label>
                  <input
                    type="password"
                    id="currentPassword"
                    name="currentPassword"
                    value={passwordData.currentPassword}
                    onChange={handlePasswordInputChange}
                    required
                    className="form-input"
                    placeholder="Enter your current password"
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="newPassword">New Password</label>
                  <input
                    type="password"
                    id="newPassword"
                    name="newPassword"
                    value={passwordData.newPassword}
                    onChange={handlePasswordInputChange}
                    required
                    minLength="6"
                    className="form-input"
                    placeholder="Enter your new password"
                  />
                  <small className="field-help">🔐 Must be at least 6 characters long</small>
                </div>
                
                <div className="form-group">
                  <label htmlFor="confirmPassword">Confirm New Password</label>
                  <input
                    type="password"
                    id="confirmPassword"
                    name="confirmPassword"
                    value={passwordData.confirmPassword}
                    onChange={handlePasswordInputChange}
                    required
                    minLength="6"
                    className="form-input"
                    placeholder="Re-enter your new password"
                  />
                </div>

                <div className="form-actions">
                  <button 
                    type="button" 
                    className="cancel-btn"
                    onClick={() => setIsChangingPassword(false)}
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    className="save-btn"
                    disabled={passwordLoading}
                  >
                    {passwordLoading ? '🔄 Updating...' : '🔒 Update Password'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderLawyersView = () => {
    return (
      <div className="lawyers-view">
        <div className="view-header">
          <h2 className="view-title">Find the Right Lawyer for You</h2>
          <p className="view-subtitle">Browse qualified lawyers by specialty and book a consultation that fits your needs</p>
        </div>
        <div className="redirect-card">
          <div className="redirect-icon">🔍</div>
          <h3>Ready to Get Legal Help?</h3>
          <p>Browse our network of verified lawyers, read their profiles, and book a consultation at your convenience.</p>
          <div className="features-list">
            <div className="feature-item">
              <span className="feature-icon">⚖️</span>
              <span>Verified & Licensed Lawyers</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">🗓️</span>
              <span>Flexible Scheduling</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">💬</span>
              <span>Video & In-Person Options</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon">🛡️</span>
              <span>Secure & Confidential</span>
            </div>
          </div>
          <button 
            className="redirect-btn"
            onClick={() => window.location.href = '/lawyers'}
          >
            🔍 Browse All Lawyers
          </button>
          <div className="help-section">
            <h4>Need Help Choosing?</h4>
            <p>Our lawyers specialize in different areas of law. You can filter by:</p>
            <ul>
              <li>🏠 Family Law</li>
              <li>🏢 Business Law</li>
              <li>🚗 Personal Injury</li>
              <li>🏛️ Criminal Defense</li>
              <li>📄 Contract Law</li>
              <li>And many more...</li>
            </ul>
          </div>
        </div>
      </div>
    );
  };

  const renderContent = () => {
    switch (currentView) {
      case 'appointments':
        return renderAppointmentsView();
      case 'lawyers':
        return renderLawyersView();
      case 'profile':
        return renderProfileView();
      default:
        return renderAppointmentsView();
    }
  };

  if (!user) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Chargement...</p>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      {/* Existing Navbar Component */}
      <Navbar />

      {/* Main Layout Container */}
      <div className="main-layout">
        {/* Sidebar */}
        <div className="sidebar">
          {/* Logo/Header */}
          <div className="sidebar-header">
            <h2 className="sidebar-title">
              Juridika
            </h2>
            <p className="sidebar-subtitle">
              Client Portal
            </p>
          </div>

          {/* User Profile Section */}
          <div className="user-profile">
            <div className="profile-avatar">
              {user.fullName?.charAt(0)?.toUpperCase() || 'C'}
            </div>
            <div className="profile-details">
              <h3 className="profile-name">{user.fullName || 'Client'}</h3>
              <p className="profile-specialty">Client Account</p>
              <div className="profile-status">
                <span className="status-indicator active"></span>
                <span className="status-text">Active</span>
              </div>
            </div>
          </div>

          {/* Navigation Menu */}
          <div className="nav-menu">
            <button
              className={`nav-item ${currentView === 'appointments' ? 'active' : ''}`}
              onClick={() => setCurrentView('appointments')}
            >
              <span className="nav-icon">�</span>
              <span className="nav-text">My Consultations</span>
            </button>
            
            <button
              className={`nav-item ${currentView === 'lawyers' ? 'active' : ''}`}
              onClick={() => setCurrentView('lawyers')}
            >
              <span className="nav-icon">🔍</span>
              <span className="nav-text">Find Lawyers</span>
            </button>
            
            <button
              className={`nav-item ${currentView === 'profile' ? 'active' : ''}`}
              onClick={() => setCurrentView('profile')}
            >
              <span className="nav-icon">👤</span>
              <span className="nav-text">My Information</span>
            </button>
          </div>

          {/* Sign Out Section */}
          <div className="sidebar-footer">
            <button className="signout-btn" onClick={handleLogout}>
              <span className="signout-icon">🚪</span>
              <span className="signout-text">Sign Out</span>
            </button>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="content-area">
          {renderContent()}
        </div>
      </div>

      <style jsx>{`
        .dashboard-container {
          background: #f8fafc;
          min-height: 100vh;
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
        }

        .main-layout {
          display: flex;
          min-height: calc(100vh - 80px);
        }

        .sidebar {
          width: 280px;
          background: white;
          border-right: 1px solid #e5e7eb;
          height: calc(100vh - 80px);
          position: fixed;
          left: 0;
          top: 80px;
          overflow-y: auto;
          padding: 0;
        }

        .sidebar-header {
          padding: 24px;
          border-bottom: 1px solid #e5e7eb;
          text-align: center;
        }

        .sidebar-title {
          font-size: 1.5rem;
          font-weight: 700;
          color: #1f2937;
          margin: 0 0 4px 0;
        }

        .sidebar-subtitle {
          color: #6b7280;
          font-size: 14px;
          margin: 0;
        }

        .user-profile {
          padding: 24px;
          border-bottom: 1px solid #e5e7eb;
          text-align: center;
        }

        .profile-avatar {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          background: #3b82f6;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 32px;
          font-weight: bold;
          color: white;
          margin: 0 auto 16px;
        }

        .profile-details {
          text-align: center;
        }

        .profile-name {
          font-size: 18px;
          font-weight: 600;
          color: #1f2937;
          margin: 0 0 4px 0;
        }

        .profile-specialty {
          font-size: 14px;
          color: #6b7280;
          margin: 0 0 12px 0;
        }

        .profile-status {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
        }

        .status-indicator {
          width: 8px;
          height: 8px;
          border-radius: 50%;
        }

        .status-indicator.active {
          background: #10b981;
        }

        .status-text {
          font-size: 12px;
          color: #10b981;
          font-weight: 500;
        }

        .nav-menu {
          padding: 20px 0;
        }

        .nav-item {
          width: 100%;
          padding: 16px 24px;
          background: transparent;
          border: none;
          color: #6b7280;
          text-align: left;
          cursor: pointer;
          font-size: 14px;
          font-weight: 500;
          display: flex;
          align-items: center;
          gap: 16px;
          transition: all 0.2s ease;
          border-left: 3px solid transparent;
        }

        .nav-item:hover {
          background: #f8fafc;
          color: #374151;
        }

        .nav-item.active {
          background: #f0f9ff;
          color: #0ea5e9;
          border-left-color: #0ea5e9;
        }

        .nav-text {
          flex: 1;
          font-weight: 500;
        }

        .sidebar-footer {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          padding: 20px;
          border-top: 1px solid #e5e7eb;
          background: white;
        }

        .signout-btn {
          width: 100%;
          padding: 12px 16px;
          background: transparent;
          border: none;
          color: #6b7280;
          text-align: left;
          cursor: pointer;
          font-size: 14px;
          font-weight: 500;
          display: flex;
          align-items: center;
          gap: 12px;
          border-radius: 8px;
          transition: all 0.2s ease;
        }

        .signout-btn:hover {
          background: #f3f4f6;
          color: #374151;
        }

        .signout-text {
          font-weight: 500;
        }

        .content-area {
          flex: 1;
          margin-left: 280px;
          padding: 32px;
          overflow-y: auto;
          min-height: calc(100vh - 80px);
        }

        .loading-container {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 400px;
          color: #6b7280;
        }

        .loading-spinner {
          width: 40px;
          height: 40px;
          border: 3px solid #e5e7eb;
          border-top: 3px solid #3b82f6;
          border-radius: 50%;
          animation: spin 1s linear infinite;
          margin-bottom: 16px;
        }

        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }

        .view-header {
          margin-bottom: 32px;
        }

        .view-title {
          font-size: 2rem;
          font-weight: 700;
          color: #1f2937;
          margin: 0 0 8px 0;
        }

        .view-subtitle {
          color: #6b7280;
          font-size: 1.1rem;
          margin: 0;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
          gap: 24px;
          margin-bottom: 32px;
        }

        .stat-card {
          background: white;
          border-radius: 12px;
          padding: 24px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          border: 1px solid #e5e7eb;
          display: flex;
          align-items: center;
          gap: 16px;
          transition: transform 0.2s ease;
        }

        .stat-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }

        .stat-card.today {
          background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
          color: white;
          border: none;
        }

        .stat-icon {
          font-size: 1.5rem;
          opacity: 0.8;
        }

        .stat-content h3 {
          font-size: 2rem;
          font-weight: 700;
          margin: 0 0 4px 0;
        }

        .stat-content p {
          margin: 0;
          font-size: 14px;
          opacity: 0.8;
        }

        .stat-card.pending {
          background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
          color: white;
          border: none;
        }

        .stat-card.confirmed {
          background: linear-gradient(135deg, #10b981 0%, #059669 100%);
          color: white;
          border: none;
        }

        .quick-actions {
          margin-bottom: 32px;
        }

        .help-text {
          margin-top: 16px;
          padding: 16px;
          background: #f0f9ff;
          border-radius: 8px;
          border-left: 4px solid #3b82f6;
        }

        .help-text p {
          margin: 0;
          color: #1e40af;
          font-size: 14px;
        }

        .section-description {
          margin-bottom: 20px;
          padding: 12px 16px;
          background: #f8fafc;
          border-radius: 8px;
          border-left: 3px solid #e2e8f0;
        }

        .section-description p {
          margin: 0;
          color: #64748b;
          font-size: 14px;
          line-height: 1.5;
        }

        .appointment-card.confirmé {
          border-left: 4px solid #10b981;
        }

        .appointment-card.en_attente {
          border-left: 4px solid #f59e0b;
        }

        .appointment-card.refusé {
          border-left: 4px solid #ef4444;
        }

        .appointment-card.upcoming {
          background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);
          border: 2px solid #3b82f6;
          box-shadow: 0 4px 20px rgba(59, 130, 246, 0.2);
        }

        .status-description {
          margin-bottom: 16px;
          padding: 8px 12px;
          background: #f8fafc;
          border-radius: 6px;
          font-size: 13px;
          color: #64748b;
        }

        .detail-content {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .detail-label {
          font-size: 12px;
          color: #9ca3af;
          font-weight: 500;
        }

        .detail-value {
          font-size: 14px;
          color: #374151;
          font-weight: 600;
        }

        .lawyer-title {
          color: #6366f1;
        }

        .lawyer-contact {
          display: flex;
          align-items: center;
          gap: 4px;
          font-size: 13px;
        }

        .upcoming-notice {
          background: #fef3c7;
          border: 1px solid #f59e0b;
          border-radius: 8px;
          padding: 12px;
          margin-top: 16px;
        }

        .upcoming-notice p {
          margin: 0;
          color: #92400e;
          font-size: 14px;
        }

        .rebook-btn {
          background: #3b82f6;
          color: white;
          border: none;
          border-radius: 6px;
          padding: 8px 16px;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          transition: background 0.2s ease;
          margin-top: 12px;
        }

        .rebook-btn:hover {
          background: #2563eb;
        }

        .empty-actions {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 24px;
          margin-top: 32px;
        }

        .find-lawyers-btn.primary {
          background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
          color: white;
          border: none;
          border-radius: 12px;
          padding: 16px 32px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s ease;
          box-shadow: 0 4px 15px rgba(59, 130, 246, 0.3);
        }

        .find-lawyers-btn.primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(59, 130, 246, 0.4);
        }

        .help-info {
          background: white;
          border: 1px solid #e5e7eb;
          border-radius: 12px;
          padding: 24px;
          max-width: 500px;
          text-align: left;
        }

        .help-info p {
          margin: 0 0 12px 0;
          color: #374151;
          font-weight: 600;
        }

        .help-info ol {
          margin: 0;
          padding-left: 20px;
          color: #6b7280;
        }

        .help-info li {
          margin-bottom: 8px;
          line-height: 1.4;
        }

        .form-intro {
          background: #f0f9ff;
          border: 1px solid #bfdbfe;
          border-radius: 8px;
          padding: 16px;
          margin-bottom: 24px;
        }

        .form-intro p {
          margin: 0;
          color: #1e40af;
          font-size: 14px;
        }

        .field-help {
          display: block;
          margin-top: 4px;
          color: #6b7280;
          font-size: 12px;
          line-height: 1.4;
        }

        .security-info {
          background: #f0fdf4;
          border: 1px solid #bbf7d0;
          border-radius: 8px;
          padding: 16px;
          margin-bottom: 24px;
        }

        .security-info p {
          margin: 0;
          color: #15803d;
          font-size: 14px;
        }

        .features-list {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 16px;
          margin: 24px 0;
        }

        .feature-item {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 12px;
          background: #f8fafc;
          border-radius: 8px;
          border: 1px solid #e2e8f0;
        }

        .feature-icon {
          font-size: 1.2rem;
        }

        .help-section {
          background: #f8fafc;
          border-radius: 12px;
          padding: 24px;
          margin-top: 24px;
          text-align: left;
        }

        .help-section h4 {
          margin: 0 0 12px 0;
          color: #374151;
          font-size: 1.1rem;
        }

        .help-section p {
          margin: 0 0 16px 0;
          color: #6b7280;
        }

        .help-section ul {
          margin: 0;
          padding-left: 20px;
          color: #6b7280;
        }

        .help-section li {
          margin-bottom: 6px;
        }

        .book-appointment-btn {
          background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
          color: white;
          border: none;
          border-radius: 12px;
          padding: 16px 24px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 12px;
          transition: all 0.2s ease;
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
        }

        .book-appointment-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 25px rgba(59, 130, 246, 0.4);
        }

        .btn-icon {
          font-size: 1.25rem;
        }

        .appointments-section {
          margin-bottom: 40px;
        }

        .section-title {
          font-size: 1.25rem;
          font-weight: 600;
          color: #1f2937;
          margin: 0 0 20px 0;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .appointments-grid {
          display: grid;
          gap: 20px;
        }

        .appointment-card {
          background: white;
          border-radius: 12px;
          padding: 24px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          border: 1px solid #e5e7eb;
          transition: transform 0.2s ease;
        }

        .appointment-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        }

        .appointment-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 16px;
        }

        .appointment-lawyer-info h4,
        .lawyer-name {
          font-size: 1.125rem;
          font-weight: 600;
          color: #1f2937;
          margin: 0 0 4px 0;
        }

        .lawyer-email {
          color: #6b7280;
          font-size: 14px;
          margin: 0;
        }

        .status-badge {
          padding: 4px 12px;
          border-radius: 20px;
          font-size: 12px;
          font-weight: 600;
          color: white;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .appointment-details {
          display: flex;
          gap: 24px;
          margin-bottom: 16px;
          flex-wrap: wrap;
        }

        .appointment-detail {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #6b7280;
          font-size: 14px;
        }

        .detail-icon {
          font-weight: 600;
          color: #6b7280;
          min-width: 50px;
        }

        .appointment-message {
          background: #f9fafb;
          padding: 12px;
          border-radius: 8px;
          margin-bottom: 16px;
        }

        .appointment-message p {
          margin: 0;
          color: #374151;
          font-size: 14px;
        }

        .empty-state {
          text-align: center;
          padding: 80px 20px;
          color: #6b7280;
          background: white;
          border-radius: 12px;
          margin-top: 24px;
        }

        .empty-icon {
          font-size: 4rem;
          margin-bottom: 16px;
          opacity: 0.5;
        }

        .empty-state h3 {
          font-size: 1.5rem;
          font-weight: 600;
          margin: 0 0 8px 0;
          color: #374151;
        }

        .empty-state p {
          margin: 0 0 24px 0;
          font-size: 1rem;
        }

        .find-lawyers-btn {
          background: #3b82f6;
          color: white;
          border: none;
          border-radius: 8px;
          padding: 12px 24px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.2s ease;
        }

        .find-lawyers-btn:hover {
          background: #2563eb;
        }

        .profile-sections {
          display: flex;
          flex-direction: column;
          gap: 32px;
        }

        .profile-section {
          background: white;
          border-radius: 12px;
          padding: 32px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          border: 1px solid #e5e7eb;
        }

        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 24px;
          padding-bottom: 16px;
          border-bottom: 1px solid #e5e7eb;
        }

        .section-header .section-title {
          display: flex;
          align-items: center;
          gap: 12px;
          font-size: 1.25rem;
          font-weight: 600;
          color: #1f2937;
          margin: 0;
        }

        .section-icon {
          font-size: 1.25rem;
        }

        .edit-btn {
          background: #3b82f6;
          color: white;
          border: none;
          padding: 8px 16px;
          border-radius: 6px;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          transition: background 0.2s ease;
        }

        .edit-btn:hover {
          background: #2563eb;
        }

        .profile-form,
        .password-form {
          max-width: 100%;
        }

        .form-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 20px;
          margin-bottom: 20px;
        }

        .form-group {
          display: flex;
          flex-direction: column;
        }

        .form-group.full-width {
          grid-column: 1 / -1;
        }

        .form-group label {
          font-weight: 500;
          color: #374151;
          margin-bottom: 6px;
          font-size: 14px;
        }

        .form-input,
        .form-textarea {
          padding: 12px;
          border: 1px solid #d1d5db;
          border-radius: 8px;
          font-size: 14px;
          transition: border-color 0.2s ease;
        }

        .form-input:focus,
        .form-textarea:focus {
          outline: none;
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
        }

        .form-actions {
          display: flex;
          gap: 12px;
          justify-content: flex-end;
          margin-top: 24px;
        }

        .cancel-btn,
        .save-btn {
          padding: 10px 20px;
          border: none;
          border-radius: 6px;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .cancel-btn {
          background: #f3f4f6;
          color: #374151;
        }

        .cancel-btn:hover {
          background: #e5e7eb;
        }

        .save-btn {
          background: #10b981;
          color: white;
        }

        .save-btn:hover {
          background: #059669;
        }

        .save-btn:disabled {
          background: #9ca3af;
          cursor: not-allowed;
        }

        .profile-display {
          margin-top: 20px;
        }

        .profile-info-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 20px;
        }

        .info-item {
          display: flex;
          flex-direction: column;
        }

        .info-item.full-width {
          grid-column: 1 / -1;
        }

        .info-item label {
          font-weight: 500;
          color: #6b7280;
          font-size: 12px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-bottom: 6px;
        }

        .info-item p {
          color: #1f2937;
          font-size: 14px;
          margin: 0;
          padding: 8px 0;
        }

        .redirect-card {
          text-align: center;
          padding: 80px 20px;
          background: white;
          border-radius: 12px;
          margin-top: 24px;
        }

        .redirect-icon {
          font-size: 4rem;
          margin-bottom: 16px;
          opacity: 0.8;
        }

        .redirect-card h3 {
          font-size: 1.5rem;
          font-weight: 600;
          margin: 0 0 8px 0;
          color: #374151;
        }

        .redirect-card p {
          margin: 0 0 24px 0;
          color: #6b7280;
        }

        .redirect-btn {
          background: #3b82f6;
          color: white;
          border: none;
          border-radius: 8px;
          padding: 12px 24px;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: background 0.2s ease;
        }

        .redirect-btn:hover {
          background: #2563eb;
        }

        @media (max-width: 768px) {
          .sidebar {
            width: 100%;
            height: auto;
            position: static;
          }
          
          .content-area {
            margin-left: 0;
          }
          
          .main-layout {
            flex-direction: column;
          }
          
          .form-grid {
            grid-template-columns: 1fr;
          }
          
          .stats-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default ClientDashboard;
