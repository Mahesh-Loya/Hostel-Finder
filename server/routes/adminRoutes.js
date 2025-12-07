import express from 'express';
import { body } from 'express-validator';
import { 
  getPendingHostels, 
  approveHostel, 
  rejectHostel,
  getAllUsers,
  toggleUserStatus,
  getFlaggedReviews,
  resolveFlaggedReview,
  getDashboardStats,
  recordMoveIn,
  getCommissionTracking,
  getAllBookings,
  getBookingDetails
} from '../controllers/adminController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validation.js';

const router = express.Router();

// All routes require admin authentication
router.use(authenticate, authorize('admin'));

// Dashboard
router.get('/dashboard/stats', getDashboardStats);

// Hostel management
router.get('/hostels/pending', getPendingHostels);
router.put('/hostels/:hostelId/approve', approveHostel);
router.put('/hostels/:hostelId/reject', [
  body('reason').notEmpty().withMessage('Rejection reason is required'),
  validate
], rejectHostel);

// User management
router.get('/users', getAllUsers);
router.put('/users/:userId/toggle-status', toggleUserStatus);

// Review management
router.get('/reviews/flagged', getFlaggedReviews);
router.put('/reviews/:reviewId/resolve', [
  body('action').isIn(['approve', 'delete']).withMessage('Invalid action'),
  validate
], resolveFlaggedReview);

// Commission tracking
router.get('/commission', getCommissionTracking);
router.put('/commission/:contactRevealId/record-move-in', [
  body('commissionAmount').isNumeric().withMessage('Commission amount must be a number'),
  validate
], recordMoveIn);

// Booking management
router.get('/bookings', getAllBookings);
router.get('/bookings/:id', getBookingDetails);

export default router;
