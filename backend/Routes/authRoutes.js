const express = require('express');
const router = express.Router();
const { 
    loginUser, 
    signupClient, 
    signupAvocat, 
    getUserProfile 
} = require('../Controllers/authController');
const { requireAuth } = require('../middleware/requireAuth');

// Login route 
router.post('/login', loginUser);

// Signup routes
router.post('/signup/client', signupClient);
router.post('/signup/avocat', signupAvocat);

// Protected route for the profile
router.get('/profile', requireAuth, getUserProfile);

// non verfied  avocat routen
router.get('/pending-verification', requireAuth, (req, res) => {
    if (req.user.userType !== 'avocat') {
        return res.status(403).json({ error: 'acces prohibited' });
    }

    if (req.user.verified) {
        return res.json({
            message: 'You are already verified!',
            verified: true,
            redirectTo: '/avocat/dashboard'
        });
    }

    res.json({
        message: 'We still didnt verify you yet',
        verified: false,
    });
});

module.exports = router;
