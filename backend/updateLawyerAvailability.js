const mongoose = require('mongoose');
const LawyerAvailability = require('./Model/LawyerAvailability');

// Example: Update working hours and rest periods for a lawyer
async function updateLawyerAvailability(avocatId, workingHours, restPeriods) {
  await mongoose.connect(process.env.MONGO_URI);
  let availability = await LawyerAvailability.findOne({ avocatId });
  if (!availability) {
    availability = new LawyerAvailability({ avocatId, workingHours, restPeriods });
  } else {
    availability.workingHours = workingHours;
    availability.restPeriods = restPeriods;
  }
  await availability.save();
  console.log('Availability updated for lawyer:', avocatId);
  mongoose.disconnect();
}

// Example usage:
// updateLawyerAvailability(
//   'LAWYER_OBJECT_ID',
//   [
//     { day: 'Monday', start: '09:00', end: '17:00' },
//     { day: 'Tuesday', start: '10:00', end: '16:00' }
//   ],
//   [
//     { day: 'Monday', start: '12:00', end: '13:00' }
//   ]
// );

module.exports = { updateLawyerAvailability };
