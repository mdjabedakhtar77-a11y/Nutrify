const app = require('./app');
const connectDb = require('./config/db');
const ensureFoodsSeeded = require('./seedFoods');
require('dotenv').config();

const PORT = process.env.PORT || process.env.port || 3000;

const startServer = async () => {
    await connectDb();
    try {
        await ensureFoodsSeeded();
    } catch (err) {
        console.error('Food auto-seed skipped:', err.message);
    }
    app.listen(PORT, () => {
        console.log(`Server is Running on Port ${PORT}`);
    });
};

startServer();
