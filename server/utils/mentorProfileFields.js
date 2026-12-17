// Single source for the questions: validation, both emails and the PDF use this list.
// Keep the keys in step with client/src/pages/MentorProfile.jsx.
// `half` fields sit two to a row in the PDF.
const SECTIONS = [
    {
        title: "Professional information",
        fields: [
            { key: "name", label: "Full name", required: true, half: true, singleLine: true },
            { key: "role", label: "Professional role", required: true, half: true, singleLine: true },
            { key: "location", label: "Location", half: true, singleLine: true },
            { key: "linkedin", label: "LinkedIn profile", half: true, singleLine: true },
            { key: "email", label: "Email (internal use)", required: true, half: true, singleLine: true },
            { key: "phone", label: "Mobile (internal use)", half: true, singleLine: true },
        ],
    },
    {
        title: "Professional overview",
        fields: [
            { key: "overview", label: "Professional overview", required: true },
            { key: "lead", label: "Leadership experience", half: true },
            { key: "sectors", label: "Sectors and functions", half: true },
            { key: "selected", label: "Selected experience", half: true },
            { key: "region", label: "Regional experience", half: true },
            { key: "qual", label: "Professional qualifications" },
        ],
    },
    {
        title: "Mentoring experience & approach",
        newPage: true,
        fields: [
            { key: "mentexp", label: "Previous mentoring experience", half: true },
            { key: "training", label: "Mentoring or coaching training", half: true },
            { key: "approach", label: "Mentoring approach", half: true },
            { key: "motivation", label: "Motivation (internal)", half: true },
        ],
    },
    {
        title: "Mentoring focus and participant fit",
        fields: [
            { key: "topics", label: "Primary mentoring topics", required: true },
            { key: "fit", label: "Best suited participants" },
        ],
    },
    {
        title: "Languages and delivery",
        fields: [
            { key: "languages", label: "Mentoring languages", required: true, half: true },
            { key: "delivery", label: "Delivery options", required: true, half: true },
            { key: "availability", label: "Indicative availability (internal)", half: true },
            { key: "capacity", label: "Capacity (internal)", half: true, singleLine: true },
            { key: "conflicts", label: "Potential conflicts of interest (internal)" },
        ],
    },
];

const DECLARATIONS = [
    "I confirm that the information provided is accurate and complete to the best of my knowledge.",
    "I am willing to participate in selection and onboarding and adhere to Mashar’s professional and ethical standards, including confidentiality and appropriate professional boundaries.",
    "I understand that inclusion and assignments are subject to evaluation, approval and suitability of match.",
];

const FIELDS = SECTIONS.flatMap((section) => section.fields);
const MAX_SINGLE_LINE = 200;
const MAX_TEXT = 2000;
const EMAIL_REGEX = /^[^\s@,;:<>()"\\]+@[^\s@,;:<>()"\\]+\.[a-zA-Z]{2,}$/;

const countWords = (text) => (text.trim() ? text.trim().split(/\s+/).length : 0);
const countTopics = (text) => text.split(/[;,\n]+/).filter((t) => t.trim()).length;

/** Cleans the submitted body and returns { answers, errors }. */
function parseAnswers(body = {}) {
    const answers = {};
    const errors = [];

    for (const field of FIELDS) {
        const raw = typeof body[field.key] === "string" ? body[field.key] : "";
        const value = field.singleLine
            ? raw.replace(/\s+/g, " ").trim()
            : raw.replace(/\r\n?/g, "\n").replace(/\n{3,}/g, "\n\n").trim();
        const max = field.singleLine ? MAX_SINGLE_LINE : MAX_TEXT;

        if (field.required && !value) errors.push(`${field.label} is required.`);
        if (value.length > max) errors.push(`${field.label} must be ${max} characters or fewer.`);
        answers[field.key] = value;
    }

    if (answers.email && !EMAIL_REGEX.test(answers.email)) {
        errors.push("Please enter a valid email address.");
    }
    const words = countWords(answers.overview);
    if (words && (words < 60 || words > 80)) {
        errors.push(`Professional overview has ${words} words; it should be 60–80.`);
    }
    if (countTopics(answers.topics) > 4) {
        errors.push("Please choose up to four primary mentoring topics.");
    }
    if (body.declarations !== "true") {
        errors.push("Please accept all three declarations.");
    }

    return { answers, errors };
}

/** Sections with their answers filled in, ready for an email template or the PDF. */
const fillSections = (answers) =>
    SECTIONS.map(({ title, newPage, fields }) => ({
        title,
        newPage,
        fields: fields.map((f) => ({ label: f.label, half: f.half, value: answers[f.key] || "" })),
    }));

module.exports = { DECLARATIONS, parseAnswers, fillSections };
