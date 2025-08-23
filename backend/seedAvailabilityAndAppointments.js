require('dotenv').config();
const mongoose = require('mongoose');
const LawyerAvailability = require('./Model/LawyerAvailability');
const Avocat = require('./Model/Avocat');
const RendezVous = require('./Model/RendezVous');

async function seedAvailabilityAndAppointments() {
  await mongoose.connect(process.env.MONGO_URI);

  // Find one lawyer
  const avocat = await Avocat.findOne({ verified: true });
  if (!avocat) {
    console.log('No verified lawyer found.');
    return;
  }

  // Create lawyer availability
  let availability = await LawyerAvailability.findOne({ avocatId: avocat._id });
  if (!availability) {
    availability = new LawyerAvailability({
      avocatId: avocat._id,
      workingHours: [
        { day: 'Monday', start: '09:00', end: '17:00' },
        { day: 'Tuesday', start: '09:00', end: '17:00' },
        { day: 'Wednesday', start: '09:00', end: '17:00' },
        { day: 'Thursday', start: '09:00', end: '17:00' },
        { day: 'Friday', start: '09:00', end: '17:00' }
      ],
      restPeriods: [
        { day: 'Monday', start: '12:00', end: '13:00' },
        { day: 'Tuesday', start: '12:00', end: '13:00' }
      ]
    });
    await availability.save();
    console.log('Lawyer availability seeded.');
  }

  // Create a test appointment
  const testDate = new Date();
  testDate.setHours(0,0,0,0);
  const existing = await RendezVous.findOne({ avocatId: avocat._id, date: testDate, heure: '09:00' });
  if (!existing) {
    const rendezvous = new RendezVous({
      clientId: avocat._id, // For test, use lawyer as client
      avocatId: avocat._id,
      date: testDate,
      heure: '09:00',
      type: 'visio',
      statut: 'en_attente'
    });
    await rendezvous.save();
    console.log('Test appointment seeded.');
  }

  mongoose.disconnect();
}

seedAvailabilityAndAppointments();
