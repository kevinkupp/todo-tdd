const mongoose = require('mongoose');

async function connect() {
    try {
        await mongoose.connect(
            "mongodb://127.0.0.1:27017/tests",
        )
    } catch (err) {
        console.error('Error connecting to MongoDB:');
        console.error(err);
    }
}

module.exports = {
    connect
}