import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  verifyEmail: (token) => api.post('/auth/verify-email', { token }),
  resendVerification: (email) => api.post('/auth/resend-verification', { email }),
  getCurrentUser: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
};

// Hostel APIs
export const hostelAPI = {
  getAll: (params) => api.get('/hostels', { params }),
  getById: (id) => api.get(`/hostels/${id}`),
  create: (formData) => api.post('/hostels', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  update: (id, formData) => api.put(`/hostels/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  delete: (id) => api.delete(`/hostels/${id}`),
  getOwnerHostels: () => api.get('/hostels/owner/my-hostels'),
  revealContact: (id) => api.post(`/hostels/${id}/reveal-contact`),
  deletePhoto: (hostelId, photoId) => api.delete(`/hostels/${hostelId}/photos/${photoId}`),
  getContactedHostels: () => api.get('/hostels/student/contacted'),
};

// Review APIs
export const reviewAPI = {
  getHostelReviews: (hostelId, params) => api.get(`/reviews/hostel/${hostelId}`, { params }),
  createReview: (hostelId, data) => api.post(`/reviews/hostel/${hostelId}`, data),
  create: (hostelId, data) => api.post(`/reviews/hostel/${hostelId}`, data),
  update: (reviewId, data) => api.put(`/reviews/${reviewId}`, data),
  delete: (reviewId) => api.delete(`/reviews/${reviewId}`),
  flag: (reviewId, reason) => api.post(`/reviews/${reviewId}/flag`, { reason }),
  getMyReviews: () => api.get('/reviews/my-reviews'),
};

// Favorite APIs
export const favoriteAPI = {
  getFavorites: () => api.get('/favorites'),
  getFavoriteIds: () => api.get('/favorites/ids'),
  checkFavorite: (hostelId) => api.get(`/favorites/${hostelId}/check`),
  toggleFavorite: (hostelId) => api.post(`/favorites/${hostelId}/toggle`),
};

// Booking APIs
export const bookingAPI = {
  create: (data) => api.post('/bookings', data),
  getStudentBookings: (status) => api.get('/bookings/student/my-bookings', { params: { status } }),
  getOwnerBookings: (status) => api.get('/bookings/owner/bookings', { params: { status } }),
  getById: (id) => api.get(`/bookings/${id}`),
  updateStatus: (id, data) => api.put(`/bookings/${id}/status`, data),
  cancel: (id, data) => api.post(`/bookings/${id}/cancel`, data),
  getStats: () => api.get('/bookings/owner/stats'),
};

// Payment APIs
export const paymentAPI = {
  createOrder: (bookingId) => api.post('/payments/create-order', { bookingId }),
  verifyPayment: (data) => api.post('/payments/verify', data),
  getPaymentDetails: (bookingId) => api.get(`/payments/${bookingId}`),
  downloadReceipt: (bookingId) => api.get(`/payments/${bookingId}/receipt`, { responseType: 'blob' }),
};

// Owner APIs
export const ownerAPI = {
  getEarnings: () => api.get('/owner/earnings'),
};

// Notification APIs
export const notificationAPI = {
  getAll: (params) => api.get('/notifications', { params }),
  getUnreadCount: () => api.get('/notifications/unread-count'),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  markAllAsRead: () => api.put('/notifications/mark-all-read'),
  delete: (id) => api.delete(`/notifications/${id}`),
  deleteAllRead: () => api.delete('/notifications/read/all'),
};

// Admin APIs
export const adminAPI = {
  getDashboardStats: () => api.get('/admin/dashboard/stats'),
  getPendingHostels: () => api.get('/admin/hostels/pending'),
  approveHostel: (hostelId) => api.put(`/admin/hostels/${hostelId}/approve`),
  rejectHostel: (hostelId, reason) => api.put(`/admin/hostels/${hostelId}/reject`, { reason }),
  getAllUsers: (params) => api.get('/admin/users', { params }),
  toggleUserStatus: (userId) => api.put(`/admin/users/${userId}/toggle-status`),
  getFlaggedReviews: () => api.get('/admin/reviews/flagged'),
  resolveFlaggedReview: (reviewId, action) => api.put(`/admin/reviews/${reviewId}/resolve`, { action }),
  getAllBookings: (params) => api.get('/admin/bookings', { params }),
  getBookingDetails: (id) => api.get(`/admin/bookings/${id}`),
  getCommissionTracking: () => api.get('/admin/commission'),
  recordMoveIn: (contactRevealId, commissionAmount) => api.put(`/admin/commission/${contactRevealId}/record-move-in`, { commissionAmount }),
};

// Forum API
export const forumAPI = {
  getPosts: (params) => api.get('/forum/posts', { params }),
  getPostById: (id) => api.get(`/forum/posts/${id}`),
  createPost: (data) => api.post('/forum/posts', data),
  addReply: (postId, content) => api.post(`/forum/posts/${postId}/replies`, { content }),
  votePost: (postId, voteType) => api.post(`/forum/posts/${postId}/vote`, { voteType }),
  voteReply: (postId, replyId, voteType) => api.post(`/forum/posts/${postId}/replies/${replyId}/vote`, { voteType }),
  deletePost: (postId) => api.delete(`/forum/posts/${postId}`),
  deleteReply: (postId, replyId) => api.delete(`/forum/posts/${postId}/replies/${replyId}`),
  getStats: (params) => api.get('/forum/stats', { params }),
};

export default api;
