const jwt = require('jsonwebtoken');
const Client = require('../Model/Client');
const Avocat = require('../Model/Avocat');

const requireAuth = async (req, res, next) => {
    const { authorization } = req.headers;

    if (!authorization) {
        return res.status(401).json({ error: 'Authorization token matlub' });
    }

    const token = authorization.split(' ')[1];

    try {
        const { _id, role, userType } = jwt.verify(token, process.env.JWT_SECRET);

        let user;
        if (userType === 'client') {
            user = await Client.findOne({ _id }).select('_id role email fullName');
        } else if (userType === 'avocat') {
            user = await Avocat.findOne({ _id }).select('_id email fullName verified');
        }

        if (!user) {
            return res.status(401).json({ error: 'User malqineh' });
        }

        req.user = { ...user._doc, role, userType };
        next();

    } catch (error) {
        console.log(error);
        res.status(401).json({ error: 'Request mech authorized' });
    }
};

// Middleware for admin check (legacy - use roleMiddleware.js lel jdid)
const requireAdmin = async (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(403).json({ error: 'Acces Prohibted' });
    }
};

// Middleware for avocat check (legacy - use roleMiddleware.js lel jdid)
const requireAvocat = async (req, res, next) => {
    if (req.user && req.user.userType === 'avocat') {
        next();
    } else {
        res.status(403).json({ error: 'Access denied' });
    }
};

// Middleware  avocat verified (legacy - use roleMiddleware.js lel jdid)
const requireVerifiedAvocat = async (req, res, next) => {
    if (req.user && req.user.userType === 'avocat' && req.user.verified) {
        next();
    } else {
        res.status(403).json({ error: 'You are not Verified' });
    }
};

module.exports = { 
    requireAuth, 
    requireAdmin, 
    requireAvocat, 
    requireVerifiedAvocat
};
