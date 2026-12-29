const mongoose = require("mongoose");

const heroSpotlightSchema = new mongoose.Schema(
    {
        isActive: { type: Boolean, default: false },
        badge: { type: String, default: "New Program", trim: true },
        title: { type: String, default: "", trim: true },
        subtitle: { type: String, default: "", trim: true },
        ctaText: { type: String, default: "Explore Program", trim: true },
        ctaLink: { type: String, default: "/explorePrograms#executive-mentoring", trim: true },
        imageUrl: { type: String, default: "" },
        images: { type: [String], default: [] },
        bannerImage: { type: String, default: "" },
        startAt: { type: Date, default: null },
        endAt: { type: Date, default: null },
        showCountdown: { type: Boolean, default: true },
    },
    { timestamps: true }
);

module.exports = mongoose.model("HeroSpotlight", heroSpotlightSchema);
