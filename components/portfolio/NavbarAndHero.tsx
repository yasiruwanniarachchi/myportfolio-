"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { TypeAnimation } from "react-type-animation";
import { PROFILE_DATA } from "@/src/data/portfolioData";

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

// ─── 1. Sticky Navbar ────────────────────────────────────────────────────────

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", fn);
    return () => window.removeEventListener("scroll", fn);
  }, []);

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
        {/* Left: Brand Logo */}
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
          {PROFILE_DATA.brandLogo}
        </motion.a>

        {/* Center: Desktop Navigation Links */}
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

        {/* Right: Download CV + Compact Let's Talk CTA */}
        <div className="hidden md:flex items-center gap-3">
          <a
            href={PROFILE_DATA.cvPath}
            target="_blank"
            rel="noopener noreferrer"
            download={PROFILE_DATA.cvDownloadName}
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

        {/* Mobile Menu Toggle */}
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

      {/* Mobile Drawer */}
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
                  href={PROFILE_DATA.cvPath}
                  target="_blank"
                  rel="noopener noreferrer"
                  download={PROFILE_DATA.cvDownloadName}
                  onClick={() => setMobileOpen(false)}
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

export function HeroSection() {
  const typingSequence: Array<string | number> = [];
  PROFILE_DATA.typingRoles.forEach((role) => {
    typingSequence.push(role, 2000);
  });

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
      {/* Background dot pattern */}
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

      {/* Ambient background glows */}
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

      {/* Two-Column Hero Content */}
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
        {/* Left: Intro */}
        <div
          style={{
            flex: "1 1 520px",
            minWidth: 280,
            display: "flex",
            flexDirection: "column",
          }}
        >
          {/* Status Badge */}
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
            <span>{PROFILE_DATA.statusBadge}</span>
          </motion.div>

          {/* Greeting */}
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

          {/* Full Name */}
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
            {PROFILE_DATA.fullName}
          </motion.h1>

          {/* Typing Role Title */}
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
            <span style={{ color: "#94a3b8" }}>I&apos;m an</span>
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

          {/* Short 2-line Intro */}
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
            {PROFILE_DATA.heroIntro}
          </motion.p>

          {/* 3 Hero Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.52 }}
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 12,
            }}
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
              href={PROFILE_DATA.cvPath}
              target="_blank"
              rel="noopener noreferrer"
              download={PROFILE_DATA.cvDownloadName}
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

        {/* Right: Profile Photo Showcase */}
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
          {/* Outer rotating dashed ring */}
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

          {/* Inner counter-rotating ring */}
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

          {/* Radial soft glow */}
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

          {/* Profile Circle Frame */}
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
              alt="Yasiru Wanniarachchi - Embedded, IoT & Software Engineer"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                objectPosition: "center top",
                display: "block",
              }}
            />
          </motion.div>

          {/* Clean Achievement Floating Badge (Replaced 5+ Years Exp.) */}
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
            <span>{PROFILE_DATA.heroBadge}</span>
          </motion.div>
        </motion.div>
      </div>

      {/* Scroll Indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
        style={{
          position: "absolute",
          bottom: 20,
          left: "50%",
          transform: "translateX(-50%)",
        }}
      >
        <motion.div
          animate={{ y: [0, 7, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 3,
            color: "#475569",
          }}
        >
          <span style={{ fontSize: 10, letterSpacing: "0.15em", textTransform: "uppercase" }}>
            Scroll
          </span>
          <svg width="15" height="15" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </motion.div>
      </motion.div>
    </section>
  );
}

// ─── 3. Quick Stats Strip (4 Cards) ──────────────────────────────────────────

export function QuickStatsStrip({ projectsCount }: { projectsCount: number }) {
  const stats = [
    {
      value: String(projectsCount),
      label: "Published Projects",
      subtext: "Live from MongoDB Portfolio",
      icon: "🚀",
    },
    {
      value: "3×",
      label: "National & Uni Awards",
      subtext: "Battle Bot · SLIIT Drone · NOVA Physics",
      icon: "🏆",
    },
    {
      value: "6",
      label: "Core Tech Disciplines",
      subtext: "Embedded · PCB · 3D · Cloud · Sec · Creative",
      icon: "🛠️",
    },
    {
      value: "4+",
      label: "Field Deployments",
      subtext: "Bibila · Sewanagala · Lakdanavi · Nugegoda",
      icon: "📡",
    },
  ];

  return (
    <section
      style={{
        padding: "36px 0 64px",
        background: "#0b1120",
      }}
    >
      <div style={{ maxWidth: 1152, margin: "0 auto", padding: "0 24px" }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(230px, 1fr))",
            gap: 20,
          }}
        >
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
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
                {stat.value}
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

export function AboutSection() {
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
            }}
          >
            {PROFILE_DATA.aboutCopy}
          </p>

          {/* 3 Subtle Info Chips */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
            {PROFILE_DATA.aboutChips.map((chip) => (
              <span
                key={chip.label}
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
                <span>{chip.icon}</span>
                <span>{chip.label}</span>
              </span>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
