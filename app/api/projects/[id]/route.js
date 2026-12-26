import { NextResponse } from "next/server";
import mongoose from "mongoose";
import connectDB from "@/lib/mongodb";
import Project, { PROJECT_CATEGORY_ENUM } from "@/models/Project";
import { getAdminSession } from "@/lib/auth";
import {
  deleteCloudinaryImageByUrl,
  uploadImageBuffer,
} from "@/lib/cloudinary";
import {
  buildFullDescription,
  normalizeImages,
  normalizeProject,
} from "@/lib/normalizeProject";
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

// ─── PUT: Authenticated update of project & multi-photo order/edits ──────────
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

    const previousImages = normalizeImages(
      existingDoc.images,
      existingDoc.imageUrl
    );

    const contentType = request.headers.get("content-type") || "";
    let updateFields = {};
    let finalImages = previousImages;

    if (contentType.includes("multipart/form-data")) {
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
        formData.get("fullDescription") || ""
      ).trim();
      const fullDescription = buildFullDescription(
        fullDescriptionRaw,
        problem,
        solution,
        result
      );
      const techStack = parseListField(formData.get("techStack"));
      const role = String(formData.get("role") || "Lead Engineer").trim();
      const date = String(formData.get("date") || "").trim();
      const isFeatured = parseBooleanField(formData.get("isFeatured"), true);
      const githubUrl = String(formData.get("githubUrl") || "").trim();
      const liveDemoUrl = String(formData.get("liveDemoUrl") || "").trim();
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

      // Upload any new images
      const newImageFiles = formData
        .getAll("newImages")
        .filter((f) => f && typeof f.arrayBuffer === "function" && f.size > 0);

      const uploadedNewUrls = [];
      for (const file of newImageFiles) {
        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        const uploadResult = await uploadImageBuffer(buffer);
        if (uploadResult?.secure_url) {
          uploadedNewUrls.push(uploadResult.secure_url);
        }
      }

      // Assemble ordered final images array using imagePlan if provided
      const imagePlanRaw = formData.get("imagePlan");
      if (imagePlanRaw) {
        try {
          const plan = JSON.parse(String(imagePlanRaw));
          if (Array.isArray(plan)) {
            const ordered = [];
            for (const token of plan) {
              if (typeof token !== "string") continue;
              if (token.startsWith("url:")) {
                const url = token.slice(4).trim();
                if (url) ordered.push(url);
              } else if (token.startsWith("file:")) {
                const idx = Number(token.slice(5));
                if (!Number.isNaN(idx) && uploadedNewUrls[idx]) {
                  ordered.push(uploadedNewUrls[idx]);
                }
              }
            }
            finalImages = ordered;
          }
        } catch {
          const kept = parseListField(formData.get("existingImages"));
          finalImages = [...kept, ...uploadedNewUrls];
        }
      } else {
        const kept = parseListField(formData.get("existingImages"));
        finalImages = [...kept, ...uploadedNewUrls];
      }

      if (finalImages.length === 0) {
        return NextResponse.json(
          { success: false, error: "Project must keep at least one image." },
          { status: 400 }
        );
      }

      updateFields = {
        title,
        category,
        images: finalImages,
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
      };
    } else {
      const body = await request.json();
      const category = String(body.category || existingDoc.category || "").trim();
      if (!PROJECT_CATEGORY_ENUM.includes(category)) {
        return NextResponse.json(
          {
            success: false,
            error: `Invalid category. Must be one of: ${PROJECT_CATEGORY_ENUM.join(", ")}`,
          },
          { status: 400 }
        );
      }

      finalImages = Array.isArray(body.images)
        ? body.images.map((u) => String(u).trim()).filter(Boolean)
        : previousImages;

      if (finalImages.length === 0) {
        return NextResponse.json(
          { success: false, error: "Project must keep at least one image." },
          { status: 400 }
        );
      }

      const problem = String(body.problem ?? existingDoc.problem ?? "").trim();
      const solution = String(body.solution ?? existingDoc.solution ?? "").trim();
      const result = String(body.result ?? existingDoc.result ?? "").trim();
      const fullDescription = buildFullDescription(
        String(body.fullDescription ?? existingDoc.fullDescription ?? ""),
        problem,
        solution,
        result
      );

      updateFields = {
        title: String(body.title ?? existingDoc.title ?? "").trim(),
        category,
        images: finalImages,
        shortDescription: String(
          body.shortDescription ?? existingDoc.shortDescription ?? ""
        ).trim(),
        fullDescription,
        problem,
        solution,
        result,
        techStack: parseListField(body.techStack ?? existingDoc.techStack),
        role: String(body.role ?? existingDoc.role ?? "Lead Engineer").trim(),
        date: String(body.date ?? existingDoc.date ?? "").trim(),
        isFeatured: parseBooleanField(
          body.isFeatured,
          typeof existingDoc.isFeatured === "boolean"
            ? existingDoc.isFeatured
            : true
        ),
        githubUrl: String(body.githubUrl ?? existingDoc.githubUrl ?? "").trim(),
        liveDemoUrl: String(
          body.liveDemoUrl ?? existingDoc.liveDemoUrl ?? ""
        ).trim(),
        videoUrl: String(body.videoUrl ?? existingDoc.videoUrl ?? "").trim(),
      };
    }

    const updated = await Project.findByIdAndUpdate(
      id,
      { $set: updateFields },
      { new: true, runValidators: true }
    ).lean();

    // Best-effort cleanup of removed Cloudinary images
    const removedImages = previousImages.filter(
      (url) => !finalImages.includes(url)
    );
    if (removedImages.length > 0) {
      await Promise.allSettled(
        removedImages.map((url) => deleteCloudinaryImageByUrl(url))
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

    // Best-effort cleanup of associated Cloudinary images
    const imagesToDelete = normalizeImages(deleted.images, deleted.imageUrl);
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
