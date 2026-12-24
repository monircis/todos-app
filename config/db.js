const mongoose = require("mongoose");

// Connect to MongoDB using the address from the .env file
async function connectDB() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("Connected to MongoDB");
}

module.exports = connectDB;
