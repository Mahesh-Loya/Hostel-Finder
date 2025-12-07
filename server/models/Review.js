import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema({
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
  
  // Ratings (1-5 stars)
  ratings: {
    overall: {
      type: Number,
      required: true,
      min: 1,
      max: 5
    },
    cleanliness: {
      type: Number,
      required: true,
      min: 1,
      max: 5
    },
    facilities: {
      type: Number,
      required: true,
      min: 1,
      max: 5
    },
    valueForMoney: {
      type: Number,
      required: true,
      min: 1,
      max: 5
    },
    ownerResponsiveness: {
      type: Number,
      required: true,
      min: 1,
      max: 5
    }
  },
  
  // Written Review
  comment: {
    type: String,
    maxlength: 500
  },
  
  // Review Photos
  photos: [{
    url: String,
    publicId: String
  }],
  
  // Verification
  hasStayed: {
    type: Boolean,
    default: true
  },
  isVerifiedBooking: {
    type: Boolean,
    default: false
  },
  
  // Moderation
  isApproved: {
    type: Boolean,
    default: true
  },
  isFlagged: {
    type: Boolean,
    default: false
  },
  flagReason: String,
  
  // Helpful votes
  helpfulCount: {
    type: Number,
    default: 0
  },
  
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Ensure one review per student per hostel
reviewSchema.index({ hostel: 1, student: 1 }, { unique: true });

export default mongoose.model('Review', reviewSchema);
