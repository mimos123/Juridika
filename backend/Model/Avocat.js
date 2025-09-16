const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Schema = mongoose.Schema;

const avocatSchema = new Schema({
    fullName: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    phone: {
        type: String,
        required: false
    },
    ville: {
        type: String,
        required: true
    },
    adresseCabinet: {
        type: String,
        required: false
    },
    specialites: {
        type: String, // Changed from [String] to String to match your form
        required: true
    },
    diplome: {
        type: String,
        required: true
    },
    anneExperience: {
        type: Number,
        
    },
    langues: {
        type: [String],
      
    },
    verified: {
        type: Boolean,
        default: false,
        required: true,
    } ,
    bio:{
        type: String,
        required: false
    },
    avatarUrl: {
        type: String,
        default: '' // Default avatar for avocat
    },

    workingHours: [{
        day: { type: String, required: true }, // e.g., 'Monday'
        start: { type: String, required: true }, // e.g., '09:00'
        end: { type: String, required: true } // e.g., '17:00'
    }],

    documentsVerif:{
        type: String, // Changed to String to store Cloudinary URL
        default: ''
    },
    
}, 
{ timestamps: true });

// Login function
avocatSchema.statics.login = async function(email, password) {
    const avocat = await this.findOne({ email });
    if (!avocat) {
        throw Error('Invalid email or password');
    }
    const match = await bcrypt.compare(password, avocat.password);
    if (!match) {
        throw Error('Invalid email or password');
    }
    return avocat;
}

// Signup function
avocatSchema.statics.signup = async function(
    email, password, fullName, phone, ville, adresseCabinet, specialites, diplome, bio, documentsVerif, workingHours, anneExperience, langues, avatarUrl) {
    const exists = await this.findOne({ email });
    if (exists) {
        throw Error('Email already exists');
    }
    
    // Default working hours: 8 AM to 5 PM, Monday to Friday
    const defaultWorkingHours = [
        { day: 'Monday', start: '08:00', end: '17:00' },
        { day: 'Tuesday', start: '08:00', end: '17:00' },
        { day: 'Wednesday', start: '08:00', end: '17:00' },
        { day: 'Thursday', start: '08:00', end: '17:00' },
        { day: 'Friday', start: '08:00', end: '17:00' }
    ];
   
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);
    
    const avocat = await this.create({ 
        email, 
        password: hash, 
        fullName, 
        phone, 
        ville,
        adresseCabinet, 
        specialites, 
        diplome,
        bio,
        documentsVerif,
        anneExperience,
        langues: langues || [],
        avatarUrl,
        workingHours: workingHours && workingHours.length > 0 ? workingHours : defaultWorkingHours
    });
    return avocat;
}

module.exports = mongoose.model("Avocat", avocatSchema);