const multer = require("multer");

// Kept in memory: files are attached to the admin email and never written to disk.
const upload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: 4 * 1024 * 1024, files: 5, fieldSize: 20 * 1024 },
}).fields([
    { name: "photo", maxCount: 1 },
    { name: "cv", maxCount: 1 },
    { name: "credentials", maxCount: 3 },
]);

const SIGNATURES = {
    pdf: [0x25, 0x50, 0x44, 0x46],
    docx: [0x50, 0x4b, 0x03, 0x04],
    doc: [0xd0, 0xcf, 0x11, 0xe0],
    jpg: [0xff, 0xd8, 0xff],
    jpeg: [0xff, 0xd8, 0xff],
    png: [0x89, 0x50, 0x4e, 0x47],
};
const ALLOWED = {
    photo: ["jpg", "jpeg"], // the page converts every photo to JPEG
    cv: ["pdf", "doc", "docx"],
    credentials: ["pdf", "doc", "docx", "jpg", "jpeg", "png"],
};
const LABELS = { photo: "Photo", cv: "CV", credentials: "Credentials" };

// Check the file's content as well as its extension.
const isAllowed = (file) => {
    const ext = file.originalname.split(".").pop().toLowerCase();
    if (!ALLOWED[file.fieldname].includes(ext)) return false;
    const signature = Buffer.from(SIGNATURES[ext]);
    return file.buffer.subarray(0, signature.length).equals(signature);
};

const TOO_MANY = "You can attach one photo, one CV and up to three credentials.";
const UPLOAD_ERRORS = {
    LIMIT_FILE_SIZE: "Each file must be 4 MB or smaller.",
    LIMIT_UNEXPECTED_FILE: TOO_MANY,
    LIMIT_FILE_COUNT: TOO_MANY,
};

module.exports = (req, res, next) => {
    upload(req, res, (err) => {
        if (err) {
            return res.status(400).json({
                success: false,
                message: UPLOAD_ERRORS[err.code] || "The form could not be read. Please try again.",
            });
        }
        for (const file of Object.values(req.files || {}).flat()) {
            // Browsers send UTF-8 names, which multer reads as latin1.
            file.originalname = Buffer.from(file.originalname, "latin1").toString("utf8");
            if (!isAllowed(file)) {
                return res.status(400).json({
                    success: false,
                    message: `${LABELS[file.fieldname]}: "${file.originalname}" is not a supported file type.`,
                });
            }
        }
        next();
    });
};
