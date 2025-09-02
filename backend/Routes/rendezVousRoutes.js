const express = require('express');
const router = express.Router();
const rendezVousController = require('../Controllers/rendezVousController');

// Get available slots for a lawyer on a given day
router.get('/slots', rendezVousController.getAvailableSlots);

// Book a rendezvous
router.post('/book', rendezVousController.bookRendezVous);

// Lawyer approves booking
router.post('/approve/:id', rendezVousController.approveRendezVous);

// Lawyer rejects booking
router.post('/reject/:id', rendezVousController.rejectRendezVous);

// Update an appointment (reschedule/change)
router.patch('/update/:id', rendezVousController.updateRendezVous);

// Get all rendezvous (handles both lawyer and client queries)
router.get('/', (req, res) => {
  if (req.query.avocatId) {
    return rendezVousController.getLawyerRendezVous(req, res);
  } else if (req.query.clientId) {
    return rendezVousController.getClientRendezVous(req, res);
  } else {
    return res.status(400).json({ message: 'Either avocatId or clientId is required' });
  }
});

module.exports = router;
