import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { bookingAPI, paymentAPI } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { PaymentModal } from '@/components/PaymentModal';
import { formatCurrency, formatDate } from '@/lib/utils';
import { Calendar, Clock, MapPin, X, CheckCircle, XCircle, AlertCircle, CreditCard, Download } from 'lucide-react';
import toast from 'react-hot-toast';

export function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [cancellingId, setCancellingId] = useState(null);
  const [paymentBooking, setPaymentBooking] = useState(null);
  const [downloadingId, setDownloadingId] = useState(null);

  useEffect(() => {
    fetchBookings();
  }, [filter]);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const status = filter === 'all' ? undefined : filter;
      const response = await bookingAPI.getStudentBookings(status);
      setBookings(response.data.bookings);
    } catch (error) {
      console.error('Fetch bookings error:', error);
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) {
      return;
    }

    const reason = prompt('Please provide a reason for cancellation (optional):');
    
    try {
      setCancellingId(bookingId);
      await bookingAPI.cancel(bookingId, reason);
      toast.success('Booking cancelled successfully');
      fetchBookings();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to cancel booking');
    } finally {
      setCancellingId(null);
    }
  };

  const handleDownloadReceipt = async (bookingId) => {
    try {
      setDownloadingId(bookingId);
      const response = await paymentAPI.downloadReceipt(bookingId);
      
      // Create blob from response data
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      
      // Create temporary link and trigger download
      const link = document.createElement('a');
      link.href = url;
      link.download = `booking-receipt-${bookingId.slice(-12).toUpperCase()}.pdf`;
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      window.URL.revokeObjectURL(url);
      document.body.removeChild(link);
      
      toast.success('Receipt downloaded successfully');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to download receipt');
    } finally {
      setDownloadingId(null);
    }
  };

  const getStatusBadge = (status) => {
    const variants = {
      pending: { variant: 'default', icon: AlertCircle, text: 'Pending' },
      confirmed: { variant: 'success', icon: CheckCircle, text: 'Confirmed' },
      rejected: { variant: 'destructive', icon: XCircle, text: 'Rejected' },
      cancelled: { variant: 'secondary', icon: X, text: 'Cancelled' },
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
        <div className="animate-pulse space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-48 bg-muted rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="container py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-serif font-bold mb-2">My Bookings</h1>
        <p className="text-muted-foreground text-lg">
          View and manage your hostel booking requests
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
            <p className="text-muted-foreground mb-6">
              {filter === 'all' 
                ? "You haven't made any booking requests yet"
                : `No ${filter} bookings`}
            </p>
            <Link to="/">
              <Button>Browse Hostels</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <Card key={booking._id} className="border-border/50 shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row gap-4">
                  {/* Hostel Image */}
                  {booking.hostel.photos?.[0] && (
                    <img
                      src={booking.hostel.photos[0].url}
                      alt={booking.hostel.name}
                      className="w-full md:w-32 h-32 object-cover rounded-lg"
                    />
                  )}

                  {/* Booking Details */}
                  <div className="flex-1 space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <Link 
                          to={`/hostels/${booking.hostel._id}`}
                          className="text-lg font-semibold hover:underline"
                        >
                          {booking.hostel.name}
                        </Link>
                        <div className="flex items-center text-sm text-muted-foreground mt-1">
                          <MapPin className="h-4 w-4 mr-1" />
                          {booking.hostel.address.city}, {booking.hostel.address.state}
                        </div>
                      </div>
                      <div className="flex gap-2">
                        {getStatusBadge(booking.status)}
                        {booking.paymentStatus === 'paid' && (
                          <Badge variant="success" className="flex items-center gap-1">
                            <CheckCircle className="h-3 w-3" />
                            Paid
                          </Badge>
                        )}
                        {booking.status === 'confirmed' && booking.paymentStatus === 'pending' && (
                          <Badge variant="default" className="flex items-center gap-1">
                            <AlertCircle className="h-3 w-3" />
                            Payment Pending
                          </Badge>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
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
                          {formatDate(booking.moveInDate)}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Duration</p>
                        <p className="font-medium flex items-center">
                          <Clock className="h-4 w-4 mr-1" />
                          {booking.duration} month(s)
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t">
                      <div>
                        <p className="text-sm text-muted-foreground">Total Amount</p>
                        <p className="text-xl font-bold text-primary">
                          {formatCurrency(booking.totalAmount)}
                        </p>
                      </div>

                      <div className="flex gap-2">
                        {booking.status === 'confirmed' && booking.paymentStatus === 'pending' && (
                          <Button
                            size="sm"
                            onClick={() => setPaymentBooking(booking)}
                          >
                            <CreditCard className="h-4 w-4 mr-1" />
                            Pay Now
                          </Button>
                        )}

                        {booking.paymentStatus === 'paid' && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDownloadReceipt(booking._id)}
                            disabled={downloadingId === booking._id}
                          >
                            <Download className="h-4 w-4 mr-1" />
                            {downloadingId === booking._id ? 'Downloading...' : 'Download Receipt'}
                          </Button>
                        )}

                        {booking.status === 'pending' && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleCancelBooking(booking._id)}
                            disabled={cancellingId === booking._id}
                          >
                            <X className="h-4 w-4 mr-1" />
                            {cancellingId === booking._id ? 'Cancelling...' : 'Cancel'}
                          </Button>
                        )}
                      </div>
                    </div>

                    {/* Messages */}
                    {booking.message && (
                      <div className="bg-muted p-3 rounded text-sm">
                        <p className="font-medium mb-1">Your Message:</p>
                        <p className="text-muted-foreground">{booking.message}</p>
                      </div>
                    )}

                    {booking.ownerResponse?.message && (
                      <div className="bg-primary/10 p-3 rounded text-sm">
                        <p className="font-medium mb-1">Owner's Response:</p>
                        <p>{booking.ownerResponse.message}</p>
                      </div>
                    )}

                    {booking.cancellationReason && (
                      <div className="bg-destructive/10 p-3 rounded text-sm">
                        <p className="font-medium mb-1">Cancellation Reason:</p>
                        <p>{booking.cancellationReason}</p>
                      </div>
                    )}

                    <p className="text-xs text-muted-foreground">
                      Booked on {formatDate(booking.createdAt)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Payment Modal */}
      {paymentBooking && (
        <PaymentModal
          booking={paymentBooking}
          onClose={() => setPaymentBooking(null)}
          onSuccess={() => {
            fetchBookings();
            setPaymentBooking(null);
          }}
        />
      )}
    </div>
  );
}
