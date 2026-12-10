const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const userModel = require('../Models/userSchema');


const Register = async (req, res) => {
    let user_cred = { ...req.body };
    if (!user_cred.password || typeof user_cred.password !== "string") {
        return res.status(400).send({ message: "Password is required" });
    }
    if (!user_cred.role) {
        user_cred.role = "user";
    }
    try {
        const hp = await bcrypt.hash(user_cred.password, 10);
        user_cred.password = hp;
        const createdUser = await userModel.create(user_cred);
        return res.status(201).send({
            message: "User created",
            user: {
                id: createdUser._id,
                name: createdUser.name,
                email: createdUser.email,
                role: createdUser.role
            }
        });
    }
    catch (error) {
        console.log(error);
        if (error.code === 11000) {
            return res.status(409).send({ message: "Email is already registered" });
        }
        if (error.name === "ValidationError") {
            const firstError = Object.values(error.errors)[0]?.message || "Validation failed";
            return res.status(400).send({ message: firstError });
        }
        return res.status(500).send({ message: "Failed to create user" });
    }
}


const Login = async (req, res) => {
    let user_cred = req.body;
    if (!user_cred?.email || !user_cred?.password) {
        return res.status(400).send({ message: "Email and password are required" });
    }
    try {
        let data = await userModel.findOne({ email: user_cred.email });
        const ipAddress = req.ip || "";
        const userAgent = req.get("user-agent") || "";

        if (!data) {
            return res.status(404).send({ message: "User not found" });
        }
        const success = await bcrypt.compare(user_cred.password, data.password);
        if (success) {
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
                (error, token) => {
                    if (error || !token) {
                        return res.status(500).send({ message: "Failed to generate token" });
                    }
                    return res.send({
                        message: "The login is successful",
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
        }
        else {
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
            return res.status(401).send({ message: "Invalid password" });
        }
    }
    catch (error) {
        console.log(error);
        return res.status(500).send({ message: "Server error during login" });
    }
};


module.exports = { Login, Register };