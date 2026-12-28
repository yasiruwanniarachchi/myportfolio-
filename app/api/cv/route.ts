import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import SiteSettings from "@/models/SiteSettings";
import { DEFAULT_SITE_SETTINGS } from "@/lib/seedDefaults";
import { getCloudinaryPrivateDownloadUrl } from "@/lib/cloudinary";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    let cvUrl = DEFAULT_SITE_SETTINGS.cvUrl || "/Yasiru_Wanniarachchi_CV.pdf";

    const conn = await connectDB();
    if (conn) {
      const existing = (await SiteSettings.findOne({ key: "main" }).lean()) as {
        cvUrl?: string;
      } | null;
      if (existing?.cvUrl && existing.cvUrl.trim()) {
        cvUrl = existing.cvUrl.trim();
      }
    }

    const reqUrl = new URL(request.url);
    const isInline = reqUrl.searchParams.get("view") === "1";

    // Cloudinary raw/image PDFs are blocked by default on free plans (401 ACL failure)
    // when accessed directly via res.cloudinary.com. Fetch server-side via signed
    // private_download_url so credentials stay private and visitors always get the PDF.
    if (cvUrl.includes("res.cloudinary.com")) {
      const signedUrl = getCloudinaryPrivateDownloadUrl(cvUrl);
      if (!signedUrl) {
        return NextResponse.json(
          { success: false, error: "CV download is not properly configured." },
          { status: 500 }
        );
      }

      const upstream = await fetch(signedUrl, { cache: "no-store" });
      if (!upstream.ok) {
        return NextResponse.json(
          {
            success: false,
            error: `Unable to retrieve CV document (upstream status ${upstream.status}).`,
          },
          { status: 502 }
        );
      }

      const buffer = await upstream.arrayBuffer();
      const disposition = isInline ? "inline" : "attachment";

      return new NextResponse(buffer, {
        status: 200,
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": `${disposition}; filename="Yasiru_Wanniarachchi_CV.pdf"`,
          "Content-Length": String(buffer.byteLength),
          "Cache-Control": "no-store, max-age=0",
        },
      });
    }

    if (cvUrl.startsWith("/") && !cvUrl.startsWith("//")) {
      return NextResponse.redirect(new URL(cvUrl, request.url));
    }

    if (/^https?:\/\//i.test(cvUrl)) {
      return NextResponse.redirect(cvUrl);
    }

    return NextResponse.json(
      { success: false, error: "Invalid CV URL configured." },
      { status: 404 }
    );
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "Failed to download CV";
    return NextResponse.json(
      { success: false, error: message },
      { status: 500 }
    );
  }
}
