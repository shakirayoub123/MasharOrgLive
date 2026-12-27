import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { Clock, ArrowRight, Users, ShieldCheck, TrendingUp, Calendar, Rocket } from "lucide-react";
import { resolveAssetUrl } from "../utils/baseUrl";
import fallbackCourseImg from "../assets/NewCourse.png";

function getRemaining(endAt) {
    if (!endAt) return null;
    const diff = new Date(endAt).getTime() - Date.now();
    if (diff <= 0) return null;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);
    return { days, hours, mins, secs };
}

function splitTitle(title = "") {
    const words = title.trim().split(/\s+/);
    if (words.length <= 2) return { first: title, second: "" };
    const splitIdx = Math.ceil(words.length / 2);
    return {
        first: words.slice(0, splitIdx).join(" "),
        second: words.slice(splitIdx).join(" "),
    };
}

export default function HeroSpotlightBanner({ onActiveChange }) {
    const navigate = useNavigate();
    const [spotlight, setSpotlight] = useState(null);
    const [remaining, setRemaining] = useState(null);

    useEffect(() => {
        let mounted = true;
        axios
            .get("/api/public/hero-spotlight")
            .then((res) => {
                if (mounted && res?.data?.active && res?.data?.data) {
                    setSpotlight(res.data.data);
                    onActiveChange?.(true);
                    if (res.data.data.endAt) {
                        setRemaining(getRemaining(res.data.data.endAt));
                    }
                } else if (mounted) {
                    onActiveChange?.(false);
                }
            })
            .catch(() => {
                // Silent fail so homepage never breaks
            });
        return () => {
            mounted = false;
        };
    }, []);

    useEffect(() => {
        if (!spotlight?.endAt) return undefined;
        const id = setInterval(() => {
            const next = getRemaining(spotlight.endAt);
            setRemaining(next);
            if (!next) {
                setSpotlight(null);
                onActiveChange?.(false);
            }
        }, 1000);
        return () => clearInterval(id);
    }, [spotlight?.endAt]);

    if (!spotlight) return null;

    const handleCta = () => {
        const link = spotlight.ctaLink || "/explorePrograms#executive-mentoring";
        if (link.startsWith("http")) {
            window.open(link, "_blank", "noopener,noreferrer");
        } else {
            navigate(link);
            window.scrollTo(0, 0);
        }
    };

    const imgSrc = spotlight.imageUrl
        ? resolveAssetUrl(
              spotlight.imageUrl.startsWith("/uploads/") &&
                  !spotlight.imageUrl.startsWith("/uploads/images/")
                  ? spotlight.imageUrl.replace("/uploads/", "/uploads/images/")
                  : spotlight.imageUrl
          )
        : fallbackCourseImg;

    const { first, second } = splitTitle(spotlight.title);

    return (
        <section
            className="relative overflow-hidden pt-5 sm:pt-6 lg:pt-7 pb-6 sm:pb-8"
            style={{
                background: "linear-gradient(135deg, #EEF1FF 0%, #F9FAFF 45%, #FFFDF8 70%, #FFF4E2 100%)",
            }}
        >
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-white to-transparent" />

            <div className="max-w-[1380px] mx-auto px-6 md:px-10 lg:px-16">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
                    {/* LEFT CONTENT */}
                    <div className="lg:col-span-6 py-4 sm:py-6 flex flex-col justify-center relative z-10 text-center lg:text-left">
                        {/* Badges row */}
                        <div className="flex items-center justify-center lg:justify-start flex-wrap gap-2.5 mb-3 sm:mb-4">
                            {spotlight.badge && (
                                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[#f39300]/30 bg-white/80 text-[#222b60] font-poppins font-medium text-[12px] sm:text-[13px]">
                                    <Rocket size={13} className="text-[#f39300]" />
                                    {spotlight.badge}
                                </span>
                            )}
                            {spotlight.showCountdown && remaining && (
                                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#FFE4B0] text-[#222b60] font-poppins text-[12px] font-semibold shadow-sm">
                                    <Clock size={12} className="text-[#f39300]" />
                                    {remaining.days}d {remaining.hours}h {remaining.mins}m {remaining.secs}s
                                </span>
                            )}
                        </div>

                        {/* Title */}
                        <h1 className="font-spartan font-bold tracking-tight leading-[1.08] text-[34px] sm:text-[42px] md:text-[46px] lg:text-[46px] xl:text-[52px] text-[#222b60]">
                            {first}
                            {second && (
                                <>
                                    <br />
                                    <span className="text-[#f39300]">{second}</span>
                                </>
                            )}
                        </h1>

                        {/* Subtitle */}
                        {spotlight.subtitle && (
                            <p className="mt-3 md:mt-4 font-poppins text-[14px] sm:text-[15px] leading-[1.65] text-gray-600 max-w-[540px] mx-auto lg:mx-0">
                                {spotlight.subtitle}
                            </p>
                        )}

                        {/* 3 Feature Pillars */}
                        <div className="mt-5 flex flex-wrap items-center justify-center lg:justify-start gap-5 sm:gap-7">
                            <div className="flex items-center gap-2.5 text-left">
                                <Users size={20} className="text-[#f39300] shrink-0" />
                                <span className="font-poppins font-semibold text-xs sm:text-[13px] text-[#222b60] leading-tight">
                                    Build<br />Successors
                                </span>
                            </div>
                            <div className="hidden sm:block w-px h-8 bg-[#D5D9EE]" />
                            <div className="flex items-center gap-2.5 text-left">
                                <ShieldCheck size={20} className="text-[#f39300] shrink-0" />
                                <span className="font-poppins font-semibold text-xs sm:text-[13px] text-[#222b60] leading-tight">
                                    Ensure<br />Continuity
                                </span>
                            </div>
                            <div className="hidden sm:block w-px h-8 bg-[#D5D9EE]" />
                            <div className="flex items-center gap-2.5 text-left">
                                <TrendingUp size={20} className="text-[#f39300] shrink-0" />
                                <span className="font-poppins font-semibold text-xs sm:text-[13px] text-[#222b60] leading-tight">
                                    Strengthen<br />Leadership
                                </span>
                            </div>
                        </div>

                        {/* CTAs */}
                        <div className="mt-6 flex flex-wrap items-center justify-center lg:justify-start gap-3.5">
                            <button
                                type="button"
                                onClick={handleCta}
                                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#f39300] hover:bg-[#dc8500] text-white font-poppins font-semibold text-[13px] sm:text-[14px] shadow-md shadow-[#f39300]/25 transition-all cursor-pointer"
                            >
                                {spotlight.ctaText || "View Program Details"}
                                <ArrowRight size={15} />
                            </button>
                            <button
                                type="button"
                                onClick={() =>
                                    window.open(
                                        "https://calendly.com/raja-20/15min?month=2026-01",
                                        "_blank",
                                        "noopener,noreferrer"
                                    )
                                }
                                className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white border border-[#222b60] hover:bg-[#222b60] hover:text-white text-[#222b60] font-poppins font-semibold text-[13px] sm:text-[14px] transition-all cursor-pointer"
                            >
                                <Calendar size={15} />
                                Talk to a Leadership Advisor
                            </button>
                        </div>
                    </div>

                    {/* RIGHT IMAGE WITH CURVED ORANGE SWOOSH */}
                    <div className="lg:col-span-6 relative h-[280px] sm:h-[340px] lg:h-[420px] rounded-2xl overflow-hidden shadow-md border border-[#DDE0FF]">
                        <img
                            src={imgSrc}
                            alt={spotlight.title}
                            className="absolute inset-0 w-full h-full object-cover object-center"
                        />
                        <svg
                            viewBox="0 0 120 400"
                            preserveAspectRatio="none"
                            className="hidden lg:block absolute inset-y-0 left-0 h-full w-20 pointer-events-none"
                        >
                            <path
                                d="M0,0 L110,0 C35,120 35,280 110,400 L0,400 Z"
                                fill="#F9FAFF"
                            />
                            <path
                                d="M110,0 C35,120 35,280 110,400 L94,400 C20,280 20,120 94,0 Z"
                                fill="#F39300"
                            />
                        </svg>
                    </div>
                </div>

                {/* 4-CARD QUICK LINKS BAR */}
                <div className="relative z-10 mt-6 sm:mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                    {[
                        { label: "Succession Planning", badge: "NEW", to: "/explorePrograms#executive-mentoring", Icon: Users },
                        { label: "Coaching Certification", to: "/explorePrograms", Icon: ShieldCheck },
                        { label: "Mentoring & Supervision", to: "/explorePrograms", Icon: Clock },
                        { label: "Team Assessments", to: "/explorePrograms", Icon: TrendingUp },
                    ].map((card) => (
                        <button
                            key={card.label}
                            type="button"
                            onClick={() => {
                                navigate(card.to);
                                window.scrollTo(0, 0);
                            }}
                            className="group bg-white hover:bg-[#fcfdff] border border-gray-100 hover:border-[#f39300]/40 rounded-2xl px-4 py-3.5 shadow-[0_2px_12px_rgba(15,28,128,0.04)] hover:shadow-md transition-all flex items-center justify-between gap-3 text-left cursor-pointer"
                        >
                            <div className="flex items-center gap-3 min-w-0">
                                <div className="w-9 h-9 rounded-xl bg-[#FFF4E0] text-[#f39300] flex items-center justify-center shrink-0">
                                    <card.Icon size={18} />
                                </div>
                                <span className="font-poppins font-semibold text-[13px] text-[#222b60] truncate">
                                    {card.label}
                                </span>
                                {card.badge && (
                                    <span className="px-2 py-0.5 rounded-full bg-[#f39300] text-white font-poppins font-bold text-[9px] tracking-wider uppercase shrink-0">
                                        {card.badge}
                                    </span>
                                )}
                            </div>
                            <ArrowRight size={15} className="text-[#f39300] group-hover:translate-x-0.5 transition-transform shrink-0" />
                        </button>
                    ))}
                </div>
            </div>
        </section>
    );
}
