const jwt = require('jsonwebtoken');
const Client = require('../Model/Client');
const Avocat = require('../Model/Avocat');

const requireAuth = async (req, res, next) => {
    const { authorization } = req.headers;

    if (!authorization) {
        return res.status(401).json({ error: 'Authorization token required' });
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
            return res.status(401).json({ error: 'User not found' });
        }

        req.user = { ...user._doc, role, userType };
        next();

    } catch (error) {
        console.log(error);
        res.status(401).json({ error: 'Request not authorized' });
    }
};

// Middleware for admin check (legacy - use roleMiddleware.js for new features)
const requireAdmin = async (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(403).json({ error: 'Access denied' });
    }
};

// Middleware for avocat check (legacy - use roleMiddleware.js for new features)
const requireAvocat = async (req, res, next) => {
    if (req.user && req.user.userType === 'avocat') {
        next();
    } else {
        res.status(403).json({ error: 'Access denied' });
    }
};

// Middleware for verified avocat (legacy - use roleMiddleware.js for new features)
const requireVerifiedAvocat = async (req, res, next) => {
    if (req.user && req.user.userType === 'avocat' && req.user.verified) {
        next();
    } else {
        res.status(403).json({ error: 'Verification required' });
    }
};

module.exports = { 
    requireAuth, 
    requireAdmin, 
    requireAvocat, 
    requireVerifiedAvocat
};
