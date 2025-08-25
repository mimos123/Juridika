import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import Navbar from '../components/Navbar';
import { rendezVousAPI, authAPI } from '../services/api';

const AvocatDashboard = () => {
  const { user, logout, updateUser } = useAuth();
  const [currentView, setCurrentView] = useState('appointments');
  const [loading, setLoading] = useState(true);
  const [appointments, setAppointments] = useState([]);
  const [statistics, setStatistics] = useState({
    totalAppointments: 0,
    pendingRequests: 0,
    confirmedAppointments: 0,
    todayAppointments: 0
  });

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

  const handleLogout = () => {
    logout();
  };

  // Load appointments and statistics
  useEffect(() => {
    if (user && isVerified) {
      setLoading(true);
      const today = new Date().toDateString();
      
      rendezVousAPI.getLawyerRendezVous(user.id || user._id)
        .then(response => {
          const appointmentData = response.data || response || [];
          setAppointments(appointmentData);
          
          const todayCount = appointmentData.filter(a => 
            new Date(a.date).toDateString() === today && a.statut === 'confirmé'
          ).length;
          
          setStatistics({
            totalAppointments: appointmentData.length,
            pendingRequests: appointmentData.filter(a => a.statut === 'en_attente').length,
            confirmedAppointments: appointmentData.filter(a => a.statut === 'confirmé').length,
            todayAppointments: todayCount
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
      const response = await authAPI.updateProfile(profileData);
      if (response.status === 200) {
        updateUser(response.data.user);
        setIsEditingProfile(false);
        alert('Profile updated successfully!');
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Error updating profile: ' + (error.response?.data?.message || error.message));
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

  const handleApproveAppointment = async (appointmentId) => {
    try {
      await rendezVousAPI.approveRendezVous(appointmentId);
      setAppointments(prev => 
        prev.map(apt => 
          apt._id === appointmentId 
            ? { ...apt, statut: 'confirmé' }
            : apt
        )
      );
      // Update statistics
      setStatistics(prev => ({
        ...prev,
        pendingRequests: prev.pendingRequests - 1,
        confirmedAppointments: prev.confirmedAppointments + 1
      }));
    } catch (error) {
      console.error('Error approving appointment:', error);
      alert('Error approving appointment');
    }
  };

  const handleRejectAppointment = async (appointmentId) => {
    try {
      await rendezVousAPI.rejectRendezVous(appointmentId);
      setAppointments(prev => 
        prev.map(apt => 
          apt._id === appointmentId 
            ? { ...apt, statut: 'refusé' }
            : apt
        )
      );
      // Update statistics
      setStatistics(prev => ({
        ...prev,
        pendingRequests: prev.pendingRequests - 1
      }));
    } catch (error) {
      console.error('Error rejecting appointment:', error);
      alert('Error rejecting appointment');
    }
  };

  const renderAppointmentCard = (appointment) => {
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
        case 'confirmé': return 'Confirmé';
        case 'en_attente': return 'En attente';
        case 'refusé': return 'Refusé';
        default: return status;
      }
    };

    return (
      <div key={appointment._id} className="appointment-card">
        <div className="appointment-header">
          <div className="appointment-client-info">
            <h4 className="client-name">
              {appointment.clientInfo?.nom || appointment.clientNom || 'Client'}
            </h4>
            <p className="client-email">
              {appointment.clientInfo?.email || appointment.clientEmail || 'N/A'}
            </p>
          </div>
          <span 
            className="status-badge"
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
            <span>{appointment.clientInfo?.phone || appointment.clientPhone || 'N/A'}</span>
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
      </div>
    );
  };

  const renderAppointmentsView = () => {
    if (loading) {
      return (
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>Chargement des données...</p>
        </div>
      );
    }

    const pendingAppointments = appointments.filter(a => a.statut === 'en_attente');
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
              <p>Total Rendez-vous</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">Pending</div>
            <div className="stat-content">
              <h3>{statistics.pendingRequests}</h3>
              <p>En Attente</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">Confirmed</div>
            <div className="stat-content">
              <h3>{statistics.confirmedAppointments}</h3>
              <p>Confirmés</p>
            </div>
          </div>
          <div className="stat-card today">
            <div className="stat-icon">Today</div>
            <div className="stat-content">
              <h3>{statistics.todayAppointments}</h3>
              <p>Aujourd'hui</p>
            </div>
          </div>
        </div>

        {/* Pending Appointments */}
        {pendingAppointments.length > 0 && (
          <div className="appointments-section">
            <h3 className="section-title">
              Demandes en Attente ({pendingAppointments.length})
            </h3>
            <div className="appointments-grid">
              {pendingAppointments.map(renderAppointmentCard)}
            </div>
          </div>
        )}

        {/* Confirmed Appointments */}
        {confirmedAppointments.length > 0 && (
          <div className="appointments-section">
            <h3 className="section-title">
              Rendez-vous Confirmés ({confirmedAppointments.length})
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
              Rendez-vous Refusés ({rejectedAppointments.length})
            </h3>
            <div className="appointments-grid">
              {rejectedAppointments.map(renderAppointmentCard)}
            </div>
          </div>
        )}

        {appointments.length === 0 && (
          <div className="empty-state">
            <div className="empty-icon"></div>
            <h3>Aucun rendez-vous</h3>
            <p>Vous n'avez pas encore de rendez-vous planifiés.</p>
          </div>
        )}
      </div>
    );
  };

  const renderProfileView = () => {
    return (
      <div className="profile-view">
        <div className="view-header">
          <h2 className="view-title">Mon Profil</h2>
          <p className="view-subtitle">Gérez vos informations personnelles et professionnelles</p>
        </div>

        <div className="profile-sections">
          {/* Personal Information Section */}
          <div className="profile-section">
            <div className="section-header">
              <h3 className="section-title">
                <span className="section-icon"></span>
                Informations Personnelles
              </h3>
              {!isEditingProfile && (
                <button 
                  className="edit-btn"
                  onClick={() => setIsEditingProfile(true)}
                >
                  Modifier
                </button>
              )}
            </div>

            {isEditingProfile ? (
              <form onSubmit={handleUpdateProfile} className="profile-form">
                <div className="form-grid">
                  <div className="form-group">
                    <label htmlFor="fullName">Nom Complet</label>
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
                    <label htmlFor="phone">Téléphone</label>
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
                    <label htmlFor="specialization">Spécialisation</label>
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
                    <label htmlFor="experience">Années d'Expérience</label>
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
                    <label htmlFor="barNumber">Numéro au Barreau</label>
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
                  <label htmlFor="address">Adresse</label>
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
                  <label htmlFor="bio">Biographie</label>
                  <textarea
                    id="bio"
                    name="bio"
                    value={profileData.bio}
                    onChange={handleProfileInputChange}
                    rows="4"
                    className="form-textarea"
                    placeholder="Décrivez votre parcours et vos compétences..."
                  />
                </div>

                <div className="form-actions">
                  <button 
                    type="button" 
                    className="cancel-btn"
                    onClick={() => setIsEditingProfile(false)}
                  >
                    Annuler
                  </button>
                  <button 
                    type="submit" 
                    className="save-btn"
                    disabled={profileLoading}
                  >
                    {profileLoading ? 'Sauvegarde...' : 'Sauvegarder'}
                  </button>
                </div>
              </form>
            ) : (
              <div className="profile-display">
                <div className="profile-info-grid">
                  <div className="info-item">
                    <label>Nom Complet</label>
                    <p>{user.fullName || user.nom || 'Non renseigné'}</p>
                  </div>
                  
                  <div className="info-item">
                    <label>Email</label>
                    <p>{user.email || 'Non renseigné'}</p>
                  </div>
                  
                  <div className="info-item">
                    <label>Téléphone</label>
                    <p>{user.phone || 'Non renseigné'}</p>
                  </div>
                  
                  <div className="info-item">
                    <label>Spécialisation</label>
                    <p>{user.specialization || 'Non renseigné'}</p>
                  </div>
                  
                  <div className="info-item">
                    <label>Expérience</label>
                    <p>{user.experience ? `${user.experience} ans` : 'Non renseigné'}</p>
                  </div>
                  
                  <div className="info-item">
                    <label>Numéro au Barreau</label>
                    <p>{user.barNumber || 'Non renseigné'}</p>
                  </div>
                  
                  <div className="info-item full-width">
                    <label>Adresse</label>
                    <p>{user.address || 'Non renseigné'}</p>
                  </div>
                  
                  <div className="info-item full-width">
                    <label>Biographie</label>
                    <p>{user.bio || 'Aucune biographie renseignée'}</p>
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
                Sécurité
              </h3>
              {!isChangingPassword && (
                <button 
                  className="edit-btn"
                  onClick={() => setIsChangingPassword(true)}
                >
                  Changer le mot de passe
                </button>
              )}
            </div>

            {isChangingPassword && (
              <form onSubmit={handleChangePassword} className="password-form">
                <div className="form-group">
                  <label htmlFor="currentPassword">Mot de passe actuel</label>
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
                  <label htmlFor="newPassword">Nouveau mot de passe</label>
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
                  <label htmlFor="confirmPassword">Confirmer le nouveau mot de passe</label>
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
                    Annuler
                  </button>
                  <button 
                    type="submit" 
                    className="save-btn"
                    disabled={passwordLoading}
                  >
                    {passwordLoading ? 'Changement...' : 'Changer le mot de passe'}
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
    return (
      <div className="cases-view">
        <div className="view-header">
          <h2 className="view-title">Cases</h2>
          <p className="view-subtitle">Manage your legal cases and client files</p>
        </div>
        <div className="coming-soon">
          <div className="coming-soon-icon"></div>
          <h3>Case Management Coming Soon</h3>
          <p>A comprehensive case management system to organize your legal work is in development.</p>
        </div>
      </div>
    );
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
              Lawyer Dashboard
            </p>
          </div>

          {/* User Profile Section */}
          <div className="user-profile">
            <div className="profile-avatar">
              {user.nom?.charAt(0)?.toUpperCase() || user.fullName?.charAt(0)?.toUpperCase() || 'A'}
            </div>
            <div className="profile-details">
              <h3 className="profile-name">{user.nom || user.fullName || 'Avocat'}</h3>
              <p className="profile-specialty">{user.specialization || 'Avocat Professionnel'}</p>
              <div className="profile-status">
                <span className="status-indicator verified"></span>
                <span className="status-text">Vérifié</span>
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
              <span className="nav-text">Appointments</span>
            </button>
            
            <button
              className={`nav-item ${currentView === 'calendar' ? 'active' : ''}`}
              onClick={() => setCurrentView('calendar')}
            >
              <span className="nav-icon">�</span>
              <span className="nav-text">Calendar</span>
            </button>
            
            <button
              className={`nav-item ${currentView === 'cases' ? 'active' : ''}`}
              onClick={() => setCurrentView('cases')}
            >
              <span className="nav-icon">�</span>
              <span className="nav-text">Cases</span>
            </button>
            
            <button
              className={`nav-item ${currentView === 'profile' ? 'active' : ''}`}
              onClick={() => setCurrentView('profile')}
            >
              <span className="nav-icon">⚙️</span>
              <span className="nav-text">Profile</span>
            </button>
          </div>

          {/* Sign Out Section */}
          <div className="sidebar-footer">
            <button className="signout-btn" onClick={handleLogout}>
              <span className="signout-icon"></span>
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
          background: #6366f1;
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

        .status-indicator.verified {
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

        .coming-soon {
          text-align: center;
          padding: 80px 20px;
          color: #6b7280;
          background: white;
          border-radius: 12px;
          margin-top: 24px;
        }

        .coming-soon-icon {
          font-size: 4rem;
          margin-bottom: 16px;
          opacity: 0.5;
        }

        .coming-soon h3 {
          font-size: 1.5rem;
          font-weight: 600;
          margin: 0 0 8px 0;
          color: #374151;
        }

        .coming-soon p {
          margin: 0;
          font-size: 1rem;
        }

        .verification-container {
          background: #f8fafc;
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
        }

        .verification-card {
          background: white;
          border-radius: 12px;
          padding: 60px;
          text-align: center;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.1);
          max-width: 500px;
          margin: 0 20px;
        }

        .verification-icon {
          font-size: 4rem;
          margin-bottom: 20px;
        }

        .verification-title {
          color: #1f2937;
          font-size: 2rem;
          margin: 0 0 20px 0;
        }

        .verification-text {
          color: #6b7280;
          font-size: 1.1rem;
          line-height: 1.6;
          margin: 0 0 30px 0;
        }

        .verification-status {
          background: #fef3c7;
          color: #92400e;
          border-radius: 8px;
          padding: 12px 20px;
          font-size: 14px;
          font-weight: 500;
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
          font-size: 2rem;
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

        .appointment-client-info h4 {
          font-size: 1.125rem;
          font-weight: 600;
          color: #1f2937;
          margin: 0 0 4px 0;
        }

        .client-name {
          font-size: 1.125rem;
          font-weight: 600;
          color: #1f2937;
          margin: 0 0 4px 0;
        }

        .client-email {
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
          min-width: 60px;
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

        .appointment-actions {
          display: flex;
          gap: 12px;
          margin-top: 16px;
        }

        .approve-btn,
        .reject-btn {
          padding: 8px 16px;
          border: none;
          border-radius: 6px;
          font-size: 14px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .approve-btn {
          background: #10b981;
          color: white;
        }

        .approve-btn:hover {
          background: #059669;
        }

        .reject-btn {
          background: #ef4444;
          color: white;
        }

        .reject-btn:hover {
          background: #dc2626;
        }

        .empty-state {
          text-align: center;
          padding: 80px 20px;
          color: #6b7280;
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
        }

        .empty-state p {
          margin: 0;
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

        .form-textarea {
          resize: vertical;
          min-height: 100px;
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

        .stats-overview {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
          gap: 24px;
        }

        .overview-card {
          background: white;
          border-radius: 12px;
          padding: 32px;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          border: 1px solid #e5e7eb;
        }

        .overview-card h3 {
          font-size: 1.25rem;
          font-weight: 600;
          color: #1f2937;
          margin: 0 0 24px 0;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .overview-stats {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .overview-stat {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .stat-value {
          font-size: 2rem;
          font-weight: 700;
          color: #1f2937;
        }

        .stat-label {
          color: #6b7280;
          font-size: 14px;
        }

        .performance-metrics {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .metric {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px;
          background: #f9fafb;
          border-radius: 8px;
        }

        .metric-label {
          color: #374151;
          font-weight: 500;
        }

        .metric-value {
          color: #1f2937;
          font-weight: 700;
          font-size: 1.125rem;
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

export default AvocatDashboard;
