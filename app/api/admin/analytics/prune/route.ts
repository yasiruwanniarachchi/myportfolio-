import { NextResponse, type NextRequest } from "next/server";
import connectDB from "@/lib/mongodb";
import SiteSettings from "@/models/SiteSettings";
import VisitorEvent from "@/models/VisitorEvent";
import { getAdminSession } from "@/lib/auth";

export async function GET(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { success: false, error: "Unauthorized. Admin authentication required." },
      { status: 401 }
    );
  }

  try {
    const conn = await connectDB();
    if (!conn) {
      return NextResponse.json(
        { success: false, error: "Database connection unavailable." },
        { status: 503 }
      );
    }

    const daysParam = request.nextUrl.searchParams.get("days");
    const settings = (await SiteSettings.findOne({ key: "main" })
      .select("dataRetentionDays")
      .lean()) as { dataRetentionDays?: number } | null;

    const retentionDays = Math.max(
      7,
      Number(daysParam) || settings?.dataRetentionDays || 180
    );
    const cutoff = new Date(Date.now() - retentionDays * 86_400_000);
    const count = await VisitorEvent.countDocuments({
      createdAt: { $lt: cutoff },
    });

    return NextResponse.json({
      success: true,
      retentionDays,
      expiredCount: count,
      cutoff: cutoff.toISOString(),
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to check expired logs";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { success: false, error: "Unauthorized. Admin authentication required." },
      { status: 401 }
    );
  }

  try {
    const conn = await connectDB();
    if (!conn) {
      return NextResponse.json(
        { success: false, error: "Database connection unavailable." },
        { status: 503 }
      );
    }

    let requestedDays: number | undefined;
    try {
      const body = (await request.json()) as { retentionDays?: number };
      if (body?.retentionDays) requestedDays = Number(body.retentionDays);
    } catch {
      // Optional body
    }

    const settings = (await SiteSettings.findOne({ key: "main" })
      .select("dataRetentionDays")
      .lean()) as { dataRetentionDays?: number } | null;

    const retentionDays = Math.min(
      1825,
      Math.max(7, Math.round(requestedDays || settings?.dataRetentionDays || 180))
    );
    const cutoff = new Date(Date.now() - retentionDays * 86_400_000);

    const result = await VisitorEvent.deleteMany({
      createdAt: { $lt: cutoff },
    });

    return NextResponse.json({
      success: true,
      retentionDays,
      deletedCount: result.deletedCount || 0,
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to prune logs";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
