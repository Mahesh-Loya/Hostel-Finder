import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { favoriteAPI, reviewAPI, hostelAPI, bookingAPI } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { formatCurrency } from '@/lib/utils';
import { Heart, MessageSquare, Eye, Phone, MapPin, Star, Trash2, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';

export function StudentDashboard() {
  const { user } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    favorites: 0,
    contacted: 0,
    reviews: 0,
    bookings: 0
  });
  const [favorites, setFavorites] = useState([]);
  const [contactedHostels, setContactedHostels] = useState([]);
  const [myReviews, setMyReviews] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch favorites
      const favResponse = await favoriteAPI.getFavorites();
      setFavorites(favResponse.data.favorites);
      
      // Fetch contacted hostels
      const contactedResponse = await hostelAPI.getContactedHostels();
      setContactedHostels(contactedResponse.data.hostels || []);
      
      // Fetch my reviews
      const reviewsResponse = await reviewAPI.getMyReviews();
      setMyReviews(reviewsResponse.data.reviews || []);
      
      // Fetch bookings
      const bookingsResponse = await bookingAPI.getStudentBookings();
      const bookingsCount = bookingsResponse.data.bookings?.length || 0;
      
      // Update stats
      setStats({
        favorites: favResponse.data.favorites.length,
        contacted: contactedResponse.data.hostels?.length || 0,
        reviews: reviewsResponse.data.reviews?.length || 0,
        bookings: bookingsCount
      });
    } catch (error) {
      console.error('Dashboard fetch error:', error);
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteReview = async (reviewId) => {
    if (window.confirm('Are you sure you want to delete this review?')) {
      try {
        await reviewAPI.delete(reviewId);
        toast.success('Review deleted successfully');
        fetchDashboardData();
      } catch (error) {
        toast.error('Failed to delete review');
      }
    }
  };

  const getLowestPrice = (pricing) => {
    const prices = [];
    if (pricing.single?.available) prices.push(pricing.single.rent);
    if (pricing.double?.available) prices.push(pricing.double.rent);
    if (pricing.shared?.available) prices.push(pricing.shared.rent);
    return prices.length > 0 ? Math.min(...prices) : 0;
  };

  if (loading) {
    return (
      <div className="container py-8">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-muted rounded w-1/4" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-32 bg-muted rounded" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold">My Dashboard</h1>
        <p className="text-muted-foreground mt-2">
          Welcome back, {user?.name}!
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setActiveTab('favorites')}>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Favorites</p>
                <p className="text-3xl font-bold text-red-600">{stats.favorites}</p>
              </div>
              <Heart className="h-12 w-12 text-red-600 opacity-20" />
            </div>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setActiveTab('contacted')}>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Contacted</p>
                <p className="text-3xl font-bold text-blue-600">{stats.contacted}</p>
              </div>
              <Phone className="h-12 w-12 text-blue-600 opacity-20" />
            </div>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={() => setActiveTab('reviews')}>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">My Reviews</p>
                <p className="text-3xl font-bold text-yellow-600">{stats.reviews}</p>
              </div>
              <MessageSquare className="h-12 w-12 text-yellow-600 opacity-20" />
            </div>
          </CardContent>
        </Card>

        <Link to="/student/bookings" className="block">
          <Card className="cursor-pointer hover:shadow-lg transition-shadow h-full">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">My Bookings</p>
                  <p className="text-3xl font-bold text-green-600">{stats.bookings}</p>
                </div>
                <Calendar className="h-12 w-12 text-green-600 opacity-20" />
              </div>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 mb-6 border-b">
        <button
          onClick={() => setActiveTab('overview')}
          className={`px-4 py-2 font-medium transition-colors ${
            activeTab === 'overview'
              ? 'border-b-2 border-primary text-primary'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          Overview
        </button>
        <button
          onClick={() => setActiveTab('favorites')}
          className={`px-4 py-2 font-medium transition-colors ${
            activeTab === 'favorites'
              ? 'border-b-2 border-primary text-primary'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          Favorites ({stats.favorites})
        </button>
        <button
          onClick={() => setActiveTab('contacted')}
          className={`px-4 py-2 font-medium transition-colors ${
            activeTab === 'contacted'
              ? 'border-b-2 border-primary text-primary'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          Contacted ({stats.contacted})
        </button>
        <button
          onClick={() => setActiveTab('reviews')}
          className={`px-4 py-2 font-medium transition-colors ${
            activeTab === 'reviews'
              ? 'border-b-2 border-primary text-primary'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          My Reviews ({stats.reviews})
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Link to="/">
                  <Button variant="outline" className="w-full">
                    <Eye className="mr-2 h-4 w-4" />
                    Browse Hostels
                  </Button>
                </Link>
                <Link to="/favorites">
                  <Button variant="outline" className="w-full">
                    <Heart className="mr-2 h-4 w-4" />
                    View Favorites
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Favorites</CardTitle>
            </CardHeader>
            <CardContent>
              {favorites.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">
                  No favorites yet. Start exploring hostels!
                </p>
              ) : (
                <div className="space-y-4">
                  {favorites.slice(0, 3).map((fav) => (
                    <Link
                      key={fav._id}
                      to={`/hostels/${fav.hostel._id}`}
                      className="flex items-center gap-4 p-4 rounded-lg border hover:bg-muted/50 transition-colors"
                    >
                      {fav.hostel.photos?.[0] && (
                        <img
                          src={fav.hostel.photos[0].url}
                          alt={fav.hostel.name}
                          className="w-16 h-16 object-cover rounded"
                        />
                      )}
                      <div className="flex-1">
                        <h3 className="font-semibold">{fav.hostel.name}</h3>
                        <p className="text-sm text-muted-foreground">
                          {fav.hostel.address.city}, {fav.hostel.address.state}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-primary">
                          {formatCurrency(getLowestPrice(fav.hostel.pricing))}/mo
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'favorites' && (
        <div>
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
              {favorites.map((fav) => (
                <Link key={fav._id} to={`/hostels/${fav.hostel._id}`}>
                  <Card className="overflow-hidden hover:shadow-lg transition-shadow h-full">
                    <div className="relative h-48 bg-muted">
                      {fav.hostel.photos?.[0] && (
                        <img
                          src={fav.hostel.photos[0].url}
                          alt={fav.hostel.name}
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                    <CardContent className="p-4">
                      <h3 className="font-semibold text-lg mb-2">{fav.hostel.name}</h3>
                      <div className="flex items-center text-sm text-muted-foreground mb-2">
                        <MapPin className="h-4 w-4 mr-1" />
                        {fav.hostel.address.city}, {fav.hostel.address.state}
                      </div>
                      <div className="flex items-center justify-between">
                        <p className="text-xl font-bold text-primary">
                          {formatCurrency(getLowestPrice(fav.hostel.pricing))}/mo
                        </p>
                        {fav.hostel.averageRating > 0 && (
                          <div className="flex items-center gap-1">
                            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                            <span className="font-medium">{fav.hostel.averageRating}</span>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'contacted' && (
        <div>
          {contactedHostels.length === 0 ? (
            <Card>
              <CardContent className="py-16 text-center">
                <Phone className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                <h2 className="text-xl font-semibold mb-2">No contacted hostels</h2>
                <p className="text-muted-foreground">
                  Hostels you contact will appear here
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {contactedHostels.map((hostel) => (
                <Card key={hostel._id}>
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      {hostel.photos?.[0] && (
                        <img
                          src={hostel.photos[0].url}
                          alt={hostel.name}
                          className="w-24 h-24 object-cover rounded"
                        />
                      )}
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg mb-2">{hostel.name}</h3>
                        <div className="flex items-center text-sm text-muted-foreground mb-3">
                          <MapPin className="h-4 w-4 mr-1" />
                          {hostel.address.city}, {hostel.address.state}
                        </div>
                        <div className="flex gap-4 text-sm">
                          <div>
                            <span className="text-muted-foreground">Phone:</span>
                            <span className="ml-2 font-medium">{hostel.contact.primary}</span>
                          </div>
                          <div>
                            <span className="text-muted-foreground">Email:</span>
                            <span className="ml-2 font-medium">{hostel.contact.email}</span>
                          </div>
                        </div>
                      </div>
                      <Link to={`/hostels/${hostel._id}`}>
                        <Button variant="outline" size="sm">
                          View Details
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === 'reviews' && (
        <div>
          {myReviews.length === 0 ? (
            <Card>
              <CardContent className="py-16 text-center">
                <MessageSquare className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
                <h2 className="text-xl font-semibold mb-2">No reviews yet</h2>
                <p className="text-muted-foreground">
                  Write reviews for hostels you've contacted
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {myReviews.map((review) => (
                <Card key={review._id}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <Link to={`/hostels/${review.hostel._id}`} className="hover:underline">
                          <h3 className="font-semibold text-lg">{review.hostel.name}</h3>
                        </Link>
                        <p className="text-sm text-muted-foreground">
                          {new Date(review.createdAt).toLocaleDateString()}
                        </p>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleDeleteReview(review._id)}
                      >
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                      <div>
                        <p className="text-xs text-muted-foreground">Cleanliness</p>
                        <div className="flex items-center gap-1">
                          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                          <span className="font-medium">{review.ratings.cleanliness}</span>
                        </div>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Safety</p>
                        <div className="flex items-center gap-1">
                          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                          <span className="font-medium">{review.ratings.safety}</span>
                        </div>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Facilities</p>
                        <div className="flex items-center gap-1">
                          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                          <span className="font-medium">{review.ratings.facilities}</span>
                        </div>
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground">Value</p>
                        <div className="flex items-center gap-1">
                          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                          <span className="font-medium">{review.ratings.valueForMoney}</span>
                        </div>
                      </div>
                    </div>
                    
                    {review.comment && (
                      <p className="text-sm text-muted-foreground italic">
                        "{review.comment}"
                      </p>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
