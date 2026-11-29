import React, { useState, useRef } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { CheckCircle2, ArrowRight, Building2, User, Mail, Globe } from "lucide-react";
import SEO from "../components/SEO";
import CurvedLine from "../assets/CurvedLine.png";
import heroPartner from "../assets/OurSignoffice.png";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}$/;

export default function BecomePartner() {
    const formRef = useRef(null);
    const [formData, setFormData] = useState({
        organizationName: "",
        contactName: "",
        workEmail: "",
        countryOrMarket: "",
        collaborationIdea: "",
    });
    const [submitting, setSubmitting] = useState(false);
    const [submitted, setSubmitted] = useState(false);
    const [emailError, setEmailError] = useState("");

    const scrollToForm = () => {
        formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        if (name === "workEmail" && emailError) setEmailError("");
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const trimmedEmail = formData.workEmail.trim();

        if (!formData.organizationName.trim()) {
            toast.error("Please enter your organization name.");
            return;
        }
        if (!formData.contactName.trim()) {
            toast.error("Please enter your contact name.");
            return;
        }
        if (!EMAIL_REGEX.test(trimmedEmail)) {
            setEmailError("Please enter a valid work email address (e.g., name@company.com).");
            toast.error("Please enter a valid work email address.");
            return;
        }
        if (!formData.countryOrMarket.trim()) {
            toast.error("Please enter your country or market.");
            return;
        }
        if (!formData.collaborationIdea.trim()) {
            toast.error("Please tell us how your organization would like to work with Mashar.");
            return;
        }

        const nameParts = formData.contactName.trim().split(/\s+/);
        const firstName = nameParts[0];
        const lastName = nameParts.slice(1).join(" ");

        setSubmitting(true);
        try {
            await axios.post("/api/public/partner/request", {
                inquiryType: "partner",
                partnershipType: "Strategic Partnership",
                company: formData.organizationName.trim(),
                firstName,
                lastName,
                email: trimmedEmail,
                region: formData.countryOrMarket.trim(),
                message: formData.collaborationIdea.trim(),
            });

            setSubmitted(true);
            toast.success("Partnership enquiry sent successfully!");
        } catch (err) {
            toast.error(err?.response?.data?.message || "Something went wrong. Please try again.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#F5F7FF] font-poppins text-gray-800">
            <SEO
                title="Become a Partner | Mashar"
                description="As Mashar expands into new markets, we invite organizations in coaching, mentoring, and leadership development to partner with us."
            />

            {/* ================= HERO SECTION (Matching other pages) ================= */}
            <header className="relative h-[240px] sm:min-h-[400px] lg:min-h-[480px] flex flex-col justify-center items-center text-white text-center p-8">
                <div
                    className="absolute inset-0 bg-cover bg-top"
                    style={{ backgroundImage: `url(${heroPartner})` }}
                >
                    <div className="absolute inset-0 bg-gradient-to-b from-black/45 via-black/35 to-black/50" />
                </div>
                <div className="relative z-10 tracking-wider text-center px-4">
                    <h1 className="text-4xl sm:text-5xl lg:text-[68px] font-semibold tracking-[0.5px] font-spartan mb-3">
                        BECOME A PARTNER
                    </h1>
                    <p className="text-sm sm:text-base lg:text-lg font-poppins text-white/90 max-w-xl mx-auto">
                        For organizations in new markets
                    </p>
                </div>
            </header>

            {/* ================= INTRO + FORM SECTION ================= */}
            <section className="pt-12 sm:pt-16 pb-16 sm:pb-20 px-4 sm:px-8">
                <div className="max-w-4xl mx-auto text-center mb-10 sm:mb-12">
                    <h2 className="text-3xl md:text-5xl lg:text-5xl font-spartan font-medium leading-tight text-[#0F1C80] mb-6">
                        Partner With{" "}
                        <span className="relative inline-block text-[#f39300] pb-4">
                            Mashar
                            <img
                                src={CurvedLine}
                                alt=""
                                className="absolute left-1/2 -translate-x-1/2 bottom-0 w-[200px] md:w-[240px] pointer-events-none"
                            />
                        </span>
                    </h2>

                    <p className="text-[15px] sm:text-[16.5px] text-gray-600 leading-[1.75] max-w-2xl mx-auto mb-7">
                        As Mashar expands into new markets, we invite organizations in coaching, mentoring, and leadership development to bring our programs to their market, use our team assessments, or develop a local initiative with us.
                    </p>

                    <button
                        type="button"
                        onClick={scrollToForm}
                        className="inline-flex items-center gap-2.5 bg-[#f39300] hover:bg-[#d97f00] text-white font-semibold text-[14px] sm:text-[15px] px-7 py-3.5 rounded-full shadow-md hover:shadow-lg transition-all duration-200 cursor-pointer"
                    >
                        <span>Discuss a Partnership</span>
                        <ArrowRight size={17} />
                    </button>
                </div>

                <div ref={formRef} id="partner-form" className="max-w-2xl mx-auto scroll-mt-24">
                    {submitted ? (
                        <div className="bg-white border border-gray-200 rounded-3xl p-8 sm:p-12 text-center shadow-[0_10px_40px_rgba(15,28,128,0.06)]">
                            <div className="w-16 h-16 rounded-full bg-[#FFF9EB] border border-[#f39300]/30 text-[#f39300] flex items-center justify-center mx-auto mb-5">
                                <CheckCircle2 size={34} />
                            </div>
                            <h3 className="font-spartan font-bold text-2xl sm:text-3xl text-[#0F1C80] mb-3">
                                Thank You!
                            </h3>
                            <p className="text-[15px] sm:text-[16px] text-gray-600 leading-relaxed max-w-md mx-auto">
                                Thank you for reaching out. We&rsquo;ll be in touch to explore your idea.
                            </p>
                        </div>
                    ) : (
                        <div className="bg-white border border-gray-200/80 rounded-3xl p-6 sm:p-10 shadow-[0_10px_40px_rgba(15,28,128,0.06)]">
                            <div className="mb-7">
                                <h3 className="font-spartan font-bold text-2xl sm:text-[28px] text-[#0F1C80] mb-1.5">
                                    Discuss a Partnership
                                </h3>
                                <p className="text-[13.5px] sm:text-[14px] text-gray-500">
                                    Tell us about your organization and how we can collaborate.
                                </p>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-5">
                                {/* Organization name & Contact name */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                    <div>
                                        <label className="block text-[13px] font-semibold text-[#1e2554] mb-1.5">
                                            Organization name <span className="text-[#f39300]">*</span>
                                        </label>
                                        <div className="relative">
                                            <Building2 size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                                            <input
                                                type="text"
                                                name="organizationName"
                                                required
                                                placeholder="Enter organization name"
                                                value={formData.organizationName}
                                                onChange={handleChange}
                                                className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-300 focus:border-[#0F1C80] focus:ring-2 focus:ring-[#0F1C80]/15 outline-none text-[14px] transition-all"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-[13px] font-semibold text-[#1e2554] mb-1.5">
                                            Contact name <span className="text-[#f39300]">*</span>
                                        </label>
                                        <div className="relative">
                                            <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                                            <input
                                                type="text"
                                                name="contactName"
                                                required
                                                placeholder="Enter your full name"
                                                value={formData.contactName}
                                                onChange={handleChange}
                                                className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-300 focus:border-[#0F1C80] focus:ring-2 focus:ring-[#0F1C80]/15 outline-none text-[14px] transition-all"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Work email & Country or market */}
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                                    <div>
                                        <label className="block text-[13px] font-semibold text-[#1e2554] mb-1.5">
                                            Work email <span className="text-[#f39300]">*</span>
                                        </label>
                                        <div className="relative">
                                            <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                                            <input
                                                type="email"
                                                name="workEmail"
                                                required
                                                pattern="[^\s@]+@[^\s@]+\.[a-zA-Z]{2,}"
                                                title="Please enter a valid work email address (e.g., name@company.com)"
                                                placeholder="name@company.com"
                                                value={formData.workEmail}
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
                                            Country or market <span className="text-[#f39300]">*</span>
                                        </label>
                                        <div className="relative">
                                            <Globe size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
                                            <input
                                                type="text"
                                                name="countryOrMarket"
                                                required
                                                placeholder="e.g., Saudi Arabia, UAE, Europe"
                                                value={formData.countryOrMarket}
                                                onChange={handleChange}
                                                className="w-full pl-10 pr-4 py-3 rounded-xl border border-gray-300 focus:border-[#0F1C80] focus:ring-2 focus:ring-[#0F1C80]/15 outline-none text-[14px] transition-all"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* How would your organization like to work with Mashar? */}
                                <div>
                                    <label className="block text-[13px] font-semibold text-[#1e2554] mb-1.5">
                                        How would your organization like to work with Mashar? <span className="text-[#f39300]">*</span>
                                    </label>
                                    <textarea
                                        name="collaborationIdea"
                                        rows={4}
                                        required
                                        placeholder="Share your interest in bringing our programs to your market, using team assessments, or developing a local initiative..."
                                        value={formData.collaborationIdea}
                                        onChange={handleChange}
                                        className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:border-[#0F1C80] focus:ring-2 focus:ring-[#0F1C80]/15 outline-none text-[14px] leading-relaxed transition-all resize-y"
                                    />
                                </div>

                                {/* Submit Button */}
                                <div className="pt-2">
                                    <button
                                        type="submit"
                                        disabled={submitting}
                                        className="w-full bg-[#f39300] hover:bg-[#d97f00] disabled:opacity-60 text-white font-semibold text-[15px] py-3.5 rounded-full shadow-sm hover:shadow-md transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer"
                                    >
                                        <span>{submitting ? "Sending..." : "Send Partnership Enquiry"}</span>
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
