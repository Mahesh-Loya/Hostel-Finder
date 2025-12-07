import mongoose from 'mongoose';

const contactRevealSchema = new mongoose.Schema({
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
  revealedAt: {
    type: Date,
    default: Date.now
  },
  // For tracking move-ins (honor system)
  movedIn: {
    type: Boolean,
    default: false
  },
  moveInDate: Date,
  commissionPaid: {
    type: Boolean,
    default: false
  },
  commissionAmount: Number
});

// Ensure one contact reveal record per student per hostel
contactRevealSchema.index({ hostel: 1, student: 1 }, { unique: true });

export default mongoose.model('ContactReveal', contactRevealSchema);
