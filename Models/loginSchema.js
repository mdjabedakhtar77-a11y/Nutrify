const mongoose = require('mongoose');

let loginSchema = mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "users"
    },
    email: {
        type: String,
        required: [true, "Email is missing"]
    },
    role: {
        type: String,
        enum: ["user", "admin"],
        default: "user"
    },
    status: {
        type: String,
        required: [true, "Login status is missing"],
        enum: ["success", "failed"]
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
}, { timestamps: true });

let loginModel = mongoose.model("logins", loginSchema);

module.exports = loginModel;
