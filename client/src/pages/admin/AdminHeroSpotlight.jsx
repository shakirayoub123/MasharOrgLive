import React, { useState, useEffect } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { Sparkles, Clock, Upload, Trash2, Save, Eye, EyeOff } from "lucide-react";
import { resolveAssetUrl } from "../../utils/baseUrl";

function toLocalInput(iso) {
    if (!iso) return "";
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return "";
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function getStatus(form) {
    if (!form.isActive) return { label: "Disabled", cls: "bg-slate-100 text-slate-600 border-slate-200" };
    const now = new Date();
    if (form.startAt && now < new Date(form.startAt)) {
        return { label: "Scheduled", cls: "bg-amber-50 text-amber-700 border-amber-200" };
    }
    if (form.endAt && now > new Date(form.endAt)) {
        return { label: "Expired", cls: "bg-rose-50 text-rose-700 border-rose-200" };
    }
    return { label: "Live on Homepage", cls: "bg-emerald-50 text-emerald-700 border-emerald-200" };
}

export default function AdminHeroSpotlight() {
    const token = localStorage.getItem("admin_token");
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [form, setForm] = useState({
        isActive: false,
        badge: "New Program",
        title: "Executive Mentoring for Succession Planning",
        subtitle: "Prepare senior leaders for broader executive roles with bilingual, ICF-accredited mentoring.",
        ctaText: "Explore Program",
        ctaLink: "/explorePrograms#executive-mentoring",
        startAt: "",
        endAt: "",
        showCountdown: true,
        imageUrl: "",
    });
    const [imageFile, setImageFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState("");
    const [removeImage, setRemoveImage] = useState(false);

    useEffect(() => {
        if (!token) {
            setLoading(false);
            return;
        }
        axios
            .get("/api/admin/hero-spotlight", {
                headers: { Authorization: `Bearer ${token}` },
            })
            .then((res) => {
                const d = res?.data?.data;
                if (d) {
                    setForm({
                        isActive: !!d.isActive,
                        badge: d.badge || "New Program",
                        title: d.title || "",
                        subtitle: d.subtitle || "",
                        ctaText: d.ctaText || "Explore Program",
                        ctaLink: d.ctaLink || "/explorePrograms",
                        startAt: toLocalInput(d.startAt),
                        endAt: toLocalInput(d.endAt),
                        showCountdown: d.showCountdown !== false,
                        imageUrl: d.imageUrl || "",
                    });
                    if (d.imageUrl) {
                        const fixed = d.imageUrl.startsWith("/uploads/") && !d.imageUrl.startsWith("/uploads/images/")
                            ? d.imageUrl.replace("/uploads/", "/uploads/images/")
                            : d.imageUrl;
                        setPreviewUrl(resolveAssetUrl(fixed));
                    }
                }
            })
            .catch(() => toast.error("Failed to load Hero Spotlight settings"))
            .finally(() => setLoading(false));
    }, [token]);

    const handleFile = (e) => {
        const f = e.target.files?.[0];
        if (!f) return;
        setImageFile(f);
        setRemoveImage(false);
        setPreviewUrl(URL.createObjectURL(f));
    };

    const handleRemoveImage = () => {
        setImageFile(null);
        setPreviewUrl("");
        setRemoveImage(true);
    };

    const handleSave = async (e) => {
        e.preventDefault();
        if (!form.title.trim()) {
            toast.error("Please enter a headline/title.");
            return;
        }
        setSaving(true);
        try {
            const fd = new FormData();
            fd.append("isActive", String(form.isActive));
            fd.append("badge", form.badge);
            fd.append("title", form.title);
            fd.append("subtitle", form.subtitle);
            fd.append("ctaText", form.ctaText);
            fd.append("ctaLink", form.ctaLink);
            fd.append("startAt", form.startAt ? new Date(form.startAt).toISOString() : "");
            fd.append("endAt", form.endAt ? new Date(form.endAt).toISOString() : "");
            fd.append("showCountdown", String(form.showCountdown));
            fd.append("removeImage", String(removeImage));
            if (imageFile) fd.append("image", imageFile);

            const res = await axios.put("/api/admin/hero-spotlight", fd, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    "Content-Type": "multipart/form-data",
                },
            });
            const d = res?.data?.data;
            if (d?.imageUrl) setPreviewUrl(resolveAssetUrl(d.imageUrl));
            setImageFile(null);
            setRemoveImage(false);
            toast.success("Hero Spotlight saved!");
        } catch (err) {
            toast.error(err?.response?.data?.message || "Failed to save Hero Spotlight");
        } finally {
            setSaving(false);
        }
    };

    const status = getStatus(form);

    if (loading) {
        return <div className="p-8 text-sm text-slate-500">Loading Hero Spotlight...</div>;
    }

    return (
        <div className="max-w-4xl space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                    <div className="flex items-center gap-3 flex-wrap">
                        <h1 className="text-2xl font-bold text-slate-900 font-spartan">
                            Hero Spotlight
                        </h1>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${status.cls}`}>
                            {status.label}
                        </span>
                    </div>
                    <p className="text-sm text-slate-500 mt-1">
                        Schedule a temporary featured post above the homepage hero with an automatic timer. Your main hero section stays untouched.
                    </p>
                </div>
            </div>

            <form onSubmit={handleSave} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-6">
                {/* Enable Toggle */}
                <div className="flex items-center justify-between p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <div className="flex items-center gap-3">
                        {form.isActive ? (
                            <Eye size={20} className="text-emerald-600" />
                        ) : (
                            <EyeOff size={20} className="text-slate-400" />
                        )}
                        <div>
                            <p className="text-sm font-bold text-slate-900">Show Hero Spotlight</p>
                            <p className="text-xs text-slate-500">
                                Turn on to display this spotlight on the homepage during the scheduled timer.
                            </p>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={() => setForm((p) => ({ ...p, isActive: !p.isActive }))}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                            form.isActive ? "bg-indigo-600" : "bg-slate-300"
                        }`}
                    >
                        <span
                            className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                                form.isActive ? "translate-x-6" : "translate-x-1"
                            }`}
                        />
                    </button>
                </div>

                {/* Content */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                            Badge Label
                        </label>
                        <input
                            type="text"
                            value={form.badge}
                            onChange={(e) => setForm((p) => ({ ...p, badge: e.target.value }))}
                            placeholder="New Program"
                            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                            Headline / Title *
                        </label>
                        <input
                            type="text"
                            value={form.title}
                            onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                            placeholder="Executive Mentoring for Succession Planning"
                            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            required
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Description / Subtitle
                    </label>
                    <textarea
                        rows={2}
                        value={form.subtitle}
                        onChange={(e) => setForm((p) => ({ ...p, subtitle: e.target.value }))}
                        placeholder="Short description shown on the spotlight banner..."
                        className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                            Button Text
                        </label>
                        <input
                            type="text"
                            value={form.ctaText}
                            onChange={(e) => setForm((p) => ({ ...p, ctaText: e.target.value }))}
                            placeholder="Explore Program"
                            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                            Button Link
                        </label>
                        <input
                            type="text"
                            value={form.ctaLink}
                            onChange={(e) => setForm((p) => ({ ...p, ctaLink: e.target.value }))}
                            placeholder="/explorePrograms#executive-mentoring"
                            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        />
                    </div>
                </div>

                {/* Timer / Schedule */}
                <div className="p-4 rounded-xl bg-indigo-50/50 border border-indigo-100 space-y-4">
                    <div className="flex items-center gap-2 text-indigo-900 font-bold text-sm">
                        <Clock size={16} />
                        Timer &amp; Schedule
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                Start Date &amp; Time (optional)
                            </label>
                            <input
                                type="datetime-local"
                                value={form.startAt}
                                onChange={(e) => setForm((p) => ({ ...p, startAt: e.target.value }))}
                                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                            <p className="text-[11px] text-slate-500 mt-1">Leave blank to start immediately.</p>
                        </div>
                        <div>
                            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                                End Date &amp; Time (auto-hides after this)
                            </label>
                            <input
                                type="datetime-local"
                                value={form.endAt}
                                onChange={(e) => setForm((p) => ({ ...p, endAt: e.target.value }))}
                                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                            />
                            <p className="text-[11px] text-slate-500 mt-1">Leave blank to keep active until turned off.</p>
                        </div>
                    </div>
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                        <input
                            type="checkbox"
                            checked={form.showCountdown}
                            onChange={(e) => setForm((p) => ({ ...p, showCountdown: e.target.checked }))}
                            className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                        />
                        Show live countdown timer when an End Date is set
                    </label>
                </div>

                {/* Image Upload */}
                <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                        Spotlight Image (optional)
                    </label>
                    <div className="flex items-center gap-4 flex-wrap">
                        <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer">
                            <Upload size={15} />
                            Upload Image
                            <input type="file" accept="image/*" hidden onChange={handleFile} />
                        </label>
                        {previewUrl && (
                            <div className="flex items-center gap-3">
                                <img
                                    src={previewUrl}
                                    alt="Spotlight preview"
                                    className="w-16 h-16 rounded-xl object-cover border border-slate-200"
                                />
                                <button
                                    type="button"
                                    onClick={handleRemoveImage}
                                    className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 hover:text-rose-700"
                                >
                                    <Trash2 size={14} />
                                    Remove
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                <div className="flex justify-end pt-2">
                    <button
                        type="submit"
                        disabled={saving}
                        className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm disabled:opacity-50"
                    >
                        <Save size={16} />
                        {saving ? "Saving..." : "Save Hero Spotlight"}
                    </button>
                </div>
            </form>
        </div>
    );
}
