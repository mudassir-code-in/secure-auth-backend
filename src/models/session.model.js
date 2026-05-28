const mongoose = require('mongoose');


const sessionSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        required: [true, 'User id is required'],
        ref: 'users',
    },
    refreshTokenHash: {
        type: String,
        required: [true, 'Refresh Token is required'],
    },
    ip: {
        type: String,
        required: [true, 'IP Address is required'],
    },
    userAgent: {
        type: String,
        required: [true, 'User agent is required'],
    },
    revoked: {
        type: Boolean,
        default: false,
    },
}, {timestamps: true});


const sessionModel = mongoose.model('sessions', sessionSchema);

module.exports = sessionModel;