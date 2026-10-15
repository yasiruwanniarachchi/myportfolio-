"use client";

import { useEffect, useRef, useState } from "react";
import createGlobe from "cobe";
import { motion } from "framer-motion";

export default function InteractiveGlobe() {
  const canvasRef = useRef(null);
  const pointerInteracting = useRef(null);
  const pointerInteractionMovement = useRef(0);
  const rRef = useRef(0);

  useEffect(() => {
    let phi = 0;
    let width = 0;

    const onResize = () => {
      if (canvasRef.current) {
        width = canvasRef.current.offsetWidth;
      }
    };
    window.addEventListener("resize", onResize);
    onResize();

    let globe = null;
    try {
      globe = createGlobe(canvasRef.current, {
        devicePixelRatio: 2,
        width: width * 2,
        height: width * 2,
        phi: 0,
        theta: 0.25,
        dark: 1,
        diffuse: 1.3,
        mapSamples: 16000,
        mapBrightness: 6,
        baseColor: [0.07, 0.12, 0.22],
        markerColor: [0.23, 0.51, 0.96],
        glowColor: [0.08, 0.25, 0.55],
        markers: [
          // Colombo / Sri Lanka (Home base)
          { location: [6.9271, 79.8612], size: 0.09 },
          // Silicon Valley / San Francisco
          { location: [37.7749, -122.4194], size: 0.07 },
          // London, UK
          { location: [51.5074, -0.1278], size: 0.06 },
          // Tokyo, Japan
          { location: [35.6762, 139.6503], size: 0.06 },
          // Singapore
          { location: [1.3521, 103.8198], size: 0.07 },
          // Berlin, Germany
          { location: [52.52, 13.405], size: 0.06 },
          // Dubai, UAE
          { location: [25.2048, 55.2708], size: 0.06 },
          // Sydney, Australia
          { location: [-33.8688, 151.2093], size: 0.05 },
        ],
        onRender: (state) => {
          if (!pointerInteracting.current) {
            phi += 0.003;
          }
          state.phi = phi + rRef.current;
          state.width = width * 2;
          state.height = width * 2;
        },
      });
    } catch (err) {
      console.warn("WebGL globe initialization:", err);
    }

    return () => {
      if (globe) globe.destroy();
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <div
      style={{
        position: "relative",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        width: "100%",
        maxWidth: 700,
        margin: "0 auto",
        overflow: "hidden",
      }}
    >
      {/* Top Interaction Guide */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: 10,
          background: "rgba(11, 17, 32, 0.8)",
          border: "1px solid rgba(59, 130, 246, 0.35)",
          borderRadius: 999,
          padding: "8px 18px",
          fontSize: 11,
          fontWeight: 700,
          letterSpacing: "0.15em",
          color: "#60a5fa",
          marginBottom: 16,
          boxShadow: "0 4px 16px rgba(0, 0, 0, 0.3)",
          userSelect: "none",
        }}
      >
        <span
          style={{
            width: 7,
            height: 7,
            borderRadius: "50%",
            background: "#38bdf8",
            boxShadow: "0 0 10px #38bdf8",
            animation: "pulse 2s infinite",
          }}
        />
        <span>DRAG TO ROTATE • HOVER TO EXPLORE</span>
      </motion.div>

      {/* Atmospheric Radial Glow behind sphere */}
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          width: "90%",
          height: "90%",
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(59, 130, 246, 0.22) 0%, rgba(99, 102, 241, 0.1) 50%, transparent 75%)",
          filter: "blur(40px)",
          pointerEvents: "none",
        }}
      />

      {/* Canvas Wrapper */}
      <div
        style={{
          width: "100%",
          maxWidth: 560,
          aspectRatio: "1 / 1",
          position: "relative",
          cursor: "grab",
        }}
        onPointerDown={(e) => {
          pointerInteracting.current = e.clientX - pointerInteractionMovement.current;
          if (canvasRef.current) canvasRef.current.style.cursor = "grabbing";
        }}
        onPointerUp={() => {
          pointerInteracting.current = null;
          if (canvasRef.current) canvasRef.current.style.cursor = "grab";
        }}
        onPointerOut={() => {
          pointerInteracting.current = null;
          if (canvasRef.current) canvasRef.current.style.cursor = "grab";
        }}
        onMouseMove={(e) => {
          if (pointerInteracting.current !== null) {
            const delta = e.clientX - pointerInteracting.current;
            pointerInteractionMovement.current = delta;
            rRef.current = delta / 200;
          }
        }}
        onTouchMove={(e) => {
          if (pointerInteracting.current !== null && e.touches[0]) {
            const delta = e.touches[0].clientX - pointerInteracting.current;
            pointerInteractionMovement.current = delta;
            rRef.current = delta / 150;
          }
        }}
      >
        <canvas
          ref={canvasRef}
          style={{
            width: "100%",
            height: "100%",
            contain: "layout paint size",
            opacity: 1,
            transition: "opacity 1s ease",
          }}
        />
      </div>

      {/* Floating Deployment Badges around the bottom of the globe */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          justifyContent: "center",
          gap: 12,
          marginTop: -20,
          position: "relative",
          zIndex: 10,
        }}
      >
        {[
          { label: "IoT Telemetry Ready", icon: "📡" },
          { label: "Global PCB Fabrication", icon: "⚡" },
          { label: "Worldwide Cloud Sync", icon: "🌐" },
        ].map((badge) => (
          <div
            key={badge.label}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              background: "rgba(17, 24, 39, 0.85)",
              border: "1px solid rgba(30, 58, 95, 0.7)",
              borderRadius: 12,
              padding: "6px 14px",
              fontSize: 12,
              fontWeight: 600,
              color: "#cbd5e1",
              boxShadow: "0 4px 16px rgba(0,0,0,0.4)",
            }}
          >
            <span>{badge.icon}</span>
            <span>{badge.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
