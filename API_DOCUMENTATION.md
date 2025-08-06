# Juridika API Documentation

Comprehensive API documentation for the Juridika legal platform backend.

## 🔗 Base URL
```
Development: http://localhost:4000/api
Production: https://your-domain.com/api
```

## 🔐 Authentication

All protected routes require a JWT token in the Authorization header:
```
Authorization: Bearer <jwt_token>
```

### Authentication Flow
1. User logs in via `/auth/login`
2. Server returns JWT token
3. Frontend stores token and includes it in subsequent requests
4. Server validates token on protected routes

## 📍 API Endpoints

### Authentication Routes (`/api/auth`)

#### 🔓 Universal Login
```http
POST /api/auth/login
```

**Description**: Universal login endpoint that auto-detects user type (Client/Lawyer)

**Request Body**:
```json
{
  "email": "user@example.com",
  "password": "userpassword"
}
```

**Response Success (200)**:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "email": "user@example.com",
    "fullName": "John Doe",
    "userType": "Client",
    "role": "user",
    "verified": true
  }
}
```

**Response Error (401)**:
```json
{
  "error": "Invalid email or password"
}
```

#### 📝 Client Registration
```http
POST /api/auth/signup/client
```

**Description**: Register a new client account

**Request Body**:
```json
{
  "fullName": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "phone": "+216123456789"
}
```

**Response Success (201)**:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "email": "john@example.com",
    "fullName": "John Doe",
    "userType": "Client",
    "role": "user"
  }
}
```

#### ⚖️ Lawyer Registration
```http
POST /api/auth/signup/avocat
```

**Description**: Register a new lawyer account (requires verification)

**Request Body** (JSON with base64 encoded documents):
```json
{
  "fullName": "Jane Smith",
  "email": "jane@example.com",
  "password": "password123",
  "phone": "+216123456789",
  "ville": "Tunis",
  "specialites": "Civil Law",
  "diplome": "Master in Law",
  "documentsVerif": "data:application/pdf;base64,JVBERi0xLjQKMSAwIG9iago8PAovQ..."
}
```

**Response Success (201)**:
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "email": "jane@example.com",
    "fullName": "Jane Smith",
    "userType": "Avocat",
    "verified": false,
    "specialites": ["Civil Law"],
    "ville": "Tunis"
  }
}
```

#### 👤 Get User Profile
```http
GET /api/auth/profile
```

**Description**: Get current user's profile information

**Headers**:
```
Authorization: Bearer <jwt_token>
```

**Response Success (200)**:
```json
{
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "email": "user@example.com",
    "fullName": "John Doe",
    "userType": "Client",
    "role": "user"
  }
}
```

#### ⏳ Check Verification Status
```http
GET /api/auth/pending-verification
```

**Description**: Check lawyer verification status

**Headers**:
```
Authorization: Bearer <jwt_token>
```

**Response Success (200)** - Unverified:
```json
{
  "message": "Your account is still under review",
  "verified": false
}
```

**Response Success (200)** - Verified:
```json
{
  "message": "You are already verified!",
  "verified": true,
  "redirectTo": "/avocat/dashboard"
}
```

### Admin Routes (`/api/admin`)

#### 👥 Get All Users
```http
GET /api/admin/users
```

**Description**: Get list of all users (Admin only)

**Headers**:
```
Authorization: Bearer <admin_jwt_token>
```

**Response Success (200)**:
```json
{
  "users": [
    {
      "_id": "507f1f77bcf86cd799439011",
      "email": "client@example.com",
      "fullName": "Client User",
      "userType": "Client",
      "createdAt": "2024-01-01T00:00:00.000Z"
    },
    {
      "_id": "507f1f77bcf86cd799439012",
      "email": "lawyer@example.com",
      "fullName": "Lawyer User",
      "userType": "Avocat",
      "verified": false,
      "createdAt": "2024-01-01T00:00:00.000Z"
    }
  ]
}
```

#### ✅ Verify Lawyer
```http
PUT /api/admin/verify/:id
```

**Description**: Verify a lawyer's account (Admin only)

**Headers**:
```
Authorization: Bearer <admin_jwt_token>
```

**Parameters**:
- `id`: Lawyer's user ID

**Response Success (200)**:
```json
{
  "message": "Lawyer verified successfully",
  "user": {
    "_id": "507f1f77bcf86cd799439012",
    "verified": true
  }
}
```

### Client Routes (`/api/client`)

#### 📊 Client Dashboard
```http
GET /api/client/dashboard
```

**Description**: Get client dashboard data

**Headers**:
```
Authorization: Bearer <client_jwt_token>
```

**Response Success (200)**:
```json
{
  "message": "Welcome to client dashboard",
  "user": {
    "_id": "507f1f77bcf86cd799439011",
    "fullName": "Client User",
    "email": "client@example.com"
  },
  "stats": {
    "activeConsultations": 0,
    "completedConsultations": 0
  }
}
```

### Lawyer Routes (`/api/avocat`)

#### ⚖️ Lawyer Dashboard
```http
GET /api/avocat/dashboard
```

**Description**: Get lawyer dashboard data

**Headers**:
```
Authorization: Bearer <lawyer_jwt_token>
```

**Response Success (200)** - Verified Lawyer:
```json
{
  "message": "Welcome to lawyer dashboard",
  "user": {
    "_id": "507f1f77bcf86cd799439012",
    "fullName": "Lawyer User",
    "email": "lawyer@example.com",
    "verified": true,
    "specialites": ["Civil Law"]
  },
  "stats": {
    "activeClients": 0,
    "completedCases": 0
  }
}
```

**Response Success (200)** - Unverified Lawyer:
```json
{
  "message": "Account pending verification",
  "verified": false,
  "user": {
    "_id": "507f1f77bcf86cd799439012",
    "fullName": "Lawyer User",
    "verified": false
  }
}
```

## 🔒 Security & Middleware

### Authentication Middleware
All protected routes use JWT authentication:

```javascript
// Middleware validates JWT token
const { requireAuth } = require('../middleware/auth');

// Usage in routes
router.get('/protected-route', requireAuth, controllerFunction);
```

### Role-based Access Control
Different middleware for different user roles:

```javascript
// Admin only routes
const { requireAdmin } = require('../middleware/auth');
router.get('/admin-only', requireAuth, requireAdmin, controllerFunction);

// Lawyer only routes
const { requireAvocat } = require('../middleware/auth');
router.get('/lawyer-only', requireAuth, requireAvocat, controllerFunction);

// Verified lawyer only routes
const { requireVerifiedAvocat } = require('../middleware/auth');
router.get('/verified-lawyer-only', requireAuth, requireVerifiedAvocat, controllerFunction);
```

## 📤 File Upload Handling

### Document Upload Format
Lawyer verification documents are handled as base64 encoded strings:

**Frontend Encoding**:
```javascript
// Convert file to base64
const convertToBase64 = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve(reader.result);
    reader.onerror = error => reject(error);
  });
};

// Usage
const base64Document = await convertToBase64(file);
```

**Backend Processing**:
```javascript
// Extract and save base64 data
const base64Data = documentsVerif.replace(/^data:application\/pdf;base64,/, '');
const buffer = Buffer.from(base64Data, 'base64');
// Save buffer as file or store in database
```

### File Constraints
- **Maximum Size**: 10MB per file
- **Allowed Types**: PDF only
- **Validation**: Server-side validation for type and size

## 🚨 Error Handling

### Standard Error Responses

#### 400 - Bad Request
```json
{
  "error": "All required fields must be provided"
}
```

#### 401 - Unauthorized
```json
{
  "error": "Authorization token required"
}
```

#### 403 - Forbidden
```json
{
  "error": "Access denied"
}
```

#### 404 - Not Found
```json
{
  "error": "User not found"
}
```

#### 500 - Internal Server Error
```json
{
  "error": "Internal server error"
}
```

### Validation Errors
Field-specific validation errors:
```json
{
  "error": "Email already exists"
}
```

## 📊 Rate Limiting & Performance

### Request Limits
- **File Uploads**: 10MB maximum payload
- **JSON Requests**: 10MB maximum payload
- **Concurrent Connections**: Handled by Express.js defaults

### Performance Considerations
- **Database Indexing**: Email fields are indexed for faster queries
- **JWT Expiration**: Tokens have reasonable expiration times
- **CORS Optimization**: Configured for specific origins in production

## 🔧 Environment Configuration

### Required Environment Variables
```env
# Database
MONGO_URI=mongodb://localhost:27017/juridika

# Security
JWT_SECRET=your_secret_key_here

# Server
PORT=4000
NODE_ENV=development
```

### Production Considerations
- Use MongoDB Atlas for database
- Set strong JWT secrets
- Configure CORS for production domains
- Enable HTTPS
- Set up proper logging

## 🧪 Testing the API

### Using cURL

**Login Example**:
```bash
curl -X POST http://localhost:4000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test1@example.com","password":"password123"}'
```

**Protected Route Example**:
```bash
curl -X GET http://localhost:4000/api/auth/profile \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Using Postman
1. Create a new collection for Juridika API
2. Set base URL variable: `{{baseUrl}}` = `http://localhost:4000/api`
3. Create environment variables for tokens
4. Test each endpoint with appropriate headers and body

### Response Time Expectations
- **Authentication**: < 200ms
- **Database Queries**: < 100ms
- **File Uploads**: < 2s (depending on file size)

---

## 📞 API Support

For API-related issues:
- Check endpoint URLs and HTTP methods
- Verify request headers and body format
- Ensure JWT tokens are valid and not expired
- Check server logs for detailed error information

This documentation covers all available API endpoints in the Juridika platform. For implementation examples, refer to the frontend code in the `services/api.js` file.
