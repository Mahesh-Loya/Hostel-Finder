import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { hostelAPI } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { FavoriteButton } from '@/components/FavoriteButton';
import { AdvancedFilters } from '@/components/AdvancedFilters';
import { formatCurrency, getAmenityLabel } from '@/lib/utils';
import { Search, MapPin, Star, Wifi, Utensils, Car, Shield } from 'lucide-react';
import toast from 'react-hot-toast';

const amenityIcons = {
  wifi: Wifi,
  food: Utensils,
  parking: Car,
  security: Shield,
};

export function Home() {
  const [hostels, setHostels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    search: '',
    university: '',
    gender: '',
    includeCoed: false,
    minPrice: '',
    maxPrice: '',
    maxDistance: '',
    amenities: [],
    roomTypes: [],
    sortBy: 'createdAt',
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: 0,
    pages: 0,
  });

  useEffect(() => {
    fetchHostels();
  }, [filters, pagination.page]);

  const fetchHostels = async () => {
    try {
      setLoading(true);
      const params = {
        ...filters,
        roomType: filters.roomTypes, // Send as roomType for backend
        page: pagination.page,
        limit: pagination.limit,
      };
      // Remove roomTypes from params to avoid duplication
      delete params.roomTypes;
      
      const response = await hostelAPI.getAll(params);
      setHostels(response.data.hostels);
      setPagination(prev => ({ ...prev, ...response.data.pagination }));
    } catch (error) {
      toast.error('Failed to fetch hostels');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const handleAdvancedFilterChange = (newFilters) => {
    setFilters(newFilters);
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const clearFilters = () => {
    setFilters({
      search: '',
      university: '',
      gender: '',
      includeCoed: false,
      minPrice: '',
      maxPrice: '',
      maxDistance: '',
      amenities: [],
      roomTypes: [],
      sortBy: 'createdAt',
    });
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const getLowestPrice = (pricing) => {
    const prices = [];
    if (pricing.single?.available && pricing.single?.rent) prices.push(pricing.single.rent);
    if (pricing.double?.available && pricing.double?.rent) prices.push(pricing.double.rent);
    if (pricing.shared?.available && pricing.shared?.rent) prices.push(pricing.shared.rent);
    return prices.length > 0 ? Math.min(...prices) : 0;
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-primary/5 to-background py-16 border-b">
        <div className="container">
          <div className="max-w-4xl mx-auto text-center space-y-5">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif font-bold leading-tight">
              Find Your Perfect
              <span className="block text-primary mt-1">Student Hostel</span>
            </h1>
            <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto">
              Discover safe, affordable hostels near your university. Connect directly with verified owners.
            </p>

            {/* Search Bar */}
            <div className="flex gap-3 mt-8 max-w-3xl mx-auto">
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  placeholder="Search by hostel name, location, or university..."
                  className="pl-12 h-14 text-base border-2 border-border/50 focus:border-primary shadow-sm rounded-xl"
                  value={filters.search}
                  onChange={(e) => handleFilterChange('search', e.target.value)}
                />
              </div>
              <AdvancedFilters
                filters={filters}
                onFilterChange={handleAdvancedFilterChange}
                onClear={clearFilters}
              />
              <Button onClick={fetchHostels} className="h-14 px-8 bg-primary hover:bg-primary/90 text-base font-medium rounded-xl shadow-sm">Search</Button>
            </div>
          </div>
        </div>
      </section>

      {/* Filters and Results */}
      <section className="container py-8">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar Filters */}
          <aside className="lg:col-span-1 space-y-6">
            <Card>
              <CardContent className="pt-6 space-y-4">
                <div>
                  <h3 className="font-semibold mb-3">Filters</h3>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">University</label>
                  <Input
                    placeholder="Enter university name"
                    value={filters.university}
                    onChange={(e) => handleFilterChange('university', e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Gender</label>
                  <Select
                    value={filters.gender}
                    onChange={(e) => handleFilterChange('gender', e.target.value)}
                  >
                    <option value="">All</option>
                    <option value="boys">Boys Only</option>
                    <option value="girls">Girls Only</option>
                    <option value="coed">Co-ed</option>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Price Range</label>
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      type="number"
                      placeholder="Min"
                      value={filters.minPrice}
                      onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                    />
                    <Input
                      type="number"
                      placeholder="Max"
                      value={filters.maxPrice}
                      onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Sort By</label>
                  <Select
                    value={filters.sortBy}
                    onChange={(e) => handleFilterChange('sortBy', e.target.value)}
                  >
                    <option value="createdAt">Recently Added</option>
                    <option value="price">Price: Low to High</option>
                    <option value="rating">Highest Rated</option>
                    <option value="distance">Nearest First</option>
                  </Select>
                </div>

                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => {
                    setFilters({
                      search: '',
                      university: '',
                      gender: '',
                      minPrice: '',
                      maxPrice: '',
                      sortBy: 'createdAt',
                    });
                  }}
                >
                  Clear Filters
                </Button>
              </CardContent>
            </Card>
          </aside>

          {/* Hostel Grid */}
          <div className="lg:col-span-3">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                {pagination.total} hostel{pagination.total !== 1 ? 's' : ''} found
              </p>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <Card key={i} className="overflow-hidden">
                    <div className="h-48 bg-muted animate-pulse" />
                    <CardContent className="p-4 space-y-2">
                      <div className="h-4 bg-muted rounded animate-pulse" />
                      <div className="h-4 bg-muted rounded animate-pulse w-2/3" />
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : hostels.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <p className="text-muted-foreground">No hostels found matching your criteria.</p>
                  <Button
                    variant="outline"
                    className="mt-4"
                    onClick={() => {
                      setFilters({
                        search: '',
                        university: '',
                        gender: '',
                        minPrice: '',
                        maxPrice: '',
                        sortBy: 'createdAt',
                      });
                    }}
                  >
                    Clear Filters
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {hostels.map((hostel) => (
                    <Link key={hostel._id} to={`/hostels/${hostel._id}`}>
                      <Card className="overflow-hidden hover:shadow-2xl transition-all duration-300 hover:-translate-y-1 h-full border-border/50 rounded-2xl">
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
                          <div className="absolute top-2 left-2">
                            <FavoriteButton hostelId={hostel._id} size="small" />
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

                          <div className="flex flex-wrap gap-2">
                            {hostel.amenities.slice(0, 4).map((amenity) => {
                              const Icon = amenityIcons[amenity];
                              return Icon ? (
                                <div key={amenity} className="flex items-center gap-1 text-xs text-muted-foreground">
                                  <Icon className="h-3 w-3" />
                                  <span>{getAmenityLabel(amenity)}</span>
                                </div>
                              ) : null;
                            })}
                          </div>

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
                  ))}
                </div>

                {/* Pagination */}
                {pagination.pages > 1 && (
                  <div className="mt-8 flex justify-center gap-2">
                    <Button
                      variant="outline"
                      disabled={pagination.page === 1}
                      onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
                    >
                      Previous
                    </Button>
                    <div className="flex items-center gap-2">
                      {[...Array(pagination.pages)].map((_, i) => (
                        <Button
                          key={i}
                          variant={pagination.page === i + 1 ? 'primary' : 'outline'}
                          size="icon"
                          onClick={() => setPagination(prev => ({ ...prev, page: i + 1 }))}
                        >
                          {i + 1}
                        </Button>
                      ))}
                    </div>
                    <Button
                      variant="outline"
                      disabled={pagination.page === pagination.pages}
                      onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
                    >
                      Next
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
