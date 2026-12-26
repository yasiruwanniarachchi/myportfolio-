import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/mongodb";
import Project, {
  PROJECT_CATEGORY_ENUM,
  PROJECT_STATUS_ENUM,
} from "@/models/Project";
import { getAdminSession } from "@/lib/auth";
import { uploadImageBuffer } from "@/lib/cloudinary";
import { normalizeProject } from "@/lib/normalizeProject";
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

// ─── POST: Authenticated creation (supports JSON URLs and multipart/form-data) ─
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

    const contentType = request.headers.get("content-type") || "";
    let payload;

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();

      const title = String(formData.get("title") || "").trim();
      const category = String(formData.get("category") || "").trim();
      const statusRaw = String(formData.get("status") || "Completed").trim();
      const status = PROJECT_STATUS_ENUM.includes(statusRaw)
        ? statusRaw
        : "Completed";
      const shortDescription = String(
        formData.get("shortDescription") || formData.get("description") || ""
      ).trim();
      const fullDescription = String(
        formData.get("fullDescription") || ""
      ).trim();
      const problem = String(formData.get("problem") || "").trim();
      const solution = String(formData.get("solution") || "").trim();
      const result = String(formData.get("result") || "").trim();
      const techStack = parseListField(
        formData.get("techStack") || formData.get("tags")
      );
      const role = String(formData.get("role") || "Lead Engineer").trim();
      const date = String(formData.get("date") || "").trim();
      const isFeatured = parseBooleanField(formData.get("isFeatured"), true);

      const github = String(
        formData.get("github") || formData.get("githubUrl") || ""
      ).trim();
      const liveDemo = String(
        formData.get("liveDemo") || formData.get("liveDemoUrl") || ""
      ).trim();
      const video = String(
        formData.get("video") || formData.get("videoUrl") || ""
      ).trim();

      // Thumbnail: either File or string URL
      let thumbnail = "";
      const thumbEntry = formData.get("thumbnail");
      if (thumbEntry && typeof thumbEntry.arrayBuffer === "function" && thumbEntry.size > 0) {
        const buffer = Buffer.from(await thumbEntry.arrayBuffer());
        const uploaded = await uploadImageBuffer(buffer, "portfolio-projects");
        thumbnail = uploaded?.secure_url || "";
      } else if (typeof thumbEntry === "string") {
        thumbnail = thumbEntry.trim();
      }

      // Gallery: existing URLs + newly uploaded Files
      const gallery = parseListField(formData.get("galleryUrls"));
      const galleryFiles = formData
        .getAll("gallery")
        .concat(formData.getAll("images"))
        .filter((f) => f && typeof f.arrayBuffer === "function" && f.size > 0);

      for (const file of galleryFiles) {
        const buffer = Buffer.from(await file.arrayBuffer());
        const uploaded = await uploadImageBuffer(buffer, "portfolio-projects");
        if (uploaded?.secure_url) {
          gallery.push(uploaded.secure_url);
        }
      }

      if (!thumbnail && gallery.length > 0) {
        thumbnail = gallery[0];
      }

      payload = {
        title,
        category,
        status,
        thumbnail,
        gallery,
        images: Array.from(new Set([thumbnail, ...gallery].filter(Boolean))),
        shortDescription,
        fullDescription,
        problem,
        solution,
        result,
        techStack,
        role,
        date,
        isFeatured,
        links: { github, liveDemo, video },
        githubUrl: github,
        liveDemoUrl: liveDemo,
        videoUrl: video,
      };
    } else {
      const body = await request.json();
      const title = String(body.title || "").trim();
      const category = String(body.category || "").trim();
      const statusRaw = String(body.status || "Completed").trim();
      const status = PROJECT_STATUS_ENUM.includes(statusRaw)
        ? statusRaw
        : "Completed";
      const thumbnail = String(body.thumbnail || "").trim();
      const gallery = parseListField(body.gallery);
      const shortDescription = String(
        body.shortDescription || body.description || ""
      ).trim();
      const fullDescription = String(body.fullDescription || "").trim();
      const problem = String(body.problem || "").trim();
      const solution = String(body.solution || "").trim();
      const result = String(body.result || "").trim();
      const techStack = parseListField(body.techStack);
      const role = String(body.role || "Lead Engineer").trim();
      const date = String(body.date || "").trim();
      const isFeatured = parseBooleanField(body.isFeatured, true);

      const github = String(
        body.links?.github ?? body.githubUrl ?? ""
      ).trim();
      const liveDemo = String(
        body.links?.liveDemo ?? body.liveDemoUrl ?? ""
      ).trim();
      const video = String(
        body.links?.video ?? body.videoUrl ?? ""
      ).trim();

      payload = {
        title,
        category,
        status,
        thumbnail,
        gallery,
        images: Array.from(new Set([thumbnail, ...gallery].filter(Boolean))),
        shortDescription,
        fullDescription,
        problem,
        solution,
        result,
        techStack,
        role,
        date,
        isFeatured,
        links: { github, liveDemo, video },
        githubUrl: github,
        liveDemoUrl: liveDemo,
        videoUrl: video,
      };
    }

    if (!payload.title || !payload.category || !payload.shortDescription) {
      return NextResponse.json(
        {
          success: false,
          error: "Title, category, and short description are required.",
        },
        { status: 400 }
      );
    }

    if (!PROJECT_CATEGORY_ENUM.includes(payload.category)) {
      return NextResponse.json(
        {
          success: false,
          error: `Invalid category. Must be one of: ${PROJECT_CATEGORY_ENUM.join(", ")}`,
        },
        { status: 400 }
      );
    }

    if (!payload.thumbnail) {
      return NextResponse.json(
        { success: false, error: "Please upload a thumbnail cover image." },
        { status: 400 }
      );
    }

    const count = await Project.countDocuments();
    const project = await Project.create({
      ...payload,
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
