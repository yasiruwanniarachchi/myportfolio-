"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import type {
  AwardItem,
  CertificationItem,
  EducationItem,
  ExperienceItem,
  ExperienceType,
  FieldDeploymentItem,
  LeadershipItem,
  SkillCategoryItem,
} from "@/src/types/cms";
import {
  BORDER_COLOR,
  CARD_BG,
  cardStyle,
  deleteAssetFromCloudinary,
  deleteBtnStyle,
  editBtnStyle,
  inputStyle,
  labelStyle,
  primaryBtnStyle,
  smallIconBtn,
  uploadFilesToCloudinary,
} from "./adminStyles";

// Shared reorder helper
async function persistOrder<T extends { _id: string }>(
  endpoint: string,
  items: T[],
  index: number,
  delta: -1 | 1,
  setItems: React.Dispatch<React.SetStateAction<T[]>>,
  onMutated: () => void
) {
  const target = index + delta;
  if (target < 0 || target >= items.length) return;
  const prev = items;
  const next = [...items];
  const [moved] = next.splice(index, 1);
  next.splice(target, 0, moved);
  setItems(next);
  try {
    const res = await fetch(endpoint, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderedIds: next.map((x) => x._id) }),
    });
    if (!res.ok) throw new Error("Reorder failed");
    onMutated();
  } catch {
    setItems(prev);
    toast.error("Failed to save new order");
  }
}

// ─── 1. Experience & Field Deployments Tab (1 Card per Company + Nested Field Deployments 1, 2, 3...) ─

interface DeploymentDraft {
  id: string;
  title: string;
  location: string;
  period: string;
  description: string;
  techStack: string;
  images: string[];
}

export function ExperiencesCmsTab({
  items,
  setItems,
  onMutated,
}: {
  items: ExperienceItem[];
  setItems: React.Dispatch<React.SetStateAction<ExperienceItem[]>>;
  onMutated: () => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    type: "Experience" as ExperienceType,
    organization: "",
    title: "",
    location: "",
    period: "",
    highlights: "",
    techStack: "",
    images: [] as string[],
    fieldDeployments: [] as DeploymentDraft[],
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadingDeploymentIdx, setUploadingDeploymentIdx] = useState<
    number | null
  >(null);

  const reset = () => {
    setEditingId(null);
    setForm({
      type: "Experience",
      organization: "",
      title: "",
      location: "",
      period: "",
      highlights: "",
      techStack: "",
      images: [],
      fieldDeployments: [],
    });
  };

  const loadForEdit = (item: ExperienceItem) => {
    setEditingId(item._id);
    setForm({
      type: item.type || "Experience",
      organization: item.organization || "",
      title: item.title || "",
      location: item.location || "",
      period: item.period || "",
      highlights: (item.highlights || []).join("\n"),
      techStack: (item.techStack || []).join(", "),
      images: item.images || [],
      fieldDeployments: (item.fieldDeployments || []).map(
        (d: FieldDeploymentItem, idx: number) => ({
          id: d.id || `fd-${idx + 1}-${Date.now()}`,
          title: d.title || "",
          location: d.location || "",
          period: d.period || "",
          description: d.description || "",
          techStack: (d.techStack || []).join(", "),
          images: d.images || [],
        })
      ),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const addFieldDeployment = () => {
    setForm((p) => ({
      ...p,
      fieldDeployments: [
        ...p.fieldDeployments,
        {
          id: `fd-${Date.now()}-${p.fieldDeployments.length + 1}`,
          title: "",
          location: "",
          period: "",
          description: "",
          techStack: "",
          images: [],
        },
      ],
    }));
  };

  const updateDeployment = (idx: number, patch: Partial<DeploymentDraft>) => {
    setForm((p) => ({
      ...p,
      fieldDeployments: p.fieldDeployments.map((dep, i) =>
        i === idx ? { ...dep, ...patch } : dep
      ),
    }));
  };

  const moveDeployment = (idx: number, delta: -1 | 1) => {
    const target = idx + delta;
    if (target < 0 || target >= form.fieldDeployments.length) return;
    setForm((p) => {
      const next = [...p.fieldDeployments];
      const [moved] = next.splice(idx, 1);
      next.splice(target, 0, moved);
      return { ...p, fieldDeployments: next };
    });
  };

  const removeDeployment = (idx: number) => {
    setForm((p) => ({
      ...p,
      fieldDeployments: p.fieldDeployments.filter((_, i) => i !== idx),
    }));
  };

  const handleUploadCompanyPhotos = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    try {
      const urls = await uploadFilesToCloudinary(
        Array.from(files),
        "portfolio-experiences",
        "image"
      );
      setForm((p) => ({ ...p, images: [...p.images, ...urls] }));
      toast.success(`Uploaded ${urls.length} photo(s)`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleUploadDeploymentPhotos = async (
    depIdx: number,
    files: FileList | null
  ) => {
    if (!files?.length) return;
    setUploadingDeploymentIdx(depIdx);
    try {
      const urls = await uploadFilesToCloudinary(
        Array.from(files),
        "portfolio-deployments",
        "image"
      );
      setForm((p) => ({
        ...p,
        fieldDeployments: p.fieldDeployments.map((dep, i) =>
          i === depIdx ? { ...dep, images: [...dep.images, ...urls] } : dep
        ),
      }));
      toast.success(`Uploaded ${urls.length} deployment photo(s)`);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploadingDeploymentIdx(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        fieldDeployments: form.fieldDeployments
          .filter((d) => d.title.trim().length > 0)
          .map((d, idx) => ({
            id: d.id || `fd-${idx + 1}`,
            title: d.title.trim(),
            location: d.location.trim(),
            period: d.period.trim(),
            description: d.description.trim(),
            techStack: d.techStack
              .split(",")
              .map((t) => t.trim())
              .filter(Boolean),
            images: d.images,
          })),
      };

      const url = editingId ? `/api/experiences/${editingId}` : "/api/experiences";
      const method = editingId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error);

      if (editingId) {
        setItems((prev) => prev.map((x) => (x._id === editingId ? json.data : x)));
        toast.success("Company & field deployments updated!");
      } else {
        setItems((prev) => [...prev, json.data]);
        toast.success("Company & field deployments added!");
      }
      reset();
      onMutated();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: ExperienceItem) => {
    if (!confirm(`Delete "${item.organization} — ${item.title}"?`)) return;
    const prev = items;
    setItems((list) => list.filter((x) => x._id !== item._id));
    try {
      const res = await fetch(`/api/experiences/${item._id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
      if (editingId === item._id) reset();
      toast.success("Deleted");
      onMutated();
    } catch {
      setItems(prev);
      toast.error("Failed to delete");
    }
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))", gap: 24, alignItems: "start" }}>
      <div style={cardStyle}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16, gap: 10 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: "#fff" }}>
              {editingId ? "✏️ Edit Company & Field Work" : "🏢 Add Company / Organization"}
            </h2>
            <p style={{ margin: "3px 0 0", fontSize: 12, color: "#94a3b8" }}>
              One tab per company — add Field Deployment #1, #2, #3... inside it
            </p>
          </div>
          {editingId && (
            <button type="button" onClick={reset} style={editBtnStyle}>Cancel</button>
          )}
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 13 }}>
          {/* Company Name FIRST */}
          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            <label style={labelStyle}>Company / Organization Name *</label>
            <input
              required
              value={form.organization}
              onChange={(e) => setForm((p) => ({ ...p, organization: e.target.value }))}
              placeholder="e.g. CodeView (Pvt) Ltd or Freelance & Field Automation"
              style={inputStyle}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            <label style={labelStyle}>Role / Position Title *</label>
            <input
              required
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="e.g. Industrial Intern (Hardware & IoT)"
              style={inputStyle}
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
              <label style={labelStyle}>Type</label>
              <select
                value={form.type}
                onChange={(e) => setForm((p) => ({ ...p, type: e.target.value as ExperienceType }))}
                style={inputStyle}
              >
                <option value="Experience" style={{ background: "#111827" }}>Company Experience</option>
                <option value="Field Deployment" style={{ background: "#111827" }}>Field / Freelance</option>
              </select>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
              <label style={labelStyle}>Base Location</label>
              <input
                value={form.location}
                onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
                placeholder="e.g. Embilipitiya"
                style={inputStyle}
              />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
              <label style={labelStyle}>Period</label>
              <input
                value={form.period}
                onChange={(e) => setForm((p) => ({ ...p, period: e.target.value }))}
                placeholder="Feb 2026 – Mar 2026"
                style={inputStyle}
              />
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            <label style={labelStyle}>General Role Highlights (One bullet per line)</label>
            <textarea
              rows={3}
              value={form.highlights}
              onChange={(e) => setForm((p) => ({ ...p, highlights: e.target.value }))}
              placeholder="Core responsibilities and hardware/software work done at this company..."
              style={{ ...inputStyle, resize: "vertical" }}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            <label style={labelStyle}>Company Tech Stack (Comma separated)</label>
            <input
              value={form.techStack}
              onChange={(e) => setForm((p) => ({ ...p, techStack: e.target.value }))}
              placeholder="ESP32, PC817 Optocoupler, React Native"
              style={inputStyle}
            />
          </div>

          {/* ── Nested Field Deployments Builder (1, 2, 3...) ── */}
          <div
            style={{
              background: "rgba(11, 17, 32, 0.72)",
              border: "1px solid rgba(59, 130, 246, 0.35)",
              borderRadius: 16,
              padding: 14,
              display: "flex",
              flexDirection: "column",
              gap: 12,
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 10,
                flexWrap: "wrap",
              }}
            >
              <div>
                <span style={{ fontSize: 12, fontWeight: 800, color: "#60a5fa", textTransform: "uppercase", letterSpacing: "0.06em" }}>
                  🛰️ Field Deployments Under This Company ({form.fieldDeployments.length})
                </span>
                <p style={{ margin: "2px 0 0", fontSize: 11, color: "#64748b" }}>
                  Add Site / Field Deployment #1, #2, #3... one by one
                </p>
              </div>
              <button
                type="button"
                onClick={addFieldDeployment}
                style={{
                  background: "rgba(59, 130, 246, 0.18)",
                  border: "1px solid rgba(59, 130, 246, 0.45)",
                  color: "#93c5fd",
                  borderRadius: 9,
                  padding: "7px 12px",
                  fontSize: 12,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                + Add Field Deployment
              </button>
            </div>

            {form.fieldDeployments.length === 0 ? (
              <p style={{ margin: 0, fontSize: 12.5, color: "#64748b", textAlign: "center", padding: "10px 6px" }}>
                No field deployments added yet for this company. Click &ldquo;+ Add Field Deployment&rdquo; to add #1, #2, #3...
              </p>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {form.fieldDeployments.map((dep, depIdx) => (
                  <div
                    key={dep.id}
                    style={{
                      background: "rgba(17, 24, 39, 0.92)",
                      border: "1px solid rgba(30, 58, 95, 0.85)",
                      borderRadius: 13,
                      padding: 12,
                      display: "flex",
                      flexDirection: "column",
                      gap: 9,
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
                      <span
                        style={{
                          fontSize: 11.5,
                          fontWeight: 800,
                          color: "#67e8f9",
                          background: "rgba(6, 182, 212, 0.15)",
                          border: "1px solid rgba(6, 182, 212, 0.35)",
                          padding: "2px 9px",
                          borderRadius: 999,
                        }}
                      >
                        Field Deployment #{depIdx + 1}
                      </span>
                      <div style={{ display: "flex", gap: 4 }}>
                        <button
                          type="button"
                          disabled={depIdx === 0}
                          onClick={() => moveDeployment(depIdx, -1)}
                          style={smallIconBtn(depIdx === 0)}
                        >
                          ▲
                        </button>
                        <button
                          type="button"
                          disabled={depIdx === form.fieldDeployments.length - 1}
                          onClick={() => moveDeployment(depIdx, 1)}
                          style={smallIconBtn(depIdx === form.fieldDeployments.length - 1)}
                        >
                          ▼
                        </button>
                        <button
                          type="button"
                          onClick={() => removeDeployment(depIdx)}
                          style={{
                            ...smallIconBtn(false),
                            background: "rgba(239, 68, 68, 0.16)",
                            color: "#f87171",
                          }}
                        >
                          ✕
                        </button>
                      </div>
                    </div>

                    <input
                      required
                      value={dep.title}
                      onChange={(e) => updateDeployment(depIdx, { title: e.target.value })}
                      placeholder="Field Deployment Name (e.g. Badulugammana Water Supply Scheme) *"
                      style={inputStyle}
                    />

                    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                      <input
                        value={dep.location}
                        onChange={(e) => updateDeployment(depIdx, { location: e.target.value })}
                        placeholder="Site Location (e.g. Bibila)"
                        style={inputStyle}
                      />
                      <input
                        value={dep.period}
                        onChange={(e) => updateDeployment(depIdx, { period: e.target.value })}
                        placeholder="Date / Status (optional)"
                        style={inputStyle}
                      />
                    </div>

                    <textarea
                      rows={2}
                      value={dep.description}
                      onChange={(e) => updateDeployment(depIdx, { description: e.target.value })}
                      placeholder="Work completed on-site (excavation, sensor wiring, lock automation, maintenance)..."
                      style={{ ...inputStyle, resize: "vertical" }}
                    />

                    <input
                      value={dep.techStack}
                      onChange={(e) => updateDeployment(depIdx, { techStack: e.target.value })}
                      placeholder="Deployment Tags (comma separated, e.g. ESP32, Water Level Sensor)"
                      style={inputStyle}
                    />

                    {/* Per-deployment optional photos */}
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                      <label style={{ ...editBtnStyle, fontSize: 11.5, padding: "5px 10px" }}>
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          style={{ display: "none" }}
                          onChange={(e) => {
                            handleUploadDeploymentPhotos(depIdx, e.target.files);
                            e.target.value = "";
                          }}
                        />
                        {uploadingDeploymentIdx === depIdx
                          ? "Uploading..."
                          : "+ Add Site Photos"}
                      </label>
                      {dep.images.map((url, imgIdx) => (
                        <div key={url + imgIdx} style={{ position: "relative", width: 48, height: 36 }}>
                          <img
                            src={url}
                            alt="Site"
                            style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: 6 }}
                          />
                          <button
                            type="button"
                            onClick={() =>
                              updateDeployment(depIdx, {
                                images: dep.images.filter((_, i) => i !== imgIdx),
                              })
                            }
                            style={{
                              position: "absolute",
                              top: -4,
                              right: -4,
                              width: 16,
                              height: 16,
                              borderRadius: "50%",
                              background: "#ef4444",
                              color: "#fff",
                              border: "none",
                              fontSize: 9,
                              cursor: "pointer",
                            }}
                          >
                            ✕
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Optional General Company Photos */}
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <label style={labelStyle}>Optional General Company Photos</label>
            <label
              style={{
                padding: "9px 12px",
                borderRadius: 10,
                border: "1px dashed rgba(59,130,246,0.4)",
                background: "rgba(11,17,32,0.65)",
                color: "#60a5fa",
                fontSize: 12,
                fontWeight: 600,
                textAlign: "center",
                cursor: "pointer",
              }}
            >
              <input
                type="file"
                accept="image/*"
                multiple
                style={{ display: "none" }}
                onChange={(e) => {
                  handleUploadCompanyPhotos(e.target.files);
                  e.target.value = "";
                }}
              />
              {uploading ? "Uploading to Cloudinary..." : "+ Upload General Photos"}
            </label>
            {form.images.length > 0 && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {form.images.map((imgUrl, idx) => (
                  <div key={imgUrl + idx} style={{ position: "relative", width: 60, height: 44 }}>
                    <img
                      src={imgUrl}
                      alt="Company"
                      style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: 8 }}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setForm((p) => ({
                          ...p,
                          images: p.images.filter((_, i) => i !== idx),
                        }))
                      }
                      style={{
                        position: "absolute",
                        top: -5,
                        right: -5,
                        width: 18,
                        height: 18,
                        borderRadius: "50%",
                        background: "#ef4444",
                        color: "#fff",
                        border: "none",
                        fontSize: 10,
                        cursor: "pointer",
                      }}
                    >
                      ✕
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            type="submit"
            disabled={saving || uploading || uploadingDeploymentIdx !== null}
            style={primaryBtnStyle}
          >
            {saving
              ? "Saving..."
              : editingId
              ? "Save Company & Deployments"
              : "Add Company Entry"}
          </button>
        </form>
      </div>

      {/* Right List: 1 Card per Company */}
      <div style={{ background: CARD_BG, border: `1px solid ${BORDER_COLOR}`, borderRadius: 20, overflow: "hidden" }}>
        <div style={{ padding: "18px 20px", borderBottom: "1px solid rgba(30,58,95,0.6)" }}>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#fff" }}>
            Companies &amp; Organizations ({items.length})
          </h3>
        </div>
        {items.map((item, idx) => {
          const deps = item.fieldDeployments || [];
          return (
            <div
              key={item._id}
              style={{
                padding: "14px 16px",
                display: "flex",
                alignItems: "flex-start",
                gap: 12,
                borderBottom: "1px solid rgba(30,58,95,0.4)",
                background:
                  editingId === item._id ? "rgba(59,130,246,0.08)" : "transparent",
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: 3, marginTop: 2 }}>
                <button type="button" disabled={idx === 0} onClick={() => persistOrder("/api/experiences", items, idx, -1, setItems, onMutated)} style={smallIconBtn(idx === 0)}>▲</button>
                <button type="button" disabled={idx === items.length - 1} onClick={() => persistOrder("/api/experiences", items, idx, 1, setItems, onMutated)} style={smallIconBtn(idx === items.length - 1)}>▼</button>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <p style={{ margin: "0 0 2px", fontSize: 14.5, fontWeight: 800, color: "#fff" }}>
                  {item.organization}
                </p>
                <p style={{ margin: "0 0 6px", fontSize: 12.5, color: "#94a3b8" }}>
                  <span style={{ color: "#60a5fa", fontWeight: 600 }}>{item.title}</span>
                  {item.period ? ` · ${item.period}` : ""}
                </p>

                {deps.length > 0 && (
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
                    {deps.map((d, dIdx) => (
                      <span
                        key={d.id || d.title + dIdx}
                        style={{
                          fontSize: 11,
                          fontWeight: 600,
                          color: "#67e8f9",
                          background: "rgba(6, 182, 212, 0.12)",
                          border: "1px solid rgba(6, 182, 212, 0.3)",
                          borderRadius: 6,
                          padding: "2px 7px",
                        }}
                      >
                        #{dIdx + 1} {d.location ? `${d.location}: ` : ""}{d.title}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                <button type="button" onClick={() => loadForEdit(item)} style={editBtnStyle}>Edit</button>
                <button type="button" onClick={() => handleDelete(item)} style={deleteBtnStyle}>Delete</button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── 2. Skill Categories Tab ─────────────────────────────────────────────────

export function SkillCategoriesCmsTab({
  items,
  setItems,
  onMutated,
}: {
  items: SkillCategoryItem[];
  setItems: React.Dispatch<React.SetStateAction<SkillCategoryItem[]>>;
  onMutated: () => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: "",
    subtitle: "",
    accentColor: "#3b82f6",
    icon: "⚡",
    skills: "",
  });
  const [saving, setSaving] = useState(false);

  const reset = () => {
    setEditingId(null);
    setForm({ title: "", subtitle: "", accentColor: "#3b82f6", icon: "⚡", skills: "" });
  };

  const loadForEdit = (item: SkillCategoryItem) => {
    setEditingId(item._id);
    setForm({
      title: item.title,
      subtitle: item.subtitle,
      accentColor: item.accentColor || "#3b82f6",
      icon: item.icon || "⚡",
      skills: (item.skills || []).join(", "),
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editingId ? `/api/skill-categories/${editingId}` : "/api/skill-categories";
      const res = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error);

      if (editingId) {
        setItems((prev) => prev.map((x) => (x._id === editingId ? json.data : x)));
        toast.success("Skill category updated!");
      } else {
        setItems((prev) => [...prev, json.data]);
        toast.success("Skill category added!");
      }
      reset();
      onMutated();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: SkillCategoryItem) => {
    if (!confirm(`Delete skill category "${item.title}"?`)) return;
    const prev = items;
    setItems((list) => list.filter((x) => x._id !== item._id));
    try {
      const res = await fetch(`/api/skill-categories/${item._id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      if (editingId === item._id) reset();
      toast.success("Deleted");
      onMutated();
    } catch {
      setItems(prev);
      toast.error("Delete failed");
    }
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: 24, alignItems: "start" }}>
      <div style={cardStyle}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: "#fff" }}>
            {editingId ? "✏️ Edit Skill Category" : "⚡ Add Skill Category"}
          </h2>
          {editingId && <button type="button" onClick={reset} style={editBtnStyle}>Cancel</button>}
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 13 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            <label style={labelStyle}>Category Title *</label>
            <input required value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} placeholder="e.g. Electronics & IoT" style={inputStyle} />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "90px 1fr", gap: 10 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
              <label style={labelStyle}>Icon</label>
              <input value={form.icon} onChange={(e) => setForm((p) => ({ ...p, icon: e.target.value }))} style={inputStyle} />
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
              <label style={labelStyle}>Accent Color</label>
              <div style={{ display: "flex", gap: 8 }}>
                <input type="color" value={form.accentColor} onChange={(e) => setForm((p) => ({ ...p, accentColor: e.target.value }))} style={{ width: 44, height: 42, border: "none", background: "transparent", cursor: "pointer" }} />
                <input value={form.accentColor} onChange={(e) => setForm((p) => ({ ...p, accentColor: e.target.value }))} style={inputStyle} />
              </div>
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            <label style={labelStyle}>Subtitle / Summary</label>
            <textarea rows={2} value={form.subtitle} onChange={(e) => setForm((p) => ({ ...p, subtitle: e.target.value }))} placeholder="Short summary of this discipline..." style={{ ...inputStyle, resize: "vertical" }} />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            <label style={labelStyle}>Skills (Comma separated)</label>
            <textarea rows={3} value={form.skills} onChange={(e) => setForm((p) => ({ ...p, skills: e.target.value }))} placeholder="ESP32, STM32, FreeRTOS, MQTT, LoRa" style={{ ...inputStyle, resize: "vertical" }} />
          </div>

          <button type="submit" disabled={saving} style={primaryBtnStyle}>
            {saving ? "Saving..." : editingId ? "Save Category" : "Add Skill Category"}
          </button>
        </form>
      </div>

      <div style={{ background: CARD_BG, border: `1px solid ${BORDER_COLOR}`, borderRadius: 20, overflow: "hidden" }}>
        <div style={{ padding: "18px 20px", borderBottom: "1px solid rgba(30,58,95,0.6)" }}>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#fff" }}>
            Skill Categories ({items.length})
          </h3>
        </div>
        {items.map((item, idx) => (
          <div key={item._id} style={{ padding: "14px 16px", display: "flex", alignItems: "center", gap: 12, borderBottom: "1px solid rgba(30,58,95,0.4)" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
              <button type="button" disabled={idx === 0} onClick={() => persistOrder("/api/skill-categories", items, idx, -1, setItems, onMutated)} style={smallIconBtn(idx === 0)}>▲</button>
              <button type="button" disabled={idx === items.length - 1} onClick={() => persistOrder("/api/skill-categories", items, idx, 1, setItems, onMutated)} style={smallIconBtn(idx === items.length - 1)}>▼</button>
            </div>
            <span style={{ width: 34, height: 34, borderRadius: 9, background: `${item.accentColor}22`, border: `1px solid ${item.accentColor}`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17, flexShrink: 0 }}>
              {item.icon}
            </span>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ margin: "0 0 2px", fontSize: 14, fontWeight: 700, color: "#fff" }}>{item.title}</p>
              <p style={{ margin: 0, fontSize: 12, color: "#94a3b8" }}>{item.skills?.length || 0} skills</p>
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              <button type="button" onClick={() => loadForEdit(item)} style={editBtnStyle}>Edit</button>
              <button type="button" onClick={() => handleDelete(item)} style={deleteBtnStyle}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── 3. Education Tab ────────────────────────────────────────────────────────

export function EducationCmsTab({
  items,
  setItems,
  onMutated,
}: {
  items: EducationItem[];
  setItems: React.Dispatch<React.SetStateAction<EducationItem[]>>;
  onMutated: () => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    degree: "",
    institution: "",
    location: "",
    status: "",
    researchFocus: "",
    coursework: "",
  });
  const [saving, setSaving] = useState(false);

  const reset = () => {
    setEditingId(null);
    setForm({ degree: "", institution: "", location: "", status: "", researchFocus: "", coursework: "" });
  };

  const loadForEdit = (item: EducationItem) => {
    setEditingId(item._id);
    setForm({
      degree: item.degree,
      institution: item.institution,
      location: item.location,
      status: item.status,
      researchFocus: item.researchFocus,
      coursework: (item.coursework || []).join(", "),
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editingId ? `/api/education/${editingId}` : "/api/education";
      const res = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error);

      if (editingId) {
        setItems((prev) => prev.map((x) => (x._id === editingId ? json.data : x)));
        toast.success("Education updated!");
      } else {
        setItems((prev) => [...prev, json.data]);
        toast.success("Education added!");
      }
      reset();
      onMutated();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: EducationItem) => {
    if (!confirm(`Delete "${item.degree}"?`)) return;
    const prev = items;
    setItems((list) => list.filter((x) => x._id !== item._id));
    try {
      const res = await fetch(`/api/education/${item._id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      if (editingId === item._id) reset();
      toast.success("Deleted");
      onMutated();
    } catch {
      setItems(prev);
      toast.error("Delete failed");
    }
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: 24, alignItems: "start" }}>
      <div style={cardStyle}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: "#fff" }}>
            {editingId ? "✏️ Edit Education" : "🎓 Add Education"}
          </h2>
          {editingId && <button type="button" onClick={reset} style={editBtnStyle}>Cancel</button>}
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 13 }}>
          <input required value={form.degree} onChange={(e) => setForm((p) => ({ ...p, degree: e.target.value }))} placeholder="Degree (e.g. BSc (Honours) in Physics and Electronics) *" style={inputStyle} />
          <input required value={form.institution} onChange={(e) => setForm((p) => ({ ...p, institution: e.target.value }))} placeholder="Institution (e.g. University of Kelaniya, Sri Lanka) *" style={inputStyle} />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <input value={form.location} onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))} placeholder="Location" style={inputStyle} />
            <input value={form.status} onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))} placeholder="Status (e.g. Final Exams Completing · Class of 2027)" style={inputStyle} />
          </div>
          <textarea rows={3} value={form.researchFocus} onChange={(e) => setForm((p) => ({ ...p, researchFocus: e.target.value }))} placeholder="Research Focus & Projects..." style={{ ...inputStyle, resize: "vertical" }} />
          <textarea rows={3} value={form.coursework} onChange={(e) => setForm((p) => ({ ...p, coursework: e.target.value }))} placeholder="Relevant Coursework (comma separated)" style={{ ...inputStyle, resize: "vertical" }} />
          <button type="submit" disabled={saving} style={primaryBtnStyle}>
            {saving ? "Saving..." : editingId ? "Save Education" : "Add Education"}
          </button>
        </form>
      </div>

      <div style={{ background: CARD_BG, border: `1px solid ${BORDER_COLOR}`, borderRadius: 20, overflow: "hidden" }}>
        <div style={{ padding: "18px 20px", borderBottom: "1px solid rgba(30,58,95,0.6)" }}>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#fff" }}>
            Education Records ({items.length})
          </h3>
        </div>
        {items.map((item, idx) => (
          <div key={item._id} style={{ padding: "14px 16px", display: "flex", alignItems: "center", gap: 12, borderBottom: "1px solid rgba(30,58,95,0.4)" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
              <button type="button" disabled={idx === 0} onClick={() => persistOrder("/api/education", items, idx, -1, setItems, onMutated)} style={smallIconBtn(idx === 0)}>▲</button>
              <button type="button" disabled={idx === items.length - 1} onClick={() => persistOrder("/api/education", items, idx, 1, setItems, onMutated)} style={smallIconBtn(idx === items.length - 1)}>▼</button>
            </div>
            <div style={{ flex: 1 }}>
              <p style={{ margin: "0 0 3px", fontSize: 14, fontWeight: 700, color: "#fff" }}>{item.degree}</p>
              <p style={{ margin: 0, fontSize: 12, color: "#94a3b8" }}>{item.institution} · {item.status}</p>
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              <button type="button" onClick={() => loadForEdit(item)} style={editBtnStyle}>Edit</button>
              <button type="button" onClick={() => handleDelete(item)} style={deleteBtnStyle}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── 4. Awards Tab ───────────────────────────────────────────────────────────

export function AwardsCmsTab({
  items,
  setItems,
  onMutated,
}: {
  items: AwardItem[];
  setItems: React.Dispatch<React.SetStateAction<AwardItem[]>>;
  onMutated: () => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: "",
    rank: "",
    event: "",
    organization: "",
    year: "",
    description: "",
    image: "",
    certificateImage: "",
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadingCert, setUploadingCert] = useState(false);

  const reset = () => {
    setEditingId(null);
    setForm({
      title: "",
      rank: "",
      event: "",
      organization: "",
      year: "",
      description: "",
      image: "",
      certificateImage: "",
    });
  };

  const loadForEdit = (item: AwardItem) => {
    setEditingId(item._id);
    setForm({
      title: item.title,
      rank: item.rank,
      event: item.event,
      organization: item.organization,
      year: item.year,
      description: item.description,
      image: item.image || "",
      certificateImage: item.certificateImage || "",
    });
  };

  const handleImageUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      const [url] = await uploadFilesToCloudinary([file], "portfolio-awards", "image");
      if (url) setForm((p) => ({ ...p, image: url }));
      toast.success("Award photo uploaded!");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleCertUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploadingCert(true);
    try {
      const [url] = await uploadFilesToCloudinary(
        [file],
        "portfolio-award-certificates",
        "image"
      );
      if (url) setForm((p) => ({ ...p, certificateImage: url }));
      toast.success("Certificate photo uploaded!");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploadingCert(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editingId ? `/api/awards/${editingId}` : "/api/awards";
      const res = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error);

      if (editingId) {
        setItems((prev) => prev.map((x) => (x._id === editingId ? json.data : x)));
        toast.success("Award updated!");
      } else {
        setItems((prev) => [...prev, json.data]);
        toast.success("Award added!");
      }
      reset();
      onMutated();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: AwardItem) => {
    if (!confirm(`Delete award "${item.title}"?`)) return;
    const prev = items;
    setItems((list) => list.filter((x) => x._id !== item._id));
    try {
      const res = await fetch(`/api/awards/${item._id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      if (editingId === item._id) reset();
      toast.success("Deleted");
      onMutated();
    } catch {
      setItems(prev);
      toast.error("Delete failed");
    }
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: 24, alignItems: "start" }}>
      <div style={cardStyle}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: "#fff" }}>
            {editingId ? "✏️ Edit Award" : "🏆 Add Award"}
          </h2>
          {editingId && <button type="button" onClick={reset} style={editBtnStyle}>Cancel</button>}
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <input required value={form.rank} onChange={(e) => setForm((p) => ({ ...p, rank: e.target.value }))} placeholder="Rank (e.g. 1st Runner-Up) *" style={inputStyle} />
            <input value={form.year} onChange={(e) => setForm((p) => ({ ...p, year: e.target.value }))} placeholder="Year (e.g. 2026)" style={inputStyle} />
          </div>
          <input required value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} placeholder="Award Title (e.g. PRIMUS 3kg Spinner Battle Bot) *" style={inputStyle} />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <input value={form.event} onChange={(e) => setForm((p) => ({ ...p, event: e.target.value }))} placeholder="Event (e.g. Combat Robotics)" style={inputStyle} />
            <input value={form.organization} onChange={(e) => setForm((p) => ({ ...p, organization: e.target.value }))} placeholder="Organization / Host" style={inputStyle} />
          </div>
          <textarea rows={3} value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} placeholder="Description..." style={{ ...inputStyle, resize: "vertical" }} />

          {/* Award Photo Upload */}
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <label style={labelStyle}>Award Photo (Optional)</label>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <input value={form.image} onChange={(e) => setForm((p) => ({ ...p, image: e.target.value }))} placeholder="Award Photo URL" style={{ ...inputStyle, flex: 1 }} />
              <label style={{ ...editBtnStyle, whiteSpace: "nowrap" }}>
                <input
                  type="file"
                  accept="image/*"
                  style={{ display: "none" }}
                  onChange={(e) => {
                    handleImageUpload(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
                {uploading ? "Uploading..." : "🖼️ Upload"}
              </label>
            </div>
            {form.image && (
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <img
                  src={form.image}
                  alt="Award preview"
                  style={{ width: 64, height: 46, objectFit: "cover", borderRadius: 8, border: "1px solid rgba(59,130,246,0.4)" }}
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!editingId && form.image) {
                      void deleteAssetFromCloudinary(form.image);
                    }
                    setForm((p) => ({ ...p, image: "" }));
                  }}
                  style={{ ...deleteBtnStyle, padding: "4px 8px", fontSize: 11 }}
                >
                  Remove Photo
                </button>
              </div>
            )}
          </div>

          {/* Certificate Photo Upload */}
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <label style={labelStyle}>Certificate Photo (Optional)</label>
            <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <input
                value={form.certificateImage}
                onChange={(e) => setForm((p) => ({ ...p, certificateImage: e.target.value }))}
                placeholder="Certificate Photo URL"
                style={{ ...inputStyle, flex: 1 }}
              />
              <label style={{ ...editBtnStyle, whiteSpace: "nowrap" }}>
                <input
                  type="file"
                  accept="image/*"
                  style={{ display: "none" }}
                  onChange={(e) => {
                    handleCertUpload(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
                {uploadingCert ? "Uploading..." : "📜 Upload Certificate"}
              </label>
            </div>
            {form.certificateImage && (
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <img
                  src={form.certificateImage}
                  alt="Certificate preview"
                  style={{ width: 64, height: 46, objectFit: "cover", borderRadius: 8, border: "1px solid rgba(99,102,241,0.45)" }}
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!editingId && form.certificateImage) {
                      void deleteAssetFromCloudinary(form.certificateImage);
                    }
                    setForm((p) => ({ ...p, certificateImage: "" }));
                  }}
                  style={{ ...deleteBtnStyle, padding: "4px 8px", fontSize: 11 }}
                >
                  Remove Certificate
                </button>
              </div>
            )}
          </div>

          <button type="submit" disabled={saving || uploading || uploadingCert} style={primaryBtnStyle}>
            {saving ? "Saving..." : editingId ? "Save Award" : "Add Award"}
          </button>
        </form>
      </div>

      <div style={{ background: CARD_BG, border: `1px solid ${BORDER_COLOR}`, borderRadius: 20, overflow: "hidden" }}>
        <div style={{ padding: "18px 20px", borderBottom: "1px solid rgba(30,58,95,0.6)" }}>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#fff" }}>Honors &amp; Awards ({items.length})</h3>
        </div>
        {items.map((item, idx) => (
          <div key={item._id} style={{ padding: "14px 16px", display: "flex", alignItems: "center", gap: 12, borderBottom: "1px solid rgba(30,58,95,0.4)" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
              <button type="button" disabled={idx === 0} onClick={() => persistOrder("/api/awards", items, idx, -1, setItems, onMutated)} style={smallIconBtn(idx === 0)}>▲</button>
              <button type="button" disabled={idx === items.length - 1} onClick={() => persistOrder("/api/awards", items, idx, 1, setItems, onMutated)} style={smallIconBtn(idx === items.length - 1)}>▼</button>
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <p style={{ margin: "0 0 2px", fontSize: 14, fontWeight: 700, color: "#fff" }}>{item.rank} — {item.title}</p>
              <p style={{ margin: "0 0 4px", fontSize: 12, color: "#94a3b8" }}>{item.organization || item.event} {item.year ? `· ${item.year}` : ""}</p>
              {(item.image || item.certificateImage) && (
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {item.image && (
                    <span style={{ fontSize: 10.5, fontWeight: 600, color: "#93c5fd", background: "rgba(59,130,246,0.14)", padding: "1px 7px", borderRadius: 5 }}>
                      🖼️ Photo
                    </span>
                  )}
                  {item.certificateImage && (
                    <span style={{ fontSize: 10.5, fontWeight: 600, color: "#c7d2fe", background: "rgba(99,102,241,0.16)", padding: "1px 7px", borderRadius: 5 }}>
                      📜 Certificate
                    </span>
                  )}
                </div>
              )}
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              <button type="button" onClick={() => loadForEdit(item)} style={editBtnStyle}>Edit</button>
              <button type="button" onClick={() => handleDelete(item)} style={deleteBtnStyle}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── 5. Certifications & Training Tab ────────────────────────────────────────

export function CertificationsCmsTab({
  items,
  setItems,
  onMutated,
}: {
  items: CertificationItem[];
  setItems: React.Dispatch<React.SetStateAction<CertificationItem[]>>;
  onMutated: () => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    title: "",
    issuer: "",
    date: "",
    credentialUrl: "",
    image: "",
  });
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const reset = () => {
    setEditingId(null);
    setForm({ title: "", issuer: "", date: "", credentialUrl: "", image: "" });
  };

  const loadForEdit = (item: CertificationItem) => {
    setEditingId(item._id);
    setForm({
      title: item.title,
      issuer: item.issuer,
      date: item.date,
      credentialUrl: item.credentialUrl || "",
      image: item.image || "",
    });
  };

  const handleImageUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploading(true);
    try {
      const [url] = await uploadFilesToCloudinary([file], "portfolio-certificates", "image");
      if (url) setForm((p) => ({ ...p, image: url }));
      toast.success("Certificate image uploaded!");
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editingId ? `/api/certifications/${editingId}` : "/api/certifications";
      const res = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error);

      if (editingId) {
        setItems((prev) => prev.map((x) => (x._id === editingId ? json.data : x)));
        toast.success("Certification updated!");
      } else {
        setItems((prev) => [...prev, json.data]);
        toast.success("Certification added!");
      }
      reset();
      onMutated();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: CertificationItem) => {
    if (!confirm(`Delete certification "${item.title}"?`)) return;
    const prev = items;
    setItems((list) => list.filter((x) => x._id !== item._id));
    try {
      const res = await fetch(`/api/certifications/${item._id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      if (editingId === item._id) reset();
      toast.success("Deleted");
      onMutated();
    } catch {
      setItems(prev);
      toast.error("Delete failed");
    }
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: 24, alignItems: "start" }}>
      <div style={cardStyle}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: "#fff" }}>
            {editingId ? "✏️ Edit Certification" : "📜 Add Certification / Training"}
          </h2>
          {editingId && <button type="button" onClick={reset} style={editBtnStyle}>Cancel</button>}
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <input required value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} placeholder="Certification / Workshop Title *" style={inputStyle} />
          <div style={{ display: "grid", gridTemplateColumns: "1fr 130px", gap: 10 }}>
            <input required value={form.issuer} onChange={(e) => setForm((p) => ({ ...p, issuer: e.target.value }))} placeholder="Issuer (e.g. AWS, Microsoft, UoK) *" style={inputStyle} />
            <input value={form.date} onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))} placeholder="Date" style={inputStyle} />
          </div>
          <input type="url" value={form.credentialUrl} onChange={(e) => setForm((p) => ({ ...p, credentialUrl: e.target.value }))} placeholder="Credential Verify URL (optional)" style={inputStyle} />
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <input value={form.image} onChange={(e) => setForm((p) => ({ ...p, image: e.target.value }))} placeholder="Certificate Preview Image URL (optional)" style={{ ...inputStyle, flex: 1 }} />
            <label style={{ ...editBtnStyle, whiteSpace: "nowrap" }}>
              <input type="file" accept="image/*" style={{ display: "none" }} onChange={(e) => handleImageUpload(e.target.files?.[0])} />
              {uploading ? "..." : "Upload"}
            </label>
          </div>
          <button type="submit" disabled={saving || uploading} style={primaryBtnStyle}>
            {saving ? "Saving..." : editingId ? "Save Certification" : "Add Certification"}
          </button>
        </form>
      </div>

      <div style={{ background: CARD_BG, border: `1px solid ${BORDER_COLOR}`, borderRadius: 20, overflow: "hidden" }}>
        <div style={{ padding: "18px 20px", borderBottom: "1px solid rgba(30,58,95,0.6)" }}>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#fff" }}>Certifications ({items.length})</h3>
        </div>
        {items.map((item, idx) => (
          <div key={item._id} style={{ padding: "14px 16px", display: "flex", alignItems: "center", gap: 12, borderBottom: "1px solid rgba(30,58,95,0.4)" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
              <button type="button" disabled={idx === 0} onClick={() => persistOrder("/api/certifications", items, idx, -1, setItems, onMutated)} style={smallIconBtn(idx === 0)}>▲</button>
              <button type="button" disabled={idx === items.length - 1} onClick={() => persistOrder("/api/certifications", items, idx, 1, setItems, onMutated)} style={smallIconBtn(idx === items.length - 1)}>▼</button>
            </div>
            <div style={{ flex: 1 }}>
              <p style={{ margin: "0 0 2px", fontSize: 14, fontWeight: 700, color: "#fff" }}>{item.title}</p>
              <p style={{ margin: 0, fontSize: 12, color: "#94a3b8" }}>{item.issuer} {item.date ? `· ${item.date}` : ""}</p>
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              <button type="button" onClick={() => loadForEdit(item)} style={editBtnStyle}>Edit</button>
              <button type="button" onClick={() => handleDelete(item)} style={deleteBtnStyle}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── 6. Leadership Tab ───────────────────────────────────────────────────────

export function LeadershipCmsTab({
  items,
  setItems,
  onMutated,
}: {
  items: LeadershipItem[];
  setItems: React.Dispatch<React.SetStateAction<LeadershipItem[]>>;
  onMutated: () => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState({
    role: "",
    organization: "",
    period: "",
    description: "",
  });
  const [saving, setSaving] = useState(false);

  const reset = () => {
    setEditingId(null);
    setForm({ role: "", organization: "", period: "", description: "" });
  };

  const loadForEdit = (item: LeadershipItem) => {
    setEditingId(item._id);
    setForm({
      role: item.role,
      organization: item.organization,
      period: item.period,
      description: item.description,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editingId ? `/api/leadership/${editingId}` : "/api/leadership";
      const res = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error);

      if (editingId) {
        setItems((prev) => prev.map((x) => (x._id === editingId ? json.data : x)));
        toast.success("Leadership position updated!");
      } else {
        setItems((prev) => [...prev, json.data]);
        toast.success("Leadership position added!");
      }
      reset();
      onMutated();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item: LeadershipItem) => {
    if (!confirm(`Delete "${item.role}"?`)) return;
    const prev = items;
    setItems((list) => list.filter((x) => x._id !== item._id));
    try {
      const res = await fetch(`/api/leadership/${item._id}`, { method: "DELETE" });
      if (!res.ok) throw new Error();
      if (editingId === item._id) reset();
      toast.success("Deleted");
      onMutated();
    } catch {
      setItems(prev);
      toast.error("Delete failed");
    }
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: 24, alignItems: "start" }}>
      <div style={cardStyle}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
          <h2 style={{ margin: 0, fontSize: 18, fontWeight: 800, color: "#fff" }}>
            {editingId ? "✏️ Edit Leadership Role" : "🧩 Add Leadership Role"}
          </h2>
          {editingId && <button type="button" onClick={reset} style={editBtnStyle}>Cancel</button>}
        </div>

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <input required value={form.role} onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))} placeholder="Role (e.g. Magazine Editor) *" style={inputStyle} />
          <input required value={form.organization} onChange={(e) => setForm((p) => ({ ...p, organization: e.target.value }))} placeholder="Organization / Society *" style={inputStyle} />
          <input value={form.period} onChange={(e) => setForm((p) => ({ ...p, period: e.target.value }))} placeholder="Period (optional)" style={inputStyle} />
          <textarea rows={3} value={form.description} onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))} placeholder="Responsibilities & impact..." style={{ ...inputStyle, resize: "vertical" }} />
          <button type="submit" disabled={saving} style={primaryBtnStyle}>
            {saving ? "Saving..." : editingId ? "Save Role" : "Add Leadership Role"}
          </button>
        </form>
      </div>

      <div style={{ background: CARD_BG, border: `1px solid ${BORDER_COLOR}`, borderRadius: 20, overflow: "hidden" }}>
        <div style={{ padding: "18px 20px", borderBottom: "1px solid rgba(30,58,95,0.6)" }}>
          <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: "#fff" }}>Leadership &amp; Societies ({items.length})</h3>
        </div>
        {items.map((item, idx) => (
          <div key={item._id} style={{ padding: "14px 16px", display: "flex", alignItems: "center", gap: 12, borderBottom: "1px solid rgba(30,58,95,0.4)" }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
              <button type="button" disabled={idx === 0} onClick={() => persistOrder("/api/leadership", items, idx, -1, setItems, onMutated)} style={smallIconBtn(idx === 0)}>▲</button>
              <button type="button" disabled={idx === items.length - 1} onClick={() => persistOrder("/api/leadership", items, idx, 1, setItems, onMutated)} style={smallIconBtn(idx === items.length - 1)}>▼</button>
            </div>
            <div style={{ flex: 1 }}>
              <p style={{ margin: "0 0 2px", fontSize: 14, fontWeight: 700, color: "#fff" }}>{item.role}</p>
              <p style={{ margin: 0, fontSize: 12, color: "#94a3b8" }}>{item.organization}</p>
            </div>
            <div style={{ display: "flex", gap: 6 }}>
              <button type="button" onClick={() => loadForEdit(item)} style={editBtnStyle}>Edit</button>
              <button type="button" onClick={() => handleDelete(item)} style={deleteBtnStyle}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
