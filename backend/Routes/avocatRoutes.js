const express = require('express');
const router = express.Router();
const { requireAuth, requireAvocat, requireVerifiedAvocat } = require('../middleware/requireAuth');

// Avocat dashboard route
router.get('/dashboard', requireAuth, requireAvocat, (req, res) => {
    res.json({
        message: 'Marhba bik fi Avocat Dashboard',
        user: req.user,
        redirectUrl: '/avocat/dashboard',
        verified: req.user.verified
    });
});

// njib avocat profile
router.get('/profile', requireAuth, requireAvocat, async (req, res) => {
    try {
        const Avocat = require('../Model/Avocat');
        const avocat = await Avocat.findById(req.user._id).select('-password');
        res.json(avocat);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// nupdate avocat profile
router.patch('/profile', requireAuth, requireAvocat, async (req, res) => {
    try {
        const Avocat = require('../Model/Avocat');
        const {
            fullName,
            phone,
            ville,
            adresseCabinet,
            specialites,
            anneExperience,
            langues,
            bio,
            disponibilites
        } = req.body;
        
        const updatedAvocat = await Avocat.findByIdAndUpdate(
            req.user._id,
            {
                fullName,
                phone,
                ville,
                adresseCabinet,
                specialites,
                anneExperience,
                langues,
                bio,
                disponibilites
            },
            { new: true }
        ).select('-password');
        
        res.json(updatedAvocat);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// njib kol l avocats l verified (public route lel clients besh ytaloo)
router.get('/verified', async (req, res) => {
    try {
        const Avocat = require('../Model/Avocat');
        const avocats = await Avocat.find({ verified: true })
            .select('-password -documentsVerif')
            .sort({ createdAt: -1 });
        res.json(avocats);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Routes li yatlabou verification
router.use(requireVerifiedAvocat);

// nzid availability (verified avocats barkha)
router.post('/availability', requireAuth, async (req, res) => {
    try {
        const Avocat = require('../Model/Avocat');
        const { disponibilites } = req.body;
        
        const avocat = await Avocat.findByIdAndUpdate(
            req.user._id,
            { disponibilites },
            { new: true }
        ).select('-password');
        
        res.json({ message: 'Availability updated', avocat });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

module.exports = router;
