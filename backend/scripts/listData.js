require('dotenv').config();
const mongoose = require('mongoose');
const Avocat = require('../Model/Avocat');
const RendezVous = require('../Model/RendezVous');

async function list() {
  await mongoose.connect(process.env.MONGO_URI);
  const avocat = await Avocat.findOne({ verified: true });
  console.log('Avocat:', avocat ? { _id: avocat._id.toString(), email: avocat.email, workingHours: avocat.workingHours } : null);
  const today = new Date();
  today.setHours(0,0,0,0);
  const end = new Date(today); end.setHours(23,59,59,999);
  const rvs = await RendezVous.find({ date: { $gte: today, $lte: end } });
  console.log('Today rendezvous count:', rvs.length);
  rvs.forEach(r => console.log({ _id: r._id.toString(), avocatId: r.avocatId.toString(), heure: r.heure, statut: r.statut }));
  await mongoose.disconnect();
}

list().catch(err=>{console.error(err); process.exit(1);});
