"use client";

import { useState, useRef } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import {
  PROJECT_CATEGORIES,
  type ProjectCategory,
  type ProjectItem,
} from "@/src/types/cms";
import {
  BORDER_COLOR,
  CARD_BG,
  GRAD,
  deleteBtnStyle,
  editBtnStyle,
  inputStyle,
  labelStyle,
  primaryBtnStyle,
  smallIconBtn,
} from "./adminStyles";

interface ImageEntry {
  id: string;
  kind: "existing" | "new";
  url: string;
  file?: File;
  name: string;
}

interface FormState {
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

const EMPTY_FORM: FormState = {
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

function initialForm(project: ProjectItem | null): FormState {
  if (!project) return EMPTY_FORM;
  const cat = (PROJECT_CATEGORIES as readonly string[]).includes(project.category)
    ? (project.category as ProjectCategory)
    : "IoT & Embedded";
  return {
    title: project.title || "",
    category: cat,
    shortDescription: project.shortDescription || "",
    problem: project.problem || "",
    solution: project.solution || "",
    result: project.result || "",
    fullDescription: project.fullDescription || "",
    techStack: (project.techStack || []).join(", "),
    role: project.role || "System Lead",
    date: project.date || "",
    isFeatured: project.isFeatured ?? true,
    githubUrl: project.githubUrl || "",
    liveDemoUrl: project.liveDemoUrl || "",
    videoUrl: project.videoUrl || "",
  };
}

function initialImages(project: ProjectItem | null): ImageEntry[] {
  if (!project) return [];
  return (project.images || []).map((url, idx) => ({
    id: `existing-${idx}-${url}`,
    kind: "existing",
    url,
    name: `Photo ${idx + 1}`,
  }));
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
  const [images, setImages] = useState<ImageEntry[]>(() =>
    initialImages(editingProject)
  );
  const [dropActive, setDropActive] = useState(false);
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const addFiles = (files: FileList | File[]) => {
    const valid = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (valid.length === 0) {
      toast.error("Select valid image files (JPG, PNG, WebP).");
      return;
    }
    setImages((prev) => [
      ...prev,
      ...valid.map((file) => ({
        id: `new-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        kind: "new" as const,
        url: URL.createObjectURL(file),
        file,
        name: file.name,
      })),
    ]);
  };

  const reorderImage = (from: number, to: number) => {
    if (to < 0 || to >= images.length || from === to) return;
    setImages((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(from, 1);
      copy.splice(to, 0, moved);
      return copy;
    });
  };

  const setAsCover = (idx: number) => {
    if (idx <= 0) return;
    reorderImage(idx, 0);
    toast.success("Cover thumbnail updated");
  };

  const removeImage = (idx: number) => {
    setImages((prev) => {
      const target = prev[idx];
      if (target?.kind === "new") URL.revokeObjectURL(target.url);
      return prev.filter((_, i) => i !== idx);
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
      isEdit ? "Updating project..." : `Uploading ${images.length} photo(s)...`
    );

    try {
      const fd = new FormData();
      fd.append("title", form.title.trim());
      fd.append("category", form.category);
      fd.append("shortDescription", form.shortDescription.trim());
      fd.append("problem", form.problem.trim());
      fd.append("solution", form.solution.trim());
      fd.append("result", form.result.trim());
      fd.append("fullDescription", form.fullDescription.trim());
      fd.append("techStack", form.techStack.trim());
      fd.append("role", form.role.trim());
      fd.append("date", form.date.trim());
      fd.append("isFeatured", String(form.isFeatured));
      fd.append("githubUrl", form.githubUrl.trim());
      fd.append("liveDemoUrl", form.liveDemoUrl.trim());
      fd.append("videoUrl", form.videoUrl.trim());

      if (isEdit && editingProject) {
        const plan: string[] = [];
        let fileIdx = 0;
        for (const item of images) {
          if (item.kind === "existing") {
            plan.push(`url:${item.url}`);
          } else if (item.file) {
            fd.append("newImages", item.file);
            plan.push(`file:${fileIdx}`);
            fileIdx += 1;
          }
        }
        fd.append("imagePlan", JSON.stringify(plan));

        const res = await fetch(`/api/projects/${editingProject._id}`, {
          method: "PUT",
          body: fd,
        });
        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.error || "Failed to update project");
        }
        toast.success("Project updated!", { id: toastId });
        onSaved(json.data, true);
        onCancelEdit();
      } else {
        for (const item of images) {
          if (item.kind === "new" && item.file) {
            fd.append("images", item.file);
          } else if (item.kind === "existing") {
            fd.append("existingImages", item.url);
          }
        }
        const res = await fetch("/api/projects", { method: "POST", body: fd });
        const json = await res.json();
        if (!res.ok || !json.success) {
          throw new Error(json.error || "Failed to publish project");
        }
        toast.success("Project published!", { id: toastId });
        setForm(EMPTY_FORM);
        images.forEach((img) => {
          if (img.kind === "new") URL.revokeObjectURL(img.url);
        });
        setImages([]);
        onSaved(json.data, false);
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
          {editingProject ? `✏️ Edit: ${editingProject.title}` : "🚀 Publish New Project"}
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
            Cancel
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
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

        <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 12, alignItems: "end" }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            <label style={labelStyle}>Category *</label>
            <select
              value={form.category}
              onChange={(e) =>
                setForm((p) => ({ ...p, category: e.target.value as ProjectCategory }))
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

          <label
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              padding: "10px 14px",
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
              onChange={(e) => setForm((p) => ({ ...p, isFeatured: e.target.checked }))}
            />
            <span>★ Featured</span>
          </label>
        </div>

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

        <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
          <label style={labelStyle}>Short Description (Card View) *</label>
          <textarea
            required
            rows={2}
            value={form.shortDescription}
            onChange={(e) =>
              setForm((p) => ({ ...p, shortDescription: e.target.value }))
            }
            placeholder="Concise summary shown on the grid card..."
            style={{ ...inputStyle, resize: "vertical" }}
          />
        </div>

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
          <span style={{ fontSize: 11.5, fontWeight: 800, color: "#60a5fa", textTransform: "uppercase" }}>
            Case Study: Problem → Solution → Result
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

        <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
          <label style={labelStyle}>Tech Stack (Comma separated)</label>
          <input
            type="text"
            value={form.techStack}
            onChange={(e) => setForm((p) => ({ ...p, techStack: e.target.value }))}
            placeholder="ESP32, FreeRTOS, Altium Designer, SolidWorks, MQTT"
            style={inputStyle}
          />
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 10 }}>
          <input
            type="url"
            value={form.githubUrl}
            onChange={(e) => setForm((p) => ({ ...p, githubUrl: e.target.value }))}
            placeholder="GitHub URL (optional)"
            style={inputStyle}
          />
          <input
            type="url"
            value={form.liveDemoUrl}
            onChange={(e) => setForm((p) => ({ ...p, liveDemoUrl: e.target.value }))}
            placeholder="Live Demo URL (optional)"
            style={inputStyle}
          />
          <input
            type="url"
            value={form.videoUrl}
            onChange={(e) => setForm((p) => ({ ...p, videoUrl: e.target.value }))}
            placeholder="Video Demo URL (optional)"
            style={inputStyle}
          />
        </div>

        {/* Multi-Photo Upload + Drag-to-Reorder */}
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <label style={labelStyle}>Cloudinary Gallery (Drag cards to reorder) *</label>
            <span style={{ fontSize: 11.5, color: "#60a5fa", fontWeight: 700 }}>
              {images.length} photo{images.length !== 1 ? "s" : ""}
            </span>
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDropActive(true);
            }}
            onDragLeave={() => setDropActive(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDropActive(false);
              if (e.dataTransfer.files?.length) addFiles(e.dataTransfer.files);
            }}
            onClick={() => fileInputRef.current?.click()}
            style={{
              padding: "18px 14px",
              borderRadius: 13,
              border: dropActive
                ? "2px dashed #60a5fa"
                : "2px dashed rgba(59,130,246,0.4)",
              background: dropActive
                ? "rgba(59,130,246,0.12)"
                : "rgba(11,17,32,0.65)",
              textAlign: "center",
              cursor: "pointer",
            }}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => {
                if (e.target.files?.length) addFiles(e.target.files);
                e.target.value = "";
              }}
              style={{ display: "none" }}
            />
            <p style={{ margin: 0, fontSize: 13, fontWeight: 700, color: "#60a5fa" }}>
              📸 Drag &amp; drop multiple photos or click to browse
            </p>
            <p style={{ margin: "3px 0 0", fontSize: 11, color: "#64748b" }}>
              1st photo = Cover thumbnail · Drag rows below or use ▲/▼ to reorder
            </p>
          </div>

          {images.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 7 }}>
              {images.map((item, idx) => (
                <div
                  key={item.id}
                  draggable
                  onDragStart={() => setDragIdx(idx)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (dragIdx !== null) reorderImage(dragIdx, idx);
                    setDragIdx(null);
                  }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 10,
                    background: "rgba(11,17,32,0.92)",
                    border:
                      idx === 0
                        ? "1px solid rgba(59,130,246,0.65)"
                        : "1px solid rgba(30,58,95,0.7)",
                    borderRadius: 11,
                    padding: "7px 10px",
                    cursor: "grab",
                  }}
                >
                  <span style={{ color: "#64748b", fontSize: 13 }}>⋮⋮</span>
                  <img
                    src={item.url}
                    alt={item.name}
                    style={{
                      width: 52,
                      height: 38,
                      borderRadius: 7,
                      objectFit: "cover",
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
                    <span style={{ fontSize: 10.5, color: idx === 0 ? "#60a5fa" : "#94a3b8" }}>
                      {idx === 0 ? "★ Cover Photo" : `Slide #${idx + 1}`}
                    </span>
                  </div>

                  <div style={{ display: "flex", gap: 4 }}>
                    {idx !== 0 && (
                      <button
                        type="button"
                        onClick={() => setAsCover(idx)}
                        style={{
                          background: "rgba(59,130,246,0.16)",
                          border: "1px solid rgba(59,130,246,0.35)",
                          color: "#60a5fa",
                          borderRadius: 6,
                          padding: "3px 7px",
                          fontSize: 10.5,
                          fontWeight: 700,
                          cursor: "pointer",
                        }}
                      >
                        ★ Cover
                      </button>
                    )}
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => reorderImage(idx, idx - 1)}
                      style={smallIconBtn(idx === 0)}
                    >
                      ▲
                    </button>
                    <button
                      type="button"
                      disabled={idx === images.length - 1}
                      onClick={() => reorderImage(idx, idx + 1)}
                      style={smallIconBtn(idx === images.length - 1)}
                    >
                      ▼
                    </button>
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      style={{
                        ...smallIconBtn(false),
                        background: "rgba(239,68,68,0.16)",
                        color: "#f87171",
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

        <motion.button
          type="submit"
          disabled={submitting}
          whileTap={{ scale: 0.99 }}
          style={{
            ...primaryBtnStyle,
            background: submitting ? "rgba(59,130,246,0.45)" : GRAD,
            cursor: submitting ? "not-allowed" : "pointer",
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
        gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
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
          <div style={{ maxHeight: 760, overflowY: "auto" }}>
            {projects.map((project, idx) => (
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
                    width: 64,
                    height: 46,
                    borderRadius: 8,
                    overflow: "hidden",
                    flexShrink: 0,
                    background: "#0b1120",
                  }}
                >
                  {project.images?.[0] && (
                    <img
                      src={project.images[0]}
                      alt={project.title}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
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
                    <span style={{ fontSize: 11, color: "#94a3b8" }}>
                      🖼️ {project.images?.length || 0}
                    </span>
                  </div>
                </div>

                <div style={{ display: "flex", gap: 6 }}>
                  <button
                    type="button"
                    onClick={() => setEditing(project)}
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
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
