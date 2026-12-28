"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import toast from "react-hot-toast";
import type { PortfolioData } from "@/src/types/cms";
import type {
  SeasonalAndAnalyticsSettings,
  SeasonalEventItem,
} from "@/src/types/seasonalAnalytics";
import { DEFAULT_SEASONAL_ANALYTICS_SETTINGS } from "@/lib/seasonalEngine";
import { GRAD, GRAD_TEXT } from "./adminStyles";
import ProjectsCmsTab from "./ProjectsCmsTab";
import {
  AwardsCmsTab,
  CertificationsCmsTab,
  EducationCmsTab,
  ExperiencesCmsTab,
  LeadershipCmsTab,
  SkillCategoriesCmsTab,
} from "./ContentCmsTabs";
import SiteSettingsTab from "./SiteSettingsTab";
import SeasonalAnimationsTab from "./SeasonalAnimationsTab";
import VisitorAnalyticsTab from "./VisitorAnalyticsTab";

type TabKey =
  | "projects"
  | "experiences"
  | "skills"
  | "education"
  | "awards"
  | "certifications"
  | "leadership"
  | "seasonal"
  | "analytics"
  | "settings";

export default function AdminDashboard({
  adminName,
  initialData,
  initialSeasonalEvents = [],
  initialSeasonalSettings = DEFAULT_SEASONAL_ANALYTICS_SETTINGS,
}: {
  adminName: string;
  initialData: PortfolioData;
  initialSeasonalEvents?: SeasonalEventItem[];
  initialSeasonalSettings?: SeasonalAndAnalyticsSettings;
}) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<TabKey>("projects");
  const [seeding, setSeeding] = useState(false);

  const [projects, setProjects] = useState(initialData.projects);
  const [experiences, setExperiences] = useState(initialData.experiences);
  const [skillCategories, setSkillCategories] = useState(
    initialData.skillCategories
  );
  const [education, setEducation] = useState(initialData.education);
  const [awards, setAwards] = useState(initialData.awards);
  const [certifications, setCertifications] = useState(
    initialData.certifications
  );
  const [leadership, setLeadership] = useState(initialData.leadership);
  const [siteSettings, setSiteSettings] = useState(initialData.siteSettings);
  const [seasonalEvents, setSeasonalEvents] = useState<SeasonalEventItem[]>(
    initialSeasonalEvents
  );
  const [seasonalSettings, setSeasonalSettings] =
    useState<SeasonalAndAnalyticsSettings>(initialSeasonalSettings);
  const [isSeeded, setIsSeeded] = useState(initialData.isSeeded);

  const refreshServer = () => {
    router.refresh();
  };

  const handleSeedDatabase = async () => {
    setSeeding(true);
    const toastId = toast.loading("Seeding initial portfolio data into MongoDB...");
    try {
      const res = await fetch("/api/admin/seed", { method: "POST" });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Failed to seed database");
      }

      const freshRes = await fetch("/api/portfolio");
      const freshJson = await freshRes.json();
      if (freshJson.success && freshJson.data) {
        const d: PortfolioData = freshJson.data;
        setProjects(d.projects);
        setExperiences(d.experiences);
        setSkillCategories(d.skillCategories);
        setEducation(d.education);
        setAwards(d.awards);
        setCertifications(d.certifications);
        setLeadership(d.leadership);
        setSiteSettings(d.siteSettings);
        setIsSeeded(true);
      }

      toast.success("Database seeded! All sections are now live in MongoDB.", {
        id: toastId,
      });
      refreshServer();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Seed failed", {
        id: toastId,
      });
    } finally {
      setSeeding(false);
    }
  };

  const navItems: Array<{
    key: TabKey;
    label: string;
    icon: string;
    count?: number;
  }> = [
    { key: "projects", label: "Projects", icon: "🚀", count: projects.length },
    {
      key: "experiences",
      label: "Experience & Deployments",
      icon: "🛰️",
      count: experiences.length,
    },
    {
      key: "skills",
      label: "Skills & Mastery",
      icon: "⚡",
      count: skillCategories.length,
    },
    { key: "education", label: "Education", icon: "🎓", count: education.length },
    { key: "awards", label: "Awards", icon: "🏆", count: awards.length },
    {
      key: "certifications",
      label: "Certifications",
      icon: "📜",
      count: certifications.length,
    },
    {
      key: "leadership",
      label: "Leadership",
      icon: "🧩",
      count: leadership.length,
    },
    {
      key: "seasonal",
      label: "Seasonal Animations",
      icon: "✨",
      count: seasonalEvents.filter((e) => e.isEnabled).length,
    },
    { key: "analytics", label: "Visitor Analytics", icon: "📊" },
    { key: "settings", label: "Site Profile & Settings", icon: "⚙️" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "#0b1120", color: "#f1f5f9" }}>
      {/* Top Header */}
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 40,
          background: "rgba(11, 17, 32, 0.95)",
          backdropFilter: "blur(16px)",
          borderBottom: "1px solid rgba(30, 58, 95, 0.55)",
          padding: "13px 22px",
        }}
      >
        <div
          style={{
            maxWidth: 1360,
            margin: "0 auto",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 12,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ fontSize: 19, fontWeight: 900, ...GRAD_TEXT }}>
              {siteSettings.brandLogo || "<YASHUU />"}
            </span>
            <span
              style={{
                background: "rgba(59, 130, 246, 0.15)",
                color: "#60a5fa",
                fontSize: 12,
                fontWeight: 700,
                padding: "4px 12px",
                borderRadius: 999,
              }}
            >
              CMS Admin · {adminName}
            </span>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button
              type="button"
              onClick={handleSeedDatabase}
              disabled={seeding}
              style={{
                fontSize: 12.5,
                fontWeight: 700,
                color: "#34d399",
                background: "rgba(16, 185, 129, 0.12)",
                border: "1px solid rgba(16, 185, 129, 0.35)",
                padding: "7px 13px",
                borderRadius: 10,
                cursor: seeding ? "not-allowed" : "pointer",
              }}
            >
              {seeding ? "Seeding..." : "🌱 Seed Missing Defaults"}
            </button>
            <Link
              href="/"
              style={{
                fontSize: 13,
                fontWeight: 600,
                color: "#94a3b8",
                textDecoration: "none",
                padding: "7px 13px",
                borderRadius: 10,
                border: "1px solid rgba(30, 58, 95, 0.75)",
              }}
            >
              View Live Site ↗
            </Link>
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: "/" })}
              style={{
                fontSize: 13,
                fontWeight: 600,
                color: "#f87171",
                background: "rgba(239, 68, 68, 0.12)",
                border: "1px solid rgba(239, 68, 68, 0.3)",
                padding: "7px 13px",
                borderRadius: 10,
                cursor: "pointer",
              }}
            >
              Sign Out
            </button>
          </div>
        </div>
      </header>

      {/* Main CMS Grid: Sidebar + Content */}
      <div
        className="mx-auto flex flex-col lg:flex-row gap-6 px-5 py-7"
        style={{ maxWidth: 1360 }}
      >
        {/* Tabbed Sidebar */}
        <aside className="w-full lg:w-64 shrink-0">
          <div
            style={{
              background: "#111827",
              border: "1px solid rgba(30, 58, 95, 0.7)",
              borderRadius: 20,
              padding: 12,
              position: "sticky",
              top: 84,
            }}
          >
            <p
              style={{
                margin: "4px 10px 10px",
                fontSize: 11,
                fontWeight: 800,
                textTransform: "uppercase",
                letterSpacing: "0.1em",
                color: "#64748b",
              }}
            >
              CMS Collections
            </p>
            <div className="flex flex-row lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0">
              {navItems.map((tab) => {
                const active = activeTab === tab.key;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    onClick={() => setActiveTab(tab.key)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      gap: 8,
                      padding: "10px 12px",
                      borderRadius: 12,
                      border: "none",
                      background: active ? GRAD : "transparent",
                      color: active ? "#ffffff" : "#94a3b8",
                      fontSize: 13,
                      fontWeight: active ? 700 : 600,
                      cursor: "pointer",
                      whiteSpace: "nowrap",
                      textAlign: "left",
                      boxShadow: active
                        ? "0 4px 16px rgba(59, 130, 246, 0.3)"
                        : "none",
                    }}
                  >
                    <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                      <span>{tab.icon}</span>
                      <span>{tab.label}</span>
                    </span>
                    {tab.count !== undefined && (
                      <span
                        style={{
                          fontSize: 11,
                          fontWeight: 800,
                          padding: "2px 7px",
                          borderRadius: 999,
                          background: active
                            ? "rgba(255,255,255,0.22)"
                            : "rgba(59,130,246,0.14)",
                          color: active ? "#fff" : "#60a5fa",
                        }}
                      >
                        {tab.count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </aside>

        {/* Active CMS Panel */}
        <section className="flex-1 min-w-0">
          {!isSeeded && (
            <div
              style={{
                background: "rgba(245, 158, 11, 0.1)",
                border: "1px solid rgba(245, 158, 11, 0.4)",
                borderRadius: 16,
                padding: "14px 18px",
                marginBottom: 20,
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
              }}
            >
              <p style={{ margin: 0, fontSize: 13.5, color: "#fde68a" }}>
                <strong>First-time setup:</strong> MongoDB collections haven&apos;t been seeded yet (showing preview defaults). Click{" "}
                <strong>Seed Missing Defaults</strong> or run <code>npm run seed</code> to populate editable MongoDB records.
              </p>
              <button
                type="button"
                onClick={handleSeedDatabase}
                disabled={seeding}
                style={{
                  background: GRAD,
                  color: "#fff",
                  border: "none",
                  borderRadius: 10,
                  padding: "8px 16px",
                  fontSize: 13,
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                {seeding ? "Seeding..." : "Seed Now"}
              </button>
            </div>
          )}

          {activeTab === "projects" && (
            <ProjectsCmsTab
              projects={projects}
              setProjects={setProjects}
              onMutated={refreshServer}
            />
          )}
          {activeTab === "experiences" && (
            <ExperiencesCmsTab
              items={experiences}
              setItems={setExperiences}
              onMutated={refreshServer}
            />
          )}
          {activeTab === "skills" && (
            <SkillCategoriesCmsTab
              items={skillCategories}
              setItems={setSkillCategories}
              onMutated={refreshServer}
            />
          )}
          {activeTab === "education" && (
            <EducationCmsTab
              items={education}
              setItems={setEducation}
              onMutated={refreshServer}
            />
          )}
          {activeTab === "awards" && (
            <AwardsCmsTab
              items={awards}
              setItems={setAwards}
              onMutated={refreshServer}
            />
          )}
          {activeTab === "certifications" && (
            <CertificationsCmsTab
              items={certifications}
              setItems={setCertifications}
              onMutated={refreshServer}
            />
          )}
          {activeTab === "leadership" && (
            <LeadershipCmsTab
              items={leadership}
              setItems={setLeadership}
              onMutated={refreshServer}
            />
          )}
          {activeTab === "seasonal" && (
            <SeasonalAnimationsTab
              events={seasonalEvents}
              setEvents={setSeasonalEvents}
              settings={seasonalSettings}
              setSettings={setSeasonalSettings}
              onMutated={refreshServer}
            />
          )}
          {activeTab === "analytics" && (
            <VisitorAnalyticsTab
              settings={seasonalSettings}
              setSettings={setSeasonalSettings}
              onMutated={refreshServer}
            />
          )}
          {activeTab === "settings" && (
            <SiteSettingsTab
              key={siteSettings._id || "settings"}
              settings={siteSettings}
              setSettings={setSiteSettings}
              onMutated={refreshServer}
            />
          )}
        </section>
      </div>
    </div>
  );
}
