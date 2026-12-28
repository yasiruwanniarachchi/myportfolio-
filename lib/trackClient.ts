"use client";

import type { VisitorEventType } from "@/src/types/seasonalAnalytics";

const recentClientFires = new Map<string, number>();

export function trackEvent(
  eventType: VisitorEventType,
  target?: string | null,
  customPath?: string
): void {
  if (typeof window === "undefined") return;

  const path = customPath || window.location.pathname || "/";
  if (path.startsWith("/admin")) return;

  // Deduplicate immediate double-fires (React Strict Mode / double clicks)
  const key = `${eventType}:${path}:${target || ""}`;
  const now = Date.now();
  const prev = recentClientFires.get(key);
  if (prev && now - prev < 1500) {
    return;
  }
  recentClientFires.set(key, now);

  const payload = JSON.stringify({
    eventType,
    path,
    target: target ? String(target).slice(0, 160) : null,
    referrer: document.referrer || "",
  });

  try {
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      const blob = new Blob([payload], { type: "application/json" });
      const sent = navigator.sendBeacon("/api/track", blob);
      if (sent) return;
    }
  } catch {
    // Fallback to fetch below
  }

  try {
    void fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    });
  } catch {
    // Never disrupt UX for analytics
  }
}
