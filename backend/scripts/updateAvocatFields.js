#!/usr/bin/env node
const path = require('path');
const mongoose = require('mongoose');

// Load .env from backend if present
require('dotenv').config({ path: path.resolve(__dirname, '..', '.env') });

const Avocat = require(path.resolve(__dirname, '..', 'Model', 'Avocat'));

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/juridika';
const TARGET_ID = '688c7e8353f44c7861a779d4';

async function run() {
  try {
    console.log('Connecting to MongoDB...', MONGO_URI);
    await mongoose.connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true });

    const defaults = {
      diplome: 'Inconnu',
      langues: ['français'],
      avatarUrl: '',
      bio: '',
      documentsVerif: [],
      adresseCabinet: 'Non spécifié',
      workingHours: [],
      anneExperience: 0
    };

    // Build $set only for fields that are empty / missing
    const toSet = {};
    const doc = await Avocat.findById(TARGET_ID).lean();
    if (!doc) {
      console.error('No Avocat found with id', TARGET_ID);
      process.exit(1);
    }

    if (!doc.diplome) toSet.diplome = defaults.diplome;
    if (!Array.isArray(doc.langues) || doc.langues.length === 0) toSet.langues = defaults.langues;
    if (!doc.avatarUrl) toSet.avatarUrl = defaults.avatarUrl;
    if (!doc.bio) toSet.bio = defaults.bio;
    // documentsVerif may be string or array - normalize to array
    if (!doc.documentsVerif) toSet.documentsVerif = defaults.documentsVerif;
    else if (typeof doc.documentsVerif === 'string' && doc.documentsVerif.trim() !== '') toSet.documentsVerif = [doc.documentsVerif];
    if (!doc.adresseCabinet) toSet.adresseCabinet = defaults.adresseCabinet;
    if (!Array.isArray(doc.workingHours)) toSet.workingHours = [];
    if (!doc.anneExperience && doc.anneExperience !== 0) toSet.anneExperience = defaults.anneExperience;

    if (Object.keys(toSet).length === 0) {
      console.log('No empty fields found to update for', TARGET_ID);
      process.exit(0);
    }

    const res = await Avocat.updateOne({ _id: TARGET_ID }, { $set: toSet });
    console.log('Update result:', res);

    const updated = await Avocat.findById(TARGET_ID).lean();
    console.log('Updated document preview:', {
      _id: updated._id,
      fullName: updated.fullName,
      email: updated.email,
      diplome: updated.diplome,
      langues: updated.langues,
      avatarUrl: updated.avatarUrl,
      bio: updated.bio,
      documentsVerif: updated.documentsVerif,
      adresseCabinet: updated.adresseCabinet,
      anneExperience: updated.anneExperience
    });

    process.exit(0);
  } catch (err) {
    console.error('Error:', err);
    process.exit(1);
  }
}

run();
