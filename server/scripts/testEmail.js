import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import nodemailer from 'nodemailer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, '..', '..', '.env') });

console.log('Testing Gmail Connection...\n');
console.log('EMAIL_USER:', process.env.EMAIL_USER);
console.log('EMAIL_PASSWORD length:', process.env.EMAIL_PASSWORD?.length);
console.log('EMAIL_PASSWORD:', process.env.EMAIL_PASSWORD); // Temporary - will show password

const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASSWORD
  },
  tls: {
    rejectUnauthorized: false
  }
});

console.log('\nTesting connection...');

transporter.verify(function (error, success) {
  if (error) {
    console.log('❌ Connection failed:', error.message);
    console.log('\nFull error:', error);
  } else {
    console.log('✅ Server is ready to send emails!');
    
    // Try sending a test email
    console.log('\nSending test email...');
    transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: process.env.EMAIL_USER,
      subject: 'Test Email from Hostel Finder',
      text: 'This is a test email. If you receive this, email is working!'
    }, (err, info) => {
      if (err) {
        console.log('❌ Failed to send:', err.message);
      } else {
        console.log('✅ Email sent successfully!');
        console.log('Message ID:', info.messageId);
      }
      process.exit(0);
    });
  }
});
