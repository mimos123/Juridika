require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Import the models
const Avocat = require('./Model/Avocat');
const Client = require('./Model/Client');

async function updateUserPassword() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    const email = 'test1@example.com';
    const newPassword = 'password123';

    // Hash the new password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(newPassword, salt);

    console.log(`Looking for user with email: ${email}`);

    // Check in Avocat collection first
    let user = await Avocat.findOne({ email: email });
    if (user) {
      console.log(`Found user in Avocat collection: ${user.fullName}`);
      
      // Update password
      await Avocat.updateOne(
        { email: email },
        { $set: { password: hashedPassword } }
      );
      
      console.log(`✅ Password updated successfully for Avocat: ${user.fullName}`);
      console.log(`New password: ${newPassword}`);
      return;
    }

    // Check in Client collection
    user = await Client.findOne({ email: email });
    if (user) {
      console.log(`Found user in Client collection: ${user.fullName}`);
      
      // Update password
      await Client.updateOne(
        { email: email },
        { $set: { password: hashedPassword } }
      );
      
      console.log(`✅ Password updated successfully for Client: ${user.fullName}`);
      console.log(`New password: ${newPassword}`);
      return;
    }

    console.log(`❌ User with email ${email} not found in either Avocat or Client collections`);

  } catch (error) {
    console.error('Error updating password:', error);
  } finally {
    await mongoose.connection.close();
    console.log('Database connection closed');
  }
}

// Run the script
updateUserPassword();