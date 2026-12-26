import {
  PROJECT_CATEGORIES,
  PROJECT_STATUSES,
  type ProjectItem,
  type ProjectStatus,
} from "@/src/types/cms";

interface RawLegacyImage {
  url?: string;
  order?: number;
}

interface RawProjectDoc {
  _id?: { toString(): string } | string;
  title?: string;
  category?: string;
  status?: string;
  thumbnail?: string;
  gallery?: Array<string | RawLegacyImage>;
  images?: Array<string | RawLegacyImage>;
  imageUrl?: string;
  shortDescription?: string;
  description?: string;
  fullDescription?: string;
  detailedDescription?: string;
  problem?: string;
  solution?: string;
  result?: string;
  techStack?: string[];
  tags?: string[];
  role?: string;
  date?: string;
  isFeatured?: boolean;
  links?: {
    github?: string;
    liveDemo?: string;
    video?: string;
  };
  githubUrl?: string;
  liveDemoUrl?: string;
  liveUrl?: string;
  videoUrl?: string;
  order?: number;
  createdAt?: Date | string;
  updatedAt?: Date | string;
}

const LEGACY_CATEGORY_MAP: Record<string, string> = {
  "electronics & iot": "IoT & Embedded",
  "pcb design": "PCB & Hardware",
  "3d design": "Robotics & 3D",
  "software/system": "Software & AI",
  "cybersecurity": "Software & AI",
};

export function normalizeCategory(rawCategory?: string): string {
  const trimmed = (rawCategory || "").trim();
  if ((PROJECT_CATEGORIES as readonly string[]).includes(trimmed)) {
    return trimmed;
  }
  const mapped = LEGACY_CATEGORY_MAP[trimmed.toLowerCase()];
  return mapped || trimmed || "IoT & Embedded";
}

export function normalizeImages(
  images?: Array<string | RawLegacyImage>,
  legacyImageUrl?: string
): string[] {
  const extracted: string[] = [];

  if (Array.isArray(images) && images.length > 0) {
    const looksLikeLegacyObjects = images.some(
      (item) => typeof item === "object" && item !== null
    );
    const ordered = looksLikeLegacyObjects
      ? [...images].sort((a, b) => {
          const orderA = typeof a === "object" && a ? a.order ?? 0 : 0;
          const orderB = typeof b === "object" && b ? b.order ?? 0 : 0;
          return orderA - orderB;
        })
      : images;

    for (const item of ordered) {
      if (typeof item === "string" && item.trim()) {
        extracted.push(item.trim());
      } else if (
        typeof item === "object" &&
        item !== null &&
        typeof item.url === "string" &&
        item.url.trim()
      ) {
        extracted.push(item.url.trim());
      }
    }
  }

  if (
    extracted.length === 0 &&
    typeof legacyImageUrl === "string" &&
    legacyImageUrl.trim()
  ) {
    extracted.push(legacyImageUrl.trim());
  }

  return Array.from(new Set(extracted));
}

export function normalizeStatus(rawStatus?: string): ProjectStatus {
  const trimmed = (rawStatus || "").trim();
  if ((PROJECT_STATUSES as readonly string[]).includes(trimmed)) {
    return trimmed as ProjectStatus;
  }
  return "Completed";
}

export function normalizeProject(doc: RawProjectDoc): ProjectItem {
  const legacyImages = normalizeImages(doc.images, doc.imageUrl);
  const thumbnail = (doc.thumbnail || legacyImages[0] || "").trim();

  // If `gallery` is explicitly present on the document, respect it; otherwise migrate legacy images
  const gallery = Array.isArray(doc.gallery)
    ? normalizeImages(doc.gallery)
    : legacyImages.length > 1
    ? legacyImages
    : [];

  const combinedImages = Array.from(
    new Set([thumbnail, ...gallery].filter(Boolean))
  );

  const shortDescription = (doc.shortDescription || doc.description || "").trim();
  const fullDescription = (
    doc.fullDescription ||
    doc.detailedDescription ||
    ""
  ).trim();

  const rawStack =
    Array.isArray(doc.techStack) && doc.techStack.length > 0
      ? doc.techStack
      : Array.isArray(doc.tags)
      ? doc.tags
      : [];

  const github = (doc.links?.github || doc.githubUrl || "").trim();
  const liveDemo = (
    doc.links?.liveDemo ||
    doc.liveDemoUrl ||
    doc.liveUrl ||
    ""
  ).trim();
  const video = (doc.links?.video || doc.videoUrl || "").trim();

  const createdAt = doc.createdAt
    ? new Date(doc.createdAt).toISOString()
    : undefined;
  const updatedAt = doc.updatedAt
    ? new Date(doc.updatedAt).toISOString()
    : undefined;

  return {
    _id: typeof doc._id === "string" ? doc._id : doc._id?.toString() || "",
    title: (doc.title || "").trim(),
    category: normalizeCategory(doc.category),
    status: normalizeStatus(doc.status),
    thumbnail,
    gallery,
    images: combinedImages,
    shortDescription,
    fullDescription,
    problem: (doc.problem || "").trim(),
    solution: (doc.solution || "").trim(),
    result: (doc.result || "").trim(),
    techStack: rawStack.map((t) => String(t).trim()).filter(Boolean),
    role: (doc.role || "Lead Engineer").trim(),
    date: (doc.date || "").trim(),
    isFeatured: typeof doc.isFeatured === "boolean" ? doc.isFeatured : true,
    links: { github, liveDemo, video },
    githubUrl: github,
    liveDemoUrl: liveDemo,
    videoUrl: video,
    order: typeof doc.order === "number" ? doc.order : 0,
    createdAt,
    updatedAt,
  };
}
