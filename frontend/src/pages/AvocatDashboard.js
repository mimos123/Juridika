import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import Navbar from '../components/Navbar';
import CasesManager from '../components/CasesManager';
import BookingModal from '../components/BookingModal';
import { rendezVousAPI, authAPI } from '../services/api';

// Helper: parse common created timestamp fields and sort newest first
function getCreatedTime(obj) {
  if (!obj) return 0;
  const possible = obj.createdAt || obj.createDate || obj.created || obj.dateCreated || obj.created_at || obj.createdOn || obj.createdAt;
  const t = possible ? new Date(possible).getTime() : 0;
  return Number.isFinite(t) ? t : 0;
}

function sortAppointmentsByCreated(arr) {
  try {
    return [...(arr || [])].sort((a, b) => getCreatedTime(b) - getCreatedTime(a));
  } catch (e) {
    return arr || [];
  }
}

const AvocatDashboard = () => {
  const { user, logout, updateUser } = useAuth();
  const [currentView] = useState('appointments');
  const [loading, setLoading] = useState(true);
  const [appointments, setAppointments] = useState([]);
  const [statistics, setStatistics] = useState({
    totalAppointments: 0,
    pendingRequests: 0,
    paidAppointments: 0,
    confirmedAppointments: 0,
    todayAppointments: 0
  });
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [appointmentToReschedule, setAppointmentToReschedule] = useState(null);

  // Helper: parse common created timestamp fields and sort newest first
  // ...existing code...

  // cases moved to CasesManager component

  // Profile editing states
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

  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  const isVerified = user?.verified || user?.isVerified || false;

  // logout handled by navbar or other components when needed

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
        // Map frontend field names to backend field names
        const mappedData = {
            email: profileData.email,
            fullName: profileData.fullName,
            phone: profileData.phone,
            city: profileData.ville, // Translated to English
            officeAddress: profileData.address, // Translated to English
            specialties: profileData.specialization, // Translated to English
            diploma: profileData.diplome, // Translated to English
            bio: profileData.bio,
            yearsOfExperience: profileData.experience ? parseInt(profileData.experience) : null, // Translated to English
            languages: profileData.languages || [],
            avatarUrl: profileData.avatarUrl,
            availability: profileData.disponibilite // Translated to English
        };

  console.log('Sending profile update with mapped data:', mappedData);

        const response = await authAPI.updateProfile(mappedData);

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

    // Load appointments and statistics
    useEffect(() => {
      if (user && isVerified) {
        setLoading(true);
        const today = new Date().toDateString();
        rendezVousAPI.getLawyerRendezVous(user.id || user._id)
          .then(response => {
              const appointmentData = response.data || response || [];
              const sorted = sortAppointmentsByCreated(appointmentData);
              setAppointments(sorted);
              const todayCount = sorted.filter(a => 
                new Date(a.date).toDateString() === today && a.statut === 'confirmé'
              ).length;
            setStatistics({
              totalAppointments: appointmentData.length,
              pendingRequests: appointmentData.filter(a => a.statut === 'en_attente').length,
              paidAppointments: appointmentData.filter(a => a.statut === 'payé').length,
              confirmedAppointments: appointmentData.filter(a => a.statut === 'confirmé').length,
              todayAppointments: todayCount
            });
          })
          .catch(err => console.error('Error loading appointments:', err))
          .finally(() => setLoading(false));
      }
    }, [user, isVerified]);

  const handleApproveAppointment = async (appointmentId) => {
    try {
      await rendezVousAPI.approveRendezVous(appointmentId);
  setAppointments(prev => sortAppointmentsByCreated(prev.map(apt => apt._id === appointmentId ? { ...apt, statut: 'confirmé' } : apt)));
      // Update statistics based on current appointment status
      const currentAppointment = appointments.find(apt => apt._id === appointmentId);
      setStatistics(prev => {
        const newStats = { ...prev, confirmedAppointments: prev.confirmedAppointments + 1 };
        if (currentAppointment?.statut === 'en_attente') {
          newStats.pendingRequests = prev.pendingRequests - 1;
        } else if (currentAppointment?.statut === 'payé') {
          newStats.paidAppointments = prev.paidAppointments - 1;
        }
        return newStats;
      });
    } catch (error) {
      console.error('Error approving appointment:', error);
      alert('Error approving appointment');
    }
  };

  const computeStatisticsFrom = (arr) => {
    const appointmentData = arr || [];
    const today = new Date().toDateString();
    const todayCount = appointmentData.filter(a => new Date(a.date).toDateString() === today && a.statut === 'confirmé').length;
    return {
      totalAppointments: appointmentData.length,
      pendingRequests: appointmentData.filter(a => a.statut === 'en_attente').length,
      paidAppointments: appointmentData.filter(a => a.statut === 'payé').length,
      confirmedAppointments: appointmentData.filter(a => a.statut === 'confirmé').length,
      todayAppointments: todayCount
    };
  };

  const handleCancelAppointment = async (appointmentId) => {
    if (!window.confirm('Are you sure you want to cancel this appointment?')) return;

    // Optimistic UI update
    let previous = null;
    setAppointments(prev => {
      previous = prev;
      const next = prev.map(a => a._id === appointmentId ? { ...a, statut: 'annulé' } : a);
      const sorted = sortAppointmentsByCreated(next);
      setStatistics(computeStatisticsFrom(sorted));
      return sorted;
    });

    try {
      await rendezVousAPI.updateRendezVous(appointmentId, { statut: 'annulé' });
    } catch (err) {
      console.error('Error cancelling appointment', err);
      alert('Could not cancel appointment on server. Reverting change.');
      if (previous) {
        setAppointments(sortAppointmentsByCreated(previous));
        setStatistics(computeStatisticsFrom(previous));
      }
    }
  };

  const handleRescheduleAppointment = (appointmentId) => {
    const apt = appointments.find(a => a._id === appointmentId);
    if (!apt) return alert('Appointment not found');
    setAppointmentToReschedule(apt);
    setBookingModalOpen(true);
  };

  const handleRejectAppointment = async (appointmentId) => {
    try {
      await rendezVousAPI.rejectRendezVous(appointmentId);
  setAppointments(prev => sortAppointmentsByCreated(prev.map(apt => apt._id === appointmentId ? { ...apt, statut: 'refusé' } : apt)));
      // Update statistics based on current appointment status
      const currentAppointment = appointments.find(apt => apt._id === appointmentId);
      setStatistics(prev => {
        const newStats = { ...prev };
        if (currentAppointment?.statut === 'en_attente') {
          newStats.pendingRequests = prev.pendingRequests - 1;
        } else if (currentAppointment?.statut === 'payé') {
          newStats.paidAppointments = prev.paidAppointments - 1;
        }
        return newStats;
      });
    } catch (error) {
      console.error('Error rejecting appointment:', error);
      alert('Error rejecting appointment');
    }
  };

  const renderAppointmentCard = (appointment) => {
  console.log('Rendering appointment card for:', appointment);
  console.log('Client ID data:', appointment.clientId);
  console.log('Client Info data:', appointment.clientInfo);
    
    const getStatusColor = (status) => {
      switch (status) {
        case 'confirmé': return '#10b981';
        case 'en_attente': return '#f59e0b';
        case 'payé': return '#CFAE70';
        case 'refusé': return '#ef4444';
        default: return '#6b7280';
      }
    };

    const getStatusText = (status) => {
      switch (status) {
        case 'confirmé': return 'Confirmé';
        case 'en_attente': return 'En attente';
        case 'payé': return 'Paiement reçu';
        case 'refusé': return 'Refusé';
        default: return status;
      }
    };

    return (
      <div key={appointment._id} className="appointment-card">
        <div className="appointment-header">
          <div className="appointment-client-info">
            <h4 className="client-name">
              {appointment.clientId?.fullName || 
               appointment.clientId?.nom || 
               appointment.clientInfo?.nom || 
               appointment.clientNom || 
               'Client'}
            </h4>
            <p className="client-email">
              {appointment.clientId?.email || 
               appointment.clientInfo?.email || 
               appointment.clientEmail || 
               'N/A'}
            </p>
          </div>
          <span 
            className={`status-badge ${appointment.statut === 'confirmé' ? 'status-confirmed' : 
                              appointment.statut === 'en_attente' ? 'status-pending' :
                              appointment.statut === 'payé' ? 'status-paid' : 'status-refused'}`}
            style={{ backgroundColor: getStatusColor(appointment.statut) }}
          >
            {getStatusText(appointment.statut)}
          </span>
        </div>
        
        <div className="appointment-details">
          <div className="appointment-detail">
            <span className="detail-icon">Date:</span>
            <span>{new Date(appointment.date).toLocaleDateString('fr-FR')}</span>
          </div>
          <div className="appointment-detail">
            <span className="detail-icon">Time:</span>
            <span>{appointment.heure}</span>
          </div>
          <div className="appointment-detail">
            <span className="detail-icon">Phone:</span>
            <span>{appointment.clientId?.phone || 
                   appointment.clientInfo?.phone || 
                   appointment.clientPhone || 
                   'N/A'}</span>
          </div>
        </div>

        {appointment.message && (
          <div className="appointment-message">
            <p><strong>Message:</strong> {appointment.message}</p>
          </div>
        )}

        {appointment.statut === 'en_attente' && (
          <div className="appointment-actions">
            <button 
              className="approve-btn"
              onClick={() => handleApproveAppointment(appointment._id)}
            >
              Approuver
            </button>
            <button 
              className="reject-btn"
              onClick={() => handleRejectAppointment(appointment._id)}
            >
              Refuser
            </button>
          </div>
        )}

        {appointment.statut === 'payé' && (
          <div className="appointment-actions">
            <button 
              className="confirm-paid-btn"
              onClick={() => handleApproveAppointment(appointment._id)}
            >
              ✅ Confirm Appointment
            </button>
            <button 
              className="reject-btn"
              onClick={() => handleRejectAppointment(appointment._id)}
            >
              Refuser
            </button>
          </div>
        )}

        {(appointment.statut === 'confirmé' || appointment.statut === 'en_attente' || appointment.statut === 'payé') && (
          <div className="appointment-actions">
            <button className="cancel-btn" onClick={() => handleCancelAppointment(appointment._id)}>Cancel</button>
            <button className="save-btn" onClick={() => handleRescheduleAppointment(appointment._id)}>Reschedule</button>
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
          <p>Loading data...</p>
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
          <h2 className="view-title">Appointment Management</h2>
          <p className="view-subtitle">Review and manage client consultation requests.</p>
        </div>

        {/* Statistics Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">Total</div>
            <div className="stat-content">
              <h3>{statistics.totalAppointments}</h3>
              <p>Total Appointments</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">Pending</div>
            <div className="stat-content">
              <h3>{statistics.pendingRequests}</h3>
              <p>Pending</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">Paid</div>
            <div className="stat-content">
              <h3>{statistics.paidAppointments}</h3>
              <p>Paid</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">Confirmed</div>
            <div className="stat-content">
              <h3>{statistics.confirmedAppointments}</h3>
              <p>Confirmed</p>
            </div>
          </div>
          <div className="stat-card today">
            <div className="stat-icon">Today</div>
            <div className="stat-content">
              <h3>{statistics.todayAppointments}</h3>
              <p>Today</p>
            </div>
          </div>
        </div>

        {/* Pending Appointments */}
        {pendingAppointments.length > 0 && (
          <div className="appointments-section">
            <h3 className="section-title">
              Pending Requests ({pendingAppointments.length})
            </h3>
            <div className="appointments-grid">
              {pendingAppointments.map(renderAppointmentCard)}
            </div>
          </div>
        )}

        {/* Paid Appointments */}
        {paidAppointments.length > 0 && (
          <div className="appointments-section">
            <h3 className="section-title">
              Paid Appointments ({paidAppointments.length})
            </h3>
            <div className="appointments-grid">
              {paidAppointments.map(renderAppointmentCard)}
            </div>
          </div>
        )}

        {/* Confirmed Appointments */}
        {confirmedAppointments.length > 0 && (
          <div className="appointments-section">
            <h3 className="section-title">
              Confirmed Appointments ({confirmedAppointments.length})
            </h3>
            <div className="appointments-grid">
              {confirmedAppointments.map(renderAppointmentCard)}
            </div>
          </div>
        )}

        {/* Rejected Appointments */}
        {rejectedAppointments.length > 0 && (
          <div className="appointments-section">
            <h3 className="section-title">
              Rejected Appointments ({rejectedAppointments.length})
            </h3>
            <div className="appointments-grid">
              {rejectedAppointments.map(renderAppointmentCard)}
            </div>
          </div>
        )}

        {appointments.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon"></div>
            <h3>No Appointments</h3>
            <p>You have no scheduled appointments yet.</p>
          </div>
        )}
      </div>
    );
  };

  const renderProfileView = () => {
    return (
      <div className="profile-view">
        <div className="view-header">
          <h2 className="view-title">My Profile</h2>
          <p className="view-subtitle">Manage your personal and professional information</p>
        </div>

        <div className="profile-sections">
          {/* Personal Information Section */}
          <div className="profile-section">
            <div className="section-header">
              <h3 className="section-title">
                <span className="section-icon"></span>
                Personal Information
              </h3>
              {!isEditingProfile && (
                <button 
                  className="edit-btn"
                  onClick={() => setIsEditingProfile(true)}
                >
                  Edit
                </button>
              )}
            </div>

            {isEditingProfile ? (
              <form onSubmit={handleUpdateProfile} className="profile-form">
                <div className="form-grid">
                  <div className="form-group">
                    <label htmlFor="fullName">Full Name</label>
                    <input
                      type="text"
                      id="fullName"
                      name="fullName"
                      value={profileData.fullName}
                      onChange={handleProfileInputChange}
                      className="form-input"
                    />
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="email">Email</label>
                    <input
                      type="email"
                      id="email"
                      name="email"
                      value={profileData.email}
                      onChange={handleProfileInputChange}
                      className="form-input"
                    />
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="phone">Phone</label>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={profileData.phone}
                      onChange={handleProfileInputChange}
                      className="form-input"
                    />
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="specialization">Specialization</label>
                    <input
                      type="text"
                      id="specialization"
                      name="specialization"
                      value={profileData.specialization}
                      onChange={handleProfileInputChange}
                      className="form-input"
                    />
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="experience">Years of Experience</label>
                    <input
                      type="number"
                      id="experience"
                      name="experience"
                      value={profileData.experience}
                      onChange={handleProfileInputChange}
                      className="form-input"
                    />
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="barNumber">Bar Number</label>
                    <input
                      type="text"
                      id="barNumber"
                      name="barNumber"
                      value={profileData.barNumber}
                      onChange={handleProfileInputChange}
                      className="form-input"
                    />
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
                  />
                </div>
                
                <div className="form-group full-width">
                  <label htmlFor="bio">Biography</label>
                  <textarea
                    id="bio"
                    name="bio"
                    value={profileData.bio}
                    onChange={handleProfileInputChange}
                    rows="4"
                    className="form-textarea"
                    placeholder="Describe your background and skills..."
                  />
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
                    {profileLoading ? 'Saving...' : 'Save'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="profile-display">
                <div className="profile-info-grid">
                  <div className="info-item">
                    <label>Full Name</label>
                    <p>{user.fullName || user.nom || 'Not provided'}</p>
                  </div>
                  
                  <div className="info-item">
                    <label>Email</label>
                    <p>{user.email || 'Not provided'}</p>
                  </div>
                  
                  <div className="info-item">
                    <label>Phone</label>
                    <p>{user.phone || 'Not provided'}</p>
                  </div>
                  
                  <div className="info-item">
                    <label>Specialization</label>
                    <p>{user.specialites || 'Not provided'}</p>
                  </div>
                  
                  <div className="info-item">
                    <label>Experience</label>
                    <p>{user.anneExperience ? `${user.anneExperience} years` : 'Not provided'}</p>
                  </div>
                  
                  <div className="info-item">
                    <label>Bar Number</label>
                    <p>{user.barNumber || 'Not provided'}</p>
                  </div>
                  
                  <div className="info-item full-width">
                    <label>Address</label>
                    <p>{user.ville || 'Not provided'}</p>
                  </div>
                  
                  <div className="info-item full-width">
                    <label>Biography</label>
                    <p>{user.bio || 'No biography provided'}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Password Change Section */}
          <div className="profile-section">
            <div className="section-header">
              <h3 className="section-title">
                <span className="section-icon"></span>
                Security
              </h3>
              {!isChangingPassword && (
                <button 
                  className="edit-btn"
                  onClick={() => setIsChangingPassword(true)}
                >
                  Change Password
                </button>
              )}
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
                  />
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
                    {passwordLoading ? 'Changing...' : 'Change Password'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  };

  const renderCalendarView = () => {
    return (
      <div className="calendar-view">
        <div className="view-header">
          <h2 className="view-title">Calendar</h2>
          <p className="view-subtitle">View your scheduled appointments in calendar format</p>
        </div>
        <div className="coming-soon">
          <div className="coming-soon-icon"></div>
          <h3>Calendar View Coming Soon</h3>
          <p>We're working on a beautiful calendar interface to help you manage your appointments more efficiently.</p>
        </div>
      </div>
    );
  };

  const renderCasesView = () => {
    return <CasesManager appointments={appointments} user={user} />;
  };

  const renderStatisticsView = () => {
    return (
      <div className="statistics-view">
        <div className="view-header">
          <h2 className="view-title">Statistiques</h2>
          <p className="view-subtitle">Analysez vos performances et activités</p>
        </div>

        <div className="stats-overview">
          <div className="overview-card">
            <h3>Vue d'ensemble</h3>
            <div className="overview-stats">
              <div className="overview-stat">
                <span className="stat-value">{statistics.totalAppointments}</span>
                <span className="stat-label">Total des rendez-vous</span>
              </div>
              <div className="overview-stat">
                <span className="stat-value">{statistics.confirmedAppointments}</span>
                <span className="stat-label">Rendez-vous confirmés</span>
              </div>
              <div className="overview-stat">
                <span className="stat-value">{statistics.pendingRequests}</span>
                <span className="stat-label">En attente d'approbation</span>
              </div>
            </div>
          </div>

          <div className="overview-card">
            <h3>Performance</h3>
            <div className="performance-metrics">
              <div className="metric">
                <span className="metric-label">Taux d'approbation</span>
                <span className="metric-value">
                  {statistics.totalAppointments > 0 
                    ? Math.round((statistics.confirmedAppointments / statistics.totalAppointments) * 100)
                    : 0}%
                </span>
              </div>
              <div className="metric">
                <span className="metric-label">Rendez-vous aujourd'hui</span>
                <span className="metric-value">{statistics.todayAppointments}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderContent = () => {
    switch (currentView) {
      case 'appointments':
        return renderAppointmentsView();
      case 'calendar':
        return renderCalendarView();
      case 'cases':
        return renderCasesView();
      case 'profile':
        return renderProfileView();
      case 'statistics':
        return renderStatisticsView();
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

  if (!isVerified) {
    return (
      <div className="verification-container">
        <div className="verification-card">
          <div className="verification-icon">⚖</div>
          <h2 className="verification-title">
            Account Verification Required
          </h2>
          <p className="verification-text">
            Your lawyer account is pending verification. Please wait for admin approval to access your dashboard.
          </p>
          <div className="verification-status">
            Verification in progress...
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard-container">
      {/* Existing Navbar Component */}
      <Navbar />

      <div className="main-layout">
        <div className="content-area">
          {renderContent()}
        </div>
      </div>

      <BookingModal
        avocat={appointmentToReschedule?.avocatId || appointmentToReschedule?.lawyerInfo || { _id: appointmentToReschedule?.avocatId }}
        open={bookingModalOpen}
        onClose={() => { setBookingModalOpen(false); setAppointmentToReschedule(null); }}
        mode="reschedule"
        existingAppointment={appointmentToReschedule}
        onRescheduled={(updated) => {
          const updatedObj = updated._id ? updated : updated.rendezvous || updated;
          setAppointments(prev => {
            const next = prev.map(a => a._id === updatedObj._id ? updatedObj : a);
            const sorted = sortAppointmentsByCreated(next);
            setStatistics(computeStatisticsFrom(sorted));
            return sorted;
          });
        }}
      />

  <style>{`
        /* Design system colors */
        /* Navy: #1B263B, Charcoal: #2D2D2D, Gold: #CFAE70, Deep Green: #1D6A5E, White: #FFFFFF, Light Gray: #F4F4F4 */

        .dashboard-container {
          background: #F4F4F4;
          min-height: 100vh;
          font-family: 'Inter', 'Merriweather', -apple-system, BlinkMacSystemFont, sans-serif;
          color: #2D2D2D;
        }

        .main-layout {
          display: flex;
          min-height: calc(100vh - 80px);
        }

        /* Sidebar uses the navy brand color to anchor the dashboard */
        .sidebar {
          width: 300px;
          background: #1B263B;
          color: #FFFFFF;
          height: 100vh; /* full height so it visually connects with navbar */
          position: fixed;
          left: 0;
          top: 0; /* align to top so navbar and sidebar form a single block */
          overflow-y: auto;
          padding: 0;
          box-shadow: 0 6px 30px rgba(27,38,59,0.08);
        }

        .sidebar-header {
          padding: 28px 20px;
          border-bottom: 1px solid rgba(255,255,255,0.06);
          text-align: center;
        }

        .sidebar-title {
          font-size: 1.5rem;
          font-weight: 800;
          color: #FFFFFF;
          margin: 0 0 6px 0;
          font-family: 'Merriweather', serif;
        }

        .sidebar-subtitle {
          color: rgba(255,255,255,0.85);
          font-size: 13px;
          margin: 0;
          font-weight: 600;
        }

        .user-profile {
          padding: 24px 20px;
          border-bottom: 1px solid rgba(255,255,255,0.04);
          text-align: center;
        }

        .profile-avatar {
          width: 84px;
          height: 84px;
          border-radius: 50%;
          background: linear-gradient(135deg, #CFAE70 0%, #1B263B 100%);
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 32px;
          font-weight: 800;
          color: #FFFFFF;
          margin: 0 auto 16px;
          border: 3px solid rgba(255,255,255,0.12);
        }

        .profile-details {
          text-align: center;
        }

        .profile-name {
          font-size: 16px;
          font-weight: 700;
          color: #FFFFFF;
          margin: 0 0 4px 0;
        }

        .profile-specialty {
          font-size: 13px;
          color: rgba(255,255,255,0.85);
          margin: 0 0 8px 0;
        }

        .profile-status {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
        }

        .status-indicator.verified {
          background: #CFAE70;
          width: 10px;
          height: 10px;
          border-radius: 50%;
        }

        .status-text {
          font-size: 12px;
          color: #CFAE70;
          font-weight: 700;
        }

        .nav-menu {
          padding: 18px 0;
        }

        .nav-item {
          width: 100%;
          padding: 14px 22px;
          background: transparent;
          border: none;
          color: rgba(255,255,255,0.92);
          text-align: left;
          cursor: pointer;
          font-size: 15px;
          font-weight: 600;
          display: flex;
          align-items: center;
          gap: 12px;
          transition: all 0.18s ease;
          border-left: 4px solid transparent;
        }

        .nav-item:hover {
          background: rgba(255,255,255,0.02);
          color: #CFAE70;
        }

        .nav-item.active {
          background: rgba(207,174,112,0.08);
          color: #CFAE70;
          border-left-color: #CFAE70;
        }

        .nav-text {
          flex: 1;
          font-weight: 600;
        }

        .sidebar-footer {
          position: absolute;
          bottom: 0;
          left: 0;
          right: 0;
          padding: 18px 20px;
          border-top: 1px solid rgba(255,255,255,0.04);
          background: transparent;
        }

        .signout-btn {
          width: 100%;
          padding: 12px 16px;
          background: #1D6A5E;
          border: none;
          color: #FFFFFF;
          text-align: left;
          cursor: pointer;
          font-size: 14px;
          font-weight: 700;
          display: flex;
          align-items: center;
          gap: 12px;
          border-radius: 8px;
          transition: background 0.18s ease;
        }

        .signout-btn:hover {
          background: #155448;
        }

        .signout-text {
          font-weight: 700;
        }

        /* Main content area */
        .content-area {
          flex: 1;
          margin-left: 300px;
          padding: 36px;
          padding-top: 110px; /* ensure content sits below the fixed navbar */
          overflow-y: auto;
          min-height: 100vh;
        }

        .view-header {
          margin-bottom: 28px;
        }

        .view-title {
          font-size: 2rem;
          font-weight: 800;
          color: #1B263B;
          margin: 0 0 8px 0;
          font-family: 'Merriweather', serif;
        }

        .view-subtitle {
          color: #2D2D2D;
          font-size: 1rem;
          margin: 0;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
          gap: 20px;
          margin-bottom: 28px;
        }

        .stat-card {
          background: #FFFFFF;
          border-radius: 12px;
          padding: 20px;
          box-shadow: 0 6px 18px rgba(27,38,59,0.06);
          border: 1px solid #F4F4F4;
          display: flex;
          align-items: center;
          gap: 12px;
          transition: transform 0.18s ease;
        }

        .stat-card:hover { transform: translateY(-4px); }

        .stat-icon { font-size: 1.4rem; opacity: 0.9; }

        .stat-content h3 { font-size: 1.6rem; margin: 0; color: #1B263B; }

        .stat-content p { margin: 0; color: #6b7280; }

        .appointments-grid { display: grid; gap: 18px; }

        .appointment-card {
          background: #FFFFFF;
          border-radius: 12px;
          padding: 20px;
          box-shadow: 0 6px 20px rgba(27,38,59,0.05);
          border: 1px solid #F4F4F4;
          transition: transform 0.18s ease, border-color 0.18s ease;
        }

        .appointment-card:hover { transform: translateY(-4px); border-color: #CFAE70; }

        .appointment-client-info h4 { font-size: 1.05rem; color: #2D2D2D; margin: 0 0 4px 0; }

        .client-email { color: #6b7280; margin: 0; }

        .status-badge { padding: 6px 12px; border-radius: 20px; font-size: 12px; font-weight: 700; color: white; text-transform: uppercase; }

        /* Status colors: confirmed=deep green, pending=gold, paid=gold, refused=red */
        .status-confirmed { background: #1D6A5E; }
        .status-pending { background: #CFAE70; color: #1B263B; }
        .status-paid { background: #CFAE70; color: #1B263B; }
        .status-refused { background: #ef4444; }

        .appointment-details { display: flex; gap: 18px; margin-bottom: 12px; flex-wrap: wrap; color: #6b7280; }

        .appointment-message { background: #f8faf9; padding: 12px; border-radius: 8px; margin-bottom: 12px; }

        .appointment-actions { display: flex; gap: 12px; margin-top: 12px; }

        .approve-btn, .reject-btn, .confirm-paid-btn {
          padding: 10px 14px; border: none; border-radius: 8px; font-size: 14px; font-weight: 700; cursor: pointer; transition: background 0.18s ease;
        }

        .approve-btn, .confirm-paid-btn { background: #1D6A5E; color: #FFFFFF; }
        .approve-btn:hover, .confirm-paid-btn:hover { background: #155448; }

        .reject-btn { background: #ef4444; color: #FFFFFF; }
        .reject-btn:hover { background: #dc2626; }

        .empty-state { text-align: center; padding: 60px 20px; color: #6b7280; }

        /* Profile and forms */
        .profile-section { background: #FFFFFF; border-radius: 12px; padding: 26px; box-shadow: 0 6px 18px rgba(27,38,59,0.04); border: 1px solid #F4F4F4; }

        .section-header { display:flex; justify-content:space-between; align-items:center; margin-bottom:18px; }

        .section-title { font-size:1.125rem; font-weight:700; color:#1B263B; margin:0; }

        .edit-btn { background: #1D6A5E; color: #FFFFFF; border: none; padding: 8px 14px; border-radius: 8px; font-weight:700; cursor:pointer; }
        .edit-btn:hover { background: #155448; }

        .form-grid { display:grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px; margin-bottom: 16px; }

        .form-group label { font-weight: 700; color: #1B263B; margin-bottom:6px; font-size:14px; }

        .form-input, .form-textarea { padding:12px; border:1px solid #F4F4F4; border-radius:10px; font-size:14px; color:#2D2D2D; background:#FFFFFF; }
        .form-input:focus, .form-textarea:focus { outline:none; border-color:#1B263B; box-shadow:0 0 0 4px rgba(27,38,59,0.06); }

        .form-actions { display:flex; gap:12px; justify-content:flex-end; margin-top:16px; }

        .cancel-btn { padding:10px 18px; background:#1D6A5E; color:#FFFFFF; border:none; border-radius:8px; font-weight:700; cursor:pointer; }
        .cancel-btn:hover { background:#155448; }

        .save-btn { padding:10px 18px; background:#CFAE70; color:#1B263B; border:none; border-radius:8px; font-weight:700; cursor:pointer; }
        .save-btn:hover { background:#B8965C; }

        .save-btn:disabled { background:#e6d9b5; cursor:not-allowed; }

        .info-item label { font-weight:700; color:#6b7280; font-size:12px; text-transform:uppercase; margin-bottom:6px; }
        .info-item p { color:#2D2D2D; font-size:14px; margin:0; padding:8px 0; }

        .overview-card { background:#FFFFFF; border-radius:12px; padding:20px; box-shadow:0 6px 18px rgba(27,38,59,0.04); border:1px solid #F4F4F4; }

        .stat-value { font-size:1.5rem; font-weight:800; color:#1B263B; }

        @media (max-width: 768px) {
          .sidebar { width: 100%; height: auto; position: static; }
          .content-area { margin-left: 0; }
          .main-layout { flex-direction: column; }
          .form-grid { grid-template-columns: 1fr; }
          .stats-grid { grid-template-columns: 1fr; }
        }
  `}</style>
    </div>
  );
};

// Render BookingModal outside of return to be included in the component tree
// (placed at the end of the file to avoid inline JSX duplication)

// NOTE: we need to export default AvocatDashboard; BookingModal is rendered inside the component's return in practice.

export default AvocatDashboard;
