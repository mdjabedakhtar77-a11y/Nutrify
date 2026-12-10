const express = require('express');
const path = require('path');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
require('dotenv').config();
const helmet = require('helmet');
const limiter = require('express-rate-limit');

const userModel = require('./Models/userSchema');
const foodModel = require('./Models/foodSchema');
const trackModel = require('./Models/trackSchema');
const { getDailyMealSummary } = require('./controllers/TrackerControllers');

// Creating server
const app = express();
app.use(express.json());

// Built-in CORS headers (replaces uninstalled 'cors' package)
app.use((req, res, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    if (req.method === 'OPTIONS') {
        return res.sendStatus(204);
    }
    next();
});

// Security & static frontend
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

// Rate limiter
const range = limiter.rateLimit({
    windowMs: 5 * 60 * 1000,
    limit: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "Please try again after 5 mins" }
});

app.use("/login", range);
app.use("/register", range);

// Auth verification middleware
function middleware(req, res, next) {
    let auth = req.headers.authorization;
    if (!auth) {
        return res.status(401).send({ message: "unauthorized user" });
    }

    let token = auth.split(' ')[1];
    if (!token) {
        return res.status(401).send({ message: "unauthorized entry" });
    }

    jwt.verify(token, process.env.secret_key, (err, success) => {
        if (success) {
            req.user = success;
            return next();
        }
        return res.status(401).send({ message: "unauthorized/token invalid" });
    });
}

// Admin authorization middleware
function AuthMiddleware(req, res, next) {
    if (req.user?.role !== "admin") {
        return res.status(403).send({ message: "only admin is allowed" });
    }
    next();
}

// Register endpoint
app.post("/register", async (req, res) => {
    let userCred = { ...req.body };
    if (!userCred.password || typeof userCred.password !== "string") {
        return res.status(400).send({ message: "Password is required" });
    }

    try {
        const hashedPassword = await bcrypt.hash(userCred.password, 10);
        userCred.password = hashedPassword;
        userCred.role = "user";
        const data = await userModel.create(userCred);
        return res.status(201).send({
            message: "user created successfully",
            user: {
                id: data._id,
                name: data.name,
                email: data.email,
                role: data.role
            }
        });
    } catch (err) {
        console.log(err);
        if (err.code === 11000) {
            return res.status(409).send({ message: "Email is already registered" });
        }
        if (err.name === "ValidationError") {
            const firstError = Object.values(err.errors)[0]?.message || "Validation failed";
            return res.status(400).send({ message: firstError });
        }
        return res.status(500).send({ message: "Failed to create user" });
    }
});

// Login endpoint
app.post("/login", async (req, res) => {
    let userCred = req.body;
    if (!userCred?.email || !userCred?.password) {
        return res.status(400).send({ message: "Email and password are required" });
    }

    try {
        let data = await userModel.findOne({ email: userCred.email });
        const ipAddress = req.ip || "";
        const userAgent = req.get("user-agent") || "";

        if (!data) {
            return res.status(404).send({ message: "user not found" });
        }

        const success = await bcrypt.compare(userCred.password, data.password);
        if (!success) {
            await userModel.updateOne(
                { _id: data._id },
                {
                    $push: {
                        loginHistory: {
                            $each: [{ status: "failed", ipAddress, userAgent, loginAt: new Date() }],
                            $slice: -20
                        }
                    }
                }
            );
            return res.status(401).send({ message: "incorrect password" });
        }

        await userModel.updateOne(
            { _id: data._id },
            {
                $set: { lastLoginAt: new Date() },
                $inc: { loginCount: 1 },
                $push: {
                    loginHistory: {
                        $each: [{ status: "success", ipAddress, userAgent, loginAt: new Date() }],
                        $slice: -20
                    }
                }
            }
        );

        jwt.sign(
            { id: data._id, role: data.role, email: data.email },
            process.env.secret_key,
            (err, token) => {
                if (err || !token) {
                    return res.status(500).send({ message: "Failed to generate token" });
                }
                return res.send({
                    message: "login successfull",
                    token: token,
                    Token: token,
                    user: {
                        id: data._id,
                        name: data.name,
                        email: data.email,
                        role: data.role
                    }
                });
            }
        );
    } catch (err) {
        console.log(err);
        return res.status(500).send({ message: "Server error during login" });
    }
});

// Add food (admin only)
app.post('/addfood', middleware, AuthMiddleware, async (req, res) => {
    let userData = req.body;
    try {
        let data = await foodModel.create(userData);
        return res.status(201).send({ message: "food created", data: data });
    } catch (err) {
        console.log(err);
        return res.status(500).send({ message: err.message });
    }
});

// Get all foods
app.get('/foods', middleware, async (req, res) => {
    try {
        let found = await foodModel.find();
        return res.send(found);
    } catch (err) {
        console.log(err);
        return res.status(500).send({ message: "Server failed to load foods" });
    }
});

// Get food by name
app.get("/foods/:name", middleware, async (req, res) => {
    let userName = req.params.name;
    try {
        let datas = await foodModel.find({
            name: { $regex: userName, $options: 'i' }
        });
        if (datas.length === 0) {
            return res.status(404).send({ message: "Not Found" });
        }
        return res.send(datas);
    } catch (err) {
        console.log(err);
        return res.status(500).send({ message: "Server Failed" });
    }
});

// Add food item to track
app.post("/addfoodtrack", middleware, async (req, res) => {
    let userData = { ...req.body };
    if (!["Breakfast", "Lunch", "Snack", "Dinner"].includes(userData.mealType)) {
        userData.mealType = "Breakfast";
    }
    try {
        await trackModel.create(userData);
        return res.status(201).send({ message: "track added successfully" });
    } catch (err) {
        console.log(err);
        return res.status(500).send({ message: "server failed to load" });
    }
});

// Daily meal summary (Breakfast, Lunch, Snack, Dinner + combined totals)
app.get(["/summary/:id", "/mytracks/summary/:id"], middleware, getDailyMealSummary);
app.get(["/summary/:id/:date", "/mytracks/summary/:id/:date"], middleware, getDailyMealSummary);

// Track by date and user ID
app.get(["/myTrack/:date/:userId", "/mytracks/:userId/:date"], middleware, async (req, res) => {
    let d = new Date(req.params.date);
    let stringDate = d.getDate() + "/" + (d.getMonth() + 1) + "/" + d.getFullYear();
    let id = req.params.userId;
    try {
        let data = await trackModel.find({
            userId: id,
            date: stringDate
        });
        return res.status(200).send(data);
    } catch (err) {
        console.log(err);
        return res.status(500).send({ message: "Server failed to load" });
    }
});

// Find track by user ID
app.get(["/myTrack/:id", "/mytracks/:id"], middleware, async (req, res) => {
    let id = req.params.id;
    try {
        let data = await trackModel.find({ userId: id });
        return res.status(200).send(data);
    } catch (err) {
        console.log(err);
        return res.status(500).send({ message: "server failed to load" });
    }
});

// Users endpoint (admin only)
app.get("/users", middleware, AuthMiddleware, async (req, res) => {
    try {
        let data = await userModel.find().select("-password");
        if (data.length === 0) {
            return res.status(404).send({ message: "no data found" });
        }
        return res.status(200).send(data);
    } catch (err) {
        console.log(err);
        return res.status(500).send({ message: "server failed to load" });
    }
});

// Connect MongoDB
mongoose.connect(process.env.MONGO_URL)
    .then(() => console.log("connected to database"))
    .catch((err) => console.log(err));

// Assign port
const PORT = process.env.PORT || process.env.port || 3000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
