import ForumPost from '../models/ForumPost.js';
import { createNotification } from './notificationController.js';

// Get all posts for a university
export const getForumPosts = async (req, res) => {
  try {
    const { university, category, sortBy = 'recent', page = 1, limit = 20 } = req.query;
    
    const query = {};
    if (university) query.university = university;
    if (category) query.category = category;
    
    let sort = {};
    switch (sortBy) {
      case 'popular':
        sort = { upvotes: -1, views: -1 };
        break;
      case 'trending':
        sort = { replies: -1, upvotes: -1 };
        break;
      case 'recent':
      default:
        sort = { createdAt: -1 };
    }
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const posts = await ForumPost.find(query)
      .populate('author', 'name university')
      .populate('replies.author', 'name university')
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit));
    
    const total = await ForumPost.countDocuments(query);
    
    res.json({
      posts,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    console.error('Get forum posts error:', error);
    res.status(500).json({ message: 'Failed to fetch forum posts', error: error.message });
  }
};

// Get single post by ID
export const getForumPostById = async (req, res) => {
  try {
    const post = await ForumPost.findById(req.params.id)
      .populate('author', 'name university')
      .populate('replies.author', 'name university');
    
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }
    
    // Increment view count
    post.views += 1;
    await post.save();
    
    res.json({ post });
  } catch (error) {
    console.error('Get forum post error:', error);
    res.status(500).json({ message: 'Failed to fetch post', error: error.message });
  }
};

// Create new post
export const createForumPost = async (req, res) => {
  try {
    const { university, category, title, content, tags, isAnonymous } = req.body;
    
    // Validate required fields
    if (!university || !category || !title || !content) {
      return res.status(400).json({ message: 'Missing required fields' });
    }
    
    const post = new ForumPost({
      university,
      category,
      title,
      content,
      author: req.userId,
      tags: tags || [],
      isAnonymous: isAnonymous || false
    });
    
    await post.save();
    await post.populate('author', 'name university');
    
    res.status(201).json({
      message: 'Post created successfully',
      post
    });
  } catch (error) {
    console.error('Create forum post error:', error);
    res.status(500).json({ message: 'Failed to create post', error: error.message });
  }
};

// Add reply to post
export const addReply = async (req, res) => {
  try {
    const { content } = req.body;
    
    if (!content) {
      return res.status(400).json({ message: 'Reply content is required' });
    }
    
    const post = await ForumPost.findById(req.params.id);
    
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }
    
    if (post.isLocked) {
      return res.status(403).json({ message: 'This post is locked' });
    }
    
    post.replies.push({
      author: req.userId,
      content
    });
    
    post.updatedAt = Date.now();
    await post.save();
    await post.populate('replies.author', 'name university');
    await post.populate('author', 'name');
    
    // Send notification to post author (if not replying to own post)
    if (post.author._id.toString() !== req.userId.toString()) {
      try {
        await createNotification(
          post.author._id,
          'forum_reply',
          'New Reply on Your Post',
          `${req.user.name} replied to your post: "${post.title.substring(0, 50)}${post.title.length > 50 ? '...' : ''}"`,
          `/forum/${post._id}`,
          { postId: post._id, replyAuthor: req.userId }
        );
      } catch (notifError) {
        console.error('Failed to create notification:', notifError);
        // Don't fail the reply if notification fails
      }
    }
    
    res.json({
      message: 'Reply added successfully',
      post
    });
  } catch (error) {
    console.error('Add reply error:', error);
    res.status(500).json({ message: 'Failed to add reply', error: error.message });
  }
};

// Upvote/downvote post
export const votePost = async (req, res) => {
  try {
    const { voteType } = req.body; // 'upvote' or 'downvote'
    const post = await ForumPost.findById(req.params.id);
    
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }
    
    const userId = req.userId;
    
    // Remove existing votes
    post.upvotes = post.upvotes.filter(id => id.toString() !== userId.toString());
    post.downvotes = post.downvotes.filter(id => id.toString() !== userId.toString());
    
    // Add new vote
    if (voteType === 'upvote') {
      post.upvotes.push(userId);
    } else if (voteType === 'downvote') {
      post.downvotes.push(userId);
    }
    
    await post.save();
    
    res.json({
      message: 'Vote recorded',
      upvoteCount: post.upvotes.length,
      downvoteCount: post.downvotes.length
    });
  } catch (error) {
    console.error('Vote post error:', error);
    res.status(500).json({ message: 'Failed to vote', error: error.message });
  }
};

// Upvote/downvote reply
export const voteReply = async (req, res) => {
  try {
    const { voteType } = req.body;
    const { id: postId, replyId } = req.params;
    
    const post = await ForumPost.findById(postId);
    
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }
    
    const reply = post.replies.id(replyId);
    
    if (!reply) {
      return res.status(404).json({ message: 'Reply not found' });
    }
    
    const userId = req.userId;
    
    // Remove existing votes
    reply.upvotes = reply.upvotes.filter(id => id.toString() !== userId.toString());
    reply.downvotes = reply.downvotes.filter(id => id.toString() !== userId.toString());
    
    // Add new vote
    if (voteType === 'upvote') {
      reply.upvotes.push(userId);
    } else if (voteType === 'downvote') {
      reply.downvotes.push(userId);
    }
    
    await post.save();
    
    res.json({
      message: 'Vote recorded',
      upvoteCount: reply.upvotes.length,
      downvoteCount: reply.downvotes.length
    });
  } catch (error) {
    console.error('Vote reply error:', error);
    res.status(500).json({ message: 'Failed to vote', error: error.message });
  }
};

// Delete reply (author or admin only)
export const deleteReply = async (req, res) => {
  try {
    const { id: postId, replyId } = req.params;
    const post = await ForumPost.findById(postId);
    
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }
    
    const reply = post.replies.id(replyId);
    
    if (!reply) {
      return res.status(404).json({ message: 'Reply not found' });
    }
    
    // Check if user is reply author or admin
    const isAuthor = reply.author.toString() === req.userId.toString();
    const isAdmin = req.user?.role === 'admin';
    
    if (!isAuthor && !isAdmin) {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    
    reply.remove();
    await post.save();
    
    res.json({ message: 'Reply deleted successfully' });
  } catch (error) {
    console.error('Delete reply error:', error);
    res.status(500).json({ message: 'Failed to delete reply', error: error.message });
  }
};

// Delete post (author or admin only)
export const deleteForumPost = async (req, res) => {
  try {
    const post = await ForumPost.findById(req.params.id);
    
    if (!post) {
      return res.status(404).json({ message: 'Post not found' });
    }
    
    // Check if user is author or admin
    const isAuthor = post.author.toString() === req.userId.toString();
    const isAdmin = req.user?.role === 'admin';
    
    if (!isAuthor && !isAdmin) {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    
    await ForumPost.findByIdAndDelete(req.params.id);
    
    res.json({ message: 'Post deleted successfully' });
  } catch (error) {
    console.error('Delete post error:', error);
    res.status(500).json({ message: 'Failed to delete post', error: error.message });
  }
};

// Get forum statistics
export const getForumStats = async (req, res) => {
  try {
    const { university } = req.query;
    
    const query = university ? { university } : {};
    
    const totalPosts = await ForumPost.countDocuments(query);
    const totalReplies = await ForumPost.aggregate([
      { $match: query },
      { $project: { replyCount: { $size: '$replies' } } },
      { $group: { _id: null, total: { $sum: '$replyCount' } } }
    ]);
    
    const categoryStats = await ForumPost.aggregate([
      { $match: query },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    
    res.json({
      totalPosts,
      totalReplies: totalReplies[0]?.total || 0,
      categoryStats
    });
  } catch (error) {
    console.error('Get forum stats error:', error);
    res.status(500).json({ message: 'Failed to fetch stats', error: error.message });
  }
};
