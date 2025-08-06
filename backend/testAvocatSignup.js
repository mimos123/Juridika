// Test script to check avocat signup
const axios = require('axios');
const FormData = require('form-data');

async function testAvocatSignup() {
    try {
        const formData = new FormData();
        formData.append('email', 'test@lawyer.com');
        formData.append('password', 'testpass123');
        formData.append('fullName', 'Test Lawyer');
        formData.append('phone', '+1234567890');
        formData.append('ville', 'Tunis');
        formData.append('specialites', 'Family Law, Criminal Law');
        formData.append('diplome', 'Law Degree');

        const response = await axios.post('http://localhost:4000/api/auth/signup/avocat', formData, {
            headers: {
                ...formData.getHeaders(),
            },
        });

        console.log('✅ Avocat signup successful:', response.data);
    } catch (error) {
        console.error('❌ Avocat signup failed:');
        console.error('Status:', error.response?.status);
        console.error('Message:', error.response?.data);
        console.error('Full error:', error.message);
    }
}

testAvocatSignup();
