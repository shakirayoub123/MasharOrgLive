/* eslint-disable react/prop-types */
import { useEffect, useRef, useState } from "react";
import axios from "axios";
import toast, { Toaster } from "react-hot-toast";
import { Helmet } from "react-helmet-async";
import { Camera, Check, CheckCircle2, FileText, Loader2, Lock, Upload, X } from "lucide-react";
import SEO from "../components/SEO";
import logoMashar from "../assets/masharBlackFinal.svg";
import bannerImg from "../assets/mentor-profile-banner.jpg";

// Keep the keys in step with server/utils/mentorProfileFields.js.
const SECTIONS = [
    {
        title: "Professional information",
        fields: [
            { key: "name", label: "Full name", hint: "Name and preferred professional title", required: true, autoComplete: "name" },
            { key: "role", label: "Professional role", hint: "Current or most recent role and organization", required: true, autoComplete: "organization-title" },
            { key: "location", label: "Location", hint: "City and country" },
            { key: "linkedin", label: "LinkedIn profile", hint: "Link to your public profile", inputMode: "url" },
            { key: "email", label: "Email (internal use)", hint: "Your copy of this profile is sent here", required: true, type: "email", autoComplete: "email" },
            { key: "phone", label: "Mobile (internal use)", hint: "Include the country code", type: "tel", autoComplete: "tel" },
        ],
    },
    {
        title: "Professional overview",
        fields: [
            { key: "overview", label: "Professional overview", hint: "Write 60–80 words describing your leadership background, responsibilities, and the experience you bring to mentoring. Include only verified credentials and claims.", required: true, rows: 5, wide: true },
            { key: "lead", label: "Leadership experience", hint: "Years at senior level and scope of responsibility", rows: 3 },
            { key: "sectors", label: "Sectors and functions", hint: "Up to three sectors and three functional areas", rows: 3 },
            { key: "selected", label: "Selected experience", hint: "Two relevant roles, achievements or leadership transitions", rows: 3 },
            { key: "region", label: "Regional experience", hint: "Kuwait, other GCC markets and international experience", rows: 3 },
            { key: "qual", label: "Professional qualifications", hint: "Relevant qualifications, certifications and professional affiliations", rows: 2, wide: true },
        ],
    },
    {
        title: "Mentoring experience & approach",
        fields: [
            { key: "mentexp", label: "Previous mentoring experience", hint: "Formal or informal mentoring experience", rows: 3 },
            { key: "training", label: "Mentoring or coaching training", hint: "Relevant training or accreditation, if applicable", rows: 3 },
            { key: "approach", label: "Mentoring approach", hint: "How do you support reflection, learning and independent judgment?", rows: 3 },
            { key: "motivation", label: "Motivation (internal)", hint: "Why would you like to join Mashar’s mentor network?", rows: 3 },
        ],
    },
    {
        title: "Mentoring focus and participant fit",
        fields: [
            { key: "topics", label: "Primary mentoring topics", hint: "Choose up to four topics from the examples below or add your own, separated by commas. Examples: executive transition; succession readiness; strategic judgment; stakeholder relationships; leading transformation; knowledge transfer; women in leadership; family-business succession.", required: true, rows: 2, wide: true },
            { key: "fit", label: "Best suited participants", hint: "Role level, responsibilities and development needs you can support", rows: 2, wide: true },
        ],
    },
    {
        title: "Languages and delivery",
        fields: [
            { key: "languages", label: "Mentoring languages", hint: "Languages and professional working proficiency", required: true, rows: 2 },
            { key: "delivery", label: "Delivery options", hint: "Online, in person or hybrid; locations served", required: true, rows: 2 },
            { key: "availability", label: "Indicative availability (internal)", hint: "Earliest start and broad availability; subject to assignment confirmation", rows: 2 },
            { key: "capacity", label: "Capacity (internal)", hint: "Number of participants you can support" },
            { key: "conflicts", label: "Potential conflicts of interest (internal)", hint: "Disclose relevant conflicts, if any", rows: 2, wide: true },
        ],
    },
];

const DECLARATIONS = [
    "I confirm that the information provided is accurate and complete to the best of my knowledge.",
    "I am willing to participate in selection and onboarding and adhere to Mashar’s professional and ethical standards, including confidentiality and appropriate professional boundaries.",
    "I understand that inclusion and assignments are subject to evaluation, approval and suitability of match.",
];

const FIELDS = SECTIONS.flatMap((s) => s.fields);
const EMPTY = Object.fromEntries(FIELDS.map((f) => [f.key, ""]));
const DRAFT_KEY = "mashar-mentor-profile-draft";
const MAX_FILE_MB = 4;
const MAX_CREDENTIALS = 3;
const DOC_TYPES = ["pdf", "doc", "docx"];
const CREDENTIAL_TYPES = [...DOC_TYPES, "jpg", "jpeg", "png"];
const EMAIL_REGEX = /^[^\s@,;:<>()"\\]+@[^\s@,;:<>()"\\]+\.[a-zA-Z]{2,}$/;

const countWords = (text) => (text.trim() ? text.trim().split(/\s+/).length : 0);
const countTopics = (text) => text.split(/[;,\n]+/).filter((t) => t.trim()).length;
const toAccept = (types) => types.map((t) => `.${t}`).join(",");

function loadDraft() {
    try {
        const saved = JSON.parse(localStorage.getItem(DRAFT_KEY)) || {};
        return Object.fromEntries(
            FIELDS.map((f) => [f.key, typeof saved[f.key] === "string" ? saved[f.key] : ""])
        );
    } catch {
        return EMPTY;
    }
}

/** Crops the chosen picture to the portrait frame and returns it as a JPEG. */
async function cropPhoto(file) {
    const url = URL.createObjectURL(file);
    try {
        const image = new Image();
        image.src = url;
        await image.decode();
        const canvas = document.createElement("canvas");
        canvas.width = 600;
        canvas.height = 776;
        const scale = Math.max(canvas.width / image.width, canvas.height / image.height);
        const width = image.width * scale;
        const height = image.height * scale;
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#fff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(image, (canvas.width - width) / 2, (canvas.height - height) / 2, width, height);
        const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.9));
        if (!blob) throw new Error("Could not convert the photo");
        return blob;
    } finally {
        URL.revokeObjectURL(url);
    }
}

function checkFile(file, types) {
    if (!types.includes(file.name.split(".").pop().toLowerCase())) {
        return `"${file.name}" is not supported. Use ${types.join(", ").toUpperCase()}.`;
    }
    if (file.size > MAX_FILE_MB * 1024 * 1024) return `"${file.name}" is larger than ${MAX_FILE_MB} MB.`;
    return null;
}

function validate(form, declared, cv) {
    const errors = {};
    FIELDS.forEach((f) => {
        if (f.required && !form[f.key].trim()) errors[f.key] = `${f.label} is required.`;
    });
    if (!errors.email && !EMAIL_REGEX.test(form.email.trim())) {
        errors.email = "Enter a complete email address, like name@example.com.";
    }
    const words = countWords(form.overview);
    if (words && (words < 60 || words > 80)) errors.overview = `This has ${words} words. It should be 60–80.`;
    const topics = countTopics(form.topics);
    if (topics > 4) errors.topics = `You have listed ${topics} topics. Choose up to four.`;
    if (declared.includes(false)) errors.declarations = "Please accept all three declarations.";
    if (!cv) errors.cv = "Attach your CV or executive biography.";
    return errors;
}

/* ── Small building blocks ── */

const CARD = "bg-white rounded-3xl border border-gray-200/80 shadow-sm p-5 sm:p-8 lg:p-10";

function SectionTitle({ children }) {
    return (
        <h2 className="flex items-center gap-3 text-xl sm:text-2xl font-bold font-spartan text-[#0F1C80] mb-6">
            <span className="w-1 h-6 rounded-full bg-[#F39300] shrink-0" aria-hidden="true" />
            {children}
        </h2>
    );
}

function ErrorText({ id, children }) {
    if (!children) return null;
    return <span id={id} className="block text-xs text-red-600 mt-1.5">{children}</span>;
}

function Field({ field, value, error, onChange }) {
    const { key, label, hint, required, rows, wide, type = "text", ...inputProps } = field;
    const id = `mp-${key}`;
    const words = key === "overview" ? countWords(value) : 0;
    const shared = {
        id,
        name: key,
        value,
        dir: "auto",
        onChange: (e) => onChange(key, e.target.value),
        maxLength: rows ? 2000 : 200,
        "aria-required": required || undefined,
        "aria-invalid": Boolean(error),
        "aria-describedby": `${id}-hint${error ? ` ${id}-error` : ""}`,
        // 16px on phones stops iOS zooming in when a field is focused
        className: `w-full px-4 py-3 rounded-xl border text-base sm:text-sm text-[#1A1A1A] bg-white focus:outline-none focus:ring-2 transition-colors ${error
            ? "border-red-400 focus:ring-red-200"
            : "border-gray-200 focus:border-[#0F1C80] focus:ring-[#0F1C80]/20"}`,
    };

    return (
        <div className={`flex flex-col min-w-0 ${wide ? "md:col-span-2" : ""}`}>
            <label htmlFor={id} className="text-sm font-semibold text-[#0F1C80]">
                {label}{required && <span className="text-[#D97F00]" aria-hidden="true"> *</span>}
            </label>
            <span id={`${id}-hint`} className="text-xs leading-relaxed text-gray-500 mt-1 mb-2">{hint}</span>
            <div className="mt-auto">
                {rows
                    ? <textarea rows={rows} {...shared} className={`${shared.className} block resize-y leading-relaxed`} />
                    : <input type={type} {...inputProps} {...shared} />}
                {key === "overview" && (
                    <span className={`block text-right text-xs mt-1.5 ${words >= 60 && words <= 80 ? "text-emerald-700" : "text-gray-500"}`}>
                        {words} of 60–80 words
                    </span>
                )}
                <ErrorText id={`${id}-error`}>{error}</ErrorText>
            </div>
        </div>
    );
}

function FilePicker({ id, label, hint, required, multiple, types, files, disabled, error, onPick, onRemove }) {
    return (
        <div className="min-w-0">
            <p className="!text-sm font-semibold text-[#0F1C80]">
                {label}{required && <span className="text-[#D97F00]" aria-hidden="true"> *</span>}
            </p>
            <span id={`${id}-hint`} className="block text-xs leading-relaxed text-gray-500 mt-1 mb-2">{hint}</span>
            <label
                htmlFor={id}
                className={`flex items-center justify-center gap-2 w-full min-h-[52px] px-4 py-3 rounded-xl border-2 border-dashed text-sm font-semibold text-center transition-colors focus-within:ring-2 focus-within:ring-[#0F1C80]/30 ${disabled
                    ? "border-gray-200 text-gray-400 cursor-not-allowed"
                    : error
                        ? "border-red-400 text-red-700 cursor-pointer"
                        : "border-gray-300 text-[#0F1C80] hover:border-[#0F1C80] hover:bg-[#0F1C80]/5 cursor-pointer"}`}
            >
                <Upload size={17} className="shrink-0" aria-hidden="true" />
                {files.length && !multiple ? "Replace file" : multiple ? "Choose files" : "Choose file"}
                <input
                    id={id}
                    type="file"
                    aria-label={label}
                    aria-describedby={`${id}-hint${error ? ` ${id}-error` : ""}`}
                    aria-invalid={Boolean(error)}
                    accept={toAccept(types)}
                    multiple={multiple}
                    disabled={disabled}
                    className="sr-only"
                    onChange={(e) => {
                        onPick([...e.target.files]);
                        e.target.value = "";
                    }}
                />
            </label>
            <ErrorText id={`${id}-error`}>{error}</ErrorText>
            {files.length > 0 && (
                <ul className="mt-3 space-y-2">
                    {files.map((file, i) => (
                        <li key={`${file.name}-${i}`} className="flex items-center gap-2.5 pl-3 pr-1 py-1 rounded-xl bg-[#F8F9FC] border border-gray-100 text-sm text-gray-700">
                            <FileText size={16} className="shrink-0 text-[#0F1C80]" aria-hidden="true" />
                            <span className="truncate flex-1">{file.name}</span>
                            <button
                                type="button"
                                onClick={() => onRemove(i)}
                                aria-label={`Remove ${file.name}`}
                                className="w-9 h-9 shrink-0 flex items-center justify-center rounded-lg text-gray-500 hover:text-red-600 hover:bg-white"
                            >
                                <X size={16} />
                            </button>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

/* ── Page ── */

export default function MentorProfile() {
    const [form, setForm] = useState(loadDraft);
    const [declared, setDeclared] = useState(DECLARATIONS.map(() => false));
    const [photo, setPhoto] = useState(null); // { blob, url }
    const [cv, setCv] = useState(null);
    const [credentials, setCredentials] = useState([]);
    const [errors, setErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [result, setResult] = useState(null);
    const formRef = useRef(null);
    const honeypotRef = useRef(null);

    // Keep typed answers if the page is closed halfway. Files are not kept.
    useEffect(() => {
        if (result) return;
        try {
            localStorage.setItem(DRAFT_KEY, JSON.stringify(form));
        } catch {
            // Storage can be blocked; the form still works without a draft.
        }
    }, [form, result]);

    useEffect(() => () => {
        if (photo) URL.revokeObjectURL(photo.url);
    }, [photo]);

    const clearError = (key) =>
        setErrors((prev) => (prev[key] ? { ...prev, [key]: undefined } : prev));

    const setField = (key, value) => {
        setForm((prev) => ({ ...prev, [key]: value }));
        clearError(key);
    };

    const pickPhoto = async (e) => {
        const file = e.target.files[0];
        e.target.value = "";
        if (!file) return;
        try {
            const blob = await cropPhoto(file);
            setPhoto({ blob, url: URL.createObjectURL(blob) });
        } catch {
            toast.error("That file could not be read as a picture. Choose a JPG or PNG photo.");
        }
    };

    const pickCv = ([file]) => {
        if (!file) return;
        const problem = checkFile(file, DOC_TYPES);
        if (problem) return toast.error(problem);
        setCv(file);
        clearError("cv");
    };

    const pickCredentials = (files) => {
        const accepted = files.filter((file) => {
            const problem = checkFile(file, CREDENTIAL_TYPES);
            if (problem) toast.error(problem);
            return !problem;
        });
        if (credentials.length + accepted.length > MAX_CREDENTIALS) {
            toast.error(`You can attach up to ${MAX_CREDENTIALS} credentials.`);
        }
        setCredentials([...credentials, ...accepted].slice(0, MAX_CREDENTIALS));
    };

    const reset = () => {
        if (!window.confirm("Clear everything you have entered?")) return;
        setForm(EMPTY);
        setDeclared(DECLARATIONS.map(() => false));
        setPhoto(null);
        setCv(null);
        setCredentials([]);
        setErrors({});
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (submitting) return;

        const found = validate(form, declared, cv);
        setErrors(found);
        const count = Object.keys(found).length;
        if (count) {
            toast.error(count === 1 ? Object.values(found)[0] : `Please check ${count} highlighted items.`);
            // Wait for the error styling, then take the person to the first problem.
            requestAnimationFrame(() => {
                const first = formRef.current?.querySelector('[aria-invalid="true"]');
                first?.focus({ preventScroll: true });
                first?.scrollIntoView({ behavior: "smooth", block: "center" });
            });
            return;
        }

        const data = new FormData();
        Object.entries(form).forEach(([key, value]) => data.append(key, value));
        data.append("declarations", "true");
        data.append("website", honeypotRef.current?.value || "");
        if (photo) data.append("photo", photo.blob, "photo.jpg");
        data.append("cv", cv);
        credentials.forEach((file) => data.append("credentials", file));

        setSubmitting(true);
        try {
            const res = await axios.post("/api/mentor-profile", data);
            setResult({ ...res.data.data, email: form.email.trim() });
            try {
                localStorage.removeItem(DRAFT_KEY);
            } catch {
                // Nothing to clear when storage is blocked.
            }
            window.scrollTo({ top: 0, behavior: "smooth" });
        } catch (err) {
            toast.error(
                err.response?.data?.message ||
                (err.response?.status === 413
                    ? "Your files are too large to send. Please attach smaller files."
                    : "We could not send your application. Check your connection and try again."),
                { duration: 7000 }
            );
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="bg-[#F8FAFF] min-h-screen text-[#1A1A1A] font-poppins">
            <Toaster position="top-right" />
            <SEO
                title="Executive & Leadership Mentor Profile | Mashar"
                description="Complete your profile to join Mashar's Executive & Leadership Mentor Network."
            />
            {/* Shared by direct link, so keep it out of search results */}
            <Helmet><meta name="robots" content="noindex, nofollow" /></Helmet>

            <section className="relative bg-white border-b border-gray-100 overflow-hidden">
                <img
                    src={bannerImg}
                    alt="Mentors in conversation in front of the Kuwait skyline"
                    className="w-full h-40 sm:h-52 object-cover object-right md:absolute md:right-0 md:inset-y-0 md:h-full md:w-[58%]"
                />
                <div className="hidden md:block absolute inset-y-0 right-0 w-[58%] bg-gradient-to-r from-white via-white/40 to-transparent" aria-hidden="true" />
                <div className="relative max-w-6xl mx-auto px-5 sm:px-10 py-6 md:py-8 lg:py-10">
                    <div className="md:max-w-[50%]">
                        <img src={logoMashar} alt="Mashar" className="h-24 sm:h-28 lg:h-32 w-auto -ml-2 mb-4 md:mb-5" />
                        <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold font-spartan text-[#0F1C80] leading-[1.15]">
                            Executive &amp; Leadership{" "}
                            <span className="text-[#F39300]">Mentor Profile</span>
                        </h1>
                        <div className="w-14 h-1 rounded-full bg-[#F39300] my-4" aria-hidden="true" />
                        <p className="!text-lg font-medium text-gray-700 !leading-relaxed">
                            Your Experience. Their Growth. A&nbsp;Lasting&nbsp;Legacy.
                        </p>
                    </div>
                </div>
            </section>

            <div className="max-w-6xl mx-auto px-4 sm:px-10 py-8 sm:py-14">
                {result ? (
                    <section className={`${CARD} max-w-2xl mx-auto text-center`} role="status">
                        <CheckCircle2 size={52} className="mx-auto text-emerald-600 mb-5" aria-hidden="true" />
                        <h2 className="text-2xl sm:text-3xl font-bold font-spartan text-[#0F1C80]">
                            Your profile has been sent
                        </h2>
                        <p className="!text-base text-gray-600 !leading-relaxed mt-4">
                            Thank you for your interest in mentoring with Mashar. We will contact shortlisted mentors for evaluation.
                        </p>
                        <p className="!text-sm text-gray-600 !leading-relaxed mt-4 break-words">
                            {result.confirmationSent
                                ? <>A confirmation with a PDF copy is on its way to <strong>{result.email}</strong>. If you do not see it, check your spam folder.</>
                                : <>Mashar has your profile, but we could not email your copy to <strong>{result.email}</strong>. Contact info@mashar.org if you need one.</>}
                        </p>
                        <p className="inline-block mt-6 px-5 py-2.5 rounded-xl bg-[#F8F9FC] border border-gray-100 !text-sm !leading-normal text-gray-700">
                            Reference <strong className="text-[#0F1C80]">{result.reference}</strong>
                        </p>
                    </section>
                ) : (
                    <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-6">
                        <section className={`${CARD} flex flex-col-reverse sm:flex-row gap-6 sm:gap-10`}>
                            <div className="flex-1 min-w-0">
                                <p className="!text-sm sm:!text-base !leading-relaxed text-gray-700">
                                    Thank you for your interest in joining Mashar’s Executive &amp; Leadership Mentor Network. This form helps us understand your leadership experience, expertise and mentoring interests to identify meaningful mentoring matches.
                                </p>
                                <div className="mt-5 p-4 sm:p-5 rounded-2xl bg-[#F8F9FC] border border-gray-100">
                                    <h2 className="flex items-center gap-2 text-sm font-bold text-[#0F1C80]">
                                        <Lock size={15} className="text-[#F39300]" aria-hidden="true" />
                                        Confidentiality &amp; use of information
                                    </h2>
                                    <p className="!text-xs sm:!text-sm !leading-relaxed text-gray-600 mt-2">
                                        Your information will remain confidential and be used by Mashar for evaluation, selection, onboarding and matching. Only your approved professional profile will be shared externally, excluding personal contact details and internal information.
                                    </p>
                                </div>
                                <p className="!text-xs !leading-relaxed text-gray-500 mt-4">
                                    Fields marked <span className="text-[#D97F00]">*</span> are required. Your typed answers are saved in this browser until you submit.
                                </p>
                            </div>
                            <div className="w-32 sm:w-40 shrink-0">
                                <label className="relative flex flex-col items-center justify-center gap-2 w-full aspect-[600/776] rounded-2xl border-2 border-dashed border-gray-300 bg-[#F8F9FC] text-sm font-semibold text-[#0F1C80] overflow-hidden cursor-pointer hover:border-[#0F1C80] focus-within:ring-2 focus-within:ring-[#0F1C80]/30 transition-colors">
                                    {photo
                                        ? <img src={photo.url} alt="Your uploaded photo" className="absolute inset-0 w-full h-full object-cover" />
                                        : <><Camera size={24} aria-hidden="true" />Upload photo</>}
                                    <input type="file" accept="image/*" aria-label="Upload photo" onChange={pickPhoto} className="sr-only" />
                                </label>
                                {photo && (
                                    <button type="button" onClick={() => setPhoto(null)} className="block mx-auto mt-1 py-2 text-xs text-gray-600 underline hover:text-red-600">
                                        Remove photo
                                    </button>
                                )}
                            </div>
                        </section>

                        {SECTIONS.map((section) => (
                            <section key={section.title} className={CARD}>
                                <SectionTitle>{section.title}</SectionTitle>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-6">
                                    {section.fields.map((field) => (
                                        <Field key={field.key} field={field} value={form[field.key]} error={errors[field.key]} onChange={setField} />
                                    ))}
                                </div>
                            </section>
                        ))}

                        <section className={CARD}>
                            <SectionTitle>Supporting documents</SectionTitle>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <FilePicker
                                    id="mp-cv"
                                    label="CV or executive biography"
                                    hint={`PDF or Word, up to ${MAX_FILE_MB} MB`}
                                    required
                                    types={DOC_TYPES}
                                    files={cv ? [cv] : []}
                                    error={errors.cv}
                                    onPick={pickCv}
                                    onRemove={() => setCv(null)}
                                />
                                <FilePicker
                                    id="mp-credentials"
                                    label="Mentoring or coaching credentials"
                                    hint={`If applicable. Up to ${MAX_CREDENTIALS} files: PDF, Word, JPG or PNG, ${MAX_FILE_MB} MB each`}
                                    multiple
                                    types={CREDENTIAL_TYPES}
                                    files={credentials}
                                    disabled={credentials.length >= MAX_CREDENTIALS}
                                    onPick={pickCredentials}
                                    onRemove={(i) => setCredentials(credentials.filter((_, n) => n !== i))}
                                />
                            </div>
                        </section>

                        <section className={CARD}>
                            <SectionTitle>Professional declaration</SectionTitle>
                            <div className="space-y-2">
                                {DECLARATIONS.map((text, i) => (
                                    <label key={text} className="flex items-start gap-3.5 py-2 text-sm leading-relaxed text-gray-700 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={declared[i]}
                                            aria-invalid={Boolean(errors.declarations) && !declared[i]}
                                            onChange={(e) => {
                                                setDeclared(declared.map((v, n) => (n === i ? e.target.checked : v)));
                                                clearError("declarations");
                                            }}
                                            className="peer sr-only"
                                        />
                                        <span
                                            aria-hidden="true"
                                            className={`w-5 h-5 mt-0.5 shrink-0 rounded-md border-2 flex items-center justify-center transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-[#F39300] ${declared[i]
                                                ? "bg-[#0F1C80] border-[#0F1C80] text-white"
                                                : errors.declarations ? "border-red-400 bg-white" : "border-gray-300 bg-white"}`}
                                        >
                                            {declared[i] && <Check size={14} strokeWidth={3} />}
                                        </span>
                                        <span>{text}</span>
                                    </label>
                                ))}
                            </div>
                            <ErrorText>{errors.declarations}</ErrorText>
                        </section>

                        <section className={CARD}>
                            <SectionTitle>Submission &amp; next steps</SectionTitle>
                            <p className="!text-sm !leading-relaxed text-gray-600">
                                When you submit, your profile goes to Mashar and a PDF copy is emailed to you. Mashar will contact shortlisted mentors for evaluation and share the final professional profile for approval before external circulation.
                            </p>

                            {/* Hidden from people; bots tend to fill it in */}
                            <div className="absolute -left-[9999px]" aria-hidden="true">
                                <label>Website<input ref={honeypotRef} type="text" name="website" tabIndex={-1} autoComplete="off" /></label>
                            </div>

                            <div className="mt-7 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
                                <button
                                    type="button"
                                    onClick={reset}
                                    disabled={submitting}
                                    className="px-6 py-3.5 rounded-full text-sm font-semibold text-gray-600 hover:text-[#0F1C80] hover:bg-gray-50 transition-colors disabled:opacity-50"
                                >
                                    Reset form
                                </button>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    className="inline-flex items-center justify-center gap-2.5 px-9 py-3.5 rounded-full bg-[#0F1C80] hover:bg-[#15237F] text-white text-sm sm:text-base font-semibold shadow-md transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#F39300] disabled:opacity-60 disabled:cursor-wait"
                                >
                                    {submitting && <Loader2 size={18} className="animate-spin" aria-hidden="true" />}
                                    {submitting ? "Sending application…" : "Submit application"}
                                </button>
                            </div>
                        </section>
                    </form>
                )}
            </div>
        </div>
    );
}
