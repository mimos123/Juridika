const mongoose = require('mongoose');
const { Schema } = mongoose;

const RendezVousSchema = new Schema({
  clientId: {
    type: Schema.Types.ObjectId,
    ref: 'Client',
    required: true
  },
  avocatId: {
    type: Schema.Types.ObjectId,
    ref: 'Avocat',
    required: true
  },
  date: {
    type: Date,
    required: true
  },
  heure: {
    type: String,
    required: true
  },
  type: {
    type: String,
    enum: ['visio', 'physique'],
    required: true
  },
  statut: {
    type: String,
    enum: ['en_attente', 'confirmé', 'annulé', 'terminé'],
    default: 'en_attente',
    required: true
  }
}, { timestamps: true });

module.exports = mongoose.model('RendezVous', RendezVousSchema);
