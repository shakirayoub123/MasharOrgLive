const crypto = require("crypto");
const MentorProfile = require("../models/MentorProfile");
const { sendMail } = require("../helpers");
const { parseAnswers, fillSections } = require("../utils/mentorProfileFields");
const { buildMentorProfilePdf } = require("../utils/mentorProfilePdf");

// One address, or several separated by commas.
const adminRecipients = () => process.env.MENTOR_PROFILE_ADMIN_EMAIL || "elise@mashar.org";

const safeFileName = (name) => name.replace(/[^\p{L}\p{M}\p{N} ._-]/gu, "").slice(0, 60).trim();

exports.submit = async (req, res) => {
    try {
        // Hidden field that people never see; only bots fill it in.
        if (req.body?.website) {
            return res.status(400).json({ success: false, message: "Submission rejected." });
        }

        const { answers, errors } = parseAnswers(req.body);
        const photo = req.files?.photo?.[0];
        const cv = req.files?.cv?.[0];
        const credentials = req.files?.credentials || [];
        if (!cv) errors.push("Please attach your CV or executive biography.");
        if (errors.length) {
            return res.status(400).json({ success: false, message: errors[0], errors });
        }

        const now = new Date();
        const reference = `MP-${now.toISOString().slice(0, 10).replace(/-/g, "")}-${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
        const submittedAt = `${now.toLocaleString("en-GB", {
            dateStyle: "long", timeStyle: "short", timeZone: "Asia/Kuwait",
        })} (Kuwait)`;

        const pdf = await buildMentorProfilePdf({ answers, photo: photo?.buffer, reference, submittedAt });
        const profile = await MentorProfile.create({
            reference, name: answers.name, email: answers.email, answers,
        });

        const pdfAttachment = {
            filename: `Mashar Mentor Profile - ${safeFileName(answers.name) || reference}.pdf`,
            content: pdf,
            contentType: "application/pdf",
        };
        const view = {
            name: answers.name,
            role: answers.role || "",
            location: answers.location || "",
            email: answers.email,
            phone: answers.phone || "",
            linkedin: answers.linkedin || "",
            reference,
            submittedAt,
            sections: fillSections(answers),
        };
        const documents = [cv, ...credentials];

        // Admin first: the applicant is only told "received" once Mashar really has it.
        try {
            await sendMail(
                adminRecipients(),
                `Executive Mentor Network | New Profile Received – ${answers.name}`,
                "mentor_profile_admin",
                { ...view, documents: [pdfAttachment.filename, ...documents.map((f) => f.originalname)] },
                {
                    replyTo: answers.email,
                    attachments: [
                        pdfAttachment,
                        ...documents.map((f) => ({ filename: f.originalname, content: f.buffer })),
                    ],
                }
            );
        } catch (err) {
            console.error(`Mentor profile ${reference}: admin email failed:`, err.message);
            return res.status(502).json({
                success: false,
                message: "We could not deliver your application just now. Your answers are still here, so please try again in a few minutes.",
            });
        }
        profile.adminEmailSent = true;

        try {
            await sendMail(
                answers.email,
                "Mashar Executive & Leadership Mentor Network | Profile Acknowledgment",
                "mentor_profile_applicant",
                view,
                { attachments: [pdfAttachment] }
            );
            profile.applicantEmailSent = true;
        } catch (err) {
            console.error(`Mentor profile ${reference}: applicant email failed:`, err.message);
        }

        // Mashar has the application by now, so a failed status update must not look like a failed submission.
        await profile.save().catch((err) =>
            console.error(`Mentor profile ${reference}: status not saved:`, err.message)
        );

        return res.status(201).json({
            success: true,
            data: { reference, confirmationSent: profile.applicantEmailSent },
        });
    } catch (err) {
        console.error("Mentor profile submission failed:", err);
        return res.status(500).json({ success: false, message: "Something went wrong. Please try again." });
    }
};
