# Juridika Installation Guide

This guide provides step-by-step instructions for setting up the Juridika legal platform on your local machine.

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

### Required Software
- **Node.js** (v14.0 or higher)
  - Download from: https://nodejs.org/
  - Verify installation: `node --version`
- **npm** (comes with Node.js)
  - Verify installation: `npm --version`
- **MongoDB** (local installation or cloud account)
  - Local: https://www.mongodb.com/try/download/community
  - Cloud: https://www.mongodb.com/atlas
- **Git** (for cloning the repository)
  - Download from: https://git-scm.com/

### System Requirements
- **RAM**: Minimum 4GB (8GB recommended)
- **Storage**: 500MB free space
- **OS**: Windows 10/11, macOS 10.14+, or Linux

## 🚀 Installation Steps

### Step 1: Clone the Repository
```bash
# Clone the repository
git clone <your-repository-url>
cd Juridika
```

### Step 2: Backend Setup

#### 2.1 Navigate to Backend Directory
```bash
cd backend
```

#### 2.2 Install Dependencies
```bash
npm install
```

#### 2.3 Environment Configuration
Create a `.env` file in the backend directory:

```bash
# For Windows
copy nul .env

# For macOS/Linux
touch .env
```

Add the following environment variables to `.env`:
```env
# Database Configuration
MONGO_URI=mongodb://localhost:27017/juridika

# JWT Configuration
JWT_SECRET=your_super_secret_jwt_key_here_make_it_long_and_complex

# Server Configuration
PORT=4000

# Environment
NODE_ENV=development
```

**Important Notes:**
- Replace `JWT_SECRET` with a strong, unique secret key
- For MongoDB Atlas, replace `MONGO_URI` with your Atlas connection string
- Keep the `.env` file secure and never commit it to version control

#### 2.4 Database Setup (Optional - Local MongoDB)
If using local MongoDB:
```bash
# Start MongoDB service (Windows)
net start MongoDB

# Start MongoDB service (macOS with Homebrew)
brew services start mongodb-community

# Start MongoDB service (Linux)
sudo systemctl start mongod
```

#### 2.5 Start Backend Server
```bash
npm run dev
```

You should see:
```
✅ Server running on port 4000 and connected to MongoDB
```

### Step 3: Frontend Setup

#### 3.1 Open New Terminal and Navigate to Frontend
```bash
# Keep the backend terminal running and open a new terminal
cd frontend
```

#### 3.2 Install Dependencies
```bash
npm install
```

#### 3.3 Start Frontend Development Server
```bash
npm start
```

The application will automatically open in your browser at `http://localhost:3000`

## ✅ Verification

### Check Backend
1. Open your browser and go to `http://localhost:4000`
2. You should see: "Juridika API is running"

### Check Frontend
1. The React app should be running at `http://localhost:3000`
2. You should see the Juridika login page

### Test Database Connection
1. Try creating a new account to verify database connectivity
2. Check the backend terminal for connection confirmations

## 🔧 Development Workflow

### Daily Development Startup
```bash
# Terminal 1 - Backend
cd backend
npm run dev

# Terminal 2 - Frontend (new terminal)
cd frontend
npm start
```

### Stopping the Application
- Press `Ctrl + C` in both terminals to stop the servers
- For local MongoDB: `brew services stop mongodb-community` (macOS) or `net stop MongoDB` (Windows)

## 🐛 Troubleshooting

### Common Installation Issues

#### 1. Port Already in Use
```
Error: Port 4000 is already in use
```
**Solution:**
- Kill the process using port 4000: `npx kill-port 4000`
- Or change the PORT in `.env` file

#### 2. MongoDB Connection Error
```
Error: MongoServerError: connect ECONNREFUSED 127.0.0.1:27017
```
**Solution:**
- Ensure MongoDB is running locally
- Check if MongoDB service is started
- Verify MONGO_URI in `.env` file

#### 3. JWT Secret Error
```
Error: secretOrPrivateKey has a value of undefined
```
**Solution:**
- Add JWT_SECRET to your `.env` file
- Ensure `.env` file is in the backend directory

#### 4. npm Install Errors
```
npm ERR! peer dep missing
```
**Solution:**
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and package-lock.json
rm -rf node_modules package-lock.json

# Reinstall
npm install
```

#### 5. CORS Errors
```
Access to fetch at 'http://localhost:4000' has been blocked by CORS policy
```
**Solution:**
- Verify the proxy setting in `frontend/package.json`:
```json
{
  "proxy": "http://localhost:4000"
}
```

### Windows-Specific Issues

#### PowerShell Execution Policy
If you get execution policy errors:
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

#### Node.js Path Issues
Add Node.js to your PATH:
1. Open System Properties → Advanced → Environment Variables
2. Add Node.js installation path to PATH variable

### macOS-Specific Issues

#### Permission Errors
```bash
sudo chown -R $(whoami) ~/.npm
```

#### Xcode Command Line Tools
```bash
xcode-select --install
```

## 🔐 Security Considerations

### Development Environment
- Never commit `.env` files to version control
- Use strong, unique JWT secrets
- Keep dependencies updated: `npm audit fix`

### Database Security
- Use MongoDB Atlas for production
- Enable authentication for local MongoDB
- Regular database backups

## 📱 Testing the Installation

### Test User Accounts
Use these test accounts to verify your installation:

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

### Test Flow
1. **Login Test**: Try logging in with test accounts
2. **Registration Test**: Create a new client account
3. **Lawyer Registration**: Try the multi-step lawyer registration
4. **File Upload**: Test document upload for lawyers
5. **Dashboard Access**: Verify different dashboards load correctly

## 🔄 Updates and Maintenance

### Updating Dependencies
```bash
# Check for outdated packages
npm outdated

# Update packages
npm update

# Update to latest versions (be careful)
npm install package-name@latest
```

### Database Maintenance
- Regular backups of your MongoDB database
- Monitor database size and performance
- Clean up test data periodically

## 📞 Getting Help

If you encounter issues not covered in this guide:

1. **Check the main README.md** for additional information
2. **Review error messages carefully** - they often contain the solution
3. **Check browser console** for frontend errors
4. **Check backend terminal** for server errors
5. **Verify all environment variables** are set correctly

## 🎉 Next Steps

After successful installation:

1. **Explore the Application**: Test all features and user flows
2. **Review the Code**: Understand the project structure
3. **Development**: Start making your own modifications
4. **Documentation**: Read the main README.md for detailed feature information

---

**Congratulations! 🎉 You have successfully installed Juridika.**

The application should now be running and ready for development. Happy coding!
