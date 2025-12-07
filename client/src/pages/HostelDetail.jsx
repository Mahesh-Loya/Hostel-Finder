import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { hostelAPI, reviewAPI } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { BookingForm } from '@/components/BookingForm';
import { ImageGallery } from '@/components/ImageGallery';
import { ReviewForm } from '@/components/ReviewForm';
import { formatCurrency, getAmenityLabel, getRoomTypeLabel, getGenderLabel } from '@/lib/utils';
import { MapPin, Star, Phone, Mail, MessageCircle, CheckCircle, ExternalLink, BadgeCheck, X } from 'lucide-react';
import toast from 'react-hot-toast';

export function HostelDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuthStore();
  const [hostel, setHostel] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [contactRevealed, setContactRevealed] = useState(false);
  const [contactInfo, setContactInfo] = useState(null);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [lightboxImage, setLightboxImage] = useState(null);

  useEffect(() => {
    fetchHostelDetails();
    fetchReviews();
  }, [id]);

  // Close lightbox on ESC key
  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape' && lightboxImage) {
        setLightboxImage(null);
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [lightboxImage]);

  const fetchHostelDetails = async () => {
    try {
      const response = await hostelAPI.getById(id);
      setHostel(response.data.hostel);
    } catch (error) {
      console.error('Fetch hostel error:', error);
      console.error('Error response:', error.response?.data);
      toast.error(error.response?.data?.message || 'Failed to fetch hostel details');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const fetchReviews = async () => {
    try {
      const response = await reviewAPI.getHostelReviews(id);
      setReviews(response.data.reviews);
    } catch (error) {
      console.error('Failed to fetch reviews:', error);
    }
  };

  const handleSubmitReview = async (reviewData) => {
    try {
      await reviewAPI.createReview(id, reviewData);
      toast.success('Review submitted successfully!');
      setShowReviewForm(false);
      fetchReviews();
      fetchHostelDetails();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit review');
    }
  };

  const handleRevealContact = async () => {
    if (!isAuthenticated) {
      toast.error('Please login to view contact details');
      navigate('/login');
      return;
    }

    if (user.role !== 'student') {
      toast.error('Only students can view contact details');
      return;
    }

    try {
      const response = await hostelAPI.revealContact(id);
      setContactInfo(response.data);
      setContactRevealed(true);
      toast.success('Contact details revealed!');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to reveal contact');
    }
  };

  if (loading) {
    return (
      <div className="container py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-96 bg-muted rounded-lg" />
          <div className="h-8 bg-muted rounded w-1/2" />
          <div className="h-4 bg-muted rounded w-1/3" />
        </div>
      </div>
    );
  }

  if (!hostel) return null;

  const availableRoomTypes = Object.entries(hostel.pricing)
    .filter(([key, value]) => key !== 'securityDeposit' && key !== 'additionalCharges' && value.available)
    .map(([key, value]) => ({ type: key, ...value }));

  return (
    <div className="min-h-screen bg-background">
      <div className="container py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Image Gallery with Lightbox */}
            <ImageGallery images={hostel.photos} hostelName={hostel.name} />

            {/* Info Badges */}
            <div className="flex flex-wrap gap-2">
              <Badge variant="secondary" className="capitalize">
                {getGenderLabel(hostel.genderAccommodation)}
              </Badge>
              {hostel.distanceFromUniversity?.value && (
                <Badge variant="secondary">
                  {hostel.distanceFromUniversity.value} km from {hostel.university}
                </Badge>
              )}
              {hostel.averageRating > 0 && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                  {hostel.averageRating} ({hostel.totalReviews} reviews)
                </Badge>
              )}
            </div>

            {/* Hostel Info */}
            <Card className="border-border/50 shadow-sm">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-3xl font-serif">{hostel.name}</CardTitle>
                    <div className="flex items-center gap-2 mt-2 text-muted-foreground">
                      <MapPin className="h-4 w-4" />
                      <span>
                        {hostel.address.street}, {hostel.address.city}, {hostel.address.state} - {hostel.address.pincode}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      {hostel.distanceFromUniversity.value} km from {hostel.university}
                    </p>
                  </div>
                  <Badge variant="secondary" className="capitalize">
                    {getGenderLabel(hostel.genderAccommodation)}
                  </Badge>
                </div>

                {hostel.averageRating > 0 && (
                  <div className="flex items-center gap-2 mt-4">
                    <div className="flex items-center gap-1">
                      <Star className="h-5 w-5 fill-yellow-400 text-yellow-400" />
                      <span className="font-bold text-lg">{hostel.averageRating}</span>
                    </div>
                    <span className="text-muted-foreground">
                      ({hostel.totalReviews} reviews)
                    </span>
                  </div>
                )}
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold mb-3">About This Hostel</h3>
                  <p className="text-muted-foreground">{hostel.description}</p>
                </div>

                <div>
                  <h3 className="text-lg font-semibold mb-3">Amenities</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                    {hostel.amenities.map((amenity) => (
                      <div key={amenity} className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        <span className="text-sm">{getAmenityLabel(amenity)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {hostel.houseRules && (
                  <div>
                    <h3 className="font-semibold mb-2">House Rules</h3>
                    <div className="space-y-2 text-sm text-muted-foreground">
                      {hostel.houseRules.curfewTime && (
                        <p>• Curfew: {hostel.houseRules.curfewTime}</p>
                      )}
                      {hostel.houseRules.guestPolicy && (
                        <p>• Guest Policy: {hostel.houseRules.guestPolicy}</p>
                      )}
                      {hostel.houseRules.otherRules && (
                        <p>• {hostel.houseRules.otherRules}</p>
                      )}
                    </div>
                  </div>
                )}

                {/* Location */}
                <div>
                  <h3 className="font-semibold mb-3">Location</h3>
                  <div className="space-y-3">
                    <div className="flex items-start gap-2">
                      <MapPin className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                      <div>
                        <p className="font-medium">{hostel.address.street}</p>
                        <p className="text-sm text-muted-foreground">
                          {hostel.address.city}, {hostel.address.state} - {hostel.address.pincode}
                        </p>
                      </div>
                    </div>

                    {/* Map Illustration */}
                    <div className="space-y-3">
                      {hostel.location?.coordinates && hostel.location.coordinates[0] !== 0 ? (
                        <a
                          href={`https://www.google.com/maps?q=${hostel.location.coordinates[1]},${hostel.location.coordinates[0]}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="block relative group cursor-pointer"
                        >
                          {/* Placeholder Map Image */}
                          <div className="w-full h-64 rounded-lg border bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center overflow-hidden transition-all group-hover:shadow-lg">
                            <svg className="w-full h-full opacity-20" viewBox="0 0 600 300" fill="none" xmlns="http://www.w3.org/2000/svg">
                              {/* Map Grid */}
                              <path d="M0 0 L600 0 L600 300 L0 300 Z" fill="#e0e7ff"/>
                              <path d="M0 75 L600 75 M0 150 L600 150 M0 225 L600 225" stroke="#c7d2fe" strokeWidth="1"/>
                              <path d="M150 0 L150 300 M300 0 L300 300 M450 0 L450 300" stroke="#c7d2fe" strokeWidth="1"/>
                              
                              {/* Roads */}
                              <path d="M100 100 Q200 120 300 100 T500 100" stroke="#a5b4fc" strokeWidth="8" strokeLinecap="round"/>
                              <path d="M200 50 L200 250" stroke="#a5b4fc" strokeWidth="6" strokeLinecap="round"/>
                              <path d="M400 80 L400 220" stroke="#a5b4fc" strokeWidth="6" strokeLinecap="round"/>
                              
                              {/* Buildings */}
                              <rect x="150" y="120" width="40" height="50" fill="#818cf8" opacity="0.6" rx="2"/>
                              <rect x="220" y="140" width="35" height="40" fill="#818cf8" opacity="0.6" rx="2"/>
                              <rect x="370" y="130" width="45" height="55" fill="#818cf8" opacity="0.6" rx="2"/>
                              <rect x="440" y="150" width="38" height="45" fill="#818cf8" opacity="0.6" rx="2"/>
                              
                              {/* Trees/Parks */}
                              <circle cx="280" cy="200" r="15" fill="#86efac" opacity="0.5"/>
                              <circle cx="320" cy="210" r="18" fill="#86efac" opacity="0.5"/>
                              <circle cx="500" cy="180" r="20" fill="#86efac" opacity="0.5"/>
                            </svg>
                            
                            {/* Center Icon */}
                            <div className="absolute inset-0 flex items-center justify-center">
                              <div className="bg-white rounded-full p-6 shadow-lg group-hover:scale-110 transition-transform">
                                <MapPin className="h-12 w-12 text-primary" />
                              </div>
                            </div>

                            {/* Hover Overlay */}
                            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors rounded-lg flex items-center justify-center">
                              <div className="opacity-0 group-hover:opacity-100 transition-opacity bg-white px-4 py-2 rounded-full shadow-lg flex items-center gap-2 mt-32">
                                <ExternalLink className="h-4 w-4" />
                                <span className="text-sm font-medium">Open in Google Maps</span>
                              </div>
                            </div>
                          </div>
                        </a>
                      ) : (
                        <div className="relative">
                          {/* Non-clickable placeholder for hostels without coordinates */}
                          <div className="w-full h-64 rounded-lg border bg-gradient-to-br from-blue-50 to-indigo-50 flex items-center justify-center overflow-hidden">
                            <svg className="w-full h-full opacity-20" viewBox="0 0 600 300" fill="none" xmlns="http://www.w3.org/2000/svg">
                              {/* Map Grid */}
                              <path d="M0 0 L600 0 L600 300 L0 300 Z" fill="#e0e7ff"/>
                              <path d="M0 75 L600 75 M0 150 L600 150 M0 225 L600 225" stroke="#c7d2fe" strokeWidth="1"/>
                              <path d="M150 0 L150 300 M300 0 L300 300 M450 0 L450 300" stroke="#c7d2fe" strokeWidth="1"/>
                              
                              {/* Roads */}
                              <path d="M100 100 Q200 120 300 100 T500 100" stroke="#a5b4fc" strokeWidth="8" strokeLinecap="round"/>
                              <path d="M200 50 L200 250" stroke="#a5b4fc" strokeWidth="6" strokeLinecap="round"/>
                              <path d="M400 80 L400 220" stroke="#a5b4fc" strokeWidth="6" strokeLinecap="round"/>
                              
                              {/* Buildings */}
                              <rect x="150" y="120" width="40" height="50" fill="#818cf8" opacity="0.6" rx="2"/>
                              <rect x="220" y="140" width="35" height="40" fill="#818cf8" opacity="0.6" rx="2"/>
                              <rect x="370" y="130" width="45" height="55" fill="#818cf8" opacity="0.6" rx="2"/>
                              <rect x="440" y="150" width="38" height="45" fill="#818cf8" opacity="0.6" rx="2"/>
                              
                              {/* Trees/Parks */}
                              <circle cx="280" cy="200" r="15" fill="#86efac" opacity="0.5"/>
                              <circle cx="320" cy="210" r="18" fill="#86efac" opacity="0.5"/>
                              <circle cx="500" cy="180" r="20" fill="#86efac" opacity="0.5"/>
                            </svg>
                            
                            {/* Center Icon */}
                            <div className="absolute inset-0 flex items-center justify-center">
                              <div className="bg-white rounded-full p-6 shadow-lg">
                                <MapPin className="h-12 w-12 text-primary" />
                              </div>
                            </div>
                          </div>
                          <p className="text-xs text-center text-muted-foreground mt-2">
                            📍 Map will be available once location is geocoded
                          </p>
                        </div>
                      )}

                      {/* Map Buttons */}
                      {hostel.location?.coordinates && hostel.location.coordinates[0] !== 0 && (
                        <div className="flex gap-2">
                          <a
                            href={`https://www.google.com/maps?q=${hostel.location.coordinates[1]},${hostel.location.coordinates[0]}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1"
                          >
                            <Button variant="outline" size="sm" className="w-full">
                              <ExternalLink className="h-4 w-4 mr-2" />
                              Open in Google Maps
                            </Button>
                          </a>
                          <a
                            href={`https://www.openstreetmap.org/?mlat=${hostel.location.coordinates[1]}&mlon=${hostel.location.coordinates[0]}&zoom=15`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex-1"
                          >
                            <Button variant="outline" size="sm" className="w-full">
                              <ExternalLink className="h-4 w-4 mr-2" />
                              OpenStreetMap
                            </Button>
                          </a>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Reviews */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Reviews ({reviews.length})</CardTitle>
                  {isAuthenticated && user?.role === 'student' && (
                    <Button
                      size="sm"
                      onClick={() => setShowReviewForm(!showReviewForm)}
                    >
                      {showReviewForm ? 'Cancel' : 'Write Review'}
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                {/* Review Form */}
                {showReviewForm && (
                  <div className="mb-6">
                    <ReviewForm
                      onSubmit={handleSubmitReview}
                      onCancel={() => setShowReviewForm(false)}
                    />
                  </div>
                )}

                {/* Existing Reviews */}
                {reviews.length === 0 ? (
                  <p className="text-muted-foreground text-center py-8">
                    No reviews yet. Be the first to review!
                  </p>
                ) : (
                  <div className="space-y-4">
                    {reviews.map((review) => (
                      <div key={review._id} className="border-b pb-4 last:border-0">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <p className="font-medium">{review.student.name}</p>
                              {review.isVerifiedBooking && (
                                <Badge variant="secondary" className="flex items-center gap-1 text-xs">
                                  <BadgeCheck className="h-3 w-3 text-primary" />
                                  Verified Booking
                                </Badge>
                              )}
                            </div>
                            <p className="text-xs text-muted-foreground">
                              {review.student.university}
                            </p>
                          </div>
                          <div className="flex items-center gap-1">
                            <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                            <span className="font-medium">{review.ratings.overall}</span>
                          </div>
                        </div>
                        {review.comment && (
                          <p className="text-sm text-muted-foreground mb-3">{review.comment}</p>
                        )}
                        {/* Review Photos */}
                        {review.photos && review.photos.length > 0 && (
                          <div className="flex gap-2 mt-3 flex-wrap">
                            {review.photos.map((photo, index) => (
                              <img
                                key={index}
                                src={photo.url}
                                alt={`Review photo ${index + 1}`}
                                onClick={() => setLightboxImage(photo.url)}
                                className="w-24 h-24 object-cover rounded-lg border-2 border-border cursor-pointer hover:border-primary hover:scale-105 transition-all duration-200 shadow-sm"
                              />
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Pricing Card */}
            <Card className="border-border/50 shadow-md">
              <CardHeader className="bg-primary/5">
                <CardTitle className="text-lg font-semibold">Room Options & Pricing</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {availableRoomTypes.map(({ type, rent }) => (
                  <div key={type} className="flex items-center justify-between">
                    <span className="text-sm">{getRoomTypeLabel(type)}</span>
                    <span className="font-bold">{formatCurrency(rent)}/mo</span>
                  </div>
                ))}

                <div className="pt-4 border-t space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Security Deposit</span>
                    <span className="font-medium">{formatCurrency(hostel.pricing.securityDeposit)}</span>
                  </div>
                  {hostel.pricing.additionalCharges && (
                    <p className="text-xs text-muted-foreground">
                      Additional: {hostel.pricing.additionalCharges}
                    </p>
                  )}
                </div>

                <div className="pt-4 border-t">
                  <p className="text-sm text-muted-foreground mb-2">
                    {hostel.availableRooms} of {hostel.totalRooms} rooms available
                  </p>
                  {hostel.availableRooms === 0 && (
                    <Badge variant="destructive">Fully Booked</Badge>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Booking Form - Students Only */}
            {isAuthenticated && user?.role === 'student' && hostel.availableRooms > 0 && (
              <BookingForm hostel={hostel} onSuccess={() => {
                toast.success('Check your dashboard for booking status');
              }} />
            )}

            {/* Contact Card */}
            <Card>
              <CardHeader>
                <CardTitle>Contact Owner</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {!contactRevealed ? (
                  <>
                    <p className="text-sm text-muted-foreground">
                      Click below to view owner's contact details and arrange a visit.
                    </p>
                    <Button className="w-full" onClick={handleRevealContact}>
                      View Contact Details
                    </Button>
                  </>
                ) : (
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm font-medium mb-1">Owner</p>
                      <p className="text-muted-foreground">{contactInfo.owner.name}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      <a href={`tel:${contactInfo.contact.primary}`} className="text-primary hover:underline">
                        {contactInfo.contact.primary}
                      </a>
                    </div>
                    {contactInfo.contact.alternative && (
                      <div className="flex items-center gap-2">
                        <Phone className="h-4 w-4 text-muted-foreground" />
                        <a href={`tel:${contactInfo.contact.alternative}`} className="text-primary hover:underline">
                          {contactInfo.contact.alternative}
                        </a>
                      </div>
                    )}
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4 text-muted-foreground" />
                      <a href={`mailto:${contactInfo.contact.email}`} className="text-primary hover:underline">
                        {contactInfo.contact.email}
                      </a>
                    </div>
                    {contactInfo.contact.whatsapp && (
                      <Button
                        variant="outline"
                        className="w-full"
                        onClick={() => window.open(`https://wa.me/${contactInfo.contact.whatsapp}`, '_blank')}
                      >
                        <MessageCircle className="mr-2 h-4 w-4" />
                        WhatsApp
                      </Button>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Review Photo Lightbox */}
      {lightboxImage && (
        <div 
          className="fixed inset-0 bg-black/95 z-[100] flex items-center justify-center p-4"
          onClick={() => setLightboxImage(null)}
        >
          {/* Close button */}
          <button
            className="absolute top-4 right-4 text-white hover:text-gray-300 z-10 bg-black/50 rounded-full p-2"
            onClick={() => setLightboxImage(null)}
          >
            <X className="h-6 w-6" />
          </button>

          {/* Image */}
          <img
            src={lightboxImage}
            alt="Review photo"
            className="max-w-full max-h-[90vh] object-contain rounded-lg"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
