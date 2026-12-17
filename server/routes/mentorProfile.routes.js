const express = require("express");
const { rateLimit, ipKeyGenerator } = require("express-rate-limit");
const uploadMentorProfile = require("../middlewares/uploadMentorProfile");
const controller = require("../controllers/mentorProfile.controller");

const router = express.Router();

// This public form sends email, so cap how often one visitor can post it.
const limiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 20,
    standardHeaders: true,
    legacyHeaders: false,
    // The app runs behind a proxy; the last entry is the one the proxy itself added.
    keyGenerator: (req) => {
        const forwarded = String(req.headers["x-forwarded-for"] || "").split(",").pop().trim();
        return ipKeyGenerator(forwarded || req.ip);
    },
    message: { success: false, message: "Too many submissions. Please try again in an hour." },
});

router.post("/", limiter, uploadMentorProfile, controller.submit);

module.exports = router;
