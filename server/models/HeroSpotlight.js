const mongoose = require("mongoose");

const heroSpotlightSchema = new mongoose.Schema(
    {
        isActive: { type: Boolean, default: false },
        badge: { type: String, default: "New at Mashar. Who leads after you?", trim: true },
        title: { type: String, default: "Executive Leadership Mentoring for Succession Planning", trim: true },
        programName: { type: String, default: "Choosing and Enabling Your Successor", trim: true },
        subtitle: { type: String, default: "Experienced Kuwait and GCC executives mentoring your next leaders through the real decisions of the role.", trim: true },
        ctaText: { type: String, default: "Request Program Details", trim: true },
        ctaLink: { type: String, default: "/explorePrograms#executive-mentoring", trim: true },
        secondaryCtaText: { type: String, default: "Talk to a Leadership Advisor", trim: true },
        orangeCard1Title: { type: String, default: "Choose. Prepare. Hand over.", trim: true },
        orangeCard1Subtitle: { type: String, default: "A clear path to confident succession", trim: true },
        orangeCard2Text: { type: String, default: "Successors ready to lead", trim: true },
        navyTag1: { type: String, default: "Executive-Level Mentors", trim: true },
        navyTag2: { type: String, default: "Confidential One-to-One Sessions", trim: true },
        navyTag3: { type: String, default: "Kuwait & GCC Expertise", trim: true },
        bottomCardLabel: { type: String, default: "Succession Mentoring", trim: true },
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
