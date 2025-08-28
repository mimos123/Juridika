
import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import Navbar from '../components/Navbar';
import PaymentModal from '../components/PaymentModal';
import { rendezVousAPI, authAPI } from '../services/api';

const ClientDashboard = () => {
  const { user, logout, updateUser } = useAuth();
  const [currentView, setCurrentView] = useState('appointments');
  const [loading, setLoading] = useState(true);
  const [appointments, setAppointments] = useState([]);
  const [statistics, setStatistics] = useState({
    totalAppointments: 0,
    pendingRequests: 0,
    paidAppointments: 0,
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

  // Payment modal states
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);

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
            paidAppointments: appointmentData.filter(a => a.statut === 'payé').length,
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

  // Payment handling functions
  const handlePayNow = (appointment) => {
    setSelectedAppointment(appointment);
    setPaymentModalOpen(true);
  };

  const handlePaymentConfirm = async (appointmentId) => {
    try {
      // Simulate API call - in real implementation, this would call the backend
      console.log('Payment confirmed for appointment:', appointmentId);
      
      // Update local state to 'payé' status
      setAppointments(prev => 
        prev.map(apt => 
          apt._id === appointmentId 
            ? { ...apt, statut: 'payé' }
            : apt
        )
      );
      
      // Update statistics
      setStatistics(prev => ({
        ...prev,
        pendingRequests: prev.pendingRequests - 1,
        paidAppointments: prev.paidAppointments + 1
      }));
      
    } catch (error) {
      console.error('Error updating payment status:', error);
      alert('Error processing payment. Please try again.');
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

        {appointment.statut === 'en_attente' && (
          <div className="appointment-actions">
            <button 
              className="pay-now-btn"
              onClick={() => handlePayNow(appointment)}
            >
              � Pay Now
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
    const paidAppointments = appointments.filter(a => a.statut === 'payé');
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
          <div className="stat-card paid">
            <div className="stat-icon">💳</div>
            <div className="stat-content">
              <h3>{statistics.paidAppointments}</h3>
              <p>Payment Completed</p>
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

        {/* Paid Appointments */}
        {paidAppointments.length > 0 && (
          <div className="appointments-section">
            <h3 className="section-title">
              <span className="section-icon">💳</span>
              Payment Completed ({paidAppointments.length})
            </h3>
            <div className="section-description">
              <p>Your payment has been processed. Waiting for lawyer confirmation.</p>
            </div>
            <div className="appointments-grid">
              {paidAppointments.map(renderAppointmentCard)}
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

      {/* Payment Modal */}
      <PaymentModal 
        isOpen={paymentModalOpen}
        onClose={() => setPaymentModalOpen(false)}
        onPaymentConfirm={handlePaymentConfirm}
        appointment={selectedAppointment}
      />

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
        :root { --navy:#1B263B; --charcoal:#2D2D2D; --gold:#CFAE70; --deep-green:#1D6A5E; --white:#FFFFFF; --light:#F4F4F4 }

        .dashboard-container { background:var(--light); min-height:100vh; font-family:'Inter','Merriweather',sans-serif; color:var(--charcoal); }
        .main-layout { display:flex; min-height:calc(100vh - 80px); }

        .sidebar { width:300px; background:var(--navy); color:var(--white); position:fixed; left:0; top:80px; height:calc(100vh - 80px); box-shadow:0 6px 30px rgba(27,38,59,0.06); }
        .sidebar-header { padding:28px 20px; border-bottom:1px solid rgba(255,255,255,0.06); text-align:center; }
        .sidebar-title { color:var(--gold); font-weight:800; font-size:1.25rem; margin:0; font-family:'Merriweather',serif; }
        .sidebar-subtitle { color:rgba(255,255,255,0.9); font-weight:600; }

        .user-profile { padding:20px; border-bottom:1px solid rgba(255,255,255,0.04); text-align:center; }
        .profile-avatar { width:80px; height:80px; border-radius:50%; background:linear-gradient(135deg,var(--gold),var(--deep-green)); display:flex; align-items:center; justify-content:center; color:var(--navy); font-weight:800; border:3px solid #fff; margin:0 auto 12px; }
        .profile-name { font-weight:800; color:var(--white); margin:0 0 6px; }
        .profile-specialty { color:var(--gold); font-weight:700; }

        .nav-menu { padding:16px 0; }
        .nav-item { width:100%; padding:12px 20px; color:rgba(255,255,255,0.9); background:transparent; border:none; text-align:left; cursor:pointer; font-weight:700; display:flex; gap:12px; align-items:center; border-left:4px solid transparent; }
        .nav-item:hover { background:rgba(255,255,255,0.02); color:var(--gold); }
        .nav-item.active { background:rgba(207,174,112,0.08); color:var(--gold); border-left-color:var(--gold); }

        .sidebar-footer { position:absolute; bottom:0; left:0; right:0; padding:18px; }
        .signout-btn { width:100%; background:var(--deep-green); color:var(--white); padding:12px; border-radius:8px; border:none; font-weight:800; margin:12px; }
        .signout-btn:hover { background:#155448; }

        .content-area { flex:1; margin-left:300px; padding:36px; min-height:calc(100vh - 80px); }

        .view-title { font-size:1.75rem; color:var(--navy); font-weight:800; margin:0 0 8px; }
        .view-subtitle { color:var(--charcoal); }

        .stats-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(220px,1fr)); gap:20px; margin-bottom:24px; }
        .stat-card { background:var(--white); padding:18px; border-radius:12px; border:1px solid var(--light); box-shadow:0 8px 24px rgba(27,38,59,0.04); }
        .stat-card.today { background:linear-gradient(135deg,var(--gold),var(--deep-green)); color:var(--white); border:none; }

        .appointment-card { background:var(--white); border-radius:12px; padding:18px; border:1px solid var(--light); box-shadow:0 8px 24px rgba(27,38,59,0.04); }
        .appointment-card.en_attente { border-left:6px solid var(--gold); }
        .appointment-card.confirmé { border-left:6px solid var(--deep-green); }
        .appointment-card.refusé { border-left:6px solid #ef4444; }

        .status-badge { padding:6px 12px; border-radius:20px; font-weight:800; color:var(--white); }
        .status-confirmed { background:var(--deep-green); }
        .status-pending { background:var(--gold); color:var(--navy); }

        .find-lawyers-btn { background:var(--gold); color:var(--navy); padding:12px 18px; border-radius:12px; border:none; font-weight:800; }
        .find-lawyers-btn:hover { background:#B8965C; }

        .pay-now-btn { background:var(--gold); color:var(--navy); padding:12px 18px; border-radius:12px; border:none; font-weight:800; cursor:pointer; transition:background 0.2s ease; }
        .pay-now-btn:hover { background:#B8965C; }

        .form-input, .form-textarea { padding:12px; border:1px solid var(--light); border-radius:8px; }
        .form-input:focus { outline:none; border-color:var(--navy); box-shadow:0 0 0 6px rgba(27,38,59,0.04); }

        @media (max-width:768px) { .sidebar { position:static; width:100%; height:auto; } .content-area { margin-left:0; padding:20px; } }
      `}</style>
    </div>
  );
};

export default ClientDashboard;
