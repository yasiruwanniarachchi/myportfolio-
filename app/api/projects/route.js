import { NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import connectDB from "@/lib/mongodb";
import Project from "@/models/Project";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// ─── Helper: Upload Buffer to Cloudinary ─────────────────────────────────────
async function uploadToCloudinary(buffer) {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: "portfolio-projects",
        resource_type: "image",
        transformation: [{ width: 1400, height: 900, crop: "limit", quality: "auto" }],
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    uploadStream.end(buffer);
  });
}

// ─── GET: Fetch all projects ─────────────────────────────────────────────────
export async function GET() {
  try {
    const conn = await connectDB();
    if (!conn) {
      return NextResponse.json({ success: true, data: [] });
    }
    const projects = await Project.find({}).sort({ createdAt: -1 }).lean();
    return NextResponse.json({ success: true, data: projects });
  } catch (error) {
    console.warn("GET /api/projects database offline or unconfigured:", error.message);
    return NextResponse.json({ success: true, data: [] });
  }
}

// ─── POST: Create a new project with Multi-Image Support ─────────────────────
export async function POST(request) {
  try {
    const conn = await connectDB();
    if (!conn) {
      return NextResponse.json(
        { success: false, error: "Database not connected. Please check your MongoDB configuration in .env.local" },
        { status: 503 }
      );
    }

    const formData = await request.formData();
    const title = formData.get("title");
    const category = formData.get("category");
    const description = formData.get("description");
    const detailedDescription = formData.get("detailedDescription") || "";
    const tagsRaw = formData.get("tags") || "";
    const liveUrl = formData.get("liveUrl") || "";
    const githubUrl = formData.get("githubUrl") || "";

    // Parse tags array
    const tags = tagsRaw
      ? tagsRaw
          .toString()
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean)
      : [];

    // Collect multiple image files
    let imageFiles = formData.getAll("images");
    if ((!imageFiles || imageFiles.length === 0) && formData.get("image")) {
      imageFiles = [formData.get("image")];
    }

    // Filter valid files
    const validImageFiles = imageFiles.filter(
      (f) => f && typeof f.arrayBuffer === "function" && f.size > 0
    );

    if (!title || !category || !description) {
      return NextResponse.json(
        { success: false, error: "Title, category, and description are required" },
        { status: 400 }
      );
    }

    if (validImageFiles.length === 0) {
      return NextResponse.json(
        { success: false, error: "Please upload at least one project photo" },
        { status: 400 }
      );
    }

    // Upload each image in sequence and preserve order 1, 2, 3...
    const uploadedImages = [];
    for (let i = 0; i < validImageFiles.length; i++) {
      const file = validImageFiles[i];
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      const uploadResult = await uploadToCloudinary(buffer);

      uploadedImages.push({
        url: uploadResult.secure_url,
        order: i + 1,
        caption: file.name || `Photo ${i + 1}`,
      });
    }

    const primaryImageUrl = uploadedImages[0]?.url || "";

    // Save project to MongoDB
    const project = await Project.create({
      title,
      category,
      description,
      detailedDescription: detailedDescription || description,
      imageUrl: primaryImageUrl,
      images: uploadedImages,
      tags,
      liveUrl,
      githubUrl,
    });

    return NextResponse.json({ success: true, data: project }, { status: 201 });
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
