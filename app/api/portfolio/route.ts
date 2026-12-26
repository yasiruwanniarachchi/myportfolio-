import { NextResponse } from "next/server";
import { getPortfolioData } from "@/lib/portfolioServer";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const data = await getPortfolioData();
    return NextResponse.json({ success: true, data });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to load portfolio data";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
