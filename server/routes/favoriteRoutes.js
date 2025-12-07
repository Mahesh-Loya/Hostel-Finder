import express from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import {
  toggleFavorite,
  getFavorites,
  checkFavorite,
  getFavoriteIds
} from '../controllers/favoriteController.js';

const router = express.Router();

// All routes require authentication and student role
router.use(authenticate);
router.use(authorize('student'));

// Get all favorites for current user
router.get('/', getFavorites);

// Get favorite IDs (for checking multiple hostels at once)
router.get('/ids', getFavoriteIds);

// Check if specific hostel is favorited
router.get('/:hostelId/check', checkFavorite);

// Toggle favorite
router.post('/:hostelId/toggle', toggleFavorite);

export default router;
