# 🏗️ Project Structure

```
Juridika/
├── backend/                 
│   ├── Controllers/         # API controllers
│   ├── Model/              # Database models
│   ├── Routes/             # API routes
│   ├── middleware/         # Authentication & authorization
│   ├── server.js           # Main server file
│   └── package.json       
└── frontend/               
    ├── public/           
    ├── src/
    │   ├── components/     # React components
    │   ├── contexts/       # React contexts
    │   ├── hooks/          # Custom hooks
    │   ├── pages/          # Page components
    │   ├── services/       # API services
    │   └── App.js          
    └── package.json        
```


### 1. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in the backend directory:
```env
MONGO_URI=your_mongodb_connection_string
PORT=4000
JWT_SECRET=your_jwt_secret_key
```

Start the backend server:
```bash
node server.js
```
Backend runs on `http://localhost:4000`

### 2. Frontend Setup

```bash
cd frontend
npm install
npm start
```
Frontend runs on `http://localhost:3000`

## 🔐 Authentication System

### User Types
- **Client**: Regular users and admins
- **Avocat**: Lawyers with verification system

### API Endpoints
```
POST /api/auth/login                    # User login
POST /api/auth/signup/client           # Client signup
POST /api/auth/signup/avocat           # Avocat signup
GET  /api/auth/profile                 # Get user profile
GET  /api/admin/avocats/unverified     # Get unverified avocats (admin only)
PATCH /api/admin/avocats/:id/verify    # Verify avocat (admin only)
DELETE /api/admin/avocats/:id          # Delete avocat (admin only)
```

## 🔧 Development Commands

### Backend Commands
```bash
cd backend

# Development
nodemon server.js              # Auto-restart on changes
node server.js                 # Standard start

# Package Management
npm install                    # Install all dependencies
npm audit fix                  # Fix vulnerabilities
npm update                     # Update packages
```

### Frontend Commands
```bash
cd frontend

# Development
npm start                      # Start development server
npm run build                  # Create production build
npm run test                   # Run tests

# Package Management  
npm install                    # Install all dependencies
npm install --legacy-peer-deps # For MDB React compatibility
npm audit fix                  # Fix vulnerabilities
```

## 🧪 API Testing with Postman

### Login Request
```json
POST http://localhost:4000/api/auth/login
Content-Type: application/json

{
  "email": "admin@juridika.tn",
  "password": "password123"
}
```

### Client Signup
```json
POST http://localhost:4000/api/auth/signup/client
Content-Type: application/json

{
  "firstName": "John",
  "lastName": "Doe", 
  "email": "john@example.com",
  "password": "password123",
  "phone": "+1234567890"
}
```

## �️ Project Setup from Scratch

### Backend Setup
```bash
mkdir backend && cd backend
npm init -y
npm install express mongoose cors dotenv bcryptjs jsonwebtoken
```

### Frontend Setup
```bash
npx create-react-app frontend
cd frontend
npm install axios react-router-dom
npm install mdb-react-ui-kit --legacy-peer-deps
npm install -D tailwindcss postcss autoprefixer
npx tailwindcss init -p
```

## 🎣 Custom Hooks Architecture

The project uses a modular hooks architecture:

- **`useForm`**: Form state management
- **`useValidation`**: Form validation rules  
- **`useApi`**: API call management
- **`useLocalStorage`**: Local storage synchronization
- **`useAuthOperations`**: Authentication operations

## ⚙️ Configuration

### Tailwind CSS Configuration
```javascript
// tailwind.config.js
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {},
  },
  plugins: [],
}
```

### Environment Variables
```env
# Backend .env file
MONGO_URI=mongodb://localhost:27017/juridika
PORT=4000
JWT_SECRET=your-super-secret-jwt-key
```

## 🚀 Deployment

### Production Build
```bash
# Frontend
cd frontend
npm run build

# Backend
cd backend  
npm start
```

## 📦 Tech Stack

### Backend
- Node.js & Express.js
- MongoDB & Mongoose
- JWT Authentication
- bcryptjs for password hashing

### Frontend  
- React 19.1.1
- MDB React UI Kit
- Tailwind CSS
- Axios for API calls
- React Router for navigation

