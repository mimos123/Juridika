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
        required: true
    },
    ville: {
        type: String,
        required: true
    },
    adresseCabinet: {
        type: String,
       
    },
    specialites: {
        type: [String],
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
        
    },
    avatarUrl: {
        type: String,
        default: '' // sora default lel avocat
    },

    disponibilites: {
        type: [
            {
                jour: String,
                heures: [String]
            }
        ],
    },
    documentsVerif:{
        type: [String],
        required: true
    },
    
}, 
{ timestamps: true });

// fonction  login
avocatSchema.statics.login = async function(email, password) {
    const avocat = await this.findOne({ email });
    if (!avocat) {
        throw Error('Check you email or password');
    }
    const match = await bcrypt.compare(password, avocat.password);
    if (!match) {
        throw Error('Check you email or password');
    }
    return avocat;
}

// fonction  signup
avocatSchema.statics.signup = async function(
    email, password, fullName, phone, ville, specialites, diplome, documentsVerif) {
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
        specialites, 
        diplome, 
        documentsVerif 
    });
    return avocat;
}

module.exports = mongoose.model("Avocat", avocatSchema);