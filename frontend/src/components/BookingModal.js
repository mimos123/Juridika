import React, { useState, useEffect } from 'react';
import { IoLocationSharp, IoFolderSharp } from 'react-icons/io5';
import { AiOutlineCheck, AiOutlineEdit } from 'react-icons/ai';
import { rendezVousAPI } from '../services/api';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import { useTranslation } from 'react-i18next';
import AnimatedErrorBanner from './AnimatedErrorBanner';
import './BookingModal.css';
import mapToKey from '../utils/i18nMapping';

const BookingModal = ({ avocat, open, onClose, onEdit, mode = 'book', existingAppointment = null, onRescheduled }) => {
  const { user } = useAuth();
  const { t, i18n } = useTranslation();
  
  // Also check localStorage directly in case of sync issues
  const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
  const currentUser = user || storedUser;
  
  // Debug user object
  console.log('User from context:', user);
  console.log('User from localStorage:', storedUser);
  console.log('Current user:', currentUser);
  console.log('User._id:', currentUser?._id);
  console.log('User.id:', currentUser?.id);
  
  const isSignedIn = !!(currentUser?._id || currentUser?.id);
  console.log('🔍 isSignedIn:', isSignedIn);
  
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [bookingStatus, setBookingStatus] = useState('');
  const [error, setError] = useState('');
  const [availableSlots, setAvailableSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [showAllSlots, setShowAllSlots] = useState(false);
  const [servicesList, setServicesList] = useState([]);
  const [selectedServices, setSelectedServices] = useState([]);
  const [caseFilesToUpload, setCaseFilesToUpload] = useState([]);
  const [uploadedCaseFiles, setUploadedCaseFiles] = useState([]);
  const [currentStep, setCurrentStep] = useState(1);
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('after_consultation');

  // Debug logging for authentication
  useEffect(() => {
  console.log('BookingModal Auth State:', {
      user,
      isSignedIn,
      userId: user?._id,
      userType: user?.type,
      userRole: user?.role
    });
  }, [user, isSignedIn]);

  useEffect(() => {
    if (open) {
      // Only pre-select date/time in reschedule mode
      if (mode === 'reschedule' && existingAppointment) {
        setSelectedDate(existingAppointment.date ? new Date(existingAppointment.date).toISOString().split('T')[0] : '');
        setSelectedTime(existingAppointment.heure || '');
      } else {
        // In booking mode, start with no date/time selected
        setSelectedDate('');
        setSelectedTime('');
      }
      setError('');
      setBookingStatus('');
      setCurrentMonth(new Date());
      setAvailableSlots([]);
      setLoadingSlots(false);
      setShowAllSlots(false);
      setServicesList([]);
      setSelectedServices([]);
      setCaseFilesToUpload([]);
      setUploadedCaseFiles([]);
      setCurrentStep(1);
      setNotes('');
      setPaymentMethod('after_consultation');
    }
  }, [open, mode, existingAppointment]);

  // Fetch available slots when date is selected
  useEffect(() => {
    if (selectedDate && avocat?._id) {
      setLoadingSlots(true);
      setAvailableSlots([]);
      
      // Get day of week from selected date
      const date = new Date(selectedDate);
      const dayOfWeek = date.toLocaleDateString('en-US', { weekday: 'long' });
      
  console.log('Fetching slots for:', {
        avocatId: avocat._id,
        dayOfWeek,
        selectedDate
      });
      
      // Fetch available slots from backend with cache busting
      const timestamp = Date.now(); // Add timestamp to avoid caching
      api.get('/api/rendezvous/slots', { 
        params: { 
          avocatId: avocat._id, 
          day: dayOfWeek, 
          date: selectedDate,
          _t: timestamp // Cache busting parameter
        } 
      })
        .then(response => {
          console.log('Slots response:', response.data);
          if (response.data && Array.isArray(response.data)) {
            setAvailableSlots(response.data);
          } else {
            setAvailableSlots([]);
          }
        })
        .catch(error => {
        console.error('Error fetching available slots:', error);
          console.error('Error response:', error.response?.data);
          console.error('Error status:', error.response?.status);
          setAvailableSlots([]);
          setError(t('bookingModal.errorLoadingSlots'));
        })
        .finally(() => {
          setLoadingSlots(false);
        });
    } else {
      setAvailableSlots([]);
      setLoadingSlots(false);
    }
  }, [selectedDate, avocat, t]);

  // Load services offered by the avocat (if any) when modal opens
  useEffect(() => {
    if (open && avocat?._id) {
      // try to read avocat.services (if populated) or fetch via API
      if (Array.isArray(avocat.services) && avocat.services.length > 0) {
        setServicesList(avocat.services);
      } else {
        // best-effort fetch (backend may not have endpoint); otherwise leave empty
        api.get(`/api/avocats/${avocat._id}`)
          .then(res => {
            if (res.data && Array.isArray(res.data.services)) setServicesList(res.data.services);
          })
          .catch(() => {});
      }
    }
  }, [open, avocat]);

  const toggleService = (svc) => {
    const exists = selectedServices.find(s => s.name === svc.name && s.price === svc.price);
    if (exists) setSelectedServices(s => s.filter(x => !(x.name === svc.name && x.price === svc.price)));
    else setSelectedServices(s => [...s, svc]);
  };

  const totalPrice = selectedServices.reduce((sum, s) => sum + (Number(s.price) || 0), 0);

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files || []);
    setCaseFilesToUpload(files);
  };

  // Upload files to backend; expects endpoint /api/uploads that returns { url, filename, contentType }
  const uploadFiles = async () => {
    if (!caseFilesToUpload.length) return [];
    const uploaded = [];
    for (const file of caseFilesToUpload) {
      const form = new FormData();
      form.append('file', file);
      try {
        const res = await api.post('/api/uploads', form, { headers: { 'Content-Type': 'multipart/form-data' } });
        if (res.data && res.data.url) {
          uploaded.push({ url: res.data.url, filename: file.name, contentType: file.type });
        }
      } catch (err) {
        console.error('File upload failed for', file.name, err);
      }
    }
    setUploadedCaseFiles(uploaded);
    return uploaded;
  };

  const getDaysInWeek = (date) => {
    const startOfWeek = new Date(date);
    const day = startOfWeek.getDay();
    startOfWeek.setDate(startOfWeek.getDate() - day);

    const days = [];
    for (let i = 0; i < 7; i++) {
      const currentDay = new Date(startOfWeek);
      currentDay.setDate(startOfWeek.getDate() + i);
      days.push(currentDay);
    }
    
    return days;
  };

  const formatDate = (date) => {
    return date.toISOString().split('T')[0];
  };

  const getDateDisplay = (date) => {
    // Use Intl/locales to return localized short weekday and month names.
    // This respects current i18n language (e.g., 'ar' for Arabic).
    const locale = (i18n && i18n.language) ? i18n.language : 'en-US';

    // weekday: 'short' gives short localized weekday (e.g., 'الأحد' or 'Sun')
    const dayName = date.toLocaleDateString(locale, { weekday: 'short' });
    const monthName = date.toLocaleDateString(locale, { month: 'short' });

    return {
      dayName: dayName,
      day: date.getDate(),
      month: monthName
    };
  };

  const isToday = (date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const isPastDate = (date) => {
    const today = new Date();
    const dateToCheck = new Date(date);
    
    // Set time to start of day for comparison
    const todayStart = new Date(today);
    todayStart.setHours(0, 0, 0, 0);
    const dateStart = new Date(dateToCheck);
    dateStart.setHours(0, 0, 0, 0);
    
    // If the date is before today, it's definitely past
    if (dateStart < todayStart) {
      return true;
    }
    
    // If the date is today, check if current time is past 5 PM (17:00)
    if (dateStart.getTime() === todayStart.getTime()) {
      const currentHour = today.getHours();
      return currentHour >= 17; // 5 PM or later
    }
    
    // Future dates are not past
    return false;
  };

  // Check whether a given date string (YYYY-MM-DD) and time string (HH:MM) is in the past
  const isSlotInPast = (dateString, timeString) => {
    if (!dateString || !timeString) return false;
    try {
      const [hour, minute] = timeString.split(':').map(Number);
      const d = new Date(dateString); // dateString is YYYY-MM-DD
      d.setHours(hour, minute || 0, 0, 0);
      const now = new Date();
      return d <= now;
    } catch (err) {
      return false;
    }
  };

  const handleDateSelect = (date) => {
    if (isPastDate(date)) return;
    setSelectedDate(formatDate(date));
    setError('');
  };

  const handleTimeSelect = (time) => {
    setSelectedTime(time);
    setError('');
  };

  const handlePrevWeek = () => {
    const prevWeek = new Date(currentMonth);
    prevWeek.setDate(currentMonth.getDate() - 7);
    setCurrentMonth(prevWeek);
  };

  const handleNextWeek = () => {
    const nextWeek = new Date(currentMonth);
    nextWeek.setDate(currentMonth.getDate() + 7);
    setCurrentMonth(nextWeek);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookingStatus('');
    
    if (!selectedDate || !selectedTime) {
          setError(t('bookingModal.selectDateTime'));
      return;
    }

    try {
      // Get client ID - try both _id and id fields from both sources
      const clientId = currentUser?._id || currentUser?.id;
      
  console.log('Attempting booking with clientId:', clientId);
  console.log('Current user object:', currentUser);
      
      // If user is not signed in, they need to provide client info
      if (!clientId) {
        setError(t('bookingModal.signInRequired'));
        return;
      }

      console.log('🚀 Booking appointment with data:', {
        clientId,
        avocatId: avocat._id,
        date: selectedDate,
        heure: selectedTime,
        type: 'visio'
      });

      // For reschedule mode we keep this purely UI: do not call backend or upload files.
      if (mode === 'reschedule' && existingAppointment && existingAppointment._id) {
        // Build a UI-only updated object using selected values and local filenames
        const updatedObj = {
          ...existingAppointment,
          date: selectedDate,
          heure: selectedTime,
          services: selectedServices,
          // include filenames only (no upload performed in UI-only mode)
          caseFiles: (caseFilesToUpload || []).map(f => ({ filename: f.name })),
          notes
        };

        setBookingStatus(t('bookingModal.appointmentUpdated'));
        setSelectedDate('');
        setSelectedTime('');
        setCurrentStep(1);
        // clear selections after slight delay so user sees success message
        setTimeout(() => {
          setSelectedServices([]);
          setUploadedCaseFiles([]);
          setNotes('');
          setPaymentMethod('after_consultation');
          if (onRescheduled) onRescheduled(updatedObj);
          onClose();
        }, 900);

        return;
      }

      // Upload any selected files first for real booking flow
      const uploaded = await uploadFiles();

      let response = await rendezVousAPI.bookRendezVous({
        clientId,
        avocatId: avocat._id,
        date: selectedDate,
        heure: selectedTime,
        type: 'visio', // Default to visio, you can add a selector for this
        services: selectedServices,
        caseFiles: uploaded,
        notes,
        paymentMethod,
        paymentStatus: paymentMethod === 'online' ? 'pending' : 'not_paid'
      });
      
  console.log('Booking response:', response.data);
      setBookingStatus(t('bookingModal.bookingSuccess'));
      setSelectedDate('');
      setSelectedTime('');
      setCurrentStep(1);
      // clear selections after slight delay so user sees success message
      setTimeout(() => {
        setSelectedServices([]);
        setUploadedCaseFiles([]);
        setNotes('');
        setPaymentMethod('after_consultation');
        if (mode === 'reschedule' && onRescheduled) onRescheduled(response.data?.rendezvous || response.data || {});
        onClose();
      }, 900);
    } catch (err) {
  console.error('Booking error:', err);
  console.error('Error response:', err.response?.data);
  console.error('Error status:', err.response?.status);
      setError(`${t('bookingModal.bookingFailed')}: ${err.response?.data?.message || err.message}`);
    }
  };

  if (!open) return null;

  const days = getDaysInWeek(currentMonth);
  const localeForHeader = (i18n && i18n.language) ? i18n.language : 'en-US';
  const weekRange = `${days[0].toLocaleDateString(localeForHeader, { month: 'short', day: 'numeric' })} - ${days[6].toLocaleDateString(localeForHeader, { month: 'short', day: 'numeric', year: 'numeric' })}`;

  return (
    <div className="booking-modal-overlay">
      <div className="booking-modal">

        {/* Lawyer Info */}
            <div className="lawyer-info-card">
              <div className="lawyer-avatar">
                <img src={avocat.avatarUrl || '/default-avatar.png'} alt={avocat.fullName} />
              </div>

              <div className="lawyer-details">
                <div className="lawyer-name-row">
                  <h3 className="lawyer-name">{avocat.fullName}</h3>
                  {avocat.verified && <span className="lawyer-verified" title="Verified"><AiOutlineCheck /></span>}
                </div>
                <p className="lawyer-specialty">{t(`lawyerListing.specialties.${mapToKey(avocat.specialites, 'specialty')}`, { defaultValue: avocat.specialites })}</p>
                <p className="lawyer-location"><IoLocationSharp style={{ verticalAlign: 'middle' }} /> {t(`lawyerListing.cities.${mapToKey(avocat.ville, 'city')}`, { defaultValue: avocat.ville })}</p>
              </div>

              {onEdit && (
                <div className="lawyer-actions">
                  <button
                    type="button"
                    className="lawyer-edit-btn"
                    onClick={() => onEdit(avocat)}
                    aria-label={`Edit ${avocat.fullName}`}
                  >
                    <AiOutlineEdit style={{ verticalAlign: 'middle', marginRight: 6 }} /> Edit
                  </button>
                </div>
              )}
            </div>

        <form onSubmit={handleSubmit}>
          {/* Date Selection */}
          <div className="section">
            <h4>{t('bookingModal.chooseDate')}</h4>
            
            <div className="calendar-header">
              <button type="button" onClick={handlePrevWeek} className="nav-btn">‹</button>
              <span className="month-year">{weekRange}</span>
              <button type="button" onClick={handleNextWeek} className="nav-btn">›</button>
            </div>

            <div className="calendar-grid">
              {days.map((date, index) => {
                const dateDisplay = getDateDisplay(date);
                const isSelected = selectedDate === formatDate(date);
                const isDisabled = isPastDate(date);
                const isTodayDate = isToday(date);

                return (
                  <div
                    key={index}
                    className={`calendar-day ${isSelected ? 'selected' : ''} ${isDisabled ? 'disabled' : ''} ${isTodayDate ? 'today' : ''}`}
                    onClick={() => handleDateSelect(date)}
                  >
                    <div className="day-name">{dateDisplay.dayName}.</div>
                    <div className="day-number">{dateDisplay.day}</div>
                    <div className="month-name">{dateDisplay.month}</div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Time Selection */}
          {selectedDate && (
            <div className="section">
              <h4>{t('bookingModal.chooseTime')}</h4>
              {loadingSlots ? (
                <div className="loading-slots">{t('bookingModal.loadingSlots')}</div>
              ) : availableSlots.length > 0 ? (
                <div className="time-slots">
                  {(() => {
                    const visibleCount = 8; // show first 2 rows (4 columns)
                    const displayed = showAllSlots ? availableSlots : availableSlots.slice(0, visibleCount);
                    return displayed.map((slot, index) => {
                      const slotDisabled = isSlotInPast(selectedDate, slot.startTime);
                      return (
                        <button
                          key={`${selectedDate}-${slot.startTime}-${index}`}
                          type="button"
                          className={`time-slot ${selectedTime === slot.startTime ? 'selected' : ''} ${slotDisabled ? 'disabled' : ''}`}
                          onClick={() => { if (!slotDisabled) handleTimeSelect(slot.startTime); }}
                          disabled={slotDisabled}
                          title={slotDisabled ? 'This time slot is in the past' : `Choose ${slot.startTime}`}
                        >
                          {slot.startTime} - {slot.endTime}
                        </button>
                      );
                    });
                  })()}
                </div>
              ) : (
                <div className="no-slots">{t('bookingModal.noSlots')}</div>
              )}
              {availableSlots.length > 8 && (
                <button
                  type="button"
                  className="see-more"
                  onClick={() => setShowAllSlots(s => !s)}
                >
                  {showAllSlots ? t('bookingModal.showFewer') : t('bookingModal.showMore')}
                </button>
              )}
            </div>
          )}

          {/* Step 2: Services selection, file upload, notes and review */}
          {currentStep === 2 && (
            <div className="section review-step">
              <h4 style={{ marginTop: 0 }}>Services & Review</h4>

              {/* Services UI */}
              <div className="services-block">
                {servicesList.length === 0 ? (
                  <p className="muted">No predefined services for this lawyer. You may add a note or files below.</p>
                ) : (
                  <div className="services-grid">
                    {servicesList.map((s, idx) => {
                      const isSelected = !!selectedServices.find(x => x.name === s.name && Number(x.price) === Number(s.price));
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => toggleService(s)}
                          className={`service-item ${isSelected ? 'selected' : ''}`}
                          aria-pressed={isSelected}
                        >
                          <div className="service-header">
                            <div className="service-name">{s.name}</div>
                            <div className="service-price">${s.price}</div>
                          </div>
                          {s.description && <div className="service-desc">{s.description}</div>}
                        </button>
                      );
                    })}
                  </div>
                )}
                <div className="total-price">Total: ${totalPrice.toFixed(2)}</div>
              </div>

              {/* File upload */}
              <div className="file-upload-block">
                <label className="file-upload-label booking">
                  <input type="file" onChange={handleFileChange} multiple className="file-input-hidden" />
                  <div className="file-upload-icon"><IoFolderSharp /></div>
                  <div className="file-upload-text">
                    {caseFilesToUpload.length > 0 ? (
                      <div>
                        {caseFilesToUpload.map((f, i) => <div key={i} className="file-name">{f.name} <span className="file-meta">({Math.round(f.size/1024)} KB)</span></div>)}
                      </div>
                    ) : (
                      <div className="file-empty">{t('bookingModal.uploadFiles')}</div>
                    )}
                  </div>
                </label>

                {caseFilesToUpload.length > 0 && (
                  <div style={{ marginTop: 8 }}>
                    <button type="button" onClick={uploadFiles} className="confirm-btn">Upload files</button>
                  </div>
                )}

                {uploadedCaseFiles.length > 0 && (
                  <div style={{ marginTop: 8 }}>
                    <strong>Uploaded:</strong>
                    {uploadedCaseFiles.map((f, i) => <div key={i}><a href={f.url} target="_blank" rel="noreferrer">{f.filename}</a></div>)}
                  </div>
                )}
              </div>

              {/* Notes + Summary */}
              <div className="review-summary" style={{ marginTop: 12 }}>
                <div style={{ marginBottom: 8 }}><strong>Date:</strong> {selectedDate}</div>
                <div style={{ marginBottom: 8 }}><strong>Time:</strong> {selectedTime}</div>
                <div style={{ marginBottom: 8 }}>
                  <strong>Services:</strong>
                  {selectedServices.length === 0 ? <div>None</div> : (
                    <ul>
                      {selectedServices.map((s, i) => <li key={i}>{s.name} — ${s.price}</li>)}
                    </ul>
                  )}
                </div>

                {/* Payment Method Selection */}
                <div style={{ marginBottom: 12, padding: 12, background: 'rgba(207,174,112,0.06)', borderRadius: 8, border: '1px solid rgba(207,174,112,0.2)' }}>
                  <div style={{ fontWeight: 600, marginBottom: 8, color: 'var(--primary-navy)' }}>Payment Information</div>
                  <div style={{ fontSize: 13, color: '#6b7280', marginBottom: 8 }}>
                    <strong>Flexible Payment:</strong> You can pay before, during, or after your consultation. The lawyer can confirm your payment when received.
                  </div>
                  
                  <div style={{ marginBottom: 8 }}>
                    <strong>Preferred Payment Method:</strong>
                  </div>
                  
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                      <input 
                        type="radio" 
                        name="paymentMethod" 
                        value="after_consultation" 
                        checked={paymentMethod === 'after_consultation'} 
                        onChange={e => setPaymentMethod(e.target.value)} 
                      />
                      <span style={{ fontSize: 14 }}>Pay after consultation</span>
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                      <input 
                        type="radio" 
                        name="paymentMethod" 
                        value="in_person" 
                        checked={paymentMethod === 'in_person'} 
                        onChange={e => setPaymentMethod(e.target.value)} 
                      />
                      <span style={{ fontSize: 14 }}>Pay in person</span>
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: 6, cursor: 'pointer' }}>
                      <input 
                        type="radio" 
                        name="paymentMethod" 
                        value="online" 
                        checked={paymentMethod === 'online'} 
                        onChange={e => setPaymentMethod(e.target.value)} 
                      />
                      <span style={{ fontSize: 14 }}>Pay online now</span>
                    </label>
                  </div>
                </div>

                <div style={{ marginBottom: 8 }}>
                  <strong>Notes:</strong>
                  <textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="Add any notes for the lawyer" style={{ width: '100%', minHeight: 80, marginTop: 6 }} />
                </div>

                <div>
                  <strong>Files:</strong>
                  {uploadedCaseFiles.length === 0 ? <div>None</div> : (
                    <div>
                      {uploadedCaseFiles.map((f, i) => (
                        <div key={i}><a href={f.url} target="_blank" rel="noreferrer">{f.filename}</a></div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          <AnimatedErrorBanner message={error ? t(error, { defaultValue: error }) : ''} visible={Boolean(error)} />
          {bookingStatus && <div className="success-message">{bookingStatus}</div>}

          <div className="button-group">
            {currentStep === 1 ? (
              (() => {
                const selectedSlotIsPast = selectedDate ? isSlotInPast(selectedDate, selectedTime) : true;
                return (
                  <>
                    <button
                      type="button"
                      className="confirm-btn"
                      disabled={!selectedDate || !selectedTime || selectedSlotIsPast}
                      onClick={async () => {
                        setError('');
                        // upload files before moving to review
                        try {
                          await uploadFiles();
                          setCurrentStep(2);
                        } catch (err) {
                          console.error('Upload error before review', err);
                          setError(t('bookingModal.uploadFailed'));
                        }
                      }}
                    >
                      {t('bookingModal.nextReview')}
                    </button>
                    <button type="button" onClick={onClose} className="cancel-btn">{t('bookingModal.cancel')}</button>
                  </>
                );
              })()
            ) : (
              <>
                <button
                  type="button"
                  className="confirm-btn"
                  onClick={handleSubmit}
                  disabled={!selectedDate || !selectedTime}
                >
                  {t('bookingModal.confirmBooking')}
                </button>
                <button type="button" onClick={() => setCurrentStep(1)} className="cancel-btn">{t('bookingModal.back')}</button>
              </>
            )}
          </div>
        </form>
      </div>
  {/* styles moved to BookingModal.css to respect theme variables */}
    </div>
  );
};

export default BookingModal;
