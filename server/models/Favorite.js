import mongoose from 'mongoose';

const favoriteSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  hostel: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Hostel',
    required: true
  }
}, {
  timestamps: true
});

// Compound index to ensure a student can't favorite the same hostel twice
favoriteSchema.index({ student: 1, hostel: 1 }, { unique: true });

export default mongoose.model('Favorite', favoriteSchema);
