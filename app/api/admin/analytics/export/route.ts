import { NextResponse, type NextRequest } from "next/server";
import connectDB from "@/lib/mongodb";
import VisitorEvent from "@/models/VisitorEvent";
import { getAdminSession } from "@/lib/auth";
import {
  formatColomboDateTime,
  getColomboDateString,
} from "@/lib/seasonalEngine";

export const dynamic = "force-dynamic";

function csvEscape(value: unknown): string {
  const s = value === null || value === undefined ? "" : String(value);
  if (/[",\r\n]/.test(s)) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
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
    const range = request.nextUrl.searchParams.get("range") || "30d";
    const format = request.nextUrl.searchParams.get("format") || "csv";

    const conn = await connectDB();
    if (!conn) {
      return NextResponse.json(
        { success: false, error: "Database connection unavailable." },
        { status: 503 }
      );
    }

    const match: Record<string, unknown> = { isBot: { $ne: true } };
    const now = new Date();
    if (range === "today") {
      const todayColombo = getColomboDateString(now);
      match.createdAt = { $gte: new Date(`${todayColombo}T00:00:00+05:30`) };
    } else if (range === "7d" || range === "30d" || range === "90d") {
      const days = range === "7d" ? 7 : range === "90d" ? 90 : 30;
      match.createdAt = { $gte: new Date(now.getTime() - days * 86_400_000) };
    }

    const rows = (await VisitorEvent.find(match)
      .select(
        "eventType path target referrerSource country city deviceType browser os createdAt"
      )
      .sort({ createdAt: -1 })
      .limit(5000)
      .lean()) as Array<{
      eventType: string;
      path: string;
      target: string | null;
      referrerSource: string;
      country: string;
      city: string | null;
      deviceType: string;
      browser: string;
      os: string;
      createdAt: Date;
    }>;

    const cleanRows = rows.map((r) => ({
      timestamp_colombo: formatColomboDateTime(r.createdAt),
      timestamp_iso: new Date(r.createdAt).toISOString(),
      eventType: r.eventType,
      path: r.path,
      target: r.target || "",
      referrerSource: r.referrerSource || "Direct",
      country: r.country || "Unknown",
      city: r.city || "",
      deviceType: r.deviceType || "desktop",
      browser: r.browser || "Other",
      os: r.os || "Other",
    }));

    const stamp = getColomboDateString();

    if (format === "json") {
      return new NextResponse(JSON.stringify(cleanRows, null, 2), {
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Content-Disposition": `attachment; filename="portfolio-analytics-${range}-${stamp}.json"`,
        },
      });
    }

    const header = [
      "timestamp_colombo",
      "eventType",
      "path",
      "target",
      "referrerSource",
      "country",
      "city",
      "deviceType",
      "browser",
      "os",
    ];

    const csvLines = [
      header.join(","),
      ...cleanRows.map((row) =>
        header
          .map((col) => csvEscape(row[col as keyof typeof row]))
          .join(",")
      ),
    ];

    return new NextResponse(csvLines.join("\n"), {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="portfolio-analytics-${range}-${stamp}.csv"`,
      },
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to export analytics";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
