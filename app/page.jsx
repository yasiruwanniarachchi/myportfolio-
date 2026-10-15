"use client";

import { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { TypeAnimation } from "react-type-animation";
import toast from "react-hot-toast";
import Image from "next/image";
import CustomCursor from "@/components/CustomCursor";
import ChatWidget from "@/components/ChatWidget";

// ─── Constants ────────────────────────────────────────────────────────────────

const CATEGORIES = [
  "All",
  "Electronics & IoT",
  "Software/System",
  "Graphic Designing",
  "Video Design",
  "PCB Design",
  "3D Design",
  "Audio Design",
  "Cybersecurity",
];

const GRAD = "linear-gradient(135deg, #3b82f6, #6366f1)";
const GRAD_TEXT = {
  background: GRAD,
  WebkitBackgroundClip: "text",
  WebkitTextFillColor: "transparent",
  backgroundClip: "text",
};
const CARD_STYLE = {
  background: "#111827",
  border: "1px solid rgba(30,58,95,0.6)",
};

// ─── Navbar ───────────────────────────────────────────────────────────────────

function Navbar() {
  const [scrolled, setScrolled] = useState(false);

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
        background: scrolled ? "rgba(11, 17, 32, 0.94)" : "rgba(11, 17, 32, 0.8)",
        backdropFilter: "blur(16px)",
        borderBottom: scrolled ? "1px solid rgba(30, 58, 95, 0.6)" : "1px solid rgba(30, 58, 95, 0.3)",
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
          padding: "16px 24px",
        }}
      >
        {/* Brand */}
        <motion.a
          href="#about"
          whileHover={{ scale: 1.05 }}
          style={{
            fontSize: 22,
            fontWeight: 800,
            textDecoration: "none",
            letterSpacing: "-0.02em",
            ...GRAD_TEXT,
          }}
        >
          &lt;YASHUU /&gt;
        </motion.a>

        {/* Links */}
        <div style={{ display: "flex", alignItems: "center", gap: 32 }}>
          {[
            { label: "About", href: "#about" },
            { label: "Projects", href: "#projects" },
            { label: "Skills", href: "#skills" },
          ].map((item) => (
            <a
              key={item.label}
              href={item.href}
              style={{
                fontSize: 14,
                fontWeight: 500,
                color: "#94a3b8",
                textDecoration: "none",
                transition: "color 0.2s ease",
              }}
              onMouseEnter={(e) => (e.target.style.color = "#60a5fa")}
              onMouseLeave={(e) => (e.target.style.color = "#94a3b8")}
            >
              {item.label}
            </a>
          ))}
          <a
            href="#contact"
            style={{
              background: GRAD,
              color: "#ffffff",
              fontWeight: 600,
              fontSize: 13,
              padding: "8px 20px",
              borderRadius: 10,
              textDecoration: "none",
              boxShadow: "0 4px 16px rgba(59, 130, 246, 0.35)",
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            <span>Let&apos;s Talk</span>
            <span style={{ fontSize: 12 }}>💬</span>
          </a>
        </div>
      </div>
    </motion.nav>
  );
}

// ─── Hero Section ─────────────────────────────────────────────────────────────

function HeroSection({ projectsCount = 0 }) {
  return (
    <section
      id="about"
      style={{
        position: "relative",
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        overflow: "hidden",
        background: "#0b1120",
        paddingTop: 80,
      }}
    >
      {/* Background dot pattern */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          backgroundImage: "radial-gradient(circle, rgba(59,130,246,0.08) 1px, transparent 1px)",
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
          background: "radial-gradient(circle, rgba(59,130,246,0.22) 0%, transparent 70%)",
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
          background: "radial-gradient(circle, rgba(99,102,241,0.2) 0%, transparent 70%)",
          filter: "blur(60px)",
          pointerEvents: "none",
        }}
      />

      {/* ── Two-Column Layout ── */}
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
          padding: "60px 24px",
          flexWrap: "wrap",
        }}
      >
        {/* Left: Introduction */}
        <div style={{ flex: "1 1 500px", minWidth: 320, display: "flex", flexDirection: "column" }}>
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 8,
              borderRadius: 999,
              border: "1px solid rgba(59,130,246,0.4)",
              background: "rgba(59,130,246,0.08)",
              color: "#60a5fa",
              padding: "8px 16px",
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: "0.1em",
              textTransform: "uppercase",
              marginBottom: 24,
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
              }}
            />
            Available for Engineering Projects
          </motion.div>

          {/* Greeting */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            style={{
              fontSize: 20,
              fontWeight: 400,
              color: "#94a3b8",
              marginBottom: 8,
              letterSpacing: "0.02em",
            }}
          >
            Hello, I&apos;m
          </motion.p>

          {/* Name */}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            style={{
              fontSize: "clamp(52px, 7vw, 84px)",
              fontWeight: 900,
              lineHeight: 1.05,
              marginBottom: 20,
              background: "linear-gradient(135deg, #ffffff 0%, #cbd5e1 50%, #94a3b8 100%)",
              WebkitBackgroundClip: "text",
              WebkitTextFillColor: "transparent",
              backgroundClip: "text",
            }}
          >
            Yasiru
          </motion.h1>

          {/* Type Animation Role */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.35 }}
            style={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              gap: 10,
              fontSize: "clamp(20px, 3.2vw, 30px)",
              fontWeight: 700,
              marginBottom: 24,
              minHeight: 45,
            }}
          >
            <span style={{ color: "#94a3b8" }}>I&apos;m a</span>
            <span style={GRAD_TEXT}>
              <TypeAnimation
                sequence={[
                  "Hardware Engineer", 2000,
                  "IoT Developer",     2000,
                  "Software Engineer", 2000,
                  "PCB Designer",      2000,
                  "3D Designer",       2000,
                ]}
                wrapper="span"
                speed={50}
                repeat={Infinity}
                cursor={true}
              />
            </span>
          </motion.div>

          {/* Bio description */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
            style={{
              maxWidth: 540,
              fontSize: 16,
              lineHeight: 1.8,
              color: "#94a3b8",
              marginBottom: 36,
            }}
          >
            I bridge the gap between hardware and software — designing intelligent
            IoT systems, crafting precision custom PCBs, building scalable software,
            and engineering production-ready 3D models. From schematic to silicon,
            circuits to cloud.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.65 }}
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: 16,
              marginBottom: 36,
            }}
          >
            <motion.a
              href="#projects"
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.97 }}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 10,
                background: GRAD,
                color: "#ffffff",
                fontWeight: 600,
                fontSize: 15,
                padding: "14px 32px",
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
              href="#contact"
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.97 }}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 10,
                border: "1px solid rgba(30,58,95,0.9)",
                background: "rgba(17,24,39,0.5)",
                color: "#cbd5e1",
                fontWeight: 600,
                fontSize: 15,
                padding: "14px 32px",
                borderRadius: 12,
                textDecoration: "none",
                transition: "all 0.2s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "#3b82f6";
                e.currentTarget.style.color = "#60a5fa";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "rgba(30,58,95,0.9)";
                e.currentTarget.style.color = "#cbd5e1";
              }}
            >
              <span>Get In Touch</span>
            </motion.a>
          </motion.div>

          {/* Tech discipline pills */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.9 }}
            style={{ display: "flex", flexWrap: "wrap", gap: 10 }}
          >
            {["Hardware & Embedded", "IoT Cloud", "PCB Design", "3D CAD", "Full-Stack Dev", "Cybersecurity"].map((tech) => (
              <span
                key={tech}
                style={{
                  background: "rgba(17,24,39,0.8)",
                  border: "1px solid rgba(30,58,95,0.8)",
                  borderRadius: 8,
                  padding: "6px 14px",
                  fontSize: 12,
                  fontWeight: 500,
                  color: "#94a3b8",
                }}
              >
                {tech}
              </span>
            ))}
          </motion.div>
        </div>

        {/* Right: Profile Image Showcase */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
          style={{
            position: "relative",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 380,
            height: 380,
            margin: "0 auto",
          }}
        >
          {/* Outer rotating dashed ring */}
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 24, repeat: Infinity, ease: "linear" }}
            style={{
              position: "absolute",
              width: 410,
              height: 410,
              borderRadius: "50%",
              border: "1px dashed rgba(59,130,246,0.3)",
              pointerEvents: "none",
            }}
          />

          {/* Inner counter-rotating ring */}
          <motion.div
            animate={{ rotate: -360 }}
            transition={{ duration: 32, repeat: Infinity, ease: "linear" }}
            style={{
              position: "absolute",
              width: 350,
              height: 350,
              borderRadius: "50%",
              border: "1px dashed rgba(99,102,241,0.25)",
              pointerEvents: "none",
            }}
          />

          {/* Radial soft glow */}
          <div
            style={{
              position: "absolute",
              width: 340,
              height: 340,
              borderRadius: "50%",
              background: "radial-gradient(circle, rgba(59,130,246,0.25) 0%, rgba(99,102,241,0.12) 60%, transparent 100%)",
              filter: "blur(28px)",
              pointerEvents: "none",
            }}
          />

          {/* Profile Circle Frame */}
          <motion.div
            animate={{ y: [0, -12, 0] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
            style={{
              position: "relative",
              zIndex: 10,
              width: 290,
              height: 290,
              borderRadius: "50%",
              overflow: "hidden",
              border: "2px solid rgba(59,130,246,0.45)",
              boxShadow: "0 0 50px rgba(59,130,246,0.25), 0 0 100px rgba(99,102,241,0.15)",
              background: "linear-gradient(135deg, #111827 0%, #0b1120 100%)",
            }}
          >
            {/* Inner image container */}
            <div style={{ position: "relative", width: "100%", height: "100%" }}>
              <img
                src="/profile.png"
                alt="Yasiru - Multidisciplinary Engineer"
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                  objectPosition: "center top",
                  display: "block",
                }}
              />
            </div>
          </motion.div>

          {/* Floating Badge 1 - Top Right */}
          <motion.div
            animate={{ y: [0, -6, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            style={{
              position: "absolute",
              top: 24,
              right: -16,
              zIndex: 20,
              background: "#111827",
              border: "1px solid rgba(59,130,246,0.4)",
              borderRadius: 14,
              padding: "10px 16px",
              fontSize: 13,
              fontWeight: 700,
              color: "#60a5fa",
              boxShadow: "0 8px 24px rgba(0,0,0,0.5)",
              whiteSpace: "nowrap",
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <span style={{ fontSize: 16 }}>⚡</span>
            <span>5+ Years Exp.</span>
          </motion.div>

          {/* Floating Badge 2 - Bottom Left */}
          <motion.div
            animate={{ y: [0, 6, 0] }}
            transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
            style={{
              position: "absolute",
              bottom: 24,
              left: -16,
              zIndex: 20,
              background: "#111827",
              border: "1px solid rgba(99,102,241,0.4)",
              borderRadius: 14,
              padding: "10px 16px",
              fontSize: 13,
              fontWeight: 700,
              color: "#a5b4fc",
              boxShadow: "0 8px 24px rgba(0,0,0,0.5)",
              whiteSpace: "nowrap",
              display: "flex",
              alignItems: "center",
              gap: 8,
            }}
          >
            <span style={{ fontSize: 16 }}>🚀</span>
            <span>{projectsCount > 0 ? `${projectsCount} Project${projectsCount !== 1 ? "s" : ""}` : "0 Projects"}</span>
          </motion.div>
        </motion.div>
      </div>

      {/* Scroll Indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.4 }}
        style={{
          position: "absolute",
          bottom: 24,
          left: "50%",
          transform: "translateX(-50%)",
        }}
      >
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 4,
            color: "#475569",
          }}
        >
          <span style={{ fontSize: 11, letterSpacing: "0.15em", textTransform: "uppercase" }}>Scroll</span>
          <svg width="16" height="16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </motion.div>
      </motion.div>
    </section>
  );
}

// ─── Stats Section ────────────────────────────────────────────────────────────

function StatsSection({ projectsCount = 0 }) {
  const dynamicStats = [
    { value: "5+", label: "Years Experience", icon: "⚡" },
    { value: projectsCount > 0 ? `${projectsCount}+` : "0", label: "Projects Completed", icon: "🚀" },
    { value: "8+", label: "Disciplines Mastered", icon: "🛠️" },
    { value: "100%", label: "Passion Driven", icon: "🔥" },
  ];

  return (
    <section style={{ padding: "64px 0", background: "#0b1120" }}>
      <div style={{ maxWidth: 1152, margin: "0 auto", padding: "0 24px" }}>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
            gap: 20,
          }}
        >
          {dynamicStats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              whileHover={{ y: -4, scale: 1.02 }}
              style={{
                ...CARD_STYLE,
                borderRadius: 20,
                padding: "28px 24px",
                textAlign: "center",
                position: "relative",
                overflow: "hidden",
                boxShadow: "0 8px 24px rgba(0,0,0,0.25)",
              }}
            >
              <div style={{ fontSize: 36, marginBottom: 12 }}>{stat.icon}</div>
              <div style={{ fontSize: 44, fontWeight: 900, marginBottom: 6, ...GRAD_TEXT }}>
                {stat.value}
              </div>
              <p style={{ fontSize: 14, fontWeight: 500, color: "#94a3b8", margin: 0 }}>
                {stat.label}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── Project Detail Modal (Multi-Image Carousel 1, 2, 3... & Full Specs) ──────

function ProjectDetailModal({ project, onClose }) {
  const images = (project.images && project.images.length > 0)
    ? [...project.images].sort((a, b) => (a.order || 0) - (b.order || 0))
    : [{ url: project.imageUrl, order: 1, caption: project.title }];

  const [activeImageIdx, setActiveImageIdx] = useState(0);

  // Keyboard navigation: Escape to close, arrows to cycle photos
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft") setActiveImageIdx((prev) => (prev > 0 ? prev - 1 : images.length - 1));
      if (e.key === "ArrowRight") setActiveImageIdx((prev) => (prev < images.length - 1 ? prev + 1 : 0));
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [images.length, onClose]);

  const activeImage = images[activeImageIdx] || images[0];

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
          background: "rgba(3, 7, 18, 0.85)",
          backdropFilter: "blur(14px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "20px 16px",
          overflowY: "auto",
        }}
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 20 }}
          transition={{ duration: 0.3, ease: "easeOut" }}
          onClick={(e) => e.stopPropagation()}
          style={{
            width: "100%",
            maxWidth: 880,
            maxHeight: "92vh",
            background: "#0f172a",
            border: "1px solid rgba(59, 130, 246, 0.4)",
            borderRadius: 24,
            boxShadow: "0 25px 70px rgba(0, 0, 0, 0.8), 0 0 50px rgba(59, 130, 246, 0.15)",
            overflowY: "auto",
            display: "flex",
            flexDirection: "column",
            position: "relative",
          }}
        >
          {/* Close Button */}
          <button
            onClick={onClose}
            aria-label="Close"
            style={{
              position: "absolute",
              top: 18,
              right: 18,
              zIndex: 30,
              width: 38,
              height: 38,
              borderRadius: "50%",
              background: "rgba(15, 23, 42, 0.85)",
              border: "1px solid rgba(255, 255, 255, 0.2)",
              color: "#ffffff",
              fontSize: 16,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backdropFilter: "blur(8px)",
              transition: "transform 0.2s, background 0.2s",
            }}
            onMouseEnter={(e) => (e.currentTarget.style.transform = "scale(1.1)")}
            onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
          >
            ✕
          </button>

          {/* ── Main Gallery Carousel Section ── */}
          <div style={{ position: "relative", width: "100%", background: "#080c16", borderBottom: "1px solid rgba(30, 58, 95, 0.6)" }}>
            {/* Primary Display Image */}
            <div
              style={{
                position: "relative",
                width: "100%",
                height: "clamp(260px, 45vh, 460px)",
                overflow: "hidden",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <img
                src={activeImage.url}
                alt={activeImage.caption || project.title}
                style={{
                  width: "100%",
                  height: "100%",
                  objectFit: "contain",
                  background: "#080c16",
                  transition: "opacity 0.2s ease",
                }}
              />

              {/* Prev / Next Buttons if multiple images */}
              {images.length > 1 && (
                <>
                  <button
                    onClick={() => setActiveImageIdx((p) => (p > 0 ? p - 1 : images.length - 1))}
                    style={{
                      position: "absolute",
                      left: 16,
                      top: "50%",
                      transform: "translateY(-50%)",
                      width: 44,
                      height: 44,
                      borderRadius: "50%",
                      background: "rgba(15, 23, 42, 0.85)",
                      border: "1px solid rgba(59, 130, 246, 0.4)",
                      color: "#ffffff",
                      fontSize: 18,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      backdropFilter: "blur(10px)",
                    }}
                  >
                    ←
                  </button>

                  <button
                    onClick={() => setActiveImageIdx((p) => (p < images.length - 1 ? p + 1 : 0))}
                    style={{
                      position: "absolute",
                      right: 16,
                      top: "50%",
                      transform: "translateY(-50%)",
                      width: 44,
                      height: 44,
                      borderRadius: "50%",
                      background: "rgba(15, 23, 42, 0.85)",
                      border: "1px solid rgba(59, 130, 246, 0.4)",
                      color: "#ffffff",
                      fontSize: 18,
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      backdropFilter: "blur(10px)",
                    }}
                  >
                    →
                  </button>
                </>
              )}

              {/* Photo Counter Badge */}
              <div
                style={{
                  position: "absolute",
                  bottom: 14,
                  left: 16,
                  background: "rgba(11, 17, 32, 0.85)",
                  backdropFilter: "blur(8px)",
                  border: "1px solid rgba(59, 130, 246, 0.3)",
                  borderRadius: 999,
                  padding: "5px 14px",
                  fontSize: 12,
                  fontWeight: 700,
                  color: "#60a5fa",
                  display: "flex",
                  alignItems: "center",
                  gap: 6,
                }}
              >
                <span>📸 Photo {activeImageIdx + 1} of {images.length}</span>
                {activeImage.caption && <span style={{ color: "#94a3b8" }}>• {activeImage.caption}</span>}
              </div>
            </div>

            {/* Thumbnails Row (Numbered 1, 2, 3...) */}
            {images.length > 1 && (
              <div
                style={{
                  display: "flex",
                  gap: 10,
                  padding: "12px 18px",
                  overflowX: "auto",
                  background: "rgba(11, 17, 32, 0.95)",
                  borderTop: "1px solid rgba(30, 58, 95, 0.4)",
                }}
              >
                {images.map((img, idx) => (
                  <button
                    key={img.url + idx}
                    onClick={() => setActiveImageIdx(idx)}
                    style={{
                      position: "relative",
                      width: 72,
                      height: 50,
                      borderRadius: 10,
                      overflow: "hidden",
                      border: idx === activeImageIdx
                        ? "2px solid #3b82f6"
                        : "1px solid rgba(255, 255, 255, 0.15)",
                      padding: 0,
                      cursor: "pointer",
                      flexShrink: 0,
                      background: "#0b1120",
                      opacity: idx === activeImageIdx ? 1 : 0.65,
                      transition: "all 0.2s ease",
                    }}
                  >
                    <img
                      src={img.url}
                      alt={`Thumb ${idx + 1}`}
                      style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                    <span
                      style={{
                        position: "absolute",
                        bottom: 2,
                        right: 2,
                        background: "rgba(0,0,0,0.8)",
                        color: "#ffffff",
                        fontSize: 10,
                        fontWeight: 800,
                        padding: "1px 5px",
                        borderRadius: 4,
                      }}
                    >
                      {idx + 1}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* ── Project Details & Detailed Engineering Specs ── */}
          <div style={{ padding: "32px 30px 40px" }}>
            {/* Category & Badge */}
            <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 10, marginBottom: 14 }}>
              <span
                style={{
                  background: "rgba(59, 130, 246, 0.18)",
                  border: "1px solid rgba(59, 130, 246, 0.4)",
                  color: "#60a5fa",
                  borderRadius: 999,
                  padding: "6px 16px",
                  fontSize: 12,
                  fontWeight: 700,
                  textTransform: "uppercase",
                  letterSpacing: "0.08em",
                }}
              >
                {project.category}
              </span>

              {project.createdAt && (
                <span style={{ fontSize: 13, color: "#64748b" }}>
                  Published: {new Date(project.createdAt).toLocaleDateString("en-US", { month: "short", year: "numeric" })}
                </span>
              )}
            </div>

            {/* Project Title */}
            <h2
              style={{
                fontSize: "clamp(24px, 4vw, 32px)",
                fontWeight: 900,
                color: "#ffffff",
                marginBottom: 16,
                lineHeight: 1.3,
              }}
            >
              {project.title}
            </h2>

            {/* Tags Pills */}
            {project.tags && project.tags.length > 0 && (
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 24 }}>
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    style={{
                      background: "rgba(255, 255, 255, 0.06)",
                      border: "1px solid rgba(255, 255, 255, 0.12)",
                      borderRadius: 8,
                      padding: "4px 12px",
                      fontSize: 12,
                      fontWeight: 600,
                      color: "#cbd5e1",
                    }}
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            {/* Short Summary Callout */}
            <div
              style={{
                background: "rgba(11, 17, 32, 0.7)",
                borderLeft: "3px solid #3b82f6",
                borderRadius: "0 14px 14px 0",
                padding: "16px 20px",
                marginBottom: 28,
              }}
            >
              <p style={{ margin: 0, fontSize: 15, color: "#cbd5e1", lineHeight: 1.7, fontStyle: "italic" }}>
                &ldquo;{project.description}&rdquo;
              </p>
            </div>

            {/* In-Depth Engineering Overview (Loku Wistharayak) */}
            <div style={{ marginBottom: 32 }}>
              <h3
                style={{
                  fontSize: 18,
                  fontWeight: 800,
                  color: "#ffffff",
                  marginBottom: 14,
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <span>🛠️</span>
                <span>Engineering Architecture &amp; Technical Breakdown</span>
              </h3>
              <div
                style={{
                  fontSize: 15,
                  lineHeight: 1.8,
                  color: "#94a3b8",
                  whiteSpace: "pre-line",
                }}
              >
                {project.detailedDescription || project.description}
              </div>
            </div>

            {/* Action buttons */}
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 14,
                paddingTop: 20,
                borderTop: "1px solid rgba(30, 58, 95, 0.5)",
              }}
            >
              <a
                href="#contact"
                onClick={onClose}
                style={{
                  background: GRAD,
                  color: "#ffffff",
                  fontWeight: 700,
                  fontSize: 14,
                  padding: "12px 26px",
                  borderRadius: 12,
                  textDecoration: "none",
                  boxShadow: "0 6px 20px rgba(59, 130, 246, 0.35)",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <span>Inquire About Similar Builds</span>
                <span>💬</span>
              </a>

              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    background: "rgba(11, 17, 32, 0.8)",
                    border: "1px solid rgba(255, 255, 255, 0.2)",
                    color: "#cbd5e1",
                    fontWeight: 600,
                    fontSize: 14,
                    padding: "12px 20px",
                    borderRadius: 12,
                    textDecoration: "none",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  <span>View Repository</span>
                  <span>↗</span>
                </a>
              )}

              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    background: "rgba(11, 17, 32, 0.8)",
                    border: "1px solid rgba(59, 130, 246, 0.4)",
                    color: "#60a5fa",
                    fontWeight: 600,
                    fontSize: 14,
                    padding: "12px 20px",
                    borderRadius: 12,
                    textDecoration: "none",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 8,
                  }}
                >
                  <span>Live Demo</span>
                  <span>↗</span>
                </a>
              )}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

// ─── Project Card ─────────────────────────────────────────────────────────────

function ProjectCard({ project, onSelect }) {
  const photoCount = project.images && project.images.length > 0 ? project.images.length : 1;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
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
      {/* Project Thumbnail */}
      <div style={{ position: "relative", height: 220, width: "100%", overflow: "hidden" }}>
        <motion.div
          whileHover={{ scale: 1.08 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          style={{ width: "100%", height: "100%", position: "relative" }}
        >
          <Image
            src={project.imageUrl}
            alt={project.title}
            fill
            style={{ objectFit: "cover" }}
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
        </motion.div>
        {/* Soft shadow overlay */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            background: "linear-gradient(to top, #111827 0%, rgba(17,24,39,0.3) 60%, transparent 100%)",
          }}
        />
        {/* Category Pill */}
        <span
          style={{
            position: "absolute",
            top: 14,
            left: 14,
            background: "rgba(59,130,246,0.85)",
            backdropFilter: "blur(10px)",
            borderRadius: 999,
            padding: "5px 14px",
            fontSize: 12,
            fontWeight: 700,
            color: "#ffffff",
            boxShadow: "0 2px 10px rgba(0,0,0,0.3)",
          }}
        >
          {project.category}
        </span>

        {/* Multi-Photo Indicator Pill */}
        {photoCount > 1 && (
          <span
            style={{
              position: "absolute",
              top: 14,
              right: 14,
              background: "rgba(11, 17, 32, 0.85)",
              backdropFilter: "blur(8px)",
              border: "1px solid rgba(255, 255, 255, 0.2)",
              borderRadius: 999,
              padding: "4px 10px",
              fontSize: 11,
              fontWeight: 700,
              color: "#ffffff",
              display: "flex",
              alignItems: "center",
              gap: 4,
            }}
          >
            <span>🖼️</span>
            <span>{photoCount} Photos</span>
          </span>
        )}
      </div>

      {/* Project Details */}
      <div style={{ padding: "20px 24px 24px", display: "flex", flexDirection: "column", flex: 1 }}>
        <h3
          style={{
            fontSize: 18,
            fontWeight: 700,
            color: "#ffffff",
            marginBottom: 10,
            lineHeight: 1.4,
          }}
        >
          {project.title}
        </h3>
        <p
          style={{
            fontSize: 14,
            lineHeight: 1.7,
            color: "#94a3b8",
            margin: "0 0 16px",
            display: "-webkit-box",
            WebkitLineClamp: 3,
            WebkitBoxOrient: "vertical",
            overflow: "hidden",
            flex: 1,
          }}
        >
          {project.description}
        </p>

        {/* View Specs Prompt */}
        <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 13, fontWeight: 700, color: "#60a5fa" }}>
          <span>View Detailed Specs &amp; Gallery</span>
          <span>→</span>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Projects Section ─────────────────────────────────────────────────────────

function ProjectsSection({ projects, loading }) {
  const [activeFilter, setActiveFilter] = useState("All");
  const [selectedProject, setSelectedProject] = useState(null);

  // Dynamically include any custom categories present in loaded projects
  const availableCategories = useMemo(() => {
    const fromProjects = projects.map((p) => p.category?.trim()).filter(Boolean);
    const combined = ["All", ...CATEGORIES.filter((c) => c !== "All"), ...fromProjects];
    return Array.from(new Set(combined));
  }, [projects]);

  const filtered = activeFilter === "All"
    ? projects
    : projects.filter(
        (p) => p.category?.trim().toLowerCase() === activeFilter.trim().toLowerCase()
      );

  return (
    <section id="projects" style={{ padding: "100px 0", background: "#0b1120" }}>
      <div style={{ maxWidth: 1152, margin: "0 auto", padding: "0 24px" }}>
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          style={{ textAlign: "center", marginBottom: 50 }}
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
            Portfolio Showcase
          </p>
          <h2
            style={{
              fontSize: "clamp(32px, 5vw, 48px)",
              fontWeight: 900,
              color: "#ffffff",
              marginBottom: 16,
            }}
          >
            Featured <span style={GRAD_TEXT}>Projects</span>
          </h2>
          <p
            style={{
              fontSize: 16,
              color: "#94a3b8",
              maxWidth: 520,
              margin: "0 auto",
              lineHeight: 1.7,
            }}
          >
            A curated showcase of engineering builds spanning hardware, IoT, PCB design,
            3D modeling, and software architectures. Click any card to inspect full technical specs.
          </p>
        </motion.div>

        {/* Category Filters (Only when projects exist) */}
        {projects.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            style={{
              display: "flex",
              flexWrap: "wrap",
              justifyContent: "center",
              gap: 10,
              marginBottom: 48,
            }}
          >
            {availableCategories.map((cat) => (
              <motion.button
                key={cat}
                onClick={() => setActiveFilter(cat)}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                style={
                  activeFilter === cat
                    ? {
                        background: GRAD,
                        color: "#ffffff",
                        fontWeight: 600,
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
                        fontWeight: 500,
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
            ))}
          </motion.div>
        )}

        {/* Project Grid / Zero State */}
        {loading ? (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
              gap: 28,
            }}
          >
            {[...Array(3)].map((_, i) => (
              <div
                key={i}
                style={{
                  height: 320,
                  borderRadius: 20,
                  background: "#111827",
                  border: "1px solid rgba(30,58,95,0.4)",
                  opacity: 0.6,
                }}
              />
            ))}
          </div>
        ) : projects.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            style={{
              textAlign: "center",
              padding: "64px 24px",
              background: "rgba(17, 24, 39, 0.6)",
              border: "1px dashed rgba(59, 130, 246, 0.35)",
              borderRadius: 24,
              maxWidth: 580,
              margin: "0 auto",
              boxShadow: "0 10px 40px rgba(0,0,0,0.35)",
            }}
          >
            <div
              style={{
                width: 68,
                height: 68,
                borderRadius: 20,
                background: "rgba(59, 130, 246, 0.12)",
                border: "1px solid rgba(59, 130, 246, 0.3)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 32,
                margin: "0 auto 20px",
              }}
            >
              🚀
            </div>
            <h3 style={{ fontSize: 22, fontWeight: 800, color: "#ffffff", margin: "0 0 10px" }}>
              No Projects Added Yet
            </h3>
            <p style={{ fontSize: 14, color: "#94a3b8", lineHeight: 1.7, margin: "0 auto 24px", maxWidth: 440 }}>
              MongoDB database is connected. Currently there are 0 projects in the database. When you add projects via the Admin Panel, they will appear right here with multi-photo galleries and detailed specs.
            </p>
            <a
              href="/admin"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                background: GRAD,
                color: "#ffffff",
                fontWeight: 700,
                fontSize: 13,
                padding: "12px 24px",
                borderRadius: 12,
                textDecoration: "none",
                boxShadow: "0 6px 20px rgba(59, 130, 246, 0.3)",
              }}
            >
              <span>+ Publish Project via Admin</span>
              <span>↗</span>
            </a>
          </motion.div>
        ) : filtered.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{ textAlign: "center", padding: "80px 0" }}
          >
            <div style={{ fontSize: 52, marginBottom: 16 }}>🔍</div>
            <p style={{ fontSize: 20, fontWeight: 700, color: "#cbd5e1" }}>
              No projects in &quot;{activeFilter}&quot; yet
            </p>
            <p style={{ fontSize: 15, color: "#64748b", marginTop: 8 }}>
              Try selecting another category or add a project from the Admin portal.
            </p>
          </motion.div>
        ) : (
          <motion.div
            layout
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))",
              gap: 28,
            }}
          >
            <AnimatePresence mode="popLayout">
              {filtered.map((project) => (
                <ProjectCard
                  key={project._id}
                  project={project}
                  onSelect={(p) => setSelectedProject(p)}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        )}

        {/* Project Detail Modal */}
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

// ─── Multidisciplinary Skills Section ────────────────────────────────────────

const SKILL_DOMAINS = [
  {
    category: "Electronics & IoT",
    icon: "⚡",
    color: "#3b82f6",
    glow: "rgba(59, 130, 246, 0.15)",
    border: "rgba(59, 130, 246, 0.35)",
    summary: "Microcontroller architectures, sensor telemetry nodes, real-time wireless protocols, and embedded firmware.",
    skills: [
      "ESP32 & ESP8266",
      "STM32 ARM Cortex",
      "FreeRTOS & Embedded C/C++",
      "MQTT & HTTP Telemetry",
      "I2C, SPI & UART Protocols",
      "LoRa, BLE & WiFi",
      "Sensor Arrays & Actuators",
      "OTA Firmware Updates",
    ],
  },
  {
    category: "PCB Design & Fabrication",
    icon: "🖲️",
    color: "#10b981",
    glow: "rgba(16, 185, 129, 0.15)",
    border: "rgba(16, 185, 129, 0.35)",
    summary: "Production-ready schematic capture, high-speed multi-layer PCB routing, impedance matching, and DFM rules.",
    skills: [
      "Altium Designer",
      "4-Layer & Multi-layer Layout",
      "Impedance & Differential Pairs",
      "Power Management & Regulators",
      "SMD Assembly & Soldering",
      "RF Antenna & Noise Suppression",
      "BOM & Component Sourcing",
      "Gerber & DFM Verification",
    ],
  },
  {
    category: "3D Design & Prototyping",
    icon: "📐",
    color: "#f59e0b",
    glow: "rgba(245, 158, 11, 0.15)",
    border: "rgba(245, 158, 11, 0.35)",
    summary: "Parametric mechanical CAD modeling, precision custom electronics enclosures, and rapid additive manufacturing.",
    skills: [
      "SolidWorks",
      "Blender",
      "Parametric Enclosure Design",
      "Rapid 3D Prototyping (FDM / SLA)",
      "Snap-fit & Threaded Inserts",
      "Thermal Dissipation Layout",
      "CNC Machining Tolerance",
      "Exploded Render Assemblies",
    ],
  },
  {
    category: "Software & Cloud Systems",
    icon: "💻",
    color: "#6366f1",
    glow: "rgba(99, 102, 241, 0.15)",
    border: "rgba(99, 102, 241, 0.35)",
    summary: "Full-stack web applications, scalable IoT event streaming backends, REST APIs, and database engineering.",
    skills: [
      "Next.js 14+ & React",
      "Node.js & Express",
      "Python Scripting",
      "Tailwind CSS & Modern UI",
      "MongoDB & Mongoose",
      "RESTful APIs & WebSockets",
      "Git & Version Control",
      "Linux & Edge Computing",
    ],
  },
  {
    category: "Cybersecurity & Networks",
    icon: "🛡️",
    color: "#ef4444",
    glow: "rgba(239, 68, 68, 0.15)",
    border: "rgba(239, 68, 68, 0.35)",
    summary: "Embedded network packet sniffing, encrypted communication tunnels, hardware security, and defensive hardening.",
    skills: [
      "Hardware Packet Sniffing",
      "TLS/SSL & Encrypted Tunnels",
      "IoT Security & Hardening",
      "Wireshark & Protocol Analysis",
      "Firewalls & Access Control",
      "Secure Boot & Crypto Basics",
    ],
  },
  {
    category: "Audio & Creative Design",
    icon: "🎨",
    color: "#ec4899",
    glow: "rgba(236, 72, 153, 0.15)",
    border: "rgba(236, 72, 153, 0.35)",
    summary: "Low-noise analog audio circuitry, DSP filtering, digital visual graphics, UI wireframing, and video production.",
    skills: [
      "DSP Audio & DAC Filters",
      "Low-Noise Audio Preamps",
      "Figma UI/UX Design",
      "Adobe Photoshop & Illustrator",
      "Premiere Pro Video Editing",
      "3D Product Renderings",
    ],
  },
];

function SkillsSection() {
  const [dynamicSkills, setDynamicSkills] = useState([]);

  useEffect(() => {
    async function loadSkills() {
      try {
        const res = await fetch("/api/skills");
        const json = await res.json();
        if (json.success && Array.isArray(json.data) && json.data.length > 0) {
          setDynamicSkills(json.data);
        }
      } catch (err) {
        console.warn("Using default technical skills:", err);
      }
    }
    loadSkills();
  }, []);

  // Helper to pick an intuitive emoji icon based on category keywords
  const getCategoryIcon = (cat) => {
    const lower = cat.toLowerCase();
    if (lower.includes("robot") || lower.includes("bot")) return "🤖";
    if (lower.includes("drone") || lower.includes("aero") || lower.includes("flight")) return "🛸";
    if (lower.includes("ai") || lower.includes("ml") || lower.includes("neural") || lower.includes("vision")) return "🧠";
    if (lower.includes("fpga") || lower.includes("chip") || lower.includes("asic") || lower.includes("vhdl")) return "🔲";
    if (lower.includes("cloud") || lower.includes("devops") || lower.includes("docker") || lower.includes("server")) return "☁️";
    if (lower.includes("data") || lower.includes("analytics") || lower.includes("database")) return "📊";
    if (lower.includes("telecom") || lower.includes("rf") || lower.includes("antenna") || lower.includes("wireless")) return "📡";
    if (lower.includes("automation") || lower.includes("plc") || lower.includes("scada")) return "⚙️";
    if (lower.includes("bio") || lower.includes("med") || lower.includes("health")) return "🧬";
    return "🛠️";
  };

  // Color palettes for dynamically generated cards
  const DYNAMIC_PALETTES = [
    { color: "#38bdf8", glow: "rgba(56, 189, 248, 0.15)", border: "rgba(56, 189, 248, 0.35)" },
    { color: "#a855f7", glow: "rgba(168, 85, 247, 0.15)", border: "rgba(168, 85, 247, 0.35)" },
    { color: "#f97316", glow: "rgba(249, 115, 22, 0.15)", border: "rgba(249, 115, 22, 0.35)" },
    { color: "#14b8a6", glow: "rgba(20, 184, 166, 0.15)", border: "rgba(20, 184, 166, 0.35)" },
    { color: "#eab308", glow: "rgba(234, 179, 8, 0.15)", border: "rgba(234, 179, 8, 0.35)" },
  ];

  // 1. Merge dynamic skills into default categories
  const defaultMerged = SKILL_DOMAINS.map((domain) => {
    const customForCategory = dynamicSkills
      .filter((s) => s.category?.trim().toLowerCase() === domain.category.trim().toLowerCase())
      .map((s) => s.name);

    const combinedSkills = Array.from(new Set([...domain.skills, ...customForCategory]));
    return {
      ...domain,
      skills: combinedSkills,
    };
  });

  // 2. Identify brand-new custom categories not in default domains
  const defaultCategorySet = new Set(SKILL_DOMAINS.map((d) => d.category.toLowerCase().trim()));
  const customCategoriesMap = new Map();

  dynamicSkills.forEach((s) => {
    if (!s.category) return;
    const catName = s.category.trim();
    if (!defaultCategorySet.has(catName.toLowerCase())) {
      if (!customCategoriesMap.has(catName)) {
        customCategoriesMap.set(catName, []);
      }
      customCategoriesMap.get(catName).push(s.name);
    }
  });

  // 3. Dynamically construct new cards for custom categories!
  const customCards = Array.from(customCategoriesMap.entries()).map(([cat, skillsList], idx) => {
    const palette = DYNAMIC_PALETTES[idx % DYNAMIC_PALETTES.length];
    return {
      category: cat,
      icon: getCategoryIcon(cat),
      color: palette.color,
      glow: palette.glow,
      border: palette.border,
      summary: `Specialized engineering stack, tools, and technical proficiency in ${cat}.`,
      skills: Array.from(new Set(skillsList)),
    };
  });

  const displayDomains = [...defaultMerged, ...customCards];

  return (
    <section
      id="skills"
      style={{
        padding: "100px 24px",
        background: "#080d1a",
        position: "relative",
        borderTop: "1px solid rgba(30, 58, 95, 0.4)",
        borderBottom: "1px solid rgba(30, 58, 95, 0.4)",
      }}
    >
      <div style={{ maxWidth: 1152, margin: "0 auto", position: "relative", zIndex: 1 }}>
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          style={{ textAlign: "center", marginBottom: 56 }}
        >
          <p
            style={{
              fontSize: 13,
              fontWeight: 700,
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: "#60a5fa",
              marginBottom: 16,
            }}
          >
            Technical Competencies &amp; Stack
          </p>
          <h2
            style={{
              fontSize: "clamp(34px, 5vw, 52px)",
              fontWeight: 900,
              color: "#ffffff",
              marginBottom: 18,
              letterSpacing: "-0.02em",
            }}
          >
            Multidisciplinary <span style={GRAD_TEXT}>Skills &amp; Mastery</span>
          </h2>
          <p
            style={{
              fontSize: 17,
              color: "#94a3b8",
              lineHeight: 1.8,
              maxWidth: 680,
              margin: "0 auto",
            }}
          >
            Bridging hardware and software seamlessly — from precision multi-layer PCB design 
            and 3D mechanical CAD to embedded firmware, IoT pipelines, and full-stack software.
          </p>
        </motion.div>

        {/* Skills Cards Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))",
            gap: 28,
          }}
        >
          {displayDomains.map((domain, index) => (
            <motion.div
              key={domain.category}
              initial={{ opacity: 0, y: 25 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.08 }}
              whileHover={{ y: -6 }}
              style={{
                background: "linear-gradient(145deg, rgba(17, 24, 39, 0.9) 0%, rgba(15, 23, 42, 0.85) 100%)",
                border: "1px solid " + domain.border,
                borderRadius: 22,
                padding: "30px 28px",
                boxShadow: `0 10px 30px rgba(0, 0, 0, 0.3), 0 0 25px ${domain.glow}`,
                display: "flex",
                flexDirection: "column",
                transition: "all 0.25s ease",
              }}
            >
              {/* Card Header */}
              <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 16 }}>
                <div
                  style={{
                    width: 48,
                    height: 48,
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
                  <h3 style={{ margin: "0 0 4px", fontSize: 20, fontWeight: 800, color: "#ffffff" }}>
                    {domain.category}
                  </h3>
                  <span
                    style={{
                      fontSize: 11,
                      fontWeight: 700,
                      color: domain.color,
                      textTransform: "uppercase",
                      letterSpacing: "0.1em",
                    }}
                  >
                    Core Discipline
                  </span>
                </div>
              </div>

              {/* Summary */}
              <p style={{ margin: "0 0 22px", fontSize: 14, color: "#94a3b8", lineHeight: 1.6 }}>
                {domain.summary}
              </p>

              {/* Skill Badges / Tags */}
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginTop: "auto" }}>
                {domain.skills.map((skill) => (
                  <span
                    key={skill}
                    style={{
                      background: "rgba(11, 17, 32, 0.8)",
                      border: "1px solid rgba(255, 255, 255, 0.08)",
                      borderRadius: 10,
                      padding: "6px 12px",
                      fontSize: 12,
                      fontWeight: 600,
                      color: "#cbd5e1",
                      transition: "border-color 0.2s, color 0.2s",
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

// ─── Contact & Social Channels ───────────────────────────────────────────────

const PRIMARY_EMAIL = "contact@yasiruwanniarachchii.com";
const GMAIL_FALLBACK = "yasiruwanniarachchii@gmail.com";

const SOCIAL_CHANNELS = [
  {
    name: "LinkedIn",
    handle: "Yasiru Wanniarachchi",
    action: "Connect on LinkedIn",
    url: "http://www.linkedin.com/in/yasiru-wanniarachchi",
    color: "#0a66c2",
    bg: "rgba(10, 102, 194, 0.12)",
    border: "rgba(10, 102, 194, 0.35)",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
        <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.46 10.9v8.37H9.2V10.9H6.46M7.83 6.64a1.65 1.65 0 0 0-1.66 1.66 1.66 1.66 0 0 0 1.66 1.66 1.66 1.66 0 0 0 1.66-1.66c0-.92-.74-1.66-1.66-1.66Z" />
      </svg>
    ),
  },
  {
    name: "WhatsApp",
    handle: "Direct Message",
    action: "Chat on WhatsApp",
    url: "https://wa.me/94770181369",
    color: "#25d366",
    bg: "rgba(37, 211, 102, 0.12)",
    border: "rgba(37, 211, 102, 0.35)",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.816 9.816 0 0 0 12.04 2m.01 1.67c2.2 0 4.26.86 5.82 2.41a8.196 8.196 0 0 1 2.41 5.83c0 4.54-3.7 8.24-8.24 8.24-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.18 8.18 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.24-8.24m4.52 11.66c-.25-.13-1.47-.72-1.7-.81-.23-.08-.39-.13-.56.13-.17.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.13-1.06-.39-2.03-1.25-.75-.67-1.26-1.5-1.41-1.75-.14-.25-.02-.39.11-.51.11-.11.25-.29.37-.44.13-.14.17-.25.25-.42.08-.17.04-.31-.02-.44-.06-.13-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.43h-.48c-.17 0-.44.06-.67.31-.23.25-.88.86-.88 2.1 0 1.24.9 2.44 1.03 2.61.13.17 1.78 2.72 4.31 3.81.6.26 1.07.42 1.44.54.61.19 1.16.17 1.6.1.49-.07 1.47-.6 1.68-1.18.21-.59.21-1.09.15-1.19-.06-.1-.23-.17-.48-.29Z" />
      </svg>
    ),
  },
  {
    name: "Facebook",
    handle: "Yasiru Wanniarachchi",
    action: "View Profile",
    url: "https://www.facebook.com/yasir.wanniarachchi",
    color: "#1877f2",
    bg: "rgba(24, 119, 242, 0.12)",
    border: "rgba(24, 119, 242, 0.35)",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2.04C6.5 2.04 2 6.53 2 12.06C2 17.06 5.66 21.21 10.44 21.96V14.96H7.9V12.06H10.44V9.85C10.44 7.34 11.93 5.96 14.22 5.96C15.31 5.96 16.45 6.15 16.45 6.15V8.62H15.19C13.95 8.62 13.56 9.39 13.56 10.18V12.06H16.34L15.89 14.96H13.56V21.96A10 10 0 0 0 22 12.06C22 6.53 17.5 2.04 12 2.04Z" />
      </svg>
    ),
  },
  {
    name: "TikTok",
    handle: "@yasiruwanniarachchi",
    action: "Watch Tech Builds",
    url: "https://www.tiktok.com/@yasiru_wanniarachchi",
    color: "#ff0050",
    bg: "rgba(255, 0, 80, 0.12)",
    border: "rgba(255, 0, 80, 0.35)",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
        <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.29 0 .58.04.86.12V9.42a6.37 6.37 0 0 0-.86-.06 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.68a8.28 8.28 0 0 0 4.87 1.57V6.8a4.85 4.85 0 0 1-1.1-.11Z" />
      </svg>
    ),
  },
  {
    name: "GitHub",
    handle: "Hardware & Software Repos",
    action: "Browse Code & PCBs",
    url: "https://github.com/yasiruwanniarachchi",
    color: "#f1f5f9",
    bg: "rgba(255, 255, 255, 0.08)",
    border: "rgba(255, 255, 255, 0.25)",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.87 1.52 2.34 1.07 2.91.83.1-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.92 0-1.11.38-2 1.03-2.71-.1-.25-.45-1.29.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.35.2 2.39.1 2.64.65.71 1.03 1.6 1.03 2.71 0 3.82-2.34 4.66-4.57 4.91.36.31.69.92.69 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2Z" />
      </svg>
    ),
  },
  {
    name: "Instagram",
    handle: "@yasiruwanniarachchi",
    action: "Follow & Stories",
    url: "https://www.instagram.com/yashuu_wanniarachchi_",
    color: "#e1306c",
    bg: "rgba(225, 48, 108, 0.12)",
    border: "rgba(225, 48, 108, 0.35)",
    icon: (
      <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069ZM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0Zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324ZM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8Zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881Z" />
      </svg>
    ),
  },
];

function ContactSection() {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = (email) => {
    navigator.clipboard.writeText(email);
    setCopied(true);
    toast.success("Email copied to clipboard! 📋", {
      style: {
        background: "#111827",
        color: "#60a5fa",
        border: "1px solid rgba(59, 130, 246, 0.4)",
      },
    });
    setTimeout(() => setCopied(false), 3000);
  };

  return (
    <section id="contact" style={{ padding: "100px 24px", background: "#0b1120", position: "relative" }}>
      <div style={{ maxWidth: 1040, margin: "0 auto" }}>
        {/* Section Heading */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          style={{ textAlign: "center", marginBottom: 56 }}
        >
          <p
            style={{
              fontSize: 13,
              fontWeight: 700,
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: "#60a5fa",
              marginBottom: 16,
            }}
          >
            Get In Touch
          </p>
          <h2
            style={{
              fontSize: "clamp(34px, 5vw, 52px)",
              fontWeight: 900,
              color: "#ffffff",
              marginBottom: 20,
              letterSpacing: "-0.02em",
            }}
          >
            Let&apos;s Build Something <span style={GRAD_TEXT}>Extraordinary</span>
          </h2>
          <p
            style={{
              fontSize: 17,
              color: "#94a3b8",
              lineHeight: 1.8,
              maxWidth: 620,
              margin: "0 auto",
            }}
          >
            Have a hardware prototype, custom IoT device, precision PCB design, 3D CAD modeling,
            or software architecture inquiry? Reach out directly via email or your favorite social network.
          </p>
        </motion.div>

        {/* ── Primary Email Card ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.1 }}
          style={{
            background: "linear-gradient(135deg, rgba(17, 24, 39, 0.95) 0%, rgba(15, 23, 42, 0.9) 100%)",
            border: "1px solid rgba(59, 130, 246, 0.3)",
            borderRadius: 24,
            padding: "36px 32px",
            marginBottom: 48,
            boxShadow: "0 12px 40px rgba(0, 0, 0, 0.4), 0 0 40px rgba(59, 130, 246, 0.08)",
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            textAlign: "center",
            gap: 20,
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
              Send an inquiry to discuss your hardware &amp; engineering needs
            </p>
          </div>

          {/* Email Address Pills */}
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 12 }}>
            <span
              style={{
                background: "rgba(11, 17, 32, 0.8)",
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
              <span>{PRIMARY_EMAIL}</span>
            </span>

            <span
              style={{
                background: "rgba(11, 17, 32, 0.8)",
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
              <span>{GMAIL_FALLBACK}</span>
            </span>
          </div>

          {/* Action Buttons */}
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 14, marginTop: 4 }}>
            <motion.a
              href={`mailto:${PRIMARY_EMAIL}?subject=Engineering%20Inquiry%20-%20Yasiru%20Wanniarachchi`}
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
                padding: "14px 34px",
                borderRadius: 14,
                textDecoration: "none",
                boxShadow: "0 8px 28px rgba(59, 130, 246, 0.4)",
              }}
            >
              <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                />
              </svg>
              <span>Open in Mail Client</span>
            </motion.a>

            <motion.button
              type="button"
              onClick={() => handleCopyEmail(PRIMARY_EMAIL)}
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.98 }}
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                background: "rgba(11, 17, 32, 0.8)",
                border: "1px solid rgba(59, 130, 246, 0.4)",
                color: "#cbd5e1",
                fontWeight: 600,
                fontSize: 14,
                padding: "14px 24px",
                borderRadius: 14,
                cursor: "pointer",
                transition: "all 0.2s ease",
              }}
            >
              <span>{copied ? "✓ Copied!" : "📋 Copy Email"}</span>
            </motion.button>
          </div>
        </motion.div>

        {/* ── Social Media Channels Grid ── */}
        <div>
          <div style={{ textAlign: "center", marginBottom: 28 }}>
            <h3 style={{ margin: "0 0 6px", fontSize: 20, fontWeight: 800, color: "#ffffff" }}>
              Social &amp; Developer Networks
            </h3>
            <p style={{ margin: 0, fontSize: 14, color: "#94a3b8" }}>
              Click on any channel to visit my verified profile and connect
            </p>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              gap: 20,
            }}
          >
            {SOCIAL_CHANNELS.map((item, index) => (
              <motion.a
                key={item.name}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: index * 0.08 }}
                whileHover={{ y: -5, scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  padding: "20px 22px",
                  borderRadius: 18,
                  background: CARD_STYLE.background,
                  border: "1px solid " + item.border,
                  textDecoration: "none",
                  boxShadow: "0 6px 20px rgba(0, 0, 0, 0.25)",
                  transition: "border-color 0.2s, box-shadow 0.2s",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
                  {/* Brand Icon Box */}
                  <div
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 14,
                      background: item.bg,
                      color: item.color,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      border: "1px solid " + item.border,
                      flexShrink: 0,
                    }}
                  >
                    {item.icon}
                  </div>

                  <div>
                    <h4 style={{ margin: "0 0 3px", fontSize: 16, fontWeight: 700, color: "#ffffff" }}>
                      {item.name}
                    </h4>
                    <p style={{ margin: 0, fontSize: 12, color: "#94a3b8" }}>
                      {item.action}
                    </p>
                  </div>
                </div>

                {/* Arrow Icon */}
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 10,
                    background: "rgba(11, 17, 32, 0.6)",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: item.color,
                    fontSize: 14,
                    fontWeight: 800,
                  }}
                >
                  ↗
                </div>
              </motion.a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Footer ───────────────────────────────────────────────────────────────────

function Footer() {
  return (
    <footer
      style={{
        padding: "44px 24px 36px",
        textAlign: "center",
        borderTop: "1px solid rgba(30, 58, 95, 0.4)",
        background: "#080c18",
        color: "#64748b",
      }}
    >
      <div style={{ maxWidth: 1040, margin: "0 auto", display: "flex", flexDirection: "column", alignItems: "center", gap: 20 }}>
        {/* Quick Social Icons Row */}
        <div style={{ display: "flex", gap: 14 }}>
          {SOCIAL_CHANNELS.map((item) => (
            <a
              key={item.name}
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              title={item.name}
              style={{
                width: 38,
                height: 38,
                borderRadius: 10,
                background: "rgba(17, 24, 39, 0.8)",
                border: "1px solid rgba(30, 58, 95, 0.6)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: item.color,
                textDecoration: "none",
                transition: "transform 0.2s, border-color 0.2s",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translateY(-2px)";
                e.currentTarget.style.borderColor = item.color;
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translateY(0)";
                e.currentTarget.style.borderColor = "rgba(30, 58, 95, 0.6)";
              }}
            >
              <span style={{ transform: "scale(0.85)", display: "flex" }}>{item.icon}</span>
            </a>
          ))}
        </div>

        {/* Copyright with hidden admin link */}
        <p style={{ margin: 0, fontSize: 13 }}>
          <a href="/admin" style={{ color: "inherit", textDecoration: "none", cursor: "default" }}>©</a>{" "}
          {new Date().getFullYear()} Yasiru Wanniarachchi. Multidisciplinary Engineer. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function HomePage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchProjects() {
      try {
        const res = await fetch("/api/projects");
        const json = await res.json();
        if (json.success && Array.isArray(json.data)) {
          setProjects(json.data);
        }
      } catch (err) {
        console.warn("Could not load projects from MongoDB:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchProjects();
  }, []);

  return (
    <main style={{ background: "#0b1120", minHeight: "100vh", color: "#f1f5f9" }}>
      <CustomCursor />
      <Navbar />
      <HeroSection projectsCount={projects.length} />
      <StatsSection projectsCount={projects.length} />
      <ProjectsSection projects={projects} loading={loading} />
      <SkillsSection />
      <ContactSection />
      <Footer />
      <ChatWidget />
    </main>
  );
}
