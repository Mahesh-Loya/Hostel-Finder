import { useState } from 'react';
import { paymentAPI } from '@/lib/api';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { formatCurrency } from '@/lib/utils';
import { CreditCard, Wallet, Building2, X, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export function PaymentModal({ booking, onClose, onSuccess }) {
  const [processing, setProcessing] = useState(false);
  const [paymentSuccess, setPaymentSuccess] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState('card');

  const paymentMethods = [
    { id: 'card', label: 'Credit/Debit Card', icon: CreditCard },
    { id: 'upi', label: 'UPI', icon: Wallet },
    { id: 'netbanking', label: 'Net Banking', icon: Building2 },
  ];

  const handlePayment = async () => {
    try {
      setProcessing(true);

      // Create payment order
      const orderResponse = await paymentAPI.createOrder(booking._id);
      
      // Simulate payment processing (2 seconds delay)
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Verify payment (mock - auto success)
      await paymentAPI.verifyPayment({
        bookingId: booking._id,
        paymentMethod: paymentMethods.find(m => m.id === selectedMethod)?.label
      });
      
      setPaymentSuccess(true);
      toast.success('Payment successful!');
      
      // Wait 2 seconds before closing
      setTimeout(() => {
        onSuccess();
        onClose();
      }, 2000);
    } catch (error) {
      console.error('Payment error:', error);
      toast.error(error.response?.data?.message || 'Payment failed');
      setProcessing(false);
    }
  };

  if (paymentSuccess) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6 text-center">
            <div className="mb-4 flex justify-center">
              <div className="rounded-full bg-green-100 p-3">
                <CheckCircle className="h-12 w-12 text-green-600" />
              </div>
            </div>
            <h2 className="text-2xl font-bold mb-2">Payment Successful!</h2>
            <p className="text-muted-foreground mb-4">
              Your booking has been confirmed and payment received.
            </p>
            <p className="text-sm text-muted-foreground">
              Redirecting...
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle>Complete Payment</CardTitle>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            disabled={processing}
          >
            <X className="h-4 w-4" />
          </Button>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Booking Summary */}
          <div className="bg-muted p-4 rounded-lg space-y-2">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Hostel:</span>
              <span className="font-medium">{booking.hostel?.name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Room Type:</span>
              <span className="font-medium capitalize">{booking.roomType}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Duration:</span>
              <span className="font-medium">{booking.duration} month(s)</span>
            </div>
            <div className="flex justify-between text-lg font-bold pt-2 border-t">
              <span>Total Amount:</span>
              <span className="text-primary">{formatCurrency(booking.totalAmount)}</span>
            </div>
          </div>

          {/* Payment Methods */}
          <div>
            <label className="text-sm font-medium mb-3 block">Select Payment Method</label>
            <div className="space-y-2">
              {paymentMethods.map((method) => {
                const Icon = method.icon;
                return (
                  <button
                    key={method.id}
                    onClick={() => setSelectedMethod(method.id)}
                    disabled={processing}
                    className={`w-full flex items-center gap-3 p-4 border rounded-lg transition-colors ${
                      selectedMethod === method.id
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/50'
                    } ${processing ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                  >
                    <Icon className="h-5 w-5" />
                    <span className="font-medium">{method.label}</span>
                    {selectedMethod === method.id && (
                      <CheckCircle className="h-5 w-5 ml-auto text-primary" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mock Payment Notice */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-sm text-blue-800">
            <p className="font-medium mb-1">🧪 Test Mode</p>
            <p>This is a simulated payment. No real money will be charged.</p>
          </div>

          {/* Pay Button */}
          <Button
            className="w-full"
            size="lg"
            onClick={handlePayment}
            disabled={processing}
          >
            {processing ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                Processing Payment...
              </>
            ) : (
              `Pay ${formatCurrency(booking.totalAmount)}`
            )}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
