require('dotenv').config();
const mongoose = require('mongoose');
const Avocat = require('./Model/Avocat');
const RendezVous = require('./Model/RendezVous');

async function seedAvailabilityAndAppointments() {
  await mongoose.connect(process.env.MONGO_URI);

  // Find one verified lawyer, or create a test one if none exists
  let avocat = await Avocat.findOne({ verified: true });
  if (!avocat) {
    console.log('No verified lawyer found — creating a test avocat.');
    avocat = new Avocat({
      fullName: 'Test Lawyer',
      email: 'test.lawyer@example.com',
      password: 'password',
      ville: 'Test City',
      specialites: 'Droit civil',
      diplome: 'Licence',
      verified: true,
      workingHours: []
    });
    await avocat.save();
    console.log('Test avocat created:', avocat._id);
  }

  // Ensure avocat has working hours set (Avocat schema stores them inline)
  if (!avocat.workingHours || avocat.workingHours.length === 0) {
    avocat.workingHours = [
      { day: 'Monday', start: '09:00', end: '17:00' },
      { day: 'Tuesday', start: '09:00', end: '17:00' },
      { day: 'Wednesday', start: '09:00', end: '17:00' },
      { day: 'Thursday', start: '09:00', end: '17:00' },
      { day: 'Friday', start: '09:00', end: '17:00' }
    ];
    await avocat.save();
    console.log('Avocat working hours set.');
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

  // Also seed a confirmed appointment to test filtering of confirmed slots
  const confirmedExists = await RendezVous.findOne({ avocatId: avocat._id, date: testDate, heure: '09:30' });
  if (!confirmedExists) {
    const confirmed = new RendezVous({
      clientId: avocat._id,
      avocatId: avocat._id,
      date: testDate,
      heure: '09:30',
      type: 'physique',
      statut: 'confirmé'
    });
    await confirmed.save();
    console.log('Confirmed test appointment seeded.');
  }

  mongoose.disconnect();
}

seedAvailabilityAndAppointments();
