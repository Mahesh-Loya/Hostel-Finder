import express from 'express';
import { body } from 'express-validator';
import { 
  createReview, 
  getHostelReviews, 
  updateReview, 
  deleteReview,
  flagReview,
  getMyReviews
} from '../controllers/reviewController.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validation.js';

const router = express.Router();

// Get reviews for a hostel (public)
router.get('/hostel/:hostelId', getHostelReviews);

// Get my reviews (student)
router.get('/my-reviews', authenticate, authorize('student'), getMyReviews);

// Create review (students only)
router.post('/hostel/:hostelId', authenticate, authorize('student'), [
  body('ratings.overall').isInt({ min: 1, max: 5 }).withMessage('Overall rating must be between 1 and 5'),
  body('ratings.cleanliness').isInt({ min: 1, max: 5 }).withMessage('Cleanliness rating must be between 1 and 5'),
  body('ratings.facilities').isInt({ min: 1, max: 5 }).withMessage('Facilities rating must be between 1 and 5'),
  body('ratings.valueForMoney').isInt({ min: 1, max: 5 }).withMessage('Value for money rating must be between 1 and 5'),
  body('ratings.ownerResponsiveness').isInt({ min: 1, max: 5 }).withMessage('Owner responsiveness rating must be between 1 and 5'),
  body('comment').optional().isLength({ max: 500 }).withMessage('Comment must be less than 500 characters'),
  validate
], createReview);

// Update review
router.put('/:reviewId', authenticate, authorize('student'), updateReview);

// Delete review
router.delete('/:reviewId', authenticate, authorize('student', 'admin'), deleteReview);

// Flag review
router.post('/:reviewId/flag', authenticate, [
  body('reason').notEmpty().withMessage('Reason is required'),
  validate
], flagReview);

export default router;
