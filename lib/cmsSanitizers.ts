import {
  sanitizeLineArray,
  sanitizeStringArray,
} from "@/lib/cmsRouteFactory";

export function sanitizeExperience(body: Record<string, unknown>) {
  const type =
    body.type === "Field Deployment" ? "Field Deployment" : "Experience";

  const rawDeployments = Array.isArray(body.fieldDeployments)
    ? body.fieldDeployments
    : [];

  const fieldDeployments = rawDeployments
    .map((entry, idx) => {
      const d = (entry || {}) as Record<string, unknown>;
      return {
        id: String(d.id || `fd-${idx + 1}`).trim(),
        title: String(d.title || "").trim(),
        location: String(d.location || "").trim(),
        period: String(d.period || "").trim(),
        description: String(d.description || "").trim(),
        techStack: sanitizeStringArray(d.techStack),
        images: sanitizeStringArray(d.images),
      };
    })
    .filter((d) => d.title.length > 0);

  return {
    type,
    title: String(body.title || "").trim(),
    organization: String(body.organization || "").trim(),
    location: String(body.location || "").trim(),
    period: String(body.period || "").trim(),
    highlights: sanitizeLineArray(body.highlights),
    techStack: sanitizeStringArray(body.techStack),
    images: sanitizeStringArray(body.images),
    fieldDeployments,
    ...(body.order !== undefined ? { order: Number(body.order) || 0 } : {}),
  };
}

export function sanitizeSkillCategory(body: Record<string, unknown>) {
  return {
    title: String(body.title || "").trim(),
    subtitle: String(body.subtitle || "").trim(),
    accentColor: String(body.accentColor || "#3b82f6").trim(),
    icon: String(body.icon || "⚡").trim(),
    skills: sanitizeStringArray(body.skills),
    ...(body.order !== undefined ? { order: Number(body.order) || 0 } : {}),
  };
}

export function sanitizeEducation(body: Record<string, unknown>) {
  return {
    degree: String(body.degree || "").trim(),
    institution: String(body.institution || "").trim(),
    location: String(body.location || "").trim(),
    status: String(body.status || "").trim(),
    researchFocus: String(body.researchFocus || "").trim(),
    coursework: sanitizeStringArray(body.coursework),
    ...(body.order !== undefined ? { order: Number(body.order) || 0 } : {}),
  };
}

export function sanitizeAward(body: Record<string, unknown>) {
  return {
    title: String(body.title || "").trim(),
    rank: String(body.rank || "").trim(),
    event: String(body.event || "").trim(),
    organization: String(body.organization || "").trim(),
    year: String(body.year || "").trim(),
    description: String(body.description || "").trim(),
    image: String(body.image || "").trim(),
    certificateImage: String(
      body.certificateImage ?? body.certificate ?? ""
    ).trim(),
    ...(body.order !== undefined ? { order: Number(body.order) || 0 } : {}),
  };
}

export function sanitizeCertification(body: Record<string, unknown>) {
  return {
    title: String(body.title || "").trim(),
    issuer: String(body.issuer || "").trim(),
    date: String(body.date || "").trim(),
    credentialUrl: String(body.credentialUrl || "").trim(),
    image: String(body.image || "").trim(),
    ...(body.order !== undefined ? { order: Number(body.order) || 0 } : {}),
  };
}

export function sanitizeLeadership(body: Record<string, unknown>) {
  return {
    role: String(body.role || "").trim(),
    organization: String(body.organization || "").trim(),
    period: String(body.period || "").trim(),
    description: String(body.description || "").trim(),
    ...(body.order !== undefined ? { order: Number(body.order) || 0 } : {}),
  };
}
