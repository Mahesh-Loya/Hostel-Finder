import Booking from '../models/Booking.js';
import Hostel from '../models/Hostel.js';

// Get owner earnings and payout summary
export const getOwnerEarnings = async (req, res) => {
  try {
    // Get all hostels owned by this owner
    const hostels = await Hostel.find({ owner: req.userId }).select('_id');
    const hostelIds = hostels.map(h => h._id);
    
    // Get all bookings for owner's hostels
    const bookings = await Booking.find({ 
      hostel: { $in: hostelIds }
    });
    
    // Calculate earnings
    const totalBookings = bookings.length;
    const paidBookings = bookings.filter(b => b.paymentStatus === 'paid');
    const pendingPayouts = bookings.filter(b => b.paymentStatus === 'paid' && b.payoutStatus !== 'completed');
    const completedPayouts = bookings.filter(b => b.payoutStatus === 'completed');
    
    const totalEarnings = paidBookings.reduce((sum, b) => sum + (b.ownerPayout || 0), 0);
    const pendingPayoutAmount = pendingPayouts.reduce((sum, b) => sum + (b.ownerPayout || 0), 0);
    const completedPayoutAmount = completedPayouts.reduce((sum, b) => sum + (b.ownerPayout || 0), 0);
    const platformCommissionPaid = paidBookings.reduce((sum, b) => sum + (b.platformCommission || 0), 0);
    
    res.json({
      earnings: {
        totalBookings,
        paidBookings: paidBookings.length,
        totalEarnings,
        pendingPayoutAmount,
        completedPayoutAmount,
        platformCommissionPaid,
        payoutBreakdown: {
          pending: pendingPayouts.length,
          scheduled: bookings.filter(b => b.payoutStatus === 'scheduled').length,
          processing: bookings.filter(b => b.payoutStatus === 'processing').length,
          completed: completedPayouts.length
        }
      },
      recentPayouts: completedPayouts.slice(-10).reverse().map(b => ({
        bookingId: b._id,
        amount: b.ownerPayout,
        payoutDate: b.payoutDate,
        payoutId: b.payoutId,
        hostel: b.hostel
      }))
    });
  } catch (error) {
    console.error('Get owner earnings error:', error);
    res.status(500).json({ message: 'Failed to fetch earnings', error: error.message });
  }
};
