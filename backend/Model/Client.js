const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Schema = mongoose.Schema;

const clientSchema = new Schema({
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
    role: {
        type: String,
        enum: ['client', 'admin'],
        default: 'client'
    },
    phone: {
        type: String,
        required: true
    }
}, { timestamps: true });

// fonction besh yaamel login lel client
clientSchema.statics.login = async function(email, password) {
    const client = await this.findOne({ email });
    if (!client) {
        throw Error('Wrong Mail or Password');
    }
    const match = await bcrypt.compare(password, client.password);
    if (!match) {
        throw Error('Wrong Mail or Password');
    }
    return client;
}

// fonction besh yaamel signup lel client el jdid
clientSchema.statics.signup = async function(email, password, fullName, phone, role = 'client') {
    // Debug: nchof anehi parameters waslou lel model
    console.log('Client.signup received:', { 
        email, 
        password: password ? '***' : 'UNDEFINED', 
        fullName, 
        phone, 
        role 
    });

    // nchof ken l email mawjoud walla lé
    const exists = await this.findOne({ email });
    if (exists) {
        throw Error('Email already exists');
    }
    
    // n3amel hash lel mot de passe
    const salt = await bcrypt.genSalt(10);
    const hash = await bcrypt.hash(password, salt);
    
    const client = await this.create({ email, password: hash, fullName, phone, role });
    return client;
}

module.exports = mongoose.model("Client", clientSchema);