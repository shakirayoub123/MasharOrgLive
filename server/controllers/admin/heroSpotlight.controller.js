const HeroSpotlight = require("../../models/HeroSpotlight");

exports.getAdminSpotlight = async (req, res) => {
    try {
        const doc = await HeroSpotlight.findOne().sort({ updatedAt: -1 }).lean();
        return res.status(200).json({ success: true, data: doc || null });
    } catch (err) {
        console.error("getAdminSpotlight error:", err);
        return res.status(500).json({ success: false, message: "Failed to load hero spotlight." });
    }
};

exports.upsertAdminSpotlight = async (req, res) => {
    try {
        const {
            isActive,
            badge,
            title,
            subtitle,
            ctaText,
            ctaLink,
            startAt,
            endAt,
            showCountdown,
            removeImage,
        } = req.body;

        let doc = await HeroSpotlight.findOne().sort({ updatedAt: -1 });
        if (!doc) doc = new HeroSpotlight();

        doc.isActive = isActive === true || isActive === "true";
        doc.badge = (badge || "New Program").trim();
        doc.title = (title || "").trim();
        doc.subtitle = (subtitle || "").trim();
        doc.ctaText = (ctaText || "Explore Program").trim();
        doc.ctaLink = (ctaLink || "/explorePrograms").trim();
        doc.startAt = startAt ? new Date(startAt) : null;
        doc.endAt = endAt ? new Date(endAt) : null;
        doc.showCountdown = showCountdown === true || showCountdown === "true";

        if (req.file) {
            doc.imageUrl = `/uploads/images/${req.file.filename}`;
        } else if (removeImage === true || removeImage === "true") {
            doc.imageUrl = "";
        }

        await doc.save();
        return res.status(200).json({ success: true, data: doc });
    } catch (err) {
        console.error("upsertAdminSpotlight error:", err);
        return res.status(500).json({ success: false, message: "Failed to save hero spotlight." });
    }
};

exports.getPublicSpotlight = async (req, res) => {
    try {
        const doc = await HeroSpotlight.findOne().sort({ updatedAt: -1 }).lean();
        if (!doc || !doc.isActive || !doc.title) {
            return res.status(200).json({ success: true, active: false, data: null });
        }

        const now = new Date();
        if (doc.startAt && now < new Date(doc.startAt)) {
            return res.status(200).json({ success: true, active: false, data: null });
        }
        if (doc.endAt && now > new Date(doc.endAt)) {
            return res.status(200).json({ success: true, active: false, data: null });
        }

        return res.status(200).json({ success: true, active: true, data: doc });
    } catch (err) {
        console.error("getPublicSpotlight error:", err);
        return res.status(500).json({ success: false, active: false, data: null });
    }
};
