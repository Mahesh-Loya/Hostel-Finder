import Booking from '../models/Booking.js';
import Hostel from '../models/Hostel.js';
import User from '../models/User.js';
import { createNotification } from './notificationController.js';
import { sendBookingNotification } from '../utils/email.js';

// Create booking
export const createBooking = async (req, res) => {
  try {
    const { hostelId, roomType, moveInDate, duration, message } = req.body;
    
    // Check email verification
    const user = await User.findById(req.userId);
    if (!user.isEmailVerified) {
      return res.status(403).json({ 
        message: 'Please verify your email before creating bookings. Check your inbox for the verification link.',
        requiresVerification: true
      });
    }
    
    // Validate hostel
    const hostel = await Hostel.findById(hostelId).populate('owner', 'email name');
    if (!hostel) {
      return res.status(404).json({ message: 'Hostel not found' });
    }
    
    // Check if room type is available
    if (!hostel.pricing[roomType]?.available) {
      return res.status(400).json({ message: 'Selected room type is not available' });
    }
    
    // Calculate total amount
    const monthlyRent = hostel.pricing[roomType].rent;
    const totalAmount = monthlyRent * duration;
    
    // Check for existing pending booking
    const existingBooking = await Booking.findOne({
      hostel: hostelId,
      student: req.userId,
      status: 'pending'
    });
    
    if (existingBooking) {
      return res.status(400).json({ 
        message: 'You already have a pending booking for this hostel' 
      });
    }
    
    // Create booking
    const booking = new Booking({
      hostel: hostelId,
      student: req.userId,
      roomType,
      moveInDate,
      duration,
      totalAmount,
      message
    });
    
    await booking.save();
    
    // Populate booking details
    await booking.populate([
      { path: 'student', select: 'name email phone university' },
      { path: 'hostel', select: 'name address contact' }
    ]);
    
    // Create in-app notification for owner
    try {
      await createNotification(
        hostel.owner._id,
        'booking_created',
        'New Booking Request',
        `${booking.student.name} has requested to book ${hostel.name}`,
        `/owner/bookings`,
        { bookingId: booking._id, hostelId: hostel._id }
      );
    } catch (notifError) {
      console.error('Notification creation failed:', notifError);
    }
    
    // Notify admin about new booking
    try {
      const adminUsers = await User.find({ role: 'admin' });
      for (const admin of adminUsers) {
        await createNotification(
          admin._id,
          'booking_created',
          'New Booking on Platform',
          `${booking.student.name} booked ${hostel.name} for ₹${totalAmount.toLocaleString()}`,
          `/admin/dashboard`,
          { bookingId: booking._id, amount: totalAmount }
        );
      }
    } catch (notifError) {
      console.error('Admin notification failed:', notifError);
    }
    
    // Send email notification to owner
    try {
      await sendBookingNotification(
        hostel.owner.email,
        hostel.owner.name,
        booking
      );
    } catch (emailError) {
      console.error('Email notification failed:', emailError);
    }
    
    res.status(201).json({
      message: 'Booking request submitted successfully',
      booking
    });
  } catch (error) {
    console.error('Create booking error:', error);
    res.status(500).json({ message: 'Failed to create booking', error: error.message });
  }
};

// Get student bookings
export const getStudentBookings = async (req, res) => {
  try {
    const { status } = req.query;
    
    const query = { student: req.userId };
    if (status) {
      query.status = status;
    }
    
    const bookings = await Booking.find(query)
      .populate('hostel', 'name address photos pricing contact')
      .sort({ createdAt: -1 });
    
    res.json({ bookings });
  } catch (error) {
    console.error('Get student bookings error:', error);
    res.status(500).json({ message: 'Failed to fetch bookings', error: error.message });
  }
};

// Get owner bookings
export const getOwnerBookings = async (req, res) => {
  try {
    const { status } = req.query;
    
    console.log('📋 Fetching bookings for owner:', req.userId);
    
    // Get owner's hostels
    const hostels = await Hostel.find({ owner: req.userId }).select('_id');
    const hostelIds = hostels.map(h => h._id);
    
    console.log('🏠 Owner has', hostels.length, 'hostels');
    
    if (hostelIds.length === 0) {
      return res.json({ 
        bookings: [],
        message: 'No hostels found. Create a hostel first to receive bookings.'
      });
    }
    
    const query = { hostel: { $in: hostelIds } };
    if (status) {
      query.status = status;
    }
    
    const bookings = await Booking.find(query)
      .populate('hostel', 'name address photos')
      .populate('student', 'name email phone university')
      .sort({ createdAt: -1 });
    
    console.log('📦 Found', bookings.length, 'bookings');
    
    res.json({ bookings });
  } catch (error) {
    console.error('❌ Get owner bookings error:', error);
    res.status(500).json({ message: 'Failed to fetch bookings', error: error.message });
  }
};

// Get booking by ID
export const getBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate('hostel', 'name address photos pricing contact')
      .populate('student', 'name email phone university');
    
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    
    // Check authorization
    const hostel = await Hostel.findById(booking.hostel._id);
    if (booking.student._id.toString() !== req.userId.toString() && 
        hostel.owner.toString() !== req.userId.toString()) {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    
    res.json({ booking });
  } catch (error) {
    console.error('Get booking error:', error);
    res.status(500).json({ message: 'Failed to fetch booking', error: error.message });
  }
};

// Update booking status (owner)
export const updateBookingStatus = async (req, res) => {
  try {
    const { status, message } = req.body;
    
    const booking = await Booking.findById(req.params.id)
      .populate('hostel', 'owner')
      .populate('student', 'email name');
    
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    
    // Check if user is the owner
    if (booking.hostel.owner.toString() !== req.userId.toString()) {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    
    // Update booking
    booking.status = status;
    if (message) {
      booking.ownerResponse = {
        message,
        respondedAt: new Date()
      };
    }
    
    await booking.save();
    
    // Create in-app notification for student
    try {
      const notifType = status === 'confirmed' ? 'booking_confirmed' : 'booking_rejected';
      const notifTitle = status === 'confirmed' ? 'Booking Confirmed!' : 'Booking Rejected';
      const notifMessage = status === 'confirmed' 
        ? `Your booking request has been confirmed. Please proceed with payment.`
        : `Your booking request has been rejected. ${message || ''}`;
      
      await createNotification(
        booking.student._id,
        notifType,
        notifTitle,
        notifMessage,
        `/student/bookings`,
        { bookingId: booking._id }
      );
    } catch (notifError) {
      console.error('Notification creation failed:', notifError);
    }
    
    // Notify admin about booking status change
    try {
      const adminUsers = await User.find({ role: 'admin' });
      const statusText = status === 'confirmed' ? 'confirmed' : 'rejected';
      for (const admin of adminUsers) {
        await createNotification(
          admin._id,
          notifType,
          `Booking ${statusText.charAt(0).toUpperCase() + statusText.slice(1)}`,
          `Owner ${statusText} booking for ${booking.student.name}. ${status === 'confirmed' ? 'Awaiting payment.' : ''}`,
          `/admin/dashboard`,
          { bookingId: booking._id, status }
        );
      }
    } catch (notifError) {
      console.error('Admin notification failed:', notifError);
    }
    
    // Send email notification to student
    try {
      await sendBookingNotification(
        booking.student.email,
        booking.student.name,
        booking,
        true // isStatusUpdate
      );
    } catch (emailError) {
      console.error('Email notification failed:', emailError);
    }
    
    res.json({
      message: 'Booking status updated successfully',
      booking
    });
  } catch (error) {
    console.error('Update booking status error:', error);
    res.status(500).json({ message: 'Failed to update booking', error: error.message });
  }
};

// Cancel booking (student)
export const cancelBooking = async (req, res) => {
  try {
    const { reason } = req.body;
    
    const booking = await Booking.findById(req.params.id);
    
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    
    // Check if user is the student
    if (booking.student.toString() !== req.userId.toString()) {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    
    // Check if booking can be cancelled
    if (booking.status === 'completed' || booking.status === 'cancelled') {
      return res.status(400).json({ message: 'Booking cannot be cancelled' });
    }
    
    // Update booking
    booking.status = 'cancelled';
    booking.cancellationReason = reason;
    booking.cancelledBy = 'student';
    booking.cancelledAt = new Date();
    
    await booking.save();
    
    res.json({
      message: 'Booking cancelled successfully',
      booking
    });
  } catch (error) {
    console.error('Cancel booking error:', error);
    res.status(500).json({ message: 'Failed to cancel booking', error: error.message });
  }
};

// Get booking stats (owner)
export const getBookingStats = async (req, res) => {
  try {
    // Get owner's hostels
    const hostels = await Hostel.find({ owner: req.userId }).select('_id');
    const hostelIds = hostels.map(h => h._id);
    
    const stats = await Booking.aggregate([
      { $match: { hostel: { $in: hostelIds } } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalAmount: { $sum: '$totalAmount' }
        }
      }
    ]);
    
    const formattedStats = {
      pending: 0,
      confirmed: 0,
      rejected: 0,
      cancelled: 0,
      completed: 0,
      totalRevenue: 0
    };
    
    stats.forEach(stat => {
      formattedStats[stat._id] = stat.count;
      if (stat._id === 'confirmed' || stat._id === 'completed') {
        formattedStats.totalRevenue += stat.totalAmount;
      }
    });
    
    res.json({ stats: formattedStats });
  } catch (error) {
    console.error('Get booking stats error:', error);
    res.status(500).json({ message: 'Failed to fetch stats', error: error.message });
  }
};
