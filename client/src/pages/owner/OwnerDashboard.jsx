import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { hostelAPI, ownerAPI } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { formatCurrency } from '@/lib/utils';
import { Plus, Eye, Edit, Trash2, MapPin, DollarSign, TrendingUp, Clock } from 'lucide-react';
import toast from 'react-hot-toast';

export function OwnerDashboard() {
  const [hostels, setHostels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [earnings, setEarnings] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    approved: 0,
    pending: 0,
    rejected: 0,
  });

  useEffect(() => {
    fetchHostels();
    fetchEarnings();
  }, []);

  const fetchHostels = async () => {
    try {
      const response = await hostelAPI.getOwnerHostels();
      const hostelsData = response.data.hostels;
      setHostels(hostelsData);

      // Calculate stats
      setStats({
        total: hostelsData.length,
        approved: hostelsData.filter(h => h.status === 'approved').length,
        pending: hostelsData.filter(h => h.status === 'pending').length,
        rejected: hostelsData.filter(h => h.status === 'rejected').length,
      });
    } catch (error) {
      toast.error('Failed to fetch hostels');
    } finally {
      setLoading(false);
    }
  };

  const fetchEarnings = async () => {
    try {
      const response = await ownerAPI.getEarnings();
      setEarnings(response.data.earnings);
    } catch (error) {
      console.error('Failed to fetch earnings:', error);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this hostel?')) return;

    try {
      await hostelAPI.delete(id);
      toast.success('Hostel deleted successfully');
      fetchHostels();
    } catch (error) {
      toast.error('Failed to delete hostel');
    }
  };

  const getStatusBadge = (status) => {
    const variants = {
      approved: 'success',
      pending: 'secondary',
      rejected: 'destructive',
    };
    return <Badge variant={variants[status]}>{status}</Badge>;
  };

  return (
    <div className="container py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-4xl font-serif font-bold">My Hostels</h1>
          <p className="text-muted-foreground text-lg">Manage your hostel listings</p>
        </div>
        <Link to="/owner/create-hostel">
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            Add New Hostel
          </Button>
        </Link>
      </div>

      {/* Earnings Overview */}
      {earnings && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card className="bg-gradient-to-br from-primary/5 to-primary/10 border-primary/20 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <DollarSign className="h-4 w-4" />
                Total Earnings
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-green-600">
                {formatCurrency(earnings.totalEarnings)}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                From {earnings.paidBookings} paid bookings
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-yellow-50 to-amber-50 border-yellow-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Pending Payouts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-yellow-600">
                {formatCurrency(earnings.pendingPayoutAmount)}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {earnings.payoutBreakdown.pending + earnings.payoutBreakdown.scheduled} pending
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-blue-50 to-cyan-50 border-blue-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                Completed Payouts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-blue-600">
                {formatCurrency(earnings.completedPayoutAmount)}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {earnings.payoutBreakdown.completed} completed
              </p>
            </CardContent>
          </Card>

          <Card className="bg-gradient-to-r from-purple-50 to-pink-50 border-purple-200">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <DollarSign className="h-4 w-4" />
                Platform Commission
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-purple-600">
                {formatCurrency(earnings.platformCommissionPaid)}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                10% on paid bookings
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Hostel Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Listings
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold">{stats.total}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Approved
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-green-600">{stats.approved}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Pending
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-yellow-600">{stats.pending}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Rejected
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-red-600">{stats.rejected}</p>
          </CardContent>
        </Card>
      </div>

      {/* Hostels List */}
      {loading ? (
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="animate-pulse space-y-3">
                  <div className="h-4 bg-muted rounded w-1/3" />
                  <div className="h-3 bg-muted rounded w-1/2" />
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : hostels.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground mb-4">You haven't created any hostels yet.</p>
            <Link to="/owner/create-hostel">
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Create Your First Hostel
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {hostels.map((hostel) => (
            <Card key={hostel._id}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between">
                  <div className="flex gap-4 flex-1">
                    {hostel.photos?.[0] && (
                      <img
                        src={hostel.photos[0].url}
                        alt={hostel.name}
                        className="w-24 h-24 object-cover rounded"
                      />
                    )}
                    <div className="flex-1">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h3 className="font-semibold text-lg">{hostel.name}</h3>
                          <div className="flex items-center text-sm text-muted-foreground mt-1">
                            <MapPin className="h-3 w-3 mr-1" />
                            {hostel.address.city}, {hostel.address.state}
                          </div>
                        </div>
                        {getStatusBadge(hostel.status)}
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Views</p>
                          <p className="font-medium">{hostel.views}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Contact Reveals</p>
                          <p className="font-medium">{hostel.contactReveals}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Available Rooms</p>
                          <p className="font-medium">{hostel.availableRooms}/{hostel.totalRooms}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Rating</p>
                          <p className="font-medium">
                            {hostel.averageRating > 0 ? `${hostel.averageRating} ⭐` : 'No reviews'}
                          </p>
                        </div>
                      </div>

                      {hostel.status === 'rejected' && hostel.rejectionReason && (
                        <div className="mt-3 p-3 bg-destructive/10 rounded text-sm">
                          <p className="font-medium text-destructive">Rejection Reason:</p>
                          <p className="text-muted-foreground">{hostel.rejectionReason}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-2 ml-4">
                    <Link to={`/hostels/${hostel._id}`}>
                      <Button variant="ghost" size="icon">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </Link>
                    <Link to={`/owner/edit-hostel/${hostel._id}`}>
                      <Button variant="ghost" size="icon">
                        <Edit className="h-4 w-4" />
                      </Button>
                    </Link>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDelete(hostel._id)}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
