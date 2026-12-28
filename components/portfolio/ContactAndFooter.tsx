"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import type { SiteSettingsItem, SocialLinkItem } from "@/src/types/cms";
import { trackEvent } from "@/lib/trackClient";

const GRAD = "linear-gradient(135deg, #3b82f6, #6366f1)";
const GRAD_TEXT: React.CSSProperties = {
  background: GRAD,
  WebkitBackgroundClip: "text",
  WebkitTextFillColor: "transparent",
  backgroundClip: "text",
};

function SocialIcon({ platform }: { platform: SocialLinkItem["platform"] }) {
  switch (platform) {
    case "linkedin":
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
          <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.2V10.9H6.46M7.83 6.64a1.65 1.65 0 0 0-1.66 1.66 1.66 1.66 0 0 0 1.66 1.66 1.66 1.66 0 0 0 1.66-1.66c0-.92-.74-1.66-1.66-1.66Z" />
        </svg>
      );
    case "github":
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.1-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2Z" />
        </svg>
      );
    case "whatsapp":
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2m.01 1.67c2.2 0 4.26.86 5.82 2.41a8.196 8.196 0 0 1 2.41 5.83c0 4.54-3.7 8.24-8.24 8.24-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.18 8.18 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.24-8.24m4.52 11.66c-.25-.13-1.47-.72-1.7-.81-.23-.08-.39-.13-.56.13-.17.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.13-1.06-.39-2.03-1.25-.75-.67-1.26-1.5-1.41-1.75-.14-.25-.02-.39.11-.51.11-.11.25-.29.37-.44.13-.14.17-.25.25-.42.08-.17.04-.31-.02-.44-.06-.13-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.44.06-.67.31-.23.25-.88.86-.88 2.1 0 1.24.9 2.44 1.03 2.61.13.17 1.78 2.72 4.31 3.81.6.26 1.07.42 1.44.54.61.19 1.16.17 1.6.1.49-.07 1.47-.6 1.68-1.18.21-.59.21-1.09.15-1.19-.06-.1-.23-.17-.48-.29Z" />
        </svg>
      );
    case "facebook":
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2.04C6.5 2.04 2 6.53 2 12.06C2 17.06 5.66 21.21 10.44 21.96V14.96H7.9V12.06H10.44V9.85C10.44 7.34 11.93 5.96 14.22 5.96C15.31 5.96 16.45 6.15 16.45 6.15V8.62H15.19C13.95 8.62 13.56 9.39 13.56 10.18V12.06H16.34L15.89 14.96H13.56V21.96A10 10 0 0 0 22 12.06C22 6.53 17.5 2.04 12 2.04Z" />
        </svg>
      );
    case "instagram":
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
          <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069ZM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0Zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324ZM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881Z" />
        </svg>
      );
    case "tiktok":
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
          <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.29 0 .58.04.86.12V9.42a6.37 6.37 0 0 0-.86-.06 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.68a8.28 8.28 0 0 0 4.87 1.57V6.8a4.85 4.85 0 0 1-1.1-.11Z" />
        </svg>
      );
    case "youtube":
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
          <path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8a3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1C24 15.9 24 12 24 12s0-3.9-.5-5.8ZM9.6 15.5v-7l6.2 3.5-6.2 3.5Z" />
        </svg>
      );
    default:
      return (
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10" />
          <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        </svg>
      );
  }
}

// ─── 11. Contact & Social Networks (#contact) ────────────────────────────────

export function ContactSection({ settings }: { settings: SiteSettingsItem }) {
  const [copied, setCopied] = useState(false);

  const primaryEmail = settings.emails?.primary || "";
  const secondaryEmail = settings.emails?.secondary || "";
  const orderedSocials = [...(settings.socialLinks || [])].sort(
    (a, b) => (a.order ?? 0) - (b.order ?? 0)
  );

  const handleCopyEmail = (email: string) => {
    if (!email) return;
    navigator.clipboard.writeText(email);
    setCopied(true);
    trackEvent("contact_submit", "Copy Email");
    toast.success("Email copied to clipboard! 📋");
    setTimeout(() => setCopied(false), 3000);
  };

  return (
    <section
      id="contact"
      style={{ padding: "96px 24px", background: "#0b1120", position: "relative" }}
    >
      <div style={{ maxWidth: 1040, margin: "0 auto" }}>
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
              marginBottom: 14,
            }}
          >
            Get In Touch
          </p>
          <h2
            style={{
              fontSize: "clamp(32px, 5vw, 50px)",
              fontWeight: 900,
              color: "#ffffff",
              marginBottom: 16,
              letterSpacing: "-0.02em",
            }}
          >
            Let&apos;s Build Something <span style={GRAD_TEXT}>Extraordinary</span>
          </h2>
          <p
            style={{
              fontSize: 16,
              color: "#94a3b8",
              lineHeight: 1.75,
              maxWidth: 620,
              margin: "0 auto",
            }}
          >
            Hiring for Embedded Systems, IoT, Hardware, or Full-Stack Software
            roles — or have an automation project in mind? Reach out directly via
            email or connect below.
          </p>
        </motion.div>

        {/* Primary Email Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          style={{
            background:
              "linear-gradient(135deg, rgba(17, 24, 39, 0.95) 0%, rgba(15, 23, 42, 0.9) 100%)",
            border: "1px solid rgba(59, 130, 246, 0.32)",
            borderRadius: 24,
            padding: "36px 28px",
            marginBottom: 48,
            boxShadow:
              "0 12px 40px rgba(0, 0, 0, 0.4), 0 0 40px rgba(59, 130, 246, 0.08)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            gap: 18,
          }}
        >
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 16,
              background: GRAD,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 26,
              boxShadow: "0 8px 24px rgba(59, 130, 246, 0.35)",
            }}
          >
            ✉️
          </div>

          <div>
            <h3 style={{ margin: "0 0 6px", fontSize: 22, fontWeight: 800, color: "#ffffff" }}>
              Email Me Directly
            </h3>
            <p style={{ margin: 0, fontSize: 15, color: "#94a3b8" }}>
              Send an inquiry to discuss engineering roles, collaborations, or custom builds
            </p>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 12 }}>
            {primaryEmail && (
              <span
                style={{
                  background: "rgba(11, 17, 32, 0.85)",
                  border: "1px solid rgba(59, 130, 246, 0.4)",
                  borderRadius: 12,
                  padding: "8px 16px",
                  fontSize: 14,
                  fontWeight: 600,
                  color: "#60a5fa",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <span>🌐</span>
                <span>{primaryEmail}</span>
              </span>
            )}

            {secondaryEmail && (
              <span
                style={{
                  background: "rgba(11, 17, 32, 0.85)",
                  border: "1px solid rgba(30, 58, 95, 0.8)",
                  borderRadius: 12,
                  padding: "8px 16px",
                  fontSize: 14,
                  fontWeight: 500,
                  color: "#94a3b8",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <span>📧</span>
                <span>{secondaryEmail}</span>
              </span>
            )}
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 14, marginTop: 4 }}>
            {primaryEmail && (
              <motion.a
                href={`mailto:${primaryEmail}?subject=Engineering%20Inquiry%20-%20${encodeURIComponent(settings.fullName || "Yasiru Wanniarachchi")}`}
                onClick={() => trackEvent("contact_submit", "Open Mail Client")}
                whileHover={{ scale: 1.04, y: -2 }}
                whileTap={{ scale: 0.98 }}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 10,
                  background: GRAD,
                  color: "#ffffff",
                  fontWeight: 700,
                  fontSize: 15,
                  padding: "13px 32px",
                  borderRadius: 14,
                  textDecoration: "none",
                  boxShadow: "0 8px 28px rgba(59, 130, 246, 0.4)",
                }}
              >
                <svg width="19" height="19" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
                <span>Open in Mail Client</span>
              </motion.a>
            )}

            <motion.button
              type="button"
              onClick={() => handleCopyEmail(primaryEmail || secondaryEmail)}
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.98 }}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                background: "rgba(11, 17, 32, 0.85)",
                border: "1px solid rgba(59, 130, 246, 0.4)",
                color: "#cbd5e1",
                fontWeight: 600,
                fontSize: 14,
                padding: "13px 24px",
                borderRadius: 14,
                cursor: "pointer",
              }}
            >
              <span>{copied ? "✓ Copied!" : "📋 Copy Email"}</span>
            </motion.button>
          </div>
        </motion.div>

        {/* Social & Developer Networks */}
        <div>
          <div style={{ textAlign: "center", marginBottom: 26 }}>
            <h3 style={{ margin: "0 0 6px", fontSize: 20, fontWeight: 800, color: "#ffffff" }}>
              Social &amp; Developer Networks
            </h3>
            <p style={{ margin: 0, fontSize: 14, color: "#94a3b8" }}>
              Connect professionally or follow my hardware &amp; software builds
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {orderedSocials.map((item, index) => {
              const color = item.color || "#3b82f6";
              const bg = `${color}1f`;
              const border = `${color}59`;
              return (
                <motion.a
                  key={item.id || item.name}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackEvent("social_click", item.name)}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.38, delay: index * 0.06 }}
                  whileHover={{ y: -5, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "20px 22px",
                    borderRadius: 18,
                    background: "#111827",
                    border: `1px solid ${border}`,
                    textDecoration: "none",
                    boxShadow: "0 6px 20px rgba(0, 0, 0, 0.25)",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 15 }}>
                    <div
                      style={{
                        width: 46,
                        height: 46,
                        borderRadius: 14,
                        background: bg,
                        color,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        border: `1px solid ${border}`,
                        flexShrink: 0,
                      }}
                    >
                      <SocialIcon platform={item.platform} />
                    </div>

                    <div>
                      <h4 style={{ margin: "0 0 3px", fontSize: 16, fontWeight: 700, color: "#ffffff" }}>
                        {item.name}
                      </h4>
                      <p style={{ margin: 0, fontSize: 12, color: "#94a3b8" }}>
                        {item.action || item.handle}
                      </p>
                    </div>
                  </div>

                  <div
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: 10,
                      background: "rgba(11, 17, 32, 0.65)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color,
                      fontSize: 14,
                      fontWeight: 800,
                    }}
                  >
                    ↗
                  </div>
                </motion.a>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── 12. Footer (Hidden /admin link attached ONLY to ©) ──────────────────────

export function Footer({ settings }: { settings: SiteSettingsItem }) {
  const orderedSocials = [...(settings.socialLinks || [])].sort(
    (a, b) => (a.order ?? 0) - (b.order ?? 0)
  );

  return (
    <footer
      style={{
        padding: "42px 24px 36px",
        textAlign: "center",
        borderTop: "1px solid rgba(30, 58, 95, 0.45)",
        background: "#080c18",
        color: "#64748b",
      }}
    >
      <div
        style={{
          maxWidth: 1040,
          margin: "0 auto",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 18,
        }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 12 }}>
          {orderedSocials.map((item) => (
            <a
              key={item.id || item.name}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent("social_click", `Footer ${item.name}`)}
              title={item.name}
              aria-label={item.name}
              style={{
                width: 38,
                height: 38,
                borderRadius: 10,
                background: "rgba(17, 24, 39, 0.85)",
                border: "1px solid rgba(30, 58, 95, 0.6)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: item.color || "#60a5fa",
                textDecoration: "none",
              }}
            >
              <span style={{ transform: "scale(0.82)", display: "flex" }}>
                <SocialIcon platform={item.platform} />
              </span>
            </a>
          ))}
        </div>

        <p style={{ margin: 0, fontSize: 13 }}>
          <a
            href="/admin"
            style={{ color: "inherit", textDecoration: "none", cursor: "default" }}
          >
            ©
          </a>{" "}
          2026 {settings.fullName || "Yasiru Wanniarachchi"}. Multidisciplinary Engineer. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
