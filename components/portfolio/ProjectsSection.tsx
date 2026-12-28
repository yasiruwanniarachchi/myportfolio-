"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { PROJECT_CATEGORIES, type ProjectItem } from "@/src/types/cms";
import { trackEvent } from "@/lib/trackClient";

const GRAD = "linear-gradient(135deg, #3b82f6, #6366f1)";
const GRAD_TEXT: React.CSSProperties = {
  background: GRAD,
  WebkitBackgroundClip: "text",
  WebkitTextFillColor: "transparent",
  backgroundClip: "text",
};
const CARD_STYLE: React.CSSProperties = {
  background: "#111827",
  border: "1px solid rgba(30,58,95,0.6)",
};

const FILTER_TABS = ["All", ...PROJECT_CATEGORIES] as const;

function getStatusBadgeStyle(status?: string) {
  if (status === "Ongoing") {
    return {
      label: "Ongoing",
      color: "#fbbf24",
      dot: "#f59e0b",
      bg: "rgba(11, 17, 32, 0.88)",
      border: "rgba(245, 158, 11, 0.45)",
    };
  }
  if (status === "Idea") {
    return {
      label: "Idea",
      color: "#c084fc",
      dot: "#a855f7",
      bg: "rgba(11, 17, 32, 0.88)",
      border: "rgba(168, 85, 247, 0.45)",
    };
  }
  return {
    label: "Completed",
    color: "#34d399",
    dot: "#10b981",
    bg: "rgba(11, 17, 32, 0.88)",
    border: "rgba(16, 185, 129, 0.45)",
  };
}

// ─── Formatted Workflow / Full Description Renderer ──────────────────────────

function FormattedWorkflow({ text }: { text: string }) {
  const blocks = text.split(/\n{2,}/).filter((b) => b.trim().length > 0);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
      {blocks.map((block, bIdx) => {
        const lines = block
          .split(/\r?\n/)
          .map((l) => l.trimEnd())
          .filter((l) => l.trim().length > 0);

        const isBulletBlock =
          lines.length > 0 &&
          lines.every((l) => /^([-•*]|\d+[.)])\s+/.test(l.trim()));

        if (isBulletBlock) {
          return (
            <ul
              key={bIdx}
              style={{
                margin: 0,
                paddingLeft: 20,
                display: "flex",
                flexDirection: "column",
                gap: 7,
                fontSize: 15,
                lineHeight: 1.75,
                color: "#cbd5e1",
              }}
            >
              {lines.map((line, lIdx) => (
                <li key={lIdx}>
                  {line.trim().replace(/^([-•*]|\d+[.)])\s+/, "")}
                </li>
              ))}
            </ul>
          );
        }

        return (
          <p
            key={bIdx}
            style={{
              margin: 0,
              fontSize: 15,
              lineHeight: 1.8,
              color: "#cbd5e1",
              whiteSpace: "pre-line",
            }}
          >
            {block.trim()}
          </p>
        );
      })}
    </div>
  );
}

// ─── Project Detail Modal ────────────────────────────────────────────────────

function ProjectDetailModal({
  project,
  onClose,
}: {
  project: ProjectItem;
  onClose: () => void;
}) {
  // Use `gallery` images; fallback gracefully to `thumbnail` if gallery is empty
  const slides =
    Array.isArray(project.gallery) && project.gallery.length > 0
      ? project.gallery
      : project.thumbnail
      ? [project.thumbnail]
      : project.images || [];

  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (slides.length > 1) {
        if (e.key === "ArrowLeft") {
          setActiveIdx((prev) => (prev > 0 ? prev - 1 : slides.length - 1));
        } else if (e.key === "ArrowRight") {
          setActiveIdx((prev) => (prev < slides.length - 1 ? prev + 1 : 0));
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [slides.length, onClose]);

  const hasCaseStudy = Boolean(
    project.problem || project.solution || project.result
  );

  const githubHref = project.links?.github || project.githubUrl || "";
  const liveDemoHref = project.links?.liveDemo || project.liveDemoUrl || "";
  const videoHref = project.links?.video || project.videoUrl || "";
  const hasAnyLink = Boolean(githubHref || liveDemoHref || videoHref);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 9999,
          background: "rgba(3, 7, 18, 0.88)",
          backdropFilter: "blur(14px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "20px 16px",
          overflowY: "auto",
        }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ duration: 0.25, ease: "easeOut" }}
          onClick={(e) => e.stopPropagation()}
          style={{
            width: "100%",
            maxWidth: 920,
            maxHeight: "92vh",
            background: "#0f172a",
            border: "1px solid rgba(59, 130, 246, 0.42)",
            borderRadius: 24,
            boxShadow:
              "0 25px 70px rgba(0, 0, 0, 0.8), 0 0 50px rgba(59, 130, 246, 0.16)",
            overflowY: "auto",
            display: "flex",
            flexDirection: "column",
            position: "relative",
          }}
        >
          {/* Close Button */}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            style={{
              position: "absolute",
              top: 16,
              right: 16,
              zIndex: 30,
              width: 38,
              height: 38,
              borderRadius: "50%",
              background: "rgba(15, 23, 42, 0.88)",
              border: "1px solid rgba(255, 255, 255, 0.22)",
              color: "#ffffff",
              fontSize: 16,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            ✕
          </button>

          {/* 1. Image Gallery Carousel */}
          {slides.length > 0 && (
            <div
              style={{
                position: "relative",
                width: "100%",
                background: "#080c16",
                borderBottom: "1px solid rgba(30, 58, 95, 0.6)",
              }}
            >
              <div
                style={{
                  position: "relative",
                  width: "100%",
                  height: "clamp(240px, 46vh, 460px)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  overflow: "hidden",
                }}
              >
                <img
                  src={slides[activeIdx] || slides[0]}
                  alt={`${project.title} - Slide ${activeIdx + 1}`}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "contain",
                    background: "#080c16",
                  }}
                />

                {slides.length > 1 && (
                  <>
                    <button
                      type="button"
                      aria-label="Previous slide"
                      onClick={() =>
                        setActiveIdx((p) => (p > 0 ? p - 1 : slides.length - 1))
                      }
                      style={{
                        position: "absolute",
                        left: 14,
                        top: "50%",
                        transform: "translateY(-50%)",
                        width: 42,
                        height: 42,
                        borderRadius: "50%",
                        background: "rgba(15, 23, 42, 0.88)",
                        border: "1px solid rgba(59, 130, 246, 0.45)",
                        color: "#ffffff",
                        fontSize: 18,
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      ←
                    </button>
                    <button
                      type="button"
                      aria-label="Next slide"
                      onClick={() =>
                        setActiveIdx((p) => (p < slides.length - 1 ? p + 1 : 0))
                      }
                      style={{
                        position: "absolute",
                        right: 14,
                        top: "50%",
                        transform: "translateY(-50%)",
                        width: 42,
                        height: 42,
                        borderRadius: "50%",
                        background: "rgba(15, 23, 42, 0.88)",
                        border: "1px solid rgba(59, 130, 246, 0.45)",
                        color: "#ffffff",
                        fontSize: 18,
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      →
                    </button>
                  </>
                )}

                {/* Subtle Counter */}
                <div
                  style={{
                    position: "absolute",
                    bottom: 12,
                    right: 14,
                    background: "rgba(11, 17, 32, 0.88)",
                    border: "1px solid rgba(59, 130, 246, 0.35)",
                    borderRadius: 999,
                    padding: "4px 12px",
                    fontSize: 12,
                    fontWeight: 700,
                    color: "#93c5fd",
                  }}
                >
                  {activeIdx + 1} / {slides.length}
                </div>
              </div>

              {/* Dot Indicators */}
              {slides.length > 1 && (
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 8,
                    padding: "12px 16px",
                    background: "rgba(11, 17, 32, 0.96)",
                    borderTop: "1px solid rgba(30, 58, 95, 0.45)",
                  }}
                >
                  {slides.map((_, idx) => {
                    const isActive = idx === activeIdx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        aria-label={`Go to slide ${idx + 1}`}
                        onClick={() => setActiveIdx(idx)}
                        style={{
                          width: isActive ? 24 : 8,
                          height: 8,
                          borderRadius: 999,
                          border: "none",
                          padding: 0,
                          cursor: "pointer",
                          background: isActive
                            ? "#3b82f6"
                            : "rgba(148, 163, 184, 0.35)",
                          transition: "all 0.22s ease",
                        }}
                      />
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Content Container */}
          <div style={{ padding: "clamp(22px, 3.5vw, 34px)" }}>
            {/* 2. Project Header */}
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                gap: 10,
                marginBottom: 14,
              }}
            >
              <span
                style={{
                  background: "rgba(59, 130, 246, 0.18)",
                  border: "1px solid rgba(59, 130, 246, 0.45)",
                  color: "#60a5fa",
                  borderRadius: 999,
                  padding: "5px 14px",
                  fontSize: 12,
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
                }}
              >
                {project.category}
              </span>

              {(() => {
                const st = getStatusBadgeStyle(project.status);
                return (
                  <span
                    style={{
                      background: st.bg,
                      border: `1px solid ${st.border}`,
                      color: st.color,
                      borderRadius: 999,
                      padding: "5px 13px",
                      fontSize: 12,
                      fontWeight: 700,
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                    }}
                  >
                    <span
                      style={{
                        width: 7,
                        height: 7,
                        borderRadius: "50%",
                        background: st.dot,
                      }}
                    />
                    <span>{st.label}</span>
                  </span>
                );
              })()}

              {project.role && (
                <span
                  style={{
                    background: "rgba(99, 102, 241, 0.14)",
                    border: "1px solid rgba(99, 102, 241, 0.35)",
                    color: "#c7d2fe",
                    borderRadius: 999,
                    padding: "5px 13px",
                    fontSize: 12,
                    fontWeight: 600,
                  }}
                >
                  Role: {project.role}
                </span>
              )}

              {project.date && (
                <span
                  style={{
                    background: "rgba(15, 23, 42, 0.9)",
                    border: "1px solid rgba(30, 58, 95, 0.7)",
                    color: "#94a3b8",
                    borderRadius: 999,
                    padding: "5px 13px",
                    fontSize: 12,
                    fontWeight: 600,
                  }}
                >
                  📅 {project.date}
                </span>
              )}
            </div>

            <h2
              style={{
                fontSize: "clamp(22px, 3.8vw, 32px)",
                fontWeight: 900,
                color: "#ffffff",
                margin: "0 0 16px",
                lineHeight: 1.25,
              }}
            >
              {project.title}
            </h2>

            {project.techStack && project.techStack.length > 0 && (
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 8,
                  marginBottom: 24,
                }}
              >
                {project.techStack.map((tech) => (
                  <span
                    key={tech}
                    style={{
                      background: "rgba(255, 255, 255, 0.06)",
                      border: "1px solid rgba(59, 130, 246, 0.25)",
                      borderRadius: 8,
                      padding: "4px 11px",
                      fontSize: 12,
                      fontWeight: 600,
                      color: "#cbd5e1",
                    }}
                  >
                    {tech}
                  </span>
                ))}
              </div>
            )}

            {/* 3. Full Description & Workflow */}
            {project.fullDescription ? (
              <div
                style={{
                  background: "rgba(11, 17, 32, 0.65)",
                  border: "1px solid rgba(30, 58, 95, 0.65)",
                  borderRadius: 18,
                  padding: "20px 22px",
                  marginBottom: hasCaseStudy ? 22 : 26,
                }}
              >
                <p
                  style={{
                    margin: "0 0 12px",
                    fontSize: 11.5,
                    fontWeight: 800,
                    textTransform: "uppercase",
                    letterSpacing: "0.1em",
                    color: "#60a5fa",
                  }}
                >
                  Project Overview &amp; Workflow
                </p>
                <FormattedWorkflow text={project.fullDescription} />
              </div>
            ) : (
              <div
                style={{
                  background: "rgba(11, 17, 32, 0.72)",
                  borderLeft: "3px solid #3b82f6",
                  borderRadius: "0 14px 14px 0",
                  padding: "14px 18px",
                  marginBottom: hasCaseStudy ? 22 : 26,
                }}
              >
                <p
                  style={{
                    margin: 0,
                    fontSize: 15,
                    color: "#cbd5e1",
                    lineHeight: 1.7,
                  }}
                >
                  {project.shortDescription}
                </p>
              </div>
            )}

            {/* Optional Problem → Solution → Result Case Study Blocks */}
            {hasCaseStudy && (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
                  gap: 14,
                  marginBottom: 26,
                }}
              >
                {project.problem && (
                  <div
                    style={{
                      background: "rgba(239, 68, 68, 0.06)",
                      border: "1px solid rgba(239, 68, 68, 0.28)",
                      borderRadius: 16,
                      padding: "16px 18px",
                    }}
                  >
                    <p
                      style={{
                        margin: "0 0 8px",
                        fontSize: 11,
                        fontWeight: 800,
                        textTransform: "uppercase",
                        letterSpacing: "0.09em",
                        color: "#f87171",
                      }}
                    >
                      01 · Problem
                    </p>
                    <p
                      style={{
                        margin: 0,
                        fontSize: 14,
                        lineHeight: 1.7,
                        color: "#cbd5e1",
                        whiteSpace: "pre-line",
                      }}
                    >
                      {project.problem}
                    </p>
                  </div>
                )}

                {project.solution && (
                  <div
                    style={{
                      background: "rgba(59, 130, 246, 0.08)",
                      border: "1px solid rgba(59, 130, 246, 0.32)",
                      borderRadius: 16,
                      padding: "16px 18px",
                    }}
                  >
                    <p
                      style={{
                        margin: "0 0 8px",
                        fontSize: 11,
                        fontWeight: 800,
                        textTransform: "uppercase",
                        letterSpacing: "0.09em",
                        color: "#60a5fa",
                      }}
                    >
                      02 · Solution
                    </p>
                    <p
                      style={{
                        margin: 0,
                        fontSize: 14,
                        lineHeight: 1.7,
                        color: "#cbd5e1",
                        whiteSpace: "pre-line",
                      }}
                    >
                      {project.solution}
                    </p>
                  </div>
                )}

                {project.result && (
                  <div
                    style={{
                      background: "rgba(16, 185, 129, 0.07)",
                      border: "1px solid rgba(16, 185, 129, 0.3)",
                      borderRadius: 16,
                      padding: "16px 18px",
                    }}
                  >
                    <p
                      style={{
                        margin: "0 0 8px",
                        fontSize: 11,
                        fontWeight: 800,
                        textTransform: "uppercase",
                        letterSpacing: "0.09em",
                        color: "#34d399",
                      }}
                    >
                      03 · Result
                    </p>
                    <p
                      style={{
                        margin: 0,
                        fontSize: 14,
                        lineHeight: 1.7,
                        color: "#cbd5e1",
                        whiteSpace: "pre-line",
                      }}
                    >
                      {project.result}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* 4. Action Links Bar (Bottom — only render links that exist) */}
            {hasAnyLink && (
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 12,
                  paddingTop: 20,
                  borderTop: "1px solid rgba(30, 58, 95, 0.55)",
                }}
              >
                {githubHref && (
                  <a
                    href={githubHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackEvent("project_click", `${project.title} · GitHub`)
                    }
                    style={{
                      background: "rgba(11, 17, 32, 0.9)",
                      border: "1px solid rgba(255, 255, 255, 0.24)",
                      color: "#f1f5f9",
                      fontWeight: 700,
                      fontSize: 14,
                      padding: "11px 22px",
                      borderRadius: 12,
                      textDecoration: "none",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <span>GitHub Code</span>
                    <span>↗</span>
                  </a>
                )}

                {liveDemoHref && (
                  <a
                    href={liveDemoHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackEvent("project_click", `${project.title} · Live Demo`)
                    }
                    style={{
                      background: GRAD,
                      color: "#ffffff",
                      fontWeight: 700,
                      fontSize: 14,
                      padding: "11px 22px",
                      borderRadius: 12,
                      textDecoration: "none",
                      boxShadow: "0 6px 20px rgba(59, 130, 246, 0.35)",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <span>Live Demo</span>
                    <span>↗</span>
                  </a>
                )}

                {videoHref && (
                  <a
                    href={videoHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackEvent("project_click", `${project.title} · Video`)
                    }
                    style={{
                      background: "rgba(239, 68, 68, 0.14)",
                      border: "1px solid rgba(239, 68, 68, 0.42)",
                      color: "#fca5a5",
                      fontWeight: 700,
                      fontSize: 14,
                      padding: "11px 22px",
                      borderRadius: 12,
                      textDecoration: "none",
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <span>▶ Watch Video</span>
                    <span>↗</span>
                  </a>
                )}
              </div>
            )}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

// ─── Project Card (Clean Thumbnail + Short Description only) ─────────────────

function ProjectCard({
  project,
  onSelect,
}: {
  project: ProjectItem;
  onSelect: (project: ProjectItem) => void;
}) {
  const coverUrl = project.thumbnail || project.images?.[0] || "";
  const visibleStack = (project.techStack || []).slice(0, 4);
  const extraCount = Math.max(0, (project.techStack?.length || 0) - 4);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      whileHover={{ y: -6 }}
      onClick={() => onSelect(project)}
      style={{
        ...CARD_STYLE,
        borderRadius: 20,
        overflow: "hidden",
        boxShadow: "0 8px 30px rgba(0,0,0,0.35)",
        display: "flex",
        flexDirection: "column",
        cursor: "pointer",
        position: "relative",
      }}
    >
      {/* Thumbnail Cover Image */}
      <div
        style={{
          position: "relative",
          height: 215,
          width: "100%",
          overflow: "hidden",
          background: "linear-gradient(135deg, #0f172a, #1e293b)",
        }}
      >
        {coverUrl && (
          <motion.div
            whileHover={{ scale: 1.07 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            style={{ width: "100%", height: "100%", position: "relative" }}
          >
            <Image
              src={coverUrl}
              alt={project.title}
              fill
              style={{ objectFit: "cover" }}
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          </motion.div>
        )}

        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "linear-gradient(to top, #111827 0%, rgba(17,24,39,0.28) 58%, transparent 100%)",
          }}
        />

        {/* Category Badge */}
        <span
          style={{
            position: "absolute",
            top: 14,
            left: 14,
            background: "rgba(59,130,246,0.9)",
            backdropFilter: "blur(8px)",
            borderRadius: 999,
            padding: "5px 13px",
            fontSize: 11,
            fontWeight: 700,
            color: "#ffffff",
            boxShadow: "0 2px 10px rgba(0,0,0,0.35)",
          }}
        >
          {project.category}
        </span>

        {/* Project Status Badge (Completed / Ongoing / Idea) */}
        {(() => {
          const st = getStatusBadgeStyle(project.status);
          return (
            <span
              style={{
                position: "absolute",
                top: 14,
                right: 14,
                background: st.bg,
                backdropFilter: "blur(8px)",
                border: `1px solid ${st.border}`,
                borderRadius: 999,
                padding: "4px 11px",
                fontSize: 11,
                fontWeight: 700,
                color: st.color,
                display: "inline-flex",
                alignItems: "center",
                gap: 5,
                boxShadow: "0 2px 10px rgba(0,0,0,0.35)",
              }}
            >
              <span
                style={{
                  width: 6,
                  height: 6,
                  borderRadius: "50%",
                  background: st.dot,
                }}
              />
              <span>{st.label}</span>
            </span>
          );
        })()}
      </div>

      {/* Card Body */}
      <div
        style={{
          padding: "20px 22px 22px",
          display: "flex",
          flexDirection: "column",
          flex: 1,
        }}
      >
        <h3
          style={{
            fontSize: 18,
            fontWeight: 800,
            color: "#ffffff",
            margin: "0 0 8px",
            lineHeight: 1.35,
          }}
        >
          {project.title}
        </h3>

        <p
          style={{
            fontSize: 14,
            lineHeight: 1.65,
            color: "#94a3b8",
            margin: "0 0 16px",
            display: "-webkit-box",
            WebkitLineClamp: 3,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
            flex: 1,
          }}
        >
          {project.shortDescription}
        </p>

        {/* Up to 4 Tech Stack Pills */}
        {visibleStack.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 16 }}>
            {visibleStack.map((tech) => (
              <span
                key={tech}
                style={{
                  background: "rgba(11, 17, 32, 0.85)",
                  border: "1px solid rgba(59, 130, 246, 0.25)",
                  borderRadius: 7,
                  padding: "3px 9px",
                  fontSize: 11,
                  fontWeight: 600,
                  color: "#cbd5e1",
                }}
              >
                {tech}
              </span>
            ))}
            {extraCount > 0 && (
              <span
                style={{
                  background: "rgba(59, 130, 246, 0.14)",
                  borderRadius: 7,
                  padding: "3px 8px",
                  fontSize: 11,
                  fontWeight: 700,
                  color: "#60a5fa",
                }}
              >
                +{extraCount}
              </span>
            )}
          </div>
        )}

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: 13,
            fontWeight: 700,
            color: "#60a5fa",
            paddingTop: 12,
            borderTop: "1px solid rgba(30, 58, 95, 0.45)",
          }}
        >
          <span>View Project Details</span>
          <span>→</span>
        </div>
      </div>
    </motion.article>
  );
}

// ─── 5. Featured Projects Section (#projects) ────────────────────────────────

export function ProjectsSection({
  projects,
  loading = false,
}: {
  projects: ProjectItem[];
  loading?: boolean;
}) {
  const [activeFilter, setActiveFilter] = useState<string>("All");
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(
    null
  );

  const filtered =
    activeFilter === "All"
      ? projects
      : projects.filter(
          (p) =>
            p.category?.trim().toLowerCase() ===
            activeFilter.trim().toLowerCase()
        );

  return (
    <section id="projects" style={{ padding: "96px 0", background: "#0b1120" }}>
      <div style={{ maxWidth: 1152, margin: "0 auto", padding: "0 24px" }}>
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55 }}
          style={{ textAlign: "center", marginBottom: 42 }}
        >
          <p
            style={{
              fontSize: 13,
              fontWeight: 700,
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: "#60a5fa",
              marginBottom: 12,
            }}
          >
            Engineering Case Studies
          </p>
          <h2
            style={{
              fontSize: "clamp(32px, 5vw, 48px)",
              fontWeight: 900,
              color: "#ffffff",
              marginBottom: 14,
            }}
          >
            Featured <span style={GRAD_TEXT}>Projects</span>
          </h2>
          <p
            style={{
              fontSize: 16,
              color: "#94a3b8",
              maxWidth: 580,
              margin: "0 auto",
              lineHeight: 1.7,
            }}
          >
            Hardware-to-cloud builds across IoT, custom PCB engineering, combat
            robotics, 3D CAD, and full-stack systems. Select any project to open
            the gallery, workflow, and technical details.
          </p>
        </motion.div>

        {/* Category Filter Tabs */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.45 }}
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: 10,
            marginBottom: 44,
          }}
        >
          {FILTER_TABS.map((cat) => {
            const active = activeFilter === cat;
            return (
              <motion.button
                key={cat}
                type="button"
                onClick={() => setActiveFilter(cat)}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.96 }}
                style={
                  active
                    ? {
                        background: GRAD,
                        color: "#ffffff",
                        fontWeight: 700,
                        fontSize: 13,
                        padding: "10px 18px",
                        borderRadius: 12,
                        border: "none",
                        cursor: "pointer",
                        boxShadow: "0 4px 16px rgba(59,130,246,0.35)",
                      }
                    : {
                        background: "#111827",
                        color: "#94a3b8",
                        fontWeight: 600,
                        fontSize: 13,
                        padding: "10px 18px",
                        borderRadius: 12,
                        border: "1px solid rgba(30,58,95,0.7)",
                        cursor: "pointer",
                      }
                }
              >
                {cat}
              </motion.button>
            );
          })}
        </motion.div>

        {/* Loading / Empty State / Grid */}
        {loading ? (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(310px, 1fr))",
              gap: 26,
            }}
          >
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                style={{
                  height: 360,
                  borderRadius: 20,
                  background: "#111827",
                  border: "1px solid rgba(30,58,95,0.45)",
                  opacity: 0.65,
                }}
              />
            ))}
          </div>
        ) : projects.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              textAlign: "center",
              padding: "56px 24px",
              background: "rgba(17, 24, 39, 0.55)",
              border: "1px solid rgba(30, 58, 95, 0.6)",
              borderRadius: 22,
              maxWidth: 520,
              margin: "0 auto",
            }}
          >
            <div style={{ fontSize: 38, marginBottom: 14 }}>🛠️</div>
            <p
              style={{
                fontSize: 17,
                fontWeight: 600,
                color: "#cbd5e1",
                margin: 0,
              }}
            >
              Projects are being updated. Check back soon.
            </p>
          </motion.div>
        ) : filtered.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "56px 24px",
              background: "rgba(17, 24, 39, 0.45)",
              border: "1px solid rgba(30, 58, 95, 0.5)",
              borderRadius: 20,
              maxWidth: 480,
              margin: "0 auto",
            }}
          >
            <p
              style={{
                fontSize: 16,
                fontWeight: 700,
                color: "#cbd5e1",
                margin: "0 0 6px",
              }}
            >
              No projects in &ldquo;{activeFilter}&rdquo; yet.
            </p>
            <p style={{ fontSize: 14, color: "#64748b", margin: 0 }}>
              Select another category tab to browse available engineering builds.
            </p>
          </div>
        ) : (
          <motion.div
            layout
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(310px, 1fr))",
              gap: 26,
            }}
          >
            <AnimatePresence mode="popLayout">
              {filtered.map((project) => (
                <ProjectCard
                  key={project._id}
                  project={project}
                  onSelect={(p) => {
                    trackEvent("project_view", p.title);
                    setSelectedProject(p);
                  }}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        )}

        {selectedProject && (
          <ProjectDetailModal
            project={selectedProject}
            onClose={() => setSelectedProject(null)}
          />
        )}
      </div>
    </section>
  );
}
