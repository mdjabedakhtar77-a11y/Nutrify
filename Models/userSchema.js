const mongoose = require('mongoose');

let userSchema = mongoose.Schema({
    name: {
        type: String,
        required: [true, "Name is missing"],
        minlength: [3, "Minimum length of name should be 3"]
    },
    age: {
        type: Number,
        required: [true, "Age is missing"],
        min: [15, "Minimum age should be 15"]
    },
    email: {
        type: String,
        unique: [true, "Email is already registered"],
        required: [true, "Email is missing"],
    },
    password: {
        type: String,
        required: [true, "Password is missing"]
    },
    height: {
        type: Number,
        required: [true, "Height is missing"],
        min: [100, "Minimum height should be 100"]
    },
    weight: {
        type: Number,
        required: [true, "Weight is missing"],
        min: [30, "Minimum weight should be 30"]
    },
    role: {
        type: String,
        required: [true, "Role is missing"],
        enum: ["user", "admin"]
    },
    lastLoginAt: {
        type: Date,
        default: null
    },
    loginCount: {
        type: Number,
        default: 0
    },
    loginHistory: [{
        status: {
            type: String,
            enum: ["success", "failed"],
            required: true
        },
        ipAddress: {
            type: String,
            default: ""
        },
        userAgent: {
            type: String,
            default: ""
        },
        loginAt: {
            type: Date,
            default: Date.now
        }
    }]
}, { timestamps: true });

let userModel = mongoose.model("users",userSchema);

module.exports = userModel;