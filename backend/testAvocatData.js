require('dotenv').config();
const mongoose = require('mongoose');
const Avocat = require('./Model/Avocat');

mongoose.connect(process.env.MONGO_URI)
  .then(async () => {
    console.log('✅ Connected to MongoDB');
    
    // Get one avocat to check their structure
    const avocat = await Avocat.findOne({});
    if (avocat) {
      console.log('🔍 Avocat structure:', {
        id: avocat._id,
        nom: avocat.nom,
        prenom: avocat.prenom,
        isVerified: avocat.isVerified,
        workingHours: avocat.workingHours || 'NOT_SET'
      });
    } else {
      console.log('❌ No avocats found in database');
    }
    
    mongoose.disconnect();
  })
  .catch(err => {
    console.error('❌ Database error:', err);
  });
