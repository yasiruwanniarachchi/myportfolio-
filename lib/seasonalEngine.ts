import type {
  ActiveSeasonalPayload,
  AnimationMode,
  AnimationPreset,
  DurationType,
  IntensityLevel,
  SeasonalEventItem,
} from "@/src/types/seasonalAnalytics";

export const COLOMBO_TZ = "Asia/Colombo";

export const PRESET_LABELS: Record<AnimationPreset, string> = {
  none: "None (Greeting Only)",
  newyear_fireworks: "New Year Fireworks",
  christmas_snow: "Christmas Snow",
  sinhala_tamil_newyear: "Sinhala & Tamil New Year (Avurudu)",
  vesak_lanterns: "Vesak Lanterns & Golden Dust",
  poson_glow: "Poson Serene Glow",
  thai_pongal: "Thai Pongal Harvest Glow",
  independence_lk: "Sri Lanka Independence Ribbons",
  valentine_hearts: "Valentine Minimalist Hearts",
  eid_crescent_stars: "Eid Twinkling Crescent Stars",
  deepavali_diya: "Deepavali Diya Embers",
  holi_bokeh: "Holi Pastel Bokeh",
  halloween_amber: "Halloween Amber Motes",
  custom_confetti: "Custom Celebration Confetti",
};

export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
] as const;

export function getColomboDateString(date: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: COLOMBO_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function formatColomboDateTime(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : date;
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: COLOMBO_TZ,
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(d);
}

export function getMonthDateBounds(year: number, month: number): {
  startDate: string;
  endDate: string;
} {
  const safeMonth = Math.min(12, Math.max(1, Math.floor(month)));
  const lastDay = new Date(Date.UTC(year, safeMonth, 0)).getUTCDate();
  const mm = String(safeMonth).padStart(2, "0");
  const dd = String(lastDay).padStart(2, "0");
  return {
    startDate: `${year}-${mm}-01`,
    endDate: `${year}-${mm}-${dd}`,
  };
}

export function getThemeTier(
  priority: number
): "Full-Month Season" | "Special Day Override" {
  return priority <= 20 ? "Full-Month Season" : "Special Day Override";
}

function parseYMD(ymd: string): { year: number; month: number; day: number } | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec((ymd || "").trim());
  if (!match) return null;
  return {
    year: Number(match[1]),
    month: Number(match[2]),
    day: Number(match[3]),
  };
}

function mdString(ymd: string): string {
  const p = parseYMD(ymd);
  if (!p) return "";
  return `${String(p.month).padStart(2, "0")}-${String(p.day).padStart(2, "0")}`;
}

export function isDateInRange(
  todayYMD: string,
  startDate: string,
  endDate: string,
  isRecurringYearly: boolean
): boolean {
  if (!startDate || !endDate) return false;
  if (!isRecurringYearly) {
    return todayYMD >= startDate && todayYMD <= endDate;
  }
  const todayMD = mdString(todayYMD);
  const startMD = mdString(startDate);
  const endMD = mdString(endDate);
  if (!todayMD || !startMD || !endMD) return false;

  if (startMD <= endMD) {
    return todayMD >= startMD && todayMD <= endMD;
  }
  // Year-wrap range (e.g. 12-30 -> 01-02)
  return todayMD >= startMD || todayMD <= endMD;
}

export function doesEventMatchDate(
  event: Pick<
    SeasonalEventItem,
    "durationType" | "month" | "startDate" | "endDate" | "isRecurringYearly"
  >,
  todayYMD: string
): boolean {
  const parsedToday = parseYMD(todayYMD);
  if (!parsedToday) return false;

  if (event.durationType === "full_month") {
    const targetMonth =
      typeof event.month === "number" && event.month >= 1 && event.month <= 12
        ? event.month
        : parseYMD(event.startDate)?.month ?? null;
    if (!targetMonth) return false;

    if (event.isRecurringYearly) {
      return parsedToday.month === targetMonth;
    }
    const startParsed = parseYMD(event.startDate);
    if (startParsed) {
      return (
        parsedToday.year === startParsed.year &&
        parsedToday.month === targetMonth
      );
    }
    return parsedToday.month === targetMonth;
  }

  return isDateInRange(
    todayYMD,
    event.startDate,
    event.endDate,
    event.isRecurringYearly
  );
}

/**
 * Estimates event duration in calendar days for tie-breaking when two events
 * share the exact same priority (shorter / more specific event wins).
 */
export function getEventDurationDays(
  event: Pick<
    SeasonalEventItem,
    "durationType" | "month" | "startDate" | "endDate" | "isRecurringYearly"
  >
): number {
  if (event.durationType === "full_month") {
    const m = event.month || parseYMD(event.startDate)?.month || 1;
    return new Date(Date.UTC(2026, m, 0)).getUTCDate();
  }
  const s = parseYMD(event.startDate);
  const e = parseYMD(event.endDate);
  if (!s || !e) return 365;

  const refYear = 2026;
  const startUtc = Date.UTC(
    event.isRecurringYearly ? refYear : s.year,
    s.month - 1,
    s.day
  );
  let endYear = event.isRecurringYearly ? refYear : e.year;
  let endUtc = Date.UTC(endYear, e.month - 1, e.day);

  if (event.isRecurringYearly && endUtc < startUtc) {
    endYear += 1;
    endUtc = Date.UTC(endYear, e.month - 1, e.day);
  }
  const diffDays = Math.round((endUtc - startUtc) / 86_400_000) + 1;
  return Math.max(1, diffDays);
}

export function shouldShowGreetingOnDate(
  event: Pick<
    SeasonalEventItem,
    | "showGreetingBanner"
    | "greetingText"
    | "greetingStartDate"
    | "greetingEndDate"
    | "isRecurringYearly"
  >,
  todayYMD: string,
  globalGreetingEnabled: boolean
): boolean {
  if (!globalGreetingEnabled || !event.showGreetingBanner) return false;
  if (!event.greetingText || !event.greetingText.trim()) return false;

  if (event.greetingStartDate && event.greetingEndDate) {
    return isDateInRange(
      todayYMD,
      event.greetingStartDate,
      event.greetingEndDate,
      event.isRecurringYearly
    );
  }
  return true;
}

export function resolveActiveSeasonalEvent(params: {
  events: SeasonalEventItem[];
  animationMode: AnimationMode;
  manualEventId: string | null;
  allowVisitorToggle: boolean;
  globalGreetingEnabled: boolean;
  colomboDate?: string;
}): ActiveSeasonalPayload {
  const colomboDate = params.colomboDate || getColomboDateString();
  const mode = params.animationMode || "auto";

  if (mode === "off") {
    return {
      active: false,
      mode,
      colomboDate,
      allowVisitorToggle: params.allowVisitorToggle,
      event: null,
    };
  }

  let selected: SeasonalEventItem | null = null;

  if (mode === "manual") {
    if (params.manualEventId) {
      selected =
        params.events.find(
          (e) =>
            e._id === params.manualEventId || e.slug === params.manualEventId
        ) || null;
    }
  } else {
    const matching = params.events.filter(
      (e) => e.isEnabled && doesEventMatchDate(e, colomboDate)
    );

    matching.sort((a, b) => {
      if (b.priority !== a.priority) return b.priority - a.priority;
      const durDiff = getEventDurationDays(a) - getEventDurationDays(b);
      if (durDiff !== 0) return durDiff;
      return a.name.localeCompare(b.name);
    });

    selected = matching[0] || null;
  }

  if (!selected) {
    return {
      active: false,
      mode,
      colomboDate,
      allowVisitorToggle: params.allowVisitorToggle,
      event: null,
    };
  }

  const showGreeting =
    mode === "manual"
      ? Boolean(
          params.globalGreetingEnabled &&
            selected.showGreetingBanner &&
            selected.greetingText?.trim()
        )
      : shouldShowGreetingOnDate(
          selected,
          colomboDate,
          params.globalGreetingEnabled
        );

  return {
    active: true,
    mode,
    colomboDate,
    allowVisitorToggle: params.allowVisitorToggle,
    event: {
      id: selected._id,
      name: selected.name,
      slug: selected.slug,
      animationPreset: selected.animationPreset,
      intensity: selected.intensity || "low",
      accentColors:
        Array.isArray(selected.accentColors) && selected.accentColors.length > 0
          ? selected.accentColors
          : ["#3b82f6", "#6366f1"],
      greetingText: showGreeting ? selected.greetingText : "",
      showGreetingBanner: showGreeting,
      showOnMobile: selected.showOnMobile ?? true,
      themeTier: getThemeTier(selected.priority),
    },
  };
}

/**
 * Finds pairs of enabled events that overlap on at least one calendar day in a
 * reference year with the exact same priority (for Admin Panel warning badges).
 */
export function findSamePriorityOverlaps(
  events: SeasonalEventItem[],
  refYear = 2026
): Array<{ eventA: string; eventB: string; priority: number; sampleDate: string }> {
  const enabled = events.filter((e) => e.isEnabled);
  const warnings = new Map<
    string,
    { eventA: string; eventB: string; priority: number; sampleDate: string }
  >();

  for (let m = 1; m <= 12; m++) {
    const days = new Date(Date.UTC(refYear, m, 0)).getUTCDate();
    for (let d = 1; d <= days; d++) {
      const ymd = `${refYear}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
      const dayMatches = enabled.filter((ev) => doesEventMatchDate(ev, ymd));
      for (let i = 0; i < dayMatches.length; i++) {
        for (let j = i + 1; j < dayMatches.length; j++) {
          const a = dayMatches[i];
          const b = dayMatches[j];
          if (a.priority === b.priority) {
            const pairKey = [a._id, b._id].sort().join("|");
            if (!warnings.has(pairKey)) {
              warnings.set(pairKey, {
                eventA: a.name,
                eventB: b.name,
                priority: a.priority,
                sampleDate: ymd,
              });
            }
          }
        }
      }
    }
  }
  return Array.from(warnings.values());
}

export function slugifyEventName(name: string): string {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}

// ─── Full-Month + Special-Day Default Seed Events ────────────────────────────

export type SeedSeasonalEvent = Omit<
  SeasonalEventItem,
  "_id" | "createdAt" | "updatedAt"
>;

export function getDefaultSeasonalEvents(
  year: number = Number(getColomboDateString().slice(0, 4)) || 2026
): SeedSeasonalEvent[] {
  const y = String(year);
  return [
    {
      name: "Happy New Year Season",
      slug: "new-year-season",
      animationPreset: "newyear_fireworks",
      durationType: "full_month",
      month: 1,
      startDate: `${y}-01-01`,
      endDate: `${y}-01-31`,
      greetingStartDate: `${y}-01-01`,
      greetingEndDate: `${y}-01-07`,
      isRecurringYearly: true,
      priority: 10,
      isEnabled: true,
      intensity: "low",
      accentColors: ["#fbbf24", "#38bdf8", "#f472b6"],
      greetingText: `Happy New Year ${y}! Wishing you an inspiring year ahead.`,
      showGreetingBanner: true,
      showOnMobile: true,
    },
    {
      name: "Thai Pongal",
      slug: "thai-pongal",
      animationPreset: "thai_pongal",
      durationType: "date_range",
      month: null,
      startDate: `${y}-01-14`,
      endDate: `${y}-01-15`,
      greetingStartDate: null,
      greetingEndDate: null,
      isRecurringYearly: true,
      priority: 50,
      isEnabled: true,
      intensity: "medium",
      accentColors: ["#f59e0b", "#fbbf24", "#f97316"],
      greetingText: "Iniya Thai Pongal Nalvazhthukkal! Happy Thai Pongal!",
      showGreetingBanner: true,
      showOnMobile: true,
    },
    {
      name: "Sri Lanka Independence Day",
      slug: "sri-lanka-independence-day",
      animationPreset: "independence_lk",
      durationType: "date_range",
      month: null,
      startDate: `${y}-02-01`,
      endDate: `${y}-02-07`,
      greetingStartDate: `${y}-02-04`,
      greetingEndDate: `${y}-02-04`,
      isRecurringYearly: true,
      priority: 50,
      isEnabled: true,
      intensity: "low",
      accentColors: ["#8d153a", "#eb7400", "#00534e", "#ffbe29"],
      greetingText: "Happy Independence Day, Sri Lanka! 🇱🇰",
      showGreetingBanner: true,
      showOnMobile: true,
    },
    {
      name: "Valentine's Day",
      slug: "valentines-day",
      animationPreset: "valentine_hearts",
      durationType: "date_range",
      month: null,
      startDate: `${y}-02-10`,
      endDate: `${y}-02-15`,
      greetingStartDate: `${y}-02-14`,
      greetingEndDate: `${y}-02-14`,
      isRecurringYearly: true,
      priority: 50,
      isEnabled: true,
      intensity: "low",
      accentColors: ["#f43f5e", "#fb7185", "#fda4af"],
      greetingText: "Happy Valentine's Day!",
      showGreetingBanner: true,
      showOnMobile: true,
    },
    {
      name: "Holi / Festival of Colors",
      slug: "holi-festival",
      animationPreset: "holi_bokeh",
      durationType: "date_range",
      month: null,
      startDate: `${y}-03-04`,
      endDate: `${y}-03-04`,
      greetingStartDate: null,
      greetingEndDate: null,
      isRecurringYearly: false,
      priority: 50,
      isEnabled: false,
      intensity: "medium",
      accentColors: ["#ec4899", "#a855f7", "#38bdf8", "#facc15"],
      greetingText: "Happy Holi! Wishing you a vibrant Festival of Colors.",
      showGreetingBanner: true,
      showOnMobile: true,
    },
    {
      name: "Eid al-Fitr / Ramadan",
      slug: "eid-al-fitr",
      animationPreset: "eid_crescent_stars",
      durationType: "date_range",
      month: null,
      startDate: `${y}-03-20`,
      endDate: `${y}-03-21`,
      greetingStartDate: null,
      greetingEndDate: null,
      isRecurringYearly: false,
      priority: 50,
      isEnabled: false,
      intensity: "medium",
      accentColors: ["#fbbf24", "#34d399", "#fef08a"],
      greetingText: "Eid Mubarak! Wishing you peace, joy, and prosperity.",
      showGreetingBanner: true,
      showOnMobile: true,
    },
    {
      name: "Sinhala & Tamil New Year Season",
      slug: "sinhala-tamil-new-year-season",
      animationPreset: "sinhala_tamil_newyear",
      durationType: "full_month",
      month: 4,
      startDate: `${y}-04-01`,
      endDate: `${y}-04-30`,
      greetingStartDate: `${y}-04-12`,
      greetingEndDate: `${y}-04-17`,
      isRecurringYearly: true,
      priority: 10,
      isEnabled: true,
      intensity: "low",
      accentColors: ["#f59e0b", "#ef4444", "#fde047"],
      greetingText: "Warm Sinhala & Tamil New Year Wishes!",
      showGreetingBanner: true,
      showOnMobile: true,
    },
    {
      name: "Aluth Avurudda Peak Days",
      slug: "aluth-avurudda-peak-days",
      animationPreset: "sinhala_tamil_newyear",
      durationType: "date_range",
      month: null,
      startDate: `${y}-04-13`,
      endDate: `${y}-04-15`,
      greetingStartDate: null,
      greetingEndDate: null,
      isRecurringYearly: true,
      priority: 50,
      isEnabled: true,
      intensity: "medium",
      accentColors: ["#fbbf24", "#ef4444", "#f97316"],
      greetingText: "Suba Aluth Avuruddak! / Happy Sinhala & Tamil New Year!",
      showGreetingBanner: true,
      showOnMobile: true,
    },
    {
      name: "Vesak Season",
      slug: "vesak-season",
      animationPreset: "vesak_lanterns",
      durationType: "full_month",
      month: 5,
      startDate: `${y}-05-01`,
      endDate: `${y}-05-31`,
      greetingStartDate: null,
      greetingEndDate: null,
      isRecurringYearly: true,
      priority: 10,
      isEnabled: true,
      intensity: "low",
      accentColors: ["#fbbf24", "#f59e0b", "#fef3c7", "#38bdf8"],
      greetingText: "May this Vesak bring peace, light, and wisdom.",
      showGreetingBanner: true,
      showOnMobile: true,
    },
    {
      name: "Poson Season",
      slug: "poson-season",
      animationPreset: "poson_glow",
      durationType: "full_month",
      month: 6,
      startDate: `${y}-06-01`,
      endDate: `${y}-06-30`,
      greetingStartDate: null,
      greetingEndDate: null,
      isRecurringYearly: true,
      priority: 10,
      isEnabled: true,
      intensity: "low",
      accentColors: ["#fef9c3", "#fde047", "#e2e8f0"],
      greetingText: "Wishing you a serene and blessed Poson season.",
      showGreetingBanner: true,
      showOnMobile: true,
    },
    {
      name: "Halloween",
      slug: "halloween",
      animationPreset: "halloween_amber",
      durationType: "date_range",
      month: null,
      startDate: `${y}-10-25`,
      endDate: `${y}-10-31`,
      greetingStartDate: `${y}-10-31`,
      greetingEndDate: `${y}-10-31`,
      isRecurringYearly: true,
      priority: 40,
      isEnabled: true,
      intensity: "low",
      accentColors: ["#f97316", "#a855f7", "#fbbf24"],
      greetingText: "Happy Halloween!",
      showGreetingBanner: true,
      showOnMobile: true,
    },
    {
      name: "Deepavali",
      slug: "deepavali",
      animationPreset: "deepavali_diya",
      durationType: "date_range",
      month: null,
      startDate: `${y}-11-08`,
      endDate: `${y}-11-09`,
      greetingStartDate: null,
      greetingEndDate: null,
      isRecurringYearly: false,
      priority: 50,
      isEnabled: false,
      intensity: "medium",
      accentColors: ["#f59e0b", "#fbbf24", "#fb7185"],
      greetingText: "Happy Deepavali! May the festival of lights shine bright.",
      showGreetingBanner: true,
      showOnMobile: true,
    },
    {
      name: "Christmas Season",
      slug: "christmas-season",
      animationPreset: "christmas_snow",
      durationType: "date_range",
      month: null,
      startDate: `${y}-12-01`,
      endDate: `${y}-12-30`,
      greetingStartDate: `${y}-12-18`,
      greetingEndDate: `${y}-12-26`,
      isRecurringYearly: true,
      priority: 10,
      isEnabled: true,
      intensity: "low",
      accentColors: ["#e0f2fe", "#93c5fd", "#ffffff"],
      greetingText: "Merry Christmas & Warm Season's Greetings!",
      showGreetingBanner: true,
      showOnMobile: true,
    },
    {
      name: "New Year's Eve Celebration",
      slug: "new-years-eve-celebration",
      animationPreset: "newyear_fireworks",
      durationType: "date_range",
      month: null,
      startDate: `${y}-12-31`,
      endDate: `${y}-12-31`,
      greetingStartDate: null,
      greetingEndDate: null,
      isRecurringYearly: true,
      priority: 50,
      isEnabled: true,
      intensity: "medium",
      accentColors: ["#fbbf24", "#38bdf8", "#f472b6", "#a78bfa"],
      greetingText: "Happy New Year's Eve! Cheers to new milestones ahead.",
      showGreetingBanner: true,
      showOnMobile: true,
    },
    {
      name: "Portfolio Celebration / Custom Milestone",
      slug: "portfolio-celebration-custom",
      animationPreset: "custom_confetti",
      durationType: "date_range",
      month: null,
      startDate: `${y}-07-01`,
      endDate: `${y}-07-03`,
      greetingStartDate: null,
      greetingEndDate: null,
      isRecurringYearly: false,
      priority: 80,
      isEnabled: false,
      intensity: "medium",
      accentColors: ["#3b82f6", "#6366f1", "#34d399", "#fbbf24"],
      greetingText: "Celebrating a new engineering milestone!",
      showGreetingBanner: true,
      showOnMobile: true,
    },
  ];
}

export const DEFAULT_SEASONAL_ANALYTICS_SETTINGS = {
  animationMode: "auto" as AnimationMode,
  manualEventId: null as string | null,
  allowVisitorToggle: true,
  globalGreetingEnabled: true,
  trackingEnabled: true,
  dataRetentionDays: 180,
  gaMeasurementId: "",
  clarityProjectId: "",
};

export function sanitizeDurationType(raw: unknown): DurationType {
  return raw === "full_month" ? "full_month" : "date_range";
}

export function sanitizeIntensity(raw: unknown): IntensityLevel {
  if (raw === "medium" || raw === "high") return raw;
  return "low";
}
