const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, minlength: 1, maxlength: 150 },
  email: {
    type: String,
    require: true,
    match: [
      /^(([^<>()[\]\.,;:\s@\"]+(\.[^<>()[\]\.,;:\s@\"]+)*)|(\".+\"))@(([^<>()[\]\.,;:\s@\"]+\.)+[^<>()[\]\.,;:\s@\"]{2,})$/i,
      "Invalid email format",
    ],
  },
  password: { type: String, required: true },
  phoneNumber: {
    type: Number,
    required: false,
    match: [/^\+[1-9]\d{1,14}$/, "Phone number must be exactly 9 digits"],
  },
  age: { type: Number, required: false },
  role: {
    type: String,
    required: true,
    enum: ["Admin", "User", "Employee", "SA"],
  },
  isFirstLogin: { type: Boolean, default: true },
  address: { type: String, default: null },
  blockUntil: { type: Date, default: null },
  restaurants: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Restaurant",
      default: null,
    },
  ],
});

module.exports = mongoose.model("User", userSchema);
