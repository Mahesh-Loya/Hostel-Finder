import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { bookingAPI } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { formatCurrency } from '@/lib/utils';
import { Calendar, Clock, MapPin, User, Phone, Mail, CheckCircle, XCircle, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export function ManageBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');
  const [respondingTo, setRespondingTo] = useState(null);
  const [responseMessage, setResponseMessage] = useState('');

  useEffect(() => {
    fetchBookings();
  }, [filter]);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError(null);
      const status = filter === 'all' ? undefined : filter;
      console.log('Fetching owner bookings with status:', status);
      const response = await bookingAPI.getOwnerBookings(status);
      console.log('Bookings response:', response.data);
      setBookings(response.data.bookings || []);
    } catch (error) {
      console.error('Fetch bookings error:', error);
      console.error('Error response:', error.response);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to load bookings';
      setError(errorMessage);
      toast.error(errorMessage);
      setBookings([]);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (bookingId, status) => {
    try {
      await bookingAPI.updateStatus(bookingId, {
        status,
        message: responseMessage
      });
      toast.success(`Booking ${status} successfully`);
      setRespondingTo(null);
      setResponseMessage('');
      fetchBookings();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to update booking');
    }
  };

  const getStatusBadge = (status) => {
    const variants = {
      pending: { variant: 'default', icon: AlertCircle, text: 'Pending' },
      confirmed: { variant: 'success', icon: CheckCircle, text: 'Confirmed' },
      rejected: { variant: 'destructive', icon: XCircle, text: 'Rejected' },
      cancelled: { variant: 'secondary', icon: XCircle, text: 'Cancelled' },
      completed: { variant: 'success', icon: CheckCircle, text: 'Completed' }
    };

    const config = variants[status] || variants.pending;
    const Icon = config.icon;

    return (
      <Badge variant={config.variant} className="flex items-center gap-1 w-fit">
        <Icon className="h-3 w-3" />
        {config.text}
      </Badge>
    );
  };

  if (loading) {
    return (
      <div className="container py-8">
        <h1 className="text-3xl font-bold mb-6">Manage Bookings</h1>
        <div className="animate-pulse space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-48 bg-muted rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container py-8">
        <h1 className="text-3xl font-bold mb-6">Manage Bookings</h1>
        <Card>
          <CardContent className="py-16 text-center">
            <XCircle className="h-16 w-16 mx-auto text-red-500 mb-4" />
            <h2 className="text-xl font-semibold mb-2">Error Loading Bookings</h2>
            <p className="text-muted-foreground mb-4">{error}</p>
            <Button onClick={fetchBookings}>Try Again</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Manage Bookings</h1>
        <p className="text-muted-foreground">
          Review and respond to booking requests
        </p>
      </div>

      {/* Filters */}
      <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
        {['all', 'pending', 'confirmed', 'rejected', 'cancelled', 'completed'].map((status) => (
          <Button
            key={status}
            variant={filter === status ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter(status)}
          >
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </Button>
        ))}
      </div>

      {/* Bookings List */}
      {bookings.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <Calendar className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold mb-2">No bookings found</h2>
            <p className="text-muted-foreground mb-4">
              {filter === 'all' 
                ? "You haven't received any booking requests yet"
                : `No ${filter} bookings`}
            </p>
            {filter === 'all' && (
              <div className="mt-4 space-y-3">
                <p className="text-sm text-muted-foreground mb-2">
                  Bookings will appear here when students request to book your hostels
                </p>
                <div className="flex gap-2 justify-center">
                  <Link to="/owner/dashboard">
                    <Button variant="outline" size="sm">
                      View Dashboard
                    </Button>
                  </Link>
                  <Link to="/create-hostel">
                    <Button size="sm">
                      List Your First Hostel
                    </Button>
                  </Link>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {bookings.filter(booking => booking.hostel && booking.student).map((booking) => (
            <Card key={booking._id}>
              <CardContent className="p-6">
                <div className="space-y-4">
                  {/* Header */}
                  <div className="flex items-start justify-between">
                    <div>
                      <Link 
                        to={`/hostels/${booking.hostel?._id}`}
                        className="text-lg font-semibold hover:underline"
                      >
                        {booking.hostel?.name || 'Hostel Details'}
                      </Link>
                      <div className="flex items-center text-sm text-muted-foreground mt-1">
                        <MapPin className="h-4 w-4 mr-1" />
                        {booking.hostel?.address?.city || 'N/A'}, {booking.hostel?.address?.state || 'N/A'}
                      </div>
                    </div>
                    {getStatusBadge(booking.status)}
                  </div>

                  {/* Student Info */}
                  <div className="bg-muted p-4 rounded-lg">
                    <h3 className="font-semibold mb-2 flex items-center">
                      <User className="h-4 w-4 mr-2" />
                      Student Information
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                      <div>
                        <span className="text-muted-foreground">Name:</span>
                        <span className="ml-2 font-medium">{booking.student?.name || 'N/A'}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground">University:</span>
                        <span className="ml-2 font-medium">{booking.student?.university || 'N/A'}</span>
                      </div>
                      <div className="flex items-center">
                        <Phone className="h-3 w-3 mr-1 text-muted-foreground" />
                        <span className="font-medium">{booking.student?.phone || 'N/A'}</span>
                      </div>
                      <div className="flex items-center">
                        <Mail className="h-3 w-3 mr-1 text-muted-foreground" />
                        <span className="font-medium">{booking.student?.email || 'N/A'}</span>
                      </div>
                    </div>
                  </div>

                  {/* Booking Details */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <p className="text-muted-foreground">Room Type</p>
                      <p className="font-medium">
                        {booking.roomType.charAt(0).toUpperCase() + booking.roomType.slice(1)}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Move-in Date</p>
                      <p className="font-medium flex items-center">
                        <Calendar className="h-4 w-4 mr-1" />
                        {new Date(booking.moveInDate).toLocaleDateString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Duration</p>
                      <p className="font-medium flex items-center">
                        <Clock className="h-4 w-4 mr-1" />
                        {booking.duration} month(s)
                      </p>
                    </div>
                    <div>
                      <p className="text-muted-foreground">Total Amount</p>
                      <p className="text-lg font-bold text-primary">
                        {formatCurrency(booking.totalAmount)}
                      </p>
                    </div>
                  </div>

                  {/* Student Message */}
                  {booking.message && (
                    <div className="bg-blue-50 p-3 rounded text-sm">
                      <p className="font-medium mb-1">Student's Message:</p>
                      <p>{booking.message}</p>
                    </div>
                  )}

                  {/* Response Section */}
                  {booking.status === 'pending' && (
                    <div className="border-t pt-4">
                      {respondingTo === booking._id ? (
                        <div className="space-y-3">
                          <div>
                            <Label htmlFor="response">Response Message (Optional)</Label>
                            <textarea
                              id="response"
                              value={responseMessage}
                              onChange={(e) => setResponseMessage(e.target.value)}
                              rows="3"
                              maxLength="500"
                              className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary resize-none mt-1"
                              placeholder="Add a message for the student..."
                            />
                          </div>
                          <div className="flex gap-2">
                            <Button
                              onClick={() => handleUpdateStatus(booking._id, 'confirmed')}
                              className="flex-1"
                            >
                              <CheckCircle className="h-4 w-4 mr-2" />
                              Confirm Booking
                            </Button>
                            <Button
                              variant="destructive"
                              onClick={() => handleUpdateStatus(booking._id, 'rejected')}
                              className="flex-1"
                            >
                              <XCircle className="h-4 w-4 mr-2" />
                              Reject Booking
                            </Button>
                            <Button
                              variant="outline"
                              onClick={() => {
                                setRespondingTo(null);
                                setResponseMessage('');
                              }}
                            >
                              Cancel
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <Button onClick={() => setRespondingTo(booking._id)}>
                          Respond to Booking
                        </Button>
                      )}
                    </div>
                  )}

                  {/* Owner Response */}
                  {booking.ownerResponse?.message && (
                    <div className="bg-green-50 p-3 rounded text-sm">
                      <p className="font-medium mb-1">Your Response:</p>
                      <p>{booking.ownerResponse.message}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Responded on {new Date(booking.ownerResponse.respondedAt).toLocaleDateString()}
                      </p>
                    </div>
                  )}

                  <p className="text-xs text-muted-foreground">
                    Requested on {new Date(booking.createdAt).toLocaleDateString()}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
