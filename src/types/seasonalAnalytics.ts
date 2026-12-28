export type AnimationPreset =
  | "none"
  | "newyear_fireworks"
  | "christmas_snow"
  | "sinhala_tamil_newyear"
  | "vesak_lanterns"
  | "poson_glow"
  | "thai_pongal"
  | "independence_lk"
  | "valentine_hearts"
  | "eid_crescent_stars"
  | "deepavali_diya"
  | "holi_bokeh"
  | "halloween_amber"
  | "custom_confetti";

export type DurationType = "full_month" | "date_range";
export type IntensityLevel = "low" | "medium" | "high";
export type AnimationMode = "auto" | "manual" | "off";

export interface SeasonalEventItem {
  _id: string;
  name: string;
  slug: string;
  animationPreset: AnimationPreset;
  durationType: DurationType;
  month: number | null;
  startDate: string;
  endDate: string;
  greetingStartDate: string | null;
  greetingEndDate: string | null;
  isRecurringYearly: boolean;
  priority: number;
  isEnabled: boolean;
  intensity: IntensityLevel;
  accentColors: string[];
  greetingText: string;
  showGreetingBanner: boolean;
  showOnMobile: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface ActiveSeasonalPayload {
  active: boolean;
  mode: AnimationMode;
  colomboDate: string;
  allowVisitorToggle: boolean;
  event: {
    id: string;
    name: string;
    slug: string;
    animationPreset: AnimationPreset;
    intensity: IntensityLevel;
    accentColors: string[];
    greetingText: string;
    showGreetingBanner: boolean;
    showOnMobile: boolean;
    themeTier: "Full-Month Season" | "Special Day Override";
  } | null;
}

export interface SeasonalAndAnalyticsSettings {
  animationMode: AnimationMode;
  manualEventId: string | null;
  allowVisitorToggle: boolean;
  globalGreetingEnabled: boolean;
  trackingEnabled: boolean;
  dataRetentionDays: number;
  gaMeasurementId: string;
  clarityProjectId: string;
}

export type VisitorEventType =
  | "page_view"
  | "project_view"
  | "project_click"
  | "cv_download"
  | "contact_submit"
  | "social_click"
  | "animation_toggle";

export type AnalyticsRange = "today" | "7d" | "30d" | "90d" | "all";

export interface AnalyticsDashboardData {
  range: AnalyticsRange;
  kpis: {
    totalPageViews: number;
    uniqueVisitors: number;
    todayVisitors: number;
    activeNow: number;
    projectEngagements: number;
    cvDownloads: number;
    contactSubmits: number;
    socialClicks: number;
  };
  dailyTrend: Array<{
    date: string;
    pageViews: number;
    uniqueVisitors: number;
  }>;
  referrers: Array<{ name: string; count: number }>;
  devices: Array<{ name: string; count: number }>;
  countries: Array<{ name: string; count: number }>;
  topPages: Array<{ path: string; count: number }>;
  topProjects: Array<{ target: string; views: number; clicks: number; total: number }>;
  browsers: Array<{ name: string; count: number }>;
  operatingSystems: Array<{ name: string; count: number }>;
  recentActivity: Array<{
    _id: string;
    eventType: VisitorEventType;
    path: string;
    target: string | null;
    referrerSource: string;
    country: string;
    city: string | null;
    deviceType: string;
    browser: string;
    os: string;
    createdAt: string;
    colomboTime: string;
  }>;
}
