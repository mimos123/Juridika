require('dotenv').config();
const mongoose = require('mongoose');
const Avocat = require('./Model/Avocat');

async function updateLawyerWorkingHours() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Get all lawyers
    const lawyers = await Avocat.find({});
    console.log(`Found ${lawyers.length} lawyers`);

    // Example working hours patterns
    const workingHoursPatterns = [
      {
        // Pattern 1: Early bird lawyer (8:30 - 16:30)
        pattern: [
          { day: 'Monday', start: '08:30', end: '16:30' },
          { day: 'Tuesday', start: '08:30', end: '16:30' },
          { day: 'Wednesday', start: '08:30', end: '16:30' },
          { day: 'Thursday', start: '08:30', end: '16:30' },
          { day: 'Friday', start: '08:30', end: '16:30' },
          { day: 'Saturday', start: '09:00', end: '13:00' }
        ]
      },
      {
        // Pattern 2: Standard hours (9:00 - 17:00)
        pattern: [
          { day: 'Monday', start: '09:00', end: '17:00' },
          { day: 'Tuesday', start: '09:00', end: '17:00' },
          { day: 'Wednesday', start: '09:00', end: '17:00' },
          { day: 'Thursday', start: '09:00', end: '17:00' },
          { day: 'Friday', start: '09:00', end: '17:00' }
        ]
      },
      {
        // Pattern 3: Late hours (10:00 - 18:30)
        pattern: [
          { day: 'Monday', start: '10:00', end: '18:30' },
          { day: 'Tuesday', start: '10:00', end: '18:30' },
          { day: 'Wednesday', start: '10:00', end: '18:30' },
          { day: 'Thursday', start: '10:00', end: '18:30' },
          { day: 'Friday', start: '10:00', end: '18:30' },
          { day: 'Saturday', start: '10:00', end: '14:30' }
        ]
      },
      {
        // Pattern 4: Split shift (8:00-12:00, 14:00-18:00)
        pattern: [
          { day: 'Monday', start: '08:00', end: '12:00' },
          { day: 'Monday', start: '14:00', end: '18:00' },
          { day: 'Tuesday', start: '08:00', end: '12:00' },
          { day: 'Tuesday', start: '14:00', end: '18:00' },
          { day: 'Wednesday', start: '08:00', end: '12:00' },
          { day: 'Wednesday', start: '14:00', end: '18:00' },
          { day: 'Thursday', start: '08:00', end: '12:00' },
          { day: 'Thursday', start: '14:00', end: '18:00' },
          { day: 'Friday', start: '08:00', end: '12:00' },
          { day: 'Friday', start: '14:00', end: '18:00' }
        ]
      }
    ];

    // Update each lawyer with a different working hours pattern
    for (let i = 0; i < lawyers.length; i++) {
      const lawyer = lawyers[i];
      const patternIndex = i % workingHoursPatterns.length;
      const selectedPattern = workingHoursPatterns[patternIndex];

      // Update only the workingHours field using updateOne to avoid validation issues
      await Avocat.updateOne(
        { _id: lawyer._id },
        { $set: { workingHours: selectedPattern.pattern } },
        { runValidators: false } // Skip validation to avoid issues with existing data
      );

      console.log(`Updated ${lawyer.fullName} with pattern ${patternIndex + 1}:`);
      selectedPattern.pattern.forEach(wh => {
        console.log(`  ${wh.day}: ${wh.start} - ${wh.end}`);
      });
      console.log('');
    }

    console.log('✅ All lawyers updated with diverse working hours!');
    
  } catch (error) {
    console.error('Error updating working hours:', error);
  } finally {
    await mongoose.connection.close();
    console.log('Database connection closed');
  }
}

// Run the script
updateLawyerWorkingHours();