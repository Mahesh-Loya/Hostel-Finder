import Review from '../models/Review.js';
import Hostel from '../models/Hostel.js';
import ContactReveal from '../models/ContactReveal.js';
import Booking from '../models/Booking.js';
import User from '../models/User.js';

// Create review
export const createReview = async (req, res) => {
  try {
    const { hostelId } = req.params;
    const { ratings, comment, photos } = req.body;
    
    // Check email verification
    const user = await User.findById(req.userId);
    if (!user.isEmailVerified) {
      return res.status(403).json({ 
        message: 'Please verify your email before submitting reviews. Check your inbox for the verification link.',
        requiresVerification: true
      });
    }
    
    // Check if hostel exists
    const hostel = await Hostel.findById(hostelId);
    if (!hostel) {
      return res.status(404).json({ message: 'Hostel not found' });
    }
    
    // Check if review already exists
    const existingReview = await Review.findOne({
      hostel: hostelId,
      student: req.userId
    });
    
    if (existingReview) {
      return res.status(400).json({ message: 'You have already reviewed this hostel' });
    }
    
    // Check if student has a confirmed/completed booking (verified review)
    const verifiedBooking = await Booking.findOne({
      hostel: hostelId,
      student: req.userId,
      status: { $in: ['confirmed', 'completed'] }
    });
    
    // Create review
    const review = new Review({
      hostel: hostelId,
      student: req.userId,
      ratings,
      comment,
      photos: photos || [],
      isVerifiedBooking: !!verifiedBooking
    });
    
    await review.save();
    
    // Update hostel average rating
    await updateHostelRating(hostelId);
    
    res.status(201).json({
      message: 'Review submitted successfully',
      review
    });
  } catch (error) {
    console.error('Create review error:', error);
    res.status(500).json({ message: 'Failed to create review', error: error.message });
  }
};

// Get reviews for a hostel
export const getHostelReviews = async (req, res) => {
  try {
    const { hostelId } = req.params;
    const { page = 1, limit = 10, sortBy = 'createdAt' } = req.query;
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const reviews = await Review.find({ 
      hostel: hostelId, 
      isApproved: true,
      isFlagged: false
    })
      .populate('student', 'name university')
      .sort({ [sortBy]: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    const total = await Review.countDocuments({ 
      hostel: hostelId, 
      isApproved: true,
      isFlagged: false
    });
    
    res.json({
      reviews,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Get reviews error:', error);
    res.status(500).json({ message: 'Failed to fetch reviews', error: error.message });
  }
};

// Update review
export const updateReview = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const { ratings, comment } = req.body;
    
    const review = await Review.findById(reviewId);
    
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }
    
    // Check ownership
    if (review.student.toString() !== req.userId.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this review' });
    }
    
    // Update review
    if (ratings) review.ratings = ratings;
    if (comment !== undefined) review.comment = comment;
    
    await review.save();
    
    // Update hostel average rating
    await updateHostelRating(review.hostel);
    
    res.json({
      message: 'Review updated successfully',
      review
    });
  } catch (error) {
    console.error('Update review error:', error);
    res.status(500).json({ message: 'Failed to update review', error: error.message });
  }
};

// Delete review
export const deleteReview = async (req, res) => {
  try {
    const { reviewId } = req.params;
    
    const review = await Review.findById(reviewId);
    
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }
    
    // Check ownership or admin
    if (review.student.toString() !== req.userId.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this review' });
    }
    
    const hostelId = review.hostel;
    await Review.findByIdAndDelete(reviewId);
    
    // Update hostel average rating
    await updateHostelRating(hostelId);
    
    res.json({ message: 'Review deleted successfully' });
  } catch (error) {
    console.error('Delete review error:', error);
    res.status(500).json({ message: 'Failed to delete review', error: error.message });
  }
};

// Flag review
export const flagReview = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const { reason } = req.body;
    
    const review = await Review.findById(reviewId);
    
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }
    
    review.isFlagged = true;
    review.flagReason = reason;
    await review.save();
    
    res.json({ message: 'Review flagged for admin review' });
  } catch (error) {
    console.error('Flag review error:', error);
    res.status(500).json({ message: 'Failed to flag review', error: error.message });
  }
};

// Helper function to update hostel rating
async function updateHostelRating(hostelId) {
  const reviews = await Review.find({ 
    hostel: hostelId, 
    isApproved: true,
    isFlagged: false
  });
  
  if (reviews.length === 0) {
    await Hostel.findByIdAndUpdate(hostelId, {
      averageRating: 0,
      totalReviews: 0
    });
    return;
  }
  
  const totalRating = reviews.reduce((sum, review) => sum + review.ratings.overall, 0);
  const averageRating = totalRating / reviews.length;
  
  await Hostel.findByIdAndUpdate(hostelId, {
    averageRating: Math.round(averageRating * 10) / 10,
    totalReviews: reviews.length
  });
}

// Get my reviews (student)
export const getMyReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ student: req.userId })
      .populate('hostel', 'name address photos')
      .sort({ createdAt: -1 });
    
    res.json({ reviews });
  } catch (error) {
    console.error('Get my reviews error:', error);
    res.status(500).json({ message: 'Failed to fetch reviews', error: error.message });
  }
};
