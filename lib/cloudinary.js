import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export function isCloudinaryConfigured() {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

export async function uploadImageBuffer(buffer, folder = "portfolio-projects") {
  if (!isCloudinaryConfigured()) {
    throw new Error(
      "Cloudinary environment variables (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET) are not configured."
    );
  }

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image",
        transformation: [
          {
            width: 1600,
            height: 1100,
            crop: "limit",
            quality: "auto",
            fetch_format: "auto",
          },
        ],
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    uploadStream.end(buffer);
  });
}

export async function uploadDocumentBuffer(
  buffer,
  folder = "portfolio-documents",
  filename = "Yasiru_Wanniarachchi_CV"
) {
  if (!isCloudinaryConfigured()) {
    throw new Error("Cloudinary environment variables are not configured.");
  }

  const safeName = String(filename)
    .replace(/\.[^.]+$/, "")
    .replace(/[^a-zA-Z0-9_-]/g, "_");

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "raw",
        public_id: `${safeName}_${Date.now()}.pdf`,
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );
    uploadStream.end(buffer);
  });
}

export function extractCloudinaryAssetInfo(url) {
  if (!url || typeof url !== "string" || !url.includes("res.cloudinary.com")) {
    return null;
  }
  try {
    const cleanUrl = url.split("?")[0];
    const isRaw = cleanUrl.includes("/raw/upload/");
    if (isRaw) {
      const match = cleanUrl.match(/\/raw\/upload\/(?:v\d+\/)?(.+)$/);
      return match
        ? { publicId: decodeURIComponent(match[1]), resourceType: "raw", format: "" }
        : null;
    }
    const match = cleanUrl.match(/\/upload\/(?:v\d+\/)?(.+)\.([a-zA-Z0-9]+)$/);
    return match
      ? {
          publicId: decodeURIComponent(match[1]),
          resourceType: "image",
          format: match[2],
        }
      : null;
  } catch {
    return null;
  }
}

export function getCloudinaryPrivateDownloadUrl(url) {
  if (!isCloudinaryConfigured()) return null;
  const info = extractCloudinaryAssetInfo(url);
  if (!info) return null;
  const expiresAt = Math.floor(Date.now() / 1000) + 120;
  return cloudinary.utils.private_download_url(
    info.publicId,
    info.resourceType === "raw" ? "" : info.format || "pdf",
    {
      resource_type: info.resourceType,
      type: "upload",
      attachment: true,
      expires_at: expiresAt,
    }
  );
}

export function extractCloudinaryPublicId(url) {
  const info = extractCloudinaryAssetInfo(url);
  return info ? info.publicId : null;
}

export async function deleteCloudinaryImageByUrl(url) {
  if (!isCloudinaryConfigured()) return;
  const info = extractCloudinaryAssetInfo(url);
  if (!info) return;
  try {
    await cloudinary.uploader.destroy(info.publicId, {
      resource_type: info.resourceType,
    });
  } catch (err) {
    console.warn("Cloudinary cleanup warning for", info.publicId, err?.message);
  }
}

export function collectCloudinaryUrls(value, out = new Set()) {
  if (!value) return out;
  if (typeof value === "string") {
    if (value.includes("res.cloudinary.com")) out.add(value.trim());
    return out;
  }
  if (Array.isArray(value)) {
    for (const item of value) collectCloudinaryUrls(item, out);
    return out;
  }
  if (typeof value === "object") {
    for (const val of Object.values(value)) {
      collectCloudinaryUrls(val, out);
    }
  }
  return out;
}

export default cloudinary;
