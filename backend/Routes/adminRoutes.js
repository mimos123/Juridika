const express = require('express');
const router = express.Router();
const { requireAuth, requireAdmin } = require('../middleware/requireAuth');
const Client = require('../Model/Client');

// Admin dashboard 
router.get('/dashboard', requireAuth, requireAdmin, (req, res) => {
    res.json({
        message: 'Admin Dashboard',
        user: req.user,
        redirectUrl: '/admin/dashboard'
    });
});


//Get all Avocats
router.get('/avocats', requireAuth, requireAdmin, async (req, res) => {
    try {
        const Avocat = require('../Model/Avocat');
        const avocats = await Avocat.find({}).select('-password');
        res.json(avocats);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Avoca Verif
router.patch('/verify-avocat/:id', requireAuth, requireAdmin, async (req, res) => {
    try {
        const Avocat = require('../Model/Avocat');
        const avocat = await Avocat.findByIdAndUpdate(
            req.params.id, 
            { verified: true }, 
            { new: true }
        ).select('-password');
        
        if (!avocat) {
            return res.status(404).json({ error: 'No Avocat found' });
        }

        res.json({ message: 'Avocat Is Verified', avocat });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

module.exports = router;
