import React, { useState, useEffect } from 'react';
import { rendezVousAPI } from '../services/api';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';

const BookingModal = ({ avocat, open, onClose }) => {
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
      setSelectedDate('');
      setSelectedTime('');
      setError('');
      setBookingStatus('');
      setCurrentMonth(new Date());
      setAvailableSlots([]);
      setLoadingSlots(false);
    }
  }, [open]);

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

      const response = await rendezVousAPI.bookRendezVous({
        clientId,
        avocatId: avocat._id,
        date: selectedDate,
        heure: selectedTime,
        type: 'visio' // Default to visio, you can add a selector for this
      });
      
      console.log('✅ Booking response:', response.data);
      setBookingStatus('Appointment successfully booked!');
      setSelectedDate('');
      setSelectedTime('');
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
        <div className="lawyer-info">
          <div className="lawyer-avatar">
            <img src={avocat.avatarUrl || '/default-avatar.png'} alt={avocat.fullName} />
          </div>
          <div className="lawyer-details">
            <h3>{avocat.fullName}</h3>
            <p>{avocat.specialites}</p>
            <p>📍 {avocat.ville}</p>
          </div>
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
                  {availableSlots.map((slot, index) => (
                    <button
                      key={`${selectedDate}-${slot.startTime}`} // Unique key to force re-render
                      type="button"
                      className={`time-slot ${selectedTime === slot.startTime ? 'selected' : ''}`}
                      onClick={() => handleTimeSelect(slot.startTime)}
                    >
                      {slot.startTime} - {slot.endTime}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="no-slots">No available time slots for this date.</div>
              )}
              <button type="button" className="see-more">See more schedules</button>
            </div>
          )}

          {error && <div className="error-message">{error}</div>}
          {bookingStatus && <div className="success-message">{bookingStatus}</div>}

          <div className="button-group">
            <button type="submit" className="confirm-btn" disabled={!selectedDate || !selectedTime}>
              Confirm Booking
            </button>
            <button type="button" onClick={onClose} className="cancel-btn">Cancel</button>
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
        .lawyer-info {
          display: flex;
          align-items: center;
          background: #0ea5e9;
          color: white;
          padding: 16px;
          border-radius: 12px;
          margin-bottom: 24px;
        }
        .lawyer-avatar {
          width: 60px;
          height: 60px;
          border-radius: 50%;
          overflow: hidden;
          margin-right: 16px;
        }
        .lawyer-avatar img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }
        .lawyer-details h3 {
          margin: 0 0 4px 0;
          font-size: 18px;
          font-weight: 600;
        }
        .lawyer-details p {
          margin: 0;
          font-size: 14px;
          opacity: 0.9;
        }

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
        .time-slot:hover {
          border-color: #3b82f6;
        }
        .time-slot.selected {
          background: #3b82f6;
          color: white;
          border-color: #3b82f6;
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
