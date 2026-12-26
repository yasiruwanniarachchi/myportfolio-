import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Skill from "@/models/Skill";
import { getAdminSession } from "@/lib/auth";

// ─── GET: Public fetch of all skills ─────────────────────────────────────────
export async function GET() {
  try {
    const conn = await connectDB();
    if (!conn) {
      return NextResponse.json({ success: true, data: [] });
    }
    const skills = await Skill.find({}).sort({ order: 1, createdAt: 1 }).lean();
    return NextResponse.json({ success: true, data: skills });
  } catch (error) {
    console.warn("GET /api/skills database offline or unconfigured:", error.message);
    return NextResponse.json({ success: true, data: [] });
  }
}

// ─── POST: Authenticated skill creation ──────────────────────────────────────
export async function POST(request) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json(
        { success: false, error: "Unauthorized. Admin authentication required." },
        { status: 401 }
      );
    }

    const conn = await connectDB();
    if (!conn) {
      return NextResponse.json(
        { success: false, error: "Database not connected" },
        { status: 503 }
      );
    }

    const body = await request.json();
    const { name, category, order, level } = body;

    if (!name || !category) {
      return NextResponse.json(
        { success: false, error: "Name and Category are required" },
        { status: 400 }
      );
    }

    const skill = await Skill.create({
      name: String(name).trim(),
      category: String(category).trim(),
      order: Number(order) || 0,
      level: level || "Advanced",
    });

    return NextResponse.json({ success: true, data: skill }, { status: 201 });
  } catch (error) {
    console.error("POST /api/skills error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to create skill" },
      { status: 500 }
    );
  }
}

// ─── DELETE: Authenticated skill deletion ────────────────────────────────────
export async function DELETE(request) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json(
        { success: false, error: "Unauthorized. Admin authentication required." },
        { status: 401 }
      );
    }

    const conn = await connectDB();
    if (!conn) {
      return NextResponse.json(
        { success: false, error: "Database not connected" },
        { status: 503 }
      );
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Skill ID is required" },
        { status: 400 }
      );
    }

    await Skill.findByIdAndDelete(id);
    return NextResponse.json({ success: true, message: "Skill removed successfully" });
  } catch (error) {
    console.error("DELETE /api/skills error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to delete skill" },
      { status: 500 }
    );
  }
}
