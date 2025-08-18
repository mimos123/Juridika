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

    disponibilites: {
        type: {
            lundi: {
                available: { type: Boolean, default: true },
                startTime: { type: String, default: '08:00' },
                endTime: { type: String, default: '16:00' }
            },
            mardi: {
                available: { type: Boolean, default: true },
                startTime: { type: String, default: '08:00' },
                endTime: { type: String, default: '16:00' }
            },
            mercredi: {
                available: { type: Boolean, default: true },
                startTime: { type: String, default: '08:00' },
                endTime: { type: String, default: '16:00' }
            },
            jeudi: {
                available: { type: Boolean, default: true },
                startTime: { type: String, default: '08:00' },
                endTime: { type: String, default: '16:00' }
            },
            vendredi: {
                available: { type: Boolean, default: true },
                startTime: { type: String, default: '08:00' },
                endTime: { type: String, default: '16:00' }
            },
            samedi: {
                available: { type: Boolean, default: true },
                startTime: { type: String, default: '08:00' },
                endTime: { type: String, default: '14:00' }
            },
            dimanche: {
                available: { type: Boolean, default: false },
                startTime: { type: String, default: '' },
                endTime: { type: String, default: '' }
            }
        },
        default: {
            lundi: { available: true, startTime: '08:00', endTime: '16:00' },
            mardi: { available: true, startTime: '08:00', endTime: '16:00' },
            mercredi: { available: true, startTime: '08:00', endTime: '16:00' },
            jeudi: { available: true, startTime: '08:00', endTime: '16:00' },
            vendredi: { available: true, startTime: '08:00', endTime: '16:00' },
            samedi: { available: true, startTime: '08:00', endTime: '14:00' },
            dimanche: { available: false, startTime: '', endTime: '' }
        }
    },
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
    email, password, fullName, phone, ville, adresseCabinet, specialites, diplome, bio, documentsVerif, disponibilites, anneExperience, langues, avatarUrl) {
    const exists = await this.findOne({ email });
    if (exists) {
        throw Error('Email already exists');
    }
    
   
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
        disponibilites: disponibilites || {
            lundi: { available: true, startTime: '08:00', endTime: '16:00' },
            mardi: { available: true, startTime: '08:00', endTime: '16:00' },
            mercredi: { available: true, startTime: '08:00', endTime: '16:00' },
            jeudi: { available: true, startTime: '08:00', endTime: '16:00' },
            vendredi: { available: true, startTime: '08:00', endTime: '16:00' },
            samedi: { available: true, startTime: '08:00', endTime: '14:00' },
            dimanche: { available: false, startTime: '', endTime: '' }
        }
    });
    return avocat;
}

module.exports = mongoose.model("Avocat", avocatSchema);