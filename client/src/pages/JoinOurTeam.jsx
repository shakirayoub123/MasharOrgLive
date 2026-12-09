import React, { useState, useRef } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { CheckCircle2, ArrowRight, Globe, Mail, User, Briefcase, Link as LinkIcon } from "lucide-react";
import SEO from "../components/SEO";
import CurvedLine from "../assets/CurvedLine.png";
import teamPhoto from "../assets/MasharFullTeam.png";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;

const PRACTICE_AREAS = [
    { value: "Coaching", label: "Coaching" },
    { value: "Mentoring", label: "Mentoring" },
    { value: "Both", label: "Both" },
];

export default function JoinOurTeam() {
    const formRef = useRef(null);
    const [formData, setFormData] = useState({
        fullName: "",
        email: "",
        country: "",
        practiceArea: "",
        experienceSummary: "",
        linkedinOrWebsite: "",
    });
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [emailError, setEmailError] = useState("");

    const scrollToForm = () => {
        formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        if (name === "email" && emailError) setEmailError("");
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const trimmedEmail = formData.email.trim();

        if (!formData.fullName.trim()) {
            toast.error("Please enter your full name.");
            return;
        }
        if (!EMAIL_REGEX.test(trimmedEmail)) {
            setEmailError("Please enter a valid email address (e.g., name@example.com).");
            toast.error("Please enter a valid email address.");
            return;
        }
        if (!formData.country.trim()) {
            toast.error("Please enter your country.");
            return;
        }
        if (!formData.practiceArea) {
            toast.error("Please select your area of practice.");
            return;
        }
        if (!formData.experienceSummary.trim()) {
            toast.error("Please provide a brief summary of your experience.");
            return;
        }

        const nameParts = formData.fullName.trim().split(/\s+/);
        const firstName = nameParts[0];
        const lastName = nameParts.slice(1).join(" ");

        setSubmitting(true);
        try {
            await axios.post("/api/public/partner/request", {
                inquiryType: "join-team",
                partnershipType: "Coaching & Mentoring Network",
                roleInterest: formData.practiceArea,
                company: "Coaching & Mentoring Network",
                jobTitle: formData.practiceArea,
                firstName,
                lastName,
                email: trimmedEmail,
                region: formData.country.trim(),
                linkedin: formData.linkedinOrWebsite.trim(),
                experience: formData.experienceSummary.trim(),
                message: formData.experienceSummary.trim(),
            });

            setSubmitted(true);
            toast.success("Your interest has been submitted!");
        } catch (err) {
            toast.error(err?.response?.data?.message || "Something went wrong. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#F5F7FF] font-poppins text-gray-800">
            <SEO
                title="Join Our Network | Mashar"
                description="We welcome professional coaches and mentors who would like to bring their expertise to Mashar’s programs and client engagements."
            />

            {/* ================= HERO SECTION (Matching other pages) ================= */}
            <header className="relative h-[240px] sm:min-h-[400px] lg:min-h-[480px] flex flex-col justify-center items-center text-white text-center p-8">
                <div
                    className="absolute inset-0 bg-cover bg-center"
                    style={{ backgroundImage: `url(${teamPhoto})` }}
                >
                    <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/35 to-black/50" />
                </div>
                <div className="relative z-10 tracking-wider text-center px-4">
                    <h1 className="text-4xl sm:text-5xl lg:text-[68px] font-semibold tracking-[0.5px] font-spartan mb-3">
                        JOIN OUR NETWORK
                    </h1>
                    <p className="text-sm sm:text-base lg:text-lg font-poppins text-white/90 max-w-xl mx-auto">
                        For professional coaches and mentors
                    </p>
                </div>
            </header>

            {/* ================= INTRO + FORM SECTION ================= */}
            <section className="pt-12 sm:pt-16 pb-16 sm:pb-20 px-4 sm:px-8">
                <div className="max-w-4xl mx-auto text-center mb-10 sm:mb-12">
                    <h2 className="font-spartan font-medium text-[34px] sm:text-[42px] md:text-[48px] leading-[1.15] text-black">
                        Join the Mashar Coaching{" "}
                        <span className="inline-block">
                            and <span className="text-[#F39300]">Mentoring Network</span>
                        </span>
                    </h2>
                    <div className="flex justify-center mt-2 mb-6">
                        <img
                            src={CurvedLine}
                            alt="curve"
                            className="w-[180px] sm:w-[220px] xl:h-[15px]"
                        />
                    </div>

                    <p className="text-[15px] sm:text-[16.5px] text-gray-600 leading-[1.75] max-w-2xl mx-auto mb-7">
                        We welcome professional coaches and mentors who would like to bring their expertise to Mashar&rsquo;s programs and client engagements. Tell us about your practice and how you&rsquo;d like to contribute.
                    </p>

                    <button
                        type="button"
                        onClick={scrollToForm}
                        className="inline-flex items-center gap-2.5 bg-[#f39300] hover:bg-[#d97f00] text-white font-semibold text-[14px] sm:text-[15px] px-7 py-3.5 rounded-full shadow-md hover:shadow-lg transition-all duration-200 cursor-pointer"
                    >
                        <span>Express Your Interest</span>
                        <ArrowRight size={17} />
                    </button>
                </div>

                <div ref={formRef} id="network-form" className="max-w-2xl mx-auto scroll-mt-24">
                    {submitted ? (
                        <div className="bg-white border border-gray-200 rounded-3xl p-8 sm:p-12 text-center shadow-[0_10px_40px_rgba(15,28,128,0.06)]">
                            <div className="w-16 h-16 rounded-full bg-[#FFF9EB] border border-[#f39300]/30 text-[#f39300] flex items-center justify-center mx-auto mb-5">
                                <CheckCircle2 size={34} />
                            </div>
                            <h2 className="font-spartan font-bold text-2xl sm:text-3xl text-[#0F1C80] mb-3">
                                Thank You!
                            </h2>
                            <p className="text-[15px] sm:text-[16px] text-gray-600 leading-relaxed max-w-md mx-auto">
                                Thank you for your interest. We&rsquo;ll review your profile and get in touch if there&rsquo;s a suitable opportunity.
                            </p>
                        </div>
                    ) : (
                        <div className="bg-white border border-gray-200/80 rounded-3xl p-6 sm:p-10 shadow-[0_10px_40px_rgba(15,28,128,0.06)]">
                            <div className="mb-7">
                                <h2 className="font-spartan font-bold text-2xl sm:text-[28px] text-[#0F1C80] mb-1.5">
                                    Express Your Interest
                                </h2>
                                <p className="text-[13.5px] sm:text-[14px] text-gray-500">
                                    Share a few details about your background and practice.
                                </p>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-5">
                                {/* Full Name */}
                                <div>
                                    <label className="block text-[13px] font-semibold text-[#1e2554] mb-1.5">
                                        Full name <span className="text-[#f39300]">*</span>
                                    </label>
                                    <div className="relative">
                                        <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                                        <input
                                            type="text"
                                            name="fullName"
                                            required
                                            placeholder="Enter your full name"
                                            value={formData.fullName}
                                            onChange={handleChange}
                                            className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-300 focus:border-[#0F1C80] focus:ring-2 focus:ring-[#0F1C80]/15 outline-none text-[14px] transition-all"
                                        />
                                    </div>
                                </div>

                                {/* Email & Country */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                    <div>
                                        <label className="block text-[13px] font-semibold text-[#1e2554] mb-1.5">
                                            Email <span className="text-[#f39300]">*</span>
                                        </label>
                                        <div className="relative">
                                            <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                                            <input
                                                type="email"
                                                name="email"
                                                required
                                                pattern="[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}"
                                                title="Please enter a valid email address (e.g., name@example.com)"
                                                placeholder="name@example.com"
                                                value={formData.email}
                                                onChange={handleChange}
                                                className={`w-full pl-10 pr-4 py-3 rounded-xl border outline-none text-[14px] transition-all ${
                                                    emailError
                                                        ? "border-red-500 focus:ring-2 focus:ring-red-200"
                                                        : "border-gray-300 focus:border-[#0F1C80] focus:ring-2 focus:ring-[#0F1C80]/15"
                                                }`}
                                            />
                                        </div>
                                        {emailError && <p className="text-red-500 text-xs mt-1">{emailError}</p>}
                                    </div>

                                    <div>
                                        <label className="block text-[13px] font-semibold text-[#1e2554] mb-1.5">
                                            Country <span className="text-[#f39300]">*</span>
                                        </label>
                                        <div className="relative">
                                            <Globe size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                                            <input
                                                type="text"
                                                name="country"
                                                required
                                                placeholder="e.g., Kuwait, UAE, KSA"
                                                value={formData.country}
                                                onChange={handleChange}
                                                className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-300 focus:border-[#0F1C80] focus:ring-2 focus:ring-[#0F1C80]/15 outline-none text-[14px] transition-all"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Area of practice */}
                                <div>
                                    <label className="block text-[13px] font-semibold text-[#1e2554] mb-2">
                                        Area of practice <span className="text-[#f39300]">*</span>
                                    </label>
                                    <div className="grid grid-cols-3 gap-3">
                                        {PRACTICE_AREAS.map((area) => {
                                            const active = formData.practiceArea === area.value;
                                            return (
                                                <button
                                                    key={area.value}
                                                    type="button"
                                                    onClick={() => setFormData((prev) => ({ ...prev, practiceArea: area.value }))}
                                                    className={`py-2.5 px-3 rounded-xl border text-[13.5px] font-semibold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                                                        active
                                                            ? "bg-[#0F1C80] border-[#0F1C80] text-white shadow-sm"
                                                            : "bg-white border-gray-300 text-gray-700 hover:border-[#f39300] hover:bg-[#FFF9EB]"
                                                    }`}
                                                >
                                                    <Briefcase size={14} className={active ? "text-[#f39300]" : "text-gray-400"} />
                                                    <span>{area.label}</span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Brief summary of your experience */}
                                <div>
                                    <label className="block text-[13px] font-semibold text-[#1e2554] mb-1.5">
                                        Brief summary of your experience <span className="text-[#f39300]">*</span>
                                    </label>
                                    <textarea
                                        name="experienceSummary"
                                        rows={4}
                                        required
                                        placeholder="Tell us about your coaching/mentoring credentials, background, and how you’d like to contribute..."
                                        value={formData.experienceSummary}
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-[#0F1C80] focus:ring-2 focus:ring-[#0F1C80]/15 outline-none text-[14px] leading-relaxed transition-all resize-y"
                                    />
                                </div>

                                {/* LinkedIn profile or website (optional) */}
                                <div>
                                    <label className="block text-[13px] font-semibold text-[#1e2554] mb-1.5">
                                        LinkedIn profile or website <span className="text-gray-400 font-normal">(optional)</span>
                                    </label>
                                    <div className="relative">
                                        <LinkIcon size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                                        <input
                                            type="text"
                                            name="linkedinOrWebsite"
                                            placeholder="https://linkedin.com/in/... or your website"
                                            value={formData.linkedinOrWebsite}
                                            onChange={handleChange}
                                            className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-300 focus:border-[#0F1C80] focus:ring-2 focus:ring-[#0F1C80]/15 outline-none text-[14px] transition-all"
                                        />
                                    </div>
                                </div>

                                {/* Submit Button */}
                                <div className="pt-2">
                                    <button
                                        type="submit"
                                        disabled={submitting}
                                        className="w-full bg-[#f39300] hover:bg-[#d97f00] disabled:opacity-60 text-white font-semibold text-[15px] py-3.5 rounded-full shadow-sm hover:shadow-md transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer"
                                    >
                                        <span>{submitting ? "Submitting..." : "Submit Your Interest"}</span>
                                        {!submitting && <ArrowRight size={17} />}
                                    </button>
                                </div>
                            </form>
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}
