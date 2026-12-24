const mongoose = require("mongoose");

// One document per person who logged in with Google
const userSchema = new mongoose.Schema({
  googleId: { type: String, required: true, unique: true },
  name: String,
  email: String,
  picture: String,
});

module.exports = mongoose.model("User", userSchema);
