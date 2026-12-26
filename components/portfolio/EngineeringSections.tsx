"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type {
  AwardItem,
  CertificationItem,
  EducationItem,
  ExperienceItem,
  LeadershipItem,
  SkillCategoryItem,
} from "@/src/types/cms";

const GRAD = "linear-gradient(135deg, #3b82f6, #6366f1)";
const GRAD_TEXT: React.CSSProperties = {
  background: GRAD,
  WebkitBackgroundClip: "text",
  WebkitTextFillColor: "transparent",
  backgroundClip: "text",
};

// Reusable image preview lightbox for Experience galleries, Awards, & Certificates
function ImageLightbox({
  url,
  title,
  onClose,
}: {
  url: string;
  title: string;
  onClose: () => void;
}) {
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
          background: "rgba(3,7,18,0.88)",
          backdropFilter: "blur(10px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: 20,
        }}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            maxWidth: 840,
            maxHeight: "90vh",
            background: "#0f172a",
            border: "1px solid rgba(59,130,246,0.45)",
            borderRadius: 18,
            overflow: "hidden",
            position: "relative",
          }}
        >
          <button
            type="button"
            onClick={onClose}
            style={{
              position: "absolute",
              top: 12,
              right: 12,
              width: 34,
              height: 34,
              borderRadius: "50%",
              background: "rgba(11,17,32,0.85)",
              border: "1px solid rgba(255,255,255,0.2)",
              color: "#fff",
              cursor: "pointer",
            }}
          >
            ✕
          </button>
          <img
            src={url}
            alt={title}
            style={{ maxHeight: "82vh", width: "100%", objectFit: "contain" }}
          />
          <p
            style={{
              margin: 0,
              padding: "10px 16px",
              fontSize: 13,
              fontWeight: 600,
              color: "#cbd5e1",
              textAlign: "center",
            }}
          >
            {title}
          </p>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}

// ─── 6. Work Experience & Field Deployments (#experience) ────────────────────

export function ExperienceSection({
  experiences,
}: {
  experiences: ExperienceItem[];
}) {
  const [preview, setPreview] = useState<{ url: string; title: string } | null>(
    null
  );

  return (
    <section
      id="experience"
      style={{
        padding: "96px 24px",
        background: "#080d1a",
        borderTop: "1px solid rgba(30, 58, 95, 0.4)",
      }}
    >
      <div style={{ maxWidth: 980, margin: "0 auto" }}>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55 }}
          style={{ textAlign: "center", marginBottom: 52 }}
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
            Industry &amp; On-Site Engineering
          </p>
          <h2
            style={{
              fontSize: "clamp(30px, 4.8vw, 46px)",
              fontWeight: 900,
              color: "#ffffff",
              marginBottom: 14,
            }}
          >
            Work Experience &amp; <span style={GRAD_TEXT}>Field Deployments</span>
          </h2>
          <p
            style={{
              fontSize: 16,
              color: "#94a3b8",
              maxWidth: 620,
              margin: "0 auto",
              lineHeight: 1.7,
            }}
          >
            Hands-on hardware engineering, site commissioning, and industrial IoT
            deployments operating in real-world environments across Sri Lanka.
          </p>
        </motion.div>

        <div style={{ position: "relative", paddingLeft: 28 }}>
          <div
            style={{
              position: "absolute",
              left: 8,
              top: 10,
              bottom: 10,
              width: 2,
              background:
                "linear-gradient(to bottom, #3b82f6, rgba(99, 102, 241, 0.4), transparent)",
            }}
          />

          <div style={{ display: "flex", flexDirection: "column", gap: 26 }}>
            {experiences.map((item, idx) => {
              const isField = item.type === "Field Deployment";
              return (
                <motion.div
                  key={item._id}
                  initial={{ opacity: 0, x: -16 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.45, delay: idx * 0.08 }}
                  style={{ position: "relative" }}
                >
                  <span
                    style={{
                      position: "absolute",
                      left: -27,
                      top: 26,
                      width: 16,
                      height: 16,
                      borderRadius: "50%",
                      background: isField
                        ? "linear-gradient(135deg, #06b6d4, #3b82f6)"
                        : GRAD,
                      border: "3px solid #080d1a",
                      boxShadow: "0 0 14px rgba(59, 130, 246, 0.8)",
                    }}
                  />

                  <div
                    style={{
                      background:
                        "linear-gradient(145deg, rgba(17, 24, 39, 0.95) 0%, rgba(15, 23, 42, 0.9) 100%)",
                      border: "1px solid rgba(59, 130, 246, 0.3)",
                      borderRadius: 22,
                      padding: "clamp(20px, 3vw, 28px)",
                      boxShadow: "0 10px 30px rgba(0,0,0,0.3)",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        flexWrap: "wrap",
                        alignItems: "flex-start",
                        justifyContent: "space-between",
                        gap: 12,
                        marginBottom: 14,
                      }}
                    >
                      <div>
                        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6, flexWrap: "wrap" }}>
                          <span
                            style={{
                              fontSize: 10.5,
                              fontWeight: 800,
                              textTransform: "uppercase",
                              letterSpacing: "0.08em",
                              padding: "3px 9px",
                              borderRadius: 999,
                              background: isField
                                ? "rgba(6, 182, 212, 0.14)"
                                : "rgba(59, 130, 246, 0.16)",
                              border: isField
                                ? "1px solid rgba(6, 182, 212, 0.4)"
                                : "1px solid rgba(59, 130, 246, 0.4)",
                              color: isField ? "#67e8f9" : "#93c5fd",
                            }}
                          >
                            {item.type}
                          </span>
                        </div>
                        <h3
                          style={{
                            margin: "0 0 4px",
                            fontSize: 20,
                            fontWeight: 800,
                            color: "#ffffff",
                          }}
                        >
                          {item.title}
                        </h3>
                        <p
                          style={{
                            margin: 0,
                            fontSize: 14,
                            fontWeight: 600,
                            color: "#60a5fa",
                          }}
                        >
                          {item.organization}
                          {item.location ? (
                            <span style={{ color: "#94a3b8", fontWeight: 500 }}>
                              {" "}
                              · {item.location}
                            </span>
                          ) : null}
                        </p>
                      </div>

                      {item.period && (
                        <span
                          style={{
                            background: "rgba(59, 130, 246, 0.14)",
                            border: "1px solid rgba(59, 130, 246, 0.35)",
                            color: "#93c5fd",
                            borderRadius: 999,
                            padding: "5px 14px",
                            fontSize: 12,
                            fontWeight: 700,
                            whiteSpace: "nowrap",
                          }}
                        >
                          {item.period}
                        </span>
                      )}
                    </div>

                    {item.highlights && item.highlights.length > 0 && (
                      <ul
                        style={{
                          margin: "0 0 18px",
                          paddingLeft: 18,
                          display: "flex",
                          flexDirection: "column",
                          gap: 9,
                          color: "#cbd5e1",
                          fontSize: 14.5,
                          lineHeight: 1.75,
                        }}
                      >
                        {item.highlights.map((point) => (
                          <li key={point}>{point}</li>
                        ))}
                      </ul>
                    )}

                    {/* Nested Field Deployments (01, 02, 03...) under this company */}
                    {item.fieldDeployments && item.fieldDeployments.length > 0 && (
                      <div
                        style={{
                          marginBottom: 18,
                          paddingTop: 14,
                          borderTop: "1px solid rgba(30, 58, 95, 0.55)",
                        }}
                      >
                        <p
                          style={{
                            margin: "0 0 12px",
                            fontSize: 11.5,
                            fontWeight: 800,
                            textTransform: "uppercase",
                            letterSpacing: "0.1em",
                            color: "#67e8f9",
                          }}
                        >
                          🛰️ Field Deployments ({item.fieldDeployments.length})
                        </p>

                        <div
                          style={{
                            display: "grid",
                            gridTemplateColumns:
                              "repeat(auto-fit, minmax(260px, 1fr))",
                            gap: 12,
                          }}
                        >
                          {item.fieldDeployments.map((dep, depIdx) => (
                            <div
                              key={dep.id || dep.title + depIdx}
                              style={{
                                background: "rgba(11, 17, 32, 0.78)",
                                border: "1px solid rgba(6, 182, 212, 0.28)",
                                borderRadius: 15,
                                padding: "14px 16px",
                                display: "flex",
                                flexDirection: "column",
                                gap: 8,
                              }}
                            >
                              <div
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "space-between",
                                  gap: 8,
                                  flexWrap: "wrap",
                                }}
                              >
                                <span
                                  style={{
                                    fontSize: 11,
                                    fontWeight: 800,
                                    color: "#67e8f9",
                                    background: "rgba(6, 182, 212, 0.14)",
                                    padding: "2px 8px",
                                    borderRadius: 999,
                                  }}
                                >
                                  #{String(depIdx + 1).padStart(2, "0")}
                                  {dep.location ? ` · 📍 ${dep.location}` : ""}
                                </span>
                                {dep.period && (
                                  <span style={{ fontSize: 11, color: "#64748b", fontWeight: 600 }}>
                                    {dep.period}
                                  </span>
                                )}
                              </div>

                              <h4
                                style={{
                                  margin: 0,
                                  fontSize: 15,
                                  fontWeight: 700,
                                  color: "#ffffff",
                                  lineHeight: 1.35,
                                }}
                              >
                                {dep.title}
                              </h4>

                              {dep.description && (
                                <p
                                  style={{
                                    margin: 0,
                                    fontSize: 13,
                                    color: "#94a3b8",
                                    lineHeight: 1.6,
                                  }}
                                >
                                  {dep.description}
                                </p>
                              )}

                              {dep.images && dep.images.length > 0 && (
                                <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 2 }}>
                                  {dep.images.map((url, imgIdx) => (
                                    <button
                                      key={url + imgIdx}
                                      type="button"
                                      onClick={() =>
                                        setPreview({
                                          url,
                                          title: `${dep.title} (${dep.location || item.organization})`,
                                        })
                                      }
                                      style={{
                                        width: 64,
                                        height: 46,
                                        borderRadius: 8,
                                        overflow: "hidden",
                                        border: "1px solid rgba(59,130,246,0.4)",
                                        padding: 0,
                                        cursor: "pointer",
                                        background: "#080d1a",
                                      }}
                                    >
                                      <img
                                        src={url}
                                        alt={`${dep.title} ${imgIdx + 1}`}
                                        style={{
                                          width: "100%",
                                          height: "100%",
                                          objectFit: "cover",
                                        }}
                                      />
                                    </button>
                                  ))}
                                </div>
                              )}

                              {dep.techStack && dep.techStack.length > 0 && (
                                <div style={{ display: "flex", flexWrap: "wrap", gap: 5, marginTop: "auto", paddingTop: 4 }}>
                                  {dep.techStack.map((t) => (
                                    <span
                                      key={t}
                                      style={{
                                        fontSize: 11,
                                        fontWeight: 600,
                                        color: "#cbd5e1",
                                        background: "rgba(30, 58, 95, 0.35)",
                                        borderRadius: 6,
                                        padding: "2px 7px",
                                      }}
                                    >
                                      {t}
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {item.images && item.images.length > 0 && (
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 16 }}>
                        {item.images.map((url, i) => (
                          <button
                            key={url + i}
                            type="button"
                            onClick={() =>
                              setPreview({ url, title: `${item.title} — Photo ${i + 1}` })
                            }
                            style={{
                              width: 84,
                              height: 60,
                              borderRadius: 10,
                              overflow: "hidden",
                              border: "1px solid rgba(59,130,246,0.4)",
                              padding: 0,
                              cursor: "pointer",
                              background: "#0b1120",
                            }}
                          >
                            <img
                              src={url}
                              alt={`${item.title} ${i + 1}`}
                              style={{ width: "100%", height: "100%", objectFit: "cover" }}
                            />
                          </button>
                        ))}
                      </div>
                    )}

                    {item.techStack && item.techStack.length > 0 && (
                      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                        {item.techStack.map((tag) => (
                          <span
                            key={tag}
                            style={{
                              background: "rgba(11, 17, 32, 0.85)",
                              border: "1px solid rgba(30, 58, 95, 0.8)",
                              borderRadius: 8,
                              padding: "4px 10px",
                              fontSize: 12,
                              fontWeight: 600,
                              color: "#94a3b8",
                            }}
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>

      {preview && (
        <ImageLightbox
          url={preview.url}
          title={preview.title}
          onClose={() => setPreview(null)}
        />
      )}
    </section>
  );
}

// ─── 7. Multidisciplinary Skills & Mastery (#skills) ─────────────────────────

export function SkillsSection({
  skillCategories,
}: {
  skillCategories: SkillCategoryItem[];
}) {
  return (
    <section
      id="skills"
      style={{
        padding: "96px 24px",
        background: "#0b1120",
        borderTop: "1px solid rgba(30, 58, 95, 0.4)",
        borderBottom: "1px solid rgba(30, 58, 95, 0.4)",
      }}
    >
      <div style={{ maxWidth: 1152, margin: "0 auto" }}>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55 }}
          style={{ textAlign: "center", marginBottom: 52 }}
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
            Technical Competencies &amp; Stack
          </p>
          <h2
            style={{
              fontSize: "clamp(32px, 5vw, 48px)",
              fontWeight: 900,
              color: "#ffffff",
              marginBottom: 14,
            }}
          >
            Multidisciplinary <span style={GRAD_TEXT}>Skills &amp; Mastery</span>
          </h2>
          <p
            style={{
              fontSize: 16,
              color: "#94a3b8",
              lineHeight: 1.75,
              maxWidth: 660,
              margin: "0 auto",
            }}
          >
            Bridging hardware and software seamlessly — from precision multi-layer
            PCB design and 3D mechanical CAD to embedded firmware, IoT pipelines,
            and full-stack software.
          </p>
        </motion.div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
            gap: 26,
          }}
        >
          {skillCategories.map((domain, index) => {
            const accent = domain.accentColor || "#3b82f6";
            const glow = `${accent}24`;
            const border = `${accent}59`;
            return (
              <motion.div
                key={domain._id}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: index * 0.06 }}
                whileHover={{ y: -6 }}
                style={{
                  background:
                    "linear-gradient(145deg, rgba(17, 24, 39, 0.92) 0%, rgba(15, 23, 42, 0.86) 100%)",
                  border: `1px solid ${border}`,
                  borderRadius: 22,
                  padding: "28px 26px",
                  boxShadow: `0 10px 30px rgba(0, 0, 0, 0.3), 0 0 24px ${glow}`,
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 14 }}>
                  <div
                    style={{
                      width: 46,
                      height: 46,
                      borderRadius: 14,
                      background: glow,
                      border: `1px solid ${border}`,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 22,
                      flexShrink: 0,
                    }}
                  >
                    {domain.icon || "⚡"}
                  </div>
                  <div>
                    <h3 style={{ margin: "0 0 3px", fontSize: 19, fontWeight: 800, color: "#ffffff" }}>
                      {domain.title}
                    </h3>
                    <span
                      style={{
                        fontSize: 11,
                        fontWeight: 700,
                        color: accent,
                        textTransform: "uppercase",
                        letterSpacing: "0.09em",
                      }}
                    >
                      Core Discipline
                    </span>
                  </div>
                </div>

                {domain.subtitle && (
                  <p style={{ margin: "0 0 20px", fontSize: 14, color: "#94a3b8", lineHeight: 1.6 }}>
                    {domain.subtitle}
                  </p>
                )}

                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: "auto" }}>
                  {(domain.skills || []).map((skill) => (
                    <span
                      key={skill}
                      style={{
                        background: "rgba(11, 17, 32, 0.82)",
                        border: "1px solid rgba(255, 255, 255, 0.08)",
                        borderRadius: 10,
                        padding: "6px 11px",
                        fontSize: 12,
                        fontWeight: 600,
                        color: "#cbd5e1",
                      }}
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

// ─── 8. Education Section (#education) ───────────────────────────────────────

export function EducationSection({
  education,
}: {
  education: EducationItem[];
}) {
  return (
    <section
      id="education"
      style={{
        padding: "92px 24px",
        background: "#080d1a",
        borderBottom: "1px solid rgba(30, 58, 95, 0.4)",
      }}
    >
      <div style={{ maxWidth: 980, margin: "0 auto" }}>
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
            Academic Foundation
          </p>
          <h2
            style={{
              fontSize: "clamp(30px, 4.5vw, 46px)",
              fontWeight: 900,
              color: "#ffffff",
              margin: 0,
            }}
          >
            <span style={GRAD_TEXT}>Education</span>
          </h2>
        </motion.div>

        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          {education.map((edu) => (
            <motion.div
              key={edu._id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              style={{
                background:
                  "linear-gradient(145deg, rgba(17, 24, 39, 0.96) 0%, rgba(15, 23, 42, 0.9) 100%)",
                border: "1px solid rgba(59, 130, 246, 0.35)",
                borderRadius: 24,
                padding: "clamp(24px, 4vw, 38px)",
                boxShadow:
                  "0 14px 40px rgba(0, 0, 0, 0.35), 0 0 36px rgba(59, 130, 246, 0.08)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "flex-start",
                  justifyContent: "space-between",
                  gap: 16,
                  marginBottom: 20,
                }}
              >
                <div style={{ display: "flex", alignItems: "flex-start", gap: 16 }}>
                  <div
                    style={{
                      width: 52,
                      height: 52,
                      borderRadius: 15,
                      background: GRAD,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontSize: 24,
                      flexShrink: 0,
                      boxShadow: "0 8px 24px rgba(59, 130, 246, 0.35)",
                    }}
                  >
                    🎓
                  </div>
                  <div>
                    <h3
                      style={{
                        margin: "0 0 6px",
                        fontSize: "clamp(20px, 2.8vw, 24px)",
                        fontWeight: 800,
                        color: "#ffffff",
                      }}
                    >
                      {edu.degree}
                    </h3>
                    <p style={{ margin: 0, fontSize: 15, fontWeight: 600, color: "#60a5fa" }}>
                      {edu.institution}
                    </p>
                  </div>
                </div>

                {edu.status && (
                  <span
                    style={{
                      background: "rgba(59, 130, 246, 0.14)",
                      border: "1px solid rgba(59, 130, 246, 0.38)",
                      color: "#93c5fd",
                      borderRadius: 999,
                      padding: "6px 15px",
                      fontSize: 12,
                      fontWeight: 700,
                    }}
                  >
                    {edu.status}
                  </span>
                )}
              </div>

              {edu.researchFocus && (
                <div
                  style={{
                    background: "rgba(11, 17, 32, 0.72)",
                    borderLeft: "3px solid #3b82f6",
                    borderRadius: "0 14px 14px 0",
                    padding: "14px 18px",
                    marginBottom: 24,
                  }}
                >
                  <p
                    style={{
                      margin: "0 0 4px",
                      fontSize: 11,
                      fontWeight: 800,
                      textTransform: "uppercase",
                      letterSpacing: "0.08em",
                      color: "#60a5fa",
                    }}
                  >
                    Research Focus &amp; Academic Projects
                  </p>
                  <p style={{ margin: 0, fontSize: 14.5, color: "#cbd5e1", lineHeight: 1.7 }}>
                    {edu.researchFocus}
                  </p>
                </div>
              )}

              {edu.coursework && edu.coursework.length > 0 && (
                <div>
                  <p
                    style={{
                      margin: "0 0 12px",
                      fontSize: 12,
                      fontWeight: 700,
                      textTransform: "uppercase",
                      letterSpacing: "0.08em",
                      color: "#94a3b8",
                    }}
                  >
                    Relevant Coursework
                  </p>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: 9 }}>
                    {edu.coursework.map((course) => (
                      <span
                        key={course}
                        style={{
                          background: "rgba(11, 17, 32, 0.85)",
                          border: "1px solid rgba(30, 58, 95, 0.8)",
                          borderRadius: 10,
                          padding: "7px 13px",
                          fontSize: 12.5,
                          fontWeight: 600,
                          color: "#cbd5e1",
                        }}
                      >
                        {course}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── 9. Awards, Certifications & Training Programmes (#awards) ───────────────

export function AwardsAndCertificationsSection({
  awards,
  certifications,
}: {
  awards: AwardItem[];
  certifications: CertificationItem[];
}) {
  const [preview, setPreview] = useState<{ url: string; title: string } | null>(
    null
  );

  return (
    <section
      id="awards"
      style={{
        padding: "96px 24px",
        background: "#0b1120",
        borderBottom: "1px solid rgba(30, 58, 95, 0.4)",
      }}
    >
      <div style={{ maxWidth: 1152, margin: "0 auto" }}>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55 }}
          style={{ textAlign: "center", marginBottom: 52 }}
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
            Recognition &amp; Credentials
          </p>
          <h2
            style={{
              fontSize: "clamp(30px, 4.8vw, 46px)",
              fontWeight: 900,
              color: "#ffffff",
              margin: 0,
            }}
          >
            Awards, Certifications &amp; <span style={GRAD_TEXT}>Training</span>
          </h2>
        </motion.div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(330px, 1fr))",
            gap: 32,
            alignItems: "start",
          }}
        >
          {/* Left: Honors & Awards */}
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
              <span style={{ fontSize: 22 }}>🏆</span>
              <h3 style={{ margin: 0, fontSize: 21, fontWeight: 800, color: "#ffffff" }}>
                Honors &amp; Awards
              </h3>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {awards.map((award, idx) => (
                <motion.div
                  key={award._id}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.45, delay: idx * 0.08 }}
                  whileHover={{ y: -3 }}
                  style={{
                    background:
                      "linear-gradient(145deg, rgba(17, 24, 39, 0.95) 0%, rgba(15, 23, 42, 0.9) 100%)",
                    border: "1px solid rgba(59, 130, 246, 0.32)",
                    borderRadius: 20,
                    padding: "22px 24px",
                    boxShadow: "0 8px 24px rgba(0, 0, 0, 0.28)",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 10,
                      marginBottom: 10,
                      flexWrap: "wrap",
                    }}
                  >
                    <span
                      style={{
                        background: "rgba(59, 130, 246, 0.16)",
                        border: "1px solid rgba(59, 130, 246, 0.55)",
                        color: "#93c5fd",
                        borderRadius: 999,
                        padding: "4px 12px",
                        fontSize: 12,
                        fontWeight: 800,
                      }}
                    >
                      🥇 {award.rank}
                    </span>
                    {award.year && (
                      <span style={{ fontSize: 12, fontWeight: 600, color: "#64748b" }}>
                        {award.year}
                      </span>
                    )}
                  </div>

                  <h4 style={{ margin: "0 0 4px", fontSize: 17, fontWeight: 800, color: "#ffffff" }}>
                    {award.event ? `${award.event} — ${award.title}` : award.title}
                  </h4>
                  {award.organization && (
                    <p style={{ margin: "0 0 10px", fontSize: 13, fontWeight: 600, color: "#60a5fa" }}>
                      {award.organization}
                    </p>
                  )}
                  {award.description && (
                    <p style={{ margin: 0, fontSize: 13.5, color: "#94a3b8", lineHeight: 1.65 }}>
                      {award.description}
                    </p>
                  )}
                  {(award.image || award.certificateImage) && (
                    <div style={{ marginTop: 12, display: "flex", flexWrap: "wrap", gap: 8 }}>
                      {award.image && (
                        <button
                          type="button"
                          onClick={() =>
                            setPreview({ url: award.image, title: award.title })
                          }
                          style={{
                            background: "rgba(59,130,246,0.12)",
                            border: "1px solid rgba(59,130,246,0.35)",
                            color: "#93c5fd",
                            borderRadius: 8,
                            padding: "5px 11px",
                            fontSize: 12,
                            fontWeight: 600,
                            cursor: "pointer",
                          }}
                        >
                          🖼️ View Award Photo
                        </button>
                      )}
                      {award.certificateImage && (
                        <button
                          type="button"
                          onClick={() =>
                            setPreview({
                              url: award.certificateImage || "",
                              title: `${award.title} — Certificate`,
                            })
                          }
                          style={{
                            background: "rgba(99,102,241,0.14)",
                            border: "1px solid rgba(99,102,241,0.4)",
                            color: "#c7d2fe",
                            borderRadius: 8,
                            padding: "5px 11px",
                            fontSize: 12,
                            fontWeight: 600,
                            cursor: "pointer",
                          }}
                        >
                          📜 View Certificate
                        </button>
                      )}
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </div>

          {/* Right: Certifications & Training */}
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
              <span style={{ fontSize: 22 }}>📜</span>
              <h3 style={{ margin: 0, fontSize: 21, fontWeight: 800, color: "#ffffff" }}>
                Certifications &amp; Training Programmes
              </h3>
            </div>

            {certifications.length === 0 ? (
              <div
                style={{
                  background: "rgba(17,24,39,0.55)",
                  border: "1px solid rgba(30,58,95,0.6)",
                  borderRadius: 20,
                  padding: "32px 24px",
                  color: "#94a3b8",
                  fontSize: 14,
                  textAlign: "center",
                }}
              >
                Training programmes and certifications are being updated.
              </div>
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                {certifications.map((cert, idx) => (
                  <motion.div
                    key={cert._id}
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.45, delay: idx * 0.08 }}
                    whileHover={{ y: -3 }}
                    style={{
                      background:
                        "linear-gradient(145deg, rgba(17, 24, 39, 0.92) 0%, rgba(15, 23, 42, 0.88) 100%)",
                      border: "1px solid rgba(30, 58, 95, 0.7)",
                      borderRadius: 20,
                      padding: "22px 24px",
                      boxShadow: "0 8px 24px rgba(0, 0, 0, 0.25)",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 10,
                        marginBottom: 8,
                        flexWrap: "wrap",
                      }}
                    >
                      <span
                        style={{
                          background: "rgba(99, 102, 241, 0.14)",
                          border: "1px solid rgba(99, 102, 241, 0.35)",
                          color: "#c7d2fe",
                          borderRadius: 999,
                          padding: "3px 11px",
                          fontSize: 11,
                          fontWeight: 700,
                        }}
                      >
                        Verified Training
                      </span>
                      {cert.date && (
                        <span style={{ fontSize: 12, fontWeight: 600, color: "#64748b" }}>
                          {cert.date}
                        </span>
                      )}
                    </div>

                    <h4 style={{ margin: "0 0 4px", fontSize: 16.5, fontWeight: 800, color: "#ffffff" }}>
                      {cert.title}
                    </h4>
                    <p style={{ margin: 0, fontSize: 13.5, color: "#94a3b8" }}>
                      {cert.issuer}
                    </p>

                    {(cert.credentialUrl || cert.image) && (
                      <div style={{ marginTop: 14, display: "flex", flexWrap: "wrap", gap: 10 }}>
                        {cert.credentialUrl && (
                          <a
                            href={cert.credentialUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              fontSize: 12,
                              fontWeight: 700,
                              color: "#60a5fa",
                              textDecoration: "none",
                              background: "rgba(59,130,246,0.12)",
                              border: "1px solid rgba(59,130,246,0.35)",
                              padding: "5px 11px",
                              borderRadius: 8,
                            }}
                          >
                            Verify Credential ↗
                          </a>
                        )}
                        {cert.image && (
                          <button
                            type="button"
                            onClick={() =>
                              setPreview({ url: cert.image, title: cert.title })
                            }
                            style={{
                              fontSize: 12,
                              fontWeight: 600,
                              color: "#cbd5e1",
                              background: "rgba(255,255,255,0.06)",
                              border: "1px solid rgba(148,163,184,0.3)",
                              padding: "5px 11px",
                              borderRadius: 8,
                              cursor: "pointer",
                            }}
                          >
                            🖼️ Preview Certificate
                          </button>
                        )}
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {preview && (
        <ImageLightbox
          url={preview.url}
          title={preview.title}
          onClose={() => setPreview(null)}
        />
      )}
    </section>
  );
}

// ─── 10. Leadership & Society Positions (#leadership) ────────────────────────

export function LeadershipSection({
  leadership,
}: {
  leadership: LeadershipItem[];
}) {
  const icons = ["📰", "⚛️", "🧩", "🤝", "⚡"];
  const accents = ["#3b82f6", "#6366f1", "#38bdf8", "#10b981"];

  return (
    <section
      id="leadership"
      style={{
        padding: "88px 24px",
        background: "#080d1a",
        borderBottom: "1px solid rgba(30, 58, 95, 0.4)",
      }}
    >
      <div style={{ maxWidth: 1152, margin: "0 auto" }}>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55 }}
          style={{ textAlign: "center", marginBottom: 46 }}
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
            Community &amp; Campus Impact
          </p>
          <h2
            style={{
              fontSize: "clamp(30px, 4.5vw, 44px)",
              fontWeight: 900,
              color: "#ffffff",
              margin: 0,
            }}
          >
            Leadership &amp; <span style={GRAD_TEXT}>Society Positions</span>
          </h2>
        </motion.div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))",
            gap: 24,
          }}
        >
          {leadership.map((item, idx) => {
            const accent = accents[idx % accents.length];
            return (
              <motion.div
                key={item._id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                whileHover={{ y: -5 }}
                style={{
                  background: "#111827",
                  border: "1px solid rgba(30, 58, 95, 0.7)",
                  borderRadius: 20,
                  padding: "26px 24px",
                  boxShadow: "0 8px 24px rgba(0, 0, 0, 0.28)",
                  display: "flex",
                  flexDirection: "column",
                }}
              >
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 13,
                    background: "rgba(59, 130, 246, 0.14)",
                    border: `1px solid ${accent}`,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 20,
                    marginBottom: 16,
                  }}
                >
                  {icons[idx % icons.length]}
                </div>

                <h3 style={{ margin: "0 0 6px", fontSize: 18, fontWeight: 800, color: "#ffffff" }}>
                  {item.role}
                </h3>
                <p
                  style={{
                    margin: "0 0 12px",
                    fontSize: 13,
                    fontWeight: 600,
                    color: "#60a5fa",
                    lineHeight: 1.5,
                  }}
                >
                  {item.organization}
                </p>
                <p style={{ margin: 0, fontSize: 14, color: "#94a3b8", lineHeight: 1.65 }}>
                  {item.description}
                </p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
