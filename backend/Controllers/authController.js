const Client = require('../Model/Client');
const Avocat = require('../Model/Avocat');
const jwt = require('jsonwebtoken');
const { cloudinary } = require('../config/cloudinary');

//JWT token creation
const createToken = (_id, role, userType) => {
    return jwt.sign({ _id, role, userType }, process.env.JWT_SECRET, { expiresIn: '3d' });
}

// Login controller
const loginUser = async (req, res) => {
    const { email, password, userType } = req.body;

    try {
        let user;
        let role;
        let redirectUrl;
        let actualUserType;

        if (userType) {
            // If userType is specified, use it directly
            if (userType === 'client') {
                user = await Client.login(email, password);
                role = user.role;
                actualUserType = 'Client';
                if (role === 'admin') {
                    redirectUrl = '/admin/dashboard';
                } else {
                    redirectUrl = '/client/dashboard';
                }
            } else if (userType === 'avocat') {
                user = await Avocat.login(email, password);
                role = 'avocat';
                actualUserType = 'Avocat';
                redirectUrl = '/avocat/dashboard';
            } else {
                return res.status(400).json({ error: 'userType must be client or avocat' });
            }
        } else {
            // If no userType specified, try both collections
            try {
                // First try Client collection
                user = await Client.login(email, password);
                role = user.role;
                actualUserType = 'Client';
                if (role === 'admin') {
                    redirectUrl = '/admin/dashboard';
                } else {
                    redirectUrl = '/client/dashboard';
                }
            } catch (clientError) {
                try {
                    // If Client login fails, try Avocat collection
                    user = await Avocat.login(email, password);
                    role = 'avocat';
                    actualUserType = 'Avocat';
                    redirectUrl = '/avocat/dashboard';
                } catch (avocatError) {
                    // If both fail, return error
                    return res.status(400).json({ error: 'Invalid email or password' });
                }
            }
        }

        const token = createToken(user._id, role, actualUserType);

        res.status(200).json({
            user: {
                email: user.email,
                fullName: user.fullName,
                role: role,
                userType: actualUserType,
                verified: actualUserType === 'Avocat' ? user.verified : undefined
            },
            token: token,
            redirectUrl: redirectUrl,
            message: 'Login successful'
        });

    } catch (error) {
        console.error('Login error:', error.message);
        res.status(400).json({ error: error.message });
    }
};

// Client signup controller
const signupClient = async (req, res) => {
    const { email, password, fullName, phone, role = 'client' } = req.body;

    // Validation
    if (!email || !password || !fullName || !phone) {
        return res.status(400).json({
            error: 'All required fields must be provided',
            missing: {
                email: !email,
                password: !password,
                fullName: !fullName,
                phone: !phone
            }
        });
    }

    try {
        const user = await Client.signup(email, password, fullName, phone, role);
        const token = createToken(user._id, user.role, 'Client');

        const redirectUrl = user.role === 'admin' ? '/admin/dashboard' : '/client/dashboard';

        res.status(200).json({
            user: {
                email: user.email,
                fullName: user.fullName,
                role: user.role,
                userType: 'Client'
            },
            token: token,
            redirectUrl: redirectUrl,
            message: 'Client signup successful'
        });
    } catch (error) {
        console.error('Signup error:', error);
        res.status(400).json({ error: error.message });
    }
};

// Avocat signup controller
const signupAvocat = async (req, res) => {
    const {
        fullName,
        email,
        password,
        phone,
        ville,
        specialites,
        diplome,
        adresseCabinet,
        anneExperience,
        langues,
        bio
    } = req.body;

    // Validation for required fields
    if (!fullName || !email || !password || !phone || !ville || !specialites || !diplome) {
        return res.status(400).json({
            error: 'All required fields must be provided',
            missing: {
                fullName: !fullName,
                email: !email,
                password: !password,
                phone: !phone,
                ville: !ville,
                specialites: !specialites,
                diplome: !diplome
            }
        });
    }

    try {
        // Get uploaded file URL from Cloudinary
        let documentUrl = null;
        if (req.file) {
            documentUrl = req.file.path; // Cloudinary URL
        }

        const user = await Avocat.signup(email, password, fullName, phone, ville, specialites, diplome, documentUrl);

        // Update additional fields
        if (adresseCabinet) user.adresseCabinet = adresseCabinet;
        if (anneExperience) user.anneExperience = anneExperience;
        if (langues) user.langues = langues;
        if (bio) user.bio = bio;

        await user.save();

        const token = createToken(user._id, 'avocat', 'Avocat');

        res.status(200).json({
            user: {
                email: user.email,
                fullName: user.fullName,
                role: 'avocat',
                userType: 'Avocat',
                verified: user.verified
            },
            token: token,
            redirectUrl: '/avocat/dashboard',
            message: 'Avocat signup successful, Please Wait for Verification.'
        });
    } catch (error) {
        console.error('Avocat signup error:', error);
        
        // If there was an error and file was uploaded, delete it from Cloudinary
        if (req.file && req.file.public_id) {
            try {
                await cloudinary.uploader.destroy(req.file.public_id);
            } catch (deleteError) {
                console.error('Error deleting file from Cloudinary:', deleteError);
            }
        }
        
        res.status(400).json({ error: error.message });
    }
};

// Get user profile controller
const getUserProfile = async (req, res) => {
    try {
        const { userType, _id } = req.user;
        let user;

        if (userType === 'Client') {
            user = await Client.findById(_id).select('-password');
        } else if (userType === 'Avocat') {
            user = await Avocat.findById(_id).select('-password');
        }
        if (!user) {
            return res.status(404).json({ error: 'No User found' });
        }
        res.status(200).json({
            user: user,
            userType: userType,
            role: userType === 'Client' ? user.role : 'avocat'
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

module.exports = {
    loginUser,
    signupClient,
    signupAvocat,
    getUserProfile
};