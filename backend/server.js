require('dotenv').config()
const express = require('express')
const mongoose = require('mongoose')
const app = express()
// Middleware
app.use(express.json())
mongoose.connect(process.env.MONGO_URI)
    .then(() => app.listen(process.env.PORT, () => {
        console.log("Server is running on port and connected", process.env.PORT)
    })
    )
    .catch(err => console.log(err))
// routes 
app.get("/", (req, res) => res.send("API is working"));
