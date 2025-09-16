const mongoose = require('mongoose');
const Avocat = require('../Model/Avocat');
require('dotenv').config();

// Default working hours: 8 AM to 5 PM, Monday to Friday
const defaultWorkingHours = [
  { day: 'Monday', start: '08:00', end: '17:00' },
  { day: 'Tuesday', start: '08:00', end: '17:00' },
  { day: 'Wednesday', start: '08:00', end: '17:00' },
  { day: 'Thursday', start: '08:00', end: '17:00' },
  { day: 'Friday', start: '08:00', end: '17:00' }
];

async function setDefaultWorkingHours() {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB:', process.env.MONGO_URI);

    // Find lawyers with empty or missing workingHours
    const lawyers = await Avocat.find({
      $or: [
        { workingHours: { $exists: false } },
        { workingHours: { $size: 0 } },
        { workingHours: null }
      ]
    });

    console.log(`Found ${lawyers.length} lawyers without working hours`);

    if (lawyers.length === 0) {
      console.log('All lawyers already have working hours set.');
      process.exit(0);
    }

    // Update each lawyer with default working hours
    for (const lawyer of lawyers) {
      await Avocat.updateOne(
        { _id: lawyer._id },
        { $set: { workingHours: defaultWorkingHours } }
      );
      console.log(`Updated working hours for ${lawyer.fullName} (${lawyer.email})`);
    }

    console.log(`\nSuccessfully updated ${lawyers.length} lawyers with default working hours (8 AM - 5 PM, Monday-Friday)`);
    
    // Verify the updates
    const updatedCount = await Avocat.countDocuments({
      workingHours: { $exists: true, $ne: [], $ne: null }
    });
    console.log(`Total lawyers with working hours: ${updatedCount}`);

  } catch (error) {
    console.error('Error setting default working hours:', error);
  } finally {
    await mongoose.connection.close();
    console.log('MongoDB connection closed');
  }
}

setDefaultWorkingHours();