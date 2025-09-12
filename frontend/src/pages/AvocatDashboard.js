import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import Navbar from '../components/Navbar';
import CasesManager from '../components/CasesManager';
import BookingModal from '../components/BookingModal';
import { rendezVousAPI, authAPI } from '../services/api';
import { validatePassword, PASSWORD_POLICY_MESSAGE } from '../utils/password';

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
  const { user, updateUser } = useAuth();
  const [currentView, setCurrentView] = useState('appointments');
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
    // align with signup fields: ville (city) and adresseCabinet
    ville: '',
    adresseCabinet: '',
    bio: '',
    languages: []
  });
  const [cities, setCities] = useState([]);
  const [loadingCities, setLoadingCities] = useState(true);
  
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

  // logout handled here for the dashboard sidebar
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
  };

  const handleProfileInputChange = (e) => {
    const { name, value } = e.target;
    setProfileData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // start editing: prefill the form with current user data
  const startEditingProfile = () => {
    setProfileData({
      fullName: user.fullName || user.nom || '',
      email: user.email || '',
      phone: user.phone || '',
  specialization: user.specialites || user.specialization || '',
  experience: user.anneExperience ? String(user.anneExperience) : (user.experience ? String(user.experience) : ''),
  barNumber: user.numeroBarreau || user.barNumber || '',
  ville: user.ville || user.adresseCabinet || user.address || '',
  adresseCabinet: user.adresseCabinet || user.address || '',
      bio: user.bio || user.biographie || '',
      languages: user.languages || user.langues || [],
      avatarUrl: user.avatarUrl || ''
    });
    setIsEditingProfile(true);
  };

  // cancel editing: restore the form to the user's current saved values
  const cancelEditingProfile = () => {
    setProfileData({
      fullName: user.fullName || user.nom || '',
      email: user.email || '',
      phone: user.phone || '',
  specialization: user.specialites || user.specialization || '',
  experience: user.anneExperience ? String(user.anneExperience) : (user.experience ? String(user.experience) : ''),
  barNumber: user.numeroBarreau || user.barNumber || '',
  ville: user.ville || user.adresseCabinet || user.address || '',
  adresseCabinet: user.adresseCabinet || user.address || '',
      bio: user.bio || user.biographie || '',
      languages: user.languages || user.langues || [],
      avatarUrl: user.avatarUrl || ''
    });
    setIsEditingProfile(false);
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
    // Map frontend field names to backend Avocat model field names
    const mappedData = {
      email: profileData.email,
      fullName: profileData.fullName,
      phone: profileData.phone,
  ville: profileData.ville || '',
  adresseCabinet: profileData.adresseCabinet || '',
      specialites: profileData.specialization || '',
      diplome: profileData.diplome || '',
      bio: profileData.bio || '',
      anneExperience: profileData.experience ? parseInt(profileData.experience) : (profileData.experience === '' ? null : null),
      langues: Array.isArray(profileData.languages) ? profileData.languages : (profileData.languages ? [profileData.languages] : []),
      avatarUrl: profileData.avatarUrl || '',
      disponibilites: profileData.disponibilite || []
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
        alert('Password changed successfully!');
      }
    } catch (error) {
  console.error('Error changing password:', error);
  const msg = error.response?.data?.error || error.response?.data?.message || error.message || 'Error changing password';
  alert('Error changing password: ' + msg);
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

    // keep profileData synced with user when not editing
    useEffect(() => {
      if (!user) return;
      if (isEditingProfile) return; // don't overwrite while editing
      setProfileData({
        fullName: user.fullName || user.nom || '',
        email: user.email || '',
        phone: user.phone || '',
        specialization: user.specialites || user.specialization || '',
        experience: user.anneExperience ? String(user.anneExperience) : (user.experience ? String(user.experience) : ''),
        barNumber: user.numeroBarreau || user.barNumber || '',
        ville: user.ville || '',
        adresseCabinet: user.adresseCabinet || '',
        bio: user.bio || user.biographie || '',
        languages: user.languages || user.langues || [],
        avatarUrl: user.avatarUrl || ''
      });
    }, [user, isEditingProfile]);

    // Load cities (same list used on SignupAvocat)
    useEffect(() => {
      const loadCities = () => {
        setLoadingCities(true);
        setTimeout(() => {
          const tunisianCities = [
            'Tunis', 'Sfax', 'Sousse', 'Gabes', 'Bizerte', 'Ariana', 
            'Gafsa', 'Monastir', 'Kairouan', 'Kasserine', 'Mahdia', 
            'Nabeul', 'Tataouine', 'Kebili', 'Siliana', 'Kef',
            'Jendouba', 'Zaghouan', 'Beja', 'Manouba', 'Medenine',
            'Tozeur', 'Sidi Bouzid', 'Ben Arous'
          ];
          setCities(tunisianCities.sort());
          setLoadingCities(false);
        }, 300);
      };

      loadCities();
    }, []);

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
                  onClick={startEditingProfile}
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
                    <select
                      id="specialization"
                      name="specialization"
                      value={profileData.specialization}
                      onChange={handleProfileInputChange}
                      className="form-input"
                    >
                      <option value="">Select Speciality</option>
                      <option value="Civil Law">Civil Law</option>
                      <option value="Criminal Law">Criminal Law</option>
                      <option value="Corporate Law">Corporate Law</option>
                      <option value="Family Law">Family Law</option>
                      <option value="Intellectual Property">Intellectual Property</option>
                      <option value="Labor Law">Labor Law</option>
                      <option value="Tax Law">Tax Law</option>
                      <option value="Real Estate Law">Real Estate Law</option>
                    </select>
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
                  <div style={{ display: 'flex', gap: 12 }}>
                    <select
                      name="ville"
                      id="ville"
                      value={profileData.ville}
                      onChange={handleProfileInputChange}
                      className="form-input"
                      style={{ minWidth: 200 }}
                      disabled={loadingCities}
                    >
                      <option value="">{loadingCities ? 'Loading cities...' : 'Select City'}</option>
                      {cities.map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>

                    <input
                      type="text"
                      id="adresseCabinet"
                      name="adresseCabinet"
                      placeholder="Office address"
                      value={profileData.adresseCabinet}
                      onChange={handleProfileInputChange}
                      className="form-input"
                    />
                  </div>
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
                    onClick={cancelEditingProfile}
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
          <p>{profileData.fullName || user.fullName || user.nom || 'Not provided'}</p>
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
                    <p>{profileData.specialization || user.specialites || 'Not provided'}</p>
                  </div>
                  
                  <div className="info-item">
                    <label>Experience</label>
                    <p>{(profileData.experience || user.anneExperience) ? `${profileData.experience || user.anneExperience} years` : 'Not provided'}</p>
                  </div>
                  
                  <div className="info-item">
                    <label>Bar Number</label>
                    <p>{profileData.barNumber || user.barNumber || 'Not provided'}</p>
                  </div>
                  
                  <div className="info-item full-width">
                    <label>Address</label>
                    <p>{profileData.adresseCabinet ? `${profileData.adresseCabinet}, ${profileData.ville || user.ville || ''}` : (profileData.ville || user.ville || 'Not provided')}</p>
                  </div>
                  
                  <div className="info-item full-width">
                    <label>Biography</label>
                    <p>{profileData.bio || user.bio || 'No biography provided'}</p>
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
                    minLength="8"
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
                    minLength="8"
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
        {/* Sidebar */}
        <div className="sidebar">
          <div className="sidebar-header">
            <p className="sidebar-subtitle mt-5">Avocat Portal</p>
          </div>

          <div className="user-profile">
            <div className="profile-card">
              <div className="profile-avatar-card">
                {user.avatarUrl ? (
                  <img src={user.avatarUrl} alt={user.fullName || 'Avocat'} />
                ) : (
                  <span className="avatar-initial">{user.fullName?.charAt(0)?.toUpperCase() || 'A'}</span>
                )}
              </div>
              <div className="profile-card-details">
                <div className="profile-name-row">
                  <h3 className="profile-name">{user.fullName || 'Avocat'}</h3>
                </div>
                <p className="profile-role">Lawyer Account</p>
                <div className="profile-status">
                  <span className="status-indicator verified"></span>
                  <span className="status-text">{isVerified ? 'Verified' : 'Pending'}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="nav-menu">
            <button className={`nav-item ${currentView === 'appointments' ? 'active' : ''}`} onClick={() => setCurrentView('appointments')}>
              <span className="nav-text">My Consultations</span>
            </button>
            <button className={`nav-item ${currentView === 'cases' ? 'active' : ''}`} onClick={() => setCurrentView('cases')}>
              <span className="nav-text">My Cases</span>
            </button>
            <button className={`nav-item ${currentView === 'profile' ? 'active' : ''}`} onClick={() => setCurrentView('profile')}>
              <span className="nav-text">My Information</span>
            </button>
            <button className={`nav-item ${currentView === 'statistics' ? 'active' : ''}`} onClick={() => setCurrentView('statistics')}>
              <span className="nav-text">Statistics</span>
            </button>
          </div>

          <div className="sidebar-footer">
            <button className="signout-btn" onClick={handleLogout}><span className="signout-text">Sign Out</span></button>
          </div>
        </div>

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
        /* Elegant design tokens */
        :root{
          --bg: #F7F8FA;
          --card: #FFFFFF;
          --muted: #6b7280;
          --text: #1f2937;
          --accent: #234e52; /* deeper teal */
          --gold: #cfae70;
          --shadow-elev: 0 10px 30px rgba(15,23,42,0.08);
          --radius-lg: 14px;
          --radius-md: 10px;
        }

        .dashboard-container {
          background: var(--bg);
          min-height: 100vh;
          font-family: Inter, system-ui, -apple-system, 'Segoe UI', Roboto, 'Helvetica Neue', Arial;
          color: var(--text);
          -webkit-font-smoothing:antialiased; -moz-osx-font-smoothing:grayscale;
        }

        .main-layout { display:flex; min-height:calc(100vh - 80px); }

        /* Sidebar */
        .sidebar {
          width: 300px;
          background: linear-gradient(180deg, #0f2740 0%, #102d3d 100%);
          color: #fff;
          position: fixed; left:0; top:0; height:100vh; overflow:auto;
          padding-bottom: 90px; box-shadow: var(--shadow-elev);
        }

        .sidebar-header{ padding:28px 20px; text-align:center; }
        .sidebar-subtitle{ color: rgba(255,255,255,0.85); font-weight:700; letter-spacing:0.2px; }

        .profile-card { display:flex; gap:14px; align-items:center; padding:14px; background: linear-gradient(180deg, rgba(255,255,255,0.03), transparent); border-radius:12px; }
        .profile-avatar-card{ width:64px; height:64px; border-radius:12px; overflow:hidden; display:flex; align-items:center; justify-content:center; background:var(--gold); color:#08303a; font-weight:800; font-size:20px; }
        .profile-card-details .profile-name{ margin:0; font-size:16px; font-weight:800; color:#fff; }
        .profile-card-details .profile-role{ color: rgba(255,255,255,0.8); font-size:13px; margin-top:4px; }

        .nav-menu { padding:20px; display:flex; flex-direction:column; gap:6px; }
        .nav-item{ text-align:left; padding:12px 16px; border-radius:10px; background:transparent; color:rgba(255,255,255,0.95); border:none; cursor:pointer; font-weight:700; transition: all .18s ease; }
        .nav-item:hover{ transform:translateX(6px); color:var(--gold); }
        .nav-item.active{ background: rgba(255,255,255,0.03); color:var(--gold); box-shadow: inset 3px 0 0 var(--gold); }

        .sidebar-footer{ position: absolute; bottom: 18px; left: 18px; right:18px; }
        .signout-btn{ width:100%; padding:12px 14px; border-radius:10px; background:transparent; border:1px solid rgba(255,255,255,0.08); color:#fff; font-weight:800; }

        /* Content */
        .content-area{ flex:1; margin-left:300px; padding:44px; padding-top:110px; min-height:100vh; }
        .view-title{ font-family: 'Merriweather', serif; font-size:28px; color:#0b2540; margin:0 0 6px 0; }
        .view-subtitle{ color:var(--muted); margin:0 0 18px 0; }

        /* Cards & stats */
        .stat-card{ background:var(--card); border-radius:var(--radius-lg); padding:18px; box-shadow:var(--shadow-elev); border:1px solid rgba(15,23,42,0.03); }
        .stat-content h3{ color:var(--accent); }

        .appointments-grid{ display:grid; gap:18px; }
        .appointment-card{ background:var(--card); border-radius:12px; padding:18px; box-shadow:0 6px 20px rgba(15,23,42,0.04); border:1px solid rgba(15,23,42,0.03); }

        /* Profile & forms */
        .profile-section{ background:var(--card); border-radius:var(--radius-lg); padding:26px; box-shadow:var(--shadow-elev); border:1px solid rgba(15,23,42,0.03); }
        .section-header{ display:flex; justify-content:space-between; align-items:center; margin-bottom:18px; }
        .section-title{ font-size:1.1rem; font-weight:800; color:#0b2540; }

        .edit-btn{ background:transparent; color:var(--accent); border:1px solid rgba(15,23,42,0.06); padding:8px 12px; border-radius:8px; font-weight:800; cursor:pointer; transition: all .16s ease; }
        .edit-btn:hover{ transform:translateY(-2px); box-shadow:0 6px 18px rgba(15,23,42,0.06); }

        .form-grid{ display:grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap:16px; }
        .form-group label{ display:block; font-weight:700; color:#334155; margin-bottom:8px; font-size:13px; }

        .form-input, .form-textarea{ width:100%; padding:12px 14px; border-radius:10px; border:1px solid rgba(15,23,42,0.06); background: #fff; font-size:14px; color:var(--text); transition: box-shadow .12s ease, border-color .12s ease; }
        .form-input:focus, .form-textarea:focus{ outline:none; box-shadow:0 8px 24px rgba(15,23,42,0.06); border-color:var(--accent); }

        .form-actions{ display:flex; gap:12px; justify-content:flex-end; margin-top:16px; }
        .cancel-btn{ padding:10px 18px; background:transparent; border:1px solid rgba(15,23,42,0.06); color:var(--accent); border-radius:8px; font-weight:800; }
        .save-btn{ padding:10px 18px; background:var(--gold); color:#10202a; border:none; border-radius:8px; font-weight:800; box-shadow:0 8px 20px rgba(207,174,112,0.12); }
        .save-btn:disabled{ opacity:0.6; cursor:not-allowed; }

        .info-item label{ font-weight:700; color:var(--muted); font-size:12px; text-transform:uppercase; margin-bottom:6px; }
        .info-item p{ color:var(--text); font-size:14px; margin:0; padding:8px 0; }

        /* small responsive tweaks */
        @media (max-width: 900px){ .sidebar{ position:static; width:100%; height:auto; } .content-area{ margin-left:0; padding:20px; } }
        @media (max-width: 520px){ .form-grid{ grid-template-columns: 1fr; } }
  `}</style>
    </div>
  );
};

// Render BookingModal outside of return to be included in the component tree
// (placed at the end of the file to avoid inline JSX duplication)

// NOTE: we need to export default AvocatDashboard; BookingModal is rendered inside the component's return in practice.

export default AvocatDashboard;
