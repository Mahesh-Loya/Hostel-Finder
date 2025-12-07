import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { authAPI } from '../../lib/api';
import { Button } from '../../components/ui/Button';
import { Loader2, CheckCircle, XCircle, Mail, Clock } from 'lucide-react';
import toast from 'react-hot-toast';

export const VerifyEmail = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [status, setStatus] = useState('verifying'); // verifying, success, error
  const [message, setMessage] = useState('');
  const [isResending, setIsResending] = useState(false);
  const [email, setEmail] = useState('');

  useEffect(() => {
    const verifyEmail = async () => {
      const token = searchParams.get('token');
      
      if (!token) {
        setStatus('error');
        setMessage('Invalid verification link. No token provided.');
        return;
      }

      try {
        console.log('Verifying email with token:', token);
        const response = await authAPI.verifyEmail(token);
        console.log('Verification response:', response.data);
        setStatus('success');
        setMessage(response.data.message || 'Email verified successfully! You can now log in and access all features.');
        toast.success('Email verified successfully!');
      } catch (error) {
        console.error('Verification error:', error);
        setStatus('error');
        const errorMessage = error.response?.data?.message || 'Failed to verify email. The link may be expired or invalid.';
        setMessage(errorMessage);
        toast.error(errorMessage);
      }
    };

    verifyEmail();
  }, [searchParams]);

  const handleResendEmail = async () => {
    if (!email || !email.includes('@')) {
      toast.error('Please enter a valid email address');
      return;
    }

    setIsResending(true);
    try {
      // This endpoint needs to be created
      await authAPI.resendVerification(email);
      toast.success('Verification email sent! Please check your inbox.');
      setEmail('');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to resend email');
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-lg shadow-xl p-8 text-center border border-gray-100">
          {status === 'verifying' && (
            <>
              <div className="relative">
                <Loader2 className="w-16 h-16 text-teal-600 animate-spin mx-auto mb-4" />
                <Clock className="w-8 h-8 text-teal-400 absolute top-4 left-1/2 -translate-x-1/2" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">
                Verifying Your Email
              </h1>
              <p className="text-gray-600">
                Please wait while we verify your email address...
              </p>
              <div className="mt-4 flex justify-center space-x-1">
                <div className="w-2 h-2 bg-teal-600 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-2 h-2 bg-teal-600 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-2 h-2 bg-teal-600 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
            </>
          )}

          {status === 'success' && (
            <>
              <div className="relative">
                <div className="w-20 h-20 bg-green-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                  <CheckCircle className="w-12 h-12 text-green-600" />
                </div>
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-3">
                Email Verified!
              </h1>
              <p className="text-gray-600 mb-6 leading-relaxed">{message}</p>
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
                <p className="text-sm text-green-800">
                  ✓ Your account is now active<br />
                  ✓ You can book hostels<br />
                  ✓ You can contact hostel owners<br />
                  ✓ You can post in the forum
                </p>
              </div>
              <Button
                onClick={() => navigate('/login')}
                className="w-full bg-teal-600 hover:bg-teal-700 text-white py-3"
              >
                Continue to Login
              </Button>
            </>
          )}

          {status === 'error' && (
            <>
              <div className="relative">
                <div className="w-20 h-20 bg-red-100 rounded-full mx-auto mb-4 flex items-center justify-center">
                  <XCircle className="w-12 h-12 text-red-600" />
                </div>
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-3">
                Verification Failed
              </h1>
              <p className="text-gray-600 mb-6 leading-relaxed">{message}</p>
              
              {/* Resend Email Section */}
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                <div className="flex items-center justify-center mb-2">
                  <Mail className="w-5 h-5 text-yellow-700 mr-2" />
                  <p className="text-sm font-semibold text-yellow-800">Need a new verification link?</p>
                </div>
                <p className="text-xs text-yellow-700 mb-3">Enter your email to receive a new verification link</p>
                <div className="flex gap-2">
                  <input
                    type="email"
                    placeholder="your@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="flex-1 px-3 py-2 border border-yellow-300 rounded-lg text-sm focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
                  />
                  <Button
                    onClick={handleResendEmail}
                    disabled={isResending}
                    className="bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 text-sm"
                  >
                    {isResending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      'Send'
                    )}
                  </Button>
                </div>
              </div>

              <div className="space-y-3">
                <Button
                  onClick={() => navigate('/register')}
                  className="w-full bg-teal-600 hover:bg-teal-700 text-white"
                >
                  Create New Account
                </Button>
                <Button
                  onClick={() => navigate('/login')}
                  className="w-full bg-gray-100 hover:bg-gray-200 text-gray-700"
                >
                  Go to Login
                </Button>
              </div>
            </>
          )}
        </div>

        {status === 'success' && (
          <div className="text-center mt-6">
            <p className="text-sm text-gray-600">
              🎉 Welcome to University Hostel Finder!
            </p>
            <p className="text-xs text-gray-500 mt-2">
              Start exploring safe and verified hostels near your university
            </p>
          </div>
        )}

        {status === 'error' && (
          <div className="text-center mt-6">
            <p className="text-sm text-gray-600">
              Need help? Contact us at{' '}
              <a href="mailto:support@hostelfinder.app" className="text-teal-600 hover:underline font-medium">
                support@hostelfinder.app
              </a>
            </p>
            <p className="text-xs text-gray-500 mt-2">
              Common issues: Expired link (24hrs), already verified, or typo in email
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
