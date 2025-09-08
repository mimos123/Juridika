require('dotenv').config();
const mongoose = require('mongoose');
const RendezVous = require('../Model/RendezVous');
const Case = require('../Model/Case');

async function seed() {
  try {
    await mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });
    console.log('Connected to MongoDB for seeding');

    const apt = await RendezVous.findOne().lean();
    if (!apt) {
      console.log('No appointment found to base a case on. Aborting.');
      process.exit(1);
    }

    // Check if a case already exists for this appointment
    const existing = await Case.findOne({ appointment: apt._id });
    if (existing) {
      console.log('A case already exists for appointment:', existing._id.toString());
      process.exit(0);
    }

    const newCase = await Case.create({
      title: 'Seeded Test Case',
      description: 'Automatically created test case for dashboard verification',
      state: 'Open',
      files: [],
      lawyer: apt.avocatId,
      client: apt.clientId,
      appointment: apt._id
    });

    console.log('Created test case with id:', newCase._id.toString());
    process.exit(0);
  } catch (err) {
    console.error('Seeding error:', err);
    process.exit(1);
  }
}

seed();
