const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const savedItinerarySchema = new mongoose.Schema({
  title:         { type: String, required: true },
  location:      { type: String, default: "Global" },
  price:         { type: String, default: "4500" },
  summary:       { type: String, default: "" },
  aiItinerary:   { type: mongoose.Schema.Types.Mixed, default: null },
  savedAt:       { type: Date, default: Date.now }
});

const userSchema = new mongoose.Schema({
  name:             { type: String, required: true, trim: true },
  email:            { type: String, required: true, unique: true, lowercase: true, trim: true },
  password:         { type: String, required: true, minlength: 6 },
  phone:            { type: String, default: "" },
  role:             { type: String, enum: ["user", "admin"], default: "user" },
  savedItineraries: [savedItinerarySchema]
}, { timestamps: true });

userSchema.pre("save", async function(next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.matchPassword = function(entered) {
  return bcrypt.compare(entered, this.password);
};

module.exports = mongoose.model("User", userSchema);