require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Client = require('./Model/Client');

const resetAdminPassword = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        // Find admin user
        const admin = await Client.findOne({ email: 'admin@juridika.tn' });
        if (!admin) {
            console.log('Admin user not found!');
            return;
        }

        console.log('Found admin user:', admin.email);
        console.log('Current role:', admin.role);

        // Hash new password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash('admin123456', salt);

        // Update password
        admin.password = hashedPassword;
        await admin.save();

        console.log('✅ Admin password reset successfully!');
        console.log('Email: admin@juridika.tn');
        console.log('New Password: admin123456');

    } catch (error) {
        console.error('Error resetting password:', error);
    } finally {
        await mongoose.disconnect();
        console.log('Disconnected from MongoDB');
    }
};

resetAdminPassword();
