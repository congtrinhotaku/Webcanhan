const mongoose = require("mongoose");

const TagSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true }, // Ví dụ: "Web", "AI", "Mobile"
}, { timestamps: true });

module.exports = mongoose.model("Tag", TagSchema);
