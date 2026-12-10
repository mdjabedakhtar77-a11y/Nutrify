const mongoose = require('mongoose');

const connectDb = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URL);
        console.log("Connected To Database");
    } catch (err) {
        console.log(err, "failed to connect With MongoDb");
    }
};

module.exports = connectDb;