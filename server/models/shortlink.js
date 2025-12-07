const mongoose = require("mongoose");

const ShortLinkSchema = new mongoose.Schema({
  title: { type: String },
  link: [{ type: String }],
  shortCode: { type: String, required: true, unique: true },
  content: { type: String, },
  password: { type: String },
  expireAt: { type: Date },
  maxViews: { type: Number },
  views: { type: Number, default: 0 },
  type: { type: String, enum: ["link", "text", "file"], required: true },
  createdAt: { type: Date, default: Date.now },
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  status: { type: String, enum: ["active", "expired", "deleted"], default: "active" },
}, { timestamps: true });

module.exports = mongoose.model("ShortLink", ShortLinkSchema);
