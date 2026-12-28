import crypto from "node:crypto";
import { getColomboDateString } from "@/lib/seasonalEngine";

export const ADMIN_EXCLUDE_COOKIE = "exclude_admin_analytics";

const BOT_REGEX =
  /bot|crawler|spider|crawling|headlesschrome|lighthouse|pingdom|uptime|gtmetrix|facebookexternalhit|twitterbot|linkedinbot|whatsapp|slackbot|discordbot|telegrambot|bingpreview|yandex|baidu|duckduckbot|semrush|ahrefs|mj12bot|dotbot|petalbot|bytespider|curl|wget|python-requests|axios|node-fetch|postman/i;

export function isBotUserAgent(ua: string): boolean {
  if (!ua || ua.trim().length < 8) return true;
  return BOT_REGEX.test(ua);
}

export function parseUserAgent(ua: string): {
  deviceType: "mobile" | "tablet" | "desktop";
  browser: string;
  os: string;
} {
  const s = ua || "";

  let deviceType: "mobile" | "tablet" | "desktop" = "desktop";
  if (/ipad|tablet|playbook|silk|(android(?!.*mobi))/i.test(s)) {
    deviceType = "tablet";
  } else if (
    /mobile|iphone|ipod|blackberry|opera mini|iemobile|wpdesktop|android.*mobi/i.test(
      s
    )
  ) {
    deviceType = "mobile";
  }

  let browser = "Other";
  if (/edg\//i.test(s)) browser = "Edge";
  else if (/opr\/|opera/i.test(s)) browser = "Opera";
  else if (/brave/i.test(s)) browser = "Brave";
  else if (/samsungbrowser/i.test(s)) browser = "Samsung Internet";
  else if (/chrome\/|crios/i.test(s)) browser = "Chrome";
  else if (/firefox\/|fxios/i.test(s)) browser = "Firefox";
  else if (/safari\//i.test(s) && !/chrome|crios|android/i.test(s))
    browser = "Safari";

  let os = "Other";
  if (/windows nt/i.test(s)) os = "Windows";
  else if (/iphone|ipad|ipod/i.test(s)) os = "iOS";
  else if (/android/i.test(s)) os = "Android";
  else if (/mac os x|macintosh/i.test(s)) os = "macOS";
  else if (/cros/i.test(s)) os = "ChromeOS";
  else if (/linux/i.test(s)) os = "Linux";

  return { deviceType, browser, os };
}

export function normalizeReferrer(
  rawReferrer: string | null | undefined,
  ownHost?: string | null
): { referrerSource: string; referrerUrl: string | null } {
  const trimmed = (rawReferrer || "").trim();
  if (!trimmed) return { referrerSource: "Direct", referrerUrl: null };

  try {
    const parsed = new URL(trimmed);
    const host = parsed.hostname.toLowerCase().replace(/^www\./, "");
    const cleanOwn = (ownHost || "").toLowerCase().replace(/^www\./, "").split(":")[0];

    if (
      !host ||
      host === "localhost" ||
      host === "127.0.0.1" ||
      (cleanOwn && host === cleanOwn)
    ) {
      return { referrerSource: "Direct", referrerUrl: null };
    }

    const safeUrl = trimmed.slice(0, 280);
    if (host.includes("google.")) return { referrerSource: "Google", referrerUrl: safeUrl };
    if (host.includes("linkedin.") || host === "lnkd.in")
      return { referrerSource: "LinkedIn", referrerUrl: safeUrl };
    if (host.includes("github.")) return { referrerSource: "GitHub", referrerUrl: safeUrl };
    if (host.includes("fiverr.")) return { referrerSource: "Fiverr", referrerUrl: safeUrl };
    if (host.includes("facebook.") || host === "fb.com" || host === "l.facebook.com" || host === "m.facebook.com")
      return { referrerSource: "Facebook", referrerUrl: safeUrl };
    if (host.includes("youtube.") || host === "youtu.be")
      return { referrerSource: "YouTube", referrerUrl: safeUrl };
    if (host === "t.co" || host.includes("twitter.") || host === "x.com")
      return { referrerSource: "X/Twitter", referrerUrl: safeUrl };
    if (host.includes("instagram.")) return { referrerSource: "Instagram", referrerUrl: safeUrl };
    if (host.includes("whatsapp.")) return { referrerSource: "WhatsApp", referrerUrl: safeUrl };
    if (host.includes("bing.") || host.includes("duckduckgo."))
      return { referrerSource: "Search", referrerUrl: safeUrl };

    return { referrerSource: host.slice(0, 80), referrerUrl: safeUrl };
  } catch {
    return { referrerSource: "Direct", referrerUrl: null };
  }
}

export function extractGeoFromHeaders(headers: Headers): {
  country: string;
  city: string | null;
} {
  // 1. Netlify geo header (JSON or base64 JSON)
  const nfGeo = headers.get("x-nf-geo");
  if (nfGeo) {
    try {
      const decoded = nfGeo.trim().startsWith("{")
        ? nfGeo
        : Buffer.from(nfGeo, "base64").toString("utf8");
      const parsed = JSON.parse(decoded) as {
        country?: { name?: string; code?: string };
        city?: string;
      };
      const country =
        parsed?.country?.name || parsed?.country?.code || "Unknown";
      const city = parsed?.city ? String(parsed.city).slice(0, 80) : null;
      return { country: String(country).slice(0, 80), city };
    } catch {
      // Fall through to other headers
    }
  }

  // 2. Vercel / Cloudflare fallback headers
  const countryCode =
    headers.get("x-vercel-ip-country") ||
    headers.get("cf-ipcountry") ||
    headers.get("x-country-code") ||
    "";
  const cityRaw =
    headers.get("x-vercel-ip-city") || headers.get("cf-ipcity") || "";

  let country = "Unknown";
  if (countryCode && countryCode !== "XX" && countryCode !== "T1") {
    try {
      const displayNames = new Intl.DisplayNames(["en"], { type: "region" });
      country = displayNames.of(countryCode.toUpperCase()) || countryCode.toUpperCase();
    } catch {
      country = countryCode.toUpperCase();
    }
  }

  return {
    country: country.slice(0, 80),
    city: cityRaw ? decodeURIComponent(cityRaw).slice(0, 80) : null,
  };
}

export function extractClientIp(headers: Headers): string {
  const nfIp = headers.get("x-nf-client-connection-ip");
  if (nfIp) return nfIp.trim();
  const cfIp = headers.get("cf-connecting-ip");
  if (cfIp) return cfIp.trim();
  const xff = headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  const realIp = headers.get("x-real-ip");
  if (realIp) return realIp.trim();
  return "0.0.0.0";
}

/**
 * Generates a daily rotating privacy-safe SHA-256 visitor hash.
 * Raw IP is NEVER stored anywhere.
 */
export function buildDailySessionHash(ip: string, userAgent: string): string {
  const secret =
    process.env.ANALYTICS_HASH_SECRET ||
    process.env.NEXTAUTH_SECRET ||
    "portfolio-analytics-fallback-salt";
  const dayColombo = getColomboDateString();
  return crypto
    .createHash("sha256")
    .update(`${ip}|${userAgent}|${dayColombo}|${secret}`)
    .digest("hex");
}

// Lightweight in-memory flood guard per (sessionHash + eventType + path + target)
const recentEventsCache = new Map<string, number>();

export function isRateLimitedEvent(
  sessionHash: string,
  eventType: string,
  path: string,
  target: string | null,
  windowMs = 3000
): boolean {
  const now = Date.now();
  // Prune cache occasionally to prevent unbounded growth
  if (recentEventsCache.size > 2000) {
    for (const [k, ts] of recentEventsCache.entries()) {
      if (now - ts > 60_000) recentEventsCache.delete(k);
    }
  }

  const key = `${sessionHash}:${eventType}:${path}:${target || ""}`;
  const last = recentEventsCache.get(key);
  if (last && now - last < windowMs) {
    return true;
  }
  recentEventsCache.set(key, now);
  return false;
}
