"use client";

import { useState, useRef } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import {
  PROJECT_CATEGORIES,
  PROJECT_STATUSES,
  type ProjectCategory,
  type ProjectItem,
  type ProjectStatus,
} from "@/src/types/cms";
import {
  BORDER_COLOR,
  CARD_BG,
  GRAD,
  deleteAssetFromCloudinary,
  deleteBtnStyle,
  editBtnStyle,
  inputStyle,
  labelStyle,
  primaryBtnStyle,
  smallIconBtn,
  uploadFilesToCloudinary,
} from "./adminStyles";

interface FormState {
  title: string;
  category: ProjectCategory;
  status: ProjectStatus;
  thumbnail: string;
  gallery: string[];
  shortDescription: string;
  fullDescription: string;
  problem: string;
  solution: string;
  result: string;
  techStack: string;
  role: string;
  date: string;
  isFeatured: boolean;
  github: string;
  liveDemo: string;
  video: string;
}

const EMPTY_FORM: FormState = {
  title: "",
  category: "IoT & Embedded",
  status: "Completed",
  thumbnail: "",
  gallery: [],
  shortDescription: "",
  fullDescription: "",
  problem: "",
  solution: "",
  result: "",
  techStack: "",
  role: "System Lead",
  date: "",
  isFeatured: true,
  github: "",
  liveDemo: "",
  video: "",
};

function initialForm(project: ProjectItem | null): FormState {
  if (!project) return EMPTY_FORM;
  const cat = (PROJECT_CATEGORIES as readonly string[]).includes(
    project.category
  )
    ? (project.category as ProjectCategory)
    : "IoT & Embedded";

  const status = (PROJECT_STATUSES as readonly string[]).includes(project.status)
    ? (project.status as ProjectStatus)
    : "Completed";

  return {
    title: project.title || "",
    category: cat,
    status,
    thumbnail: project.thumbnail || project.images?.[0] || "",
    gallery: Array.isArray(project.gallery) ? project.gallery : [],
    shortDescription: project.shortDescription || "",
    fullDescription: project.fullDescription || "",
    problem: project.problem || "",
    solution: project.solution || "",
    result: project.result || "",
    techStack: (project.techStack || []).join(", "),
    role: project.role || "System Lead",
    date: project.date || "",
    isFeatured: project.isFeatured ?? true,
    github: project.links?.github || project.githubUrl || "",
    liveDemo: project.links?.liveDemo || project.liveDemoUrl || "",
    video: project.links?.video || project.videoUrl || "",
  };
}

function ProjectForm({
  editingProject,
  onSaved,
  onCancelEdit,
}: {
  editingProject: ProjectItem | null;
  onSaved: (project: ProjectItem, isEdit: boolean) => void;
  onCancelEdit: () => void;
}) {
  const [form, setForm] = useState<FormState>(() => initialForm(editingProject));
  const [uploadingThumb, setUploadingThumb] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [galleryDropActive, setGalleryDropActive] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Track URLs uploaded during this editing session (not yet committed to MongoDB)
  const sessionUploadsRef = useRef<Set<string>>(new Set());

  const thumbInputRef = useRef<HTMLInputElement | null>(null);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);

  const cleanupIfUnsaved = (url: string) => {
    if (url && sessionUploadsRef.current.has(url)) {
      sessionUploadsRef.current.delete(url);
      void deleteAssetFromCloudinary(url);
    }
  };

  const handleUploadThumbnail = async (file: File | undefined) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file.");
      return;
    }
    setUploadingThumb(true);
    const toastId = toast.loading("Uploading thumbnail to Cloudinary...");
    try {
      const [url] = await uploadFilesToCloudinary(
        [file],
        "portfolio-projects",
        "image"
      );
      if (url) {
        cleanupIfUnsaved(form.thumbnail);
        sessionUploadsRef.current.add(url);
        setForm((p) => ({ ...p, thumbnail: url }));
        toast.success("Thumbnail uploaded!", { id: toastId });
      }
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : "Thumbnail upload failed",
        { id: toastId }
      );
    } finally {
      setUploadingThumb(false);
    }
  };

  const handleUploadGalleryFiles = async (fileList: FileList | File[]) => {
    const validFiles = Array.from(fileList).filter((f) =>
      f.type.startsWith("image/")
    );
    if (validFiles.length === 0) {
      toast.error("Please select valid image files (JPG, PNG, WebP).");
      return;
    }

    setUploadingGallery(true);
    const toastId = toast.loading(
      `Uploading ${validFiles.length} gallery image(s) to Cloudinary...`
    );

    try {
      // Upload individually so large multi-photo batches never hit serverless body size limits
      const uploadedUrls: string[] = [];
      for (const file of validFiles) {
        const urls = await uploadFilesToCloudinary(
          [file],
          "portfolio-projects",
          "image"
        );
        urls.forEach((u) => sessionUploadsRef.current.add(u));
        uploadedUrls.push(...urls);
      }
      setForm((p) => ({ ...p, gallery: [...p.gallery, ...uploadedUrls] }));
      toast.success(`Added ${uploadedUrls.length} gallery image(s)!`, {
        id: toastId,
      });
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : "Gallery upload failed",
        { id: toastId }
      );
    } finally {
      setUploadingGallery(false);
    }
  };

  const moveGalleryImage = (idx: number, delta: -1 | 1) => {
    const target = idx + delta;
    if (target < 0 || target >= form.gallery.length) return;
    setForm((p) => {
      const copy = [...p.gallery];
      const [moved] = copy.splice(idx, 1);
      copy.splice(target, 0, moved);
      return { ...p, gallery: copy };
    });
  };

  const removeGalleryImage = (idx: number) => {
    const targetUrl = form.gallery[idx];
    cleanupIfUnsaved(targetUrl);
    setForm((p) => ({
      ...p,
      gallery: p.gallery.filter((_, i) => i !== idx),
    }));
  };

  const handleRemoveThumbnail = () => {
    cleanupIfUnsaved(form.thumbnail);
    setForm((p) => ({ ...p, thumbnail: "" }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.thumbnail.trim()) {
      toast.error("Please upload a Thumbnail Image (Card Cover).");
      return;
    }

    setSubmitting(true);
    const isEdit = Boolean(editingProject?._id);
    const toastId = toast.loading(
      isEdit ? "Saving project updates..." : "Publishing project..."
    );

    try {
      const payload = {
        title: form.title.trim(),
        category: form.category,
        status: form.status,
        thumbnail: form.thumbnail.trim(),
        gallery: form.gallery,
        shortDescription: form.shortDescription.trim(),
        fullDescription: form.fullDescription.trim(),
        problem: form.problem.trim(),
        solution: form.solution.trim(),
        result: form.result.trim(),
        techStack: form.techStack
          .split(",")
          .map((t) => t.trim())
          .filter(Boolean),
        role: form.role.trim(),
        date: form.date.trim(),
        isFeatured: form.isFeatured,
        links: {
          github: form.github.trim(),
          liveDemo: form.liveDemo.trim(),
          video: form.video.trim(),
        },
      };

      const endpoint =
        isEdit && editingProject
          ? `/api/projects/${editingProject._id}`
          : "/api/projects";
      const res = await fetch(endpoint, {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to save project");
      }

      toast.success(isEdit ? "Project updated!" : "Project published!", {
        id: toastId,
      });
      sessionUploadsRef.current.clear();
      onSaved(json.data, isEdit);
      if (isEdit) {
        onCancelEdit();
      } else {
        setForm(EMPTY_FORM);
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Save failed", {
        id: toastId,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      style={{
        background: CARD_BG,
        border: editingProject
          ? "1px solid rgba(59,130,246,0.75)"
          : `1px solid ${BORDER_COLOR}`,
        borderRadius: 20,
        padding: "24px 22px",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 18,
          gap: 10,
        }}
      >
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: "#fff" }}>
          {editingProject
            ? `✏️ Edit: ${editingProject.title}`
            : "🚀 Publish New Project"}
        </h2>
        {editingProject && (
          <button
            type="button"
            onClick={onCancelEdit}
            style={{
              background: "rgba(255,255,255,0.06)",
              border: "1px solid rgba(148,163,184,0.3)",
              color: "#cbd5e1",
              borderRadius: 9,
              padding: "6px 12px",
              fontSize: 12,
              cursor: "pointer",
            }}
          >
            Cancel Edit
          </button>
        )}
      </div>

      <form
        onSubmit={handleSubmit}
        style={{ display: "flex", flexDirection: "column", gap: 16 }}
      >
        {/* Title */}
        <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
          <label style={labelStyle}>Project Title *</label>
          <input
            type="text"
            required
            value={form.title}
            onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            placeholder="e.g. Industrial IoT Water Level Telemetry System"
            style={inputStyle}
          />
        </div>

        {/* Category + Project Status + Featured */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr auto",
            gap: 10,
            alignItems: "end",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            <label style={labelStyle}>Category *</label>
            <select
              value={form.category}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  category: e.target.value as ProjectCategory,
                }))
              }
              style={{ ...inputStyle, cursor: "pointer" }}
            >
              {PROJECT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat} style={{ background: "#111827" }}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            <label style={labelStyle}>Status *</label>
            <select
              value={form.status}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  status: e.target.value as ProjectStatus,
                }))
              }
              style={{ ...inputStyle, cursor: "pointer" }}
            >
              {PROJECT_STATUSES.map((st) => (
                <option key={st} value={st} style={{ background: "#111827" }}>
                  {st === "Completed"
                    ? "🟢 Completed"
                    : st === "Ongoing"
                    ? "🟡 Ongoing"
                    : "🟣 Idea"}
                </option>
              ))}
            </select>
          </div>

          <label
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "10px 12px",
              borderRadius: 11,
              background: form.isFeatured
                ? "rgba(59,130,246,0.14)"
                : "rgba(11,17,32,0.8)",
              border: form.isFeatured
                ? "1px solid rgba(59,130,246,0.45)"
                : "1px solid rgba(30,58,95,0.8)",
              cursor: "pointer",
              fontSize: 13,
              fontWeight: 600,
              color: form.isFeatured ? "#60a5fa" : "#94a3b8",
            }}
          >
            <input
              type="checkbox"
              checked={form.isFeatured}
              onChange={(e) =>
                setForm((p) => ({ ...p, isFeatured: e.target.checked }))
              }
            />
            <span>★ Featured</span>
          </label>
        </div>

        {/* Role + Date */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            <label style={labelStyle}>Role</label>
            <input
              type="text"
              value={form.role}
              onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
              placeholder="e.g. System Lead"
              style={inputStyle}
            />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            <label style={labelStyle}>Date</label>
            <input
              type="text"
              value={form.date}
              onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
              placeholder="e.g. Sep 2026"
              style={inputStyle}
            />
          </div>
        </div>

        {/* 1. THUMBNAIL IMAGE (CARD COVER) * */}
        <div
          style={{
            background: "rgba(11,17,32,0.6)",
            border: "1px solid rgba(59,130,246,0.35)",
            borderRadius: 14,
            padding: 14,
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <label style={{ ...labelStyle, color: "#60a5fa" }}>
              THUMBNAIL IMAGE (CARD COVER) *
            </label>
            <span style={{ fontSize: 11, color: "#94a3b8" }}>Single cover photo</span>
          </div>

          <input
            ref={thumbInputRef}
            type="file"
            accept="image/*"
            style={{ display: "none" }}
            onChange={(e) => {
              handleUploadThumbnail(e.target.files?.[0]);
              e.target.value = "";
            }}
          />

          {form.thumbnail ? (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 14,
                flexWrap: "wrap",
                background: "rgba(17,24,39,0.9)",
                border: "1px solid rgba(59,130,246,0.45)",
                borderRadius: 12,
                padding: 10,
              }}
            >
              <img
                src={form.thumbnail}
                alt="Thumbnail preview"
                style={{
                  width: 120,
                  height: 78,
                  borderRadius: 9,
                  objectFit: "cover",
                  border: "1px solid rgba(255,255,255,0.15)",
                }}
              />
              <div style={{ display: "flex", flexDirection: "column", gap: 6, flex: 1 }}>
                <span style={{ fontSize: 12, fontWeight: 700, color: "#34d399" }}>
                  ✓ Cover Thumbnail Uploaded
                </span>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <button
                    type="button"
                    disabled={uploadingThumb}
                    onClick={() => thumbInputRef.current?.click()}
                    style={editBtnStyle}
                  >
                    {uploadingThumb ? "Uploading..." : "Replace Thumbnail"}
                  </button>
                  <button
                    type="button"
                    onClick={handleRemoveThumbnail}
                    style={deleteBtnStyle}
                  >
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <button
              type="button"
              disabled={uploadingThumb}
              onClick={() => thumbInputRef.current?.click()}
              style={{
                padding: "18px 14px",
                borderRadius: 12,
                border: "2px dashed rgba(59,130,246,0.45)",
                background: "rgba(17,24,39,0.7)",
                color: "#60a5fa",
                fontSize: 13,
                fontWeight: 700,
                cursor: uploadingThumb ? "wait" : "pointer",
              }}
            >
              {uploadingThumb
                ? "Uploading Thumbnail to Cloudinary..."
                : "🖼️ Click to Upload Card Cover Thumbnail (1 Image)"}
            </button>
          )}
        </div>

        {/* 2. SLIDESHOW GALLERY IMAGES (DETAIL VIEW) */}
        <div
          style={{
            background: "rgba(11,17,32,0.6)",
            border: "1px solid rgba(99,102,241,0.35)",
            borderRadius: 14,
            padding: 14,
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <label style={{ ...labelStyle, color: "#a5b4fc" }}>
              SLIDESHOW GALLERY IMAGES (DETAIL VIEW)
            </label>
            <span style={{ fontSize: 11.5, color: "#94a3b8", fontWeight: 700 }}>
              {form.gallery.length} slide{form.gallery.length !== 1 ? "s" : ""}
            </span>
          </div>

          <input
            ref={galleryInputRef}
            type="file"
            accept="image/*"
            multiple
            style={{ display: "none" }}
            onChange={(e) => {
              if (e.target.files?.length) handleUploadGalleryFiles(e.target.files);
              e.target.value = "";
            }}
          />

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setGalleryDropActive(true);
            }}
            onDragLeave={() => setGalleryDropActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setGalleryDropActive(false);
              if (e.dataTransfer.files?.length) {
                handleUploadGalleryFiles(e.dataTransfer.files);
              }
            }}
            onClick={() => !uploadingGallery && galleryInputRef.current?.click()}
            style={{
              padding: "16px 14px",
              borderRadius: 12,
              border: galleryDropActive
                ? "2px dashed #818cf8"
                : "2px dashed rgba(99,102,241,0.45)",
              background: galleryDropActive
                ? "rgba(99,102,241,0.14)"
                : "rgba(17,24,39,0.65)",
              textAlign: "center",
              cursor: uploadingGallery ? "wait" : "pointer",
            }}
          >
            <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: "#a5b4fc" }}>
              {uploadingGallery
                ? "Uploading Gallery Images to Cloudinary..."
                : "📸 Drag & drop multiple gallery images or click to upload"}
            </p>
            <p style={{ margin: "3px 0 0", fontSize: 11, color: "#64748b" }}>
              Displayed in the slideable carousel inside the Project Detail Modal
            </p>
          </div>

          {/* Grid of Gallery Previews with Move Left/Right & Remove */}
          {form.gallery.length > 0 && (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(110px, 1fr))",
                gap: 10,
              }}
            >
              {form.gallery.map((url, idx) => (
                <div
                  key={url + idx}
                  style={{
                    background: "rgba(17,24,39,0.95)",
                    border: "1px solid rgba(30,58,95,0.8)",
                    borderRadius: 11,
                    overflow: "hidden",
                    position: "relative",
                  }}
                >
                  <div style={{ position: "relative", height: 74, width: "100%" }}>
                    <img
                      src={url}
                      alt={`Gallery ${idx + 1}`}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                    <span
                      style={{
                        position: "absolute",
                        top: 4,
                        left: 4,
                        background: "rgba(11,17,32,0.85)",
                        color: "#fff",
                        fontSize: 10,
                        fontWeight: 800,
                        padding: "1px 6px",
                        borderRadius: 5,
                      }}
                    >
                      #{idx + 1}
                    </span>
                    <button
                      type="button"
                      aria-label={`Remove gallery image ${idx + 1}`}
                      onClick={() => removeGalleryImage(idx)}
                      style={{
                        position: "absolute",
                        top: 4,
                        right: 4,
                        width: 20,
                        height: 20,
                        borderRadius: "50%",
                        border: "none",
                        background: "rgba(239,68,68,0.92)",
                        color: "#fff",
                        fontSize: 12,
                        fontWeight: 800,
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      ×
                    </button>
                  </div>

                  {/* Move Left / Right Controls */}
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      padding: "4px 6px",
                      background: "rgba(11,17,32,0.9)",
                    }}
                  >
                    <button
                      type="button"
                      title="Move Left"
                      disabled={idx === 0}
                      onClick={() => moveGalleryImage(idx, -1)}
                      style={smallIconBtn(idx === 0)}
                    >
                      ←
                    </button>
                    <button
                      type="button"
                      title="Move Right"
                      disabled={idx === form.gallery.length - 1}
                      onClick={() => moveGalleryImage(idx, 1)}
                      style={smallIconBtn(idx === form.gallery.length - 1)}
                    >
                      →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Short Description */}
        <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
          <label style={labelStyle}>SHORT DESCRIPTION (CARD VIEW) *</label>
          <textarea
            required
            rows={2}
            value={form.shortDescription}
            onChange={(e) =>
              setForm((p) => ({ ...p, shortDescription: e.target.value }))
            }
            placeholder="Concise 1–2 line engineering summary shown on the grid card..."
            style={{ ...inputStyle, resize: "vertical" }}
          />
        </div>

        {/* Full Description & Workflow */}
        <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
            <label style={{ ...labelStyle, color: "#60a5fa" }}>
              FULL DESCRIPTION &amp; WORKFLOW
            </label>
            <span style={{ fontSize: 11, color: "#64748b" }}>
              Line breaks &amp; bullet points (- / •) are preserved
            </span>
          </div>
          <textarea
            rows={6}
            value={form.fullDescription}
            onChange={(e) =>
              setForm((p) => ({ ...p, fullDescription: e.target.value }))
            }
            placeholder={`Write the full technical overview and step-by-step workflow here...\n\nExample:\n- System Architecture & Hardware Design\n- Firmware State Machine & Telemetry Flow\n- Field Testing & Calibration Results`}
            style={{
              ...inputStyle,
              resize: "vertical",
              borderColor: "rgba(59,130,246,0.45)",
              lineHeight: 1.6,
            }}
          />
        </div>

        {/* Case Study (Optional) */}
        <div
          style={{
            background: "rgba(11,17,32,0.55)",
            border: "1px solid rgba(59,130,246,0.28)",
            borderRadius: 14,
            padding: 14,
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          <span style={{ fontSize: 11.5, fontWeight: 800, color: "#94a3b8", textTransform: "uppercase" }}>
            Case Study: Problem → Solution → Result (Optional)
          </span>
          <textarea
            rows={2}
            value={form.problem}
            onChange={(e) => setForm((p) => ({ ...p, problem: e.target.value }))}
            placeholder="1. Problem / Engineering Challenge..."
            style={{ ...inputStyle, resize: "vertical" }}
          />
          <textarea
            rows={2}
            value={form.solution}
            onChange={(e) => setForm((p) => ({ ...p, solution: e.target.value }))}
            placeholder="2. Solution & Hardware/Software Architecture..."
            style={{ ...inputStyle, resize: "vertical" }}
          />
          <textarea
            rows={2}
            value={form.result}
            onChange={(e) => setForm((p) => ({ ...p, result: e.target.value }))}
            placeholder="3. Result & Measured Impact..."
            style={{ ...inputStyle, resize: "vertical" }}
          />
        </div>

        {/* Tech Stack */}
        <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
          <label style={labelStyle}>Tech Stack (Comma separated)</label>
          <input
            type="text"
            value={form.techStack}
            onChange={(e) =>
              setForm((p) => ({ ...p, techStack: e.target.value }))
            }
            placeholder="ESP32, FreeRTOS, Altium Designer, SolidWorks, MQTT"
            style={inputStyle}
          />
        </div>

        {/* PROJECT LINKS (OPTIONAL) */}
        <div
          style={{
            background: "rgba(11,17,32,0.55)",
            border: "1px solid rgba(30,58,95,0.8)",
            borderRadius: 14,
            padding: 14,
            display: "flex",
            flexDirection: "column",
            gap: 10,
          }}
        >
          <label style={{ ...labelStyle, color: "#93c5fd" }}>
            PROJECT LINKS (OPTIONAL)
          </label>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <input
              type="url"
              value={form.github}
              onChange={(e) => setForm((p) => ({ ...p, github: e.target.value }))}
              placeholder="GitHub Repository URL (https://github.com/...)"
              style={inputStyle}
            />
            <input
              type="url"
              value={form.liveDemo}
              onChange={(e) =>
                setForm((p) => ({ ...p, liveDemo: e.target.value }))
              }
              placeholder="Live Demo URL (https://...)"
              style={inputStyle}
            />
            <input
              type="url"
              value={form.video}
              onChange={(e) => setForm((p) => ({ ...p, video: e.target.value }))}
              placeholder="Demo Video URL (YouTube, Google Drive, or direct video link)"
              style={inputStyle}
            />
          </div>
        </div>

        <motion.button
          type="submit"
          disabled={submitting || uploadingThumb || uploadingGallery}
          whileTap={{ scale: 0.99 }}
          style={{
            ...primaryBtnStyle,
            background:
              submitting || uploadingThumb || uploadingGallery
                ? "rgba(59,130,246,0.45)"
                : GRAD,
            cursor:
              submitting || uploadingThumb || uploadingGallery
                ? "not-allowed"
                : "pointer",
          }}
        >
          {submitting
            ? "Saving..."
            : editingProject
            ? "Save Project Changes"
            : "Publish Project"}
        </motion.button>
      </form>
    </div>
  );
}

export default function ProjectsCmsTab({
  projects,
  setProjects,
  onMutated,
}: {
  projects: ProjectItem[];
  setProjects: React.Dispatch<React.SetStateAction<ProjectItem[]>>;
  onMutated: () => void;
}) {
  const [editing, setEditing] = useState<ProjectItem | null>(null);

  const handleSaved = (saved: ProjectItem, isEdit: boolean) => {
    if (isEdit) {
      setProjects((prev) => prev.map((p) => (p._id === saved._id ? saved : p)));
    } else {
      setProjects((prev) => [...prev, saved]);
    }
    onMutated();
  };

  const handleDelete = async (project: ProjectItem) => {
    if (!confirm(`Delete "${project.title}" permanently?`)) return;
    const prev = projects;
    setProjects((list) => list.filter((p) => p._id !== project._id));
    try {
      const res = await fetch(`/api/projects/${project._id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error);
      if (editing?._id === project._id) setEditing(null);
      toast.success("Project deleted");
      onMutated();
    } catch (err: unknown) {
      setProjects(prev);
      toast.error(err instanceof Error ? err.message : "Delete failed");
    }
  };

  const handleMove = async (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= projects.length) return;
    const prev = projects;
    const next = [...projects];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    setProjects(next);
    try {
      const res = await fetch("/api/projects", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderedIds: next.map((p) => p._id) }),
      });
      if (!res.ok) throw new Error("Failed to save order");
      onMutated();
    } catch {
      setProjects(prev);
      toast.error("Failed to reorder projects");
    }
  };

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))",
        gap: 24,
        alignItems: "start",
      }}
    >
      <ProjectForm
        key={editing?._id || "new"}
        editingProject={editing}
        onSaved={handleSaved}
        onCancelEdit={() => setEditing(null)}
      />

      <div
        style={{
          background: CARD_BG,
          border: `1px solid ${BORDER_COLOR}`,
          borderRadius: 20,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            padding: "18px 20px",
            borderBottom: "1px solid rgba(30,58,95,0.6)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#fff" }}>
            Published Projects ({projects.length})
          </h3>
        </div>

        {projects.length === 0 ? (
          <div style={{ padding: 40, textAlign: "center", color: "#64748b" }}>
            No projects published yet.
          </div>
        ) : (
          <div style={{ maxHeight: 820, overflowY: "auto" }}>
            {projects.map((project, idx) => {
              const thumb = project.thumbnail || project.images?.[0] || "";
              const galleryCount = project.gallery?.length || 0;
              return (
                <div
                  key={project._id}
                  style={{
                    padding: "14px 16px",
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    borderBottom: "1px solid rgba(30,58,95,0.4)",
                    background:
                      editing?._id === project._id
                        ? "rgba(59,130,246,0.08)"
                        : "transparent",
                  }}
                >
                  <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleMove(idx, -1)}
                      style={smallIconBtn(idx === 0)}
                    >
                      ▲
                    </button>
                    <button
                      type="button"
                      disabled={idx === projects.length - 1}
                      onClick={() => handleMove(idx, 1)}
                      style={smallIconBtn(idx === projects.length - 1)}
                    >
                      ▼
                    </button>
                  </div>

                  <div
                    style={{
                      width: 68,
                      height: 48,
                      borderRadius: 8,
                      overflow: "hidden",
                      flexShrink: 0,
                      background: "#0b1120",
                      border: "1px solid rgba(30,58,95,0.6)",
                    }}
                  >
                    {thumb && (
                      <img
                        src={thumb}
                        alt={project.title}
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                        }}
                      />
                    )}
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p
                      style={{
                        margin: "0 0 4px",
                        fontSize: 13.5,
                        fontWeight: 700,
                        color: "#fff",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {project.title}
                    </p>
                    <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                      <span
                        style={{
                          fontSize: 11,
                          color: "#60a5fa",
                          background: "rgba(59,130,246,0.14)",
                          padding: "1px 7px",
                          borderRadius: 5,
                        }}
                      >
                        {project.category}
                      </span>
                      <span
                        style={{
                          fontSize: 11,
                          fontWeight: 700,
                          color:
                            project.status === "Ongoing"
                              ? "#fbbf24"
                              : project.status === "Idea"
                              ? "#c084fc"
                              : "#34d399",
                          background:
                            project.status === "Ongoing"
                              ? "rgba(245,158,11,0.14)"
                              : project.status === "Idea"
                              ? "rgba(168,85,247,0.16)"
                              : "rgba(16,185,129,0.14)",
                          padding: "1px 7px",
                          borderRadius: 5,
                        }}
                      >
                        ● {project.status || "Completed"}
                      </span>
                      <span
                        style={{
                          fontSize: 11,
                          color: "#a5b4fc",
                          background: "rgba(99,102,241,0.14)",
                          padding: "1px 7px",
                          borderRadius: 5,
                        }}
                      >
                        🖼️ {galleryCount} slide{galleryCount !== 1 ? "s" : ""}
                      </span>
                    </div>
                  </div>

                  <div style={{ display: "flex", gap: 6 }}>
                    <button
                      type="button"
                      onClick={() => {
                        setEditing(project);
                        window.scrollTo({ top: 0, behavior: "smooth" });
                      }}
                      style={editBtnStyle}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(project)}
                      style={deleteBtnStyle}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
