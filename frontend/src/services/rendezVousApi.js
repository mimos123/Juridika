import api from './api';

export const rendezVousAPI = {
  // Get available slots for a lawyer
  getAvailableSlots: (avocatId, day, date) =>
    api.get('/api/rendezvous/slots', { params: { avocatId, day, date } }),

  // Book a rendezvous
  bookRendezVous: (data) =>
    api.post('/api/rendezvous/book', data),

  // Approve a rendezvous
  approveRendezVous: (id) =>
    api.post(`/api/rendezvous/approve/${id}`),

  // Reject a rendezvous
  rejectRendezVous: (id) =>
    api.post(`/api/rendezvous/reject/${id}`),

  // Get all rendezvous for a lawyer
  getLawyerRendezVous: (avocatId) =>
    api.get('/api/rendezvous', { params: { avocatId } }).catch(err => {
      console.error('Error fetching lawyer appointments:', err);
      return { data: [] };
    }),

  // Get all rendezvous for a client
  getClientRendezVous: (clientId) =>
    api.get('/api/rendezvous', { params: { clientId } }).catch(err => {
      console.error('Error fetching client appointments:', err);
      return { data: [] };
    }),
};
