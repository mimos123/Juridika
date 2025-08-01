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

    try {
        let user;
        let role;
        let redirectUrl;

        // nchof e role 
        if (userType === 'client') {
            user = await Client.login(email, password);
            role = user.role; 
            if (role === 'admin') {
                redirectUrl = '/admin/dashboard';
            } else {
                redirectUrl = '/client/dashboard';
            }
        } else if (userType === 'avocat') {
            user = await Avocat.login(email, password);
            role = 'avocat';
            redirectUrl = '/avocat/dashboard';
        } else {
            return res.status(400).json({ error: 'userType lazm ykoun client walla avocat' });
        }

        const token = createToken(user._id, role, userType);

        res.status(200).json({
            email: user.email,
            fullName: user.fullName,
            role: role,
            userType: userType,
            token: token,
            redirectUrl: redirectUrl,
            verified: userType === 'avocat' ? user.verified : undefined,
            message: 'Weclome Avocat'
        });

    } catch (error) {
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
        documentsVerif,
        adresseCabinet,
        anneExperience,
        langues,
        bio
    } = req.body;

    try {
        const user = await Avocat.signup(email, password, fullName, phone, ville, specialites, diplome, documentsVerif);
        
        // update  addiaitonal  fields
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
