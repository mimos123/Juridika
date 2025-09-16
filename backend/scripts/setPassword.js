#!/usr/bin/env node
const path = require('path');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Load .env from backend if present
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });

const Avocat = require(path.resolve(__dirname, '..', 'Model', 'Avocat'));

const EMAIL = 'avocat@example.com';
const NEW_PASSWORD = process.env.NEW_AVOCAT_PASSWORD || 'avocat12345';

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/juridika';

async function run() {
  try {
    console.log('Connecting to MongoDB...', MONGO_URI);
    await mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });

    let avocat = await Avocat.findOne({ email: EMAIL });
    if (!avocat) {
      console.log(`No Avocat found with email ${EMAIL}, creating new one with default fields...`);
      // Use the model's signup helper to create user with defaults
      const defaults = {
        fullName: 'Avocat 1',
        phone: '00000000',
        ville: 'tunis',
        adresseCabinet: '',
        specialites: 'civilLaw',
        diplome: 'Unknown',
        bio: '',
        documentsVerif: '',
        workingHours: [],
        anneExperience: null,
        langues: [],
        avatarUrl: ''
      };

      avocat = await Avocat.signup(
        EMAIL,
        NEW_PASSWORD,
        defaults.fullName,
        defaults.phone,
        defaults.ville,
        defaults.adresseCabinet,
        defaults.specialites,
        defaults.diplome,
        defaults.bio,
        defaults.documentsVerif,
        defaults.workingHours,
        defaults.anneExperience,
        defaults.langues,
        defaults.avatarUrl
      );
      console.log(`Created Avocat ${EMAIL}`);
    } else {
      // Update the password using an atomic update to avoid triggering
      // full-document validation (the stored document may contain
      // legacy/invalid shapes for some fields which would fail save()).
      const salt = await bcrypt.genSalt(10);
      const hash = await bcrypt.hash(NEW_PASSWORD, salt);
      await Avocat.updateOne({ _id: avocat._id }, { $set: { password: hash } });
      console.log(`Password updated for ${EMAIL}`);
    }
    process.exit(0);
  } catch (err) {
    console.error('Error updating password:', err);
    process.exit(1);
  }
}

run();
