import Favorite from '../models/Favorite.js';
import Hostel from '../models/Hostel.js';

// Toggle favorite (add or remove)
export const toggleFavorite = async (req, res) => {
  try {
    const { hostelId } = req.params;
    const studentId = req.user.id;

    // Check if hostel exists
    const hostel = await Hostel.findById(hostelId);
    if (!hostel) {
      return res.status(404).json({ message: 'Hostel not found' });
    }

    // Check if already favorited
    const existingFavorite = await Favorite.findOne({
      student: studentId,
      hostel: hostelId
    });

    if (existingFavorite) {
      // Remove from favorites
      await Favorite.deleteOne({ _id: existingFavorite._id });
      return res.json({ 
        message: 'Removed from favorites',
        isFavorite: false
      });
    } else {
      // Add to favorites
      await Favorite.create({
        student: studentId,
        hostel: hostelId
      });
      return res.json({ 
        message: 'Added to favorites',
        isFavorite: true
      });
    }
  } catch (error) {
    console.error('Toggle favorite error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get user's favorites
export const getFavorites = async (req, res) => {
  try {
    const studentId = req.user.id;

    const favorites = await Favorite.find({ student: studentId })
      .populate({
        path: 'hostel',
        populate: {
          path: 'owner',
          select: 'name email'
        }
      })
      .sort({ createdAt: -1 });

    // Filter out favorites where hostel was deleted
    const validFavorites = favorites.filter(fav => fav.hostel !== null);

    res.json({ favorites: validFavorites });
  } catch (error) {
    console.error('Get favorites error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Check if hostel is favorited
export const checkFavorite = async (req, res) => {
  try {
    const { hostelId } = req.params;
    const studentId = req.user.id;

    const favorite = await Favorite.findOne({
      student: studentId,
      hostel: hostelId
    });

    res.json({ isFavorite: !!favorite });
  } catch (error) {
    console.error('Check favorite error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get favorite IDs for multiple hostels (for listing pages)
export const getFavoriteIds = async (req, res) => {
  try {
    const studentId = req.user.id;

    const favorites = await Favorite.find({ student: studentId }).select('hostel');
    const favoriteIds = favorites.map(fav => fav.hostel.toString());

    res.json({ favoriteIds });
  } catch (error) {
    console.error('Get favorite IDs error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
