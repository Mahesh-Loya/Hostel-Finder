import express from 'express';
import { authenticate } from '../middleware/auth.js';
import {
  getForumPosts,
  getForumPostById,
  createForumPost,
  addReply,
  votePost,
  voteReply,
  deleteReply,
  deleteForumPost,
  getForumStats
} from '../controllers/forumController.js';

const router = express.Router();

// Public routes
router.get('/posts', getForumPosts);
router.get('/posts/:id', getForumPostById);
router.get('/stats', getForumStats);

// Protected routes (require authentication)
router.post('/posts', authenticate, createForumPost);
router.post('/posts/:id/replies', authenticate, addReply);
router.post('/posts/:id/vote', authenticate, votePost);
router.post('/posts/:id/replies/:replyId/vote', authenticate, voteReply);
router.delete('/posts/:id', authenticate, deleteForumPost);
router.delete('/posts/:id/replies/:replyId', authenticate, deleteReply);

export default router;
