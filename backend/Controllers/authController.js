const Client = require('../Model/Client');
const Avocat = require('../Model/Avocat');
const jwt = require('jsonwebtoken');

//JWT token
const createToken = (_id, role, userType) => {
    return jwt.sign({ _id, role, userType }, process.env.JWT_SECRET, { expiresIn: '3d' });
}

//controller login
const loginUser = async (req, res) => {
    const { email, password, userType } = req.body;

    console.log('Login attempt with:', { email, userType, hasPassword: !!password });

    try {
        let user;
        let role;
        let redirectUrl;
        let actualUserType;

        if (userType) {
            // If userType is specified, use it directly
            if (userType === 'client') {
                console.log('Trying to login as client...');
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

// signup client
const signupClient = async (req, res) => {
    const { email, password, fullName, phone, role = 'client' } = req.body;

    // Debug: nchof anehi fields waslou
    console.log('Received data:', { email, password: password ? '***' : 'UNDEFINED', fullName, phone, role });

    // Validation
    if (!email || !password || !fullName || !phone) {
        return res.status(400).json({
            error: 'Kol l fields matluba',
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
        const token = createToken(user._id, user.role, 'client');

        const redirectUrl = user.role === 'admin' ? '/admin/dashboard' : '/client/dashboard';

        res.status(200).json({
            email: user.email,
            fullName: user.fullName,
            role: user.role,
            userType: 'client',
            token: token,
            redirectUrl: redirectUrl,
            message: 'Client t3amel signup bnajem'
        });
    } catch (error) {
        console.error('Signup error:', error);
        res.status(400).json({ error: error.message });
    }
};

// signup lel avocat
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
        bio,
        documentsVerif
    } = req.body;

    // Debug: Log received data
    console.log('Received avocat signup data:', { 
        email, 
        fullName, 
        phone, 
        ville, 
        specialites, 
        diplome,
        hasDocuments: !!documentsVerif
    });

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
        // Convert specialites from string to array if needed
        let specialitesArray = specialites;
        if (typeof specialites === 'string') {
            // Split by comma and trim whitespace
            specialitesArray = specialites.split(',').map(s => s.trim()).filter(s => s.length > 0);
        }
        
        // Handle file upload - can be either file path from multer or base64 data
        let documentsArray = [];
        if (documentsVerif) {
            if (typeof documentsVerif === 'string') {
                // File path from multer
                documentsArray = [documentsVerif];
            } else if (documentsVerif.data) {
                // Base64 data from frontend
                // For now, just store the filename, in production you'd save the file
                documentsArray = [documentsVerif.name || 'uploaded_document.pdf'];
            }
        }
        
        const user = await Avocat.signup(email, password, fullName, phone, ville, specialitesArray, diplome, documentsArray);

        // update additional fields
        if (adresseCabinet) user.adresseCabinet = adresseCabinet;
        if (anneExperience) user.anneExperience = anneExperience;
        if (langues) user.langues = langues;
        if (bio) user.bio = bio;

        await user.save();

        const token = createToken(user._id, 'avocat', 'avocat');

        res.status(200).json({
            email: user.email,
            fullName: user.fullName,
            role: 'avocat',
            userType: 'avocat',
            token: token,
            redirectUrl: '/avocat/dashboard',
            verified: user.verified,
            message: 'Sign up successful, Please Wait for Verification.'
        });
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

// Profiles Route
const getUserProfile = async (req, res) => {
    try {
        const { userType, _id } = req.user;
        let user;

        if (userType === Client) {
            user = await Client.findById(_id).select('-password');
        } else if (userType === Avocat) {
            user = await Avocat.findById(_id).select('-password');
        }
        if (!user) {
            return res.status(404).json({ error: 'No User found' });
        }
        res.status(200).json({
            user: user,
            userType: userType,
            role: userType === 'client' ? user.role : 'avocat'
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