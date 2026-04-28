// import mongoose
const mongoose = require("mongoose");

// define schema
const userSchema = new mongoose.Schema({
  email: String,
  password: String
});

// export model
module.exports = mongoose.model("User", userSchema);