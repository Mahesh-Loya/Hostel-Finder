import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { favoriteAPI } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import toast from 'react-hot-toast';

export function FavoriteButton({ hostelId, initialIsFavorite = false, size = 'default' }) {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuthStore();
  const [isFavorite, setIsFavorite] = useState(initialIsFavorite);
  const [loading, setLoading] = useState(false);

  const handleToggle = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      toast.error('Please login to save favorites');
      navigate('/login');
      return;
    }

    if (user?.role !== 'student') {
      toast.error('Only students can save favorites');
      return;
    }

    setLoading(true);
    try {
      const response = await favoriteAPI.toggleFavorite(hostelId);
      setIsFavorite(response.data.isFavorite);
      toast.success(response.data.message);
    } catch (error) {
      toast.error('Failed to update favorite');
      console.error('Toggle favorite error:', error);
    } finally {
      setLoading(false);
    }
  };

  const sizeClasses = {
    small: 'h-8 w-8',
    default: 'h-10 w-10',
    large: 'h-12 w-12'
  };

  const iconSizes = {
    small: 'h-4 w-4',
    default: 'h-5 w-5',
    large: 'h-6 w-6'
  };

  return (
    <button
      onClick={handleToggle}
      disabled={loading}
      className={`${sizeClasses[size]} rounded-full bg-white/90 hover:bg-white shadow-md flex items-center justify-center transition-all ${
        loading ? 'opacity-50 cursor-not-allowed' : 'hover:scale-110'
      }`}
      title={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
    >
      <Heart
        className={`${iconSizes[size]} transition-colors ${
          isFavorite ? 'fill-red-500 text-red-500' : 'text-gray-600'
        }`}
      />
    </button>
  );
}
