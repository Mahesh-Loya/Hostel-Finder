import { useState } from 'react';
import { bookingAPI } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Label } from '@/components/ui/Label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { formatCurrency } from '@/lib/utils';
import { Calendar, Clock, DollarSign, MessageSquare } from 'lucide-react';
import toast from 'react-hot-toast';

export function BookingForm({ hostel, onSuccess }) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    roomType: '',
    moveInDate: '',
    duration: 1,
    message: ''
  });

  const availableRooms = Object.entries(hostel.pricing).filter(
    ([_, details]) => details.available
  );

  const selectedRoomPrice = formData.roomType 
    ? hostel.pricing[formData.roomType]?.rent 
    : 0;
  
  const totalAmount = selectedRoomPrice * formData.duration;

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.roomType) {
      toast.error('Please select a room type');
      return;
    }

    try {
      setLoading(true);
      await bookingAPI.create({
        hostelId: hostel._id,
        ...formData
      });
      
      toast.success('Booking request submitted successfully!');
      if (onSuccess) onSuccess();
      
      // Reset form
      setFormData({
        roomType: '',
        moveInDate: '',
        duration: 1,
        message: ''
      });
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to submit booking');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  // Get minimum date (tomorrow)
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const minDate = tomorrow.toISOString().split('T')[0];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Book This Hostel</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Room Type Selection */}
          <div className="space-y-2">
            <Label htmlFor="roomType">Room Type *</Label>
            <select
              id="roomType"
              name="roomType"
              value={formData.roomType}
              onChange={handleChange}
              className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
              required
            >
              <option value="">Select room type</option>
              {availableRooms.map(([type, details]) => (
                <option key={type} value={type}>
                  {type.charAt(0).toUpperCase() + type.slice(1)} - {formatCurrency(details.rent)}/month
                </option>
              ))}
            </select>
          </div>

          {/* Move-in Date */}
          <div className="space-y-2">
            <Label htmlFor="moveInDate">
              <Calendar className="inline h-4 w-4 mr-1" />
              Move-in Date *
            </Label>
            <Input
              id="moveInDate"
              name="moveInDate"
              type="date"
              min={minDate}
              value={formData.moveInDate}
              onChange={handleChange}
              required
            />
          </div>

          {/* Duration */}
          <div className="space-y-2">
            <Label htmlFor="duration">
              <Clock className="inline h-4 w-4 mr-1" />
              Duration (months) *
            </Label>
            <Input
              id="duration"
              name="duration"
              type="number"
              min="1"
              max="12"
              value={formData.duration}
              onChange={handleChange}
              required
            />
            <p className="text-xs text-muted-foreground">
              Minimum 1 month, maximum 12 months
            </p>
          </div>

          {/* Message */}
          <div className="space-y-2">
            <Label htmlFor="message">
              <MessageSquare className="inline h-4 w-4 mr-1" />
              Message (Optional)
            </Label>
            <textarea
              id="message"
              name="message"
              value={formData.message}
              onChange={handleChange}
              rows="3"
              maxLength="500"
              className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary resize-none"
              placeholder="Any special requests or questions..."
            />
            <p className="text-xs text-muted-foreground">
              {formData.message.length}/500 characters
            </p>
          </div>

          {/* Total Amount */}
          {formData.roomType && (
            <div className="bg-primary/10 p-4 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Monthly Rent:</span>
                <span className="font-medium">{formatCurrency(selectedRoomPrice)}</span>
              </div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-muted-foreground">Duration:</span>
                <span className="font-medium">{formData.duration} month(s)</span>
              </div>
              <div className="border-t pt-2 mt-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold">
                    <DollarSign className="inline h-4 w-4 mr-1" />
                    Total Amount:
                  </span>
                  <span className="text-xl font-bold text-primary">
                    {formatCurrency(totalAmount)}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Submit Button */}
          <Button 
            type="submit" 
            className="w-full" 
            disabled={loading || !formData.roomType}
          >
            {loading ? 'Submitting...' : 'Submit Booking Request'}
          </Button>

          <p className="text-xs text-center text-muted-foreground">
            Your booking request will be sent to the hostel owner for approval
          </p>
        </form>
      </CardContent>
    </Card>
  );
}
