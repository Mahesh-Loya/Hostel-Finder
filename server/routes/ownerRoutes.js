import express from 'express';
import { getOwnerEarnings } from '../controllers/ownerController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

// Get owner earnings
router.get('/earnings', authenticate, authorize('owner'), getOwnerEarnings);

export default router;
