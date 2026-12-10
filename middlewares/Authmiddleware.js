const jwt = require('jsonwebtoken');


const middleware = (req, res, next) => {
    let auth = req.headers.authorization;
    if (!auth) {
        return res.status(401).send({ message: "not auth" });
    }

    let token = auth.split(" ")[1];
    if (!token) {
        return res.status(401).send({ message: "Invalid Authorization" });
    }

    jwt.verify(token, process.env.secret_key, (error, decoded) => {
        if (decoded) {
            req.user = decoded;
            return next();
        }
        return res.status(401).send({ message: "Invalid Token" });
    });
};

const adminMiddleware = (req, res, next) => {
    if (req.user?.role !== "admin") {
        return res.status(403).send({ message: "only admin is allowed" });
    }
    next();
};

middleware.middleware = middleware;
middleware.adminMiddleware = adminMiddleware;

module.exports = middleware;
