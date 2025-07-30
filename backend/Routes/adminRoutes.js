const express = require('express');
const router = express.Router();
const { requireAuth, requireAdmin } = require('../middleware/requireAuth');
const Client = require('../Model/Client');

// Admin dashboard route
router.get('/dashboard', requireAuth, requireAdmin, (req, res) => {
    res.json({
        message: 'Marhba bik fi Admin Dashboard',
        user: req.user,
        redirectUrl: '/admin/dashboard'
    });
});

// njib kol l clients (admin barkha)
router.get('/clients', requireAuth, requireAdmin, async (req, res) => {
    try {
        const clients = await Client.find({ role: 'client' }).select('-password');
        res.json(clients);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// njib kol l avocats (admin barkha)
router.get('/avocats', requireAuth, requireAdmin, async (req, res) => {
    try {
        const Avocat = require('../Model/Avocat');
        const avocats = await Avocat.find({}).select('-password');
        res.json(avocats);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// nverifi l avocat (admin barkha)
router.patch('/verify-avocat/:id', requireAuth, requireAdmin, async (req, res) => {
    try {
        const Avocat = require('../Model/Avocat');
        const avocat = await Avocat.findByIdAndUpdate(
            req.params.id, 
            { verified: true }, 
            { new: true }
        ).select('-password');
        
        if (!avocat) {
            return res.status(404).json({ error: 'Avocat malqineh' });
        }
        
        res.json({ message: 'Avocat t3amel verify bnajem', avocat });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

module.exports = router;
