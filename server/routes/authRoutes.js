import express from 'express';
import { body } from 'express-validator';
import { 
  register, 
  login, 
  verifyEmail,
  resendVerificationEmail, 
  getCurrentUser, 
  updateProfile 
} from '../controllers/authController.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validation.js';

const router = express.Router();

// Register
router.post('/register', [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('phone').notEmpty().withMessage('Phone number is required'),
  body('role').isIn(['student', 'owner']).withMessage('Invalid role'),
  validate
], register);

// Login
router.post('/login', [
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
  validate
], login);

// Verify email
router.post('/verify-email', [
  body('token').notEmpty().withMessage('Verification token is required'),
  validate
], verifyEmail);

// Resend verification email
router.post('/resend-verification', [
  body('email').isEmail().withMessage('Valid email is required'),
  validate
], resendVerificationEmail);

// Get current user
router.get('/me', authenticate, getCurrentUser);

// Update profile
router.put('/profile', authenticate, updateProfile);

export default router;
