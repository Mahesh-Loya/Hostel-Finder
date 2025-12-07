import express from 'express';
import { body } from 'express-validator';
import {
  createBooking,
  getStudentBookings,
  getOwnerBookings,
  getBooking,
  updateBookingStatus,
  cancelBooking,
  getBookingStats
} from '../controllers/bookingController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validation.js';

const router = express.Router();

// Student routes
router.post('/', authenticate, authorize('student'), [
  body('hostelId').notEmpty().withMessage('Hostel ID is required'),
  body('roomType').isIn(['single', 'double', 'shared']).withMessage('Invalid room type'),
  body('moveInDate').isISO8601().withMessage('Valid move-in date is required'),
  body('duration').isInt({ min: 1 }).withMessage('Duration must be at least 1 month'),
  body('message').optional().isLength({ max: 500 }).withMessage('Message too long'),
  validate
], createBooking);

router.get('/student/my-bookings', authenticate, authorize('student'), getStudentBookings);
router.post('/:id/cancel', authenticate, authorize('student'), [
  body('reason').optional().isLength({ max: 500 }).withMessage('Reason too long'),
  validate
], cancelBooking);

// Owner routes
router.get('/owner/bookings', authenticate, authorize('owner'), getOwnerBookings);
router.get('/owner/stats', authenticate, authorize('owner'), getBookingStats);
router.put('/:id/status', authenticate, authorize('owner'), [
  body('status').isIn(['confirmed', 'rejected']).withMessage('Invalid status'),
  body('message').optional().isLength({ max: 500 }).withMessage('Message too long'),
  validate
], updateBookingStatus);

// Common routes
router.get('/:id', authenticate, getBooking);

export default router;
