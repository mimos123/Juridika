require('dotenv').config()
const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')
const multer = require('multer')
const path = require('path')
const authRoutes = require('./Routes/authRoutes')
const adminRoutes = require('./Routes/adminRoutes')
const clientRoutes = require('./Routes/clientRoutes')
const avocatRoutes = require('./Routes/avocatRoutes')

const app = express()

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/') // Make sure this directory exists
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname))
  }
})

const upload = multer({ 
  storage: storage,
  fileFilter: function (req, file, cb) {
    if (file.mimetype === 'application/pdf') {
      cb(null, true)
    } else {
      cb(new Error('Only PDF files are allowed'), false)
    }
  },
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  }
})

// Middleware
app.use(express.json())
app.use(cors())
// Serve uploaded files statically
app.use('/uploads', express.static('uploads'))

// Routes
app.use('/api/auth', authRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/client', clientRoutes)
app.use('/api/avocat', avocatRoutes)

mongoose.connect(process.env.MONGO_URI)
    .then(() => app.listen(process.env.PORT, () => {
        console.log(`✅ Server running on port ${process.env.PORT} and connected to MongoDB`)
    })
    )
    .catch(err => console.log(err))

// Default route 
app.get("/", (req, res) => res.send("Juridika API is running"));