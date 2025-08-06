// Simple test without file upload
const axios = require('axios');

async function testSimpleAvocatSignup() {
    try {
        const data = {
            email: 'newtest2@lawyer.com',
            password: 'testpass123',
            fullName: 'Test Lawyer 2',
            phone: '+1234567891',
            ville: 'Tunis',
            specialites: 'Family Law, Criminal Law',
            diplome: 'Law Degree'
        };

        const response = await axios.post('http://localhost:4000/api/auth/signup/avocat', data, {
            headers: {
                'Content-Type': 'application/json',
            },
        });

        console.log('✅ Simple avocat signup successful:', response.data);
    } catch (error) {
        console.error('❌ Simple avocat signup failed:');
        console.error('Status:', error.response?.status);
        console.error('Message:', error.response?.data);
        console.error('Full error:', error.message);
    }
}

testSimpleAvocatSignup();
