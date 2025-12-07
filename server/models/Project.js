const mongoose = require("mongoose");

const ProjectSchema = new mongoose.Schema({
  title: { type: String, required: true },
  shortDescription: { type: String, required: true },
  longDescription: { type: String },
  images: [{ type: String }],
  videoDemo: { type: String },
  technologies: [{ type: String }],
  startDate: { type: Date },
  endDate: { type: Date },
  liveLink: { type: String },
  codeLink: { type: String },
  tags: [{ type: mongoose.Schema.Types.ObjectId, ref: "Tag" }], // liên kết nhiều tag
  status: { type: String, enum: ["In Progress", "Completed", "On Hold"], default: "In Progress" },
}, { timestamps: true });

module.exports = mongoose.model("Project", ProjectSchema);
