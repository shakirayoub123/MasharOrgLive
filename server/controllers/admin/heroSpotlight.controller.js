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
            programName,
            subtitle,
            ctaText,
            ctaLink,
            secondaryCtaText,
            orangeCard1Title,
            orangeCard1Subtitle,
            orangeCard2Text,
            navyTag1,
            navyTag2,
            navyTag3,
            bottomCardLabel,
            startAt,
            endAt,
            showCountdown,
            removeImage,
        } = req.body;

        let doc = await HeroSpotlight.findOne().sort({ updatedAt: -1 });
        if (!doc) doc = new HeroSpotlight();

        doc.isActive = isActive === true || isActive === "true";
        doc.badge = (badge || "New at Mashar. Who leads after you?").trim();
        doc.title = (title || "").trim();
        doc.programName = (programName || "Choosing and Enabling Your Successor").trim();
        doc.subtitle = (subtitle || "").trim();
        doc.ctaText = (ctaText || "Request Program Details").trim();
        doc.ctaLink = (ctaLink || "/explorePrograms").trim();
        doc.secondaryCtaText = (secondaryCtaText || "Talk to a Leadership Advisor").trim();
        doc.orangeCard1Title = (orangeCard1Title || "Choose. Prepare. Hand over.").trim();
        doc.orangeCard1Subtitle = (orangeCard1Subtitle || "A clear path to confident succession").trim();
        doc.orangeCard2Text = (orangeCard2Text || "Successors ready to lead").trim();
        doc.navyTag1 = (navyTag1 || "Executive-Level Mentors").trim();
        doc.navyTag2 = (navyTag2 || "Confidential One-to-One Sessions").trim();
        doc.navyTag3 = (navyTag3 || "Kuwait & GCC Expertise").trim();
        doc.bottomCardLabel = (bottomCardLabel || "Succession Mentoring").trim();
        doc.startAt = startAt ? new Date(startAt) : null;
        doc.endAt = endAt ? new Date(endAt) : null;
        doc.showCountdown = showCountdown === true || showCountdown === "true";

        let keptImages = [];
        if (req.body.existingImages) {
            try {
                const parsed = JSON.parse(req.body.existingImages);
                if (Array.isArray(parsed)) keptImages = parsed.filter(Boolean);
            } catch {
                keptImages = [];
            }
        }

        const uploadedFiles = Array.isArray(req.files?.image)
            ? req.files.image.map((f) => `/uploads/images/${f.filename}`)
            : Array.isArray(req.files)
            ? req.files.map((f) => `/uploads/images/${f.filename}`)
            : req.file
            ? [`/uploads/images/${req.file.filename}`]
            : [];

        if (removeImage === true || removeImage === "true") {
            doc.images = uploadedFiles;
        } else if (req.body.existingImages !== undefined || uploadedFiles.length > 0) {
            doc.images = [...keptImages, ...uploadedFiles];
        }
        doc.imageUrl = doc.images[0] || "";

        const bannerFile = req.files?.cover_image?.[0];
        if (bannerFile) {
            doc.bannerImage = `/uploads/images/${bannerFile.filename}`;
        } else if (req.body.removeBanner === true || req.body.removeBanner === "true") {
            doc.bannerImage = "";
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
