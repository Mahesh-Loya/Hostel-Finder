import mongoose from 'mongoose';

const hostelSchema = new mongoose.Schema({
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  
  // Basic Information
  name: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true,
    maxlength: 2000
  },
  
  // Location
  address: {
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    pincode: { type: String, required: true }
  },
  university: {
    type: String,
    required: true
  },
  distanceFromUniversity: {
    value: { type: Number, required: true }, // in kilometers
    unit: { type: String, default: 'km' }
  },
  location: {
    type: {
      type: String,
      enum: ['Point'],
      default: 'Point'
    },
    coordinates: {
      type: [Number], // [longitude, latitude]
      default: [0, 0]
    }
  },
  
  // Photos
  photos: [{
    url: { type: String, required: true },
    publicId: String,
    isPrimary: { type: Boolean, default: false }
  }],
  
  // Pricing
  pricing: {
    single: {
      rent: Number,
      available: { type: Boolean, default: false }
    },
    double: {
      rent: Number,
      available: { type: Boolean, default: false }
    },
    shared: {
      rent: Number,
      available: { type: Boolean, default: false }
    },
    securityDeposit: { type: Number, required: true },
    additionalCharges: String
  },
  
  // Rooms
  totalRooms: {
    type: Number,
    required: true,
    min: 1
  },
  availableRooms: {
    type: Number,
    required: true,
    min: 0,
    validate: {
      validator: function(value) {
        return value <= this.totalRooms;
      },
      message: 'Available rooms cannot exceed total rooms'
    }
  },
  
  // Gender Accommodation
  genderAccommodation: {
    type: String,
    enum: ['boys', 'girls', 'coed'],
    required: true
  },
  
  // Amenities
  amenities: [{
    type: String,
    enum: [
      'wifi',
      'food',
      'laundry',
      'ac',
      'attached_bathroom',
      'study_room',
      'recreation',
      'parking',
      'security',
      'gym',
      'power_backup',
      'water_24x7',
      'cleaning_service'
    ]
  }],
  
  // House Rules
  houseRules: {
    curfewTime: String,
    guestPolicy: String,
    otherRules: String
  },
  
  // Contact Information
  contact: {
    primary: { type: String, required: true },
    alternative: String,
    email: { type: String, required: true },
    whatsapp: String
  },
  
  // Status
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  },
  rejectionReason: String,
  
  // Analytics
  views: {
    type: Number,
    default: 0
  },
  contactReveals: {
    type: Number,
    default: 0
  },
  
  // Reviews
  averageRating: {
    type: Number,
    default: 0,
    min: 0,
    max: 5
  },
  totalReviews: {
    type: Number,
    default: 0
  },
  
  isActive: {
    type: Boolean,
    default: true
  },
  
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Index for geospatial queries
hostelSchema.index({ location: '2dsphere' });

// Index for search
hostelSchema.index({ name: 'text', description: 'text', university: 'text' });

// Update timestamp on save
hostelSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

export default mongoose.model('Hostel', hostelSchema);
