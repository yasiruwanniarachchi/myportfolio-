import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import mongoose, { type Model } from "mongoose";
import connectDB from "@/lib/mongodb";
import { getAdminSession } from "@/lib/auth";
import {
  collectCloudinaryUrls,
  deleteCloudinaryImageByUrl,
} from "@/lib/cloudinary";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type AnyModel = Model<any, any, any, any, any, any>;

export function revalidatePortfolioPaths() {
  try {
    revalidatePath("/");
    revalidatePath("/admin");
  } catch {
    // Safe fallback outside Next request lifecycle
  }
}

export function sanitizeStringArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map((v) => String(v).trim()).filter(Boolean);
  }
  if (typeof value === "string") {
    return value
      .split(/\r?\n|,/)
      .map((v) => v.trim())
      .filter(Boolean);
  }
  return [];
}

export function sanitizeLineArray(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.map((v) => String(v).trim()).filter(Boolean);
  }
  if (typeof value === "string") {
    return value
      .split(/\r?\n/)
      .map((v) => v.trim())
      .filter(Boolean);
  }
  return [];
}

export function createCollectionHandlers(
  model: AnyModel,
  sanitizePayload: (body: Record<string, unknown>) => Record<string, unknown>
) {
  async function GET() {
    try {
      const conn = await connectDB();
      if (!conn) {
        return NextResponse.json({ success: true, data: [] });
      }
      const items = await model
        .find({})
        .sort({ order: 1, createdAt: 1 })
        .lean();
      return NextResponse.json({ success: true, data: items });
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Failed to fetch records";
      return NextResponse.json(
        { success: false, error: message },
        { status: 500 }
      );
    }
  }

  async function POST(request: Request) {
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

      const body = (await request.json()) as Record<string, unknown>;
      const payload = sanitizePayload(body);

      if (typeof payload.order !== "number" || Number.isNaN(payload.order)) {
        const count = await model.countDocuments();
        payload.order = count;
      }

      const created = await model.create(payload);
      revalidatePortfolioPaths();
      return NextResponse.json(
        { success: true, data: created.toObject() },
        { status: 201 }
      );
    } catch (error: unknown) {
      const errObj = error as { name?: string; errors?: Record<string, { message: string }>; message?: string };
      if (errObj?.name === "ValidationError" && errObj.errors) {
        const msg = Object.values(errObj.errors)
          .map((e) => e.message)
          .join(", ");
        return NextResponse.json(
          { success: false, error: msg },
          { status: 400 }
        );
      }
      return NextResponse.json(
        { success: false, error: errObj?.message || "Failed to create record" },
        { status: 500 }
      );
    }
  }

  async function PATCH(request: Request) {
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

      const body = (await request.json()) as { orderedIds?: unknown };
      if (!Array.isArray(body.orderedIds)) {
        return NextResponse.json(
          { success: false, error: "orderedIds array is required for reordering." },
          { status: 400 }
        );
      }

      const validIds = body.orderedIds
        .map((id) => String(id))
        .filter((id) => mongoose.Types.ObjectId.isValid(id));

      if (validIds.length > 0) {
        await model.bulkWrite(
          validIds.map((id, index) => ({
            updateOne: {
              filter: { _id: id },
              update: { $set: { order: index } },
            },
          }))
        );
      }

      revalidatePortfolioPaths();
      const updated = await model
        .find({})
        .sort({ order: 1, createdAt: 1 })
        .lean();
      return NextResponse.json({ success: true, data: updated });
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Failed to reorder records";
      return NextResponse.json(
        { success: false, error: message },
        { status: 500 }
      );
    }
  }

  return { GET, POST, PATCH };
}

export function createItemHandlers(
  model: AnyModel,
  sanitizePayload: (body: Record<string, unknown>) => Record<string, unknown>
) {
  async function updateHandler(
    request: Request,
    context: { params: Promise<{ id: string }> }
  ) {
    try {
      const session = await getAdminSession();
      if (!session) {
        return NextResponse.json(
          { success: false, error: "Unauthorized. Admin authentication required." },
          { status: 401 }
        );
      }

      const { id } = await context.params;
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return NextResponse.json(
          { success: false, error: "Invalid record ID." },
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

      const existingDoc = await model.findById(id).lean();
      if (!existingDoc) {
        return NextResponse.json(
          { success: false, error: "Record not found." },
          { status: 404 }
        );
      }

      const body = (await request.json()) as Record<string, unknown>;
      const payload = sanitizePayload(body);

      const updated = await model
        .findByIdAndUpdate(
          id,
          { $set: payload },
          { new: true, runValidators: true }
        )
        .lean();

      if (!updated) {
        return NextResponse.json(
          { success: false, error: "Record not found." },
          { status: 404 }
        );
      }

      // Clean up any Cloudinary images/files removed during update
      const prevUrls = collectCloudinaryUrls(existingDoc);
      const nextUrls = collectCloudinaryUrls(updated);
      const removedUrls = Array.from(prevUrls).filter((u) => !nextUrls.has(u));
      if (removedUrls.length > 0) {
        await Promise.allSettled(
          removedUrls.map((u) => deleteCloudinaryImageByUrl(u))
        );
      }

      revalidatePortfolioPaths();
      return NextResponse.json({ success: true, data: updated });
    } catch (error: unknown) {
      const errObj = error as { name?: string; errors?: Record<string, { message: string }>; message?: string };
      if (errObj?.name === "ValidationError" && errObj.errors) {
        const msg = Object.values(errObj.errors)
          .map((e) => e.message)
          .join(", ");
        return NextResponse.json(
          { success: false, error: msg },
          { status: 400 }
        );
      }
      return NextResponse.json(
        { success: false, error: errObj?.message || "Failed to update record" },
        { status: 500 }
      );
    }
  }

  async function DELETE(
    _request: Request,
    context: { params: Promise<{ id: string }> }
  ) {
    try {
      const session = await getAdminSession();
      if (!session) {
        return NextResponse.json(
          { success: false, error: "Unauthorized. Admin authentication required." },
          { status: 401 }
        );
      }

      const { id } = await context.params;
      if (!mongoose.Types.ObjectId.isValid(id)) {
        return NextResponse.json(
          { success: false, error: "Invalid record ID." },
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

      const deleted = await model.findByIdAndDelete(id).lean();
      if (!deleted) {
        return NextResponse.json(
          { success: false, error: "Record not found." },
          { status: 404 }
        );
      }

      // Clean up all Cloudinary assets referenced by the deleted document
      const urlsToDelete = Array.from(collectCloudinaryUrls(deleted));
      if (urlsToDelete.length > 0) {
        await Promise.allSettled(
          urlsToDelete.map((u) => deleteCloudinaryImageByUrl(u))
        );
      }

      revalidatePortfolioPaths();
      return NextResponse.json({
        success: true,
        message: "Record deleted successfully.",
      });
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "Failed to delete record";
      return NextResponse.json(
        { success: false, error: message },
        { status: 500 }
      );
    }
  }

  return { PUT: updateHandler, PATCH: updateHandler, DELETE };
}
