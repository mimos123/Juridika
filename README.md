# Juridika - Legal Platform

A comprehensive legal platform connecting clients with lawyers in Tunisia. Built with React.js frontend and Node.js/Express backend.

## 🏗️ Project Overview

Juridika is a full-stack web application that provides:
- **Universal Authentication System** - Single login form for all user types
- **Client Management** - Client registration and dashboard
- **Lawyer Management** - Lawyer registration with verification system
- **Admin Panel** - Administrative controls and user management
- **Document Upload** - Secure file upload for lawyer verification

## 🧩 Architecture

```
Juridika/
├── frontend/          # React.js frontend application
├── backend/           # Node.js/Express API server
└── README.md         # This documentation
```

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or cloud)
- Git

### 1. Clone Repository
```bash
git clone <repository-url>
cd Juridika
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create `.env` file in backend directory:
```env
MONGO_URI=mongodb://localhost:27017/juridika
JWT_SECRET=your_super_secret_jwt_key_here
PORT=4000
```

Start backend server:
```bash
npm run dev
```
✅ Backend running on http://localhost:4000

### 3. Frontend Setup
```bash
cd frontend
npm install
npm start
```
✅ Frontend running on http://localhost:3000

## 👥 User Types & Access

### Test Accounts
```
CLIENT LOGIN:
Email: test1@example.com
Password: password123

ADMIN LOGIN:
Email: admin@juridika.com
Password: admin123

LAWYER LOGIN:
Email: avocat1@example.com
Password: avocat123
```

## 🏛️ System Features

### Authentication System
- **Universal Login** - Auto-detects user type (Client/Lawyer)
- **Automatic Login** - Users are logged in immediately after registration
- **Persistent Sessions** - Users stay logged in across browser sessions
- **Smart Redirects** - Logged-in users cannot access login/signup pages
- **JWT Security** - Secure token-based authentication
- **Role-based Access** - Different dashboards for different user types
- **Logout Functionality** - Secure logout with session cleanup

### Client Features
- Client registration with personal information
- Client dashboard access
- Profile management

### Lawyer Features
- Multi-step lawyer registration
- Document upload for verification (PDF format)
- Verification status dashboard
- Professional information management
- Specialization selection

### Admin Features
- User management and verification
- Admin dashboard
- System oversight

## 🏗️ Technical Architecture

### Frontend (React.js)
```
frontend/src/
├── components/         # Reusable UI components
│   ├── AvocatDashboard.js  # Lawyer dashboard component
│   ├── CourthouseIcon.js   # Icon component  
│   ├── Navbar.js           # Navigation bar with logout
│   ├── ProtectedRoute.js   # Route protection wrapper
│   ├── PublicRoute.js      # Public route wrapper (prevents logged-in access)
│   └── SmartRedirect.js    # Intelligent redirect based on auth status
├── contexts/          # React Context providers
│   └── AuthContext.js
├── pages/             # Page components
│   ├── AuthPage.js
│   ├── Login.js
│   ├── SignupAvocat.js
│   ├── SignupClient.js
│   └── SignupSelect.js
├── services/          # API services
│   └── api.js
├── App.js             # Main app component
└── index.js           # Entry point
```

### Backend (Node.js/Express)
```
backend/
├── Controllers/       # Business logic
│   └── authController.js
├── middleware/        # Express middleware
│   ├── auth.js
│   └── role.js
├── Model/            # Database models
│   ├── Avocat.js
│   └── Client.js
├── Routes/           # API routes
│   ├── adminRoutes.js
│   ├── authRoutes.js
│   ├── avocatRoutes.js
│   └── clientRoutes.js
└── server.js         # Server entry point
```

## 🔧 API Endpoints

### Authentication Routes (`/api/auth`)
```
POST /login              # Universal login
POST /signup/client      # Client registration
POST /signup/avocat      # Lawyer registration
GET  /profile            # Get user profile
GET  /pending-verification # Check verification status
```

### Admin Routes (`/api/admin`)
```
GET  /users             # Get all users
PUT  /verify/:id        # Verify lawyer account
```

### Client Routes (`/api/client`)
```
GET  /dashboard         # Client dashboard data
```

### Lawyer Routes (`/api/avocat`)
```
GET  /dashboard         # Lawyer dashboard data
```

## 💾 Database Schema

### Client Model
```javascript
{
  fullName: String (required)
  email: String (required, unique)
  password: String (required)
  phone: String (required)
  role: String (default: "user")
  timestamps: true
}
```

### Lawyer (Avocat) Model
```javascript
{
  fullName: String (required)
  email: String (required, unique)
  password: String (required)
  phone: String (required)
  ville: String (required)
  specialites: [String] (required)
  diplome: String (required)
  documentsVerif: [String] (file paths)
  verified: Boolean (default: false)
  adresseCabinet: String
  anneExperience: Number
  langues: [String]
  bio: String
  avatarUrl: String
  disponibilites: [{ jour: String, heures: [String] }]
  timestamps: true
}
```

## 🔐 Security Features

### Authentication
- **JWT Tokens** - Secure token-based authentication
- **Password Hashing** - bcrypt for password security
- **Protected Routes** - Middleware protection for sensitive endpoints

### File Upload Security
- **PDF Only** - Document uploads restricted to PDF format
- **Size Limits** - 10MB maximum file size
- **Base64 Encoding** - Secure file transmission

### CORS Configuration
- **Origin Control** - Controlled cross-origin requests
- **Credentials Support** - Secure cookie handling

## 🎨 Frontend Technologies

- **React 19** - Latest React version
- **React Router DOM 7** - Client-side routing
- **Axios** - HTTP client for API calls
- **Context API** - State management
- **CSS-in-JS** - Styled JSX for component styling
- **Responsive Design** - Mobile-first approach

## 🔧 Backend Technologies

- **Node.js** - JavaScript runtime
- **Express 5** - Web framework
- **MongoDB** - NoSQL database
- **Mongoose** - MongoDB object modeling
- **JWT** - JSON Web Tokens
- **bcryptjs** - Password hashing
- **CORS** - Cross-origin resource sharing
- **dotenv** - Environment variable management

## 📱 UI/UX Features

### Design System
- **Gradient Backgrounds** - Modern visual appeal
- **Card-based Layout** - Clean component organization
- **Responsive Design** - Works on all device sizes
- **Error Handling** - User-friendly error messages
- **Loading States** - Visual feedback during operations

### Authentication Flow
- **Animated Transitions** - Smooth form transitions
- **Auto-detection** - Intelligent user type recognition
- **Multi-step Forms** - Progressive information collection
- **Instant Feedback** - Real-time validation
- **Session Persistence** - Automatic login restoration
- **Navigation Bar** - User info display with logout button
- **Smart Routing** - Prevents access to login pages when authenticated

## 🚀 Deployment Guide

### Environment Setup
1. **Production Environment Variables**
```env
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/juridika
JWT_SECRET=your_production_secret_key
PORT=4000
NODE_ENV=production
```

2. **Frontend Build**
```bash
cd frontend
npm run build
```

3. **Backend Deployment**
```bash
cd backend
npm install --production
npm start
```

### Deployment Platforms
- **Frontend**: Netlify, Vercel, or Azure Static Web Apps
- **Backend**: Heroku, Railway, or Azure App Service
- **Database**: MongoDB Atlas (recommended)

## 🔍 Development Workflow

### Starting Development
```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend
cd frontend
npm start
```

### Code Structure Guidelines
- **Controllers** - Handle business logic
- **Models** - Define data structure
- **Routes** - API endpoint definitions
- **Middleware** - Request processing
- **Components** - Reusable UI elements
- **Pages** - Route-level components
- **Services** - API communication
- **Contexts** - Global state management

## 🐛 Troubleshooting

### Common Issues

1. **CORS Errors**
   - Check backend CORS configuration
   - Verify frontend proxy setting

2. **Authentication Issues**
   - Check JWT_SECRET in environment
   - Verify token storage in frontend

3. **File Upload Problems**
   - Check file size (max 10MB)
   - Ensure PDF format only
   - Verify backend payload limits

4. **Database Connection**
   - Check MongoDB URI
   - Verify network connectivity
   - Check database credentials

### Development Tips
- Use browser DevTools for debugging
- Check console logs for errors
- Use MongoDB Compass for database inspection
- Test API endpoints with Postman

## 📊 Performance Optimization

### Frontend
- **Code Splitting** - Lazy loading components
- **Image Optimization** - Compressed assets
- **Bundle Analysis** - Regular size monitoring

### Backend
- **Database Indexing** - Optimized queries
- **Caching** - Response caching where appropriate
- **Compression** - Gzip compression

## 🔮 Future Enhancements

### Planned Features
- **Video Consultations** - Real-time lawyer-client meetings
- **Payment Integration** - Online payment processing
- **Document Management** - Enhanced file organization
- **Notification System** - Real-time updates
- **Search & Filtering** - Advanced lawyer discovery
- **Rating System** - Client feedback mechanism

### Technical Improvements
- **Testing Suite** - Unit and integration tests
- **CI/CD Pipeline** - Automated deployment
- **Monitoring** - Application performance monitoring
- **Logging** - Comprehensive log management

## 📞 Support & Contact

For technical support or questions:
- **Issues**: Create GitHub issues for bugs
- **Documentation**: Refer to this README
- **Development**: Follow the development workflow

---

## Available Scripts

### `npm start`

Runs the app in the development mode.\
Open [http://localhost:3000](http://localhost:3000) to view it in your browser.

The page will reload when you make changes.\
You may also see any lint errors in the console.

### `npm test`

Launches the test runner in the interactive watch mode.\
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `npm run build`

Builds the app for production to the `build` folder.\
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.\
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `npm run eject`

**Note: this is a one-way operation. Once you `eject`, you can't go back!**

If you aren't satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you're on your own.

You don't have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn't feel obligated to use this feature. However we understand that this tool wouldn't be useful if you couldn't customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).

### Code Splitting

This section has moved here: [https://facebook.github.io/create-react-app/docs/code-splitting](https://facebook.github.io/create-react-app/docs/code-splitting)

### Analyzing the Bundle Size

This section has moved here: [https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size](https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size)

### Making a Progressive Web App

This section has moved here: [https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app](https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app)

### Advanced Configuration

This section has moved here: [https://facebook.github.io/create-react-app/docs/advanced-configuration](https://facebook.github.io/create-react-app/docs/advanced-configuration)

### Deployment

This section has moved here: [https://facebook.github.io/create-react-app/docs/deployment](https://facebook.github.io/create-react-app/docs/deployment)

### `npm run build` fails to minify

This section has moved here: [https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify](https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify)
