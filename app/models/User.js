const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  username: String,
  email: String,
  password: String,
  role: { type: String, enum: ["admin", "author", "reader"], default: "reader" },
  savedArticles: [{ type: mongoose.Schema.Types.ObjectId, ref: "Article" }],
  refreshToken: { type: String }, // ✅ store refresh token
  isDeleted: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model("User", userSchema);
