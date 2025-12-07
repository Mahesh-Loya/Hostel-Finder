import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema({
  hostel: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Hostel',
    required: true
  },
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  roomType: {
    type: String,
    enum: ['single', 'double', 'shared'],
    required: true
  },
  moveInDate: {
    type: Date,
    required: true
  },
  duration: {
    type: Number, // in months
    required: true,
    min: 1
  },
  totalAmount: {
    type: Number,
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'rejected', 'cancelled', 'completed'],
    default: 'pending'
  },
  message: {
    type: String,
    maxlength: 500
  },
  ownerResponse: {
    message: String,
    respondedAt: Date
  },
  paymentStatus: {
    type: String,
    enum: ['pending', 'authorized', 'captured', 'paid', 'failed', 'refunded'],
    default: 'pending'
  },
  paymentOrderId: String,
  paymentId: String,
  paymentDate: Date,
  paymentMethod: String,
  // Commission & Payout
  platformCommission: {
    type: Number,
    default: 0
  },
  platformCommissionRate: {
    type: Number,
    default: 10 // 10% commission
  },
  ownerPayout: {
    type: Number,
    default: 0
  },
  payoutStatus: {
    type: String,
    enum: ['pending', 'scheduled', 'processing', 'completed', 'failed'],
    default: 'pending'
  },
  payoutDate: Date,
  payoutId: String,
  cancellationReason: String,
  cancelledBy: {
    type: String,
    enum: ['student', 'owner']
  },
  cancelledAt: Date
}, {
  timestamps: true
});

// Indexes
bookingSchema.index({ hostel: 1, student: 1 });
bookingSchema.index({ student: 1, status: 1 });
bookingSchema.index({ hostel: 1, status: 1 });

const Booking = mongoose.model('Booking', bookingSchema);

export default Booking;
