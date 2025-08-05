require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Avocat = require('./Model/Avocat');

const checkAvocat = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        // Check if avocat exists
        const avocat = await Avocat.findOne({ email: 'avocat1@example.com' });
        if (avocat) {
            console.log('✅ Avocat found:', avocat.email);
            console.log('Role:', avocat.role || 'avocat');
            console.log('Verified:', avocat.verified);
        } else {
            console.log('❌ Avocat not found. Creating...');
            
            // Hash password
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash('avocat123', salt);

            // Create avocat user
            const newAvocat = new Avocat({
                fullName: 'Test Avocat',
                email: 'avocat1@example.com',
                password: hashedPassword,
                phone: '+216123456789',
                ville: 'Tunis',
                specialites: 'Civil Law',
                diplome: 'Law Degree',
                documentsVerif: null,
                verified: true
            });

            await newAvocat.save();
            console.log('✅ Avocat created successfully!');
            console.log('Email: avocat1@example.com');
            console.log('Password: avocat123');
        }

    } catch (error) {
        console.error('Error:', error);
    } finally {
        await mongoose.disconnect();
        console.log('Disconnected from MongoDB');
    }
};

checkAvocat();
