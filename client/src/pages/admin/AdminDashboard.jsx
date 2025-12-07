import { useState, useEffect } from 'react';
import { adminAPI, bookingAPI } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Users, Building2, FileCheck, MessageSquare, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';
import { formatCurrency, formatDate } from '@/lib/utils';

export function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [pendingHostels, setPendingHostels] = useState([]);
  const [recentBookings, setRecentBookings] = useState([]);
  const [users, setUsers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [bookingStats, setBookingStats] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [bookingFilter, setBookingFilter] = useState('all');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [statsRes, pendingRes, usersRes] = await Promise.all([
        adminAPI.getDashboardStats(),
        adminAPI.getPendingHostels(),
        adminAPI.getAllUsers()
      ]);
      setStats(statsRes.data.stats);
      setPendingHostels(pendingRes.data.hostels);
      setRecentBookings(statsRes.data.recentActivity?.bookings || []);
      setUsers(usersRes.data.users || []);
    } catch (error) {
      toast.error('Failed to fetch dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const fetchBookings = async () => {
    try {
      const params = {};
      if (bookingFilter !== 'all') {
        if (['pending', 'confirmed', 'rejected', 'cancelled'].includes(bookingFilter)) {
          params.status = bookingFilter;
        } else if (['payment_pending', 'payment_paid'].includes(bookingFilter)) {
          params.paymentStatus = bookingFilter.replace('payment_', '');
        }
      }
      
      const response = await adminAPI.getAllBookings(params);
      setBookings(response.data.bookings);
      setBookingStats(response.data.stats);
    } catch (error) {
      toast.error('Failed to fetch bookings');
    }
  };

  useEffect(() => {
    if (activeTab === 'bookings') {
      fetchBookings();
    }
  }, [activeTab, bookingFilter]);

  const handleApprove = async (hostelId) => {
    try {
      await adminAPI.approveHostel(hostelId);
      toast.success('Hostel approved successfully');
      fetchDashboardData();
    } catch (error) {
      toast.error('Failed to approve hostel');
    }
  };

  const handleReject = async (hostelId) => {
    const reason = prompt('Please provide a reason for rejection:');
    if (!reason) return;

    try {
      await adminAPI.rejectHostel(hostelId, reason);
      toast.success('Hostel rejected');
      fetchDashboardData();
    } catch (error) {
      toast.error('Failed to reject hostel');
    }
  };

  if (loading) {
    return (
      <div className="container py-8">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/3" />
          <div className="grid grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-muted rounded" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-8">
      <div className="mb-8">
        <h1 className="text-4xl font-serif font-bold">Admin Dashboard</h1>
        <p className="text-muted-foreground text-lg">Manage users, hostels, bookings, and platform operations</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {/* Booking Stats */}
        <Card className="col-span-full bg-gradient-to-br from-primary/5 to-accent/5 border-primary/20 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-green-600" />
              Booking Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Total Bookings</p>
                <p className="text-2xl font-bold text-green-600">{stats?.totalBookings || 0}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Pending</p>
                <p className="text-2xl font-bold text-yellow-600">{stats?.pendingBookings || 0}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Confirmed</p>
                <p className="text-2xl font-bold text-blue-600">{stats?.confirmedBookings || 0}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Paid</p>
                <p className="text-2xl font-bold text-green-600">{stats?.paidBookings || 0}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Total Revenue</p>
                <p className="text-2xl font-bold text-green-600">
                  {formatCurrency(stats?.totalRevenue || 0)}
                </p>
                <p className="text-xs text-green-700 mt-1 font-semibold">
                  Platform Earnings: {formatCurrency(stats?.totalCommission || 0)}
                </p>
                <p className="text-xs text-muted-foreground">
                  Owner Payouts: {formatCurrency(stats?.totalOwnerPayouts || 0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Other Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Students</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalStudents || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Owners</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalOwners || 0}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Pending Hostel Approvals</CardTitle>
            <FileCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{stats?.pendingHostels || 0}</div>
            <p className="text-xs text-muted-foreground mt-1">Hostels awaiting approval</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Reviews</CardTitle>
            <MessageSquare className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalReviews || 0}</div>
          </CardContent>
        </Card>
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
          onClick={() => setActiveTab('bookings')}
          className={`px-4 py-2 font-medium transition-colors ${
            activeTab === 'bookings'
              ? 'border-b-2 border-primary text-primary'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          All Bookings ({stats?.totalBookings || 0})
        </button>
        <button
          onClick={() => setActiveTab('users')}
          className={`px-4 py-2 font-medium transition-colors ${
            activeTab === 'users'
              ? 'border-b-2 border-primary text-primary'
              : 'text-muted-foreground hover:text-foreground'
          }`}
        >
          Users & Owners ({stats?.totalStudents + stats?.totalOwners || 0})
        </button>
      </div>

      {/* Overview Tab */}
      {activeTab === 'overview' && (
        <>
          {/* Pending Hostels */}
          <Card>
        <CardHeader>
          <CardTitle>Pending Hostel Approvals</CardTitle>
        </CardHeader>
        <CardContent>
          {pendingHostels.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              No pending approvals
            </p>
          ) : (
            <div className="space-y-4">
              {pendingHostels.map((hostel) => (
                <div key={hostel._id} className="border rounded-lg p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex gap-4 flex-1">
                      {hostel.photos?.[0] && (
                        <img
                          src={hostel.photos[0].url}
                          alt={hostel.name}
                          className="w-20 h-20 object-cover rounded"
                        />
                      )}
                      <div>
                        <h3 className="font-semibold">{hostel.name}</h3>
                        <p className="text-sm text-muted-foreground">
                          {hostel.address.city}, {hostel.address.state}
                        </p>
                        <p className="text-sm text-muted-foreground mt-1">
                          Owner: {hostel.owner.name} ({hostel.owner.email})
                        </p>
                        <div className="flex gap-2 mt-2">
                          <Badge variant="secondary">{hostel.genderAccommodation}</Badge>
                          <Badge variant="outline">{hostel.totalRooms} rooms</Badge>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleApprove(hostel._id)}
                      >
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        onClick={() => handleReject(hostel._id)}
                      >
                        Reject
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent Bookings */}
      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Recent Bookings
          </CardTitle>
        </CardHeader>
        <CardContent>
          {recentBookings.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              No bookings yet
            </p>
          ) : (
            <div className="space-y-3">
              {recentBookings.map((booking) => (
                <div key={booking._id} className="border rounded-lg p-4 hover:bg-muted/50 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <p className="font-semibold">{booking.hostel?.name}</p>
                        <Badge variant={
                          booking.status === 'confirmed' ? 'success' :
                          booking.status === 'pending' ? 'default' :
                          booking.status === 'rejected' ? 'destructive' : 'secondary'
                        }>
                          {booking.status}
                        </Badge>
                      </div>
                      <div className="text-sm text-muted-foreground space-y-1">
                        <p>Student: {booking.student?.name} ({booking.student?.email})</p>
                        <p>Location: {booking.hostel?.address?.city}, {booking.hostel?.address?.state}</p>
                        <p>Room: {booking.roomType} | Duration: {booking.duration} month(s)</p>
                        <p>Amount: {formatCurrency(booking.totalAmount || 0)} | Commission: {formatCurrency((booking.totalAmount || 0) * 0.1)}</p>
                      </div>
                    </div>
                    <div className="text-right text-sm text-muted-foreground">
                      {formatDate(booking.createdAt)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
        </>
      )}

      {/* Bookings Tab */}
      {activeTab === 'bookings' && (
        <Card>
          <CardHeader>
            <CardTitle>All Bookings</CardTitle>
            <div className="flex gap-2 mt-4">
              <Button
                variant={bookingFilter === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setBookingFilter('all')}
              >
                All ({bookingStats?.total || 0})
              </Button>
              <Button
                variant={bookingFilter === 'payment_pending' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setBookingFilter('payment_pending')}
              >
                Payment Pending ({bookingStats?.byPaymentStatus?.pending || 0})
              </Button>
              <Button
                variant={bookingFilter === 'payment_paid' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setBookingFilter('payment_paid')}
              >
                Paid ({bookingStats?.byPaymentStatus?.paid || 0})
              </Button>
              <Button
                variant={bookingFilter === 'confirmed' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setBookingFilter('confirmed')}
              >
                Confirmed ({bookingStats?.byStatus?.confirmed || 0})
              </Button>
              <Button
                variant={bookingFilter === 'pending' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setBookingFilter('pending')}
              >
                Pending ({bookingStats?.byStatus?.pending || 0})
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {bookings.length === 0 ? (
                <p className="text-center text-muted-foreground py-8">No bookings found</p>
              ) : (
                bookings.map((booking) => (
                  <div key={booking._id} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h4 className="font-semibold">{booking.hostel?.name}</h4>
                        <p className="text-sm text-muted-foreground">
                          {booking.hostel?.address?.city}, {booking.hostel?.address?.state}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Badge variant={booking.status === 'confirmed' ? 'success' : booking.status === 'pending' ? 'default' : 'secondary'}>
                          {booking.status}
                        </Badge>
                        <Badge variant={booking.paymentStatus === 'paid' ? 'success' : 'default'}>
                          {booking.paymentStatus === 'paid' ? '💰 Paid' : '⏳ Payment Pending'}
                        </Badge>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Student</p>
                        <p className="font-medium">{booking.student?.name}</p>
                        <p className="text-xs text-muted-foreground">{booking.student?.email}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Owner</p>
                        <p className="font-medium">{booking.hostel?.owner?.name}</p>
                        <p className="text-xs text-muted-foreground">{booking.hostel?.owner?.email}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Amount</p>
                        <p className="font-medium text-lg">₹{booking.totalAmount?.toLocaleString()}</p>
                        {booking.paymentStatus === 'paid' && (
                          <p className="text-xs text-green-600">
                            Commission: ₹{booking.platformCommission?.toLocaleString()}
                          </p>
                        )}
                      </div>
                      <div>
                        <p className="text-muted-foreground">Booking Date</p>
                        <p className="font-medium">{new Date(booking.createdAt).toLocaleDateString()}</p>
                        {booking.paymentDate && (
                          <p className="text-xs text-muted-foreground">
                            Paid: {new Date(booking.paymentDate).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Users Tab */}
      {activeTab === 'users' && (
        <Card>
          <CardHeader>
            <CardTitle>All Users & Owners</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {users.filter(u => u.role !== 'admin').map((user) => (
                <div key={user._id} className="border rounded-lg p-4 flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-semibold">{user.name}</p>
                      <Badge variant={user.role === 'owner' ? 'default' : 'secondary'}>
                        {user.role}
                      </Badge>
                      <Badge variant={user.isActive ? 'success' : 'destructive'}>
                        {user.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                    <div className="text-sm text-muted-foreground space-y-1">
                      <p>Email: {user.email}</p>
                      <p>Phone: {user.phone}</p>
                      {user.role === 'student' && <p>University: {user.university}</p>}
                      {user.role === 'owner' && user.businessName && <p>Business: {user.businessName}</p>}
                      <p>Joined: {formatDate(user.createdAt)}</p>
                    </div>
                  </div>
                  <Button
                    variant={user.isActive ? 'destructive' : 'default'}
                    size="sm"
                    onClick={async () => {
                      try {
                        await adminAPI.toggleUserStatus(user._id);
                        toast.success(`User ${user.isActive ? 'deactivated' : 'activated'}`);
                        fetchDashboardData();
                      } catch (error) {
                        toast.error('Failed to update user status');
                      }
                    }}
                  >
                    {user.isActive ? 'Deactivate' : 'Activate'}
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
