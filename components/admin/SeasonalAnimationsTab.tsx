"use client";

import { useState, useMemo } from "react";
import toast from "react-hot-toast";
import type {
  AnimationMode,
  AnimationPreset,
  DurationType,
  IntensityLevel,
  SeasonalAndAnalyticsSettings,
  SeasonalEventItem,
} from "@/src/types/seasonalAnalytics";
import {
  MONTH_NAMES,
  PRESET_LABELS,
  findSamePriorityOverlaps,
  getColomboDateString,
  getMonthDateBounds,
  getThemeTier,
  resolveActiveSeasonalEvent,
} from "@/lib/seasonalEngine";
import SeasonalOverlay from "@/components/portfolio/SeasonalOverlay";
import {
  BORDER_COLOR,
  CARD_BG,
  GRAD,
  cardStyle,
  deleteBtnStyle,
  editBtnStyle,
  inputStyle,
  labelStyle,
  primaryBtnStyle,
} from "./adminStyles";

const PRESET_OPTIONS = Object.keys(PRESET_LABELS) as AnimationPreset[];

interface EventFormState {
  name: string;
  animationPreset: AnimationPreset;
  durationType: DurationType;
  month: number;
  startDate: string;
  endDate: string;
  greetingStartDate: string;
  greetingEndDate: string;
  isRecurringYearly: boolean;
  priority: number;
  isEnabled: boolean;
  intensity: IntensityLevel;
  accentColors: string[];
  greetingText: string;
  showGreetingBanner: boolean;
  showOnMobile: boolean;
}

function buildEmptyEventForm(): EventFormState {
  const today = getColomboDateString();
  const month = Number(today.slice(5, 7)) || 1;
  return {
    name: "",
    animationPreset: "custom_confetti",
    durationType: "date_range",
    month,
    startDate: today,
    endDate: today,
    greetingStartDate: "",
    greetingEndDate: "",
    isRecurringYearly: true,
    priority: 50,
    isEnabled: true,
    intensity: "low",
    accentColors: ["#3b82f6", "#6366f1", "#fbbf24"],
    greetingText: "",
    showGreetingBanner: true,
    showOnMobile: true,
  };
}

function eventToForm(ev: SeasonalEventItem): EventFormState {
  const parsedMonth =
    ev.month || Number((ev.startDate || "").slice(5, 7)) || 1;
  return {
    name: ev.name || "",
    animationPreset: ev.animationPreset || "none",
    durationType: ev.durationType || "date_range",
    month: parsedMonth,
    startDate: ev.startDate || getColomboDateString(),
    endDate: ev.endDate || getColomboDateString(),
    greetingStartDate: ev.greetingStartDate || "",
    greetingEndDate: ev.greetingEndDate || "",
    isRecurringYearly: Boolean(ev.isRecurringYearly),
    priority: ev.priority ?? 50,
    isEnabled: ev.isEnabled ?? true,
    intensity: ev.intensity || "low",
    accentColors:
      Array.isArray(ev.accentColors) && ev.accentColors.length > 0
        ? ev.accentColors
        : ["#3b82f6", "#6366f1"],
    greetingText: ev.greetingText || "",
    showGreetingBanner: ev.showGreetingBanner ?? true,
    showOnMobile: ev.showOnMobile ?? true,
  };
}

export default function SeasonalAnimationsTab({
  events,
  setEvents,
  settings,
  setSettings,
  onMutated,
}: {
  events: SeasonalEventItem[];
  setEvents: React.Dispatch<React.SetStateAction<SeasonalEventItem[]>>;
  settings: SeasonalAndAnalyticsSettings;
  setSettings: React.Dispatch<React.SetStateAction<SeasonalAndAnalyticsSettings>>;
  onMutated: () => void;
}) {
  const [savingSettings, setSavingSettings] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [search, setSearch] = useState("");
  const [filterMode, setFilterMode] = useState<
    "all" | "enabled" | "disabled" | "full_month" | "recurring" | "movable"
  >("all");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<EventFormState>(() => buildEmptyEventForm());
  const [savingEvent, setSavingEvent] = useState(false);
  const [newColorHex, setNewColorHex] = useState("#38bdf8");
  const [previewEvent, setPreviewEvent] = useState<SeasonalEventItem | null>(
    null
  );

  const colomboDate = getColomboDateString();
  const currentYear = Number(colomboDate.slice(0, 4)) || 2026;

  // Live resolution computed identically to /api/seasonal-active
  const liveResolved = useMemo(
    () =>
      resolveActiveSeasonalEvent({
        events,
        animationMode: settings.animationMode,
        manualEventId: settings.manualEventId,
        allowVisitorToggle: settings.allowVisitorToggle,
        globalGreetingEnabled: settings.globalGreetingEnabled,
        colomboDate,
      }),
    [events, settings, colomboDate]
  );

  // Same-priority overlap warnings
  const overlapWarnings = useMemo(
    () => findSamePriorityOverlaps(events, currentYear),
    [events, currentYear]
  );

  // 12-Month Calendar Overview data
  const calendarByMonth = useMemo(() => {
    return MONTH_NAMES.map((label, idx) => {
      const m = idx + 1;
      const monthEvents = events.filter((ev) => {
        if (!ev.isEnabled) return false;
        if (ev.durationType === "full_month") {
          const targetM = ev.month || Number(ev.startDate?.slice(5, 7));
          return targetM === m;
        }
        const sM = Number(ev.startDate?.slice(5, 7));
        const eM = Number(ev.endDate?.slice(5, 7));
        if (!sM || !eM) return false;
        if (sM <= eM) return m >= sM && m <= eM;
        return m >= sM || m <= eM; // Year wrap
      });

      const baseSeasons = monthEvents.filter((e) => e.priority <= 20);
      const overrides = monthEvents
        .filter((e) => e.priority > 20)
        .sort((a, b) => b.priority - a.priority);

      return { month: m, shortLabel: label.slice(0, 3), baseSeasons, overrides };
    });
  }, [events]);

  const filteredEvents = useMemo(() => {
    return events.filter((ev) => {
      if (
        search.trim() &&
        !`${ev.name} ${ev.animationPreset} ${ev.greetingText}`
          .toLowerCase()
          .includes(search.trim().toLowerCase())
      ) {
        return false;
      }
      if (filterMode === "enabled" && !ev.isEnabled) return false;
      if (filterMode === "disabled" && ev.isEnabled) return false;
      if (filterMode === "full_month" && ev.durationType !== "full_month")
        return false;
      if (filterMode === "recurring" && !ev.isRecurringYearly) return false;
      if (filterMode === "movable" && ev.isRecurringYearly) return false;
      return true;
    });
  }, [events, search, filterMode]);

  const handleSaveGlobalSettings = async () => {
    setSavingSettings(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          animationMode: settings.animationMode,
          manualEventId: settings.manualEventId,
          allowVisitorToggle: settings.allowVisitorToggle,
          globalGreetingEnabled: settings.globalGreetingEnabled,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error);
      setSettings((prev) => ({ ...prev, ...json.data }));
      toast.success("Seasonal settings saved & live cache revalidated!");
      onMutated();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to save settings");
    } finally {
      setSavingSettings(false);
    }
  };

  const handleSeedEvents = async (updateDefaults = false) => {
    if (
      updateDefaults &&
      !confirm(
        "Reset all default seasonal events to the Full-Month + Special-Day configuration? Custom events with unique slugs will be kept."
      )
    ) {
      return;
    }
    setSeeding(true);
    const toastId = toast.loading(
      updateDefaults
        ? "Resetting default seasonal schedule..."
        : "Seeding Sri Lanka + Global seasonal events..."
    );
    try {
      const res = await fetch("/api/admin/seasonal-events/seed", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ updateDefaults }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error);
      setEvents(json.data || []);
      toast.success(
        `Done! Inserted: ${json.summary.inserted}, Updated: ${json.summary.updated}, Skipped: ${json.summary.skipped}`,
        { id: toastId }
      );
      onMutated();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Seed failed", {
        id: toastId,
      });
    } finally {
      setSeeding(false);
    }
  };

  const openCreateModal = () => {
    setEditingId(null);
    setForm(buildEmptyEventForm());
    setModalOpen(true);
  };

  const openEditModal = (ev: SeasonalEventItem) => {
    setEditingId(ev._id);
    setForm(eventToForm(ev));
    setModalOpen(true);
  };

  const handleDurationModeChange = (nextMode: DurationType) => {
    if (nextMode === "full_month") {
      const bounds = getMonthDateBounds(currentYear, form.month);
      setForm((p) => ({
        ...p,
        durationType: "full_month",
        startDate: bounds.startDate,
        endDate: bounds.endDate,
        priority: p.priority > 20 ? 10 : p.priority,
      }));
    } else {
      setForm((p) => ({
        ...p,
        durationType: "date_range",
      }));
    }
  };

  const handleMonthPick = (monthNum: number) => {
    const bounds = getMonthDateBounds(currentYear, monthNum);
    setForm((p) => ({
      ...p,
      month: monthNum,
      startDate: bounds.startDate,
      endDate: bounds.endDate,
    }));
  };

  const handleSaveEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingEvent(true);
    try {
      const payload = {
        ...form,
        month: form.durationType === "full_month" ? form.month : null,
        greetingStartDate: form.greetingStartDate.trim() || null,
        greetingEndDate: form.greetingEndDate.trim() || null,
      };
      const url = editingId
        ? `/api/admin/seasonal-events/${editingId}`
        : "/api/admin/seasonal-events";
      const res = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error);

      if (editingId) {
        setEvents((prev) =>
          prev.map((item) => (item._id === editingId ? json.data : item))
        );
        toast.success("Seasonal event updated!");
      } else {
        setEvents((prev) => [...prev, json.data]);
        toast.success("Seasonal event created!");
      }
      setModalOpen(false);
      onMutated();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to save event");
    } finally {
      setSavingEvent(false);
    }
  };

  const handleToggleEnabled = async (ev: SeasonalEventItem) => {
    const nextEnabled = !ev.isEnabled;
    setEvents((prev) =>
      prev.map((item) =>
        item._id === ev._id ? { ...item, isEnabled: nextEnabled } : item
      )
    );
    try {
      const res = await fetch(`/api/admin/seasonal-events/${ev._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isEnabled: nextEnabled }),
      });
      if (!res.ok) throw new Error();
      onMutated();
    } catch {
      setEvents((prev) =>
        prev.map((item) =>
          item._id === ev._id ? { ...item, isEnabled: !nextEnabled } : item
        )
      );
      toast.error("Failed to toggle status");
    }
  };

  const handleDuplicate = async (ev: SeasonalEventItem) => {
    try {
      const res = await fetch("/api/admin/seasonal-events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: `${ev.name} (Copy)`,
          animationPreset: ev.animationPreset,
          durationType: ev.durationType,
          month: ev.month,
          startDate: ev.startDate,
          endDate: ev.endDate,
          greetingStartDate: ev.greetingStartDate,
          greetingEndDate: ev.greetingEndDate,
          isRecurringYearly: ev.isRecurringYearly,
          priority: ev.priority,
          isEnabled: false,
          intensity: ev.intensity,
          accentColors: ev.accentColors,
          greetingText: ev.greetingText,
          showGreetingBanner: ev.showGreetingBanner,
          showOnMobile: ev.showOnMobile,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error);
      setEvents((prev) => [...prev, json.data]);
      toast.success("Event duplicated (disabled by default)");
      onMutated();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Duplicate failed");
    }
  };

  const handleDelete = async (ev: SeasonalEventItem) => {
    if (!confirm(`Delete seasonal event "${ev.name}"?`)) return;
    const prev = events;
    setEvents((list) => list.filter((x) => x._id !== ev._id));
    try {
      const res = await fetch(`/api/admin/seasonal-events/${ev._id}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error();
      if (previewEvent?._id === ev._id) setPreviewEvent(null);
      toast.success("Event deleted");
      onMutated();
    } catch {
      setEvents(prev);
      toast.error("Delete failed");
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
      {/* Live Preview Canvas inside Admin Panel */}
      {previewEvent && (
        <SeasonalOverlay
          previewEvent={{
            id: previewEvent._id,
            name: previewEvent.name,
            slug: previewEvent.slug,
            animationPreset: previewEvent.animationPreset,
            intensity: previewEvent.intensity,
            accentColors: previewEvent.accentColors,
            greetingText: previewEvent.greetingText,
            showGreetingBanner: previewEvent.showGreetingBanner,
            showOnMobile: true,
          }}
          onStopPreview={() => setPreviewEvent(null)}
        />
      )}

      {/* 1. Live Status Card + Global Controls */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
          gap: 20,
        }}
      >
        {/* Live Status Card */}
        <div
          style={{
            ...cardStyle,
            border: "1px solid rgba(59, 130, 246, 0.45)",
            background:
              "linear-gradient(145deg, rgba(17,24,39,0.98) 0%, rgba(15,23,42,0.92) 100%)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <span style={{ fontSize: 12, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.08em", color: "#60a5fa" }}>
              Live Visitor Status · Asia/Colombo
            </span>
            <span style={{ fontSize: 12, fontWeight: 700, color: "#94a3b8" }}>
              📅 {colomboDate}
            </span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
            <span
              style={{
                width: 10,
                height: 10,
                borderRadius: "50%",
                background: liveResolved.active ? "#10b981" : "#64748b",
                boxShadow: liveResolved.active ? "0 0 12px #10b981" : "none",
              }}
            />
            <h3 style={{ margin: 0, fontSize: 19, fontWeight: 800, color: "#ffffff" }}>
              {liveResolved.event
                ? liveResolved.event.name
                : settings.animationMode === "off"
                ? "All Animations Disabled"
                : "No Active Event Today"}
            </h3>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
            <span style={{ fontSize: 11.5, fontWeight: 700, padding: "3px 10px", borderRadius: 999, background: "rgba(59,130,246,0.16)", color: "#93c5fd" }}>
              Mode: {settings.animationMode.toUpperCase()}
            </span>
            {liveResolved.event && (
              <>
                <span style={{ fontSize: 11.5, fontWeight: 700, padding: "3px 10px", borderRadius: 999, background: "rgba(99,102,241,0.18)", color: "#c7d2fe" }}>
                  {liveResolved.event.themeTier}
                </span>
                <span style={{ fontSize: 11.5, fontWeight: 700, padding: "3px 10px", borderRadius: 999, background: "rgba(16,185,129,0.14)", color: "#34d399" }}>
                  {PRESET_LABELS[liveResolved.event.animationPreset]} ·{" "}
                  {liveResolved.event.intensity}
                </span>
              </>
            )}
          </div>

          {liveResolved.event?.greetingText && (
            <p
              style={{
                margin: "12px 0 0",
                padding: "9px 12px",
                borderRadius: 10,
                background: "rgba(11,17,32,0.8)",
                border: "1px solid rgba(30,58,95,0.7)",
                fontSize: 12.5,
                color: "#cbd5e1",
              }}
            >
              Banner: &ldquo;{liveResolved.event.greetingText}&rdquo;
            </p>
          )}
        </div>

        {/* Global Controls */}
        <div style={cardStyle}>
          <h3 style={{ margin: "0 0 14px", fontSize: 16, fontWeight: 800, color: "#fff" }}>
            🎛️ Global Animation Controls
          </h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                <label style={labelStyle}>Animation Mode</label>
                <select
                  value={settings.animationMode}
                  onChange={(e) =>
                    setSettings((p) => ({
                      ...p,
                      animationMode: e.target.value as AnimationMode,
                    }))
                  }
                  style={inputStyle}
                >
                  <option value="auto" style={{ background: "#111827" }}>
                    Auto Schedule
                  </option>
                  <option value="manual" style={{ background: "#111827" }}>
                    Force Manual Event
                  </option>
                  <option value="off" style={{ background: "#111827" }}>
                    All Off
                  </option>
                </select>
              </div>

              <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                <label style={labelStyle}>Manual Event</label>
                <select
                  disabled={settings.animationMode !== "manual"}
                  value={settings.manualEventId || ""}
                  onChange={(e) =>
                    setSettings((p) => ({
                      ...p,
                      manualEventId: e.target.value || null,
                    }))
                  }
                  style={{
                    ...inputStyle,
                    opacity: settings.animationMode === "manual" ? 1 : 0.5,
                  }}
                >
                  <option value="" style={{ background: "#111827" }}>
                    -- Choose Event --
                  </option>
                  {events.map((ev) => (
                    <option key={ev._id} value={ev._id} style={{ background: "#111827" }}>
                      {ev.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
              <label style={{ display: "inline-flex", alignItems: "center", gap: 7, fontSize: 13, color: "#cbd5e1", cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={settings.allowVisitorToggle}
                  onChange={(e) =>
                    setSettings((p) => ({
                      ...p,
                      allowVisitorToggle: e.target.checked,
                    }))
                  }
                />
                <span>Allow visitor pause toggle</span>
              </label>

              <label style={{ display: "inline-flex", alignItems: "center", gap: 7, fontSize: 13, color: "#cbd5e1", cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={settings.globalGreetingEnabled}
                  onChange={(e) =>
                    setSettings((p) => ({
                      ...p,
                      globalGreetingEnabled: e.target.checked,
                    }))
                  }
                />
                <span>Show festive greeting banners</span>
              </label>
            </div>

            <button
              type="button"
              disabled={savingSettings}
              onClick={handleSaveGlobalSettings}
              style={{ ...primaryBtnStyle, alignSelf: "flex-start" }}
            >
              {savingSettings ? "Saving..." : "Save Settings"}
            </button>
          </div>
        </div>
      </div>

      {/* Same-Priority Overlap Warnings */}
      {overlapWarnings.length > 0 && (
        <div
          style={{
            background: "rgba(245, 158, 11, 0.1)",
            border: "1px solid rgba(245, 158, 11, 0.4)",
            borderRadius: 14,
            padding: "12px 16px",
            display: "flex",
            flexDirection: "column",
            gap: 6,
          }}
        >
          <p style={{ margin: 0, fontSize: 13, fontWeight: 800, color: "#fbbf24" }}>
            ⚠️ Same-Priority Overlap Detected (Shorter duration wins automatically, or adjust priorities):
          </p>
          {overlapWarnings.map((w, idx) => (
            <p key={idx} style={{ margin: 0, fontSize: 12.5, color: "#fde68a" }}>
              • <strong>{w.eventA}</strong> overlaps <strong>{w.eventB}</strong> on{" "}
              {w.sampleDate} (both Priority {w.priority})
            </p>
          ))}
        </div>
      )}

      {/* 2. Yearly 12-Month Calendar Overview Strip (Jan–Dec) */}
      <div style={cardStyle}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14, flexWrap: "wrap", gap: 10 }}>
          <div>
            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: "#fff" }}>
              🗓️ Yearly 12-Month Calendar Overview
            </h3>
            <p style={{ margin: "2px 0 0", fontSize: 12, color: "#94a3b8" }}>
              Blue = Full-Month Season (Priority ≤ 20) · Amber = Special Day Override (Priority &gt; 20) · Click any badge to edit
            </p>
          </div>
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))",
            gap: 10,
          }}
        >
          {calendarByMonth.map((m) => (
            <div
              key={m.month}
              style={{
                background: "rgba(11,17,32,0.8)",
                border: "1px solid rgba(30,58,95,0.75)",
                borderRadius: 12,
                padding: "10px 10px",
                minHeight: 84,
                display: "flex",
                flexDirection: "column",
                gap: 5,
              }}
            >
              <span style={{ fontSize: 11.5, fontWeight: 800, color: "#94a3b8", textTransform: "uppercase" }}>
                {m.shortLabel}
              </span>
              {m.baseSeasons.map((ev) => (
                <button
                  key={ev._id}
                  type="button"
                  onClick={() => openEditModal(ev)}
                  style={{
                    textAlign: "left",
                    background: "rgba(59,130,246,0.16)",
                    border: "1px solid rgba(59,130,246,0.4)",
                    color: "#93c5fd",
                    borderRadius: 6,
                    padding: "3px 6px",
                    fontSize: 10.5,
                    fontWeight: 700,
                    cursor: "pointer",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  🌙 {ev.name}
                </button>
              ))}
              {m.overrides.map((ev) => (
                <button
                  key={ev._id}
                  type="button"
                  onClick={() => openEditModal(ev)}
                  style={{
                    textAlign: "left",
                    background: "rgba(245,158,11,0.16)",
                    border: "1px solid rgba(245,158,11,0.45)",
                    color: "#fbbf24",
                    borderRadius: 6,
                    padding: "3px 6px",
                    fontSize: 10.5,
                    fontWeight: 700,
                    cursor: "pointer",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  ⭐ {ev.name}
                </button>
              ))}
              {m.baseSeasons.length === 0 && m.overrides.length === 0 && (
                <span style={{ fontSize: 11, color: "#475569" }}>Quiet month</span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* 3. Events Management List & Toolbar */}
      <div style={{ background: CARD_BG, border: `1px solid ${BORDER_COLOR}`, borderRadius: 20, overflow: "hidden" }}>
        <div
          style={{
            padding: "18px 20px",
            borderBottom: "1px solid rgba(30,58,95,0.6)",
            display: "flex",
            flexWrap: "wrap",
            gap: 10,
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
            <button type="button" onClick={openCreateModal} style={{ ...primaryBtnStyle, padding: "9px 15px", fontSize: 13 }}>
              + New Event
            </button>
            <button
              type="button"
              disabled={seeding}
              onClick={() => handleSeedEvents(false)}
              style={{
                background: "rgba(16,185,129,0.14)",
                border: "1px solid rgba(16,185,129,0.4)",
                color: "#34d399",
                borderRadius: 10,
                padding: "9px 13px",
                fontSize: 12.5,
                fontWeight: 700,
                cursor: "pointer",
              }}
            >
              {seeding ? "Seeding..." : "🌱 Seed Default Yearly Events (Sri Lanka + Global)"}
            </button>
            <button
              type="button"
              disabled={seeding}
              onClick={() => handleSeedEvents(true)}
              style={{
                background: "rgba(245,158,11,0.12)",
                border: "1px solid rgba(245,158,11,0.35)",
                color: "#fbbf24",
                borderRadius: 10,
                padding: "9px 13px",
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Reset Full-Month Defaults
            </button>
          </div>

          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search events..."
              style={{ ...inputStyle, width: 180, padding: "8px 12px" }}
            />
            <select
              value={filterMode}
              onChange={(e) => setFilterMode(e.target.value as typeof filterMode)}
              style={{ ...inputStyle, width: 150, padding: "8px 10px" }}
            >
              <option value="all" style={{ background: "#111827" }}>All ({events.length})</option>
              <option value="enabled" style={{ background: "#111827" }}>Enabled</option>
              <option value="disabled" style={{ background: "#111827" }}>Disabled</option>
              <option value="full_month" style={{ background: "#111827" }}>Full-Month</option>
              <option value="recurring" style={{ background: "#111827" }}>Recurring</option>
              <option value="movable" style={{ background: "#111827" }}>Movable / Lunar</option>
            </select>
          </div>
        </div>

        {filteredEvents.length === 0 ? (
          <div style={{ padding: 40, textAlign: "center", color: "#64748b" }}>
            No seasonal events found. Click <strong>Seed Default Yearly Events</strong> above to populate the full Sri Lanka + Global calendar!
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column" }}>
            {filteredEvents.map((ev) => {
              const tier = getThemeTier(ev.priority);
              return (
                <div
                  key={ev._id}
                  style={{
                    padding: "14px 18px",
                    borderBottom: "1px solid rgba(30,58,95,0.4)",
                    display: "flex",
                    flexWrap: "wrap",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 12,
                    opacity: ev.isEnabled ? 1 : 0.6,
                  }}
                >
                  <div style={{ flex: "1 1 280px", minWidth: 0 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap", marginBottom: 4 }}>
                      <span style={{ fontSize: 14.5, fontWeight: 800, color: "#ffffff" }}>
                        {ev.name}
                      </span>
                      <span
                        style={{
                          fontSize: 10.5,
                          fontWeight: 700,
                          padding: "2px 8px",
                          borderRadius: 999,
                          background:
                            tier === "Full-Month Season"
                              ? "rgba(59,130,246,0.16)"
                              : "rgba(245,158,11,0.16)",
                          color:
                            tier === "Full-Month Season"
                              ? "#93c5fd"
                              : "#fbbf24",
                        }}
                      >
                        {tier} · P{ev.priority}
                      </span>
                      <span
                        style={{
                          fontSize: 10.5,
                          fontWeight: 600,
                          padding: "2px 7px",
                          borderRadius: 6,
                          background: ev.isRecurringYearly
                            ? "rgba(16,185,129,0.14)"
                            : "rgba(168,85,247,0.16)",
                          color: ev.isRecurringYearly ? "#34d399" : "#c084fc",
                        }}
                      >
                        {ev.isRecurringYearly ? "Recurring Yearly" : "Movable / Custom"}
                      </span>
                    </div>

                    <div style={{ display: "flex", flexWrap: "wrap", gap: 10, fontSize: 12, color: "#94a3b8" }}>
                      <span>✨ {PRESET_LABELS[ev.animationPreset]} ({ev.intensity})</span>
                      <span>
                        📅{" "}
                        {ev.durationType === "full_month" && ev.month
                          ? `Entire ${MONTH_NAMES[ev.month - 1]}`
                          : `${ev.startDate} → ${ev.endDate}`}
                      </span>
                      <span style={{ display: "inline-flex", alignItems: "center", gap: 3 }}>
                        {(ev.accentColors || []).slice(0, 4).map((hex, i) => (
                          <span
                            key={hex + i}
                            style={{
                              width: 11,
                              height: 11,
                              borderRadius: "50%",
                              background: hex,
                              border: "1px solid rgba(255,255,255,0.25)",
                              display: "inline-block",
                            }}
                          />
                        ))}
                      </span>
                    </div>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                    <button
                      type="button"
                      onClick={() => handleToggleEnabled(ev)}
                      style={{
                        padding: "5px 10px",
                        borderRadius: 999,
                        fontSize: 11.5,
                        fontWeight: 700,
                        cursor: "pointer",
                        background: ev.isEnabled
                          ? "rgba(16,185,129,0.16)"
                          : "rgba(100,116,139,0.2)",
                        border: ev.isEnabled
                          ? "1px solid rgba(16,185,129,0.45)"
                          : "1px solid rgba(100,116,139,0.4)",
                        color: ev.isEnabled ? "#34d399" : "#94a3b8",
                      }}
                    >
                      {ev.isEnabled ? "● Enabled" : "○ Off"}
                    </button>

                    <button
                      type="button"
                      onClick={() => setPreviewEvent(ev)}
                      style={{
                        background: "rgba(99,102,241,0.16)",
                        border: "1px solid rgba(99,102,241,0.45)",
                        color: "#c7d2fe",
                        borderRadius: 8,
                        padding: "6px 10px",
                        fontSize: 12,
                        fontWeight: 700,
                        cursor: "pointer",
                      }}
                    >
                      ▶ Preview
                    </button>
                    <button type="button" onClick={() => openEditModal(ev)} style={editBtnStyle}>
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDuplicate(ev)}
                      style={{
                        ...editBtnStyle,
                        color: "#cbd5e1",
                        background: "rgba(255,255,255,0.06)",
                        border: "1px solid rgba(148,163,184,0.25)",
                      }}
                    >
                      Duplicate
                    </button>
                    <button type="button" onClick={() => handleDelete(ev)} style={deleteBtnStyle}>
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add / Edit Event Modal */}
      {modalOpen && (
        <div
          onClick={() => setModalOpen(false)}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 60,
            background: "rgba(3, 7, 18, 0.85)",
            backdropFilter: "blur(8px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 16,
            overflowY: "auto",
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: 660,
              maxHeight: "90vh",
              overflowY: "auto",
              background: "#0f172a",
              border: "1px solid rgba(59,130,246,0.45)",
              borderRadius: 22,
              padding: 24,
              boxShadow: "0 20px 60px rgba(0,0,0,0.75)",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
              <h3 style={{ margin: 0, fontSize: 19, fontWeight: 800, color: "#fff" }}>
                {editingId ? "✏️ Edit Seasonal Event" : "✨ Create Seasonal Event"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                style={{ background: "none", border: "none", color: "#94a3b8", fontSize: 18, cursor: "pointer" }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveEvent} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                <label style={labelStyle}>Event Name *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="e.g. Vesak Season"
                  style={inputStyle}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                  <label style={labelStyle}>Animation Preset</label>
                  <select
                    value={form.animationPreset}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        animationPreset: e.target.value as AnimationPreset,
                      }))
                    }
                    style={inputStyle}
                  >
                    {PRESET_OPTIONS.map((p) => (
                      <option key={p} value={p} style={{ background: "#111827" }}>
                        {PRESET_LABELS[p]}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                  <label style={labelStyle}>Intensity</label>
                  <select
                    value={form.intensity}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        intensity: e.target.value as IntensityLevel,
                      }))
                    }
                    style={inputStyle}
                  >
                    <option value="low" style={{ background: "#111827" }}>Low (Subtle · Recommended for Full Month)</option>
                    <option value="medium" style={{ background: "#111827" }}>Medium (Festive Peak Days)</option>
                    <option value="high" style={{ background: "#111827" }}>High (Celebration Burst)</option>
                  </select>
                </div>
              </div>

              {/* Duration Mode Selector */}
              <div
                style={{
                  background: "rgba(11,17,32,0.7)",
                  border: "1px solid rgba(30,58,95,0.75)",
                  borderRadius: 14,
                  padding: 14,
                  display: "flex",
                  flexDirection: "column",
                  gap: 10,
                }}
              >
                <div style={{ display: "flex", gap: 10 }}>
                  <button
                    type="button"
                    onClick={() => handleDurationModeChange("full_month")}
                    style={{
                      flex: 1,
                      padding: "8px 12px",
                      borderRadius: 10,
                      border:
                        form.durationType === "full_month"
                          ? "none"
                          : "1px solid rgba(30,58,95,0.8)",
                      background:
                        form.durationType === "full_month" ? GRAD : "transparent",
                      color:
                        form.durationType === "full_month" ? "#fff" : "#94a3b8",
                      fontWeight: 700,
                      fontSize: 12.5,
                      cursor: "pointer",
                    }}
                  >
                    🌙 Entire Month
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDurationModeChange("date_range")}
                    style={{
                      flex: 1,
                      padding: "8px 12px",
                      borderRadius: 10,
                      border:
                        form.durationType === "date_range"
                          ? "none"
                          : "1px solid rgba(30,58,95,0.8)",
                      background:
                        form.durationType === "date_range" ? GRAD : "transparent",
                      color:
                        form.durationType === "date_range" ? "#fff" : "#94a3b8",
                      fontWeight: 700,
                      fontSize: 12.5,
                      cursor: "pointer",
                    }}
                  >
                    📅 Custom Date Range
                  </button>
                </div>

                {form.durationType === "full_month" ? (
                  <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                    <label style={labelStyle}>Select Calendar Month (Auto-fills 1st – Last Day)</label>
                    <select
                      value={form.month}
                      onChange={(e) => handleMonthPick(Number(e.target.value))}
                      style={inputStyle}
                    >
                      {MONTH_NAMES.map((name, idx) => (
                        <option key={name} value={idx + 1} style={{ background: "#111827" }}>
                          {name} ({form.startDate.slice(0, 4)}-{String(idx + 1).padStart(2, "0")}-01 to end)
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                      <label style={labelStyle}>Start Date *</label>
                      <input
                        type="date"
                        required
                        value={form.startDate}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, startDate: e.target.value }))
                        }
                        style={inputStyle}
                      />
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                      <label style={labelStyle}>End Date *</label>
                      <input
                        type="date"
                        required
                        value={form.endDate}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, endDate: e.target.value }))
                        }
                        style={inputStyle}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Priority & Recurring */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, alignItems: "end" }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                  <label style={labelStyle}>
                    Priority (≤20 Full-Month · &gt;20 Override)
                  </label>
                  <input
                    type="number"
                    value={form.priority}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, priority: Number(e.target.value) || 0 }))
                    }
                    style={inputStyle}
                  />
                </div>
                <label style={{ display: "inline-flex", alignItems: "center", gap: 8, padding: "11px 12px", borderRadius: 11, background: "rgba(11,17,32,0.8)", border: "1px solid rgba(30,58,95,0.8)", fontSize: 13, color: "#cbd5e1", cursor: "pointer" }}>
                  <input
                    type="checkbox"
                    checked={form.isRecurringYearly}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        isRecurringYearly: e.target.checked,
                      }))
                    }
                  />
                  <span>Recurring Every Year</span>
                </label>
              </div>

              {/* Greeting Text & Optional Peak Banner Dates */}
              <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                <label style={labelStyle}>Festive Greeting Banner Text (Optional)</label>
                <input
                  value={form.greetingText}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, greetingText: e.target.value }))
                  }
                  placeholder="e.g. Suba Aluth Avuruddak! / Happy Sinhala & Tamil New Year!"
                  style={inputStyle}
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <label style={labelStyle}>Greeting Start (Optional Peak Window)</label>
                  <input
                    type="date"
                    value={form.greetingStartDate}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, greetingStartDate: e.target.value }))
                    }
                    style={inputStyle}
                  />
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <label style={labelStyle}>Greeting End (Optional Peak Window)</label>
                  <input
                    type="date"
                    value={form.greetingEndDate}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, greetingEndDate: e.target.value }))
                    }
                    style={inputStyle}
                  />
                </div>
              </div>

              {/* Accent Colors */}
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <label style={labelStyle}>Accent Colors</label>
                <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
                  {form.accentColors.map((hex, i) => (
                    <span
                      key={hex + i}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                        padding: "4px 8px",
                        borderRadius: 8,
                        background: "rgba(11,17,32,0.85)",
                        border: "1px solid rgba(30,58,95,0.8)",
                        fontSize: 12,
                        color: "#cbd5e1",
                      }}
                    >
                      <span
                        style={{
                          width: 14,
                          height: 14,
                          borderRadius: 4,
                          background: hex,
                          display: "inline-block",
                        }}
                      />
                      <span>{hex}</span>
                      <button
                        type="button"
                        onClick={() =>
                          setForm((p) => ({
                            ...p,
                            accentColors: p.accentColors.filter((_, idx) => idx !== i),
                          }))
                        }
                        style={{ background: "none", border: "none", color: "#f87171", cursor: "pointer", fontSize: 12 }}
                      >
                        ×
                      </button>
                    </span>
                  ))}
                  <input
                    type="color"
                    value={newColorHex}
                    onChange={(e) => setNewColorHex(e.target.value)}
                    style={{ width: 32, height: 32, border: "none", background: "transparent", cursor: "pointer" }}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setForm((p) => ({
                        ...p,
                        accentColors: Array.from(new Set([...p.accentColors, newColorHex])),
                      }))
                    }
                    style={editBtnStyle}
                  >
                    + Add Color
                  </button>
                </div>
              </div>

              {/* Toggles */}
              <div style={{ display: "flex", flexWrap: "wrap", gap: 16 }}>
                <label style={{ display: "inline-flex", alignItems: "center", gap: 7, fontSize: 13, color: "#cbd5e1" }}>
                  <input
                    type="checkbox"
                    checked={form.isEnabled}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, isEnabled: e.target.checked }))
                    }
                  />
                  <span>Enabled</span>
                </label>
                <label style={{ display: "inline-flex", alignItems: "center", gap: 7, fontSize: 13, color: "#cbd5e1" }}>
                  <input
                    type="checkbox"
                    checked={form.showGreetingBanner}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        showGreetingBanner: e.target.checked,
                      }))
                    }
                  />
                  <span>Show Greeting Banner</span>
                </label>
                <label style={{ display: "inline-flex", alignItems: "center", gap: 7, fontSize: 13, color: "#cbd5e1" }}>
                  <input
                    type="checkbox"
                    checked={form.showOnMobile}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, showOnMobile: e.target.checked }))
                    }
                  />
                  <span>Show on Mobile</span>
                </label>
              </div>

              <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 8 }}>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  style={{ ...editBtnStyle, color: "#94a3b8" }}
                >
                  Cancel
                </button>
                <button type="submit" disabled={savingEvent} style={primaryBtnStyle}>
                  {savingEvent ? "Saving..." : editingId ? "Save Changes" : "Create Event"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
