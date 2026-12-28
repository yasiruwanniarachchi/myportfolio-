"use client";

import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { TypeAnimation } from "react-type-animation";
import type { SiteSettingsItem } from "@/src/types/cms";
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

const NAV_LINKS = [
  { label: "About", href: "#about" },
  { label: "Projects", href: "#projects" },
  { label: "Experience", href: "#experience" },
  { label: "Skills", href: "#skills" },
  { label: "Contact", href: "#contact" },
];

function getCvLinkProps(cvUrl?: string) {
  const raw = (cvUrl || "").trim();
  if (raw.includes("res.cloudinary.com")) {
    return {
      href: "/api/cv",
      isProxied: true,
    };
  }
  return {
    href: raw || "/Yasiru_Wanniarachchi_CV.pdf",
    isProxied: false,
  };
}

// ─── 1. Sticky Navbar ────────────────────────────────────────────────────────

export function Navbar({ settings }: { settings: SiteSettingsItem }) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

  const { href: cvHref, isProxied: cvIsProxied } = getCvLinkProps(settings.cvUrl);

  return (
    <motion.nav
      initial={{ y: -60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        zIndex: 50,
        background: scrolled
          ? "rgba(11, 17, 32, 0.95)"
          : "rgba(11, 17, 32, 0.82)",
        backdropFilter: "blur(16px)",
        borderBottom: scrolled
          ? "1px solid rgba(30, 58, 95, 0.65)"
          : "1px solid rgba(30, 58, 95, 0.3)",
        transition: "all 0.3s ease",
      }}
    >
      <div
        style={{
          maxWidth: 1152,
          margin: "0 auto",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "14px 24px",
          gap: 16,
        }}
      >
        <motion.a
          href="#hero"
          whileHover={{ scale: 1.04 }}
          style={{
            fontSize: 21,
            fontWeight: 800,
            textDecoration: "none",
            letterSpacing: "-0.02em",
            flexShrink: 0,
            ...GRAD_TEXT,
          }}
        >
          {settings.brandLogo || "<YASHUU />"}
        </motion.a>

        <div className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="text-sm font-medium text-slate-400 hover:text-blue-400 transition-colors"
            >
              {item.label}
            </a>
          ))}
        </div>

        <div className="hidden md:flex items-center gap-3">
          <a
            href={cvHref}
            target={cvIsProxied ? undefined : "_blank"}
            rel={cvIsProxied ? undefined : "noopener noreferrer"}
            download="Yasiru_Wanniarachchi_CV.pdf"
            onClick={() => trackEvent("cv_download", "Navbar Download CV")}
            style={{
              border: "1px solid rgba(59, 130, 246, 0.45)",
              background: "rgba(59, 130, 246, 0.1)",
              color: "#93c5fd",
              fontWeight: 600,
              fontSize: 13,
              padding: "8px 14px",
              borderRadius: 10,
              textDecoration: "none",
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              whiteSpace: "nowrap",
            }}
          >
            <svg width="14" height="14" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            <span>Download CV</span>
          </a>

          <a
            href="#contact"
            style={{
              background: GRAD,
              color: "#ffffff",
              fontWeight: 600,
              fontSize: 13,
              padding: "8px 16px",
              borderRadius: 10,
              textDecoration: "none",
              boxShadow: "0 4px 16px rgba(59, 130, 246, 0.35)",
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              whiteSpace: "nowrap",
            }}
          >
            <span>Let&apos;s Talk</span>
          </a>
        </div>

        <button
          type="button"
          className="md:hidden inline-flex items-center justify-center rounded-lg border border-blue-900/70 bg-slate-900/90 p-2 text-slate-200"
          aria-label="Toggle navigation menu"
          onClick={() => setMobileOpen((prev) => !prev)}
        >
          {mobileOpen ? (
            <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
        </button>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="md:hidden overflow-hidden border-t border-blue-950/70 bg-[#0b1120]/98"
          >
            <div className="flex flex-col gap-3 px-6 py-5">
              {NAV_LINKS.map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="py-1.5 text-sm font-medium text-slate-300 hover:text-blue-400"
                >
                  {item.label}
                </a>
              ))}
              <div className="mt-2 flex flex-wrap gap-3 pt-3 border-t border-slate-800">
                <a
                  href={cvHref}
                  target={cvIsProxied ? undefined : "_blank"}
                  rel={cvIsProxied ? undefined : "noopener noreferrer"}
                  download="Yasiru_Wanniarachchi_CV.pdf"
                  onClick={() => {
                    trackEvent("cv_download", "Mobile Navbar Download CV");
                    setMobileOpen(false);
                  }}
                  style={{
                    border: "1px solid rgba(59, 130, 246, 0.45)",
                    background: "rgba(59, 130, 246, 0.12)",
                    color: "#93c5fd",
                    fontWeight: 600,
                    fontSize: 13,
                    padding: "9px 16px",
                    borderRadius: 10,
                    textDecoration: "none",
                  }}
                >
                  Download CV
                </a>
                <a
                  href="#contact"
                  onClick={() => setMobileOpen(false)}
                  style={{
                    background: GRAD,
                    color: "#ffffff",
                    fontWeight: 600,
                    fontSize: 13,
                    padding: "9px 18px",
                    borderRadius: 10,
                    textDecoration: "none",
                  }}
                >
                  Let&apos;s Talk
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}

// ─── 2. Hero Section ─────────────────────────────────────────────────────────

const DEFAULT_TYPING_ROLES = [
  "Embedded Systems Engineer",
  "IoT & Hardware Engineer",
  "PCB & 3D Designer",
  "Full-Stack Developer",
];

function getIndefiniteArticle(phrase: string): "a" | "an" {
  const trimmed = phrase.trim();
  if (!trimmed) return "a";
  const firstWord = trimmed.split(/[\s\-/&]+/)[0] || "";
  const upper = firstWord.toUpperCase();
  const lower = firstWord.toLowerCase();

  // Consonant-sound exceptions starting with a vowel letter (e.g. UI, UX, Uni...)
  if (/^(ui|ux|uni|use|eur|one)/.test(lower)) return "a";
  // Vowel-sound acronyms starting with a consonant letter (e.g. FPGA, RF, STM32, LED, ML, MCU, MQTT)
  if (/^(FPGA|RF|STM|LED|ML|MCU|MQTT|NLP|RTOS|SQL|HTML|HTTP|SSH|PCB$)/.test(upper)) {
    return upper === "PCB" ? "a" : "an";
  }
  return /^[aeiou]/i.test(firstWord) ? "an" : "a";
}

export function HeroSection({ settings }: { settings: SiteSettingsItem }) {
  const roles = useMemo(
    () =>
      settings.typingRoles && settings.typingRoles.length > 0
        ? settings.typingRoles
        : DEFAULT_TYPING_ROLES,
    [settings.typingRoles]
  );

  const [article, setArticle] = useState<"a" | "an">(() =>
    getIndefiniteArticle(roles[0] || "")
  );

  const typingSequence = useMemo(() => {
    const seq: Array<string | number | (() => void)> = [];
    roles.forEach((role) => {
      const nextArticle = getIndefiniteArticle(role);
      seq.push(() => setArticle(nextArticle), role, 2000);
    });
    return seq;
  }, [roles]);

  const { href: cvHref, isProxied: cvIsProxied } = getCvLinkProps(settings.cvUrl);

  return (
    <section
      id="hero"
      style={{
        position: "relative",
        minHeight: "94vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        background: "#0b1120",
        paddingTop: 84,
      }}
    >
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          backgroundImage:
            "radial-gradient(circle, rgba(59,130,246,0.08) 1px, transparent 1px)",
          backgroundSize: "32px 32px",
        }}
      />
      <div
        style={{
          position: "absolute",
          top: -140,
          left: -140,
          width: 520,
          height: 520,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(59,130,246,0.22) 0%, transparent 70%)",
          filter: "blur(60px)",
          pointerEvents: "none",
        }}
      />
      <div
        style={{
          position: "absolute",
          bottom: -100,
          right: -100,
          width: 520,
          height: 520,
          borderRadius: "50%",
          background:
            "radial-gradient(circle, rgba(99,102,241,0.2) 0%, transparent 70%)",
          filter: "blur(60px)",
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          position: "relative",
          zIndex: 10,
          maxWidth: 1152,
          width: "100%",
          margin: "0 auto",
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 48,
          padding: "56px 24px 72px",
          flexWrap: "wrap",
        }}
      >
        <div
          style={{
            flex: "1 1 520px",
            minWidth: 280,
            display: "flex",
            flexDirection: "column",
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55 }}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              borderRadius: 999,
              border: "1px solid rgba(59,130,246,0.4)",
              background: "rgba(59,130,246,0.09)",
              color: "#60a5fa",
              padding: "8px 16px",
              fontSize: 11,
              fontWeight: 700,
              letterSpacing: "0.09em",
              textTransform: "uppercase",
              marginBottom: 22,
              width: "fit-content",
            }}
          >
            <span
              style={{
                width: 8,
                height: 8,
                borderRadius: "50%",
                background: "#3b82f6",
                boxShadow: "0 0 10px #3b82f6",
                flexShrink: 0,
              }}
            />
            <span>{settings.statusBadge}</span>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.08 }}
            style={{
              fontSize: 18,
              fontWeight: 500,
              color: "#94a3b8",
              marginBottom: 6,
            }}
          >
            Hello, I&apos;m
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.16 }}
            style={{
              fontSize: "clamp(38px, 5.6vw, 68px)",
              fontWeight: 900,
              lineHeight: 1.06,
              letterSpacing: "-0.025em",
              marginBottom: 18,
              background:
                "linear-gradient(135deg, #ffffff 0%, #e2e8f0 55%, #94a3b8 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            {settings.fullName}
          </motion.h1>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.28 }}
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: 10,
              fontSize: "clamp(19px, 2.8vw, 28px)",
              fontWeight: 700,
              marginBottom: 22,
              minHeight: 42,
            }}
          >
            <span
              style={{
                color: "#94a3b8",
                display: "inline-flex",
                alignItems: "baseline",
              }}
            >
              <span>I&apos;m a</span>
              <motion.span
                initial={false}
                animate={{
                  opacity: article === "an" ? 1 : 0,
                  maxWidth: article === "an" ? "1.1ch" : "0ch",
                }}
                transition={{ duration: 0.28, ease: "easeInOut" }}
                style={{
                  display: "inline-block",
                  overflow: "hidden",
                  verticalAlign: "bottom",
                  whiteSpace: "nowrap",
                }}
                aria-hidden={article !== "an"}
              >
                n
              </motion.span>
            </span>
            <span style={GRAD_TEXT}>
              <TypeAnimation
                sequence={typingSequence}
                wrapper="span"
                speed={50}
                repeat={Infinity}
                cursor={true}
              />
            </span>
          </motion.div>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.4 }}
            style={{
              maxWidth: 560,
              fontSize: 16,
              lineHeight: 1.75,
              color: "#94a3b8",
              marginBottom: 32,
            }}
          >
            {settings.heroIntro}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.52 }}
            style={{ display: "flex", flexWrap: "wrap", gap: 12 }}
          >
            <motion.a
              href="#projects"
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.97 }}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                background: GRAD,
                color: "#ffffff",
                fontWeight: 600,
                fontSize: 14,
                padding: "13px 26px",
                borderRadius: 12,
                textDecoration: "none",
                boxShadow: "0 8px 24px rgba(59,130,246,0.35)",
              }}
            >
              <span>Explore Projects</span>
              <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </motion.a>

            <motion.a
              href={cvHref}
              target={cvIsProxied ? undefined : "_blank"}
              rel={cvIsProxied ? undefined : "noopener noreferrer"}
              download="Yasiru_Wanniarachchi_CV.pdf"
              onClick={() => trackEvent("cv_download", "Hero Download CV")}
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.97 }}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                border: "1px solid rgba(59,130,246,0.5)",
                background: "rgba(59,130,246,0.1)",
                color: "#93c5fd",
                fontWeight: 600,
                fontSize: 14,
                padding: "13px 24px",
                borderRadius: 12,
                textDecoration: "none",
              }}
            >
              <svg width="15" height="15" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              <span>Download CV</span>
            </motion.a>

            <motion.a
              href="#contact"
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.97 }}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                border: "1px solid rgba(30,58,95,0.9)",
                background: "rgba(17,24,39,0.55)",
                color: "#cbd5e1",
                fontWeight: 600,
                fontSize: 14,
                padding: "13px 24px",
                borderRadius: 12,
                textDecoration: "none",
              }}
            >
              <span>Get In Touch</span>
            </motion.a>
          </motion.div>
        </div>

        {/* Right: Profile Photo */}
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.75, delay: 0.25, ease: "easeOut" }}
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: "min(360px, 84vw)",
            height: "min(360px, 84vw)",
            margin: "0 auto",
          }}
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 26, repeat: Infinity, ease: "linear" }}
            style={{
              position: "absolute",
              inset: -14,
              borderRadius: "50%",
              border: "1px dashed rgba(59,130,246,0.32)",
              pointerEvents: "none",
            }}
          />
          <motion.div
            animate={{ rotate: -360 }}
            transition={{ duration: 34, repeat: Infinity, ease: "linear" }}
            style={{
              position: "absolute",
              inset: 10,
              borderRadius: "50%",
              border: "1px dashed rgba(99,102,241,0.28)",
              pointerEvents: "none",
            }}
          />
          <div
            style={{
              position: "absolute",
              inset: 16,
              borderRadius: "50%",
              background:
                "radial-gradient(circle, rgba(59,130,246,0.26) 0%, rgba(99,102,241,0.12) 60%, transparent 100%)",
              filter: "blur(28px)",
              pointerEvents: "none",
            }}
          />

          <motion.div
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
            style={{
              position: "relative",
              zIndex: 10,
              width: "78%",
              height: "78%",
              borderRadius: "50%",
              overflow: "hidden",
              border: "2px solid rgba(59,130,246,0.48)",
              boxShadow:
                "0 0 50px rgba(59,130,246,0.26), 0 0 95px rgba(99,102,241,0.16)",
              background: "linear-gradient(135deg, #111827 0%, #0b1120 100%)",
            }}
          >
            <img
              src="/profile.png"
              alt={`${settings.fullName} - Physics & Electronics Engineer`}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "center top",
                display: "block",
              }}
            />
          </motion.div>

          {settings.heroBadge && (
            <motion.div
              animate={{ y: [0, -6, 0] }}
              transition={{ duration: 3.2, repeat: Infinity, ease: "easeInOut" }}
              style={{
                position: "absolute",
                bottom: 18,
                right: -6,
                zIndex: 20,
                background: "rgba(17, 24, 39, 0.94)",
                backdropFilter: "blur(10px)",
                border: "1px solid rgba(59,130,246,0.45)",
                borderRadius: 14,
                padding: "10px 15px",
                fontSize: 12,
                fontWeight: 700,
                color: "#93c5fd",
                boxShadow: "0 10px 26px rgba(0,0,0,0.5)",
                whiteSpace: "nowrap",
                display: "flex",
                alignItems: "center",
                gap: 8,
              }}
            >
              <span style={{ fontSize: 15 }}>🏆</span>
              <span>{settings.heroBadge}</span>
            </motion.div>
          )}
        </motion.div>
      </div>
    </section>
  );
}

// ─── 3. Quick Stats Strip (4 Cards) ──────────────────────────────────────────

export function QuickStatsStrip({
  settings,
  projectsCount,
  skillCategoriesCount,
  awardsCount,
}: {
  settings: SiteSettingsItem;
  projectsCount: number;
  skillCategoriesCount: number;
  awardsCount: number;
}) {
  const resolveValue = (
    source?: "projects" | "skillCategories" | "awards" | "none",
    fallback?: string
  ) => {
    if (source === "projects") return String(projectsCount);
    if (source === "skillCategories") return String(skillCategoriesCount);
    if (source === "awards") return `${awardsCount}×`;
    return fallback || "0";
  };

  return (
    <section style={{ padding: "36px 0 64px", background: "#0b1120" }}>
      <div style={{ maxWidth: 1152, margin: "0 auto", padding: "0 24px" }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
            gap: 20,
          }}
        >
          {(settings.statsCards || []).map((stat, i) => (
            <motion.div
              key={stat.id || stat.label}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45, delay: i * 0.08 }}
              whileHover={{ y: -4 }}
              style={{
                ...CARD_STYLE,
                borderRadius: 20,
                padding: "26px 22px",
                textAlign: "center",
                boxShadow: "0 8px 24px rgba(0,0,0,0.28)",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
              }}
            >
              <div style={{ fontSize: 30, marginBottom: 10 }}>{stat.icon}</div>
              <div
                style={{
                  fontSize: 40,
                  fontWeight: 900,
                  lineHeight: 1.1,
                  marginBottom: 6,
                  ...GRAD_TEXT,
                }}
              >
                {resolveValue(stat.dynamicSource, stat.value)}
              </div>
              <p
                style={{
                  fontSize: 14,
                  fontWeight: 700,
                  color: "#f1f5f9",
                  margin: "0 0 6px",
                }}
              >
                {stat.label}
              </p>
              <p
                style={{
                  fontSize: 12,
                  color: "#94a3b8",
                  margin: 0,
                  lineHeight: 1.5,
                }}
              >
                {stat.subtext}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── 4. About Me Section (#about) ────────────────────────────────────────────

export function AboutSection({ settings }: { settings: SiteSettingsItem }) {
  const chipIcons = ["📍", "🎓", "⚡", "🛰️", "🔧"];

  return (
    <section
      id="about"
      style={{
        padding: "88px 24px",
        background: "#080d1a",
        borderTop: "1px solid rgba(30, 58, 95, 0.4)",
        borderBottom: "1px solid rgba(30, 58, 95, 0.4)",
      }}
    >
      <div style={{ maxWidth: 960, margin: "0 auto" }}>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55 }}
          style={{ textAlign: "center", marginBottom: 36 }}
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
            Engineering Profile
          </p>
          <h2
            style={{
              fontSize: "clamp(30px, 4.5vw, 46px)",
              fontWeight: 900,
              color: "#ffffff",
              margin: 0,
            }}
          >
            About <span style={GRAD_TEXT}>Me</span>
          </h2>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.55, delay: 0.1 }}
          style={{
            background:
              "linear-gradient(145deg, rgba(17, 24, 39, 0.95) 0%, rgba(15, 23, 42, 0.9) 100%)",
            border: "1px solid rgba(59, 130, 246, 0.3)",
            borderRadius: 24,
            padding: "clamp(24px, 4vw, 42px)",
            boxShadow:
              "0 14px 40px rgba(0, 0, 0, 0.35), 0 0 36px rgba(59, 130, 246, 0.08)",
          }}
        >
          <p
            style={{
              fontSize: 16,
              lineHeight: 1.9,
              color: "#cbd5e1",
              margin: "0 0 28px",
              whiteSpace: "pre-line",
            }}
          >
            {settings.aboutText}
          </p>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
            {(settings.aboutChips || []).map((chip, idx) => (
              <span
                key={chip}
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  background: "rgba(11, 17, 32, 0.85)",
                  border: "1px solid rgba(59, 130, 246, 0.35)",
                  borderRadius: 999,
                  padding: "8px 16px",
                  fontSize: 13,
                  fontWeight: 600,
                  color: "#93c5fd",
                }}
              >
                <span>{chipIcons[idx % chipIcons.length]}</span>
                <span>{chip}</span>
              </span>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
