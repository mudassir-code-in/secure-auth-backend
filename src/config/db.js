const mongoose = require('mongoose');



async function connectDB() {
    try {

        await mongoose.connect(process.env.MONGO_URI);
        console.log('db was connected');

    } catch (err) {
        console.error(err);
    };
};


module.exports = connectDB;
