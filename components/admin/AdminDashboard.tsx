"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { signOut } from "next-auth/react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import {
  PROJECT_CATEGORIES,
  SKILL_DOMAINS,
  type ProjectCategory,
  type ProjectRecord,
} from "@/src/data/portfolioData";

const GRAD = "linear-gradient(135deg, #3b82f6, #6366f1)";
const GRAD_TEXT: React.CSSProperties = {
  background: GRAD,
  WebkitBackgroundClip: "text",
  WebkitTextFillColor: "transparent",
  backgroundClip: "text",
};
const CARD_BG = "#111827";
const BORDER_COLOR = "rgba(30, 58, 95, 0.7)";

const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "12px 15px",
  fontSize: 14,
  color: "#ffffff",
  background: "rgba(11, 17, 32, 0.85)",
  border: "1px solid rgba(30, 58, 95, 0.8)",
  borderRadius: 12,
  outline: "none",
  boxSizing: "border-box",
};

const labelStyle: React.CSSProperties = {
  fontSize: 12,
  fontWeight: 700,
  textTransform: "uppercase",
  letterSpacing: "0.05em",
  color: "#94a3b8",
};

interface ImageItem {
  id: string;
  kind: "existing" | "new";
  url: string; // Cloudinary URL or Object URL preview
  file?: File;
  name: string;
}

interface ProjectFormState {
  title: string;
  category: ProjectCategory;
  shortDescription: string;
  problem: string;
  solution: string;
  result: string;
  fullDescription: string;
  techStack: string;
  role: string;
  date: string;
  isFeatured: boolean;
  githubUrl: string;
  liveDemoUrl: string;
  videoUrl: string;
}

const EMPTY_FORM: ProjectFormState = {
  title: "",
  category: "IoT & Embedded",
  shortDescription: "",
  problem: "",
  solution: "",
  result: "",
  fullDescription: "",
  techStack: "",
  role: "System Lead",
  date: "",
  isFeatured: true,
  githubUrl: "",
  liveDemoUrl: "",
  videoUrl: "",
};

// ─── Project Form (Create + Edit + Multi-Photo Drag/Drop/Reorder/Cover) ──────

function buildInitialForm(editingProject: ProjectRecord | null): ProjectFormState {
  if (!editingProject) return EMPTY_FORM;
  const validCat = (PROJECT_CATEGORIES as readonly string[]).includes(
    editingProject.category
  )
    ? (editingProject.category as ProjectCategory)
    : "IoT & Embedded";

  return {
    title: editingProject.title || "",
    category: validCat,
    shortDescription: editingProject.shortDescription || "",
    problem: editingProject.problem || "",
    solution: editingProject.solution || "",
    result: editingProject.result || "",
    fullDescription: editingProject.fullDescription || "",
    techStack: (editingProject.techStack || []).join(", "),
    role: editingProject.role || "System Lead",
    date: editingProject.date || "",
    isFeatured: editingProject.isFeatured ?? true,
    githubUrl: editingProject.githubUrl || "",
    liveDemoUrl: editingProject.liveDemoUrl || "",
    videoUrl: editingProject.videoUrl || "",
  };
}

function buildInitialImages(editingProject: ProjectRecord | null): ImageItem[] {
  if (!editingProject) return [];
  return (editingProject.images || []).map((url, idx) => ({
    id: `existing-${idx}-${url}`,
    kind: "existing" as const,
    url,
    name: `Uploaded Photo ${idx + 1}`,
  }));
}

function ProjectEditorForm({
  editingProject,
  onSaved,
  onCancelEdit,
}: {
  editingProject: ProjectRecord | null;
  onSaved: (project: ProjectRecord, isEdit: boolean) => void;
  onCancelEdit: () => void;
}) {
  const [form, setForm] = useState<ProjectFormState>(() =>
    buildInitialForm(editingProject)
  );
  const [images, setImages] = useState<ImageItem[]>(() =>
    buildInitialImages(editingProject)
  );
  const [isDragging, setIsDragging] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const appendFiles = (fileList: FileList | File[]) => {
    const validFiles = Array.from(fileList).filter((f) =>
      f.type.startsWith("image/")
    );
    if (validFiles.length === 0) {
      toast.error("Please select valid image files (JPG, PNG, WebP).");
      return;
    }
    const items: ImageItem[] = validFiles.map((file) => ({
      id: `new-${Date.now()}-${Math.random().toString(36).slice(2)}`,
      kind: "new",
      url: URL.createObjectURL(file),
      file,
      name: file.name,
    }));
    setImages((prev) => [...prev, ...items]);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      appendFiles(e.target.files);
      e.target.value = "";
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      appendFiles(e.dataTransfer.files);
    }
  };

  const moveImage = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= images.length) return;
    setImages((prev) => {
      const copy = [...prev];
      const temp = copy[index];
      copy[index] = copy[target];
      copy[target] = temp;
      return copy;
    });
  };

  const setAsCover = (index: number) => {
    if (index <= 0 || index >= images.length) return;
    setImages((prev) => {
      const copy = [...prev];
      const [chosen] = copy.splice(index, 1);
      copy.unshift(chosen);
      return copy;
    });
    toast.success("Cover image updated!");
  };

  const removeImage = (index: number) => {
    setImages((prev) => {
      const target = prev[index];
      if (target?.kind === "new") {
        URL.revokeObjectURL(target.url);
      }
      return prev.filter((_, i) => i !== index);
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (images.length === 0) {
      toast.error("Please add at least one project photo.");
      return;
    }

    setSubmitting(true);
    const isEdit = Boolean(editingProject?._id);
    const toastId = toast.loading(
      isEdit
        ? "Updating project & syncing Cloudinary gallery..."
        : `Uploading ${images.length} photo(s) & publishing project...`
    );

    try {
      const formData = new FormData();
      formData.append("title", form.title.trim());
      formData.append("category", form.category);
      formData.append("shortDescription", form.shortDescription.trim());
      formData.append("problem", form.problem.trim());
      formData.append("solution", form.solution.trim());
      formData.append("result", form.result.trim());
      formData.append("fullDescription", form.fullDescription.trim());
      formData.append("techStack", form.techStack.trim());
      formData.append("role", form.role.trim());
      formData.append("date", form.date.trim());
      formData.append("isFeatured", String(form.isFeatured));
      formData.append("githubUrl", form.githubUrl.trim());
      formData.append("liveDemoUrl", form.liveDemoUrl.trim());
      formData.append("videoUrl", form.videoUrl.trim());

      if (isEdit && editingProject) {
        const imagePlan: string[] = [];
        let fileCounter = 0;
        for (const item of images) {
          if (item.kind === "existing") {
            imagePlan.push(`url:${item.url}`);
          } else if (item.file) {
            formData.append("newImages", item.file);
            imagePlan.push(`file:${fileCounter}`);
            fileCounter += 1;
          }
        }
        formData.append("imagePlan", JSON.stringify(imagePlan));

        const res = await fetch(`/api/projects/${editingProject._id}`, {
          method: "PUT",
          body: formData,
        });
        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.error || "Failed to update project");
        }
        toast.success("Project updated successfully!", { id: toastId });
        onSaved(json.data, true);
        onCancelEdit();
      } else {
        for (const item of images) {
          if (item.kind === "new" && item.file) {
            formData.append("images", item.file);
          } else if (item.kind === "existing") {
            formData.append("existingImages", item.url);
          }
        }

        const res = await fetch("/api/projects", {
          method: "POST",
          body: formData,
        });
        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.error || "Failed to publish project");
        }
        toast.success("Project published with gallery!", { id: toastId });
        setForm(EMPTY_FORM);
        images.forEach((img) => {
          if (img.kind === "new") URL.revokeObjectURL(img.url);
        });
        setImages([]);
        onSaved(json.data, false);
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to save project";
      toast.error(message, { id: toastId });
    } finally {
      setSubmitting(false);
    }
  };

  const parsedTechPreview = form.techStack
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);

  return (
    <div
      style={{
        background: CARD_BG,
        border: editingProject
          ? "1px solid rgba(59, 130, 246, 0.7)"
          : "1px solid " + BORDER_COLOR,
        borderRadius: 20,
        padding: "28px 26px",
        boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          marginBottom: 22,
          flexWrap: "wrap",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <span
            style={{
              width: 38,
              height: 38,
              borderRadius: 11,
              background: GRAD,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 18,
            }}
          >
            {editingProject ? "✏️" : "🚀"}
          </span>
          <div>
            <h2 style={{ fontSize: 19, fontWeight: 800, color: "#ffffff", margin: 0 }}>
              {editingProject ? "Edit Case Study" : "Publish New Project"}
            </h2>
            {editingProject && (
              <p style={{ margin: "2px 0 0", fontSize: 12, color: "#60a5fa" }}>
                Editing: {editingProject.title}
              </p>
            )}
          </div>
        </div>

        {editingProject && (
          <button
            type="button"
            onClick={onCancelEdit}
            style={{
              background: "rgba(255,255,255,0.06)",
              border: "1px solid rgba(148,163,184,0.3)",
              color: "#cbd5e1",
              borderRadius: 10,
              padding: "7px 14px",
              fontSize: 12,
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Cancel Edit
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        {/* Title */}
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <label style={labelStyle}>Project Title *</label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            placeholder="e.g. Industrial IoT Water Level Telemetry System"
            required
            style={inputStyle}
          />
        </div>

        {/* Category + Featured */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr auto",
            gap: 14,
            alignItems: "end",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <label style={labelStyle}>Category *</label>
            <select
              value={form.category}
              onChange={(e) =>
                setForm((p) => ({ ...p, category: e.target.value as ProjectCategory }))
              }
              required
              style={{ ...inputStyle, cursor: "pointer" }}
            >
              {PROJECT_CATEGORIES.map((cat) => (
                <option key={cat} value={cat} style={{ background: "#111827" }}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <label
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "11px 14px",
              borderRadius: 12,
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
              whiteSpace: "nowrap",
            }}
          >
            <input
              type="checkbox"
              checked={form.isFeatured}
              onChange={(e) => setForm((p) => ({ ...p, isFeatured: e.target.checked }))}
            />
            <span>★ Featured</span>
          </label>
        </div>

        {/* Role & Date */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <label style={labelStyle}>Your Role</label>
            <input
              type="text"
              value={form.role}
              onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
              placeholder="e.g. System Lead"
              style={inputStyle}
            />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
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

        {/* Short Description */}
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <label style={labelStyle}>Short Description (Shown on Grid Card) *</label>
          <textarea
            value={form.shortDescription}
            onChange={(e) =>
              setForm((p) => ({ ...p, shortDescription: e.target.value }))
            }
            placeholder="Concise 1–2 sentence engineering summary displayed on the portfolio card..."
            required
            rows={2}
            style={{ ...inputStyle, resize: "vertical" }}
          />
        </div>

        {/* Structured Problem -> Solution -> Result */}
        <div
          style={{
            background: "rgba(11, 17, 32, 0.55)",
            border: "1px solid rgba(59, 130, 246, 0.28)",
            borderRadius: 16,
            padding: 16,
            display: "flex",
            flexDirection: "column",
            gap: 12,
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={{ fontSize: 12, fontWeight: 800, color: "#60a5fa", textTransform: "uppercase", letterSpacing: "0.06em" }}>
              Case Study: Problem → Solution → Result
            </span>
            <span style={{ fontSize: 11, color: "#64748b" }}>Displayed in Project Modal</span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            <label style={{ ...labelStyle, fontSize: 11, color: "#f87171" }}>
              1. Problem / Engineering Challenge
            </label>
            <textarea
              value={form.problem}
              onChange={(e) => setForm((p) => ({ ...p, problem: e.target.value }))}
              placeholder="What real-world constraint, reliability issue, or technical gap did this project solve?"
              rows={2}
              style={{ ...inputStyle, resize: "vertical" }}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            <label style={{ ...labelStyle, fontSize: 11, color: "#60a5fa" }}>
              2. Engineered Solution &amp; Architecture
            </label>
            <textarea
              value={form.solution}
              onChange={(e) => setForm((p) => ({ ...p, solution: e.target.value }))}
              placeholder="Hardware schematic/PCB design, MCU firmware, sensors, CAD enclosure, and cloud/mobile stack..."
              rows={3}
              style={{ ...inputStyle, resize: "vertical" }}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            <label style={{ ...labelStyle, fontSize: 11, color: "#34d399" }}>
              3. Result &amp; Field Impact
            </label>
            <textarea
              value={form.result}
              onChange={(e) => setForm((p) => ({ ...p, result: e.target.value }))}
              placeholder="Measured performance, competition rank, field deployment outcome, or uptime metrics..."
              rows={2}
              style={{ ...inputStyle, resize: "vertical" }}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            <label style={{ ...labelStyle, fontSize: 11 }}>
              Additional Full Technical Notes (Optional)
            </label>
            <textarea
              value={form.fullDescription}
              onChange={(e) =>
                setForm((p) => ({ ...p, fullDescription: e.target.value }))
              }
              placeholder="Any extra specifications, BOM highlights, or deep-dive writeup..."
              rows={2}
              style={{ ...inputStyle, resize: "vertical" }}
            />
          </div>
        </div>

        {/* Tech Stack */}
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <label style={labelStyle}>Tech Stack (Comma separated)</label>
          <input
            type="text"
            value={form.techStack}
            onChange={(e) => setForm((p) => ({ ...p, techStack: e.target.value }))}
            placeholder="e.g. ESP32, FreeRTOS, Altium Designer, SolidWorks, MQTT, React Native"
            style={inputStyle}
          />
          {parsedTechPreview.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 4 }}>
              {parsedTechPreview.map((tag) => (
                <span
                  key={tag}
                  style={{
                    fontSize: 11,
                    fontWeight: 600,
                    color: "#93c5fd",
                    background: "rgba(59,130,246,0.12)",
                    border: "1px solid rgba(59,130,246,0.3)",
                    borderRadius: 6,
                    padding: "2px 8px",
                  }}
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Optional URLs */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))", gap: 12 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            <label style={labelStyle}>GitHub URL</label>
            <input
              type="url"
              value={form.githubUrl}
              onChange={(e) => setForm((p) => ({ ...p, githubUrl: e.target.value }))}
              placeholder="https://github.com/..."
              style={inputStyle}
            />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            <label style={labelStyle}>Live Demo URL</label>
            <input
              type="url"
              value={form.liveDemoUrl}
              onChange={(e) => setForm((p) => ({ ...p, liveDemoUrl: e.target.value }))}
              placeholder="https://..."
              style={inputStyle}
            />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            <label style={labelStyle}>Video Demo URL</label>
            <input
              type="url"
              value={form.videoUrl}
              onChange={(e) => setForm((p) => ({ ...p, videoUrl: e.target.value }))}
              placeholder="https://youtube.com/..."
              style={inputStyle}
            />
          </div>
        </div>

        {/* Multi-Photo Drag & Drop Uploader */}
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <label style={labelStyle}>Multi-Photo Cloudinary Gallery *</label>
            <span style={{ fontSize: 12, color: "#60a5fa", fontWeight: 700 }}>
              {images.length} photo{images.length !== 1 ? "s" : ""} (1st = Cover)
            </span>
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 6,
              padding: "22px 16px",
              borderRadius: 14,
              border: isDragging
                ? "2px dashed #60a5fa"
                : "2px dashed rgba(59, 130, 246, 0.4)",
              background: isDragging
                ? "rgba(59, 130, 246, 0.12)"
                : "rgba(11, 17, 32, 0.65)",
              cursor: "pointer",
              transition: "all 0.2s ease",
              textAlign: "center",
            }}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileInput}
              style={{ display: "none" }}
            />
            <span style={{ fontSize: 28 }}>📸</span>
            <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: "#60a5fa" }}>
              Drag &amp; drop multiple photos here, or click to browse
            </p>
            <p style={{ margin: 0, fontSize: 11, color: "#64748b" }}>
              JPG, PNG, WebP · Reorder or pick any image as the cover thumbnail
            </p>
          </div>

          {/* Previews with Cover Picker, Reorder & Delete */}
          {images.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {images.map((item, idx) => (
                <div
                  key={item.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    background: "rgba(11, 17, 32, 0.92)",
                    border:
                      idx === 0
                        ? "1px solid rgba(59, 130, 246, 0.65)"
                        : "1px solid rgba(30, 58, 95, 0.7)",
                    borderRadius: 12,
                    padding: "8px 10px",
                  }}
                >
                  <span
                    style={{
                      width: 24,
                      height: 24,
                      borderRadius: 7,
                      background: idx === 0 ? GRAD : "rgba(255,255,255,0.08)",
                      color: "#ffffff",
                      fontSize: 11,
                      fontWeight: 800,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    {idx + 1}
                  </span>

                  <img
                    src={item.url}
                    alt={item.name}
                    style={{
                      width: 56,
                      height: 42,
                      borderRadius: 8,
                      objectFit: "cover",
                      border: "1px solid rgba(255,255,255,0.16)",
                      flexShrink: 0,
                    }}
                  />

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p
                      style={{
                        margin: 0,
                        fontSize: 12,
                        fontWeight: 600,
                        color: "#f1f5f9",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {item.name}
                    </p>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 2 }}>
                      <span
                        style={{
                          fontSize: 10,
                          fontWeight: 700,
                          color: idx === 0 ? "#60a5fa" : "#94a3b8",
                        }}
                      >
                        {idx === 0 ? "★ Cover Thumbnail" : `Gallery Slide #${idx + 1}`}
                      </span>
                      <span
                        style={{
                          fontSize: 10,
                          padding: "1px 6px",
                          borderRadius: 4,
                          background:
                            item.kind === "existing"
                              ? "rgba(16,185,129,0.14)"
                              : "rgba(99,102,241,0.18)",
                          color: item.kind === "existing" ? "#34d399" : "#a5b4fc",
                        }}
                      >
                        {item.kind === "existing" ? "Saved" : "New"}
                      </span>
                    </div>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: 5, flexShrink: 0 }}>
                    {idx !== 0 && (
                      <button
                        type="button"
                        onClick={() => setAsCover(idx)}
                        title="Set as Cover Image"
                        style={{
                          background: "rgba(59,130,246,0.15)",
                          border: "1px solid rgba(59,130,246,0.35)",
                          color: "#60a5fa",
                          borderRadius: 7,
                          padding: "4px 8px",
                          fontSize: 11,
                          fontWeight: 700,
                          cursor: "pointer",
                        }}
                      >
                        ★ Cover
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => moveImage(idx, -1)}
                      disabled={idx === 0}
                      title="Move Up"
                      style={{
                        background: "rgba(255,255,255,0.08)",
                        border: "none",
                        color: idx === 0 ? "#475569" : "#cbd5e1",
                        borderRadius: 6,
                        width: 26,
                        height: 26,
                        cursor: idx === 0 ? "not-allowed" : "pointer",
                        fontSize: 11,
                      }}
                    >
                      ▲
                    </button>
                    <button
                      type="button"
                      onClick={() => moveImage(idx, 1)}
                      disabled={idx === images.length - 1}
                      title="Move Down"
                      style={{
                        background: "rgba(255,255,255,0.08)",
                        border: "none",
                        color: idx === images.length - 1 ? "#475569" : "#cbd5e1",
                        borderRadius: 6,
                        width: 26,
                        height: 26,
                        cursor: idx === images.length - 1 ? "not-allowed" : "pointer",
                        fontSize: 11,
                      }}
                    >
                      ▼
                    </button>
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      title="Delete Image"
                      style={{
                        background: "rgba(239, 68, 68, 0.15)",
                        border: "1px solid rgba(239, 68, 68, 0.3)",
                        color: "#f87171",
                        borderRadius: 6,
                        width: 26,
                        height: 26,
                        cursor: "pointer",
                        fontSize: 11,
                      }}
                    >
                      ✕
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Submit */}
        <motion.button
          type="submit"
          disabled={submitting}
          whileHover={{ scale: submitting ? 1 : 1.01 }}
          whileTap={{ scale: submitting ? 1 : 0.99 }}
          style={{
            marginTop: 6,
            padding: "15px",
            borderRadius: 12,
            border: "none",
            background: submitting ? "rgba(59, 130, 246, 0.5)" : GRAD,
            color: "#ffffff",
            fontSize: 15,
            fontWeight: 700,
            cursor: submitting ? "not-allowed" : "pointer",
            boxShadow: "0 8px 24px rgba(59, 130, 246, 0.35)",
          }}
        >
          {submitting
            ? editingProject
              ? "Saving Changes..."
              : "Uploading Photos & Publishing..."
            : editingProject
            ? "Save Project Changes"
            : "Publish Project"}
        </motion.button>
      </form>
    </div>
  );
}

// ─── Published Projects Manager List (Edit / Delete) ─────────────────────────

function ProjectsManagerList({
  projects,
  loading,
  editingId,
  onEdit,
  onDelete,
}: {
  projects: ProjectRecord[];
  loading: boolean;
  editingId: string | null;
  onEdit: (project: ProjectRecord) => void;
  onDelete: (project: ProjectRecord) => void;
}) {
  return (
    <div
      style={{
        background: CARD_BG,
        border: "1px solid " + BORDER_COLOR,
        borderRadius: 20,
        overflow: "hidden",
        boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
      }}
    >
      <div
        style={{
          padding: "20px 24px",
          borderBottom: "1px solid rgba(30, 58, 95, 0.6)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#ffffff" }}>
          Published Projects
        </h2>
        <span
          style={{
            background: "rgba(59, 130, 246, 0.15)",
            color: "#60a5fa",
            fontSize: 12,
            fontWeight: 700,
            padding: "4px 12px",
            borderRadius: 999,
          }}
        >
          {projects.length} Total
        </span>
      </div>

      {loading ? (
        <div style={{ padding: 40, textAlign: "center", color: "#64748b" }}>
          Loading projects...
        </div>
      ) : projects.length === 0 ? (
        <div style={{ padding: "48px 24px", textAlign: "center" }}>
          <div style={{ fontSize: 38, marginBottom: 10 }}>📂</div>
          <p style={{ margin: 0, fontSize: 15, fontWeight: 600, color: "#cbd5e1" }}>
            No projects published yet
          </p>
          <p style={{ margin: "6px 0 0", fontSize: 13, color: "#64748b" }}>
            Use the form on the left to add your first multi-photo case study.
          </p>
        </div>
      ) : (
        <div style={{ maxHeight: 780, overflowY: "auto" }}>
          {projects.map((project) => {
            const isEditing = editingId === project._id;
            const cover = project.images?.[0] || "";
            return (
              <div
                key={project._id}
                style={{
                  padding: "16px 20px",
                  display: "flex",
                  alignItems: "center",
                  gap: 14,
                  borderBottom: "1px solid rgba(30, 58, 95, 0.4)",
                  background: isEditing ? "rgba(59,130,246,0.08)" : "transparent",
                }}
              >
                <div
                  style={{
                    width: 74,
                    height: 54,
                    borderRadius: 10,
                    overflow: "hidden",
                    flexShrink: 0,
                    background: "#0b1120",
                    border: "1px solid rgba(30,58,95,0.6)",
                  }}
                >
                  {cover ? (
                    <img
                      src={cover}
                      alt={project.title}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                  ) : null}
                </div>

                <div style={{ minWidth: 0, flex: 1 }}>
                  <p
                    style={{
                      margin: "0 0 5px",
                      fontSize: 14,
                      fontWeight: 700,
                      color: "#ffffff",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {project.title}
                  </p>
                  <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 6 }}>
                    <span
                      style={{
                        background: "rgba(59, 130, 246, 0.14)",
                        color: "#60a5fa",
                        fontSize: 11,
                        fontWeight: 600,
                        padding: "2px 8px",
                        borderRadius: 6,
                      }}
                    >
                      {project.category}
                    </span>
                    <span
                      style={{
                        background: "rgba(99, 102, 241, 0.15)",
                        color: "#a5b4fc",
                        fontSize: 11,
                        fontWeight: 600,
                        padding: "2px 8px",
                        borderRadius: 6,
                      }}
                    >
                      🖼️ {project.images?.length || 0}
                    </span>
                    {project.isFeatured && (
                      <span
                        style={{
                          background: "rgba(245, 158, 11, 0.14)",
                          color: "#fbbf24",
                          fontSize: 11,
                          fontWeight: 700,
                          padding: "2px 8px",
                          borderRadius: 6,
                        }}
                      >
                        ★ Featured
                      </span>
                    )}
                    {project.date && (
                      <span style={{ fontSize: 11, color: "#64748b" }}>
                        {project.date}
                      </span>
                    )}
                  </div>
                </div>

                <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                  <button
                    type="button"
                    onClick={() => onEdit(project)}
                    style={{
                      background: "rgba(59, 130, 246, 0.15)",
                      border: "1px solid rgba(59, 130, 246, 0.35)",
                      color: "#60a5fa",
                      borderRadius: 8,
                      padding: "6px 12px",
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(project)}
                    style={{
                      background: "rgba(239, 68, 68, 0.14)",
                      border: "1px solid rgba(239, 68, 68, 0.3)",
                      color: "#f87171",
                      borderRadius: 8,
                      padding: "6px 12px",
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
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
  );
}

// ─── Skills Manager Tab ──────────────────────────────────────────────────────

interface SkillDoc {
  _id: string;
  name: string;
  category: string;
  order?: number;
  level?: string;
}

function SkillsManager() {
  const defaultCategories = SKILL_DOMAINS.map((d) => d.category);
  const [skills, setSkills] = useState<SkillDoc[]>([]);
  const [loading, setLoading] = useState(true);
  const [newSkill, setNewSkill] = useState({
    name: "",
    category: defaultCategories[0],
    order: 0,
    level: "Advanced",
  });
  const [saving, setSaving] = useState(false);

  const reloadSkills = async () => {
    try {
      const res = await fetch("/api/skills");
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) {
        setSkills(json.data);
      }
    } catch {
      toast.error("Failed to load skills");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;
    fetch("/api/skills")
      .then((res) => res.json())
      .then((json) => {
        if (active && json.success && Array.isArray(json.data)) {
          setSkills(json.data);
        }
      })
      .catch(() => {
        if (active) toast.error("Failed to load skills");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleAddSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkill.name.trim()) return;
    setSaving(true);
    try {
      const res = await fetch("/api/skills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newSkill,
          name: newSkill.name.trim(),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to add skill");
      }
      toast.success(`Skill "${newSkill.name}" added!`);
      setNewSkill((p) => ({ ...p, name: "" }));
      reloadSkills();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to add skill");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSkill = async (id: string, name: string) => {
    if (!confirm(`Delete skill "${name}"?`)) return;
    try {
      const res = await fetch(`/api/skills?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to delete skill");
      }
      toast.success(`Deleted "${name}"`);
      setSkills((prev) => prev.filter((s) => s._id !== id));
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to delete skill");
    }
  };

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
        gap: 28,
        alignItems: "start",
      }}
    >
      <div
        style={{
          background: CARD_BG,
          border: "1px solid " + BORDER_COLOR,
          borderRadius: 20,
          padding: "28px 26px",
        }}
      >
        <h2 style={{ fontSize: 19, fontWeight: 800, color: "#ffffff", margin: "0 0 20px" }}>
          ⚡ Add Technical Skill
        </h2>
        <form onSubmit={handleAddSkill} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <label style={labelStyle}>Discipline / Category</label>
            <select
              value={newSkill.category}
              onChange={(e) => setNewSkill((p) => ({ ...p, category: e.target.value }))}
              style={{ ...inputStyle, cursor: "pointer" }}
            >
              {defaultCategories.map((cat) => (
                <option key={cat} value={cat} style={{ background: "#111827" }}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <label style={labelStyle}>Skill / Tool Name</label>
            <input
              type="text"
              value={newSkill.name}
              onChange={(e) => setNewSkill((p) => ({ ...p, name: e.target.value }))}
              placeholder="e.g. KiCad, ROS 2, AWS IoT Core..."
              required
              style={inputStyle}
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            style={{
              padding: "14px",
              borderRadius: 12,
              border: "none",
              background: GRAD,
              color: "#ffffff",
              fontSize: 14,
              fontWeight: 700,
              cursor: saving ? "not-allowed" : "pointer",
            }}
          >
            {saving ? "Adding..." : "+ Add Skill"}
          </button>
        </form>
      </div>

      <div
        style={{
          background: CARD_BG,
          border: "1px solid " + BORDER_COLOR,
          borderRadius: 20,
          overflow: "hidden",
        }}
      >
        <div
          style={{
            padding: "20px 24px",
            borderBottom: "1px solid rgba(30, 58, 95, 0.6)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#ffffff" }}>
            Custom Skills ({skills.length})
          </h2>
        </div>
        <div style={{ padding: 16, maxHeight: 480, overflowY: "auto" }}>
          {loading ? (
            <p style={{ color: "#64748b", textAlign: "center" }}>Loading...</p>
          ) : skills.length === 0 ? (
            <p style={{ color: "#64748b", textAlign: "center", padding: 24 }}>
              No custom DB skills added yet. Default 6 core disciplines are active.
            </p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {skills.map((skill) => (
                <div
                  key={skill._id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "10px 14px",
                    background: "rgba(11,17,32,0.75)",
                    border: "1px solid rgba(30,58,95,0.5)",
                    borderRadius: 12,
                  }}
                >
                  <div>
                    <p style={{ margin: 0, fontSize: 14, fontWeight: 700, color: "#ffffff" }}>
                      {skill.name}
                    </p>
                    <span style={{ fontSize: 11, color: "#60a5fa" }}>{skill.category}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteSkill(skill._id, skill.name)}
                    style={{
                      background: "rgba(239,68,68,0.14)",
                      border: "1px solid rgba(239,68,68,0.3)",
                      color: "#f87171",
                      borderRadius: 8,
                      padding: "6px 10px",
                      fontSize: 12,
                      fontWeight: 600,
                      cursor: "pointer",
                    }}
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Main Admin Dashboard Shell ──────────────────────────────────────────────

export default function AdminDashboard({ adminName }: { adminName: string }) {
  const [activeTab, setActiveTab] = useState<"projects" | "skills">("projects");
  const [projects, setProjects] = useState<ProjectRecord[]>([]);
  const [loadingProjects, setLoadingProjects] = useState(true);
  const [editingProject, setEditingProject] = useState<ProjectRecord | null>(null);

  useEffect(() => {
    async function fetchProjects() {
      try {
        const res = await fetch("/api/projects");
        const json = await res.json();
        if (json.success && Array.isArray(json.data)) {
          setProjects(json.data);
        }
      } catch {
        toast.error("Failed to load projects");
      } finally {
        setLoadingProjects(false);
      }
    }
    fetchProjects();
  }, []);

  const handleSaved = (saved: ProjectRecord, isEdit: boolean) => {
    if (isEdit) {
      setProjects((prev) => prev.map((p) => (p._id === saved._id ? saved : p)));
    } else {
      setProjects((prev) => [saved, ...prev]);
    }
  };

  const handleDeleteProject = async (project: ProjectRecord) => {
    if (!confirm(`Delete project "${project.title}" permanently?`)) return;
    const toastId = toast.loading("Deleting project...");
    try {
      const res = await fetch(`/api/projects/${project._id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to delete project");
      }
      setProjects((prev) => prev.filter((p) => p._id !== project._id));
      if (editingProject?._id === project._id) {
        setEditingProject(null);
      }
      toast.success("Project deleted", { id: toastId });
    } catch (err: unknown) {
      toast.error(
        err instanceof Error ? err.message : "Failed to delete project",
        { id: toastId }
      );
    }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0b1120", color: "#f1f5f9" }}>
      {/* Top Navbar */}
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 40,
          background: "rgba(11, 17, 32, 0.95)",
          backdropFilter: "blur(16px)",
          borderBottom: "1px solid rgba(30, 58, 95, 0.5)",
          padding: "14px 24px",
        }}
      >
        <div
          style={{
            maxWidth: 1200,
            margin: "0 auto",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 12,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ fontSize: 20, fontWeight: 900, ...GRAD_TEXT }}>
              &lt;YASHUU /&gt;
            </span>
            <span
              style={{
                background: "rgba(59, 130, 246, 0.15)",
                color: "#60a5fa",
                fontSize: 12,
                fontWeight: 700,
                padding: "4px 12px",
                borderRadius: 999,
              }}
            >
              Admin · {adminName}
            </span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Link
              href="/"
              style={{
                fontSize: 13,
                fontWeight: 600,
                color: "#94a3b8",
                textDecoration: "none",
                padding: "8px 14px",
                borderRadius: 10,
                border: "1px solid rgba(30, 58, 95, 0.7)",
              }}
            >
              View Site ↗
            </Link>
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/" })}
              style={{
                fontSize: 13,
                fontWeight: 600,
                color: "#f87171",
                background: "rgba(239, 68, 68, 0.12)",
                border: "1px solid rgba(239, 68, 68, 0.3)",
                padding: "8px 14px",
                borderRadius: 10,
                cursor: "pointer",
              }}
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main style={{ maxWidth: 1200, margin: "0 auto", padding: "32px 24px 64px" }}>
        {/* Tabs */}
        <div
          style={{
            display: "inline-flex",
            gap: 10,
            marginBottom: 28,
            background: "rgba(17, 24, 39, 0.85)",
            padding: 6,
            borderRadius: 16,
            border: "1px solid rgba(30, 58, 95, 0.6)",
          }}
        >
          <button
            type="button"
            onClick={() => setActiveTab("projects")}
            style={{
              padding: "10px 20px",
              borderRadius: 11,
              border: "none",
              fontSize: 14,
              fontWeight: 700,
              cursor: "pointer",
              background: activeTab === "projects" ? GRAD : "transparent",
              color: activeTab === "projects" ? "#ffffff" : "#94a3b8",
            }}
          >
            🚀 Projects ({projects.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("skills")}
            style={{
              padding: "10px 20px",
              borderRadius: 11,
              border: "none",
              fontSize: 14,
              fontWeight: 700,
              cursor: "pointer",
              background: activeTab === "skills" ? GRAD : "transparent",
              color: activeTab === "skills" ? "#ffffff" : "#94a3b8",
            }}
          >
            ⚡ Skills
          </button>
        </div>

        {activeTab === "projects" ? (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))",
              gap: 28,
              alignItems: "start",
            }}
          >
            <ProjectEditorForm
              key={editingProject?._id || "new"}
              editingProject={editingProject}
              onSaved={handleSaved}
              onCancelEdit={() => setEditingProject(null)}
            />
            <ProjectsManagerList
              projects={projects}
              loading={loadingProjects}
              editingId={editingProject?._id || null}
              onEdit={(project) => {
                setEditingProject(project);
                window.scrollTo({ top: 0, behavior: "smooth" });
              }}
              onDelete={handleDeleteProject}
            />
          </div>
        ) : (
          <SkillsManager />
        )}
      </main>
    </div>
  );
}
