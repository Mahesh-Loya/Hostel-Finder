import express from 'express';
import { body } from 'express-validator';
import {
  createPaymentOrder,
  verifyPayment,
  getPaymentDetails,
  downloadReceipt
} from '../controllers/paymentController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validation.js';

const router = express.Router();

// Create payment order
router.post('/create-order', authenticate, authorize('student'), [
  body('bookingId').notEmpty().withMessage('Booking ID is required'),
  validate
], createPaymentOrder);

// Verify payment (Mock - simplified)
router.post('/verify', authenticate, authorize('student'), [
  body('bookingId').notEmpty().withMessage('Booking ID is required'),
  validate
], verifyPayment);

// Get payment details
router.get('/:bookingId', authenticate, authorize('student'), getPaymentDetails);

// Download booking receipt
router.get('/:bookingId/receipt', authenticate, authorize('student'), downloadReceipt);

export default router;
