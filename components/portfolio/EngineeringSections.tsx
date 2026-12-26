"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  EXPERIENCE_DATA,
  SKILL_DOMAINS,
  EDUCATION_DATA,
  AWARDS_DATA,
  CERTIFICATIONS_DATA,
  LEADERSHIP_DATA,
} from "@/src/data/portfolioData";

const GRAD = "linear-gradient(135deg, #3b82f6, #6366f1)";
const GRAD_TEXT: React.CSSProperties = {
  background: GRAD,
  WebkitBackgroundClip: "text",
  WebkitTextFillColor: "transparent",
  backgroundClip: "text",
};

interface DynamicSkill {
  _id: string;
  name: string;
  category: string;
}

// ─── 6. Work Experience & Field Deployments (#experience) ────────────────────

export function ExperienceSection() {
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

        {/* Vertical Timeline */}
        <div style={{ position: "relative", paddingLeft: 28 }}>
          {/* Vertical glowing line */}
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

          <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
            {EXPERIENCE_DATA.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: -16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                style={{ position: "relative" }}
              >
                {/* Timeline Dot */}
                <span
                  style={{
                    position: "absolute",
                    left: -27,
                    top: 26,
                    width: 16,
                    height: 16,
                    borderRadius: "50%",
                    background: GRAD,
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
                    padding: "clamp(22px, 3vw, 30px)",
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
                        {item.organization} ·{" "}
                        <span style={{ color: "#94a3b8", fontWeight: 500 }}>
                          {item.location}
                        </span>
                      </p>
                    </div>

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
                  </div>

                  <ul
                    style={{
                      margin: "0 0 18px",
                      paddingLeft: 18,
                      display: "flex",
                      flexDirection: "column",
                      gap: 10,
                      color: "#cbd5e1",
                      fontSize: 14.5,
                      lineHeight: 1.75,
                    }}
                  >
                    {item.highlights.map((point) => (
                      <li key={point}>{point}</li>
                    ))}
                  </ul>

                  <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                    {item.tags.map((tag) => (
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
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── 7. Multidisciplinary Skills & Mastery (#skills) ─────────────────────────

export function SkillsSection() {
  const [dynamicSkills, setDynamicSkills] = useState<DynamicSkill[]>([]);

  useEffect(() => {
    async function loadSkills() {
      try {
        const res = await fetch("/api/skills");
        const json = await res.json();
        if (json.success && Array.isArray(json.data) && json.data.length > 0) {
          setDynamicSkills(json.data);
        }
      } catch {
        // Fallback to static 6 core domains
      }
    }
    loadSkills();
  }, []);

  const displayDomains = SKILL_DOMAINS.map((domain) => {
    const customForCategory = dynamicSkills
      .filter(
        (s) =>
          s.category?.trim().toLowerCase() ===
          domain.category.trim().toLowerCase()
      )
      .map((s) => s.name);

    return {
      ...domain,
      skills: Array.from(new Set([...domain.skills, ...customForCategory])),
    };
  });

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

        {/* 6-Card Dark Grid Design */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
            gap: 26,
          }}
        >
          {displayDomains.map((domain, index) => (
            <motion.div
              key={domain.category}
              initial={{ opacity: 0, y: 22 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: index * 0.06 }}
              whileHover={{ y: -6 }}
              style={{
                background:
                  "linear-gradient(145deg, rgba(17, 24, 39, 0.92) 0%, rgba(15, 23, 42, 0.86) 100%)",
                border: "1px solid " + domain.border,
                borderRadius: 22,
                padding: "28px 26px",
                boxShadow: `0 10px 30px rgba(0, 0, 0, 0.3), 0 0 24px ${domain.glow}`,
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
                    background: domain.glow,
                    border: "1px solid " + domain.border,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: 22,
                    flexShrink: 0,
                  }}
                >
                  {domain.icon}
                </div>
                <div>
                  <h3 style={{ margin: "0 0 3px", fontSize: 19, fontWeight: 800, color: "#ffffff" }}>
                    {domain.category}
                  </h3>
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      color: domain.color,
                      textTransform: "uppercase",
                      letterSpacing: "0.09em",
                    }}
                  >
                    Core Discipline
                  </span>
                </div>
              </div>

              <p style={{ margin: "0 0 20px", fontSize: 14, color: "#94a3b8", lineHeight: 1.6 }}>
                {domain.summary}
              </p>

              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: "auto" }}>
                {domain.skills.map((skill) => (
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
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── 8. Education Section (#education) ───────────────────────────────────────

export function EducationSection() {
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

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55 }}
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
                  {EDUCATION_DATA.degree}
                </h3>
                <p style={{ margin: 0, fontSize: 15, fontWeight: 600, color: "#60a5fa" }}>
                  {EDUCATION_DATA.institution}
                </p>
              </div>
            </div>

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
              {EDUCATION_DATA.expectedGraduation}
            </span>
          </div>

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
              {EDUCATION_DATA.researchFocus}
            </p>
          </div>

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
              {EDUCATION_DATA.coursework.map((course) => (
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
        </motion.div>
      </div>
    </section>
  );
}

// ─── 9. Awards, Certifications & Training Programmes (#awards) ───────────────

export function AwardsAndCertificationsSection() {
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

        {/* Two-Column Layout */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(330px, 1fr))",
            gap: 32,
            alignItems: "start",
          }}
        >
          {/* Left Column: Honors & Awards (3 Cards) */}
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
              <span style={{ fontSize: 22 }}>🏆</span>
              <h3 style={{ margin: 0, fontSize: 21, fontWeight: 800, color: "#ffffff" }}>
                Honors &amp; Awards
              </h3>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {AWARDS_DATA.map((award, idx) => (
                <motion.div
                  key={award.id}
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
                        border: `1px solid ${award.badgeColor}`,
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
                    {award.title}
                  </h4>
                  <p style={{ margin: "0 0 10px", fontSize: 13, fontWeight: 600, color: "#60a5fa" }}>
                    {award.event}
                  </p>
                  <p style={{ margin: 0, fontSize: 13.5, color: "#94a3b8", lineHeight: 1.65 }}>
                    {award.description}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Right Column: Certifications & Training Programmes */}
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
              <span style={{ fontSize: 22 }}>📜</span>
              <h3 style={{ margin: 0, fontSize: 21, fontWeight: 800, color: "#ffffff" }}>
                Certifications &amp; Training Programmes
              </h3>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {CERTIFICATIONS_DATA.map((cert, idx) => (
                <motion.div
                  key={cert.id}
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
                      {cert.category}
                    </span>
                    <span style={{ fontSize: 12, fontWeight: 600, color: "#64748b" }}>
                      {cert.date}
                    </span>
                  </div>

                  <h4 style={{ margin: "0 0 4px", fontSize: 16.5, fontWeight: 800, color: "#ffffff" }}>
                    {cert.title}
                  </h4>
                  <p style={{ margin: 0, fontSize: 13.5, color: "#94a3b8" }}>
                    {cert.issuer}
                  </p>

                  <div
                    style={{
                      marginTop: 14,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 10,
                    }}
                  >
                    {cert.status && (
                      <span
                        style={{
                          fontSize: 11,
                          fontWeight: 700,
                          color: cert.status === "Completed" ? "#34d399" : "#fbbf24",
                        }}
                      >
                        ● {cert.status}
                      </span>
                    )}

                    {cert.credentialUrl ? (
                      <a
                        href={cert.credentialUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        style={{
                          fontSize: 12,
                          fontWeight: 700,
                          color: "#60a5fa",
                          textDecoration: "none",
                        }}
                      >
                        Verify Credential ↗
                      </a>
                    ) : null}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── 10. Leadership & Society Positions (#leadership) ────────────────────────

export function LeadershipSection() {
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
          {LEADERSHIP_DATA.map((item, idx) => (
            <motion.div
              key={item.id}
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
                  border: `1px solid ${item.accent}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontSize: 20,
                  marginBottom: 16,
                }}
              >
                {item.icon}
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
                {item.summary}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
