const mongoose = require('mongoose');
const { Schema } = mongoose;

const LawyerAvailabilitySchema = new Schema({
  avocatId: {
    type: Schema.Types.ObjectId,
    ref: 'Avocat',
    required: true
  },
  workingHours: [{
    day: { type: String, required: true }, // e.g., 'Monday'
    start: { type: String, required: true }, // e.g., '09:00'
    end: { type: String, required: true } // e.g., '17:00'
  }],
  restPeriods: [{
    day: { type: String, required: true },
    start: { type: String, required: true }, // e.g., '12:00'
    end: { type: String, required: true } // e.g., '14:00'
  }]
}, { timestamps: true });

module.exports = mongoose.model('LawyerAvailability', LawyerAvailabilitySchema);
