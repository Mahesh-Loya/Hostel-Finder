import Hostel from '../models/Hostel.js';
import User from '../models/User.js';
import Review from '../models/Review.js';
import ContactReveal from '../models/ContactReveal.js';
import Booking from '../models/Booking.js';
import { sendListingApprovalEmail } from '../utils/email.js';

// Get pending hostels
export const getPendingHostels = async (req, res) => {
  try {
    const hostels = await Hostel.find({ status: 'pending' })
      .populate('owner', 'name businessName email phone')
      .sort({ createdAt: -1 });
    
    res.json({ hostels });
  } catch (error) {
    console.error('Get pending hostels error:', error);
    res.status(500).json({ message: 'Failed to fetch pending hostels', error: error.message });
  }
};

// Approve hostel
export const approveHostel = async (req, res) => {
  try {
    const { hostelId } = req.params;
    
    const hostel = await Hostel.findById(hostelId).populate('owner', 'name email');
    
    if (!hostel) {
      return res.status(404).json({ message: 'Hostel not found' });
    }
    
    hostel.status = 'approved';
    hostel.rejectionReason = undefined;
    await hostel.save();
    
    // Send approval email
    await sendListingApprovalEmail(
      hostel.owner.email,
      hostel.owner.name,
      hostel.name,
      'approved'
    );
    
    res.json({
      message: 'Hostel approved successfully',
      hostel
    });
  } catch (error) {
    console.error('Approve hostel error:', error);
    res.status(500).json({ message: 'Failed to approve hostel', error: error.message });
  }
};

// Reject hostel
export const rejectHostel = async (req, res) => {
  try {
    const { hostelId } = req.params;
    const { reason } = req.body;
    
    const hostel = await Hostel.findById(hostelId).populate('owner', 'name email');
    
    if (!hostel) {
      return res.status(404).json({ message: 'Hostel not found' });
    }
    
    hostel.status = 'rejected';
    hostel.rejectionReason = reason;
    await hostel.save();
    
    // Send rejection email
    await sendListingApprovalEmail(
      hostel.owner.email,
      hostel.owner.name,
      hostel.name,
      'rejected',
      reason
    );
    
    res.json({
      message: 'Hostel rejected',
      hostel
    });
  } catch (error) {
    console.error('Reject hostel error:', error);
    res.status(500).json({ message: 'Failed to reject hostel', error: error.message });
  }
};

// Get all users
export const getAllUsers = async (req, res) => {
  try {
    const { role, page = 1, limit = 20 } = req.query;
    
    const query = {};
    if (role) query.role = role;
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const users = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));
    
    const total = await User.countDocuments(query);
    
    res.json({
      users,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / parseInt(limit)),
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Get users error:', error);
    res.status(500).json({ message: 'Failed to fetch users', error: error.message });
  }
};

// Toggle user active status
export const toggleUserStatus = async (req, res) => {
  try {
    const { userId } = req.params;
    
    const user = await User.findById(userId);
    
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    user.isActive = !user.isActive;
    await user.save();
    
    res.json({
      message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully`,
      user: user.toJSON()
    });
  } catch (error) {
    console.error('Toggle user status error:', error);
    res.status(500).json({ message: 'Failed to update user status', error: error.message });
  }
};

// Get flagged reviews
export const getFlaggedReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ isFlagged: true })
      .populate('student', 'name email')
      .populate('hostel', 'name')
      .sort({ createdAt: -1 });
    
    res.json({ reviews });
  } catch (error) {
    console.error('Get flagged reviews error:', error);
    res.status(500).json({ message: 'Failed to fetch flagged reviews', error: error.message });
  }
};

// Resolve flagged review
export const resolveFlaggedReview = async (req, res) => {
  try {
    const { reviewId } = req.params;
    const { action } = req.body; // 'approve' or 'delete'
    
    const review = await Review.findById(reviewId);
    
    if (!review) {
      return res.status(404).json({ message: 'Review not found' });
    }
    
    if (action === 'approve') {
      review.isFlagged = false;
      review.flagReason = undefined;
      await review.save();
      res.json({ message: 'Review approved' });
    } else if (action === 'delete') {
      await Review.findByIdAndDelete(reviewId);
      res.json({ message: 'Review deleted' });
    } else {
      return res.status(400).json({ message: 'Invalid action' });
    }
  } catch (error) {
    console.error('Resolve review error:', error);
    res.status(500).json({ message: 'Failed to resolve review', error: error.message });
  }
};

// Get dashboard statistics
export const getDashboardStats = async (req, res) => {
  try {
    const [
      totalStudents,
      totalOwners,
      totalHostels,
      pendingHostels,
      approvedHostels,
      totalReviews,
      flaggedReviews,
      totalContactReveals,
      totalBookings,
      pendingBookings,
      confirmedBookings
    ] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'owner' }),
      Hostel.countDocuments(),
      Hostel.countDocuments({ status: 'pending' }),
      Hostel.countDocuments({ status: 'approved' }),
      Review.countDocuments(),
      Review.countDocuments({ isFlagged: true }),
      ContactReveal.countDocuments(),
      Booking.countDocuments(),
      Booking.countDocuments({ status: 'pending' }),
      Booking.countDocuments({ status: 'confirmed' })
    ]);
    
    // Calculate total revenue and commission from paid bookings
    const revenueData = await Booking.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { 
        $group: { 
          _id: null, 
          totalRevenue: { $sum: '$totalAmount' },
          totalCommission: { $sum: '$platformCommission' },
          totalOwnerPayouts: { $sum: '$ownerPayout' }
        } 
      }
    ]);
    const totalRevenue = revenueData[0]?.totalRevenue || 0;
    const totalCommission = revenueData[0]?.totalCommission || 0;
    const totalOwnerPayouts = revenueData[0]?.totalOwnerPayouts || 0;
    
    // Count paid bookings
    const paidBookings = await Booking.countDocuments({ paymentStatus: 'paid' });
    
    // Get recent activity
    const recentHostels = await Hostel.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('owner', 'name businessName');
    
    const recentReviews = await Review.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('student', 'name')
      .populate('hostel', 'name');
    
    // Get recent bookings
    const recentBookings = await Booking.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('student', 'name email')
      .populate('hostel', 'name address');
    
    res.json({
      stats: {
        totalStudents,
        totalOwners,
        totalHostels,
        pendingHostels,
        approvedHostels,
        totalReviews,
        flaggedReviews,
        totalContactReveals,
        totalBookings,
        pendingBookings,
        confirmedBookings,
        paidBookings,
        totalRevenue,
        totalCommission,
        totalOwnerPayouts
      },
      recentActivity: {
        hostels: recentHostels,
        reviews: recentReviews,
        bookings: recentBookings
      }
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({ message: 'Failed to fetch dashboard stats', error: error.message });
  }
};

// Record move-in (honor system)
export const recordMoveIn = async (req, res) => {
  try {
    const { contactRevealId } = req.params;
    const { commissionAmount } = req.body;
    
    const contactReveal = await ContactReveal.findById(contactRevealId);
    
    if (!contactReveal) {
      return res.status(404).json({ message: 'Contact reveal record not found' });
    }
    
    contactReveal.movedIn = true;
    contactReveal.moveInDate = new Date();
    contactReveal.commissionAmount = commissionAmount;
    await contactReveal.save();
    
    res.json({
      message: 'Move-in recorded successfully',
      contactReveal
    });
  } catch (error) {
    console.error('Record move-in error:', error);
    res.status(500).json({ message: 'Failed to record move-in', error: error.message });
  }
};

// Get commission tracking
export const getCommissionTracking = async (req, res) => {
  try {
    const moveIns = await ContactReveal.find({ movedIn: true })
      .populate('student', 'name email phone')
      .populate('hostel', 'name owner')
      .populate({
        path: 'hostel',
        populate: {
          path: 'owner',
          select: 'name businessName email phone'
        }
      })
      .sort({ moveInDate: -1 });
    
    const totalCommission = moveIns.reduce((sum, moveIn) => {
      return sum + (moveIn.commissionAmount || 0);
    }, 0);
    
    const paidCommission = moveIns
      .filter(m => m.commissionPaid)
      .reduce((sum, moveIn) => sum + (moveIn.commissionAmount || 0), 0);
    
    const pendingCommission = totalCommission - paidCommission;
    
    res.json({
      moveIns,
      summary: {
        totalMoveIns: moveIns.length,
        totalCommission,
        paidCommission,
        pendingCommission
      }
    });
  } catch (error) {
    console.error('Get commission tracking error:', error);
    res.status(500).json({ message: 'Failed to fetch commission tracking', error: error.message });
  }
};

// Get all bookings (admin view with filters)
export const getAllBookings = async (req, res) => {
  try {
    const { 
      status, 
      paymentStatus, 
      page = 1, 
      limit = 20,
      sortBy = 'createdAt',
      order = 'desc'
    } = req.query;
    
    const query = {};
    if (status) query.status = status;
    if (paymentStatus) query.paymentStatus = paymentStatus;
    
    const bookings = await Booking.find(query)
      .populate('student', 'name email phone university')
      .populate('hostel', 'name address owner')
      .populate({
        path: 'hostel',
        populate: {
          path: 'owner',
          select: 'name email businessName'
        }
      })
      .sort({ [sortBy]: order === 'desc' ? -1 : 1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));
    
    const total = await Booking.countDocuments(query);
    
    // Calculate summary stats
    const stats = {
      total,
      byStatus: {
        pending: await Booking.countDocuments({ status: 'pending' }),
        confirmed: await Booking.countDocuments({ status: 'confirmed' }),
        rejected: await Booking.countDocuments({ status: 'rejected' }),
        cancelled: await Booking.countDocuments({ status: 'cancelled' }),
        completed: await Booking.countDocuments({ status: 'completed' })
      },
      byPaymentStatus: {
        pending: await Booking.countDocuments({ paymentStatus: 'pending' }),
        paid: await Booking.countDocuments({ paymentStatus: 'paid' }),
        failed: await Booking.countDocuments({ paymentStatus: 'failed' }),
        refunded: await Booking.countDocuments({ paymentStatus: 'refunded' })
      }
    };
    
    res.json({
      bookings,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / parseInt(limit))
      },
      stats
    });
  } catch (error) {
    console.error('Get all bookings error:', error);
    res.status(500).json({ message: 'Failed to fetch bookings', error: error.message });
  }
};

// Get single booking details (admin)
export const getBookingDetails = async (req, res) => {
  try {
    const { id } = req.params;
    
    const booking = await Booking.findById(id)
      .populate('student', 'name email phone university gender')
      .populate('hostel')
      .populate({
        path: 'hostel',
        populate: {
          path: 'owner',
          select: 'name email businessName phone'
        }
      });
    
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    
    res.json({ booking });
  } catch (error) {
    console.error('Get booking details error:', error);
    res.status(500).json({ message: 'Failed to fetch booking details', error: error.message });
  }
};
