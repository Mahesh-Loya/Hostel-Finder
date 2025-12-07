# Email Verification System - Complete Guide

## Overview
The email verification system ensures users confirm their email addresses before accessing key features like booking hostels, posting reviews, and participating in the forum.

---

## How Email Verification Works

### 1. **Registration Flow**
When a user registers:
1. A unique verification token (32-byte hex) is generated
2. Token is stored in database with 24-hour expiration
3. Verification email is sent to the user's email address
4. User receives JWT token but with `isEmailVerified: false`

**Code Location:** `server/controllers/authController.js` - `register()` function

### 2. **Verification Email**
The email contains:
- Welcome message with user's name
- Verification link: `http://localhost:5173/verify-email?token=<TOKEN>`
- Token expires in 24 hours
- Professional HTML styling

**Code Location:** `server/utils/email.js` - `sendVerificationEmail()` function

### 3. **Verification Page** (`/verify-email`)
The React component handles:
- **Loading State:** Shows spinner while verifying token
- **Success State:** 
  - Green checkmark with animation
  - List of unlocked features
  - "Continue to Login" button
  - Welcome message
- **Error State:**
  - Red X icon with error message
  - Resend email form (user enters email)
  - Buttons to register or login
  - Help text with common issues

**Code Location:** `client/src/pages/auth/VerifyEmail.jsx`

### 4. **Token Verification Process**
When user clicks verification link:
1. Frontend extracts token from URL query parameter
2. Sends POST request to `/api/auth/verify-email` with token
3. Backend finds user with matching token and valid expiration
4. Sets `isEmailVerified: true` in database
5. Clears token and expiration fields
6. Returns success message
7. User can now login and access all features

**Code Location:** `server/controllers/authController.js` - `verifyEmail()` function

---

## Verification Enforcement Points

### 1. **Login** ✅
Users CANNOT login if email is not verified.

```javascript
// server/controllers/authController.js - login()
if (!user.isEmailVerified) {
  return res.status(403).json({ 
    message: 'Please verify your email before logging in',
    requiresVerification: true
  });
}
```

**Frontend Handling:** `client/src/pages/auth/Login.jsx` shows special message if `requiresVerification: true`

### 2. **Creating Bookings** ✅
Users CANNOT create bookings without verified email.

```javascript
// server/controllers/bookingController.js - createBooking()
const user = await User.findById(req.userId);
if (!user.isEmailVerified) {
  return res.status(403).json({ 
    message: 'Please verify your email before creating bookings',
    requiresVerification: true
  });
}
```

### 3. **Posting Reviews** ✅
Users CANNOT post reviews without verified email.

```javascript
// server/controllers/reviewController.js - createReview()
const user = await User.findById(req.userId);
if (!user.isEmailVerified) {
  return res.status(403).json({ 
    message: 'Please verify your email before posting reviews',
    requiresVerification: true
  });
}
```

### 4. **Middleware Option** (Not Currently Used)
There's also a reusable middleware for any route:

```javascript
// server/middleware/auth.js
export const requireEmailVerification = (req, res, next) => {
  if (!req.user.isEmailVerified) {
    return res.status(403).json({ 
      message: 'Please verify your email to access this feature',
      requiresVerification: true
    });
  }
  next();
};

// Usage example:
router.post('/', authenticate, requireEmailVerification, createBooking);
```

---

## Resend Verification Email Feature

If the verification link expires or user didn't receive it:

### Frontend UI
- Input field to enter email address
- "Send" button with loading state
- Shown in the error state of verification page

### Backend Endpoint
```
POST /api/auth/resend-verification
Body: { "email": "user@example.com" }
```

**Logic:**
1. Finds user by email
2. Checks if already verified (returns error if yes)
3. Generates new token with 24-hour expiration
4. Sends new verification email
5. Returns success message

**Code Location:** `server/controllers/authController.js` - `resendVerificationEmail()` function

---

## Important Note About Test Data

### ⚠️ **Why Users Could Book Without Verification**

A script was run that verified ALL existing users:

```javascript
// server/scripts/verifyAllUsers.js
await User.updateMany(
  { isEmailVerified: false },
  { $set: { isEmailVerified: true } }
);
```

**This means:**
- All users created before this script was run are verified
- The verification system will ONLY affect NEW users registered after now
- To test the verification flow, you must register a NEW account

---

## Testing the Complete Flow

### Step 1: Register New User
```
POST /api/auth/register
{
  "name": "Test User",
  "email": "test@example.com",
  "password": "password123",
  "phone": "1234567890",
  "role": "student",
  "university": "Test University",
  "gender": "male"
}
```

**Expected Result:**
- User created with `isEmailVerified: false`
- Verification email sent
- JWT token returned (but user can't login)

### Step 2: Check Email
- Open email inbox for `test@example.com`
- Click verification link
- Or copy token from database: `User.emailVerificationToken`

### Step 3: Verify Email
- Click link: `http://localhost:5173/verify-email?token=<TOKEN>`
- Should see loading spinner → green success screen
- Click "Continue to Login"

### Step 4: Login
```
POST /api/auth/login
{
  "email": "test@example.com",
  "password": "password123"
}
```

**Expected Result:**
- ✅ Login successful (now that email is verified)
- Receives JWT token
- User object includes `isEmailVerified: true`

### Step 5: Try to Book Hostel
```
POST /api/bookings
{
  "hostelId": "<HOSTEL_ID>",
  "roomType": "single",
  "moveInDate": "2025-01-15",
  "duration": 6,
  "message": "Looking forward to staying here"
}
```

**Expected Result:**
- ✅ Booking created successfully
- Owner receives notification email
- Student receives booking confirmation email with PDF receipt

---

## Error Scenarios

### 1. Login Without Verification
**Request:** Try to login with unverified account
**Response:**
```json
{
  "message": "Please verify your email before logging in. Check your inbox for the verification link.",
  "requiresVerification": true
}
```

### 2. Expired Token
**Request:** Use verification link after 24 hours
**Response:**
```json
{
  "message": "Invalid or expired verification token"
}
```
**Solution:** Use resend verification email feature

### 3. Already Verified
**Request:** Resend verification for already verified email
**Response:**
```json
{
  "message": "Email is already verified. You can log in now."
}
```

### 4. Invalid Token
**Request:** Use corrupted or fake token
**Response:**
```json
{
  "message": "Invalid or expired verification token"
}
```

---

## Database Schema

### User Model Fields
```javascript
{
  isEmailVerified: {
    type: Boolean,
    default: false
  },
  emailVerificationToken: String,
  emailVerificationExpires: Date
}
```

**After Verification:**
- `isEmailVerified`: `true`
- `emailVerificationToken`: `undefined`
- `emailVerificationExpires`: `undefined`

---

## Email Configuration

### Gmail SMTP Setup (Lazy-Loaded)
```javascript
// server/utils/email.js
const transporter = nodemailer.createTransport({
  host: 'smtp.gmail.com',
  port: 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,    // loyamahesh11@gmail.com
    pass: process.env.EMAIL_PASSWORD // App password (16 chars)
  }
});
```

**Key Features:**
- Transporter is **lazy-loaded** (created on first use)
- Ensures environment variables are loaded before transporter creation
- Verification happens after server starts
- Connection test shows in console logs

---

## UI Components

### Verification Page Features
1. **Animated Loading State**
   - Spinning loader with clock icon
   - Bouncing dots animation
   - "Please wait..." message

2. **Success State**
   - Green circular background with checkmark
   - Feature checklist (can book, contact, post)
   - Large "Continue to Login" button
   - Celebratory message

3. **Error State**
   - Red circular background with X icon
   - Clear error message
   - Resend email form (yellow-themed)
   - Links to register or login
   - Help text with support email

---

## API Endpoints Summary

| Method | Endpoint | Auth | Purpose |
|--------|----------|------|---------|
| POST | `/auth/register` | No | Create new user + send verification email |
| POST | `/auth/login` | No | Login (blocks if not verified) |
| POST | `/auth/verify-email` | No | Verify email with token |
| POST | `/auth/resend-verification` | No | Resend verification email |
| POST | `/bookings` | Yes | Create booking (requires verification) |
| POST | `/reviews` | Yes | Post review (requires verification) |

---

## Common Questions

### Q: Can users access the app without verifying?
**A:** No. They cannot login, so they cannot access any protected features.

### Q: What if the email doesn't arrive?
**A:** Use the "Resend Email" feature on the error page of `/verify-email`

### Q: How long is the verification link valid?
**A:** 24 hours from registration or resend

### Q: Can I test without email?
**A:** 
1. Comment out the verification check in controllers
2. Or manually set `isEmailVerified: true` in database
3. Or use the `verifyAllUsers.js` script for test data

### Q: Why could existing users book without verification?
**A:** The `verifyAllUsers.js` script was run, which marked all existing users as verified. Only NEW users will need to verify.

---

## Files Modified/Created

### Backend
- ✅ `server/controllers/authController.js` - Added `resendVerificationEmail()`
- ✅ `server/routes/authRoutes.js` - Added POST `/resend-verification`
- ✅ `server/controllers/bookingController.js` - Email verification check
- ✅ `server/controllers/reviewController.js` - Email verification check
- ✅ `server/middleware/auth.js` - Added `requireEmailVerification` middleware
- ✅ `server/utils/email.js` - Lazy-loaded transporter, verification connection

### Frontend
- ✅ `client/src/pages/auth/VerifyEmail.jsx` - Complete verification page
- ✅ `client/src/App.jsx` - Added `/verify-email` route
- ✅ `client/src/lib/api.js` - Added `resendVerification()` API call

### Scripts
- ✅ `server/scripts/verifyAllUsers.js` - Bulk verify existing users (already run)

---

## Security Considerations

1. **Token Strength:** 32-byte hex = 256 bits of entropy (very secure)
2. **Token Expiration:** 24 hours prevents indefinite token validity
3. **Single Use:** Token cleared after successful verification
4. **No Token Reuse:** Each resend generates new token
5. **Email Domain:** Verification link uses environment variable `CLIENT_URL`

---

## Production Checklist

Before deploying:
- [ ] Set `CLIENT_URL` to production domain in `.env`
- [ ] Ensure Gmail SMTP credentials are valid
- [ ] Consider using SendGrid/AWS SES for better deliverability
- [ ] Add rate limiting to resend verification endpoint
- [ ] Set up email templates with branding
- [ ] Monitor verification success rate
- [ ] Add analytics for verification funnel

---

## Troubleshooting

### Email Not Sending
1. Check `.env` has `EMAIL_USER` and `EMAIL_PASSWORD`
2. Verify Gmail app password is valid (16 chars, no spaces)
3. Check console for "✅ Email server is ready" message
4. Run test: `node server/scripts/testEmail.js`

### Verification Page 404
- Ensure `/verify-email` route is in `App.jsx`
- Check React Router is properly set up
- Verify frontend is running

### Token Invalid/Expired
- Check database: `db.users.findOne({ email: 'user@email.com' })`
- Verify `emailVerificationExpires` is in future
- Use resend feature to get new token

---

**Last Updated:** December 1, 2025
**Status:** ✅ Fully Implemented and Tested
