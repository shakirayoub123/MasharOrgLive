import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import {
    Users,
    UserPlus,
    Activity,
    Eye,
    Clock,
    TrendingUp,
    RefreshCw,
    Globe,
    Monitor,
    Smartphone,
    Tablet,
    ExternalLink,
    AlertCircle,
    CheckCircle2,
    BarChart3,
} from "lucide-react";

const RANGES = [
    { key: "7d", label: "Last 7 Days" },
    { key: "30d", label: "Last 30 Days" },
    { key: "90d", label: "Last 90 Days" },
];

const CHANNEL_COLORS = [
    "bg-indigo-600",
    "bg-amber-500",
    "bg-emerald-500",
    "bg-sky-500",
    "bg-violet-500",
    "bg-rose-500",
    "bg-teal-500",
    "bg-slate-500",
];

function formatDuration(seconds = 0) {
    const s = Math.round(seconds);
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return m > 0 ? `${m}m ${rem}s` : `${rem}s`;
}

function formatNumber(n = 0) {
    return Number(n || 0).toLocaleString("en-US");
}

function DeviceIcon({ device }) {
    const d = (device || "").toLowerCase();
    if (d.includes("mobile")) return <Smartphone size={16} className="text-indigo-600" />;
    if (d.includes("tablet")) return <Tablet size={16} className="text-amber-500" />;
    return <Monitor size={16} className="text-emerald-600" />;
}

export default function AdminAnalytics() {
    const token = localStorage.getItem("admin_token");
    const [range, setRange] = useState("30d");
    const [chartMetric, setChartMetric] = useState("pageViews");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [data, setData] = useState(null);

    const fetchAnalytics = useCallback(async (selectedRange = range) => {
        if (!token) {
            setError("Admin session not found. Please log in again.");
            setLoading(false);
            return;
        }
        setLoading(true);
        setError("");
        try {
            const res = await axios.get(`/api/admin/analytics?range=${selectedRange}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            setData(res.data);
        } catch (err) {
            setError(
                err?.response?.data?.message ||
                    err?.message ||
                    "Failed to load Google Analytics data."
            );
        } finally {
            setLoading(false);
        }
    }, [token, range]);

    useEffect(() => {
        fetchAnalytics(range);
    }, [range, fetchAnalytics]);

    const summary = data?.summary || {};
    const daily = data?.daily || [];
    const topPages = data?.topPages || [];
    const channels = data?.channels || [];
    const countries = data?.countries || [];
    const devices = data?.devices || [];

    const maxDailyVal = Math.max(
        1,
        ...daily.map((d) => Number(d[chartMetric] || 0))
    );
    const totalChannelSessions = Math.max(
        1,
        channels.reduce((sum, c) => sum + (c.sessions || 0), 0)
    );
    const totalDeviceUsers = Math.max(
        1,
        devices.reduce((sum, d) => sum + (d.users || 0), 0)
    );

    const kpis = [
        {
            label: "Active Users",
            value: formatNumber(summary.activeUsers),
            icon: Users,
            accent: "text-indigo-600 bg-indigo-50 border-indigo-100",
        },
        {
            label: "New Users",
            value: formatNumber(summary.newUsers),
            icon: UserPlus,
            accent: "text-emerald-600 bg-emerald-50 border-emerald-100",
        },
        {
            label: "Sessions",
            value: formatNumber(summary.sessions),
            icon: Activity,
            accent: "text-sky-600 bg-sky-50 border-sky-100",
        },
        {
            label: "Page Views",
            value: formatNumber(summary.pageViews),
            icon: Eye,
            accent: "text-amber-600 bg-amber-50 border-amber-100",
        },
        {
            label: "Avg. Session",
            value: formatDuration(summary.avgSessionDuration),
            icon: Clock,
            accent: "text-violet-600 bg-violet-50 border-violet-100",
        },
        {
            label: "Engagement Rate",
            value: `${Number(summary.engagementRate || 0).toFixed(1)}%`,
            icon: TrendingUp,
            accent: "text-rose-600 bg-rose-50 border-rose-100",
        },
    ];

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <div className="flex items-center gap-3 flex-wrap">
                        <h1 className="text-2xl font-bold text-slate-900 font-spartan">
                            Google Analytics
                        </h1>
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                            GA4: {data?.measurementId || "G-9MQSDGM3GE"}
                        </span>
                        {data?.configured && (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                                {formatNumber(data?.realtimeUsers)} Live Now
                            </span>
                        )}
                    </div>
                    <p className="text-sm text-slate-500 mt-1">
                        Website traffic, audience insights, top pages, and acquisition channels from GA4.
                    </p>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                    <div className="inline-flex rounded-xl bg-white border border-slate-200 p-1 shadow-sm">
                        {RANGES.map((r) => (
                            <button
                                key={r.key}
                                type="button"
                                onClick={() => setRange(r.key)}
                                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                                    range === r.key
                                        ? "bg-indigo-600 text-white shadow-sm"
                                        : "text-slate-600 hover:text-slate-900"
                                }`}
                            >
                                {r.label}
                            </button>
                        ))}
                    </div>

                    <button
                        type="button"
                        onClick={() => fetchAnalytics(range)}
                        disabled={loading}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 shadow-sm disabled:opacity-50"
                    >
                        <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
                        Refresh
                    </button>

                    <a
                        href="https://analytics.google.com/"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold hover:bg-slate-800 shadow-sm"
                    >
                        Open GA4
                        <ExternalLink size={13} />
                    </a>
                </div>
            </div>

            {/* Loading */}
            {loading && (
                <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-sm">
                    <RefreshCw size={28} className="mx-auto text-indigo-600 animate-spin mb-3" />
                    <p className="text-sm font-medium text-slate-600">
                        Loading Google Analytics data...
                    </p>
                </div>
            )}

            {/* Error */}
            {!loading && error && (
                <div className="bg-rose-50 border border-rose-200 rounded-2xl p-5 flex items-start gap-3">
                    <AlertCircle size={20} className="text-rose-600 shrink-0 mt-0.5" />
                    <div>
                        <h3 className="text-sm font-bold text-rose-900">
                            Unable to load Google Analytics report
                        </h3>
                        <p className="text-sm text-rose-700 mt-1">{error}</p>
                    </div>
                </div>
            )}

            {/* Not yet configured state */}
            {!loading && !error && data && !data.configured && (
                <div className="bg-white rounded-2xl border border-amber-200 p-6 shadow-sm space-y-4">
                    <div className="flex items-start gap-3">
                        <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center shrink-0">
                            <BarChart3 size={20} className="text-amber-600" />
                        </div>
                        <div>
                            <div className="flex items-center gap-2 flex-wrap">
                                <h2 className="text-base font-bold text-slate-900">
                                    Connect GA4 Data API to Display Live Charts
                                </h2>
                                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                                    <CheckCircle2 size={12} />
                                    Tracking Active ({data.measurementId})
                                </span>
                            </div>
                            <p className="text-sm text-slate-600 mt-1">
                                Your site is already sending visitor data to Google Analytics (<code>{data.measurementId}</code>). To pull those reports into this Admin Panel, add your GA4 Property ID and Service Account credentials to <code>server/.env</code> and restart the server.
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                            <p className="font-bold text-slate-800 mb-1">1. Enable API & Create Key</p>
                            <p className="text-slate-600">
                                In Google Cloud Console, enable <strong>Google Analytics Data API</strong>, create a Service Account, and download its JSON key.
                            </p>
                        </div>
                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                            <p className="font-bold text-slate-800 mb-1">2. Grant GA4 Viewer Access</p>
                            <p className="text-slate-600">
                                In Google Analytics → <strong>Admin → Property Access Management</strong>, add the service account email as <strong>Viewer</strong>.
                            </p>
                        </div>
                        <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                            <p className="font-bold text-slate-800 mb-1">3. Add to server/.env</p>
                            <p className="text-slate-600">
                                Copy your numeric Property ID (from Property Details) and JSON credentials below, then restart the backend.
                            </p>
                        </div>
                    </div>

                    <pre className="bg-slate-900 text-slate-100 text-xs rounded-xl p-4 overflow-x-auto">
{`GA4_PROPERTY_ID=123456789
GA_CLIENT_EMAIL=your-service-account@your-project.iam.gserviceaccount.com
GA_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\\n...\\n-----END PRIVATE KEY-----\\n"`}
                    </pre>
                </div>
            )}

            {/* Live Analytics Dashboard */}
            {!loading && !error && data?.configured && (
                <>
                    {/* KPI Cards */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
                        {kpis.map((kpi) => {
                            const Icon = kpi.icon;
                            return (
                                <div
                                    key={kpi.label}
                                    className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm"
                                >
                                    <div className="flex items-center justify-between mb-3">
                                        <span className="text-xs font-semibold text-slate-500">
                                            {kpi.label}
                                        </span>
                                        <div className={`w-8 h-8 rounded-lg border flex items-center justify-center ${kpi.accent}`}>
                                            <Icon size={15} />
                                        </div>
                                    </div>
                                    <p className="text-2xl font-bold text-slate-900">
                                        {kpi.value}
                                    </p>
                                </div>
                            );
                        })}
                    </div>

                    {/* Daily Traffic Chart + Channels */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Daily Trend */}
                        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                            <div className="flex items-center justify-between gap-3 flex-wrap mb-5">
                                <div>
                                    <h2 className="text-base font-bold text-slate-900">
                                        Daily Traffic Trend
                                    </h2>
                                    <p className="text-xs text-slate-500">
                                        {RANGES.find((r) => r.key === range)?.label}
                                    </p>
                                </div>
                                <div className="inline-flex rounded-lg bg-slate-100 p-1">
                                    {[
                                        { key: "pageViews", label: "Page Views" },
                                        { key: "users", label: "Users" },
                                        { key: "sessions", label: "Sessions" },
                                    ].map((m) => (
                                        <button
                                            key={m.key}
                                            type="button"
                                            onClick={() => setChartMetric(m.key)}
                                            className={`px-2.5 py-1 rounded-md text-xs font-semibold transition ${
                                                chartMetric === m.key
                                                    ? "bg-white text-indigo-600 shadow-sm"
                                                    : "text-slate-600 hover:text-slate-900"
                                            }`}
                                        >
                                            {m.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {daily.length === 0 ? (
                                <p className="text-sm text-slate-400 py-14 text-center">
                                    No daily traffic data for this period yet.
                                </p>
                            ) : (
                                <div className="h-56 flex items-end gap-1.5 pt-6 pb-2 border-b border-slate-100">
                                    {daily.map((d) => {
                                        const val = Number(d[chartMetric] || 0);
                                        const pct = Math.max(4, Math.round((val / maxDailyVal) * 100));
                                        return (
                                            <div
                                                key={d.date}
                                                className="group relative flex-1 h-full flex items-end"
                                            >
                                                <div
                                                    className="w-full rounded-t-md bg-indigo-500/85 hover:bg-indigo-600 transition-all cursor-pointer"
                                                    style={{ height: `${pct}%` }}
                                                />
                                                <div className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute -top-9 left-1/2 -translate-x-1/2 z-10 whitespace-nowrap bg-slate-900 text-white text-[11px] font-medium px-2 py-1 rounded-md shadow-lg">
                                                    {d.date}: {formatNumber(val)}
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}

                            {daily.length > 0 && (
                                <div className="flex justify-between text-[11px] text-slate-400 mt-2">
                                    <span>{daily[0]?.date}</span>
                                    <span>{daily[Math.floor(daily.length / 2)]?.date}</span>
                                    <span>{daily[daily.length - 1]?.date}</span>
                                </div>
                            )}
                        </div>

                        {/* Traffic Sources */}
                        <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                            <h2 className="text-base font-bold text-slate-900 mb-1">
                                Traffic Sources
                            </h2>
                            <p className="text-xs text-slate-500 mb-4">
                                Sessions by acquisition channel
                            </p>

                            {channels.length === 0 ? (
                                <p className="text-sm text-slate-400 py-10 text-center">
                                    No channel data available.
                                </p>
                            ) : (
                                <div className="space-y-3.5">
                                    {channels.map((c, idx) => {
                                        const pct = Math.round((c.sessions / totalChannelSessions) * 100);
                                        return (
                                            <div key={c.channel}>
                                                <div className="flex items-center justify-between text-xs mb-1">
                                                    <span className="font-semibold text-slate-700 truncate">
                                                        {c.channel}
                                                    </span>
                                                    <span className="text-slate-500 font-medium shrink-0 ml-2">
                                                        {formatNumber(c.sessions)} ({pct}%)
                                                    </span>
                                                </div>
                                                <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                                                    <div
                                                        className={`h-full rounded-full ${
                                                            CHANNEL_COLORS[idx % CHANNEL_COLORS.length]
                                                        }`}
                                                        style={{ width: `${Math.max(3, pct)}%` }}
                                                    />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Top Pages + Countries & Devices */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        {/* Top Pages */}
                        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                            <h2 className="text-base font-bold text-slate-900 mb-1">
                                Top Pages
                            </h2>
                            <p className="text-xs text-slate-500 mb-4">
                                Most viewed routes on mashar.org
                            </p>

                            {topPages.length === 0 ? (
                                <p className="text-sm text-slate-400 py-10 text-center">
                                    No page view data available.
                                </p>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-left text-sm">
                                        <thead>
                                            <tr className="border-b border-slate-100 text-xs uppercase text-slate-400">
                                                <th className="pb-2.5 font-semibold">Page</th>
                                                <th className="pb-2.5 font-semibold text-right">Views</th>
                                                <th className="pb-2.5 font-semibold text-right">Users</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {topPages.map((p, i) => (
                                                <tr key={`${p.path}-${i}`} className="hover:bg-slate-50/70">
                                                    <td className="py-2.5 pr-4">
                                                        <p className="font-semibold text-slate-800 text-xs">
                                                            {p.path}
                                                        </p>
                                                        <p className="text-[11px] text-slate-400 truncate max-w-md">
                                                            {p.title}
                                                        </p>
                                                    </td>
                                                    <td className="py-2.5 text-right font-semibold text-slate-700">
                                                        {formatNumber(p.pageViews)}
                                                    </td>
                                                    <td className="py-2.5 text-right text-slate-500">
                                                        {formatNumber(p.users)}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </div>

                        {/* Countries & Devices */}
                        <div className="space-y-6">
                            {/* Countries */}
                            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                                <div className="flex items-center gap-2 mb-3">
                                    <Globe size={16} className="text-indigo-600" />
                                    <h2 className="text-base font-bold text-slate-900">
                                        Top Countries
                                    </h2>
                                </div>
                                {countries.length === 0 ? (
                                    <p className="text-sm text-slate-400 py-6 text-center">
                                        No location data available.
                                    </p>
                                ) : (
                                    <div className="space-y-2.5">
                                        {countries.map((c) => (
                                            <div
                                                key={c.country}
                                                className="flex items-center justify-between text-xs py-1 border-b border-slate-50 last:border-0"
                                            >
                                                <span className="font-medium text-slate-700">
                                                    {c.country}
                                                </span>
                                                <span className="font-semibold text-slate-900">
                                                    {formatNumber(c.users)} users
                                                </span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* Devices */}
                            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
                                <h2 className="text-base font-bold text-slate-900 mb-3">
                                    Devices
                                </h2>
                                {devices.length === 0 ? (
                                    <p className="text-sm text-slate-400 py-6 text-center">
                                        No device data available.
                                    </p>
                                ) : (
                                    <div className="space-y-3">
                                        {devices.map((d) => {
                                            const pct = Math.round((d.users / totalDeviceUsers) * 100);
                                            return (
                                                <div
                                                    key={d.device}
                                                    className="flex items-center justify-between text-xs"
                                                >
                                                    <div className="flex items-center gap-2 capitalize font-semibold text-slate-700">
                                                        <DeviceIcon device={d.device} />
                                                        {d.device}
                                                    </div>
                                                    <span className="text-slate-600 font-medium">
                                                        {formatNumber(d.users)} ({pct}%)
                                                    </span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
