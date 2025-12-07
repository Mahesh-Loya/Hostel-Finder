# API Documentation

Base URL: `http://localhost:5000/api`

## Authentication

All protected endpoints require a JWT token in the Authorization header:
```
Authorization: Bearer <token>
```

## Response Format

### Success Response
```json
{
  "message": "Success message",
  "data": { ... }
}
```

### Error Response
```json
{
  "message": "Error message",
  "errors": [
    {
      "field": "fieldName",
      "message": "Validation error"
    }
  ]
}
```

---

## Authentication Endpoints

### Register User
**POST** `/auth/register`

**Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "9876543210",
  "role": "student",
  "university": "ABC University",
  "gender": "male"
}
```

**Response:**
```json
{
  "message": "Registration successful",
  "token": "jwt_token_here",
  "user": { ... }
}
```

### Login
**POST** `/auth/login`

**Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "message": "Login successful",
  "token": "jwt_token_here",
  "user": { ... }
}
```

### Verify Email
**POST** `/auth/verify-email`

**Body:**
```json
{
  "token": "verification_token"
}
```

### Get Current User
**GET** `/auth/me`

**Headers:** `Authorization: Bearer <token>`

### Update Profile
**PUT** `/auth/profile`

**Headers:** `Authorization: Bearer <token>`

**Body:**
```json
{
  "name": "Updated Name",
  "phone": "9876543210"
}
```

---

## Hostel Endpoints

### Get All Hostels
**GET** `/hostels`

**Query Parameters:**
- `search` - Search by name, location, university
- `university` - Filter by university
- `minPrice` - Minimum price
- `maxPrice` - Maximum price
- `maxDistance` - Maximum distance from university (km)
- `gender` - boys/girls/coed
- `roomType` - single/double/shared
- `amenities` - Array of amenities
- `sortBy` - createdAt/price/distance/rating
- `order` - asc/desc
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 12)

**Example:**
```
GET /hostels?university=ABC&minPrice=5000&maxPrice=10000&gender=boys&sortBy=price&order=asc&page=1
```

**Response:**
```json
{
  "hostels": [ ... ],
  "pagination": {
    "total": 50,
    "page": 1,
    "pages": 5,
    "limit": 12
  }
}
```

### Get Hostel by ID
**GET** `/hostels/:id`

**Response:**
```json
{
  "hostel": {
    "_id": "...",
    "name": "ABC Hostel",
    "description": "...",
    "address": { ... },
    "photos": [ ... ],
    "pricing": { ... },
    "amenities": [ ... ],
    "owner": { ... }
  }
}
```

### Create Hostel (Owner Only)
**POST** `/hostels`

**Headers:** 
- `Authorization: Bearer <token>`
- `Content-Type: multipart/form-data`

**Body (FormData):**
- `data` - JSON string with hostel data
- `photos` - Multiple image files (3-15)

**Hostel Data Structure:**
```json
{
  "name": "ABC Hostel",
  "description": "Description here",
  "address": {
    "street": "123 Main St",
    "city": "City",
    "state": "State",
    "pincode": "123456"
  },
  "university": "ABC University",
  "distanceFromUniversity": {
    "value": 2.5,
    "unit": "km"
  },
  "totalRooms": 20,
  "availableRooms": 15,
  "genderAccommodation": "boys",
  "amenities": ["wifi", "food", "parking"],
  "pricing": {
    "single": {
      "rent": 8000,
      "available": true
    },
    "double": {
      "rent": 6000,
      "available": true
    },
    "securityDeposit": 10000,
    "additionalCharges": "Electricity extra"
  },
  "houseRules": {
    "curfewTime": "10:00 PM",
    "guestPolicy": "No guests allowed",
    "otherRules": "..."
  },
  "contact": {
    "primary": "9876543210",
    "alternative": "9876543211",
    "email": "owner@example.com",
    "whatsapp": "9876543210"
  }
}
```

### Update Hostel (Owner Only)
**PUT** `/hostels/:id`

**Headers:** 
- `Authorization: Bearer <token>`
- `Content-Type: multipart/form-data`

Same body structure as Create Hostel

### Delete Hostel (Owner/Admin)
**DELETE** `/hostels/:id`

**Headers:** `Authorization: Bearer <token>`

### Get Owner's Hostels (Owner Only)
**GET** `/hostels/owner/my-hostels`

**Headers:** `Authorization: Bearer <token>`

### Reveal Contact (Student Only)
**POST** `/hostels/:id/reveal-contact`

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "contact": {
    "primary": "9876543210",
    "alternative": "9876543211",
    "email": "owner@example.com",
    "whatsapp": "9876543210"
  },
  "owner": {
    "name": "Owner Name",
    "businessName": "Business Name"
  }
}
```

### Delete Photo (Owner Only)
**DELETE** `/hostels/:hostelId/photos/:photoId`

**Headers:** `Authorization: Bearer <token>`

---

## Review Endpoints

### Get Hostel Reviews
**GET** `/reviews/hostel/:hostelId`

**Query Parameters:**
- `page` - Page number
- `limit` - Items per page
- `sortBy` - Sort field (default: createdAt)

**Response:**
```json
{
  "reviews": [
    {
      "_id": "...",
      "student": {
        "name": "Student Name",
        "university": "ABC University"
      },
      "ratings": {
        "overall": 4,
        "cleanliness": 5,
        "facilities": 4,
        "valueForMoney": 4,
        "ownerResponsiveness": 5
      },
      "comment": "Great place!",
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ],
  "pagination": { ... }
}
```

### Create Review (Student Only)
**POST** `/reviews/hostel/:hostelId`

**Headers:** `Authorization: Bearer <token>`

**Body:**
```json
{
  "ratings": {
    "overall": 4,
    "cleanliness": 5,
    "facilities": 4,
    "valueForMoney": 4,
    "ownerResponsiveness": 5
  },
  "comment": "Great place to stay!"
}
```

### Update Review (Student Only)
**PUT** `/reviews/:reviewId`

**Headers:** `Authorization: Bearer <token>`

**Body:**
```json
{
  "ratings": { ... },
  "comment": "Updated review"
}
```

### Delete Review (Student/Admin)
**DELETE** `/reviews/:reviewId`

**Headers:** `Authorization: Bearer <token>`

### Flag Review
**POST** `/reviews/:reviewId/flag`

**Headers:** `Authorization: Bearer <token>`

**Body:**
```json
{
  "reason": "Inappropriate content"
}
```

---

## Admin Endpoints

All admin endpoints require admin role.

### Get Dashboard Stats
**GET** `/admin/dashboard/stats`

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "stats": {
    "totalStudents": 150,
    "totalOwners": 25,
    "totalHostels": 50,
    "pendingHostels": 5,
    "approvedHostels": 45,
    "totalReviews": 200,
    "flaggedReviews": 2,
    "totalContactReveals": 300
  },
  "recentActivity": {
    "hostels": [ ... ],
    "reviews": [ ... ]
  }
}
```

### Get Pending Hostels
**GET** `/admin/hostels/pending`

**Headers:** `Authorization: Bearer <token>`

### Approve Hostel
**PUT** `/admin/hostels/:hostelId/approve`

**Headers:** `Authorization: Bearer <token>`

### Reject Hostel
**PUT** `/admin/hostels/:hostelId/reject`

**Headers:** `Authorization: Bearer <token>`

**Body:**
```json
{
  "reason": "Incomplete information"
}
```

### Get All Users
**GET** `/admin/users`

**Headers:** `Authorization: Bearer <token>`

**Query Parameters:**
- `role` - Filter by role (student/owner)
- `page` - Page number
- `limit` - Items per page

### Toggle User Status
**PUT** `/admin/users/:userId/toggle-status`

**Headers:** `Authorization: Bearer <token>`

### Get Flagged Reviews
**GET** `/admin/reviews/flagged`

**Headers:** `Authorization: Bearer <token>`

### Resolve Flagged Review
**PUT** `/admin/reviews/:reviewId/resolve`

**Headers:** `Authorization: Bearer <token>`

**Body:**
```json
{
  "action": "approve"
}
```
or
```json
{
  "action": "delete"
}
```

### Get Commission Tracking
**GET** `/admin/commission`

**Headers:** `Authorization: Bearer <token>`

**Response:**
```json
{
  "moveIns": [
    {
      "student": { ... },
      "hostel": { ... },
      "moveInDate": "2024-01-01",
      "commissionAmount": 5000,
      "commissionPaid": false
    }
  ],
  "summary": {
    "totalMoveIns": 10,
    "totalCommission": 50000,
    "paidCommission": 30000,
    "pendingCommission": 20000
  }
}
```

### Record Move-In
**PUT** `/admin/commission/:contactRevealId/record-move-in`

**Headers:** `Authorization: Bearer <token>`

**Body:**
```json
{
  "commissionAmount": 5000
}
```

---

## Error Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request (validation error)
- `401` - Unauthorized (authentication required)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `500` - Internal Server Error

---

## Rate Limiting

- **Limit**: 100 requests per 15 minutes per IP
- **Headers**: 
  - `X-RateLimit-Limit`
  - `X-RateLimit-Remaining`
  - `X-RateLimit-Reset`

---

## File Upload Specifications

### Images
- **Accepted formats**: JPEG, JPG, PNG, WebP
- **Maximum size**: 5MB per image
- **Maximum count**: 15 images per hostel
- **Minimum count**: 3 images per hostel
- **Storage**: Cloudinary CDN
- **Transformations**: Auto-optimized, max 1200x800px

---

## Testing with cURL

### Register
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test User",
    "email": "test@example.com",
    "password": "password123",
    "phone": "9876543210",
    "role": "student",
    "university": "Test University",
    "gender": "male"
  }'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

### Get Hostels
```bash
curl -X GET "http://localhost:5000/api/hostels?page=1&limit=12"
```

### Get Hostel Details
```bash
curl -X GET http://localhost:5000/api/hostels/:id
```

---

## Postman Collection

Import this base URL and endpoints into Postman for easy testing:
- Base URL: `http://localhost:5000/api`
- Set environment variable `token` after login
- Use `{{token}}` in Authorization header

---

**API Version**: 1.0  
**Last Updated**: 2024  
**Status**: Production Ready
