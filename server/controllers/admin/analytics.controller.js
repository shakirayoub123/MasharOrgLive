const { BetaAnalyticsDataClient } = require("@google-analytics/data");

const RANGE_MAP = {
    "7d": "7daysAgo",
    "30d": "30daysAgo",
    "90d": "90daysAgo",
};

function getAnalyticsClient() {
    const rawPropertyId = (process.env.GA4_PROPERTY_ID || "").trim();
    const propertyId = rawPropertyId.replace(/^properties\//, "");
    const clientEmail = (process.env.GA_CLIENT_EMAIL || "").trim();
    const privateKey = (process.env.GA_PRIVATE_KEY || "").replace(/\\n/g, "\n").trim();
    const keyFilename = (process.env.GOOGLE_APPLICATION_CREDENTIALS || "").trim();

    if (!propertyId) return { configured: false, reason: "Missing GA4_PROPERTY_ID" };

    if (clientEmail && privateKey) {
        return {
            configured: true,
            property: `properties/${propertyId}`,
            client: new BetaAnalyticsDataClient({
                credentials: {
                    client_email: clientEmail,
                    private_key: privateKey,
                },
            }),
        };
    }

    if (keyFilename) {
        return {
            configured: true,
            property: `properties/${propertyId}`,
            client: new BetaAnalyticsDataClient({ keyFilename }),
        };
    }

    return {
        configured: false,
        reason: "Missing GA_CLIENT_EMAIL / GA_PRIVATE_KEY or GOOGLE_APPLICATION_CREDENTIALS",
    };
}

function num(val) {
    const parsed = Number(val);
    return Number.isFinite(parsed) ? parsed : 0;
}

exports.getTrafficOverview = async (req, res) => {
    try {
        const rangeKey = RANGE_MAP[req.query.range] ? req.query.range : "30d";
        const startDate = RANGE_MAP[rangeKey];
        const setup = getAnalyticsClient();

        if (!setup.configured) {
            return res.status(200).json({
                success: true,
                configured: false,
                measurementId: "G-9MQSDGM3GE",
                range: rangeKey,
                message: setup.reason,
            });
        }

        const { client, property } = setup;

        const [
            summaryRes,
            dailyRes,
            pagesRes,
            channelsRes,
            countriesRes,
            devicesRes,
            realtimeRes,
        ] = await Promise.allSettled([
            client.runReport({
                property,
                dateRanges: [{ startDate, endDate: "today" }],
                metrics: [
                    { name: "activeUsers" },
                    { name: "newUsers" },
                    { name: "sessions" },
                    { name: "screenPageViews" },
                    { name: "averageSessionDuration" },
                    { name: "engagementRate" },
                    { name: "bounceRate" },
                ],
            }),
            client.runReport({
                property,
                dateRanges: [{ startDate, endDate: "today" }],
                dimensions: [{ name: "date" }],
                metrics: [
                    { name: "activeUsers" },
                    { name: "sessions" },
                    { name: "screenPageViews" },
                ],
                orderBys: [{ dimension: { dimensionName: "date" } }],
            }),
            client.runReport({
                property,
                dateRanges: [{ startDate, endDate: "today" }],
                dimensions: [{ name: "pagePath" }, { name: "pageTitle" }],
                metrics: [{ name: "screenPageViews" }, { name: "activeUsers" }],
                orderBys: [{ metric: { metricName: "screenPageViews" }, desc: true }],
                limit: 10,
            }),
            client.runReport({
                property,
                dateRanges: [{ startDate, endDate: "today" }],
                dimensions: [{ name: "sessionDefaultChannelGroup" }],
                metrics: [{ name: "sessions" }, { name: "activeUsers" }],
                orderBys: [{ metric: { metricName: "sessions" }, desc: true }],
                limit: 8,
            }),
            client.runReport({
                property,
                dateRanges: [{ startDate, endDate: "today" }],
                dimensions: [{ name: "country" }],
                metrics: [{ name: "activeUsers" }, { name: "sessions" }],
                orderBys: [{ metric: { metricName: "activeUsers" }, desc: true }],
                limit: 8,
            }),
            client.runReport({
                property,
                dateRanges: [{ startDate, endDate: "today" }],
                dimensions: [{ name: "deviceCategory" }],
                metrics: [{ name: "activeUsers" }, { name: "sessions" }],
                orderBys: [{ metric: { metricName: "activeUsers" }, desc: true }],
            }),
            client.runRealtimeReport({
                property,
                metrics: [{ name: "activeUsers" }],
            }),
        ]);

        // If the primary summary report failed, surface the GA4 error clearly
        if (summaryRes.status === "rejected") {
            console.error("GA4 summary error:", summaryRes.reason);
            return res.status(502).json({
                success: false,
                configured: true,
                message:
                    summaryRes.reason?.details ||
                    summaryRes.reason?.message ||
                    "Failed to query Google Analytics Data API.",
            });
        }

        const summaryRow = summaryRes.value[0]?.rows?.[0]?.metricValues || [];
        const summary = {
            activeUsers: num(summaryRow[0]?.value),
            newUsers: num(summaryRow[1]?.value),
            sessions: num(summaryRow[2]?.value),
            pageViews: num(summaryRow[3]?.value),
            avgSessionDuration: num(summaryRow[4]?.value),
            engagementRate: num(summaryRow[5]?.value) * 100,
            bounceRate: num(summaryRow[6]?.value) * 100,
        };

        const daily =
            dailyRes.status === "fulfilled"
                ? (dailyRes.value[0]?.rows || []).map((r) => {
                      const raw = r.dimensionValues?.[0]?.value || "";
                      const formatted =
                          raw.length === 8
                              ? `${raw.slice(0, 4)}-${raw.slice(4, 6)}-${raw.slice(6, 8)}`
                              : raw;
                      return {
                          date: formatted,
                          users: num(r.metricValues?.[0]?.value),
                          sessions: num(r.metricValues?.[1]?.value),
                          pageViews: num(r.metricValues?.[2]?.value),
                      };
                  })
                : [];

        const topPages =
            pagesRes.status === "fulfilled"
                ? (pagesRes.value[0]?.rows || []).map((r) => ({
                      path: r.dimensionValues?.[0]?.value || "/",
                      title: r.dimensionValues?.[1]?.value || "(untitled)",
                      pageViews: num(r.metricValues?.[0]?.value),
                      users: num(r.metricValues?.[1]?.value),
                  }))
                : [];

        const channels =
            channelsRes.status === "fulfilled"
                ? (channelsRes.value[0]?.rows || []).map((r) => ({
                      channel: r.dimensionValues?.[0]?.value || "Other",
                      sessions: num(r.metricValues?.[0]?.value),
                      users: num(r.metricValues?.[1]?.value),
                  }))
                : [];

        const countries =
            countriesRes.status === "fulfilled"
                ? (countriesRes.value[0]?.rows || []).map((r) => ({
                      country: r.dimensionValues?.[0]?.value || "Unknown",
                      users: num(r.metricValues?.[0]?.value),
                      sessions: num(r.metricValues?.[1]?.value),
                  }))
                : [];

        const devices =
            devicesRes.status === "fulfilled"
                ? (devicesRes.value[0]?.rows || []).map((r) => ({
                      device: r.dimensionValues?.[0]?.value || "desktop",
                      users: num(r.metricValues?.[0]?.value),
                      sessions: num(r.metricValues?.[1]?.value),
                  }))
                : [];

        const realtimeUsers =
            realtimeRes.status === "fulfilled"
                ? num(realtimeRes.value[0]?.rows?.[0]?.metricValues?.[0]?.value)
                : 0;

        return res.status(200).json({
            success: true,
            configured: true,
            measurementId: "G-9MQSDGM3GE",
            range: rangeKey,
            realtimeUsers,
            summary,
            daily,
            topPages,
            channels,
            countries,
            devices,
        });
    } catch (error) {
        console.error("Admin analytics error:", error);
        return res.status(500).json({
            success: false,
            message: error.message || "Unexpected error loading Google Analytics data.",
        });
    }
};
