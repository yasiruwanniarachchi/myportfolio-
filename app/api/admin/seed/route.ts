import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { seedPortfolioDatabase } from "@/lib/seedPortfolio";
import { revalidatePortfolioPaths } from "@/lib/cmsRouteFactory";

export async function POST() {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json(
        { success: false, error: "Unauthorized. Admin authentication required." },
        { status: 401 }
      );
    }

    const summary = await seedPortfolioDatabase();
    revalidatePortfolioPaths();

    return NextResponse.json({
      success: true,
      data: summary,
      message: "Portfolio database seeded idempotently.",
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to seed database";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
