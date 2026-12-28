"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type {
  ActiveSeasonalPayload,
  AnimationPreset,
  IntensityLevel,
} from "@/src/types/seasonalAnalytics";
import { trackEvent } from "@/lib/trackClient";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  baseAlpha: number;
  color: string;
  rotation: number;
  vRot: number;
  phase: number;
  life?: number;
  maxLife?: number;
  kind?: "spark" | "ribbon" | "lantern" | "orb" | "petal" | "heart" | "star" | "confetti";
}

interface PreviewConfig {
  id: string;
  name: string;
  slug: string;
  animationPreset: AnimationPreset;
  intensity: IntensityLevel;
  accentColors: string[];
  greetingText: string;
  showGreetingBanner: boolean;
  showOnMobile: boolean;
}

interface SeasonalOverlayProps {
  initialData?: ActiveSeasonalPayload | null;
  previewEvent?: PreviewConfig | null;
  onStopPreview?: () => void;
}

const VISITOR_PREF_KEY = "yashuu_seasonal_paused";

function pickColor(palette: string[], fallback: string[]): string {
  const src = palette.length > 0 ? palette : fallback;
  return src[Math.floor(Math.random() * src.length)] || "#3b82f6";
}

function drawHeart(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  const topCurveHeight = size * 0.3;
  ctx.moveTo(0, topCurveHeight);
  ctx.bezierCurveTo(0, 0, -size / 2, 0, -size / 2, topCurveHeight);
  ctx.bezierCurveTo(-size / 2, (size + topCurveHeight) / 2, 0, (size + topCurveHeight) / 1.4, 0, size);
  ctx.bezierCurveTo(0, (size + topCurveHeight) / 1.4, size / 2, (size + topCurveHeight) / 2, size / 2, topCurveHeight);
  ctx.bezierCurveTo(size / 2, 0, 0, 0, 0, topCurveHeight);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawFourPointStar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  outerR: number
) {
  const innerR = outerR * 0.32;
  ctx.save();
  ctx.translate(x, y);
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / 4;
    const px = Math.cos(angle) * r;
    const py = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawVesakLantern(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  color: string,
  alpha: number
) {
  ctx.save();
  ctx.translate(x, y);

  // Soft outer aura
  const grad = ctx.createRadialGradient(0, 0, size * 0.1, 0, 0, size * 2.2);
  grad.addColorStop(0, `${color}55`);
  grad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.globalAlpha = alpha * 0.85;
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(0, 0, size * 2.2, 0, Math.PI * 2);
  ctx.fill();

  // Octagonal / diamond paper lantern body
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -size);
  ctx.lineTo(size * 0.72, -size * 0.35);
  ctx.lineTo(size * 0.72, size * 0.35);
  ctx.lineTo(0, size);
  ctx.lineTo(-size * 0.72, size * 0.35);
  ctx.lineTo(-size * 0.72, -size * 0.35);
  ctx.closePath();
  ctx.fill();

  // Inner warm core
  ctx.globalAlpha = Math.min(1, alpha * 1.15);
  ctx.fillStyle = "#fef9c3";
  ctx.beginPath();
  ctx.arc(0, 0, size * 0.28, 0, Math.PI * 2);
  ctx.fill();

  // Delicate tassel tails
  ctx.globalAlpha = alpha * 0.55;
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(-size * 0.25, size * 0.8);
  ctx.lineTo(-size * 0.3, size * 1.45);
  ctx.moveTo(0, size);
  ctx.lineTo(0, size * 1.65);
  ctx.moveTo(size * 0.25, size * 0.8);
  ctx.lineTo(size * 0.3, size * 1.45);
  ctx.stroke();

  ctx.restore();
}

function getIntensityMultiplier(intensity: IntensityLevel): number {
  if (intensity === "high") return 1.5;
  if (intensity === "medium") return 1.0;
  return 0.55; // Tasteful, lightweight default for full-month seasons
}

const emptySubscribe = () => () => {};

function subscribeMediaQuery(query: string) {
  return (callback: () => void) => {
    const mq = window.matchMedia(query);
    mq.addEventListener("change", callback);
    return () => mq.removeEventListener("change", callback);
  };
}

const subscribeReducedMotion = subscribeMediaQuery(
  "(prefers-reduced-motion: reduce)"
);
const subscribeMobile = subscribeMediaQuery("(max-width: 767px)");

export default function SeasonalOverlay({
  initialData = null,
  previewEvent = null,
  onStopPreview,
}: SeasonalOverlayProps) {
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const reducedMotion = useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false
  );
  const isMobile = useSyncExternalStore(
    subscribeMobile,
    () => window.matchMedia("(max-width: 767px)").matches,
    () => false
  );

  const [liveData, setLiveData] = useState<ActiveSeasonalPayload | null>(
    initialData
  );
  const [visitorPausedOverride, setVisitorPausedOverride] = useState<
    boolean | null
  >(null);
  const [dismissedBannerKey, setDismissedBannerKey] = useState<string | null>(
    null
  );
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Fresh fetch of /api/seasonal-active on client mount (for instant Admin updates)
  useEffect(() => {
    if (previewEvent) return;
    let active = true;
    fetch("/api/seasonal-active", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((json: ActiveSeasonalPayload | null) => {
        if (active && json) setLiveData(json);
      })
      .catch(() => {
        // keep initialData
      });
    return () => {
      active = false;
    };
  }, [previewEvent]);

  const visitorPaused = (() => {
    if (visitorPausedOverride !== null) return visitorPausedOverride;
    if (!mounted) return false;
    try {
      return localStorage.getItem(VISITOR_PREF_KEY) === "1";
    } catch {
      return false;
    }
  })();

  const activeEvent = previewEvent
    ? previewEvent
    : liveData?.active && liveData.event
    ? liveData.event
    : null;

  const allowVisitorToggle = previewEvent
    ? false
    : liveData?.allowVisitorToggle ?? true;

  const currentBannerKey = activeEvent
    ? `yashuu_greeting_closed_${activeEvent.slug}_${liveData?.colomboDate || ""}`
    : "";

  const bannerDismissed = (() => {
    if (!mounted || !activeEvent || previewEvent) return false;
    if (dismissedBannerKey === currentBannerKey) return true;
    try {
      return sessionStorage.getItem(currentBannerKey) === "1";
    } catch {
      return false;
    }
  })();

  const shouldAnimate =
    mounted &&
    Boolean(activeEvent) &&
    activeEvent?.animationPreset !== "none" &&
    !reducedMotion &&
    (previewEvent ? true : !visitorPaused) &&
    (!isMobile || Boolean(activeEvent?.showOnMobile));

  // HTML5 Canvas Animation Engine (14 lightweight presets)
  useEffect(() => {
    if (!shouldAnimate || !activeEvent || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const preset = activeEvent.animationPreset;
    const intensity = activeEvent.intensity || "low";
    const palette = activeEvent.accentColors || [];
    const scale =
      getIntensityMultiplier(intensity) * (isMobile ? 0.55 : 1.0);

    // Detect background luminance for theme-aware contrast (dark vs light)
    const bodyBg = window.getComputedStyle(document.body).backgroundColor || "";
    const rgbMatch = bodyBg.match(/\d+/g);
    let isDarkTheme = true;
    if (rgbMatch && rgbMatch.length >= 3) {
      const lum =
        0.299 * Number(rgbMatch[0]) +
        0.587 * Number(rgbMatch[1]) +
        0.114 * Number(rgbMatch[2]);
      isDarkTheme = lum < 140;
    }

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const particles: Particle[] = [];
    const bursts: Particle[] = [];

    const spawnInitialParticles = () => {
      particles.length = 0;

      if (preset === "christmas_snow") {
        const count = Math.round(52 * scale);
        const snowColors = isDarkTheme
          ? ["#ffffff", "#e0f2fe", "#bae6fd"]
          : ["#60a5fa", "#93c5fd", "#38bdf8"];
        for (let i = 0; i < count; i++) {
          particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.35,
            vy: 0.45 + Math.random() * 0.85,
            size: 1.5 + Math.random() * 2.8,
            alpha: 0.35 + Math.random() * 0.45,
            baseAlpha: 0.35 + Math.random() * 0.45,
            color: pickColor(palette.length ? snowColors : snowColors, snowColors),
            rotation: 0,
            vRot: 0,
            phase: Math.random() * Math.PI * 2,
          });
        }
      } else if (preset === "vesak_lanterns") {
        const lanternCount = Math.max(4, Math.round(10 * scale));
        const dustCount = Math.round(28 * scale);
        const lanternColors = ["#fbbf24", "#f59e0b", "#fde68a", "#fb923c"];
        for (let i = 0; i < lanternCount; i++) {
          particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.2,
            vy: -(0.22 + Math.random() * 0.32),
            size: 8 + Math.random() * 7,
            alpha: 0.32 + Math.random() * 0.3,
            baseAlpha: 0.32 + Math.random() * 0.3,
            color: pickColor(palette, lanternColors),
            rotation: 0,
            vRot: 0,
            phase: Math.random() * Math.PI * 2,
            kind: "lantern",
          });
        }
        for (let i = 0; i < dustCount; i++) {
          particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.15,
            vy: -(0.12 + Math.random() * 0.25),
            size: 1 + Math.random() * 1.8,
            alpha: 0.25 + Math.random() * 0.35,
            baseAlpha: 0.25 + Math.random() * 0.35,
            color: "#fde68a",
            rotation: 0,
            vRot: 0,
            phase: Math.random() * Math.PI * 2,
            kind: "spark",
          });
        }
      } else if (preset === "poson_glow") {
        const count = Math.round(30 * scale);
        const orbColors = ["#fef9c3", "#fde047", "#f8fafc", "#bae6fd"];
        for (let i = 0; i < count; i++) {
          particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.18,
            vy: -(0.15 + Math.random() * 0.28),
            size: 3 + Math.random() * 7,
            alpha: 0.18 + Math.random() * 0.28,
            baseAlpha: 0.18 + Math.random() * 0.28,
            color: pickColor(palette, orbColors),
            rotation: 0,
            vRot: 0,
            phase: Math.random() * Math.PI * 2,
            kind: "orb",
          });
        }
      } else if (preset === "sinhala_tamil_newyear") {
        const petalCount = Math.round(18 * scale);
        const sparkCount = Math.round(24 * scale);
        const petalColors = ["#ef4444", "#f97316", "#f59e0b", "#fbbf24"];
        for (let i = 0; i < petalCount; i++) {
          particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: 0.25 + Math.random() * 0.45,
            vy: 0.35 + Math.random() * 0.55,
            size: 4 + Math.random() * 4.5,
            alpha: 0.35 + Math.random() * 0.3,
            baseAlpha: 0.35 + Math.random() * 0.3,
            color: pickColor(palette, petalColors),
            rotation: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 0.03,
            phase: Math.random() * Math.PI * 2,
            kind: "petal",
          });
        }
        for (let i = 0; i < sparkCount; i++) {
          particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.2,
            vy: -(0.15 + Math.random() * 0.3),
            size: 1.5 + Math.random() * 2.2,
            alpha: 0.3 + Math.random() * 0.4,
            baseAlpha: 0.3 + Math.random() * 0.4,
            color: "#fde047",
            rotation: 0,
            vRot: 0,
            phase: Math.random() * Math.PI * 2,
            kind: "star",
          });
        }
      } else if (preset === "thai_pongal") {
        const count = Math.round(36 * scale);
        const harvestColors = ["#fbbf24", "#f59e0b", "#fde68a", "#fb923c"];
        for (let i = 0; i < count; i++) {
          particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.22,
            vy: -(0.22 + Math.random() * 0.42),
            size: 2 + Math.random() * 4,
            alpha: 0.25 + Math.random() * 0.38,
            baseAlpha: 0.25 + Math.random() * 0.38,
            color: pickColor(palette, harvestColors),
            rotation: 0,
            vRot: 0,
            phase: Math.random() * Math.PI * 2,
            kind: "orb",
          });
        }
      } else if (preset === "independence_lk") {
        const count = Math.round(32 * scale);
        const lkColors = ["#8d153a", "#eb7400", "#00534e", "#ffbe29"];
        for (let i = 0; i < count; i++) {
          particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.4,
            vy: 0.35 + Math.random() * 0.65,
            size: 4 + Math.random() * 4,
            alpha: 0.32 + Math.random() * 0.32,
            baseAlpha: 0.32 + Math.random() * 0.32,
            color: pickColor(palette, lkColors),
            rotation: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 0.04,
            phase: Math.random() * Math.PI * 2,
            kind: "ribbon",
          });
        }
      } else if (preset === "valentine_hearts") {
        const count = Math.round(24 * scale);
        const heartColors = ["#f43f5e", "#fb7185", "#fda4af"];
        for (let i = 0; i < count; i++) {
          particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.2,
            vy: -(0.25 + Math.random() * 0.4),
            size: 7 + Math.random() * 7,
            alpha: 0.16 + Math.random() * 0.2,
            baseAlpha: 0.16 + Math.random() * 0.2,
            color: pickColor(palette, heartColors),
            rotation: 0,
            vRot: 0,
            phase: Math.random() * Math.PI * 2,
            kind: "heart",
          });
        }
      } else if (preset === "eid_crescent_stars") {
        const count = Math.round(42 * scale);
        const eidColors = ["#fbbf24", "#fef08a", "#34d399", "#e2e8f0"];
        for (let i = 0; i < count; i++) {
          particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.1,
            vy: -(0.08 + Math.random() * 0.18),
            size: 2.5 + Math.random() * 3.8,
            alpha: 0.2 + Math.random() * 0.45,
            baseAlpha: 0.2 + Math.random() * 0.45,
            color: pickColor(palette, eidColors),
            rotation: 0,
            vRot: 0,
            phase: Math.random() * Math.PI * 2,
            kind: "star",
          });
        }
      } else if (preset === "deepavali_diya") {
        const count = Math.round(38 * scale);
        const diyaColors = ["#f59e0b", "#fbbf24", "#fb923c", "#fde047"];
        for (let i = 0; i < count; i++) {
          particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.25,
            vy: -(0.35 + Math.random() * 0.65),
            size: 1.8 + Math.random() * 2.8,
            alpha: 0.3 + Math.random() * 0.45,
            baseAlpha: 0.3 + Math.random() * 0.45,
            color: pickColor(palette, diyaColors),
            rotation: 0,
            vRot: 0,
            phase: Math.random() * Math.PI * 2,
            kind: "orb",
          });
        }
      } else if (preset === "holi_bokeh") {
        const count = Math.round(24 * scale);
        const holiColors = ["#ec4899", "#a855f7", "#38bdf8", "#facc15", "#34d399"];
        for (let i = 0; i < count; i++) {
          particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.3,
            vy: (Math.random() - 0.5) * 0.25,
            size: 10 + Math.random() * 18,
            alpha: 0.08 + Math.random() * 0.12,
            baseAlpha: 0.08 + Math.random() * 0.12,
            color: pickColor(palette, holiColors),
            rotation: 0,
            vRot: 0,
            phase: Math.random() * Math.PI * 2,
            kind: "orb",
          });
        }
      } else if (preset === "halloween_amber") {
        const count = Math.round(32 * scale);
        const halloColors = ["#f97316", "#fbbf24", "#a855f7"];
        for (let i = 0; i < count; i++) {
          particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.3,
            vy: -(0.2 + Math.random() * 0.45),
            size: 2 + Math.random() * 4.5,
            alpha: 0.22 + Math.random() * 0.32,
            baseAlpha: 0.22 + Math.random() * 0.32,
            color: pickColor(palette, halloColors),
            rotation: 0,
            vRot: 0,
            phase: Math.random() * Math.PI * 2,
            kind: "orb",
          });
        }
      } else if (preset === "custom_confetti") {
        const count = Math.round(42 * scale);
        const confettiColors = ["#3b82f6", "#6366f1", "#34d399", "#fbbf24", "#f472b6"];
        for (let i = 0; i < count; i++) {
          particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.6,
            vy: 0.55 + Math.random() * 0.9,
            size: 4 + Math.random() * 4.5,
            alpha: 0.4 + Math.random() * 0.35,
            baseAlpha: 0.4 + Math.random() * 0.35,
            color: pickColor(palette, confettiColors),
            rotation: Math.random() * Math.PI * 2,
            vRot: (Math.random() - 0.5) * 0.08,
            phase: Math.random() * Math.PI * 2,
            kind: "confetti",
          });
        }
      } else if (preset === "newyear_fireworks") {
        // Gentle ambient golden/cyan sparks
        const count = Math.round(20 * scale);
        const fwColors = ["#fbbf24", "#38bdf8", "#f472b6", "#a78bfa"];
        for (let i = 0; i < count; i++) {
          particles.push({
            x: Math.random() * width,
            y: Math.random() * height,
            vx: (Math.random() - 0.5) * 0.15,
            vy: -(0.12 + Math.random() * 0.22),
            size: 1.4 + Math.random() * 2,
            alpha: 0.2 + Math.random() * 0.35,
            baseAlpha: 0.2 + Math.random() * 0.35,
            color: pickColor(palette, fwColors),
            rotation: 0,
            vRot: 0,
            phase: Math.random() * Math.PI * 2,
            kind: "star",
          });
        }
      }
    };

    const spawnFireworkBurst = () => {
      const cx = width * (0.14 + Math.random() * 0.72);
      const cy = height * (0.12 + Math.random() * 0.4);
      const fwColors = ["#fbbf24", "#38bdf8", "#f472b6", "#a78bfa"];
      const burstColor = pickColor(palette, fwColors);
      const sparks = Math.round((isMobile ? 16 : 26) * getIntensityMultiplier(intensity));
      for (let i = 0; i < sparks; i++) {
        const angle = (Math.PI * 2 * i) / sparks + (Math.random() - 0.5) * 0.2;
        const speed = 1.1 + Math.random() * 2.1;
        bursts.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 1.6 + Math.random() * 1.8,
          alpha: 0.75,
          baseAlpha: 0.75,
          color: Math.random() > 0.25 ? burstColor : "#ffffff",
          rotation: 0,
          vRot: 0,
          phase: 0,
          life: 0,
          maxLife: 48 + Math.random() * 26,
          kind: "spark",
        });
      }
    };

    spawnInitialParticles();

    // Occasional bursts for fireworks / deepavali (tuned for tasteful full-month low intensity)
    const burstIntervalMs =
      preset === "newyear_fireworks"
        ? intensity === "high"
          ? 1400
          : intensity === "medium"
          ? 2400
          : 4200
        : preset === "deepavali_diya"
        ? intensity === "high"
          ? 2200
          : intensity === "medium"
          ? 3600
          : 5500
        : 0;

    let lastBurstAt = performance.now() - (burstIntervalMs > 0 ? burstIntervalMs * 0.7 : 0);
    let rafId = 0;
    let pausedByTab = document.hidden;

    const onVisibility = () => {
      pausedByTab = document.hidden;
    };
    document.addEventListener("visibilitychange", onVisibility);

    let tick = 0;
    const render = (now: number) => {
      rafId = requestAnimationFrame(render);
      if (pausedByTab) return;

      tick += 0.016;
      ctx.clearRect(0, 0, width, height);

      if (burstIntervalMs > 0 && now - lastBurstAt >= burstIntervalMs) {
        lastBurstAt = now;
        spawnFireworkBurst();
      }

      // Render persistent particles
      for (const p of particles) {
        p.x += p.vx + Math.sin(tick + p.phase) * 0.22;
        p.y += p.vy;
        p.rotation += p.vRot;

        // Wrap around viewport
        if (p.vy > 0 && p.y > height + 24) {
          p.y = -20;
          p.x = Math.random() * width;
        } else if (p.vy < 0 && p.y < -30) {
          p.y = height + 24;
          p.x = Math.random() * width;
        }
        if (p.x > width + 30) p.x = -24;
        if (p.x < -30) p.x = width + 24;

        const twinkle =
          p.kind === "star"
            ? 0.45 + 0.55 * Math.abs(Math.sin(tick * 2.1 + p.phase))
            : 1;
        ctx.globalAlpha = p.baseAlpha * twinkle;
        ctx.fillStyle = p.color;

        if (p.kind === "lantern") {
          drawVesakLantern(ctx, p.x, p.y, p.size, p.color, p.baseAlpha);
        } else if (p.kind === "orb") {
          const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 2.4);
          g.addColorStop(0, p.color);
          g.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 2.4, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === "petal") {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.48, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else if (p.kind === "ribbon" || p.kind === "confetti") {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.fillRect(-p.size * 0.6, -p.size * 0.25, p.size * 1.2, p.size * 0.5);
          ctx.restore();
        } else if (p.kind === "heart") {
          drawHeart(ctx, p.x, p.y, p.size);
        } else if (p.kind === "star") {
          drawFourPointStar(ctx, p.x, p.y, p.size);
        } else {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Render firework/ember burst particles
      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        b.life = (b.life || 0) + 1;
        b.x += b.vx;
        b.y += b.vy;
        b.vy += 0.025; // subtle gravity
        b.vx *= 0.985;
        b.vy *= 0.985;

        const progress = b.life / (b.maxLife || 55);
        if (progress >= 1) {
          bursts.splice(i, 1);
          continue;
        }

        ctx.globalAlpha = b.baseAlpha * (1 - progress);
        ctx.fillStyle = b.color;
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.size * (1 - progress * 0.4), 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [shouldAnimate, activeEvent, isMobile]);

  if (!mounted) return null;

  const toggleVisitorEffects = () => {
    const next = !visitorPaused;
    setVisitorPausedOverride(next);
    try {
      localStorage.setItem(VISITOR_PREF_KEY, next ? "1" : "0");
    } catch {
      // ignore
    }
    trackEvent("animation_toggle", next ? "paused" : "resumed");
  };

  const dismissBanner = () => {
    if (currentBannerKey) {
      setDismissedBannerKey(currentBannerKey);
      if (!previewEvent) {
        try {
          sessionStorage.setItem(currentBannerKey, "1");
        } catch {
          // ignore
        }
      }
    }
  };

  const primaryAccent = activeEvent?.accentColors?.[0] || "#3b82f6";
  const showBanner =
    Boolean(activeEvent?.showGreetingBanner) &&
    Boolean(activeEvent?.greetingText?.trim()) &&
    !bannerDismissed &&
    (previewEvent ? true : !visitorPaused);

  return (
    <>
      {/* Full-viewport non-blocking HTML5 Canvas overlay */}
      {shouldAnimate && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="fixed inset-0 pointer-events-none z-40"
        />
      )}

      {/* Sleek Dismissible Greeting Pill */}
      {showBanner && activeEvent && (
        <div
          className="fixed top-[74px] left-1/2 -translate-x-1/2 z-40 max-w-[92vw] pointer-events-auto"
          role="status"
        >
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 10,
              padding: "7px 14px",
              borderRadius: 999,
              background: "rgba(11, 17, 32, 0.88)",
              backdropFilter: "blur(12px)",
              border: `1px solid ${primaryAccent}66`,
              boxShadow: `0 6px 24px rgba(0,0,0,0.4), 0 0 18px ${primaryAccent}26`,
              color: "#f1f5f9",
              fontSize: 12.5,
              fontWeight: 600,
            }}
          >
            <span
              style={{
                width: 7,
                height: 7,
                borderRadius: "50%",
                background: primaryAccent,
                boxShadow: `0 0 10px ${primaryAccent}`,
                flexShrink: 0,
              }}
            />
            <span>{activeEvent.greetingText}</span>
            <button
              type="button"
              onClick={dismissBanner}
              aria-label="Dismiss greeting"
              style={{
                background: "rgba(255,255,255,0.08)",
                border: "none",
                color: "#94a3b8",
                borderRadius: "50%",
                width: 20,
                height: 20,
                cursor: "pointer",
                fontSize: 11,
                display: "inline-flex",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Admin Live Preview Control Bar */}
      {previewEvent && onStopPreview && (
        <div
          className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50 pointer-events-auto"
          style={{
            background: "rgba(15, 23, 42, 0.96)",
            border: "1px solid rgba(59, 130, 246, 0.55)",
            borderRadius: 999,
            padding: "9px 18px",
            boxShadow: "0 12px 32px rgba(0,0,0,0.6)",
            display: "flex",
            alignItems: "center",
            gap: 14,
          }}
        >
          <span style={{ fontSize: 13, fontWeight: 700, color: "#93c5fd" }}>
            ✨ Previewing: {previewEvent.name} ({previewEvent.intensity})
          </span>
          <button
            type="button"
            onClick={onStopPreview}
            style={{
              background: "rgba(239, 68, 68, 0.2)",
              border: "1px solid rgba(239, 68, 68, 0.5)",
              color: "#fca5a5",
              borderRadius: 999,
              padding: "4px 12px",
              fontSize: 12,
              fontWeight: 700,
              cursor: "pointer",
            }}
          >
            Stop Preview
          </button>
        </div>
      )}

      {/* Subtle Visitor Animation Toggle (Bottom-Left Corner) */}
      {!previewEvent &&
        allowVisitorToggle &&
        activeEvent &&
        activeEvent.animationPreset !== "none" &&
        !reducedMotion && (
          <button
            type="button"
            onClick={toggleVisitorEffects}
            title={
              visitorPaused
                ? `Resume ${activeEvent.name} effects`
                : `Pause ${activeEvent.name} effects`
            }
            aria-label={
              visitorPaused
                ? "Enable seasonal animation"
                : "Pause seasonal animation"
            }
            style={{
              position: "fixed",
              bottom: 20,
              left: 20,
              zIndex: 45,
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "7px 12px",
              borderRadius: 999,
              background: "rgba(17, 24, 39, 0.85)",
              backdropFilter: "blur(10px)",
              border: "1px solid rgba(30, 58, 95, 0.75)",
              color: visitorPaused ? "#64748b" : "#93c5fd",
              fontSize: 11.5,
              fontWeight: 600,
              cursor: "pointer",
              boxShadow: "0 4px 14px rgba(0,0,0,0.35)",
            }}
          >
            <span>{visitorPaused ? "✨" : "⏸"}</span>
            <span className="hidden sm:inline">
              {visitorPaused ? "Effects Off" : "Pause Effects"}
            </span>
          </button>
        )}
    </>
  );
}
