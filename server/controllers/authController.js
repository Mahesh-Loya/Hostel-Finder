import User from '../models/User.js';
import { generateToken, generateVerificationToken } from '../utils/jwt.js';
import { sendVerificationEmail } from '../utils/email.js';
import crypto from 'crypto';

// Register user
export const register = async (req, res) => {
  try {
    const { name, email, password, phone, role, university, gender, businessName, propertyAddress } = req.body;
    
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'Email already registered' });
    }
    
    // Create verification token
    const verificationToken = crypto.randomBytes(32).toString('hex');
    const verificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
    
    // Create user
    const userData = {
      name,
      email,
      password,
      phone,
      role,
      emailVerificationToken: verificationToken,
      emailVerificationExpires: verificationExpires
    };
    
    // Add role-specific fields
    if (role === 'student') {
      userData.university = university;
      userData.gender = gender;
    } else if (role === 'owner') {
      userData.businessName = businessName;
      userData.propertyAddress = propertyAddress;
    }
    
    const user = new User(userData);
    await user.save();
    
    // Send verification email
    await sendVerificationEmail(email, name, verificationToken);
    
    // Generate JWT token
    const token = generateToken(user._id);
    
    res.status(201).json({
      message: 'Registration successful. Please check your email to verify your account.',
      token,
      user: user.toJSON()
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ message: 'Registration failed', error: error.message });
  }
};

// Login user
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ 
        message: 'No account found with this email. Please register first.',
        userNotFound: true
      });
    }
    
    // Check if account is active
    if (!user.isActive) {
      return res.status(403).json({ message: 'Account has been deactivated' });
    }
    
    // Check if email is verified
    if (!user.isEmailVerified) {
      return res.status(403).json({ 
        message: 'Please verify your email before logging in. Check your inbox for the verification link.',
        requiresVerification: true
      });
    }
    
    // Verify password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    
    // Generate token
    const token = generateToken(user._id);
    
    res.json({
      message: 'Login successful',
      token,
      user: user.toJSON()
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Login failed', error: error.message });
  }
};

// Verify email
export const verifyEmail = async (req, res) => {
  try {
    const { token } = req.body;
    
    const user = await User.findOne({
      emailVerificationToken: token,
      emailVerificationExpires: { $gt: Date.now() }
    });
    
    if (!user) {
      return res.status(400).json({ message: 'Invalid or expired verification token' });
    }
    
    user.isEmailVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpires = undefined;
    await user.save();
    
    res.json({ message: 'Email verified successfully' });
  } catch (error) {
    console.error('Email verification error:', error);
    res.status(500).json({ message: 'Email verification failed', error: error.message });
  }
};

// Get current user
export const getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    res.json({ user: user.toJSON() });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ message: 'Failed to get user', error: error.message });
  }
};

// Resend verification email
export const resendVerificationEmail = async (req, res) => {
  try {
    const { email } = req.body;
    
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'User not found with this email' });
    }
    
    if (user.isEmailVerified) {
      return res.status(400).json({ message: 'Email is already verified. You can log in now.' });
    }
    
    // Generate new verification token
    const verificationToken = crypto.randomBytes(32).toString('hex');
    const verificationExpires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
    
    user.emailVerificationToken = verificationToken;
    user.emailVerificationExpires = verificationExpires;
    await user.save();
    
    // Send verification email
    await sendVerificationEmail(email, user.name, verificationToken);
    
    res.json({ 
      message: 'Verification email sent successfully. Please check your inbox.',
      expiresIn: '24 hours'
    });
  } catch (error) {
    console.error('Resend verification error:', error);
    res.status(500).json({ message: 'Failed to resend verification email', error: error.message });
  }
};

// Update profile
export const updateProfile = async (req, res) => {
  try {
    const { name, phone, university, gender, businessName, propertyAddress } = req.body;
    
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Update common fields
    if (name) user.name = name;
    if (phone) user.phone = phone;
    
    // Update role-specific fields
    if (user.role === 'student') {
      if (university) user.university = university;
      if (gender) user.gender = gender;
    } else if (user.role === 'owner') {
      if (businessName) user.businessName = businessName;
      if (propertyAddress) user.propertyAddress = propertyAddress;
    }
    
    await user.save();
    
    res.json({
      message: 'Profile updated successfully',
      user: user.toJSON()
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({ message: 'Failed to update profile', error: error.message });
  }
};
