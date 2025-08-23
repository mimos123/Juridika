const express = require('express');
const router = express.Router();
const { 
    loginUser, 
    signupClient, 
    signupAvocat, 
    getUserProfile,
    updateProfile,
    changePassword
} = require('../Controllers/authController');
const { requireAuth } = require('../middleware/auth');
const { upload } = require('../config/cloudinary');

// Login route 
router.post('/login', loginUser);

// Signup routes
router.post('/signup/client', signupClient);
router.post('/signup/avocat', upload.fields([
    { name: 'documentsVerif', maxCount: 1 },
    { name: 'avatarUrl', maxCount: 1 }
]), signupAvocat);

// Protected route for the profile
router.get('/profile', requireAuth, getUserProfile);

// Update profile route
router.put('/profile', requireAuth, updateProfile);

// Change password route
router.put('/change-password', requireAuth, changePassword);

// Public route to get all verified avocats
router.get('/avocats', async (req, res) => {
    try {
        const Avocat = require('../Model/Avocat');
        
        // Fetch all verified avocats with new profile fields
        const avocats = await Avocat.find({ 
            verified: true 
        }).select('-password -documentsVerif'); // Exclude sensitive fields but include avatarUrl, anneExperience, langues
        
        res.json(avocats);
    } catch (error) {
        console.error('Error fetching avocats:', error);
        res.status(500).json({ error: 'Failed to fetch avocats' });
    }
});

// Public route to get a single avocat by ID
router.get('/avocats/:id', async (req, res) => {
    try {
        const Avocat = require('../Model/Avocat');
        const { id } = req.params;
        
        // Fetch single verified avocat by ID
        const avocat = await Avocat.findOne({ 
            _id: id,
            verified: true 
        }).select('-password -documentsVerif'); // Exclude sensitive fields
        
        if (!avocat) {
            return res.status(404).json({ error: 'Lawyer not found or not verified' });
        }
        
        res.json(avocat);
    } catch (error) {
        console.error('Error fetching avocat profile:', error);
        res.status(500).json({ error: 'Failed to fetch avocat profile' });
    }
});

// Protected route for pending verification
router.get('/pending-verification', requireAuth, (req, res) => {
    if (req.user.userType !== 'avocat') {
        return res.status(403).json({ error: 'Access denied' });
    }

    if (req.user.verified) {
        return res.json({
            message: 'You are already verified!',
            verified: true,
            redirectTo: '/avocat/dashboard'
        });
    }

    res.json({
        message: 'Your account is still under review',
        verified: false,
    });
});

module.exports = router;