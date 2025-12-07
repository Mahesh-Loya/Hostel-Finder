import mongoose from 'mongoose';
import User from '../models/User.js';

export const connectDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ MongoDB connected successfully');
    
    // Create default admin user if not exists
    await createDefaultAdmin();
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
};

// Create default admin user
const createDefaultAdmin = async () => {
  try {
    const adminExists = await User.findOne({ role: 'admin' });
    
    if (!adminExists) {
      const admin = new User({
        name: 'Admin',
        email: process.env.ADMIN_EMAIL || 'admin@hostelfinder.com',
        password: process.env.ADMIN_PASSWORD || 'admin123',
        phone: '0000000000',
        role: 'admin',
        isEmailVerified: true,
        isActive: true
      });
      
      await admin.save();
      console.log('✅ Default admin user created');
      console.log(`   Email: ${admin.email}`);
      console.log(`   Password: ${process.env.ADMIN_PASSWORD || 'admin123'}`);
    }
  } catch (error) {
    console.error('Error creating default admin:', error);
  }
};

export default connectDatabase;
