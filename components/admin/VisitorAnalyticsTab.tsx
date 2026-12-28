"use client";

import { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type {
  AnalyticsDashboardData,
  AnalyticsRange,
  SeasonalAndAnalyticsSettings,
} from "@/src/types/seasonalAnalytics";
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

const RANGES: Array<{ key: AnalyticsRange; label: string }> = [
  { key: "today", label: "Today" },
  { key: "7d", label: "7 Days" },
  { key: "30d", label: "30 Days" },
  { key: "90d", label: "90 Days" },
  { key: "all", label: "All Time" },
];

const PIE_COLORS = ["#3b82f6", "#6366f1", "#10b981", "#f59e0b", "#ec4899"];

export default function VisitorAnalyticsTab({
  settings,
  setSettings,
  onMutated,
}: {
  settings: SeasonalAndAnalyticsSettings;
  setSettings: React.Dispatch<React.SetStateAction<SeasonalAndAnalyticsSettings>>;
  onMutated: () => void;
}) {
  const [range, setRange] = useState<AnalyticsRange>("30d");
  const [data, setData] = useState<AnalyticsDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [browserExcluded, setBrowserExcluded] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);
  const [pruning, setPruning] = useState(false);

  const loadAnalytics = useCallback(async (selectedRange: AnalyticsRange) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/analytics?range=${selectedRange}`, {
        cache: "no-store",
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error);
      setData(json.data);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to load analytics");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch(`/api/admin/analytics?range=${range}`, { cache: "no-store" })
      .then((res) => res.json().then((json) => ({ ok: res.ok, json })))
      .then(({ ok, json }) => {
        if (!active) return;
        if (!ok || !json.success) {
          throw new Error(json.error || "Failed to load analytics");
        }
        setData(json.data);
      })
      .catch((err: unknown) => {
        if (active) {
          toast.error(
            err instanceof Error ? err.message : "Failed to load analytics"
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [range]);

  useEffect(() => {
    fetch("/api/admin/analytics/exclude")
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (j?.success) setBrowserExcluded(Boolean(j.excluded));
      })
      .catch(() => {});
  }, []);

  const handleToggleExcludeBrowser = async () => {
    const next = !browserExcluded;
    try {
      const res = await fetch("/api/admin/analytics/exclude", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ excluded: next }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error);
      setBrowserExcluded(next);
      toast.success(
        next
          ? "This browser is now excluded from visitor analytics."
          : "Exclusion removed — visits from this browser will be tracked when signed out."
      );
    } catch {
      toast.error("Failed to update browser exclusion cookie");
    }
  };

  const handleSaveAnalyticsSettings = async () => {
    setSavingSettings(true);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          trackingEnabled: settings.trackingEnabled,
          dataRetentionDays: settings.dataRetentionDays,
          gaMeasurementId: settings.gaMeasurementId,
          clarityProjectId: settings.clarityProjectId,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error);
      setSettings((prev) => ({ ...prev, ...json.data }));
      toast.success("Analytics settings saved!");
      onMutated();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to save settings");
    } finally {
      setSavingSettings(false);
    }
  };

  const handlePruneOldLogs = async () => {
    setPruning(true);
    try {
      const checkRes = await fetch(
        `/api/admin/analytics/prune?days=${settings.dataRetentionDays}`
      );
      const checkJson = await checkRes.json();
      if (!checkRes.ok || !checkJson.success) throw new Error(checkJson.error);

      if (checkJson.expiredCount === 0) {
        toast.success(
          `No logs older than ${checkJson.retentionDays} days found.`
        );
        return;
      }

      if (
        !confirm(
          `Permanently delete ${checkJson.expiredCount} analytics log(s) older than ${checkJson.retentionDays} days?`
        )
      ) {
        return;
      }

      const pruneRes = await fetch("/api/admin/analytics/prune", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ retentionDays: settings.dataRetentionDays }),
      });
      const pruneJson = await pruneRes.json();
      if (!pruneRes.ok || !pruneJson.success) throw new Error(pruneJson.error);

      toast.success(`Pruned ${pruneJson.deletedCount} old log(s)!`);
      void loadAnalytics(range);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Prune failed");
    } finally {
      setPruning(false);
    }
  };

  const kpis = data?.kpis;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
      {/* Top Bar: Time Range + Refresh + Export */}
      <div
        style={{
          ...cardStyle,
          padding: "16px 20px",
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
        }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
          {RANGES.map((r) => {
            const active = range === r.key;
            return (
              <button
                key={r.key}
                type="button"
                onClick={() => {
                  setLoading(true);
                  setRange(r.key);
                }}
                style={{
                  padding: "7px 14px",
                  borderRadius: 10,
                  border: active ? "none" : "1px solid rgba(30,58,95,0.8)",
                  background: active ? GRAD : "rgba(11,17,32,0.7)",
                  color: active ? "#fff" : "#94a3b8",
                  fontSize: 12.5,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                {r.label}
              </button>
            );
          })}
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          <button
            type="button"
            onClick={() => void loadAnalytics(range)}
            style={editBtnStyle}
          >
            ↻ Refresh
          </button>
          <a
            href={`/api/admin/analytics/export?range=${range}&format=csv`}
            style={{
              ...editBtnStyle,
              textDecoration: "none",
              color: "#34d399",
              borderColor: "rgba(16,185,129,0.4)",
              background: "rgba(16,185,129,0.12)",
            }}
          >
            ⬇ Export CSV
          </a>
          <a
            href={`/api/admin/analytics/export?range=${range}&format=json`}
            style={{
              ...editBtnStyle,
              textDecoration: "none",
              color: "#c7d2fe",
              borderColor: "rgba(99,102,241,0.4)",
              background: "rgba(99,102,241,0.14)",
            }}
          >
            ⬇ Export JSON
          </a>
        </div>
      </div>

      {/* KPI Cards */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(175px, 1fr))",
          gap: 14,
        }}
      >
        {[
          { label: "Total Page Views", value: kpis?.totalPageViews ?? 0, icon: "👁️", color: "#60a5fa" },
          { label: "Unique Visitors", value: kpis?.uniqueVisitors ?? 0, icon: "👤", color: "#818cf8" },
          { label: "Today's Visitors", value: kpis?.todayVisitors ?? 0, icon: "📅", color: "#34d399" },
          { label: "Active Now (5m)", value: kpis?.activeNow ?? 0, icon: "🟢", color: "#10b981" },
          { label: "Project Views/Clicks", value: kpis?.projectEngagements ?? 0, icon: "🚀", color: "#fbbf24" },
          {
            label: "CV & Contact",
            value: (kpis?.cvDownloads ?? 0) + (kpis?.contactSubmits ?? 0),
            sub: `${kpis?.cvDownloads ?? 0} CV · ${kpis?.contactSubmits ?? 0} Contact`,
            icon: "📄",
            color: "#f472b6",
          },
        ].map((card) => (
          <div
            key={card.label}
            style={{
              background: CARD_BG,
              border: `1px solid ${BORDER_COLOR}`,
              borderRadius: 18,
              padding: "18px 16px",
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: "#94a3b8" }}>{card.label}</span>
              <span>{card.icon}</span>
            </div>
            <div style={{ fontSize: 28, fontWeight: 900, color: card.color }}>
              {loading ? "…" : card.value.toLocaleString()}
            </div>
            {card.sub && (
              <p style={{ margin: "4px 0 0", fontSize: 11, color: "#64748b" }}>{card.sub}</p>
            )}
          </div>
        ))}
      </div>

      {/* Charts Row 1: Daily Trend + Referrers */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: 20 }}>
        <div style={cardStyle}>
          <h3 style={{ margin: "0 0 14px", fontSize: 15.5, fontWeight: 800, color: "#fff" }}>
            📈 Daily Views &amp; Unique Visitors (Asia/Colombo)
          </h3>
          {data && data.dailyTrend.length > 0 ? (
            <div style={{ width: "100%", height: 240 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data.dailyTrend}>
                  <defs>
                    <linearGradient id="pvGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.45} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="uvGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(30,58,95,0.45)" />
                  <XAxis dataKey="date" stroke="#64748b" fontSize={11} />
                  <YAxis stroke="#64748b" fontSize={11} allowDecimals={false} />
                  <Tooltip
                    contentStyle={{
                      background: "#0f172a",
                      border: "1px solid rgba(59,130,246,0.45)",
                      borderRadius: 10,
                      color: "#f1f5f9",
                      fontSize: 12,
                    }}
                  />
                  <Area type="monotone" dataKey="pageViews" name="Page Views" stroke="#3b82f6" fill="url(#pvGrad)" strokeWidth={2} />
                  <Area type="monotone" dataKey="uniqueVisitors" name="Unique Visitors" stroke="#10b981" fill="url(#uvGrad)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p style={{ color: "#64748b", fontSize: 13, padding: "40px 0", textAlign: "center" }}>
              No visitor trend data recorded for this period yet.
            </p>
          )}
        </div>

        <div style={cardStyle}>
          <h3 style={{ margin: "0 0 14px", fontSize: 15.5, fontWeight: 800, color: "#fff" }}>
            🌐 Traffic Sources &amp; Referrers
          </h3>
          {data && data.referrers.length > 0 ? (
            <div style={{ width: "100%", height: 240 }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.referrers} layout="vertical" margin={{ left: 12 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(30,58,95,0.4)" />
                  <XAxis type="number" stroke="#64748b" fontSize={11} allowDecimals={false} />
                  <YAxis dataKey="name" type="category" stroke="#cbd5e1" fontSize={11.5} width={90} />
                  <Tooltip
                    contentStyle={{
                      background: "#0f172a",
                      border: "1px solid rgba(59,130,246,0.45)",
                      borderRadius: 10,
                      fontSize: 12,
                    }}
                  />
                  <Bar dataKey="count" name="Visits" fill="#6366f1" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p style={{ color: "#64748b", fontSize: 13, padding: "40px 0", textAlign: "center" }}>
              No referrer data yet.
            </p>
          )}
        </div>
      </div>

      {/* Charts Row 2: Device Breakdown + Top Countries */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(300px, 1fr))", gap: 20 }}>
        <div style={cardStyle}>
          <h3 style={{ margin: "0 0 14px", fontSize: 15.5, fontWeight: 800, color: "#fff" }}>
            📱 Device Breakdown
          </h3>
          {data && data.devices.length > 0 ? (
            <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
              <div style={{ width: 190, height: 190 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={data.devices} dataKey="count" nameKey="name" innerRadius={48} outerRadius={80} paddingAngle={3}>
                      {data.devices.map((_, idx) => (
                        <Cell key={idx} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        background: "#0f172a",
                        border: "1px solid rgba(59,130,246,0.45)",
                        borderRadius: 10,
                        fontSize: 12,
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8, flex: 1 }}>
                {data.devices.map((d, idx) => (
                  <div key={d.name} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 13 }}>
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 8, color: "#cbd5e1", textTransform: "capitalize" }}>
                      <span style={{ width: 10, height: 10, borderRadius: "50%", background: PIE_COLORS[idx % PIE_COLORS.length] }} />
                      {d.name}
                    </span>
                    <strong style={{ color: "#fff" }}>{d.count}</strong>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <p style={{ color: "#64748b", fontSize: 13, textAlign: "center", padding: 30 }}>No device stats yet.</p>
          )}
        </div>

        <div style={cardStyle}>
          <h3 style={{ margin: "0 0 14px", fontSize: 15.5, fontWeight: 800, color: "#fff" }}>
            🌍 Top Countries
          </h3>
          {data && data.countries.length > 0 ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {data.countries.map((c) => (
                <div key={c.name} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "7px 10px", borderRadius: 9, background: "rgba(11,17,32,0.75)", fontSize: 13 }}>
                  <span style={{ color: "#cbd5e1" }}>{c.name}</span>
                  <strong style={{ color: "#60a5fa" }}>{c.count}</strong>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: "#64748b", fontSize: 13, textAlign: "center", padding: 30 }}>No geo stats yet.</p>
          )}
        </div>
      </div>

      {/* Tables Row: Top Projects, Top Pages, Browser & OS */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(290px, 1fr))", gap: 20 }}>
        <div style={cardStyle}>
          <h3 style={{ margin: "0 0 12px", fontSize: 15, fontWeight: 800, color: "#fff" }}>
            🚀 Top Engaged Projects
          </h3>
          {data && data.topProjects.length > 0 ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {data.topProjects.map((p) => (
                <div key={p.target} style={{ display: "flex", justifyContent: "space-between", gap: 10, padding: "8px 10px", borderRadius: 9, background: "rgba(11,17,32,0.75)", fontSize: 12.5 }}>
                  <span style={{ color: "#e2e8f0", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{p.target}</span>
                  <span style={{ color: "#fbbf24", fontWeight: 700, whiteSpace: "nowrap" }}>
                    {p.views}v / {p.clicks}c
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: "#64748b", fontSize: 13 }}>No project clicks yet.</p>
          )}
        </div>

        <div style={cardStyle}>
          <h3 style={{ margin: "0 0 12px", fontSize: 15, fontWeight: 800, color: "#fff" }}>
            📄 Top Pages
          </h3>
          {data && data.topPages.length > 0 ? (
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {data.topPages.map((pg) => (
                <div key={pg.path} style={{ display: "flex", justifyContent: "space-between", padding: "8px 10px", borderRadius: 9, background: "rgba(11,17,32,0.75)", fontSize: 12.5 }}>
                  <code style={{ color: "#93c5fd" }}>{pg.path}</code>
                  <strong style={{ color: "#fff" }}>{pg.count}</strong>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: "#64748b", fontSize: 13 }}>No page views yet.</p>
          )}
        </div>

        <div style={cardStyle}>
          <h3 style={{ margin: "0 0 12px", fontSize: 15, fontWeight: 800, color: "#fff" }}>
            💻 Browsers &amp; OS
          </h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <span style={labelStyle}>Browsers</span>
              {(data?.browsers || []).map((b) => (
                <div key={b.name} style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, color: "#cbd5e1" }}>
                  <span>{b.name}</span>
                  <strong style={{ color: "#60a5fa" }}>{b.count}</strong>
                </div>
              ))}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <span style={labelStyle}>OS</span>
              {(data?.operatingSystems || []).map((o) => (
                <div key={o.name} style={{ display: "flex", justifyContent: "space-between", fontSize: 12.5, color: "#cbd5e1" }}>
                  <span>{o.name}</span>
                  <strong style={{ color: "#a5b4fc" }}>{o.count}</strong>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity Feed (Anonymized) */}
      <div style={{ background: CARD_BG, border: `1px solid ${BORDER_COLOR}`, borderRadius: 20, overflow: "hidden" }}>
        <div style={{ padding: "16px 20px", borderBottom: "1px solid rgba(30,58,95,0.6)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <h3 style={{ margin: 0, fontSize: 15.5, fontWeight: 800, color: "#fff" }}>
            🕒 Recent Activity Log (Anonymized · Asia/Colombo)
          </h3>
          <span style={{ fontSize: 11.5, color: "#64748b" }}>No raw IPs stored</span>
        </div>
        <div style={{ overflowX: "auto", maxHeight: 380 }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12.5 }}>
            <thead>
              <tr style={{ background: "rgba(11,17,32,0.85)", color: "#94a3b8", textAlign: "left" }}>
                <th style={{ padding: "10px 14px" }}>Time (SL)</th>
                <th style={{ padding: "10px 14px" }}>Event</th>
                <th style={{ padding: "10px 14px" }}>Page / Target</th>
                <th style={{ padding: "10px 14px" }}>Source</th>
                <th style={{ padding: "10px 14px" }}>Location</th>
                <th style={{ padding: "10px 14px" }}>Device / Browser</th>
              </tr>
            </thead>
            <tbody>
              {(data?.recentActivity || []).length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ padding: 28, textAlign: "center", color: "#64748b" }}>
                    No recent activity recorded yet.
                  </td>
                </tr>
              ) : (
                (data?.recentActivity || []).map((row) => (
                  <tr key={row._id} style={{ borderTop: "1px solid rgba(30,58,95,0.35)" }}>
                    <td style={{ padding: "9px 14px", color: "#94a3b8", whiteSpace: "nowrap" }}>{row.colomboTime}</td>
                    <td style={{ padding: "9px 14px" }}>
                      <span style={{ padding: "2px 8px", borderRadius: 999, fontSize: 11, fontWeight: 700, background: "rgba(59,130,246,0.16)", color: "#93c5fd" }}>
                        {row.eventType}
                      </span>
                    </td>
                    <td style={{ padding: "9px 14px", color: "#e2e8f0" }}>
                      {row.target ? `${row.path} · ${row.target}` : row.path}
                    </td>
                    <td style={{ padding: "9px 14px", color: "#cbd5e1" }}>{row.referrerSource}</td>
                    <td style={{ padding: "9px 14px", color: "#cbd5e1" }}>
                      {row.city ? `${row.city}, ${row.country}` : row.country}
                    </td>
                    <td style={{ padding: "9px 14px", color: "#94a3b8", whiteSpace: "nowrap" }}>
                      {row.deviceType} · {row.browser} ({row.os})
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Admin Controls, Retention & Optional GA4 / Clarity */}
      <div style={cardStyle}>
        <h3 style={{ margin: "0 0 16px", fontSize: 16, fontWeight: 800, color: "#fff" }}>
          🛡️ Analytics Privacy, Retention &amp; Third-Party Integrations
        </h3>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 16, marginBottom: 18 }}>
          {/* Master Toggle + Exclude Browser */}
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <label style={{ display: "inline-flex", alignItems: "center", gap: 8, fontSize: 13.5, fontWeight: 700, color: "#e2e8f0", cursor: "pointer" }}>
              <input
                type="checkbox"
                checked={settings.trackingEnabled}
                onChange={(e) =>
                  setSettings((p) => ({ ...p, trackingEnabled: e.target.checked }))
                }
              />
              <span>Master Visitor Tracking Enabled</span>
            </label>

            <button
              type="button"
              onClick={handleToggleExcludeBrowser}
              style={{
                ...(browserExcluded ? deleteBtnStyle : editBtnStyle),
                alignSelf: "flex-start",
                padding: "8px 14px",
              }}
            >
              {browserExcluded
                ? "✓ My Browser Excluded (Click to Re-enable)"
                : "🚫 Exclude My Browser"}
            </button>
          </div>

          {/* Retention & Prune */}
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <label style={labelStyle}>Data Retention (Days)</label>
            <div style={{ display: "flex", gap: 8 }}>
              <input
                type="number"
                min={7}
                max={1825}
                value={settings.dataRetentionDays}
                onChange={(e) =>
                  setSettings((p) => ({
                    ...p,
                    dataRetentionDays: Number(e.target.value) || 180,
                  }))
                }
                style={{ ...inputStyle, width: 110 }}
              />
              <button
                type="button"
                disabled={pruning}
                onClick={handlePruneOldLogs}
                style={{ ...deleteBtnStyle, padding: "9px 14px" }}
              >
                {pruning ? "Checking..." : "🧹 Prune Old Logs"}
              </button>
            </div>
          </div>

          {/* Optional GA4 & Clarity IDs */}
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <label style={labelStyle}>Optional GA4 Measurement ID</label>
            <input
              value={settings.gaMeasurementId}
              onChange={(e) =>
                setSettings((p) => ({ ...p, gaMeasurementId: e.target.value }))
              }
              placeholder="e.g. G-XXXXXXXXXX (leave blank to disable)"
              style={inputStyle}
            />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            <label style={labelStyle}>Optional Microsoft Clarity Project ID</label>
            <input
              value={settings.clarityProjectId}
              onChange={(e) =>
                setSettings((p) => ({ ...p, clarityProjectId: e.target.value }))
              }
              placeholder="e.g. abcd1234ef (leave blank to disable)"
              style={inputStyle}
            />
          </div>
        </div>

        <button
          type="button"
          disabled={savingSettings}
          onClick={handleSaveAnalyticsSettings}
          style={primaryBtnStyle}
        >
          {savingSettings ? "Saving..." : "Save Analytics & Integration Settings"}
        </button>
      </div>
    </div>
  );
}
