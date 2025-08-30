// src/models/job.js
const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema({
  title: { type: String, required: true },
  company: { type: String, required: true },
  location: { type: String },
  description: { type: String },
  skills: [{ type: String }], // Array of skills (e.g., ["Python", "JavaScript"])
  jobType: {
    type: String,
    enum: ["fulltime", "parttime", "internship", "contract"],
  },
  salary: { type: String }, // e.g., "$80,000 - $100,000"
  jobUrl: { type: String, required: true, unique: true }, // Unique identifier
  datePosted: { type: Date, required: true },
  applicationDeadline: { type: Date }, // Optional deadline
  expiresAt: { type: Date, required: true, index: { expires: "0s" } }, // TTL index for auto-deletion
  source: {
    type: String,
    required: true,
    enum: ["Indeed", "LinkedIn", "Glassdoor", "Naukri"],
  },
});

module.exports = mongoose.model("Job", jobSchema);
