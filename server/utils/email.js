import nodemailer from 'nodemailer';

// Lazy-load transporter to ensure env vars are loaded
let transporter = null;

const getTransporter = () => {
  if (!transporter) {
    console.log('🔍 Initializing email transporter...');
    console.log('   EMAIL_USER:', process.env.EMAIL_USER || 'MISSING');
    console.log('   EMAIL_PASSWORD:', process.env.EMAIL_PASSWORD ? `SET (${process.env.EMAIL_PASSWORD.length} chars)` : 'MISSING');
    
    transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 587,
      secure: false, // use TLS
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
      },
      tls: {
        rejectUnauthorized: false // Allow self-signed certificates (for development)
      }
    });
  }
  return transporter;
};

// Export function to verify email connection
export const verifyEmailConnection = async () => {
  try {
    await getTransporter().verify();
    console.log('✅ Email server is ready to send emails');
    console.log('   Using:', process.env.EMAIL_USER);
    return true;
  } catch (error) {
    console.error('❌ Email transporter verification failed:', error.message);
    console.log('⚠️  Email configuration:');
    console.log('   USER:', process.env.EMAIL_USER || '❌ NOT SET');
    console.log('   PASS length:', process.env.EMAIL_PASSWORD?.length || 0);
    console.log('   PASS starts with:', process.env.EMAIL_PASSWORD?.substring(0, 4) || 'NOT SET');
    console.log('\n💡 Troubleshooting:');
    console.log('   1. Verify 2FA is enabled on Gmail');
    console.log('   2. Generate new app password at: https://myaccount.google.com/apppasswords');
    console.log('   3. Make sure EMAIL_PASSWORD in .env has NO spaces');
    return false;
  }
};

// Send verification email
export const sendVerificationEmail = async (email, name, token) => {
  const verificationUrl = `${process.env.CLIENT_URL}/verify-email?token=${token}`;
  
  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: email,
    subject: 'Verify Your Email - University Hostel Finder',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Welcome to University Hostel Finder!</h2>
        <p>Hi ${name},</p>
        <p>Thank you for registering. Please verify your email address by clicking the button below:</p>
        <div style="text-align: center; margin: 30px 0;">
          <a href="${verificationUrl}" 
             style="background-color: #4F46E5; color: white; padding: 12px 30px; 
                    text-decoration: none; border-radius: 5px; display: inline-block;">
            Verify Email
          </a>
        </div>
        <p>Or copy and paste this link in your browser:</p>
        <p style="color: #666; word-break: break-all;">${verificationUrl}</p>
        <p>This link will expire in 24 hours.</p>
        <p>If you didn't create an account, please ignore this email.</p>
        <hr style="margin: 30px 0; border: none; border-top: 1px solid #ddd;">
        <p style="color: #999; font-size: 12px;">University Hostel Finder - Connecting Students with Safe Accommodation</p>
      </div>
    `
  };
  
  try {
    const info = await getTransporter().sendMail(mailOptions);
    console.log('✅ Booking notification sent:', info.messageId);
    console.log('   To:', email);
    return true;
  } catch (error) {
    console.error('❌ Email sending error:', error);
    console.error('   Failed to send to:', email);
    return false;
  }
};

// Send listing approval email
export const sendListingApprovalEmail = async (email, name, hostelName, status, reason = '') => {
  const subject = status === 'approved' 
    ? 'Your Hostel Listing is Live!' 
    : 'Update on Your Hostel Listing';
  
  const message = status === 'approved'
    ? `<p>Great news! Your hostel listing "<strong>${hostelName}</strong>" has been approved and is now live on our platform.</p>
       <p>Students can now discover and contact you about your property.</p>`
    : `<p>Your hostel listing "<strong>${hostelName}</strong>" requires some updates before it can be approved.</p>
       <p><strong>Reason:</strong> ${reason}</p>
       <p>Please log in to your dashboard and update your listing accordingly.</p>`;
  
  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: email,
    subject: subject,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>${subject}</h2>
        <p>Hi ${name},</p>
        ${message}
        <div style="text-align: center; margin: 30px 0;">
          <a href="${process.env.CLIENT_URL}/owner/dashboard" 
             style="background-color: #4F46E5; color: white; padding: 12px 30px; 
                    text-decoration: none; border-radius: 5px; display: inline-block;">
            View Dashboard
          </a>
        </div>
        <p>Thank you for using University Hostel Finder!</p>
      </div>
    `
  };
  
  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Listing approval email sent:', info.messageId);
    return true;
  } catch (error) {
    console.error('❌ Listing approval email error:', error);
    return false;
  }
};

// Send booking notification
export const sendBookingNotification = async (email, name, booking, isStatusUpdate = false, receiptPDF = null) => {
  const subject = isStatusUpdate 
    ? `Booking ${booking.status.charAt(0).toUpperCase() + booking.status.slice(1)} - ${booking.hostel.name}`
    : `New Booking Request - ${booking.hostel.name}`;
  
  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: email,
    subject,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>${isStatusUpdate ? 'Booking Status Update' : 'New Booking Request'}</h2>
        <p>Hi ${name},</p>
        ${isStatusUpdate 
          ? `<p>Your booking request has been <strong>${booking.status}</strong>.</p>`
          : `<p>You have received a new booking request.</p>`
        }
        
        <div style="background-color: #f5f5f5; padding: 20px; border-radius: 5px; margin: 20px 0;">
          <h3 style="margin-top: 0;">Booking Details</h3>
          <p><strong>Hostel:</strong> ${booking.hostel.name}</p>
          <p><strong>Room Type:</strong> ${booking.roomType.charAt(0).toUpperCase() + booking.roomType.slice(1)}</p>
          <p><strong>Move-in Date:</strong> ${new Date(booking.moveInDate).toLocaleDateString()}</p>
          <p><strong>Duration:</strong> ${booking.duration} month(s)</p>
          <p><strong>Total Amount:</strong> ₹${booking.totalAmount.toLocaleString()}</p>
          <p><strong>Status:</strong> ${booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}</p>
          ${booking.message ? `<p><strong>Message:</strong> ${booking.message}</p>` : ''}
          ${booking.ownerResponse?.message ? `<p><strong>Owner Response:</strong> ${booking.ownerResponse.message}</p>` : ''}
        </div>
        
        <div style="text-align: center; margin: 30px 0;">
          <a href="${process.env.CLIENT_URL}/${isStatusUpdate ? 'student/dashboard' : 'owner/dashboard'}" 
             style="background-color: #4F46E5; color: white; padding: 12px 30px; 
                    text-decoration: none; border-radius: 5px; display: inline-block;">
            View Dashboard
          </a>
        </div>
        
        <hr style="margin: 30px 0; border: none; border-top: 1px solid #ddd;">
        <p style="color: #999; font-size: 12px;">University Hostel Finder - Connecting Students with Safe Accommodation</p>
      </div>
    `
  };
  
  // Attach receipt PDF if provided
  if (receiptPDF) {
    mailOptions.attachments = [{
      filename: `booking-receipt-${booking._id.toString().slice(-12).toUpperCase()}.pdf`,
      content: receiptPDF,
      contentType: 'application/pdf'
    }];
    console.log('📎 Receipt PDF attached to email');
  }
  
  try {
    const info = await transporter.sendMail(mailOptions);
    console.log('✅ Booking notification email sent:', info.messageId);
    console.log('   To:', email);
    if (receiptPDF) {
      console.log('   With receipt attachment');
    }
    return true;
  } catch (error) {
    console.error('❌ Booking notification email error:', error);
    console.error('   Failed to send to:', email);
    console.error('   Error details:', error.message);
    return false;
  }
};

export default transporter;
