require('dotenv').config()
const express = require('express')
const mongoose = require('mongoose')
const cors = require('cors')
const authRoutes = require('./Routes/authRoutes')
const adminRoutes = require('./Routes/adminRoutes')
const clientRoutes = require('./Routes/clientRoutes')
const avocatRoutes = require('./Routes/avocatRoutes')

const app = express()

// Middleware
app.use(express.json())
app.use(cors())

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
