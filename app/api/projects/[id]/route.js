import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/mongodb";
import Project, {
  PROJECT_CATEGORY_ENUM,
  PROJECT_STATUS_ENUM,
} from "@/models/Project";
import { getAdminSession } from "@/lib/auth";
import {
  deleteCloudinaryImageByUrl,
  uploadImageBuffer,
} from "@/lib/cloudinary";
import { normalizeImages, normalizeProject } from "@/lib/normalizeProject";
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
      // Fallback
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

// ─── GET: Fetch single project by ID ─────────────────────────────────────────
export async function GET(_request, { params }) {
  try {
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, error: "Invalid project ID." },
        { status: 400 }
      );
    }

    const conn = await connectDB();
    if (!conn) {
      return NextResponse.json(
        { success: false, error: "Database connection unavailable." },
        { status: 503 }
      );
    }

    const project = await Project.findById(id).lean();
    if (!project) {
      return NextResponse.json(
        { success: false, error: "Project not found." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: normalizeProject(project),
    });
  } catch (error) {
    console.error("GET /api/projects/[id] error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch project" },
      { status: 500 }
    );
  }
}

// ─── PUT / PATCH: Authenticated update of project ────────────────────────────
export async function PUT(request, { params }) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json(
        { success: false, error: "Unauthorized. Admin authentication required." },
        { status: 401 }
      );
    }

    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, error: "Invalid project ID." },
        { status: 400 }
      );
    }

    const conn = await connectDB();
    if (!conn) {
      return NextResponse.json(
        { success: false, error: "Database connection unavailable." },
        { status: 503 }
      );
    }

    const existingDoc = await Project.findById(id).lean();
    if (!existingDoc) {
      return NextResponse.json(
        { success: false, error: "Project not found." },
        { status: 404 }
      );
    }

    const prevNormalized = normalizeProject(existingDoc);
    const previousUrls = Array.from(
      new Set(
        [
          prevNormalized.thumbnail,
          ...prevNormalized.gallery,
          ...normalizeImages(existingDoc.images, existingDoc.imageUrl),
        ].filter(Boolean)
      )
    );

    const contentType = request.headers.get("content-type") || "";
    let updateFields;

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();

      const title = String(formData.get("title") || "").trim();
      const category = String(formData.get("category") || "").trim();
      const statusRaw = String(
        formData.get("status") || prevNormalized.status || "Completed"
      ).trim();
      const status = PROJECT_STATUS_ENUM.includes(statusRaw)
        ? statusRaw
        : "Completed";
      const shortDescription = String(
        formData.get("shortDescription") || ""
      ).trim();
      const fullDescription = String(
        formData.get("fullDescription") || ""
      ).trim();
      const problem = String(formData.get("problem") || "").trim();
      const solution = String(formData.get("solution") || "").trim();
      const result = String(formData.get("result") || "").trim();
      const techStack = parseListField(formData.get("techStack"));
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

      let thumbnail = prevNormalized.thumbnail;
      const thumbEntry = formData.get("thumbnail");
      if (thumbEntry && typeof thumbEntry.arrayBuffer === "function" && thumbEntry.size > 0) {
        const buffer = Buffer.from(await thumbEntry.arrayBuffer());
        const uploaded = await uploadImageBuffer(buffer, "portfolio-projects");
        thumbnail = uploaded?.secure_url || "";
      } else if (typeof thumbEntry === "string") {
        thumbnail = thumbEntry.trim();
      }

      const gallery = parseListField(formData.get("galleryUrls"));
      const newGalleryFiles = formData
        .getAll("newGallery")
        .filter((f) => f && typeof f.arrayBuffer === "function" && f.size > 0);
      for (const file of newGalleryFiles) {
        const buffer = Buffer.from(await file.arrayBuffer());
        const uploaded = await uploadImageBuffer(buffer, "portfolio-projects");
        if (uploaded?.secure_url) gallery.push(uploaded.secure_url);
      }

      updateFields = {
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

      const title = String(body.title ?? prevNormalized.title).trim();
      const category = String(body.category ?? prevNormalized.category).trim();
      const statusRaw = String(
        body.status ?? prevNormalized.status ?? "Completed"
      ).trim();
      const status = PROJECT_STATUS_ENUM.includes(statusRaw)
        ? statusRaw
        : "Completed";
      const thumbnail = String(
        body.thumbnail ?? prevNormalized.thumbnail
      ).trim();
      const gallery =
        body.gallery !== undefined
          ? parseListField(body.gallery)
          : prevNormalized.gallery;
      const shortDescription = String(
        body.shortDescription ?? prevNormalized.shortDescription
      ).trim();
      const fullDescription = String(
        body.fullDescription ?? prevNormalized.fullDescription
      ).trim();
      const problem = String(body.problem ?? prevNormalized.problem).trim();
      const solution = String(body.solution ?? prevNormalized.solution).trim();
      const result = String(body.result ?? prevNormalized.result).trim();
      const techStack =
        body.techStack !== undefined
          ? parseListField(body.techStack)
          : prevNormalized.techStack;
      const role = String(body.role ?? prevNormalized.role).trim();
      const date = String(body.date ?? prevNormalized.date).trim();
      const isFeatured = parseBooleanField(
        body.isFeatured,
        prevNormalized.isFeatured
      );

      const github = String(
        body.links?.github ?? body.githubUrl ?? prevNormalized.links.github
      ).trim();
      const liveDemo = String(
        body.links?.liveDemo ??
          body.liveDemoUrl ??
          prevNormalized.links.liveDemo
      ).trim();
      const video = String(
        body.links?.video ?? body.videoUrl ?? prevNormalized.links.video
      ).trim();

      updateFields = {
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

    if (
      !updateFields.title ||
      !updateFields.category ||
      !updateFields.shortDescription
    ) {
      return NextResponse.json(
        {
          success: false,
          error: "Title, category, and short description are required.",
        },
        { status: 400 }
      );
    }

    if (!PROJECT_CATEGORY_ENUM.includes(updateFields.category)) {
      return NextResponse.json(
        {
          success: false,
          error: `Invalid category. Must be one of: ${PROJECT_CATEGORY_ENUM.join(", ")}`,
        },
        { status: 400 }
      );
    }

    if (!updateFields.thumbnail) {
      return NextResponse.json(
        { success: false, error: "Thumbnail image is required." },
        { status: 400 }
      );
    }

    const updated = await Project.findByIdAndUpdate(
      id,
      { $set: updateFields },
      { new: true, runValidators: true }
    ).lean();

    const keptUrls = new Set(updateFields.images);
    const removedUrls = previousUrls.filter((url) => !keptUrls.has(url));
    if (removedUrls.length > 0) {
      await Promise.allSettled(
        removedUrls.map((url) => deleteCloudinaryImageByUrl(url))
      );
    }

    revalidatePortfolioPaths();

    return NextResponse.json({
      success: true,
      data: normalizeProject(updated),
    });
  } catch (error) {
    console.error("PUT /api/projects/[id] error:", error);
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((e) => e.message);
      return NextResponse.json(
        { success: false, error: messages.join(", ") },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { success: false, error: error.message || "Failed to update project" },
      { status: 500 }
    );
  }
}

export { PUT as PATCH };

// ─── DELETE: Authenticated delete of project & Cloudinary cleanup ────────────
export async function DELETE(_request, { params }) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json(
        { success: false, error: "Unauthorized. Admin authentication required." },
        { status: 401 }
      );
    }

    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, error: "Invalid project ID." },
        { status: 400 }
      );
    }

    const conn = await connectDB();
    if (!conn) {
      return NextResponse.json(
        { success: false, error: "Database connection unavailable." },
        { status: 503 }
      );
    }

    const deleted = await Project.findByIdAndDelete(id).lean();
    if (!deleted) {
      return NextResponse.json(
        { success: false, error: "Project not found." },
        { status: 404 }
      );
    }

    const norm = normalizeProject(deleted);
    const imagesToDelete = Array.from(
      new Set(
        [
          norm.thumbnail,
          ...norm.gallery,
          ...normalizeImages(deleted.images, deleted.imageUrl),
        ].filter(Boolean)
      )
    );
    if (imagesToDelete.length > 0) {
      await Promise.allSettled(
        imagesToDelete.map((url) => deleteCloudinaryImageByUrl(url))
      );
    }

    revalidatePortfolioPaths();

    return NextResponse.json({
      success: true,
      message: "Project deleted successfully.",
    });
  } catch (error) {
    console.error("DELETE /api/projects/[id] error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to delete project" },
      { status: 500 }
    );
  }
}
