import { NextResponse, type NextRequest } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { ADMIN_EXCLUDE_COOKIE } from "@/lib/analyticsHelper";

export async function GET(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { success: false, error: "Unauthorized. Admin authentication required." },
      { status: 401 }
    );
  }

  const excluded = request.cookies.get(ADMIN_EXCLUDE_COOKIE)?.value === "1";
  return NextResponse.json({ success: true, excluded });
}

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { success: false, error: "Unauthorized. Admin authentication required." },
      { status: 401 }
    );
  }

  const body = (await request.json()) as { excluded?: boolean };
  const excluded = Boolean(body.excluded);

  const response = NextResponse.json({ success: true, excluded });

  if (excluded) {
    response.cookies.set(ADMIN_EXCLUDE_COOKIE, "1", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 365, // 1 year
    });
  } else {
    response.cookies.set(ADMIN_EXCLUDE_COOKIE, "", {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 0,
    });
  }

  return response;
}
