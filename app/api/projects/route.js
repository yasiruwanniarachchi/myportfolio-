import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/mongodb";
import Project, { PROJECT_CATEGORY_ENUM } from "@/models/Project";
import { getAdminSession } from "@/lib/auth";
import { uploadImageBuffer } from "@/lib/cloudinary";
import { buildFullDescription, normalizeProject } from "@/lib/normalizeProject";
import { revalidatePortfolioPaths } from "@/lib/cmsRouteFactory";

function parseListField(raw) {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    return raw.map((item) => String(item).trim()).filter(Boolean);
  }
  const str = String(raw).trim();
  if (!str) return [];
  if (str.startsWith("[")) {
    try {
      const parsed = JSON.parse(str);
      if (Array.isArray(parsed)) {
        return parsed.map((item) => String(item).trim()).filter(Boolean);
      }
    } catch {
      // Fall back to comma splitting
    }
  }
  return str
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function parseBooleanField(raw, defaultValue = true) {
  if (raw === null || raw === undefined || raw === "") return defaultValue;
  if (typeof raw === "boolean") return raw;
  const lowered = String(raw).trim().toLowerCase();
  return lowered === "true" || lowered === "1" || lowered === "yes";
}

// ─── GET: Public fetch of all projects ───────────────────────────────────────
export async function GET() {
  try {
    const conn = await connectDB();
    if (!conn) {
      return NextResponse.json({ success: true, data: [] });
    }
    const projects = await Project.find({})
      .sort({ order: 1, isFeatured: -1, createdAt: -1 })
      .lean();
    const normalized = projects.map((doc) => normalizeProject(doc));
    return NextResponse.json({ success: true, data: normalized });
  } catch (error) {
    console.warn("GET /api/projects error:", error.message);
    return NextResponse.json({ success: true, data: [] });
  }
}

// ─── POST: Authenticated creation of a project with multi-photo Cloudinary upload ─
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
        { success: false, error: "Database connection unavailable." },
        { status: 503 }
      );
    }

    const formData = await request.formData();

    const title = String(formData.get("title") || "").trim();
    const category = String(formData.get("category") || "").trim();
    const shortDescription = String(
      formData.get("shortDescription") || formData.get("description") || ""
    ).trim();
    const problem = String(formData.get("problem") || "").trim();
    const solution = String(formData.get("solution") || "").trim();
    const result = String(formData.get("result") || "").trim();
    const fullDescriptionRaw = String(
      formData.get("fullDescription") || formData.get("detailedDescription") || ""
    ).trim();
    const fullDescription = buildFullDescription(
      fullDescriptionRaw,
      problem,
      solution,
      result
    );
    const techStack = parseListField(
      formData.get("techStack") || formData.get("tags")
    );
    const role = String(formData.get("role") || "Lead Engineer").trim();
    const date = String(formData.get("date") || "").trim();
    const isFeatured = parseBooleanField(formData.get("isFeatured"), true);
    const githubUrl = String(formData.get("githubUrl") || "").trim();
    const liveDemoUrl = String(
      formData.get("liveDemoUrl") || formData.get("liveUrl") || ""
    ).trim();
    const videoUrl = String(formData.get("videoUrl") || "").trim();

    if (!title || !category || !shortDescription) {
      return NextResponse.json(
        {
          success: false,
          error: "Title, category, and short description are required.",
        },
        { status: 400 }
      );
    }

    if (!PROJECT_CATEGORY_ENUM.includes(category)) {
      return NextResponse.json(
        {
          success: false,
          error: `Invalid category. Must be one of: ${PROJECT_CATEGORY_ENUM.join(", ")}`,
        },
        { status: 400 }
      );
    }

    // Collect uploaded files in exact order chosen by admin
    let imageFiles = formData.getAll("images");
    if ((!imageFiles || imageFiles.length === 0) && formData.get("image")) {
      imageFiles = [formData.get("image")];
    }

    const validImageFiles = imageFiles.filter(
      (f) => f && typeof f.arrayBuffer === "function" && f.size > 0
    );

    // Optional pre-existing Cloudinary URLs if supplied
    const providedImageUrls = parseListField(formData.get("existingImages"));

    if (validImageFiles.length === 0 && providedImageUrls.length === 0) {
      return NextResponse.json(
        { success: false, error: "Please upload at least one project photo." },
        { status: 400 }
      );
    }

    const uploadedUrls = [...providedImageUrls];
    for (const file of validImageFiles) {
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const uploadResult = await uploadImageBuffer(buffer);
      if (uploadResult?.secure_url) {
        uploadedUrls.push(uploadResult.secure_url);
      }
    }

    const count = await Project.countDocuments();
    const project = await Project.create({
      title,
      category,
      images: uploadedUrls,
      shortDescription,
      fullDescription,
      problem,
      solution,
      result,
      techStack,
      role,
      date,
      isFeatured,
      githubUrl,
      liveDemoUrl,
      videoUrl,
      order: count,
    });

    revalidatePortfolioPaths();

    return NextResponse.json(
      { success: true, data: normalizeProject(project.toObject()) },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/projects error:", error);
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((e) => e.message);
      return NextResponse.json(
        { success: false, error: messages.join(", ") },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { success: false, error: error.message || "Failed to create project" },
      { status: 500 }
    );
  }
}

// ─── PATCH: Authenticated bulk reorder of projects ───────────────────────────
export async function PATCH(request) {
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
        { success: false, error: "Database connection unavailable." },
        { status: 503 }
      );
    }

    const body = await request.json();
    if (!Array.isArray(body.orderedIds)) {
      return NextResponse.json(
        { success: false, error: "orderedIds array is required." },
        { status: 400 }
      );
    }

    const validIds = body.orderedIds
      .map((id) => String(id))
      .filter((id) => mongoose.Types.ObjectId.isValid(id));

    if (validIds.length > 0) {
      await Project.bulkWrite(
        validIds.map((id, index) => ({
          updateOne: {
            filter: { _id: id },
            update: { $set: { order: index } },
          },
        }))
      );
    }

    revalidatePortfolioPaths();
    const updated = await Project.find({})
      .sort({ order: 1, isFeatured: -1, createdAt: -1 })
      .lean();
    return NextResponse.json({
      success: true,
      data: updated.map((doc) => normalizeProject(doc)),
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message || "Failed to reorder projects" },
      { status: 500 }
    );
  }
}

// ─── PUT / DELETE fallback guard on collection route ─────────────────────────
export async function PUT() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { success: false, error: "Unauthorized. Admin authentication required." },
      { status: 401 }
    );
  }
  return NextResponse.json(
    { success: false, error: "Use /api/projects/[id] to update a project." },
    { status: 400 }
  );
}

export async function DELETE() {
  const session = await getAdminSession();
  if (!session) {
    return NextResponse.json(
      { success: false, error: "Unauthorized. Admin authentication required." },
      { status: 401 }
    );
  }
  return NextResponse.json(
    { success: false, error: "Use /api/projects/[id] to delete a project." },
    { status: 400 }
  );
}
