require('dotenv').config();
const mongoose = require('mongoose');
const Avocat = require('../Model/Avocat');

async function run() {
  await mongoose.connect(process.env.MONGO_URI);
  const test = new Avocat({
    fullName: 'Normalize Test',
    email: `normalize-test-${Date.now()}@example.com`,
    password: 'temp',
    ville: 'Test',
    specialites: 'Test',
    diplome: 'Test',
    workingHours: []
  });
  await test.save();
  console.log('Created avocat id:', test._id.toString());
  // Simulate update with disponibilites payload (only lundi,mardi enabled)
  const dispon = { lundi: { available: true }, mardi: { available: true }, dimanche: { available: false } };
  const DEFAULT_START = '08:00';
  const DEFAULT_END = '17:00';
  const dayMap = { lundi: 'Monday', mardi: 'Tuesday', mercredi: 'Wednesday', jeudi: 'Thursday', vendredi: 'Friday', samedi: 'Saturday', dimanche: 'Sunday' };
  const wh = [];
  for (const [k,v] of Object.entries(dispon)) {
    if (v && v.available) wh.push({ day: dayMap[k] || k, start: DEFAULT_START, end: DEFAULT_END });
  }
  const updated = await Avocat.findByIdAndUpdate(test._id, { workingHours: wh }, { new: true });
  console.log('Updated workingHours:', updated.workingHours);
  await mongoose.disconnect();
}
run().catch(e=>{console.error(e); process.exit(1);});
