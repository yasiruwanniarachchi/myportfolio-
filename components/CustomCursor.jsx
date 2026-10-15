"use client";

import { useEffect, useState } from "react";
import { motion, useSpring } from "framer-motion";

export default function CustomCursor() {
  const [visible, setVisible] = useState(false);
  const [hovered, setHovered] = useState(false);

  // Smooth spring physics for lag-free trailing effect
  const cursorX = useSpring(0, { damping: 25, stiffness: 250 });
  const cursorY = useSpring(0, { damping: 25, stiffness: 250 });
  const trailX = useSpring(0, { damping: 35, stiffness: 120 });
  const trailY = useSpring(0, { damping: 35, stiffness: 120 });

  useEffect(() => {
    // Only enable on desktop / mouse devices
    if (typeof window === "undefined" || window.matchMedia("(pointer: coarse)").matches) {
      return;
    }

    const moveCursor = (e) => {
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);
      trailX.set(e.clientX);
      trailY.set(e.clientY);
      if (!visible) setVisible(true);
    };

    const handleMouseOver = (e) => {
      const target = e.target;
      if (
        target.tagName === "A" ||
        target.tagName === "BUTTON" ||
        target.closest("a") ||
        target.closest("button") ||
        target.getAttribute("role") === "button"
      ) {
        setHovered(true);
      } else {
        setHovered(false);
      }
    };

    const handleMouseLeave = () => setVisible(false);
    const handleMouseEnter = () => setVisible(true);

    window.addEventListener("mousemove", moveCursor);
    window.addEventListener("mouseover", handleMouseOver);
    document.addEventListener("mouseleave", handleMouseLeave);
    document.addEventListener("mouseenter", handleMouseEnter);

    return () => {
      window.removeEventListener("mousemove", moveCursor);
      window.removeEventListener("mouseover", handleMouseOver);
      document.removeEventListener("mouseleave", handleMouseLeave);
      document.removeEventListener("mouseenter", handleMouseEnter);
    };
  }, [cursorX, cursorY, trailX, trailY, visible]);

  if (!visible) return null;

  return (
    <>
      {/* Outer ambient glow ring */}
      <motion.div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          x: trailX,
          y: trailY,
          translateX: "-50%",
          translateY: "-50%",
          width: hovered ? 56 : 36,
          height: hovered ? 56 : 36,
          borderRadius: "50%",
          border: hovered
            ? "1.5px solid rgba(96, 165, 250, 0.7)"
            : "1px solid rgba(59, 130, 246, 0.35)",
          background: hovered
            ? "radial-gradient(circle, rgba(59, 130, 246, 0.18) 0%, transparent 70%)"
            : "radial-gradient(circle, rgba(59, 130, 246, 0.08) 0%, transparent 70%)",
          boxShadow: hovered ? "0 0 20px rgba(59, 130, 246, 0.3)" : "none",
          pointerEvents: "none",
          zIndex: 9999,
          transition: "width 0.2s, height 0.2s, border 0.2s, background 0.2s",
        }}
      />

      {/* Inner precise dot */}
      <motion.div
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          x: cursorX,
          y: cursorY,
          translateX: "-50%",
          translateY: "-50%",
          width: hovered ? 8 : 6,
          height: hovered ? 8 : 6,
          borderRadius: "50%",
          background: hovered ? "#60a5fa" : "#3b82f6",
          boxShadow: "0 0 10px #3b82f6",
          pointerEvents: "none",
          zIndex: 10000,
          transition: "width 0.15s, height 0.15s, background 0.15s",
        }}
      />
    </>
  );
}
