const app = require('./app');
const connectDb = require('./config/db')
require('dotenv').config();

const startServer = () => {
    connectDb();
    app.listen(process.env.PORT, () => {
        console.log(`Server is Running on Port ${process.env.PORT}`)
    })
}

startServer()