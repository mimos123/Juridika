
import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import Navbar from '../components/Navbar';
import CasesManager from '../components/CasesManager';
import PaymentModal from '../components/PaymentModal';
import BookingModal from '../components/BookingModal';
import { rendezVousAPI, authAPI } from '../services/api';
import { validatePassword, PASSWORD_POLICY_MESSAGE } from '../utils/password';
import { useTranslation } from 'react-i18next';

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

const ClientDashboard = () => {
  const { user, logout, updateUser } = useAuth();
  const { t } = useTranslation();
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

  // Helper: parse common created timestamp fields and sort newest first
  // ...existing code...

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
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [appointmentToReschedule, setAppointmentToReschedule] = useState(null);

  const handleLogout = () => {
    logout();
  };

  // Load appointments and statistics
  useEffect(() => {
    if (user) {
      setLoading(true);
      const today = new Date();
      
  console.log('Loading appointments for client:', user);
  console.log('Client ID:', user.id || user._id);
      
      rendezVousAPI.getClientRendezVous(user.id || user._id)
        .then(response => {
          const appointmentData = response.data || response || [];
          const sorted = sortAppointmentsByCreated(appointmentData);
          console.log('Received client appointments (sorted):', sorted);
          setAppointments(sorted);

          const upcomingCount = sorted.filter(a => {
            const appointmentDate = new Date(a.date);
            return appointmentDate >= today && a.statut === 'confirmé';
          }).length;

          setStatistics({
            totalAppointments: sorted.length,
            pendingRequests: sorted.filter(a => a.statut === 'en_attente').length,
            paidAppointments: sorted.filter(a => a.statut === 'payé').length,
            confirmedAppointments: sorted.filter(a => a.statut === 'confirmé').length,
            upcomingAppointments: upcomingCount
          });
        })
        .catch(err => {
          console.error('Error loading client appointments:', err);
          console.error('Error response:', err.response?.data);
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
  console.log('Sending client profile update:', profileData);

      const response = await authAPI.updateProfile(profileData);

      if (response && response.data) {
        updateUser(response.data.user);
        setIsEditingProfile(false);
        alert(t('clientDashboard.profileUpdated'));
      }
    } catch (error) {
      console.error('❌ Error updating profile:', error);
  const errorMessage = error.response?.data?.error || error.message || t('clientDashboard.errorUpdatingProfile');
  alert(`${t('common.errorPrefix')} ${errorMessage}`);
    } finally {
      setProfileLoading(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert(t('clientDashboard.passwordMismatch'));
      return;
    }

    // Use centralized validator utility
    if (!validatePassword(passwordData.newPassword)) {
      alert(PASSWORD_POLICY_MESSAGE);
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
        alert(t('clientDashboard.passwordChanged'));
      }
    } catch (error) {
  console.error('Error changing password:', error);
  const msg = error.response?.data?.error || error.response?.data?.message || error.message || t('clientDashboard.errorChangingPassword');
  alert(`${t('common.errorPrefix')} ${msg}`);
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
      
      // Update local state to 'payé' status and keep list sorted
      setAppointments(prev => {
        const updated = prev.map(apt => apt._id === appointmentId ? { ...apt, statut: 'payé' } : apt);
        return sortAppointmentsByCreated(updated);
      });
      
      // Update statistics
      setStatistics(prev => ({
        ...prev,
        pendingRequests: prev.pendingRequests - 1,
        paidAppointments: prev.paidAppointments + 1
      }));
      
    } catch (error) {
      console.error('Error updating payment status:', error);
      alert(t('clientDashboard.paymentError'));
    }
  };

  // Recompute statistics from current appointments array
  const computeStatisticsFrom = (arr) => {
    const appointmentData = arr || [];
    const today = new Date();
    const upcomingCount = appointmentData.filter(a => {
      const appointmentDate = new Date(a.date);
      return appointmentDate >= today && a.statut === 'confirmé';
    }).length;
    return {
      totalAppointments: appointmentData.length,
      pendingRequests: appointmentData.filter(a => a.statut === 'en_attente').length,
      paidAppointments: appointmentData.filter(a => a.statut === 'payé').length,
      confirmedAppointments: appointmentData.filter(a => a.statut === 'confirmé').length,
      upcomingAppointments: upcomingCount
    };
  };

  const handleCancelAppointment = async (appointmentId) => {
    if (!window.confirm(t('clientDashboard.confirmCancel'))) return;

    // Optimistic UI update: mark as cancelled locally first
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
      // success - nothing more to do, UI already updated
    } catch (err) {
      console.error('Error cancelling appointment', err);
      alert(t('clientDashboard.cancelError'));
      // revert to previous state
      if (previous) {
        setAppointments(sortAppointmentsByCreated(previous));
        setStatistics(computeStatisticsFrom(previous));
      }
    }
  };

  const handleRescheduleAppointment = (appointmentId) => {
    const apt = appointments.find(a => a._id === appointmentId);
    if (!apt) return alert(t('clientDashboard.appointmentNotFound'));
    setAppointmentToReschedule(apt);
    setBookingModalOpen(true);
  };

  const renderAppointmentCard = (appointment) => {
  console.log('Rendering client appointment card for:', appointment);
  console.log('Avocat ID data:', appointment.avocatId);
    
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
  case 'confirmé': return t('clientDashboard.statusConfirmed');
  case 'en_attente': return t('clientDashboard.statusWaiting');
  case 'refusé': return t('clientDashboard.statusUnavailable');
        default: return status;
      }
    };

    const getStatusDescription = (status) => {
      switch (status) {
        case 'confirmé': return t('clientDashboard.statusConfirmedDesc');
        case 'en_attente': return t('clientDashboard.statusWaitingDesc');
        case 'refusé': return t('clientDashboard.statusUnavailableDesc');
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
              <span className="lawyer-title"></span>
              {appointment.avocatId?.fullName || 
               appointment.avocatId?.nom || 
               appointment.lawyerInfo?.nom || 
               appointment.lawyerNom || 
               'Legal Advisor'}
            </h4>
            <p className="lawyer-contact">
              {appointment.avocatId?.email || 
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
            <span className="detail-icon"></span>
            <div className="detail-content">
              <span className="detail-label">{t('clientDashboard.date')}:</span>
              <span className="detail-value">{appointmentDate.toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
              })}</span>
            </div>
          </div>
          <div className="appointment-detail">
            <span className="detail-icon"></span>
            <div className="detail-content">
              <span className="detail-label">{t('clientDashboard.time')}:</span>
              <span className="detail-value">{appointment.heure}</span>
            </div>
          </div>
          <div className="appointment-detail">
            <span className="detail-icon"></span>
            <div className="detail-content">
              <span className="detail-label">{t('clientDashboard.type')}:</span>
              <span className="detail-value">{appointment.type === 'visio' ? t('clientDashboard.videoCall') : appointment.type || t('clientDashboard.consultation')}</span>
            </div>
          </div>
        </div>

        {appointment.message && (
          <div className="appointment-message">
            <p><strong>{t('clientDashboard.yourMessage')}:</strong> {appointment.message}</p>
          </div>
        )}

        {isUpcoming && (
          <div className="upcoming-notice">
            <p><strong>{t('clientDashboard.reminder')}:</strong> {t('clientDashboard.consultationComingUp')}</p>
          </div>
        )}

        {appointment.statut === 'en_attente' && (
          <div className="appointment-actions">
              <button 
              className="pay-now-btn"
              onClick={() => handlePayNow(appointment)}
            >
              {t('clientDashboard.payNow')}
            </button>
          </div>
        )}

        {(appointment.statut === 'confirmé' || appointment.statut === 'en_attente') && (
          <div className="appointment-actions">
            <button className="cancel-btn" onClick={() => handleCancelAppointment(appointment._id)}>{t('clientDashboard.cancel')}</button>
            <button className="save-btn" onClick={() => handleRescheduleAppointment(appointment._id)}>{t('clientDashboard.reschedule')}</button>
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
          <p>{t('clientDashboard.loadingAppointments')}</p>
        </div>
      );
    }

  const canceledStatuses = ['refusé', 'annulé', 'rejeté'];
  const pendingAppointments = appointments.filter(a => a.statut === 'en_attente');
  const paidAppointments = appointments.filter(a => a.statut === 'payé');
  const confirmedAppointments = appointments.filter(a => a.statut === 'confirmé');
  const rejectedAppointments = appointments.filter(a => canceledStatuses.includes(a.statut));

    return (
      <div className="appointments-view">
        <div className="view-header">
          <h2 className="view-title">{t('clientDashboard.myConsultations')}</h2>
          <p className="view-subtitle">{t('clientDashboard.trackAppointments')}</p>
        </div>

        {/* Statistics Cards */}
        <div className="stats-grid">
          <div className="stat-card pending">
            <div className="stat-icon"></div>
            <div className="stat-content">
              <h3>{statistics.pendingRequests}</h3>
              <p>{t('clientDashboard.awaitingResponse')}</p>
            </div>
          </div>
          <div className="stat-card paid">
            <div className="stat-icon"></div>
            <div className="stat-content">
              <h3>{statistics.paidAppointments}</h3>
              <p>{t('clientDashboard.paymentCompleted')}</p>
            </div>
          </div>
          <div className="stat-card confirmed">
            <div className="stat-icon"></div>
            <div className="stat-content">
              <h3>{statistics.confirmedAppointments}</h3>
              <p>{t('clientDashboard.confirmedMeetings')}</p>
            </div>
          </div>
          <div className="stat-card today">
            <div className="stat-icon"></div>
            <div className="stat-content">
              <h3>{statistics.upcomingAppointments}</h3>
              <p>{t('clientDashboard.upcomingMeetings')}</p>
            </div>
          </div>
        </div>


        {/* Pending Appointments */}
        {pendingAppointments.length > 0 && (
          <div className="appointments-section">
            <h3 className="section-title">
              <span className="section-icon"></span>
              {t('clientDashboard.waitingResponse')} ({pendingAppointments.length})
            </h3>
            <div className="section-description">
              <p>{t('clientDashboard.waitingResponseDesc')}</p>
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
              <span className="section-icon"></span>
              {t('clientDashboard.paymentCompleted')} ({paidAppointments.length})
            </h3>
            <div className="section-description">
              <p>{t('clientDashboard.paymentCompletedDesc')}</p>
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
              <span className="section-icon"></span>
              {t('clientDashboard.confirmedConsultations')} ({confirmedAppointments.length})
            </h3>
            <div className="section-description">
              <p>{t('clientDashboard.confirmedConsultationsDesc')}</p>
            </div>
            <div className="appointments-grid">
              {confirmedAppointments.map(renderAppointmentCard)}
            </div>
          </div>
        )}

        {/* Canceled / Unavailable Appointments */}
        {rejectedAppointments.length > 0 && (
          <div className="appointments-section">
            <h3 className="section-title">
              <span className="section-icon"></span>
              {t('clientDashboard.canceledUnavailable')} ({rejectedAppointments.length})
            </h3>
            <div className="section-description">
              <p>{t('clientDashboard.canceledUnavailableDesc')}</p>
            </div>
            <div className="appointments-grid">
              {rejectedAppointments.map(renderAppointmentCard)}
            </div>
          </div>
        )}

        {appointments.length === 0 && (
            <div className="empty-state">
            <div className="empty-icon"></div>
            <h3>{t('clientDashboard.welcomeLegalHub')}</h3>
            <p>{t('clientDashboard.noConsultationsYet')}</p>
            <div className="empty-actions">
              <button 
                className="find-lawyers-btn primary"
                onClick={() => window.location.href = '/lawyers'}
              >
                {t('clientDashboard.browseLawyers')}
              </button>
              <div className="help-info">
                <p><strong>{t('clientDashboard.howItWorks')}:</strong></p>
                <ol>
                  <li>{t('clientDashboard.step1')}</li>
                  <li>{t('clientDashboard.step2')}</li>
                  <li>{t('clientDashboard.step3')}</li>
                  <li>{t('clientDashboard.step4')}</li>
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
          <h2 className="view-title">{t('clientDashboard.personalInformation')}</h2>
          <p className="view-subtitle">{t('clientDashboard.keepContactUpdated')}</p>
        </div>

        <div className="profile-sections">
          {/* Personal Information Section */}
          <div className="profile-section">
                <div className="section-header">
              <h3 className="section-title">
                <span className="section-icon"></span>
                {t('clientDashboard.contactInformation')}
              </h3>
              {!isEditingProfile && (
                <button 
                  className="edit-btn"
                  onClick={() => setIsEditingProfile(true)}
                >
                  {t('clientDashboard.updateInfo')}
                </button>
              )}
            </div>

            {isEditingProfile ? (
              <form onSubmit={handleUpdateProfile} className="profile-form">
                <div className="form-intro">
                  <p>{t('clientDashboard.keepInfoCurrent')}</p>
                </div>
                <div className="form-grid">
                  <div className="form-group">
                    <label htmlFor="fullName">{t('clientDashboard.fullName')} *</label>
                    <input
                      type="text"
                      id="fullName"
                      name="fullName"
                      value={profileData.fullName}
                      onChange={handleProfileInputChange}
                      className="form-input"
                      placeholder={t('clientDashboard.enterFullName')}
                      required
                    />
                  </div>
                  
                  <div className="form-group">
                    <label htmlFor="email">{t('clientDashboard.emailAddress')} *</label>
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
                    <label htmlFor="phone">{t('clientDashboard.phoneNumber')}</label>
                    <input
                      type="tel"
                      id="phone"
                      name="phone"
                      value={profileData.phone}
                      onChange={handleProfileInputChange}
                      className="form-input"
                      placeholder="(555) 123-4567"
                    />
                    <small className="field-help">{t('clientDashboard.phoneHelp')}</small>
                  </div>
                </div>
                
                <div className="form-group full-width">
                  <label htmlFor="address">{t('clientDashboard.address')}</label>
                  <input
                    type="text"
                    id="address"
                    name="address"
                    value={profileData.address}
                    onChange={handleProfileInputChange}
                    className="form-input"
                    placeholder={t('clientDashboard.addressPlaceholder')}
                  />
                  <small className="field-help">{t('clientDashboard.addressHelp')}</small>
                </div>

                <div className="form-actions">
                  <button 
                    type="button" 
                    className="cancel-btn"
                    onClick={() => setIsEditingProfile(false)}
                  >
                    {t('clientDashboard.cancel')}
                  </button>
                  <button 
                    type="submit" 
                    className="save-btn"
                    disabled={profileLoading}
                  >
                    {profileLoading ? t('clientDashboard.saving') : t('clientDashboard.saveChanges')}
                  </button>
                </div>
              </form>
            ) : (
              <div className="profile-display">
                <div className="profile-info-grid">
                  <div className="info-item">
                    <label>{t('clientDashboard.fullName')}</label>
                    <p>{user.fullName || t('clientDashboard.addName')}</p>
                  </div>
                  
                  <div className="info-item">
                    <label>{t('clientDashboard.emailAddress')}</label>
                    <p>{user.email || t('clientDashboard.addEmail')}</p>
                  </div>
                  
                  <div className="info-item">
                    <label>{t('clientDashboard.phoneNumber')}</label>
                    <p>{user.phone || t('clientDashboard.addPhone')}</p>
                  </div>
                  
                  <div className="info-item full-width">
                    <label>{t('clientDashboard.address')}</label>
                    <p>{user.address || t('clientDashboard.addAddress')}</p>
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
                {t('clientDashboard.accountSecurity')}
              </h3>
              {!isChangingPassword && (
                <button 
                  className="edit-btn"
                  onClick={() => setIsChangingPassword(true)}
                >
                  {t('clientDashboard.changePassword')}
                </button>
              )}
            </div>

            <div className="security-info">
              <p>{t('clientDashboard.securityInfo')}</p>
            </div>

            {isChangingPassword && (
              <form onSubmit={handleChangePassword} className="password-form">
                <div className="form-group">
                  <label htmlFor="currentPassword">{t('clientDashboard.currentPassword')}</label>
                  <input
                    type="password"
                    id="currentPassword"
                    name="currentPassword"
                    value={passwordData.currentPassword}
                    onChange={handlePasswordInputChange}
                    required
                    className="form-input"
                    placeholder={t('clientDashboard.enterCurrentPassword')}
                  />
                </div>
                
                <div className="form-group">
                  <label htmlFor="newPassword">{t('clientDashboard.newPassword')}</label>
                  <input
                    type="password"
                    id="newPassword"
                    name="newPassword"
                    value={passwordData.newPassword}
                    onChange={handlePasswordInputChange}
                    required
                    minLength="8"
                    className="form-input"
                    placeholder={t('clientDashboard.enterNewPassword')}
                  />
                  <small className="field-help">{t('clientDashboard.passwordRequirements')}</small>
                </div>
                
                <div className="form-group">
                  <label htmlFor="confirmPassword">{t('clientDashboard.confirmNewPassword')}</label>
                  <input
                    type="password"
                    id="confirmPassword"
                    name="confirmPassword"
                    value={passwordData.confirmPassword}
                    onChange={handlePasswordInputChange}
                    required
                    minLength="8"
                    className="form-input"
                    placeholder={t('clientDashboard.reenterNewPassword')}
                  />
                </div>

                <div className="form-actions">
                  <button 
                    type="button" 
                    className="cancel-btn"
                    onClick={() => setIsChangingPassword(false)}
                  >
                    {t('clientDashboard.cancel')}
                  </button>
                  <button 
                    type="submit" 
                    className="save-btn"
                    disabled={passwordLoading}
                  >
                    {passwordLoading ? t('clientDashboard.updating') : t('clientDashboard.updatePassword')}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  };

  
  

  const renderContent = () => {
    switch (currentView) {
      case 'appointments':
        return renderAppointmentsView();
      case 'cases':
        return <CasesManager appointments={appointments} user={user} />;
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
        <p>{t('clientDashboard.loading')}</p>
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

      {/* Main Layout Container */}
      <div className="main-layout">
        {/* Sidebar */}
        <div className="sidebar">
          {/* Logo/Header */}
          <div className="sidebar-header">
            <p className="sidebar-subtitle mt-5">
              {t('clientDashboard.clientPortal')}
            </p>
          </div>

          {/* User Profile Section (compact card with edit) */}
          <div className="user-profile">
            <div className="profile-card">
              <div className="profile-avatar-card">
                {user.avatarUrl ? (
                  <img src={user.avatarUrl} alt={user.fullName || 'Client'} />
                ) : (
                  <span className="avatar-initial">{user.fullName?.charAt(0)?.toUpperCase() || 'C'}</span>
                )}
              </div>
              <div className="profile-card-details">
                <div className="profile-name-row">
                  <h3 className="profile-name">{user.fullName || 'Client'}</h3>
                  {/* No verified badge for clients by default, keep space for future */}
                </div>
                <p className="profile-role">{t('clientDashboard.clientAccount')}</p>
                <div className="profile-status">
                  <span className="status-indicator active"></span>
                  <span className="status-text">{t('clientDashboard.active')}</span>
                </div>
              </div>
              <div className="profile-card-actions">
                <span className="profile-card-txt">{t('clientDashboard.myInformation')}</span>
              </div>
            </div>
          </div>

          {/* Navigation Menu */}
          <div className="nav-menu">
            <button
              className={`nav-item ${currentView === 'appointments' ? 'active' : ''}`}
              onClick={() => setCurrentView('appointments')}
            >
              <span className="nav-icon"></span>
              <span className="nav-text">{t('clientDashboard.myConsultations')}</span>
            </button>
            
          
            
            <button
              className={`nav-item ${currentView === 'cases' ? 'active' : ''}`}
              onClick={() => setCurrentView('cases')}
            >
              <span className="nav-icon"></span>
              <span className="nav-text">{t('clientDashboard.myCases')}</span>
            </button>
            
            <button
              className={`nav-item ${currentView === 'profile' ? 'active' : ''}`}
              onClick={() => setCurrentView('profile')}
            >
              <span className="nav-icon"></span>
              <span className="nav-text">{t('clientDashboard.myInformation')}</span>
            </button>
          </div>

          {/* Sign Out Section */}
          <div className="sidebar-footer">
            <button className="signout-btn" onClick={handleLogout}>
              <span className="signout-icon"></span>
              <span className="signout-text">{t('clientDashboard.signOut')}</span>
            </button>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="content-area">
          {renderContent()}
        </div>
      </div>

  <style>{`
        :root { --navy:#1B263B; --charcoal:#2D2D2D; --gold:#CFAE70; --deep-green:#1D6A5E; --white:#FFFFFF; --light:#F4F4F4 }

        .dashboard-container { background:var(--light); min-height:100vh; font-family:'Inter','Merriweather',sans-serif; color:var(--charcoal); }
        .main-layout { display:flex; min-height:calc(100vh - 80px); }

  .sidebar { width:300px; background:var(--navy); color:var(--white); position:fixed; left:0; top:0; height:100vh; box-shadow:0 6px 30px rgba(27,38,59,0.08); }
        .sidebar-header { padding:28px 20px; border-bottom:1px solid rgba(255,255,255,0.06); text-align:center; }
        .sidebar-title { color:var(--gold); font-weight:800; font-size:1.25rem; margin:0; font-family:'Merriweather',serif; }
        .sidebar-subtitle { color:rgba(255,255,255,0.9); font-weight:600; }

        .user-profile { padding:20px; border-bottom:1px solid rgba(255,255,255,0.04); text-align:center; }
  .user-profile { padding:20px; border-bottom:1px solid rgba(255,255,255,0.04); }
  .profile-card { display:flex; gap:12px; align-items:center; background:transparent; padding:10px; border-radius:12px; color:white; border:1px solid rgba(255,255,255,0.03) }
  .profile-avatar-card { width:56px; height:56px; border-radius:50%; overflow:hidden; flex:0 0 56px; display:flex; align-items:center; justify-content:center; background:linear-gradient(135deg,var(--gold),var(--deep-green)); border:1px solid rgba(255,255,255,0.06) }
  .profile-avatar-card img { width:100%; height:100%; object-fit:cover; display:block }
  .avatar-initial { font-weight:800; font-size:20px; color:var(--navy) }
  .profile-card-details { flex:1 }
  .profile-name { font-weight:800; color:var(--white); margin:0; font-size:16px }
  .profile-role { color:rgba(255,255,255,0.9); margin:2px 0 6px }
  .profile-card-txt { color:rgba(255,255,255,0.9); font-weight:700; font-size:13px }

        .nav-menu { padding:16px 0; }
        .nav-item { width:100%; padding:12px 20px; color:rgba(255,255,255,0.9); background:transparent; border:none; text-align:left; cursor:pointer; font-weight:700; display:flex; gap:12px; align-items:center; border-left:4px solid transparent; }
        .nav-item:hover { background:rgba(255,255,255,0.02); color:var(--gold); }
        .nav-item.active { background:rgba(207,174,112,0.08); color:var(--gold); border-left-color:var(--gold); }

        .sidebar-footer { position:absolute; bottom:0; left:0; right:0; padding:18px; }
        .signout-btn { width:100%; background:var(--deep-green); color:var(--white); padding:12px; border-radius:8px; border:none; font-weight:800; margin:12px; }
        .signout-btn:hover { background:#155448; }

  .content-area { flex:1; margin-left:300px; padding:36px; padding-top:110px; overflow-y: auto; min-height:100vh; }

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
