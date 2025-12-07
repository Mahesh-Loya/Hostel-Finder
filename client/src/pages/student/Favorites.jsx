import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { favoriteAPI } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { FavoriteButton } from '@/components/FavoriteButton';
import { formatCurrency, getAmenityLabel } from '@/lib/utils';
import { MapPin, Star, Heart } from 'lucide-react';
import toast from 'react-hot-toast';

export function Favorites() {
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFavorites();
  }, []);

  const fetchFavorites = async () => {
    try {
      const response = await favoriteAPI.getFavorites();
      setFavorites(response.data.favorites);
    } catch (error) {
      toast.error('Failed to load favorites');
      console.error('Fetch favorites error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFavoriteRemoved = (hostelId) => {
    setFavorites(prev => prev.filter(fav => fav.hostel._id !== hostelId));
  };

  const getLowestPrice = (pricing) => {
    const prices = [];
    if (pricing.single?.available) prices.push(pricing.single.rent);
    if (pricing.double?.available) prices.push(pricing.double.rent);
    if (pricing.shared?.available) prices.push(pricing.shared.rent);
    return Math.min(...prices);
  };

  if (loading) {
    return (
      <div className="container py-8">
        <h1 className="text-3xl font-bold mb-6">My Favorites</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[...Array(6)].map((_, i) => (
            <Card key={i}>
              <div className="h-48 bg-muted animate-pulse" />
              <CardContent className="p-4 space-y-2">
                <div className="h-4 bg-muted rounded animate-pulse" />
                <div className="h-4 bg-muted rounded animate-pulse w-2/3" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold">My Favorites</h1>
        <p className="text-muted-foreground mt-2">
          {favorites.length} {favorites.length === 1 ? 'hostel' : 'hostels'} saved
        </p>
      </div>

      {favorites.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <Heart className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold mb-2">No favorites yet</h2>
            <p className="text-muted-foreground mb-6">
              Start exploring and save hostels you like!
            </p>
            <Link to="/">
              <Button>Browse Hostels</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {favorites.map((favorite) => {
            const hostel = favorite.hostel;
            return (
              <Link key={hostel._id} to={`/hostels/${hostel._id}`}>
                <Card className="overflow-hidden hover:shadow-lg transition-shadow h-full">
                  <div className="relative h-48 bg-muted">
                    {hostel.photos?.[0] ? (
                      <img
                        src={hostel.photos[0].url}
                        alt={hostel.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                        No Image
                      </div>
                    )}
                    <Badge className="absolute top-2 right-2 capitalize">
                      {hostel.genderAccommodation}
                    </Badge>
                    <div className="absolute top-2 left-2" onClick={(e) => e.preventDefault()}>
                      <FavoriteButton 
                        hostelId={hostel._id} 
                        initialIsFavorite={true}
                        size="small"
                      />
                    </div>
                  </div>
                  <CardContent className="p-4 space-y-2">
                    <h3 className="font-semibold text-lg line-clamp-1">{hostel.name}</h3>
                    
                    <div className="flex items-center text-sm text-muted-foreground">
                      <MapPin className="h-4 w-4 mr-1" />
                      <span className="line-clamp-1">
                        {hostel.address.city} • {hostel.distanceFromUniversity.value} km from campus
                      </span>
                    </div>

                    {hostel.averageRating > 0 && (
                      <div className="flex items-center gap-1">
                        <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                        <span className="font-medium">{hostel.averageRating}</span>
                        <span className="text-sm text-muted-foreground">
                          ({hostel.totalReviews} reviews)
                        </span>
                      </div>
                    )}

                    <div className="pt-2 border-t flex items-center justify-between">
                      <div>
                        <p className="text-xs text-muted-foreground">Starting from</p>
                        <p className="text-xl font-bold text-primary">
                          {formatCurrency(getLowestPrice(hostel.pricing))}/mo
                        </p>
                      </div>
                      <Button size="sm">View Details</Button>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
