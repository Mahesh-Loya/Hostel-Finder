# University Hostel Finder

A full-stack web application that connects university students with hostel owners. Students can browse verified hostel listings, view detailed information, and directly contact owners. Hostel owners can list their properties and manage bookings through an intuitive dashboard.

## 🌟 Features

### For Students
- **Browse & Search**: Find hostels near your university with advanced filters
- **Detailed Listings**: View photos, amenities, pricing, and reviews
- **Direct Contact**: Connect with hostel owners via phone, email, or WhatsApp
- **Reviews & Ratings**: Read and write reviews to help other students
- **Smart Filters**: Filter by price, distance, gender, room type, and amenities

### For Hostel Owners
- **Easy Listing Management**: Create and manage hostel listings with photos
- **Dashboard Analytics**: Track views, contact reveals, and bookings
- **Real-time Updates**: Edit availability and pricing anytime
- **Direct Communication**: Receive inquiries from interested students

### For Admins
- **Approval Workflow**: Review and approve hostel listings
- **User Management**: Monitor and manage users
- **Commission Tracking**: Track move-ins and commissions (honor system)
- **Review Moderation**: Handle flagged reviews

## 🛠️ Tech Stack

### Backend
- **Node.js** + **Express.js** - Server framework
- **MongoDB** + **Mongoose** - Database
- **JWT** - Authentication
- **Cloudinary** - Image storage
- **Nodemailer** - Email notifications
- **Bcrypt** - Password hashing

### Frontend
- **React 18** - UI framework
- **Vite** - Build tool
- **React Router** - Navigation
- **Zustand** - State management
- **Axios** - HTTP client
- **TailwindCSS** - Styling
- **Lucide React** - Icons
- **React Hot Toast** - Notifications

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v18 or higher)
- **MongoDB** (v6 or higher) - Running locally or MongoDB Atlas account
- **npm** or **yarn**

## 🚀 Installation & Setup

### 1. Clone the Repository
```bash
git clone <repository-url>
cd Hostel_1
```

### 2. Install Dependencies

Install both backend and frontend dependencies:
```bash
npm run install-all
```

Or install separately:
```bash
# Backend dependencies
npm install

# Frontend dependencies
cd client
npm install
cd ..
```

### 3. Environment Configuration

Create a `.env` file in the root directory:
```bash
cp .env.example .env
```

Update the `.env` file with your configuration:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/hostel-finder
# Or use MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/hostel-finder

# JWT Secret (use a strong random string)
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production

# Cloudinary Configuration (Sign up at cloudinary.com)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret

# Email Configuration (Gmail example)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_app_password
EMAIL_FROM=noreply@hostelfinder.com

# Frontend URL
CLIENT_URL=http://localhost:5173

# Admin Configuration
ADMIN_EMAIL=admin@hostelfinder.com
ADMIN_PASSWORD=admin123
```

### 4. Set Up Cloudinary

1. Sign up for a free account at [cloudinary.com](https://cloudinary.com)
2. Get your Cloud Name, API Key, and API Secret from the dashboard
3. Add them to your `.env` file

### 5. Set Up Email (Optional but Recommended)

For Gmail:
1. Enable 2-Factor Authentication on your Google account
2. Generate an App Password: [Google App Passwords](https://myaccount.google.com/apppasswords)
3. Use the app password in `EMAIL_PASSWORD`

### 6. Start MongoDB

If using local MongoDB:
```bash
# Windows
mongod

# macOS/Linux
sudo systemctl start mongod
```

### 7. Run the Application

Development mode (runs both backend and frontend):
```bash
npm run dev
```

Or run separately:
```bash
# Backend only (port 5000)
npm run server

# Frontend only (port 5173)
npm run client
```

### 8. Access the Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000/api
- **API Health Check**: http://localhost:5000/api/health

### 9. Default Admin Credentials

The application automatically creates a default admin user:
- **Email**: admin@hostelfinder.com (or from .env)
- **Password**: admin123 (or from .env)

**⚠️ Important**: Change these credentials after first login!

## 📁 Project Structure

```
Hostel_1/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/    # Reusable UI components
│   │   ├── pages/         # Page components
│   │   ├── lib/           # Utilities and API client
│   │   ├── store/         # State management
│   │   ├── App.jsx        # Main app component
│   │   └── main.jsx       # Entry point
│   ├── package.json
│   └── vite.config.js
├── server/                # Express backend
│   ├── config/           # Database configuration
│   ├── controllers/      # Route controllers
│   ├── middleware/       # Custom middleware
│   ├── models/           # Mongoose models
│   ├── routes/           # API routes
│   ├── utils/            # Helper functions
│   └── index.js          # Server entry point
├── .env.example          # Environment variables template
├── package.json          # Backend dependencies
└── README.md
```

## 🔑 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/verify-email` - Verify email
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile

### Hostels
- `GET /api/hostels` - Get all hostels (with filters)
- `GET /api/hostels/:id` - Get hostel details
- `POST /api/hostels` - Create hostel (owner only)
- `PUT /api/hostels/:id` - Update hostel (owner only)
- `DELETE /api/hostels/:id` - Delete hostel (owner/admin)
- `POST /api/hostels/:id/reveal-contact` - Reveal contact (student only)

### Reviews
- `GET /api/reviews/hostel/:hostelId` - Get hostel reviews
- `POST /api/reviews/hostel/:hostelId` - Create review (student only)
- `PUT /api/reviews/:reviewId` - Update review
- `DELETE /api/reviews/:reviewId` - Delete review
- `POST /api/reviews/:reviewId/flag` - Flag review

### Admin
- `GET /api/admin/dashboard/stats` - Dashboard statistics
- `GET /api/admin/hostels/pending` - Pending hostels
- `PUT /api/admin/hostels/:id/approve` - Approve hostel
- `PUT /api/admin/hostels/:id/reject` - Reject hostel
- `GET /api/admin/users` - Get all users
- `PUT /api/admin/users/:id/toggle-status` - Activate/deactivate user

## 🎨 User Roles

### Student
- Browse and search hostels
- View hostel details
- Reveal contact information
- Write reviews and ratings

### Owner
- Create and manage hostel listings
- Upload photos
- Update pricing and availability
- View analytics (views, contacts)

### Admin
- Approve/reject hostel listings
- Manage users
- Moderate reviews
- Track commissions

## 🔒 Security Features

- JWT-based authentication
- Password hashing with bcrypt
- Email verification
- Rate limiting on API endpoints
- Input validation and sanitization
- CORS protection
- Helmet.js security headers
- Protected routes

## 📱 Responsive Design

The application is fully responsive and works on:
- Desktop computers
- Tablets
- Mobile phones

## 🚢 Deployment

### Backend Deployment (Heroku/Railway/Render)

1. Set environment variables on your hosting platform
2. Ensure MongoDB is accessible (use MongoDB Atlas for production)
3. Deploy the backend

### Frontend Deployment (Vercel/Netlify)

1. Build the frontend:
```bash
cd client
npm run build
```

2. Deploy the `client/dist` folder
3. Set the API URL environment variable

## 🐛 Troubleshooting

### MongoDB Connection Issues
- Ensure MongoDB is running
- Check connection string in `.env`
- For Atlas, whitelist your IP address

### Cloudinary Upload Errors
- Verify API credentials
- Check file size limits (5MB default)
- Ensure proper file types (jpg, png, webp)

### Email Not Sending
- Verify SMTP credentials
- For Gmail, use App Password
- Check firewall settings

### Port Already in Use
```bash
# Change PORT in .env file
PORT=5001
```

## 📝 Future Enhancements

- [ ] Virtual tours (360° photos)
- [ ] Hostel comparison tool
- [ ] In-app messaging
- [ ] Payment gateway integration
- [ ] Mobile app (React Native)
- [ ] Advanced analytics for owners
- [ ] Roommate finder
- [ ] Push notifications

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 👥 Support

For support, email support@hostelfinder.com or open an issue in the repository.

## 🙏 Acknowledgments

- React and Node.js communities
- TailwindCSS for the amazing styling framework
- Cloudinary for image hosting
- MongoDB for the database solution

---

**Built with ❤️ for students seeking safe and affordable accommodation**
