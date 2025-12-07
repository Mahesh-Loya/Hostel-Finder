import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { Layout } from './components/layout/Layout';
import { ProtectedRoute } from './components/ProtectedRoute';

// Pages
import { Home } from './pages/Home';
import { Contact } from './pages/Contact';
import { Login } from './pages/auth/Login';
import { Register } from './pages/auth/Register';
import { VerifyEmail } from './pages/auth/VerifyEmail';
import { HostelDetail } from './pages/HostelDetail';
import { Favorites } from './pages/student/Favorites';
import { StudentDashboard } from './pages/student/StudentDashboard';
import { MyBookings } from './pages/student/MyBookings';
import { OwnerDashboard } from './pages/owner/OwnerDashboard';
import { CreateHostel } from './pages/owner/CreateHostel';
import { ManageBookings } from './pages/owner/ManageBookings';
import { AdminDashboard } from './pages/admin/AdminDashboard';
import { Forum } from './pages/Forum';
import { ForumNewPost } from './pages/ForumNewPost';
import { ForumPostDetail } from './pages/ForumPostDetail';

function App() {
  return (
    <Router>
      <Toaster position="top-right" />
      <Layout>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<Home />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/verify-email" element={<VerifyEmail />} />
          <Route path="/hostels/:id" element={<HostelDetail />} />
          <Route path="/forum" element={<Forum />} />
          <Route path="/forum/:id" element={<ForumPostDetail />} />
          <Route
            path="/forum/new"
            element={
              <ProtectedRoute allowedRoles={['student', 'owner', 'admin']}>
                <ForumNewPost />
              </ProtectedRoute>
            }
          />

          {/* Student Routes */}
          <Route
            path="/student/dashboard"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <StudentDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/favorites"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <Favorites />
              </ProtectedRoute>
            }
          />
          <Route
            path="/student/bookings"
            element={
              <ProtectedRoute allowedRoles={['student']}>
                <MyBookings />
              </ProtectedRoute>
            }
          />

          {/* Owner Routes */}
          <Route
            path="/owner/dashboard"
            element={
              <ProtectedRoute allowedRoles={['owner']}>
                <OwnerDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/owner/create-hostel"
            element={
              <ProtectedRoute allowedRoles={['owner']}>
                <CreateHostel />
              </ProtectedRoute>
            }
          />
          <Route
            path="/owner/edit-hostel/:id"
            element={
              <ProtectedRoute allowedRoles={['owner']}>
                <CreateHostel />
              </ProtectedRoute>
            }
          />
          <Route
            path="/owner/bookings"
            element={
              <ProtectedRoute allowedRoles={['owner']}>
                <ManageBookings />
              </ProtectedRoute>
            }
          />

          {/* Admin Routes */}
          <Route
            path="/admin/dashboard"
            element={
              <ProtectedRoute allowedRoles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          {/* 404 */}
          <Route path="*" element={
            <div className="container py-16 text-center">
              <h1 className="text-4xl font-bold mb-4">404 - Page Not Found</h1>
              <p className="text-muted-foreground">The page you're looking for doesn't exist.</p>
            </div>
          } />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;
