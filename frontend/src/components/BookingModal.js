import React, { useState, useEffect } from 'react';
import { rendezVousAPI } from '../services/rendezVousApi';
import { useAuth } from '../contexts/AuthContext';

const BookingModal = ({ avocat, open, onClose }) => {
  const { user } = useAuth();
  const isSignedIn = !!user?._id;
  const [clientName, setClientName] = useState(user?.fullName || '');
  const [clientEmail, setClientEmail] = useState(user?.email || '');
  const [clientPhone, setClientPhone] = useState(user?.phone || '');
  const [date, setDate] = useState('');
  const [slots, setSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [type, setType] = useState('visio');
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [bookingStatus, setBookingStatus] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (date && avocat?._id) {
      setLoadingSlots(true);
      rendezVousAPI.getAvailableSlots(avocat._id, new Date(date).toLocaleDateString('en-US', { weekday: 'long' }), date)
        .then(res => setSlots(res.data))
        .catch(() => setSlots([]))
        .finally(() => setLoadingSlots(false));
    } else {
      setSlots([]);
    }
  }, [date, avocat]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBookingStatus('');
    if (!date || !selectedSlot || !type) {
      setError('Please select date, slot, and type.');
      return;
    }
    try {
      let clientId;
      if (isSignedIn) {
        clientId = user._id;
      } else {
        if (!clientName || !clientEmail || !clientPhone) {
          setError('Please fill all fields.');
          return;
        }
        // For non-registered clients, create a temporary client record
        const clientRes = await fetch('http://localhost:4000/api/client/guest', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ fullName: clientName, email: clientEmail, phone: clientPhone })
        });
        const clientData = await clientRes.json();
        if (!clientRes.ok || !clientData._id) throw new Error('Failed to create guest client');
        clientId = clientData._id;
      }
      // Book rendezvous
      await rendezVousAPI.bookRendezVous({
        clientId,
        avocatId: avocat._id,
        date,
        heure: selectedSlot,
        type
      });
      setBookingStatus('Appointment request sent! You will be notified by email.');
    } catch (err) {
      setError('Booking failed. Please try again.');
    }
  };

  if (!open) return null;

  return (
    <div className="booking-modal-overlay">
      <div className="booking-modal">
        <h2>Book Appointment with {avocat.fullName}</h2>
        <form onSubmit={handleSubmit}>
          {!isSignedIn && (
            <>
              <input type="text" placeholder="Your Name" value={clientName} onChange={e => setClientName(e.target.value)} required />
              <input type="email" placeholder="Your Email" value={clientEmail} onChange={e => setClientEmail(e.target.value)} required />
              <input type="text" placeholder="Your Phone" value={clientPhone} onChange={e => setClientPhone(e.target.value)} required />
            </>
          )}
          <input type="date" value={date} onChange={e => setDate(e.target.value)} required />
          {loadingSlots ? <div>Loading slots...</div> : (
            <select value={selectedSlot} onChange={e => setSelectedSlot(e.target.value)} required>
              <option value="">Select Time Slot</option>
              {slots.map(slot => (
                <option key={slot.start} value={slot.start}>{slot.start} - {slot.end}</option>
              ))}
            </select>
          )}
          <select value={type} onChange={e => setType(e.target.value)} required>
            <option value="visio">Visio</option>
            <option value="physique">Physique</option>
          </select>
          {error && <div className="error-message">{error}</div>}
          {bookingStatus && <div className="success-message">{bookingStatus}</div>}
          <button type="submit">Book Appointment</button>
          <button type="button" onClick={onClose} className="close-btn">Cancel</button>
          {!isSignedIn && (
            <div style={{ marginTop: '12px', textAlign: 'center' }}>
              <span>Want to create an account? <a href="/signup" style={{ color: '#3182ce', textDecoration: 'underline' }}>Sign up here</a></span>
            </div>
          )}
        </form>
      </div>
      <style>{`
        .booking-modal-overlay {
          position: fixed;
          top: 0; left: 0; right: 0; bottom: 0;
          background: rgba(0,0,0,0.3);
          display: flex;
          align-items: center;
          justify-content: center;
          z-index: 9999;
        }
        .booking-modal {
          background: #fff;
          padding: 32px;
          border-radius: 12px;
          box-shadow: 0 8px 32px rgba(49,130,206,0.15);
          min-width: 350px;
        }
        .booking-modal h2 {
          margin-bottom: 18px;
        }
        .booking-modal form {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .booking-modal input, .booking-modal select {
          padding: 10px;
          border-radius: 6px;
          border: 1px solid #e2e8f0;
          font-size: 15px;
        }
        .booking-modal button {
          padding: 10px 0;
          border-radius: 6px;
          border: none;
          background: #3182ce;
          color: #fff;
          font-weight: 600;
          cursor: pointer;
          margin-top: 8px;
        }
        .booking-modal .close-btn {
          background: #e2e8f0;
          color: #374151;
        }
        .error-message {
          color: #e53e3e;
          font-size: 14px;
        }
        .success-message {
          color: #38a169;
          font-size: 14px;
        }
      `}</style>
    </div>
  );
};

export default BookingModal;
