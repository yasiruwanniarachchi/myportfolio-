import { NextResponse, type NextRequest } from "next/server";
import connectDB from "@/lib/mongodb";
import VisitorEvent from "@/models/VisitorEvent";
import { getAdminSession } from "@/lib/auth";
import {
  COLOMBO_TZ,
  formatColomboDateTime,
  getColomboDateString,
} from "@/lib/seasonalEngine";
import type {
  AnalyticsDashboardData,
  AnalyticsRange,
  VisitorEventType,
} from "@/src/types/seasonalAnalytics";

export const dynamic = "force-dynamic";

function getRangeStartDate(range: AnalyticsRange): Date | null {
  const now = new Date();
  if (range === "all") return null;

  if (range === "today") {
    const todayColombo = getColomboDateString(now);
    // Asia/Colombo is fixed UTC+05:30 (no DST)
    return new Date(`${todayColombo}T00:00:00+05:30`);
  }

  const days = range === "7d" ? 7 : range === "90d" ? 90 : 30;
  return new Date(now.getTime() - days * 86_400_000);
}

export async function GET(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { success: false, error: "Unauthorized. Admin authentication required." },
      { status: 401 }
    );
  }

  try {
    const rangeParam = (request.nextUrl.searchParams.get("range") || "30d") as AnalyticsRange;
    const range: AnalyticsRange = ["today", "7d", "30d", "90d", "all"].includes(
      rangeParam
    )
      ? rangeParam
      : "30d";

    const conn = await connectDB();
    if (!conn) {
      return NextResponse.json(
        { success: false, error: "Database connection unavailable." },
        { status: 503 }
      );
    }

    const startDate = getRangeStartDate(range);
    const matchFilter: Record<string, unknown> = { isBot: { $ne: true } };
    if (startDate) {
      matchFilter.createdAt = { $gte: startDate };
    }

    const todayColombo = getColomboDateString();
    const todayStart = new Date(`${todayColombo}T00:00:00+05:30`);
    const fiveMinAgo = new Date(Date.now() - 5 * 60 * 1000);

    const [
      totalPageViews,
      uniqueSessions,
      todaySessions,
      activeSessions,
      eventTypeCounts,
      dailyTrendRaw,
      referrersRaw,
      devicesRaw,
      countriesRaw,
      topPagesRaw,
      topProjectsRaw,
      browsersRaw,
      osRaw,
      recentRaw,
    ] = await Promise.all([
      VisitorEvent.countDocuments({ ...matchFilter, eventType: "page_view" }),
      VisitorEvent.distinct("sessionHash", matchFilter),
      VisitorEvent.distinct("sessionHash", {
        isBot: { $ne: true },
        createdAt: { $gte: todayStart },
      }),
      VisitorEvent.distinct("sessionHash", {
        isBot: { $ne: true },
        createdAt: { $gte: fiveMinAgo },
      }),
      VisitorEvent.aggregate([
        { $match: matchFilter },
        { $group: { _id: "$eventType", count: { $sum: 1 } } },
      ]),
      VisitorEvent.aggregate([
        { $match: matchFilter },
        {
          $group: {
            _id: {
              $dateToString: {
                format: "%Y-%m-%d",
                date: "$createdAt",
                timezone: COLOMBO_TZ,
              },
            },
            pageViews: {
              $sum: { $cond: [{ $eq: ["$eventType", "page_view"] }, 1, 0] },
            },
            sessions: { $addToSet: "$sessionHash" },
          },
        },
        { $sort: { _id: 1 } },
        {
          $project: {
            _id: 0,
            date: "$_id",
            pageViews: 1,
            uniqueVisitors: { $size: "$sessions" },
          },
        },
      ]),
      VisitorEvent.aggregate([
        { $match: { ...matchFilter, eventType: "page_view" } },
        { $group: { _id: "$referrerSource", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
      VisitorEvent.aggregate([
        { $match: { ...matchFilter, eventType: "page_view" } },
        { $group: { _id: "$deviceType", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
      VisitorEvent.aggregate([
        { $match: { ...matchFilter, eventType: "page_view" } },
        { $group: { _id: "$country", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
      VisitorEvent.aggregate([
        { $match: { ...matchFilter, eventType: "page_view" } },
        { $group: { _id: "$path", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 10 },
      ]),
      VisitorEvent.aggregate([
        {
          $match: {
            ...matchFilter,
            eventType: { $in: ["project_view", "project_click"] },
            target: { $ne: null },
          },
        },
        {
          $group: {
            _id: "$target",
            views: {
              $sum: { $cond: [{ $eq: ["$eventType", "project_view"] }, 1, 0] },
            },
            clicks: {
              $sum: { $cond: [{ $eq: ["$eventType", "project_click"] }, 1, 0] },
            },
            total: { $sum: 1 },
          },
        },
        { $sort: { total: -1 } },
        { $limit: 10 },
      ]),
      VisitorEvent.aggregate([
        { $match: { ...matchFilter, eventType: "page_view" } },
        { $group: { _id: "$browser", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 8 },
      ]),
      VisitorEvent.aggregate([
        { $match: { ...matchFilter, eventType: "page_view" } },
        { $group: { _id: "$os", count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 8 },
      ]),
      VisitorEvent.find(matchFilter)
        .select(
          "eventType path target referrerSource country city deviceType browser os createdAt"
        )
        .sort({ createdAt: -1 })
        .limit(50)
        .lean(),
    ]);

    const countsMap = new Map<string, number>();
    for (const row of eventTypeCounts as Array<{ _id: string; count: number }>) {
      countsMap.set(row._id, row.count);
    }

    const data: AnalyticsDashboardData = {
      range,
      kpis: {
        totalPageViews,
        uniqueVisitors: uniqueSessions.length,
        todayVisitors: todaySessions.length,
        activeNow: activeSessions.length,
        projectEngagements:
          (countsMap.get("project_view") || 0) +
          (countsMap.get("project_click") || 0),
        cvDownloads: countsMap.get("cv_download") || 0,
        contactSubmits: countsMap.get("contact_submit") || 0,
        socialClicks: countsMap.get("social_click") || 0,
      },
      dailyTrend: dailyTrendRaw as AnalyticsDashboardData["dailyTrend"],
      referrers: (referrersRaw as Array<{ _id: string; count: number }>).map(
        (r) => ({ name: r._id || "Direct", count: r.count })
      ),
      devices: (devicesRaw as Array<{ _id: string; count: number }>).map((d) => ({
        name: d._id || "desktop",
        count: d.count,
      })),
      countries: (countriesRaw as Array<{ _id: string; count: number }>).map(
        (c) => ({ name: c._id || "Unknown", count: c.count })
      ),
      topPages: (topPagesRaw as Array<{ _id: string; count: number }>).map(
        (p) => ({ path: p._id || "/", count: p.count })
      ),
      topProjects: (
        topProjectsRaw as Array<{
          _id: string;
          views: number;
          clicks: number;
          total: number;
        }>
      ).map((p) => ({
        target: p._id,
        views: p.views,
        clicks: p.clicks,
        total: p.total,
      })),
      browsers: (browsersRaw as Array<{ _id: string; count: number }>).map(
        (b) => ({ name: b._id || "Other", count: b.count })
      ),
      operatingSystems: (osRaw as Array<{ _id: string; count: number }>).map(
        (o) => ({ name: o._id || "Other", count: o.count })
      ),
      recentActivity: (
        recentRaw as Array<{
          _id: { toString(): string };
          eventType: VisitorEventType;
          path: string;
          target: string | null;
          referrerSource: string;
          country: string;
          city: string | null;
          deviceType: string;
          browser: string;
          os: string;
          createdAt: Date;
        }>
      ).map((ev) => ({
        _id: ev._id.toString(),
        eventType: ev.eventType,
        path: ev.path,
        target: ev.target || null,
        referrerSource: ev.referrerSource || "Direct",
        country: ev.country || "Unknown",
        city: ev.city || null,
        deviceType: ev.deviceType || "desktop",
        browser: ev.browser || "Other",
        os: ev.os || "Other",
        createdAt: new Date(ev.createdAt).toISOString(),
        colomboTime: formatColomboDateTime(ev.createdAt),
      })),
    };

    return NextResponse.json({ success: true, data });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to load analytics";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
