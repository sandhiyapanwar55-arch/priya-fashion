const mongoose = require("mongoose");

mongoose.connection.on("disconnected", () => console.warn("MongoDB disconnected"));
mongoose.connection.on("reconnected", () => console.info("MongoDB reconnected"));

async function dbconnection() {
    const uri = process.env.MONGODB_URI?.trim();
    if (!uri) throw new Error("Set MONGODB_URI in the backend .env file");

    try {
        await mongoose.connect(uri, { serverSelectionTimeoutMS: 5000 });
    } catch (error) {
        const code = error.codeName || error.code || error.name;
        throw new Error(`MongoDB connection failed (${code}). Check MONGODB_URI and ensure MongoDB is running.`);
    }

    console.info(`Connected to MongoDB database "${mongoose.connection.name}"`);
}

module.exports = dbconnection;
