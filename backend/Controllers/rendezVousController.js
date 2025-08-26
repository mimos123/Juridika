const RendezVous = require('../Model/RendezVous');
const Avocat = require('../Model/Avocat');
const mongoose = require('mongoose');

// Helper to convert time string to minutes
function timeToMinutes(time) {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

// Helper to convert minutes to time string
function minutesToTime(minutes) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
}

// Generate slots for a given day
async function generateSlots(avocatId, day) {
  const avocat = await Avocat.findById(avocatId);
  if (!avocat || !avocat.workingHours) return [];

  // Find working hours for the specific day
  const workingDay = avocat.workingHours.find(
    wh => wh.day.toLowerCase() === day.toLowerCase()
  );
  
  if (!workingDay) return [];

  const slots = [];
  const startMinutes = timeToMinutes(workingDay.start);
  const endMinutes = timeToMinutes(workingDay.end);
  
  // Generate 30-minute slots
  for (let time = startMinutes; time < endMinutes; time += 30) {
    const startTime = minutesToTime(time);
    const endTime = minutesToTime(time + 30);
    
    if (time + 30 <= endMinutes) {
      slots.push({
        startTime,
        endTime
      });
    }
  }

  return slots;
}

// Get available slots for booking
exports.getAvailableSlots = async (req, res) => {
  try {
    const { avocatId, day, date } = req.query;
    
    if (!avocatId || !day || !date) {
      return res.status(400).json({ message: 'Missing required parameters: avocatId, day, date' });
    }

    // Validate and parse date
    const appointmentDate = new Date(date);
    if (isNaN(appointmentDate.getTime())) {
      return res.status(400).json({ message: 'Invalid date format' });
    }

    // Generate all possible slots for this day
    const slots = await generateSlots(avocatId, day);
    
    if (slots.length === 0) {
      return res.json([]);
    }
    
    // Get booked or pending slots for this specific date
    const rendezvous = await RendezVous.find({ 
      avocatId, 
      date: appointmentDate, 
      statut: { $in: ['en_attente', 'confirmé'] } 
    });
    
    // Extract the booked time slots
    const bookedTimes = rendezvous.map(r => r.heure);
    
    // Filter out booked slots, only return available ones
    const availableSlots = slots.filter(slot => !bookedTimes.includes(slot.startTime));
    
    res.json(availableSlots);
  } catch (error) {
    console.error('Error getting available slots:', error);
    res.status(500).json({ message: 'Failed to get available slots', error: error.message });
  }
};

// Book a slot
exports.bookRendezVous = async (req, res) => {
  try {
    const { clientId, avocatId, date, heure, type } = req.body;
    
    // Validate required fields
    if (!clientId || !avocatId || !date || !heure || !type) {
      return res.status(400).json({ 
        message: 'All fields are required: clientId, avocatId, date, heure, type' 
      });
    }

    // Validate and parse date
    const appointmentDate = new Date(date);
    if (isNaN(appointmentDate.getTime())) {
      return res.status(400).json({ message: 'Invalid date format' });
    }

    // Check if slot is available
    const existing = await RendezVous.findOne({ 
      avocatId, 
      date: appointmentDate, 
      heure, 
      statut: { $in: ['en_attente', 'confirmé'] } 
    });
    
    if (existing) {
      return res.status(400).json({ message: 'Slot already booked or pending.' });
    }
    
    // Prevent double booking by client
    const clientDouble = await RendezVous.findOne({ 
      clientId, 
      date: appointmentDate, 
      heure, 
      statut: { $in: ['en_attente', 'confirmé'] } 
    });
    
    if (clientDouble) {
      return res.status(400).json({ message: 'You have already booked this slot.' });
    }
    
    // Create new appointment
    const rendezvous = new RendezVous({ 
      clientId, 
      avocatId, 
      date: appointmentDate, 
      heure, 
      type, 
      statut: 'en_attente' 
    });
    
    await rendezvous.save();
    
    res.json({ message: 'Booking request submitted.', rendezvous });
  } catch (error) {
    console.error('Error booking appointment:', error);
    res.status(500).json({ message: 'Failed to book appointment', error: error.message });
  }
};

// Lawyer approves booking
exports.approveRendezVous = async (req, res) => {
  const { id } = req.params;
  const rendezvous = await RendezVous.findById(id);
  if (!rendezvous || rendezvous.statut !== 'en_attente') return res.status(404).json({ message: 'Booking not found or not pending.' });
  rendezvous.statut = 'confirmé';
  await rendezvous.save();
  // TODO: Notify client
  res.json({ message: 'Booking approved.', rendezvous });
};

// Lawyer rejects booking
exports.rejectRendezVous = async (req, res) => {
  const { id } = req.params;
  const rendezvous = await RendezVous.findById(id);
  if (!rendezvous || rendezvous.statut !== 'en_attente') return res.status(404).json({ message: 'Booking not found or not pending.' });
  rendezvous.statut = 'annulé';
  await rendezvous.save();
  // TODO: Notify client
  res.json({ message: 'Booking rejected.', rendezvous });
};

// Get all rendezvous for a lawyer
exports.getLawyerRendezVous = async (req, res) => {
  try {
    const { avocatId } = req.query;
    
    console.log('🔍 Getting lawyer appointments for avocatId:', avocatId);
    
    if (!avocatId) {
      return res.status(400).json({ message: 'avocatId is required' });
    }
    
    const rendezvous = await RendezVous.find({ avocatId }).populate('clientId', 'fullName email phone').lean();
    
    console.log('✅ Found appointments:', rendezvous.length);
    console.log('📋 Appointments data:', rendezvous);
    
    res.json(rendezvous);
  } catch (error) {
    console.error('❌ Error fetching lawyer appointments:', error);
    res.status(500).json({ message: 'Failed to fetch appointments', error: error.message });
  }
};

// Get all rendezvous for a client
exports.getClientRendezVous = async (req, res) => {
  try {
    const { clientId } = req.query;
    const rendezvous = await RendezVous.find({ clientId }).populate('avocatId', 'fullName email phone').lean();
    res.json(rendezvous);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch appointments', error: error.message });
  }
};
