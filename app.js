const express = require('express');
const path = require('path');
const helmet = require('helmet');

const userRoutes = require('./routes/userRoutes');
const trackRoutes = require('./routes/trackRoutes');
const foodRoutes = require('./routes/foodRoutes');

// Creating Server
const app = express();
app.set('trust proxy', 1);

// Applying middleware and security to all routes
app.use(express.json());
app.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    if (req.method === 'OPTIONS') {
        return res.sendStatus(204);
    }
    next();
});
app.use(
    helmet({
        contentSecurityPolicy: {
            directives: {
                defaultSrc: ["'self'"],
                imgSrc: ["'self'", "data:", "https:"],
                scriptSrc: ["'self'"],
                styleSrc: ["'self'"]
            }
        }
    })
);
app.use(express.static(path.join(__dirname, 'public')));

app.get('/health', (req, res) => {
    res.status(200).send({ status: 'ok' });
});

// Routes (/api/* and root aliases for frontend)
app.use("/api/users", userRoutes);
app.use("/api/tracks", trackRoutes);
app.use("/api/food", foodRoutes);

app.use("/", userRoutes);
app.use("/", trackRoutes);
app.use("/", foodRoutes);

module.exports = app;
