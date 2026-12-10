const limiter = require("express-rate-limit");

const rateLimiter = limiter.rateLimit({
    windowMs: 5 * 60 * 1000,
    limit: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "Too many requests, please try again later." }
});

module.exports = rateLimiter;