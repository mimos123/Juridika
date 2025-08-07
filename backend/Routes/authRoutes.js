const express = require('express');
const router = express.Router();
const { 
    loginUser, 
    signupClient, 
    signupAvocat, 
    getUserProfile 
} = require('../Controllers/authController');
const { requireAuth } = require('../middleware/auth');
const { upload } = require('../config/cloudinary');

// Login route 
router.post('/login', loginUser);

// Signup routes
router.post('/signup/client', signupClient);
router.post('/signup/avocat', upload.single('documentsVerif'), signupAvocat);

// Protected route for the profile
router.get('/profile', requireAuth, getUserProfile);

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