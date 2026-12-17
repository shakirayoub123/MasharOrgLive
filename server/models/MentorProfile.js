const mongoose = require("mongoose");

// Text answers only. The photo, CV and credentials are emailed, not stored.
const mentorProfileSchema = new mongoose.Schema({
    reference: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    email: { type: String, required: true },
    answers: { type: Map, of: String, required: true },
    adminEmailSent: { type: Boolean, default: false },
    applicantEmailSent: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model("MentorProfile", mentorProfileSchema);
