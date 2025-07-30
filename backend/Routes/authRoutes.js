const express = require('express');
const router = express.Router();
const { 
    loginUser, 
    signupClient, 
    signupAvocat, 
    getUserProfile 
} = require('../Controllers/authController');
const { requireAuth } = require('../middleware/requireAuth');

// Login route (yekhdhem lel clients wel avocats l koll)
router.post('/login', loginUser);

// Signup routes
router.post('/signup/client', signupClient);
router.post('/signup/avocat', signupAvocat);

// Protected route besh njib user profile
router.get('/profile', requireAuth, getUserProfile);

// Route khas lel avocats li mash verified besh ychofo status mte3hom
router.get('/pending-verification', requireAuth, (req, res) => {
    if (req.user.userType !== 'avocat') {
        return res.status(403).json({ error: 'This route is for avocats only' });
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
        status: 'pending',
        details: 'Your documents are being reviewed by our admin team. Please wait for approval.',
        tips: [
            'Make sure all your documents are clear and readable',
            'Check your email for any communication from our team',
            'Contact support if you have been waiting for more than 48 hours'
        ],
        submittedAt: req.user.createdAt || 'Unknown',
        contactEmail: 'support@juridika.tn'
    });
});

module.exports = router;
