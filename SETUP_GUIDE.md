# Quick Setup Guide

## Prerequisites
- Node.js v18+ installed
- MongoDB installed and running (or MongoDB Atlas account)
- Cloudinary account (free tier works)

## Step-by-Step Setup

### 1. Install Dependencies
```bash
npm run install-all
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` and fill in your values:

```bash
# Minimum required configuration:

PORT=5000
MONGODB_URI=mongodb://localhost:27017/hostel-finder
JWT_SECRET=your_random_secret_key_here

# Cloudinary (required for image uploads)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Email (optional for development)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_password

CLIENT_URL=http://localhost:5173
ADMIN_EMAIL=admin@hostelfinder.com
ADMIN_PASSWORD=admin123
```

### 3. Get Cloudinary Credentials

1. Sign up at https://cloudinary.com (free)
2. Go to Dashboard
3. Copy Cloud Name, API Key, and API Secret
4. Paste into `.env` file

### 4. Start MongoDB

**Windows:**
```bash
mongod
```

**macOS/Linux:**
```bash
sudo systemctl start mongod
```

**Or use MongoDB Atlas** (cloud database):
- Sign up at https://www.mongodb.com/cloud/atlas
- Create a free cluster
- Get connection string
- Update `MONGODB_URI` in `.env`

### 5. Run the Application

```bash
npm run dev
```

This starts both backend (port 5000) and frontend (port 5173).

### 6. Access the Application

- **Frontend**: http://localhost:5173
- **Backend**: http://localhost:5000/api/health

### 7. Login as Admin

Default admin credentials:
- Email: `admin@hostelfinder.com`
- Password: `admin123`

**Change these immediately after first login!**

## Testing the Application

### Create Test Accounts

1. **Register as Student**:
   - Go to http://localhost:5173/register
   - Select "I'm a Student"
   - Fill in details

2. **Register as Owner**:
   - Go to http://localhost:5173/register
   - Select "I'm a Hostel Owner"
   - Fill in details

3. **Create a Hostel** (as Owner):
   - Login as owner
   - Go to Dashboard
   - Click "Add New Hostel"
   - Fill in details and upload photos

4. **Approve Hostel** (as Admin):
   - Login as admin
   - Go to Admin Dashboard
   - Approve the pending hostel

5. **Browse and Contact** (as Student):
   - Login as student
   - Browse hostels
   - Click on a hostel
   - Reveal contact details

## Common Issues

### MongoDB Connection Error
```
Error: connect ECONNREFUSED 127.0.0.1:27017
```
**Solution**: Start MongoDB service

### Cloudinary Upload Error
```
Error: Invalid API credentials
```
**Solution**: Check Cloudinary credentials in `.env`

### Port Already in Use
```
Error: listen EADDRINUSE: address already in use :::5000
```
**Solution**: Change PORT in `.env` or kill the process using that port

### Email Not Sending
- Email is optional for development
- The app will work without email configuration
- Users won't receive verification emails but can still use the app

## Development Tips

### Hot Reload
Both frontend and backend support hot reload. Changes are reflected automatically.

### Database Reset
To reset the database:
```bash
# Connect to MongoDB
mongosh

# Drop database
use hostel-finder
db.dropDatabase()
```

### View API Logs
Backend logs appear in the terminal where you ran `npm run dev`

### Frontend Dev Tools
- React DevTools extension
- Redux DevTools (for Zustand)

## Production Deployment

### Backend (Railway/Render/Heroku)
1. Push code to GitHub
2. Connect repository to hosting platform
3. Set environment variables
4. Deploy

### Frontend (Vercel/Netlify)
1. Build: `cd client && npm run build`
2. Deploy `client/dist` folder
3. Set `VITE_API_URL` environment variable

## Need Help?

Check the main README.md for detailed documentation or open an issue on GitHub.

---

**Happy Coding! 🚀**
