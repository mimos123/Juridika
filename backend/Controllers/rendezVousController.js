const LawyerAvailability = require('../Model/LawyerAvailability');
const RendezVous = require('../Model/RendezVous');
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
  const availability = await LawyerAvailability.findOne({ avocatId });
  if (!availability) return [];
  const working = availability.workingHours.find(w => w.day === day);
  if (!working) return [];
  const restPeriods = availability.restPeriods.filter(r => r.day === day);

  let slots = [];
  let start = timeToMinutes(working.start);
  let end = timeToMinutes(working.end);
  const session = 45;
  const gap = 10;

  while (start + session <= end) {
    // Check if slot overlaps with any rest period
    const slotStart = start;
    const slotEnd = start + session;
    const inRest = restPeriods.some(r => {
      const restStart = timeToMinutes(r.start);
      const restEnd = timeToMinutes(r.end);
      return (slotStart < restEnd && slotEnd > restStart);
    });
    if (!inRest) {
      slots.push({
        start: minutesToTime(slotStart),
        end: minutesToTime(slotEnd)
      });
    }
    start += session + gap;
  }
  return slots;
}

// Get available slots for booking
exports.getAvailableSlots = async (req, res) => {
  const { avocatId, day, date } = req.query;
  const slots = await generateSlots(avocatId, day);
  // Get booked or pending slots for this date
  const rendezvous = await RendezVous.find({ avocatId, date: new Date(date), statut: { $in: ['en_attente', 'confirmé'] } });
  const bookedTimes = rendezvous.map(r => r.heure);
  const available = slots.filter(s => !bookedTimes.includes(s.start));
  res.json(available);
};

// Book a slot
exports.bookRendezVous = async (req, res) => {
  const { clientId, avocatId, date, heure, type } = req.body;
  // Check if slot is available
  const existing = await RendezVous.findOne({ avocatId, date: new Date(date), heure, statut: { $in: ['en_attente', 'confirmé'] } });
  if (existing) return res.status(400).json({ message: 'Slot already booked or pending.' });
  // Prevent double booking by client
  const clientDouble = await RendezVous.findOne({ clientId, date: new Date(date), heure, statut: { $in: ['en_attente', 'confirmé'] } });
  if (clientDouble) return res.status(400).json({ message: 'You have already booked this slot.' });
  const rendezvous = new RendezVous({ clientId, avocatId, date: new Date(date), heure, type, statut: 'en_attente' });
  await rendezvous.save();
  // TODO: Notify lawyer
  res.json({ message: 'Booking request submitted.', rendezvous });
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
    const rendezvous = await RendezVous.find({ avocatId }).populate('clientId', 'fullName email phone').lean();
    res.json(rendezvous);
  } catch (error) {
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
