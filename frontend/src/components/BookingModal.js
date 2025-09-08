import React, { useState, useEffect } from 'react';
import { rendezVousAPI } from '../services/api';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';

const BookingModal = ({ avocat, open, onClose, onEdit, mode = 'book', existingAppointment = null, onRescheduled }) => {
  const { user } = useAuth();
  
  // Also check localStorage directly in case of sync issues
  const storedUser = JSON.parse(localStorage.getItem('user') || '{}');
  const currentUser = user || storedUser;
  
  // Debug user object
  console.log('🔍 User from context:', user);
  console.log('🔍 User from localStorage:', storedUser);
  console.log('🔍 Current user:', currentUser);
  console.log('🔍 User._id:', currentUser?._id);
  console.log('🔍 User.id:', currentUser?.id);
  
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

  // Debug logging for authentication
  useEffect(() => {
    console.log('🔍 BookingModal Auth State:', {
      user,
      isSignedIn,
      userId: user?._id,
      userType: user?.type,
      userRole: user?.role
    });
  }, [user, isSignedIn]);

  useEffect(() => {
    if (open) {
  setSelectedDate(existingAppointment && mode === 'reschedule' ? (existingAppointment.date ? new Date(existingAppointment.date).toISOString().split('T')[0] : '') : '');
  setSelectedTime(existingAppointment && mode === 'reschedule' ? (existingAppointment.heure || '') : '');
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
      
      console.log('🔍 Fetching slots for:', {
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
          console.log('✅ Slots response:', response.data);
          if (response.data && Array.isArray(response.data)) {
            setAvailableSlots(response.data);
          } else {
            setAvailableSlots([]);
          }
        })
        .catch(error => {
          console.error('❌ Error fetching available slots:', error);
          console.error('❌ Error response:', error.response?.data);
          console.error('❌ Error status:', error.response?.status);
          setAvailableSlots([]);
          setError('Error loading available time slots. Please try again.');
        })
        .finally(() => {
          setLoadingSlots(false);
        });
    } else {
      setAvailableSlots([]);
      setLoadingSlots(false);
    }
  }, [selectedDate, avocat]);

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
    const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'];
    
    return {
      dayName: dayNames[date.getDay()].substring(0, 3),
      day: date.getDate(),
      month: monthNames[date.getMonth()].substring(0, 3)
    };
  };

  const isToday = (date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const isPastDate = (date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return date < today;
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
      setError('Please select a date and time slot.');
      return;
    }

    try {
      // Get client ID - try both _id and id fields from both sources
      const clientId = currentUser?._id || currentUser?.id;
      
      console.log('🔍 Attempting booking with clientId:', clientId);
      console.log('🔍 Current user object:', currentUser);
      
      // If user is not signed in, they need to provide client info
      if (!clientId) {
        setError('Please sign in to book an appointment.');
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

        setBookingStatus('Appointment updated (UI only)');
        setSelectedDate('');
        setSelectedTime('');
        setCurrentStep(1);
        // clear selections after slight delay so user sees success message
        setTimeout(() => {
          setSelectedServices([]);
          setUploadedCaseFiles([]);
          setNotes('');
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
        notes
      });
      
      console.log('✅ Booking response:', response.data);
      setBookingStatus('Appointment successfully booked!');
      setSelectedDate('');
      setSelectedTime('');
      setCurrentStep(1);
      // clear selections after slight delay so user sees success message
      setTimeout(() => {
        setSelectedServices([]);
        setUploadedCaseFiles([]);
        setNotes('');
        if (mode === 'reschedule' && onRescheduled) onRescheduled(response.data?.rendezvous || response.data || {});
        onClose();
      }, 900);
    } catch (err) {
      console.error('❌ Booking error:', err);
      console.error('❌ Error response:', err.response?.data);
      console.error('❌ Error status:', err.response?.status);
      setError(`Booking failed: ${err.response?.data?.message || err.message}`);
    }
  };

  if (!open) return null;

  const days = getDaysInWeek(currentMonth);
  const weekRange = `${days[0].toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${days[6].toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;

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
                  {avocat.verified && <span className="lawyer-verified" title="Verified">✓</span>}
                </div>
                <p className="lawyer-specialty">{avocat.specialites}</p>
                <p className="lawyer-location">📍 {avocat.ville}</p>
              </div>

              {onEdit && (
                <div className="lawyer-actions">
                  <button
                    type="button"
                    className="lawyer-edit-btn"
                    onClick={() => onEdit(avocat)}
                    aria-label={`Edit ${avocat.fullName}`}
                  >
                    ✏️ Edit
                  </button>
                </div>
              )}
            </div>

        <form onSubmit={handleSubmit}>
          {/* Date Selection */}
          <div className="section">
            <h4>Please choose the date of the appointment</h4>
            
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
              <h4>Please choose the appointment time</h4>
              {loadingSlots ? (
                <div className="loading-slots">Loading available slots...</div>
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
                <div className="no-slots">No available time slots for this date.</div>
              )}
              {availableSlots.length > 8 && (
                <button
                  type="button"
                  className="see-more"
                  onClick={() => setShowAllSlots(s => !s)}
                >
                  {showAllSlots ? 'Show fewer schedules' : 'See more schedules'}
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
                  <div className="file-upload-icon">📁</div>
                  <div className="file-upload-text">
                    {caseFilesToUpload.length > 0 ? (
                      <div>
                        {caseFilesToUpload.map((f, i) => <div key={i} className="file-name">{f.name} <span className="file-meta">({Math.round(f.size/1024)} KB)</span></div>)}
                      </div>
                    ) : (
                      <div className="file-empty">Click to add files • PDF, JPG, PNG</div>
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

          {error && <div className="error-message">{error}</div>}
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
                          setError('Failed to upload files. Please try again.');
                        }
                      }}
                    >
                      Next: Review
                    </button>
                    <button type="button" onClick={onClose} className="cancel-btn">Cancel</button>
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
                  Confirm Booking
                </button>
                <button type="button" onClick={() => setCurrentStep(1)} className="cancel-btn">Back</button>
              </>
            )}
          </div>
        </form>
      </div>
      <style>{`
        .booking-modal-overlay {
          position: fixed;
          top: 0; 
          left: 0; 
          right: 0; 
          bottom: 0;
          background: rgba(0,0,0,0.5);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 9999;
          overflow-y: auto;
        }
        .booking-modal {
          background: white;
          padding: 24px;
          border-radius: 16px;
          box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
          min-width: 500px;
          max-width: 600px;
          width: 90%;
          max-height: 90vh;
          overflow-y: auto;
        }

        /* Progress Bar */
        .progress-bar {
          display: flex;
          justify-content: space-between;
          margin-bottom: 24px;
          position: relative;
        }
        .progress-bar::before {
          content: '';
          position: absolute;
          top: 15px;
          left: 0;
          right: 0;
          height: 2px;
          background: #e5e7eb;
          z-index: 1;
        }
        .progress-bar::after {
          content: '';
          position: absolute;
          top: 15px;
          left: 0;
          width: 25%;
          height: 2px;
          background: #fbbf24;
          z-index: 2;
        }
        .progress-step {
          display: flex;
          flex-direction: column;
          align-items: center;
          position: relative;
          z-index: 3;
        }
        .step-circle {
          width: 30px;
          height: 30px;
          border-radius: 50%;
          background: #e5e7eb;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 600;
          font-size: 14px;
          margin-bottom: 8px;
        }
        .progress-step.active .step-circle {
          background: #fbbf24;
          color: white;
        }
        .progress-step span {
          font-size: 12px;
          color: #6b7280;
        }

        /* Lawyer Info */
        .lawyer-info-card {
          display: flex;
          align-items: center;
          gap: 16px;
          background: linear-gradient(90deg, #06b6d4 0%, #0ea5e9 100%);
          color: white;
          padding: 12px 16px;
          border-radius: 12px;
          margin-bottom: 24px;
        }
        .lawyer-avatar {
          width: 56px;
          height: 56px;
          border-radius: 50%;
          overflow: hidden;
          flex: 0 0 56px;
          border: 2px solid rgba(255,255,255,0.12);
          box-shadow: 0 6px 18px rgba(0,0,0,0.08);
        }
        .lawyer-avatar img { width:100%; height:100%; object-fit:cover; display:block }
        .lawyer-details { flex: 1; }
        .lawyer-name-row { display:flex; align-items:center; gap:8px }
        .lawyer-name { margin:0; font-size:16px; font-weight:700 }
        .lawyer-verified { background: rgba(0,0,0,0.15); padding:4px 8px; border-radius:999px; font-size:13px }
        .lawyer-specialty, .lawyer-location { margin:0; font-size:13px; opacity:0.95 }
        .lawyer-actions { margin-left:8px }
        .lawyer-edit-btn { background: rgba(255,255,255,0.12); border:none; color:white; padding:8px 10px; border-radius:8px; cursor:pointer; font-weight:700 }
        .lawyer-edit-btn:hover { background: rgba(255,255,255,0.18) }

        /* Section */
        .section {
          margin-bottom: 24px;
        }
        .section h4 {
          text-align: center;
          font-size: 18px;
          font-weight: 600;
          color: #1f2937;
          margin-bottom: 20px;
        }

        /* Calendar */
        .calendar-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
        }
        .nav-btn {
          background: none;
          border: none;
          font-size: 24px;
          cursor: pointer;
          padding: 8px;
          border-radius: 4px;
        }
        .nav-btn:hover {
          background: #f3f4f6;
        }
        .month-year {
          font-size: 18px;
          font-weight: 600;
        }
        .calendar-grid {
          display: grid;
          grid-template-columns: repeat(7, 1fr);
          gap: 8px;
        }
        .calendar-day {
          padding: 12px 8px;
          text-align: center;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.2s;
          border: 1px solid transparent;
        }
        .calendar-day:not(.empty):not(.disabled):hover {
          background: #f3f4f6;
        }
        .calendar-day.selected {
          background: #0ea5e9;
          color: white;
        }
        .calendar-day.today {
          background: #0ea5e9;
          color: white;
        }
        .calendar-day.disabled {
          opacity: 0.3;
          cursor: not-allowed;
        }
        .calendar-day.empty {
          cursor: default;
        }
        .day-name {
          font-size: 12px;
          margin-bottom: 2px;
        }
        .day-number {
          font-size: 18px;
          font-weight: 600;
          margin-bottom: 2px;
        }
        .month-name {
          font-size: 12px;
        }

        /* Time Slots */
        .time-slots {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 12px;
          margin-bottom: 16px;
        }
        .time-slot {
          padding: 12px;
          border: 1px solid #d1d5db;
          border-radius: 8px;
          background: white;
          cursor: pointer;
          transition: all 0.2s;
          font-size: 14px;
        }
        .time-slot:not(.disabled):hover {
          border-color: #3b82f6;
        }
        .time-slot.selected {
          background: #3b82f6;
          color: white;
          border-color: #3b82f6;
        }
        /* Match the disabled date appearance: muted / gray and not interactive */
        .time-slot.disabled {
          opacity: 0.3;
          cursor: not-allowed;
          background: transparent;
          border-color: transparent;
          color: #6b7280; /* muted gray text similar to the calendar date */
        }
        .see-more {
          width: 100%;
          padding: 12px;
          background: none;
          border: none;
          color: #3b82f6;
          cursor: pointer;
          font-size: 14px;
        }

  .service-item { background: white }
  .service-item.selected { border-color: #3b82f6; box-shadow: 0 8px 24px rgba(59,130,246,0.08) }
  .services-grid { display:grid; grid-template-columns: repeat(auto-fit,minmax(160px,1fr)); gap:12px; }
  .service-item { padding:12px; border-radius:8px; border:1px solid #e5e7eb; text-align:left; cursor:pointer; display:flex; flex-direction:column; gap:8px; }
  .service-header { display:flex; justify-content:space-between; align-items:center; gap:8px }
  .service-name { font-weight:700 }
  .service-price { font-weight:800 }
  .service-desc { color:#6b7280; font-size:13px }
  .total-price { margin-top:12px; text-align:right; font-weight:800 }

  .file-upload-block { margin-top:12px }
  .file-upload-label.booking { display:flex; gap:12px; align-items:center; padding:12px; border-radius:8px; border:1px dashed #e6eef5; cursor:pointer; background:#fbfdff }
  .file-name { font-size:13px }
  .file-meta { font-size:12px; color:#6b7280; margin-left:6px }

  .review-step { background:#f8fafc; padding:12px; border-radius:8px }

        /* Loading and Empty States */
        .loading-slots {
          text-align: center;
          padding: 20px;
          color: #6b7280;
          font-style: italic;
        }
        .no-slots {
          text-align: center;
          padding: 20px;
          color: #6b7280;
          background: #f9fafb;
          border-radius: 8px;
          margin-bottom: 16px;
        }

        /* Messages */
        .error-message {
          background: #fef2f2;
          border: 1px solid #fecaca;
          color: #dc2626;
          padding: 12px 16px;
          border-radius: 8px;
          font-size: 14px;
          margin-bottom: 20px;
        }
        .success-message {
          background: #f0fdf4;
          border: 1px solid #bbf7d0;
          color: #166534;
          padding: 12px 16px;
          border-radius: 8px;
          font-size: 14px;
          margin-bottom: 20px;
        }

        /* Buttons */
        .button-group {
          display: flex;
          gap: 12px;
        }
        .confirm-btn {
          flex: 1;
          background: #3b82f6;
          color: white;
          border: none;
          padding: 12px 24px;
          border-radius: 8px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: background-color 0.2s;
        }
        .confirm-btn:hover:not(:disabled) {
          background: #2563eb;
        }
        .confirm-btn:disabled {
          background: #9ca3af;
          cursor: not-allowed;
          opacity: 0.8;
        }
        .cancel-btn {
          flex: 1;
          background: #f3f4f6;
          color: #374151;
          border: none;
          padding: 12px 24px;
          border-radius: 8px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: background-color 0.2s;
        }
        .cancel-btn:hover {
          background: #e5e7eb;
        }
      `}</style>
    </div>
  );
};

export default BookingModal;
