import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User.js';

// Load environment variables
dotenv.config();

const verifyAllUsers = async () => {
  try {
    // Connect to database
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Update all users to verified
    const result = await User.updateMany(
      { isEmailVerified: false },
      { $set: { isEmailVerified: true } }
    );

    console.log(`✅ Verified ${result.modifiedCount} users`);
    console.log(`   Total users in database: ${await User.countDocuments()}`);

    // Show all users
    const users = await User.find({}, 'name email role isEmailVerified');
    console.log('\n📋 All users:');
    users.forEach(user => {
      console.log(`   - ${user.name} (${user.email}) - ${user.role} - Verified: ${user.isEmailVerified ? '✓' : '✗'}`);
    });

    await mongoose.connection.close();
    console.log('\n✅ Done!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
};

verifyAllUsers();
