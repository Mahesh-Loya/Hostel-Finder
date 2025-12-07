import crypto from 'crypto';
import Booking from '../models/Booking.js';
import User from '../models/User.js';
import { createNotification } from './notificationController.js';
import { generateBookingReceipt } from '../utils/receipt.js';
import { sendBookingNotification } from '../utils/email.js';

// MOCK PAYMENT SYSTEM (For Development/Testing)
// Replace with real Razorpay integration when ready

// Create payment order (Mock)
export const createPaymentOrder = async (req, res) => {
  try {
    const { bookingId } = req.body;
    
    const booking = await Booking.findById(bookingId);
    
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    
    // Check if user is the student who made the booking
    if (booking.student.toString() !== req.userId.toString()) {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    
    // Check if booking is confirmed
    if (booking.status !== 'confirmed') {
      return res.status(400).json({ message: 'Booking must be confirmed before payment' });
    }
    
    // Check if already paid
    if (booking.paymentStatus === 'paid') {
      return res.status(400).json({ message: 'Payment already completed' });
    }
    
    // Generate mock order ID
    const mockOrderId = `order_mock_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Update booking with order ID
    booking.paymentOrderId = mockOrderId;
    await booking.save();
    
    res.json({
      orderId: mockOrderId,
      amount: booking.totalAmount,
      currency: 'INR',
      isMockPayment: true
    });
  } catch (error) {
    console.error('Create payment order error:', error);
    res.status(500).json({ message: 'Failed to create payment order', error: error.message });
  }
};

// Verify payment (Mock - Auto Success with Commission Split)
export const verifyPayment = async (req, res) => {
  try {
    const { bookingId, paymentMethod } = req.body;
    
    // Update booking
    const booking = await Booking.findById(bookingId)
      .populate('hostel', 'owner name')
      .populate('student', 'name');
    
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    
    // Check authorization
    if (booking.student._id.toString() !== req.userId.toString()) {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    
    // Generate mock payment ID
    const mockPaymentId = `pay_mock_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Calculate commission and payout
    const totalAmount = booking.totalAmount;
    const commissionRate = booking.platformCommissionRate || 10; // 10% default
    const platformCommission = (totalAmount * commissionRate) / 100;
    const ownerPayout = totalAmount - platformCommission;
    
    // Update payment status and commission details
    booking.paymentStatus = 'paid';
    booking.paymentId = mockPaymentId;
    booking.paymentDate = new Date();
    booking.paymentMethod = paymentMethod || 'Mock Payment';
    booking.platformCommission = platformCommission;
    booking.ownerPayout = ownerPayout;
    booking.payoutStatus = 'scheduled'; // Payout scheduled for owner
    
    await booking.save();
    
    // Create notification for owner about payment received
    try {
      await createNotification(
        booking.hostel.owner,
        'payment_received',
        'Payment Received!',
        `${booking.student.name} has paid ₹${totalAmount.toLocaleString()} for ${booking.hostel.name}. Your payout of ₹${ownerPayout.toLocaleString()} is scheduled.`,
        `/owner/bookings`,
        { bookingId: booking._id, amount: ownerPayout }
      );
    } catch (notifError) {
      console.error('Notification creation failed:', notifError);
    }
    
    // Notify admin about payment and commission
    try {
      const adminUsers = await User.find({ role: 'admin' });
      for (const admin of adminUsers) {
        await createNotification(
          admin._id,
          'payment_received',
          'Payment Received - Commission Earned!',
          `Payment of ₹${totalAmount.toLocaleString()} received for ${booking.hostel.name}. Platform commission: ₹${platformCommission.toLocaleString()} (${commissionRate}%)`,
          `/admin/dashboard`,
          { 
            bookingId: booking._id, 
            totalAmount, 
            commission: platformCommission,
            ownerPayout 
          }
        );
      }
    } catch (notifError) {
      console.error('Admin notification failed:', notifError);
    }
    
    // Generate and send receipt to student
    try {
      // Re-populate booking for receipt generation
      const bookingForReceipt = await Booking.findById(booking._id)
        .populate('hostel', 'name address contact')
        .populate('student', 'name email phone university');
      
      const receiptPDF = await generateBookingReceipt(bookingForReceipt);
      
      // Send email with receipt attachment
      await sendBookingNotification(
        bookingForReceipt.student.email,
        bookingForReceipt.student.name,
        bookingForReceipt,
        true, // isStatusUpdate
        receiptPDF // receipt PDF buffer
      );
    } catch (receiptError) {
      console.error('Receipt generation/email failed:', receiptError);
      // Don't fail the payment if receipt fails
    }
    
    res.json({
      success: true,
      message: 'Payment completed successfully. Receipt has been sent to your email.',
      booking: {
        id: booking._id,
        paymentStatus: booking.paymentStatus,
        paymentId: booking.paymentId,
        paymentDate: booking.paymentDate,
        totalAmount: totalAmount,
        platformCommission: platformCommission,
        ownerPayout: ownerPayout
      }
    });
  } catch (error) {
    console.error('Verify payment error:', error);
    res.status(500).json({ message: 'Failed to verify payment', error: error.message });
  }
};

// Get payment details
export const getPaymentDetails = async (req, res) => {
  try {
    const { bookingId } = req.params;
    
    const booking = await Booking.findById(bookingId)
      .populate('hostel', 'name')
      .populate('student', 'name email');
    
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    
    // Check authorization
    if (booking.student._id.toString() !== req.userId.toString()) {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    
    res.json({
      booking: {
        id: booking._id,
        hostelName: booking.hostel.name,
        totalAmount: booking.totalAmount,
        paymentStatus: booking.paymentStatus,
        paymentId: booking.paymentId,
        paymentDate: booking.paymentDate
      }
    });
  } catch (error) {
    console.error('Get payment details error:', error);
    res.status(500).json({ message: 'Failed to fetch payment details', error: error.message });
  }
};

// Download booking receipt
export const downloadReceipt = async (req, res) => {
  try {
    const { bookingId } = req.params;
    
    const booking = await Booking.findById(bookingId)
      .populate('hostel', 'name address contact')
      .populate('student', 'name email phone university');
    
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }
    
    // Check authorization
    if (booking.student._id.toString() !== req.userId.toString()) {
      return res.status(403).json({ message: 'Unauthorized' });
    }
    
    // Check if booking is paid
    if (booking.paymentStatus !== 'paid') {
      return res.status(400).json({ message: 'Receipt is only available for paid bookings' });
    }
    
    // Generate receipt PDF
    const receiptPDF = await generateBookingReceipt(booking);
    
    // Set headers for PDF download
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=booking-receipt-${booking._id.toString().slice(-12).toUpperCase()}.pdf`);
    res.setHeader('Content-Length', receiptPDF.length);
    
    res.send(receiptPDF);
  } catch (error) {
    console.error('Download receipt error:', error);
    res.status(500).json({ message: 'Failed to generate receipt', error: error.message });
  }
};
