const mongoose = require('mongoose');


const otpSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        required: [true, 'User id is required'],
        ref: 'users',
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
    },
    otpHash: {
        type: String,
        required: [true, 'OTP Hash is required'],
    },
    createdAt: {
        type: Date,
        default: Date.now,
        expires: 300,
    },

}, {timestamps: true});


const otpModel = mongoose.model('otps', otpSchema);

module.exports = otpModel;