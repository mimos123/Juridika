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

module.exports = router;
