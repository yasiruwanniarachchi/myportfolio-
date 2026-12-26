import { NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import {
  deleteCloudinaryImageByUrl,
  uploadDocumentBuffer,
  uploadImageBuffer,
} from "@/lib/cloudinary";

export async function POST(request: Request) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json(
        { success: false, error: "Unauthorized. Admin authentication required." },
        { status: 401 }
      );
    }

    const formData = await request.formData();
    const folder = String(formData.get("folder") || "portfolio-assets").trim();
    const kind = String(formData.get("kind") || "image").trim(); // "image" | "pdf"

    const files = formData
      .getAll("files")
      .concat(formData.getAll("file"))
      .filter(
        (entry): entry is File =>
          Boolean(entry) &&
          typeof entry !== "string" &&
          typeof entry.arrayBuffer === "function" &&
          entry.size > 0
      );

    if (files.length === 0) {
      return NextResponse.json(
        { success: false, error: "Please select at least one file to upload." },
        { status: 400 }
      );
    }

    const urls: string[] = [];
    for (const file of files) {
      const arrayBuffer = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      if (kind === "pdf" || file.type === "application/pdf") {
        const result = await uploadDocumentBuffer(
          buffer,
          folder || "portfolio-documents",
          file.name || "Yasiru_Wanniarachchi_CV"
        );
        if (result?.secure_url) urls.push(result.secure_url);
      } else {
        const result = await uploadImageBuffer(buffer, folder);
        if (result?.secure_url) urls.push(result.secure_url);
      }
    }

    return NextResponse.json({
      success: true,
      url: urls[0] || "",
      urls,
    });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to upload file";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const session = await getAdminSession();
    if (!session) {
      return NextResponse.json(
        { success: false, error: "Unauthorized. Admin authentication required." },
        { status: 401 }
      );
    }

    const body = (await request.json()) as { url?: string; urls?: string[] };
    const targets: string[] = [];
    if (typeof body.url === "string" && body.url.trim()) {
      targets.push(body.url.trim());
    }
    if (Array.isArray(body.urls)) {
      for (const u of body.urls) {
        if (typeof u === "string" && u.trim()) targets.push(u.trim());
      }
    }

    if (targets.length > 0) {
      await Promise.allSettled(
        targets.map((url) => deleteCloudinaryImageByUrl(url))
      );
    }

    return NextResponse.json({ success: true, deleted: targets.length });
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to delete asset";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
