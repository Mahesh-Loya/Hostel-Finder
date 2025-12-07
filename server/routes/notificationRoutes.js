import express from 'express';
import {
  getUserNotifications,
  getUnreadCount,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  deleteAllRead
} from '../controllers/notificationController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Get user notifications
router.get('/', authenticate, getUserNotifications);

// Get unread count
router.get('/unread-count', authenticate, getUnreadCount);

// Mark notification as read
router.put('/:id/read', authenticate, markAsRead);

// Mark all as read
router.put('/mark-all-read', authenticate, markAllAsRead);

// Delete notification
router.delete('/:id', authenticate, deleteNotification);

// Delete all read notifications
router.delete('/read/all', authenticate, deleteAllRead);

export default router;
