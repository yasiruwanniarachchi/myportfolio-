"use client";

import { useState, useEffect } from "react";
import { useSession, signIn, signOut } from "next-auth/react";
import { motion, AnimatePresence } from "framer-motion";
import toast from "react-hot-toast";

// ─── Constants & Styles ───────────────────────────────────────────────────────

const PROJECT_CATEGORIES = [
  "Electronics & IoT",
  "Software/System",
  "Graphic Designing",
  "Video Design",
  "PCB Design",
  "3D Design",
  "Audio Design",
  "Cybersecurity",
];

const SKILL_CATEGORIES = [
  "Electronics & IoT",
  "PCB Design & Fabrication",
  "3D Design & Prototyping",
  "Software & Cloud Systems",
  "Cybersecurity & Networks",
  "Audio & Creative Design",
];

const GRAD = "linear-gradient(135deg, #3b82f6, #6366f1)";
const GRAD_TEXT = {
  background: GRAD,
  WebkitBackgroundClip: "text",
  WebkitTextFillColor: "transparent",
  backgroundClip: "text",
};
const CARD_BG = "#111827";
const BORDER_COLOR = "rgba(30, 58, 95, 0.7)";

const inputStyle = {
  width: "100%",
  padding: "13px 16px",
  fontSize: 14,
  color: "#ffffff",
  background: "rgba(11, 17, 32, 0.85)",
  border: "1px solid rgba(30, 58, 95, 0.8)",
  borderRadius: 12,
  outline: "none",
  boxSizing: "border-box",
};

// ─── Login Form ───────────────────────────────────────────────────────────────

function LoginForm() {
  const [credentials, setCredentials] = useState({ username: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const result = await signIn("credentials", {
        username: credentials.username,
        password: credentials.password,
        redirect: false,
      });

      if (result?.error) {
        setError("Invalid username or password. Please verify your credentials.");
      }
    } catch {
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#0b1120",
        padding: "24px 16px",
        position: "relative",
        overflow: "hidden",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 440,
          background: "rgba(17, 24, 39, 0.95)",
          border: "1px solid rgba(59, 130, 246, 0.3)",
          borderRadius: 24,
          padding: "44px 36px",
          boxShadow: "0 25px 60px rgba(0, 0, 0, 0.7), 0 0 50px rgba(59, 130, 246, 0.12)",
          position: "relative",
          zIndex: 10,
        }}
      >
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <div
            style={{
              width: 58,
              height: 58,
              borderRadius: 16,
              background: GRAD,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 16px",
              boxShadow: "0 8px 24px rgba(59, 130, 246, 0.4)",
            }}
          >
            <span style={{ fontSize: 26 }}>🔒</span>
          </div>
          <h1 style={{ margin: "0 0 6px", fontSize: 24, fontWeight: 900, color: "#ffffff" }}>
            Admin Portal
          </h1>
          <p style={{ margin: 0, fontSize: 13, color: "#94a3b8" }}>
            Sign in to manage projects &amp; technical skills
          </p>
        </div>

        {error && (
          <div
            style={{
              background: "rgba(239, 68, 68, 0.15)",
              border: "1px solid rgba(239, 68, 68, 0.35)",
              borderRadius: 12,
              padding: "12px 16px",
              marginBottom: 20,
              fontSize: 13,
              color: "#fca5a5",
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <label style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", color: "#94a3b8" }}>
              Username
            </label>
            <input
              type="text"
              value={credentials.username}
              onChange={(e) => setCredentials((prev) => ({ ...prev, username: e.target.value }))}
              placeholder="Enter admin username"
              required
              style={inputStyle}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <label style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", color: "#94a3b8" }}>
              Password
            </label>
            <div style={{ position: "relative", width: "100%" }}>
              <input
                type={showPassword ? "text" : "password"}
                value={credentials.password}
                onChange={(e) => setCredentials((prev) => ({ ...prev, password: e.target.value }))}
                placeholder="Enter password"
                required
                style={{ ...inputStyle, paddingRight: 46 }}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: "absolute",
                  right: 12,
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "none",
                  border: "none",
                  color: "#64748b",
                  cursor: "pointer",
                }}
              >
                {showPassword ? "👁️" : "🙈"}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              marginTop: 10,
              width: "100%",
              padding: "15px",
              borderRadius: 12,
              border: "none",
              background: loading ? "rgba(59, 130, 246, 0.5)" : GRAD,
              color: "#ffffff",
              fontSize: 15,
              fontWeight: 700,
              cursor: loading ? "not-allowed" : "pointer",
              boxShadow: "0 8px 24px rgba(59, 130, 246, 0.4)",
            }}
          >
            {loading ? "Authenticating..." : "Sign In to Dashboard"}
          </button>
        </form>

        <div style={{ marginTop: 24, textAlign: "center" }}>
          <a href="/" style={{ fontSize: 13, color: "#64748b", textDecoration: "none" }}>
            ← Back to Portfolio
          </a>
        </div>
      </div>
    </div>
  );
}

// ─── Add Project Form (Multi-Image with 1, 2, 3 Ordering) ────────────────────

function AddProjectForm({ onProjectAdded, existingCategories = [] }) {
  const [form, setForm] = useState({
    title: "",
    category: "",
    description: "",
    detailedDescription: "",
    tags: "",
    liveUrl: "",
    githubUrl: "",
  });
  const [customCategory, setCustomCategory] = useState("");

  // Array of { file: File, preview: string, id: number }
  const [imagesList, setImagesList] = useState([]);
  const [submitting, setSubmitting] = useState(false);

  const handleFilesSelect = (e) => {
    const files = Array.from(e.target.files);
    if (!files.length) return;

    const newItems = files.map((file) => ({
      file,
      preview: URL.createObjectURL(file),
      id: Math.random() + Date.now(),
    }));

    setImagesList((prev) => [...prev, ...newItems]);
    e.target.value = "";
  };

  const moveImage = (index, direction) => {
    const newIdx = index + direction;
    if (newIdx < 0 || newIdx >= imagesList.length) return;
    const updated = [...imagesList];
    const temp = updated[index];
    updated[index] = updated[newIdx];
    updated[newIdx] = temp;
    setImagesList(updated);
  };

  const removeImage = (index) => {
    setImagesList((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (imagesList.length === 0) {
      toast.error("Please add at least 1 project image");
      return;
    }

    const finalCategory = (form.category === "__OTHER__" ? customCategory : form.category).trim();
    if (!finalCategory) {
      toast.error("Please specify a project category");
      return;
    }

    setSubmitting(true);
    const toastId = toast.loading(`Uploading project with ${imagesList.length} photos...`);

    try {
      const formData = new FormData();
      formData.append("title", form.title);
      formData.append("category", finalCategory);
      formData.append("description", form.description);
      formData.append("detailedDescription", form.detailedDescription);
      formData.append("tags", form.tags);
      formData.append("liveUrl", form.liveUrl);
      formData.append("githubUrl", form.githubUrl);

      // Append files in their ordered sequence (1, 2, 3...)
      imagesList.forEach((item) => {
        formData.append("images", item.file);
      });

      const res = await fetch("/api/projects", {
        method: "POST",
        body: formData,
      });

      const json = await res.json();

      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to add project");
      }

      toast.success("Project published with all photos! 🚀", { id: toastId });
      setForm({
        title: "",
        category: "",
        description: "",
        detailedDescription: "",
        tags: "",
        liveUrl: "",
        githubUrl: "",
      });
      setCustomCategory("");
      setImagesList([]);
      onProjectAdded(json.data);
    } catch (err) {
      toast.error(err.message, { id: toastId });
    } finally {
      setSubmitting(false);
    }
  };

  // Combine default categories + any custom categories from existing projects
  const allAvailableCategories = Array.from(
    new Set([...PROJECT_CATEGORIES, ...existingCategories.filter(Boolean)])
  );

  return (
    <div
      style={{
        background: CARD_BG,
        border: "1px solid " + BORDER_COLOR,
        borderRadius: 20,
        padding: "32px 28px",
        boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
        <span
          style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            background: GRAD,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 18,
          }}
        >
          🚀
        </span>
        <h2 style={{ fontSize: 20, fontWeight: 800, color: "#ffffff", margin: 0 }}>
          Publish New Project
        </h2>
      </div>

      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
        {/* Title */}
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <label style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", color: "#94a3b8" }}>
            Project Title *
          </label>
          <input
            type="text"
            value={form.title}
            onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            placeholder="e.g. 4-Layer Drone Flight Controller (STM32 + Dual IMU)"
            required
            style={inputStyle}
          />
        </div>

        {/* Category Dropdown with Other option */}
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <label style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", color: "#94a3b8" }}>
            Engineering Category *
          </label>
          <select
            value={form.category}
            onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
            required
            style={{ ...inputStyle, cursor: "pointer" }}
          >
            <option value="" disabled style={{ background: "#111827" }}>
              Select engineering discipline...
            </option>
            {allAvailableCategories.map((cat) => (
              <option key={cat} value={cat} style={{ background: "#111827" }}>
                {cat}
              </option>
            ))}
            <option value="__OTHER__" style={{ background: "#1e293b", color: "#38bdf8", fontWeight: "bold" }}>
              ✨ + Add New Custom Category...
            </option>
          </select>

          {/* New Custom Category Input Field */}
          {form.category === "__OTHER__" && (
            <motion.div
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              style={{ marginTop: 4 }}
            >
              <input
                type="text"
                value={customCategory}
                onChange={(e) => setCustomCategory(e.target.value)}
                placeholder="Type new category name (e.g. Robotics & Automation, Drone Tech)..."
                required
                style={{ ...inputStyle, borderColor: "#38bdf8", background: "rgba(15, 23, 42, 0.95)" }}
              />
            </motion.div>
          )}
        </div>

        {/* Short Summary */}
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <label style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", color: "#94a3b8" }}>
            Short Summary (Card View) *
          </label>
          <textarea
            value={form.description}
            onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            placeholder="Concise 2-3 sentence overview shown on the homepage card..."
            required
            rows={3}
            style={{ ...inputStyle, resize: "vertical" }}
          />
        </div>

        {/* In-depth Detailed Specs (Loku Wistharayak) */}
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <label style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", color: "#60a5fa" }}>
              Detailed Description &amp; Technical Breakdown (Loku Wistharayak)
            </label>
            <span style={{ fontSize: 11, color: "#94a3b8" }}>Opened when clicked</span>
          </div>
          <textarea
            value={form.detailedDescription}
            onChange={(e) => setForm((p) => ({ ...p, detailedDescription: e.target.value }))}
            placeholder="Detailed engineering specifications, schematic explanations, microcontroller firmware architecture, PCB stackup, challenges solved, results..."
            rows={6}
            style={{ ...inputStyle, resize: "vertical", borderColor: "rgba(59, 130, 246, 0.4)" }}
          />
        </div>

        {/* Tags */}
        <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
          <label style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", color: "#94a3b8" }}>
            Tech Stack Tags (Comma separated)
          </label>
          <input
            type="text"
            value={form.tags}
            onChange={(e) => setForm((p) => ({ ...p, tags: e.target.value }))}
            placeholder="e.g. Altium Designer, STM32, FreeRTOS, MQTT, SolidWorks"
            style={inputStyle}
          />
        </div>

        {/* Multi-Image Upload & Ordering Section */}
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <label style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", color: "#94a3b8" }}>
              Project Photos (Upload 1 to 5+ photos) *
            </label>
            <span style={{ fontSize: 12, color: "#60a5fa", fontWeight: 700 }}>
              {imagesList.length} photo{imagesList.length !== 1 ? "s" : ""} selected
            </span>
          </div>

          {/* Upload Drop Button */}
          <label
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 8,
              padding: "20px 16px",
              borderRadius: 14,
              border: "2px dashed rgba(59, 130, 246, 0.4)",
              background: "rgba(11, 17, 32, 0.6)",
              cursor: "pointer",
              transition: "all 0.2s ease",
            }}
          >
            <input
              type="file"
              accept="image/*"
              multiple
              onChange={handleFilesSelect}
              style={{ display: "none" }}
            />
            <span style={{ fontSize: 26 }}>📸</span>
            <div style={{ textAlign: "center" }}>
              <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: "#60a5fa" }}>
                + Add Photos (Select multiple photos 1, 2, 3...)
              </p>
              <p style={{ margin: "3px 0 0", fontSize: 11, color: "#64748b" }}>
                JPG, PNG, WebP up to 15 MB each
              </p>
            </div>
          </label>

          {/* Ordered Image List Preview */}
          {imagesList.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: 10, marginTop: 8 }}>
              {imagesList.map((item, index) => (
                <div
                  key={item.id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    background: "rgba(11, 17, 32, 0.9)",
                    border: "1px solid rgba(59, 130, 246, 0.3)",
                    borderRadius: 12,
                    padding: "8px 12px",
                  }}
                >
                  {/* Order Badge (1, 2, 3...) */}
                  <span
                    style={{
                      width: 26,
                      height: 26,
                      borderRadius: 8,
                      background: index === 0 ? GRAD : "rgba(255, 255, 255, 0.1)",
                      color: "#ffffff",
                      fontSize: 12,
                      fontWeight: 800,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      flexShrink: 0,
                    }}
                  >
                    {index + 1}
                  </span>

                  {/* Thumbnail */}
                  <img
                    src={item.preview}
                    alt={`Preview ${index + 1}`}
                    style={{
                      width: 50,
                      height: 40,
                      borderRadius: 8,
                      objectFit: "cover",
                      border: "1px solid rgba(255, 255, 255, 0.2)",
                    }}
                  />

                  {/* Label */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ margin: 0, fontSize: 13, fontWeight: 600, color: "#ffffff", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {item.file.name}
                    </p>
                    <span style={{ fontSize: 10, color: index === 0 ? "#60a5fa" : "#64748b", fontWeight: 700 }}>
                      {index === 0 ? "★ Primary Cover Photo" : `Gallery Photo ${index + 1}`}
                    </span>
                  </div>

                  {/* Move Up / Down Buttons */}
                  <div style={{ display: "flex", gap: 6 }}>
                    <button
                      type="button"
                      onClick={() => moveImage(index, -1)}
                      disabled={index === 0}
                      title="Move Up"
                      style={{
                        background: "rgba(255, 255, 255, 0.08)",
                        border: "none",
                        color: index === 0 ? "#475569" : "#cbd5e1",
                        borderRadius: 6,
                        width: 28,
                        height: 28,
                        cursor: index === 0 ? "not-allowed" : "pointer",
                        fontSize: 12,
                      }}
                    >
                      ▲
                    </button>
                    <button
                      type="button"
                      onClick={() => moveImage(index, 1)}
                      disabled={index === imagesList.length - 1}
                      title="Move Down"
                      style={{
                        background: "rgba(255, 255, 255, 0.08)",
                        border: "none",
                        color: index === imagesList.length - 1 ? "#475569" : "#cbd5e1",
                        borderRadius: 6,
                        width: 28,
                        height: 28,
                        cursor: index === imagesList.length - 1 ? "not-allowed" : "pointer",
                        fontSize: 12,
                      }}
                    >
                      ▼
                    </button>
                    <button
                      type="button"
                      onClick={() => removeImage(index)}
                      title="Remove"
                      style={{
                        background: "rgba(239, 68, 68, 0.15)",
                        border: "1px solid rgba(239, 68, 68, 0.3)",
                        color: "#f87171",
                        borderRadius: 6,
                        width: 28,
                        height: 28,
                        cursor: "pointer",
                        fontSize: 12,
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

        {/* Submit Button */}
        <motion.button
          type="submit"
          disabled={submitting}
          whileHover={{ scale: submitting ? 1 : 1.02 }}
          whileTap={{ scale: submitting ? 1 : 0.98 }}
          style={{
            marginTop: 8,
            padding: "16px",
            borderRadius: 12,
            border: "none",
            background: submitting ? "rgba(59, 130, 246, 0.5)" : GRAD,
            color: "#ffffff",
            fontSize: 15,
            fontWeight: 700,
            cursor: submitting ? "not-allowed" : "pointer",
            boxShadow: "0 8px 24px rgba(59, 130, 246, 0.35)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: 8,
          }}
        >
          {submitting ? "Uploading Photos & Publishing..." : "Publish Project"}
        </motion.button>
      </form>
    </div>
  );
}

// ─── Skills Manager (Add Skill & Dynamic List) ────────────────────────────────

function SkillsManager({ onSkillUpdated }) {
  const [skills, setSkills] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newSkill, setNewSkill] = useState({
    name: "",
    category: SKILL_CATEGORIES[0],
    order: 0,
    level: "Advanced",
  });
  const [customSkillCategory, setCustomSkillCategory] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchSkills();
  }, []);

  const fetchSkills = async () => {
    try {
      const res = await fetch("/api/skills");
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) {
        setSkills(json.data);
      }
    } catch {
      toast.error("Failed to fetch skills");
    } finally {
      setLoading(false);
    }
  };

  const handleAddSkill = async (e) => {
    e.preventDefault();
    const finalCategory = (newSkill.category === "__OTHER__" ? customSkillCategory : newSkill.category).trim();
    if (!finalCategory) {
      toast.error("Please enter a category name");
      return;
    }
    if (!newSkill.name.trim()) {
      toast.error("Please enter a skill name");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch("/api/skills", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newSkill,
          name: newSkill.name.trim(),
          category: finalCategory,
        }),
      });
      const json = await res.json();

      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to add skill");
      }

      toast.success(`Skill "${newSkill.name}" added under "${finalCategory}"! ⚡`);
      setNewSkill({ name: "", category: finalCategory, order: 0, level: "Advanced" });
      setCustomSkillCategory("");
      fetchSkills();
      if (onSkillUpdated) onSkillUpdated();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSkill = async (id, name) => {
    if (!confirm(`Delete skill "${name}"?`)) return;

    try {
      const res = await fetch(`/api/skills?id=${id}`, { method: "DELETE" });
      const json = await res.json();
      if (json.success) {
        toast.success(`Skill "${name}" deleted`);
        setSkills((prev) => prev.filter((s) => s._id !== id));
        if (onSkillUpdated) onSkillUpdated();
      }
    } catch {
      toast.error("Failed to delete skill");
    }
  };

  // Combine default skill categories + any custom categories already in database
  const allAvailableSkillCategories = Array.from(
    new Set([...SKILL_CATEGORIES, ...skills.map((s) => s.category).filter(Boolean)])
  );

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
        gap: 32,
        alignItems: "start",
      }}
    >
      {/* Add Skill Form */}
      <div
        style={{
          background: CARD_BG,
          border: "1px solid " + BORDER_COLOR,
          borderRadius: 20,
          padding: "32px 28px",
          boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
          <span
            style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: GRAD,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 18,
            }}
          >
            ⚡
          </span>
          <h2 style={{ fontSize: 20, fontWeight: 800, color: "#ffffff", margin: 0 }}>
            Add Technical Skill
          </h2>
        </div>

        <form onSubmit={handleAddSkill} style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <label style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", color: "#94a3b8" }}>
              Discipline / Category *
            </label>
            <select
              value={newSkill.category}
              onChange={(e) => setNewSkill((p) => ({ ...p, category: e.target.value }))}
              style={{ ...inputStyle, cursor: "pointer" }}
            >
              {allAvailableSkillCategories.map((cat) => (
                <option key={cat} value={cat} style={{ background: "#111827" }}>
                  {cat}
                </option>
              ))}
              <option value="__OTHER__" style={{ background: "#1e293b", color: "#38bdf8", fontWeight: "bold" }}>
                ✨ + Add New Custom Category...
              </option>
            </select>

            {/* Custom Category Input Field */}
            {newSkill.category === "__OTHER__" && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ marginTop: 4 }}
              >
                <input
                  type="text"
                  value={customSkillCategory}
                  onChange={(e) => setCustomSkillCategory(e.target.value)}
                  placeholder="Type new category name (e.g. Drone Avionics, AI Vision, Robotics)..."
                  required
                  style={{ ...inputStyle, borderColor: "#38bdf8", background: "rgba(15, 23, 42, 0.95)" }}
                />
              </motion.div>
            )}
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <label style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", color: "#94a3b8" }}>
              Skill / Tool Name *
            </label>
            <input
              type="text"
              value={newSkill.name}
              onChange={(e) => setNewSkill((p) => ({ ...p, name: e.target.value }))}
              placeholder="e.g. Altium Designer, SolidWorks, FreeRTOS..."
              required
              style={inputStyle}
            />
          </div>

          <div style={{ display: "flex", gap: 14 }}>
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 6 }}>
              <label style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", color: "#94a3b8" }}>
                Proficiency Level
              </label>
              <select
                value={newSkill.level}
                onChange={(e) => setNewSkill((p) => ({ ...p, level: e.target.value }))}
                style={{ ...inputStyle, cursor: "pointer" }}
              >
                <option value="Advanced" style={{ background: "#111827" }}>Advanced</option>
                <option value="Expert" style={{ background: "#111827" }}>Expert</option>
                <option value="Mastery" style={{ background: "#111827" }}>Mastery</option>
              </select>
            </div>

            <div style={{ width: 100, display: "flex", flexDirection: "column", gap: 6 }}>
              <label style={{ fontSize: 12, fontWeight: 700, textTransform: "uppercase", color: "#94a3b8" }}>
                Sort Order
              </label>
              <input
                type="number"
                value={newSkill.order}
                onChange={(e) => setNewSkill((p) => ({ ...p, order: e.target.value }))}
                style={inputStyle}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            style={{
              marginTop: 10,
              padding: "15px",
              borderRadius: 12,
              border: "none",
              background: GRAD,
              color: "#ffffff",
              fontSize: 15,
              fontWeight: 700,
              cursor: saving ? "not-allowed" : "pointer",
              boxShadow: "0 8px 24px rgba(59, 130, 246, 0.35)",
            }}
          >
            {saving ? "Adding Skill..." : "+ Add to Portfolio Skills"}
          </button>
        </form>
      </div>

      {/* Dynamic Skills List */}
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
            Custom Skills Added ({skills.length})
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
            Live on Portfolio
          </span>
        </div>

        <div style={{ maxHeight: 520, overflowY: "auto", padding: 16 }}>
          {loading ? (
            <p style={{ color: "#64748b", textAlign: "center", padding: 24 }}>Loading skills...</p>
          ) : skills.length === 0 ? (
            <div style={{ textAlign: "center", padding: 36, color: "#64748b" }}>
              <div style={{ fontSize: 32, marginBottom: 8 }}>⚡</div>
              <p style={{ margin: 0, color: "#94a3b8", fontWeight: 600 }}>No custom skills added yet</p>
              <p style={{ margin: "4px 0 0", fontSize: 12 }}>
                Default discipline skills are currently active on the site.
              </p>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {skills.map((skill) => (
                <div
                  key={skill._id}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "12px 16px",
                    background: "rgba(11, 17, 32, 0.75)",
                    border: "1px solid rgba(30, 58, 95, 0.5)",
                    borderRadius: 12,
                  }}
                >
                  <div>
                    <h4 style={{ margin: "0 0 2px", fontSize: 14, fontWeight: 700, color: "#ffffff" }}>
                      {skill.name}
                    </h4>
                    <span style={{ fontSize: 11, color: "#60a5fa" }}>
                      {skill.category}
                    </span>
                  </div>

                  <button
                    onClick={() => handleDeleteSkill(skill._id, skill.name)}
                    style={{
                      background: "rgba(239, 68, 68, 0.15)",
                      border: "1px solid rgba(239, 68, 68, 0.3)",
                      color: "#f87171",
                      borderRadius: 8,
                      padding: "6px 12px",
                      fontSize: 12,
                      cursor: "pointer",
                      fontWeight: 600,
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

// ─── Published Projects List ──────────────────────────────────────────────────

function ProjectsList({ projects }) {
  if (projects.length === 0) {
    return (
      <div
        style={{
          background: CARD_BG,
          border: "1px solid " + BORDER_COLOR,
          borderRadius: 20,
          padding: "48px 24px",
          textAlign: "center",
        }}
      >
        <div style={{ fontSize: 40, marginBottom: 12 }}>📂</div>
        <p style={{ margin: 0, fontSize: 16, fontWeight: 600, color: "#cbd5e1" }}>
          No custom projects added yet
        </p>
        <p style={{ margin: "6px 0 0", fontSize: 13, color: "#64748b" }}>
          Use the form on the left to add your first project.
        </p>
      </div>
    );
  }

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

      <div style={{ maxHeight: 600, overflowY: "auto" }}>
        {projects.map((project) => (
          <div
            key={project._id}
            style={{
              padding: "16px 24px",
              display: "flex",
              alignItems: "center",
              gap: 16,
              borderBottom: "1px solid rgba(30, 58, 95, 0.4)",
              transition: "background 0.2s ease",
            }}
          >
            {project.imageUrl && (
              <div
                style={{
                  width: 72,
                  height: 52,
                  borderRadius: 10,
                  overflow: "hidden",
                  flexShrink: 0,
                  background: "#0b1120",
                }}
              >
                <img
                  src={project.imageUrl}
                  alt={project.title}
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </div>
            )}
            <div style={{ minWidth: 0, flex: 1 }}>
              <p
                style={{
                  margin: "0 0 4px",
                  fontSize: 14,
                  fontWeight: 600,
                  color: "#ffffff",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {project.title}
              </p>
              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <span
                  style={{
                    background: "rgba(59, 130, 246, 0.12)",
                    color: "#60a5fa",
                    fontSize: 11,
                    fontWeight: 600,
                    padding: "2px 8px",
                    borderRadius: 6,
                  }}
                >
                  {project.category}
                </span>
                {project.images && project.images.length > 1 && (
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
                    🖼️ {project.images.length} photos
                  </span>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Dashboard ────────────────────────────────────────────────────────────────

function Dashboard({ session }) {
  const [activeTab, setActiveTab] = useState("projects"); // "projects" | "skills"
  const [projects, setProjects] = useState([]);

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
      }
    }
    fetchProjects();
  }, []);

  const handleProjectAdded = (newProject) => {
    setProjects((prev) => [newProject, ...prev]);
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
          padding: "16px 24px",
        }}
      >
        <div
          style={{
            maxWidth: 1152,
            margin: "0 auto",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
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
              Admin Dashboard
            </span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <a
              href="/"
              style={{
                fontSize: 13,
                fontWeight: 600,
                color: "#94a3b8",
                textDecoration: "none",
                padding: "8px 16px",
                borderRadius: 10,
                border: "1px solid rgba(30, 58, 95, 0.7)",
              }}
            >
              View Site ↗
            </a>
            <button
              onClick={() => signOut({ callbackUrl: "/" })}
              style={{
                fontSize: 13,
                fontWeight: 600,
                color: "#f87171",
                background: "rgba(239, 68, 68, 0.12)",
                border: "1px solid rgba(239, 68, 68, 0.3)",
                padding: "8px 16px",
                borderRadius: 10,
                cursor: "pointer",
              }}
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main style={{ maxWidth: 1152, margin: "0 auto", padding: "40px 24px 60px" }}>
        {/* Navigation Tabs */}
        <div
          style={{
            display: "flex",
            gap: 12,
            marginBottom: 32,
            background: "rgba(17, 24, 39, 0.8)",
            padding: 6,
            borderRadius: 16,
            border: "1px solid rgba(30, 58, 95, 0.6)",
            width: "fit-content",
          }}
        >
          <button
            onClick={() => setActiveTab("projects")}
            style={{
              padding: "10px 24px",
              borderRadius: 12,
              border: "none",
              fontSize: 14,
              fontWeight: 700,
              cursor: "pointer",
              background: activeTab === "projects" ? GRAD : "transparent",
              color: activeTab === "projects" ? "#ffffff" : "#94a3b8",
              boxShadow: activeTab === "projects" ? "0 4px 16px rgba(59, 130, 246, 0.3)" : "none",
              transition: "all 0.2s ease",
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <span>🚀</span>
            <span>Projects Management</span>
          </button>

          <button
            onClick={() => setActiveTab("skills")}
            style={{
              padding: "10px 24px",
              borderRadius: 12,
              border: "none",
              fontSize: 14,
              fontWeight: 700,
              cursor: "pointer",
              background: activeTab === "skills" ? GRAD : "transparent",
              color: activeTab === "skills" ? "#ffffff" : "#94a3b8",
              boxShadow: activeTab === "skills" ? "0 4px 16px rgba(59, 130, 246, 0.3)" : "none",
              transition: "all 0.2s ease",
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <span>⚡</span>
            <span>Skills Management</span>
          </button>
        </div>

        {/* Tab 1: Projects */}
        {activeTab === "projects" && (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(360px, 1fr))",
              gap: 32,
              alignItems: "start",
            }}
          >
            <AddProjectForm
              onProjectAdded={handleProjectAdded}
              existingCategories={Array.from(new Set(projects.map((p) => p.category).filter(Boolean)))}
            />
            <ProjectsList projects={projects} />
          </div>
        )}

        {/* Tab 2: Skills */}
        {activeTab === "skills" && <SkillsManager />}
      </main>
    </div>
  );
}

// ─── Main Admin Route Component ───────────────────────────────────────────────

export default function AdminPage() {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#0b1120",
        }}
      >
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          style={{
            width: 44,
            height: 44,
            borderRadius: "50%",
            border: "3px solid transparent",
            borderTopColor: "#3b82f6",
            borderRightColor: "#6366f1",
          }}
        />
      </div>
    );
  }

  if (!session) {
    return <LoginForm />;
  }

  return <Dashboard session={session} />;
}
