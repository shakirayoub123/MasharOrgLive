const authRoutes = require("./auth.routes");
const alumniRoutes = require("./alumni.routes");
const adminRoutes = require("./admin.routes");
const subscriberRoutes = require("./subscriber.routes");
const footerNewsletterRoutes = require("./footerNewsletter.routes");
const discoveryRoutes = require("./discovery.routes");
const publicRoutes = require("./public.routes");
const mentorProfileRoutes = require("./mentorProfile.routes");

module.exports = (app) => {
    app.use("/api/auth", authRoutes);
    app.use("/api/alumni", alumniRoutes);
    app.use("/api/admin", adminRoutes);
    app.use("/api/subscribers", subscriberRoutes);
    app.use("/api/footer-newsletter", footerNewsletterRoutes);
    app.use("/api/discovery", discoveryRoutes);
    app.use("/api/public", publicRoutes);          // ← no auth, public website
    app.use("/api/mentor-profile", mentorProfileRoutes);
    app.use("/api/v1/admin", adminRoutes);           // legacy support
};