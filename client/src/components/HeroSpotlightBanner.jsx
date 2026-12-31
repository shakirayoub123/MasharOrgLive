import React, { useEffect, useState } from "react";
import axios from "axios";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import { useNavigate } from "react-router-dom";
import { Clock } from "lucide-react";
import { resolveAssetUrl } from "../utils/baseUrl";
import fallbackCourseImg from "../assets/NewCourse.png";
import heroNetworkImg from "../assets/hero network.svg";
import heroImg from "../assets/heroimg.jpg";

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
        } else if (link.includes("executive-mentoring") || link === "/explorePrograms") {
            navigate("/explorePrograms", {
                state: {
                    targetTab: "mentoring",
                    scrollToId: "executive-mentoring",
                },
            });
        } else {
            navigate(link);
            window.scrollTo(0, 0);
        }
    };

    const rawImages =
        Array.isArray(spotlight.images) && spotlight.images.length > 0
            ? spotlight.images
            : spotlight.imageUrl
                ? [spotlight.imageUrl]
                : [];

    const sliderImages =
        rawImages.length > 0
            ? rawImages.map((u) =>
                resolveAssetUrl(
                    u.startsWith("/uploads/") && !u.startsWith("/uploads/images/")
                        ? u.replace("/uploads/", "/uploads/images/")
                        : u
                )
            )
            : [fallbackCourseImg];

    const sliderSettings = {
        dots: false,
        infinite: sliderImages.length > 1,
        speed: 800,
        slidesToShow: 1,
        slidesToScroll: 1,
        autoplay: sliderImages.length > 1,
        autoplaySpeed: 2500,
        cssEase: "ease-in-out",
        arrows: false,
        pauseOnHover: false,
    };

    const { first, second } = splitTitle(spotlight.title);

    return (
        <section
            className="relative pt-10 sm:pt-12 lg:pt-16 pb-5 sm:pb-7 overflow-hidden"
            style={{
                background: "linear-gradient(135deg, #EEF1FF 0%, #F9FAFF 45%, #FFFDF8 70%, #FFF4E2 100%)",
            }}
        >
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-white to-transparent" />
            <div className="relative max-w-[1380px] mx-auto px-6 md:px-10 lg:px-16">
                {/* Top Hero Row */}
                <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_1fr] gap-6 lg:gap-10 items-center">
                    {/* LEFT CONTENT */}
                    <div className="text-center lg:text-left">
                        <div className="flex items-center justify-center lg:justify-start flex-wrap gap-2.5 mb-4 sm:mb-5">
                            {spotlight.badge && (() => {
                                const dotIdx = spotlight.badge.indexOf(". ");
                                const hasTwoParts = dotIdx !== -1;
                                const firstPart = hasTwoParts
                                    ? spotlight.badge.slice(0, dotIdx + 1)
                                    : spotlight.badge;
                                const secondPart = hasTwoParts
                                    ? spotlight.badge.slice(dotIdx + 2)
                                    : "";
                                return (
                                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[#f39300]/30 font-poppins text-[12px] sm:text-[13px] font-medium tracking-wide">
                                        <span className="w-1.5 h-1.5 rounded-full bg-[#f39300]" />
                                        <span>
                                            <span className="text-[#222b60]">{firstPart}</span>
                                            {secondPart && (
                                                <span className="text-[#f39300]"> {secondPart}</span>
                                            )}
                                        </span>
                                    </div>
                                );
                            })()}
                            {spotlight.showCountdown && remaining && (
                                <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#FFE4B0] text-[#222b60] font-poppins text-[12px] font-semibold shadow-sm">
                                    <Clock size={12} className="text-[#f39300]" />
                                    <span>
                                        {remaining.days}d {remaining.hours}h {remaining.mins}m {remaining.secs}s
                                    </span>
                                </div>
                            )}
                        </div>

                        <h1 className="font-spartan font-bold tracking-tight leading-[1.08] text-[30px] sm:text-[38px] md:text-[42px] lg:text-[42px] xl:text-[46px] text-[#222b60]">
                            <span>{spotlight.title || "Executive Leadership Mentoring for Succession Planning"}</span>
                            <span className="block mt-2.5 text-[24px] sm:text-[30px] md:text-[34px] lg:text-[34px] xl:text-[38px] text-[#f39300]">
                                {spotlight.programName || "Choosing and Enabling Your Successor"}
                            </span>
                        </h1>

                        <p className="mt-4 md:mt-5 font-poppins text-[14px] sm:text-[15px] leading-[1.7] text-gray-600 max-w-[540px] mx-auto lg:mx-0">
                            {spotlight.subtitle || "Experienced Kuwait and GCC executives mentoring your next leaders through the real decisions of the role."}
                        </p>

                        <div className="mt-6 lg:mt-7 flex flex-wrap items-center justify-center lg:justify-start gap-3">
                            <button
                                type="button"
                                onClick={handleCta}
                                className="flex items-center justify-center gap-2 bg-[#f39300] hover:bg-[#dc8500] text-white font-poppins font-medium text-[13px] sm:text-[13.5px] px-4 sm:px-5 py-2 rounded-full whitespace-nowrap shadow-sm transition-colors duration-200 cursor-pointer"
                            >
                                <span>{spotlight.ctaText || "Request Program Details"}</span>
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M5 12h14M12 5l7 7-7 7" />
                                </svg>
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
                                className="flex items-center justify-center gap-2 bg-white border-[1.5px] border-[#1e2554] hover:bg-[#1e2554] hover:text-white transition-colors duration-200 text-[#1e2554] font-poppins font-medium text-[13px] sm:text-[13.5px] px-4 sm:px-5 py-2 rounded-full whitespace-nowrap cursor-pointer"
                            >
                                <span>{spotlight.secondaryCtaText || "Talk to a Leadership Advisor"}</span>
                                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M5 12h14M12 5l7 7-7 7" />
                                </svg>
                            </button>
                        </div>
                    </div>

                    {/* RIGHT VISUAL MOSAIC */}
                    <div className="relative w-full max-w-[540px] mx-auto lg:mx-0 lg:ml-auto">
                        {/* CIRCULAR BADGE on left edge */}
                        <div className="absolute -left-6 sm:-left-10 top-[105px] sm:top-[120px] flex items-center justify-center z-20 pointer-events-none">
                            <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-[#0f1c80] border-[4px] sm:border-[5px] border-white shadow-xl flex items-center justify-center">
                                <svg className="absolute inset-0 w-full h-full animate-spin-slow" viewBox="0 0 100 100">
                                    <defs>
                                        <path
                                            id="spotlightInnerCirclePath"
                                            d="M50,50 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0"
                                        />
                                    </defs>
                                    <text fill="white" fontSize="8" fontWeight="600" letterSpacing="1.3">
                                        <textPath href="#spotlightInnerCirclePath" startOffset="0%">
                                            LEAD WITH PURPOSE • LEAD WITH PURPOSE •
                                        </textPath>
                                    </text>
                                </svg>
                            </div>
                        </div>

                        {/* RIGHT BLUE LABELS overlapping right portrait edge */}
                        <div className="absolute top-[125px] sm:top-[145px] lg:top-[150px] -translate-y-1/2 -right-10 sm:-right-14 lg:-right-16 flex flex-col gap-2 z-20">
                            {[
                                spotlight.navyTag1 || "Executive-Level\nMentors",
                                spotlight.navyTag2 || "Confidential\nOne-to-One\nSessions",
                                spotlight.navyTag3 || "Kuwait & GCC\nExpertise",
                            ].map((text, i) => (
                                <div
                                    key={i}
                                    className="bg-[#0f1c80] text-white text-[10px] sm:text-[11px] font-poppins font-normal text-center px-2.5 sm:px-3 py-2 sm:py-2.5 rounded-[14px] sm:rounded-[16px] shadow-lg w-[82px] sm:w-[94px] min-h-[58px] sm:min-h-[64px] flex items-center justify-center leading-tight whitespace-pre-line"
                                >
                                    {text}
                                </div>
                            ))}
                        </div>

                        {/* Top Grid: 2 Orange Blocks + Right Portrait Slider */}
                        <div className="grid grid-cols-[0.78fr_1fr] gap-2.5 sm:gap-3 items-stretch">
                            {/* Left Orange Blocks */}
                            <div className="grid grid-rows-2 gap-2.5 sm:gap-3">
                                <div className="bg-[#f39300] rounded-2xl p-4 sm:p-5 text-white flex flex-col justify-center items-center text-center shadow-sm">
                                    <span className="font-spartan font-bold text-lg sm:text-xl leading-snug">
                                        {spotlight.orangeCard1Title || "Choose. Prepare. Hand over."}
                                    </span>
                                    <span className="font-poppins text-white/95 text-[11px] sm:text-[12px] mt-1.5 leading-snug">
                                        {spotlight.orangeCard1Subtitle || "A clear path to confident succession"}
                                    </span>
                                </div>

                                <div className="bg-[#f39300] rounded-2xl p-4 sm:p-5 flex flex-col items-center justify-center text-center gap-2 text-white shadow-sm">
                                    <img
                                        src={heroNetworkImg}
                                        alt="Growth chart"
                                        className="w-7 h-7 sm:w-8 sm:h-8 object-contain shrink-0"
                                    />
                                    <p className="font-poppins font-semibold text-white leading-tight text-[12px] sm:text-[14px]">
                                        {spotlight.orangeCard2Text || "Successors ready to lead"}
                                    </p>
                                </div>
                            </div>

                            {/* Right portrait slider */}
                            <div className="rounded-2xl overflow-hidden border-2 border-[#f39300] bg-white h-[250px] sm:h-[290px] lg:h-[300px] min-w-0 shadow-sm [&_.slick-slider]:h-full [&_.slick-list]:h-full [&_.slick-track]:h-full [&_.slick-slide]:h-full [&_.slick-slide>div]:h-full">
                                <Slider {...sliderSettings}>
                                    {sliderImages.map((src, index) => (
                                        <div key={index} className="h-full">
                                            <img
                                                src={src}
                                                alt={`${spotlight.title} ${index + 1}`}
                                                className="block object-cover object-[center_15%] w-full h-full"
                                            />
                                        </div>
                                    ))}
                                </Slider>
                            </div>
                        </div>

                        {/* Bottom wide team photo */}
                        <div className="mt-2.5 sm:mt-3 rounded-2xl overflow-hidden h-[120px] sm:h-[145px] lg:h-[155px] shadow-sm">
                            <img
                                src={
                                    spotlight.bannerImage
                                        ? resolveAssetUrl(
                                            spotlight.bannerImage.startsWith("/uploads/") &&
                                                !spotlight.bannerImage.startsWith("/uploads/images/")
                                                ? spotlight.bannerImage.replace("/uploads/", "/uploads/images/")
                                                : spotlight.bannerImage
                                        )
                                        : heroImg
                                }
                                alt="Diverse leadership team"
                                className="object-cover object-[center_35%] w-full h-full"
                            />
                        </div>
                    </div>
                </div>

                {/* 4 PROGRAM CATEGORY CARDS */}
                <div className="mt-5 lg:mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                    {[
                        {
                            label: spotlight.bottomCardLabel || "Succession Mentoring",
                            isNew: true,
                            targetTab: "mentoring",
                            scrollToId: "executive-mentoring",
                            icon: (
                                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#f39300" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                                    <circle cx="9" cy="7" r="4" />
                                    <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
                                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                                </svg>
                            ),
                        },
                        {
                            label: "Coaching Certification",
                            targetTab: "coaching",
                            icon: (
                                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#f39300" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                                    <circle cx="12" cy="8" r="6" />
                                    <path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11" />
                                </svg>
                            ),
                        },
                        {
                            label: "Mentoring & Supervision",
                            targetTab: "mentoring",
                            icon: (
                                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#f39300" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                                </svg>
                            ),
                        },
                        {
                            label: "Team Assessments",
                            targetTab: "assessment",
                            icon: (
                                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#f39300" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                                    <rect x="3" y="3" width="7" height="7" rx="1" />
                                    <rect x="14" y="3" width="7" height="7" rx="1" />
                                    <rect x="8.5" y="14" width="7" height="7" rx="1" />
                                    <path d="M6.5 10v2a1 1 0 0 0 1 1h9a1 1 0 0 0 1-1v-2" />
                                    <line x1="12" y1="13" x2="12" y2="14" />
                                </svg>
                            ),
                        },
                    ].map((card) => (
                        <button
                            key={card.label}
                            type="button"
                            onClick={() => {
                                navigate("/explorePrograms", {
                                    state: {
                                        targetTab: card.targetTab,
                                        scrollToId: card.scrollToId,
                                    },
                                });
                            }}
                            className="relative group bg-white hover:bg-[#fcfdff] border border-gray-100 hover:border-[#f39300]/40 rounded-2xl px-4 py-3.5 shadow-[0_2px_12px_rgba(15,28,128,0.04)] hover:shadow-md transition-all flex items-center justify-between gap-3 text-left cursor-pointer"
                        >
                            {card.isNew && (
                                <span className="absolute -top-2 right-3 px-2 py-0.5 rounded-full bg-[#f39300] text-white font-poppins font-bold text-[9px] tracking-wider uppercase shadow-sm">
                                    NEW
                                </span>
                            )}
                            <div className="flex items-center gap-3 min-w-0">
                                <div className="w-10 h-10 rounded-xl bg-[#FFF4E0]/70 flex items-center justify-center shrink-0">
                                    {card.icon}
                                </div>
                                <span className="font-poppins font-semibold text-[13.5px] text-[#222b60] truncate">
                                    {card.label}
                                </span>
                            </div>
                            <span className="text-[#f39300] font-bold group-hover:translate-x-0.5 transition-transform shrink-0">
                                →
                            </span>
                        </button>
                    ))}
                </div>
            </div>
        </section>
    );
}
