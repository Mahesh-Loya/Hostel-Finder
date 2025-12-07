import express from 'express';
import { 
  createHostel, 
  getHostels, 
  getHostel, 
  updateHostel, 
  deleteHostel,
  getOwnerHostels,
  revealContact,
  deletePhoto,
  getContactedHostels
} from '../controllers/hostelController.js';
import { authenticate, authorize, optionalAuth } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

const router = express.Router();

// Public routes
router.get('/', optionalAuth, getHostels);
router.get('/:id', optionalAuth, getHostel);

// Student routes
router.post('/:id/reveal-contact', authenticate, authorize('student'), revealContact);
router.get('/student/contacted', authenticate, authorize('student'), getContactedHostels);

// Owner routes
router.post('/', authenticate, authorize('owner'), upload.array('photos', 15), createHostel);
router.put('/:id', authenticate, authorize('owner'), upload.array('photos', 15), updateHostel);
router.delete('/:id', authenticate, authorize('owner', 'admin'), deleteHostel);
router.get('/owner/my-hostels', authenticate, authorize('owner'), getOwnerHostels);
router.delete('/:hostelId/photos/:photoId', authenticate, authorize('owner'), deletePhoto);

export default router;
