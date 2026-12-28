"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import type { SiteSettingsItem, SocialLinkItem, StatCardOverride } from "@/src/types/cms";
import {
  cardStyle,
  deleteBtnStyle,
  editBtnStyle,
  inputStyle,
  labelStyle,
  primaryBtnStyle,
  smallIconBtn,
  uploadFilesToCloudinary,
} from "./adminStyles";

const PLATFORMS: SocialLinkItem["platform"][] = [
  "linkedin",
  "github",
  "whatsapp",
  "facebook",
  "instagram",
  "tiktok",
  "youtube",
  "website",
];

export default function SiteSettingsTab({
  settings,
  setSettings,
  onMutated,
}: {
  settings: SiteSettingsItem;
  setSettings: React.Dispatch<React.SetStateAction<SiteSettingsItem>>;
  onMutated: () => void;
}) {
  const [form, setForm] = useState<SiteSettingsItem>(settings);
  const [rolesText, setRolesText] = useState((settings.typingRoles || []).join(", "));
  const [chipsText, setChipsText] = useState((settings.aboutChips || []).join(", "));
  const [saving, setSaving] = useState(false);
  const [uploadingCv, setUploadingCv] = useState(false);

  const handleCvUpload = async (file: File | undefined) => {
    if (!file) return;
    setUploadingCv(true);
    try {
      const [url] = await uploadFilesToCloudinary([file], "portfolio-documents", "pdf");
      if (url) {
        setForm((p) => ({ ...p, cvUrl: url }));
        toast.success("CV PDF uploaded to Cloudinary! Click Save Settings to apply.");
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "CV upload failed");
    } finally {
      setUploadingCv(false);
    }
  };

  const updateStatCard = (idx: number, patch: Partial<StatCardOverride>) => {
    setForm((p) => ({
      ...p,
      statsCards: p.statsCards.map((card, i) =>
        i === idx ? { ...card, ...patch } : card
      ),
    }));
  };

  const updateSocial = (idx: number, patch: Partial<SocialLinkItem>) => {
    setForm((p) => ({
      ...p,
      socialLinks: p.socialLinks.map((link, i) =>
        i === idx ? { ...link, ...patch } : link
      ),
    }));
  };

  const moveSocial = (idx: number, delta: -1 | 1) => {
    const target = idx + delta;
    if (target < 0 || target >= form.socialLinks.length) return;
    setForm((p) => {
      const next = [...p.socialLinks];
      const [moved] = next.splice(idx, 1);
      next.splice(target, 0, moved);
      return {
        ...p,
        socialLinks: next.map((item, i) => ({ ...item, order: i })),
      };
    });
  };

  const addSocial = () => {
    setForm((p) => ({
      ...p,
      socialLinks: [
        ...p.socialLinks,
        {
          id: `social-${Date.now()}`,
          platform: "website",
          name: "New Link",
          handle: "",
          action: "Visit Profile",
          url: "https://",
          color: "#3b82f6",
          order: p.socialLinks.length,
        },
      ],
    }));
  };

  const removeSocial = (idx: number) => {
    setForm((p) => ({
      ...p,
      socialLinks: p.socialLinks
        .filter((_, i) => i !== idx)
        .map((item, i) => ({ ...item, order: i })),
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: SiteSettingsItem = {
        ...form,
        typingRoles: rolesText
          .split(",")
          .map((r) => r.trim())
          .filter(Boolean),
        aboutChips: chipsText
          .split(",")
          .map((c) => c.trim())
          .filter(Boolean),
        socialLinks: form.socialLinks.map((item, i) => ({ ...item, order: i })),
      };

      const res = await fetch("/api/site-settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.error);

      setSettings(json.data);
      toast.success("Site Profile & Settings saved!");
      onMutated();
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: 24 }}>
      {/* Hero & Profile */}
      <div style={cardStyle}>
        <h2 style={{ margin: "0 0 18px", fontSize: 18, fontWeight: 800, color: "#fff" }}>
          👤 Profile, Hero &amp; About Settings
        </h2>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 14, marginBottom: 14 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            <label style={labelStyle}>Brand Logo</label>
            <input value={form.brandLogo} onChange={(e) => setForm((p) => ({ ...p, brandLogo: e.target.value }))} style={inputStyle} />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            <label style={labelStyle}>Full Name</label>
            <input value={form.fullName} onChange={(e) => setForm((p) => ({ ...p, fullName: e.target.value }))} style={inputStyle} />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            <label style={labelStyle}>Hero Floating Badge</label>
            <input value={form.heroBadge} onChange={(e) => setForm((p) => ({ ...p, heroBadge: e.target.value }))} style={inputStyle} />
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 13 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            <label style={labelStyle}>Status Badge</label>
            <input value={form.statusBadge} onChange={(e) => setForm((p) => ({ ...p, statusBadge: e.target.value }))} style={inputStyle} />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            <label style={labelStyle}>Hero Typing Roles (Comma separated)</label>
            <input value={rolesText} onChange={(e) => setRolesText(e.target.value)} style={inputStyle} />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            <label style={labelStyle}>Hero Intro Copy</label>
            <textarea rows={2} value={form.heroIntro} onChange={(e) => setForm((p) => ({ ...p, heroIntro: e.target.value }))} style={{ ...inputStyle, resize: "vertical" }} />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            <label style={labelStyle}>About Me Bio Copy</label>
            <textarea rows={5} value={form.aboutText} onChange={(e) => setForm((p) => ({ ...p, aboutText: e.target.value }))} style={{ ...inputStyle, resize: "vertical" }} />
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            <label style={labelStyle}>About Info Chips (Comma separated)</label>
            <input value={chipsText} onChange={(e) => setChipsText(e.target.value)} style={inputStyle} />
          </div>

          {/* CV URL + PDF Upload */}
          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            <label style={labelStyle}>CV PDF Link or Upload</label>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              <input
                value={form.cvUrl}
                onChange={(e) => setForm((p) => ({ ...p, cvUrl: e.target.value }))}
                placeholder="/Yasiru_Wanniarachchi_CV.pdf or https://res.cloudinary.com/..."
                style={{ ...inputStyle, flex: "1 1 280px" }}
              />
              <label style={{ ...editBtnStyle, padding: "11px 16px", display: "inline-flex", alignItems: "center" }}>
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  style={{ display: "none" }}
                  onChange={(e) => handleCvUpload(e.target.files?.[0])}
                />
                {uploadingCv ? "Uploading PDF..." : "📄 Upload CV PDF"}
              </label>
              {settings.cvUrl && (
                <a
                  href="/api/cv"
                  download="Yasiru_Wanniarachchi_CV.pdf"
                  style={{
                    ...editBtnStyle,
                    padding: "11px 14px",
                    display: "inline-flex",
                    alignItems: "center",
                    textDecoration: "none",
                  }}
                >
                  ⬇ Test Saved CV
                </a>
              )}
            </div>
            <span style={{ fontSize: 11.5, color: "#64748b" }}>
              Cloudinary PDFs are securely downloaded via <code>/api/cv</code> so visitors never hit Cloudinary PDF ACL restrictions.
            </span>
          </div>
        </div>
      </div>

      {/* Quick Stats Cards */}
      <div style={cardStyle}>
        <h2 style={{ margin: "0 0 16px", fontSize: 18, fontWeight: 800, color: "#fff" }}>
          📊 Quick Stats Strip (4 Cards)
        </h2>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 14 }}>
          {form.statsCards.map((card, idx) => (
            <div
              key={card.id}
              style={{
                background: "rgba(11,17,32,0.75)",
                border: "1px solid rgba(30,58,95,0.75)",
                borderRadius: 14,
                padding: 14,
                display: "flex",
                flexDirection: "column",
                gap: 8,
              }}
            >
              <div style={{ display: "grid", gridTemplateColumns: "64px 1fr", gap: 8 }}>
                <input value={card.icon} onChange={(e) => updateStatCard(idx, { icon: e.target.value })} placeholder="Icon" style={inputStyle} />
                <select
                  value={card.dynamicSource || "none"}
                  onChange={(e) =>
                    updateStatCard(idx, {
                      dynamicSource: e.target.value as StatCardOverride["dynamicSource"],
                    })
                  }
                  style={inputStyle}
                >
                  <option value="projects" style={{ background: "#111827" }}>Dynamic: projects.length</option>
                  <option value="skillCategories" style={{ background: "#111827" }}>Dynamic: skillCategories.length</option>
                  <option value="awards" style={{ background: "#111827" }}>Dynamic: awards.length</option>
                  <option value="none" style={{ background: "#111827" }}>Manual Value</option>
                </select>
              </div>
              {card.dynamicSource === "none" && (
                <input value={card.value} onChange={(e) => updateStatCard(idx, { value: e.target.value })} placeholder="Manual Value (e.g. 3× or 4+)" style={inputStyle} />
              )}
              <input value={card.label} onChange={(e) => updateStatCard(idx, { label: e.target.value })} placeholder="Label" style={inputStyle} />
              <input value={card.subtext} onChange={(e) => updateStatCard(idx, { subtext: e.target.value })} placeholder="Subtext" style={inputStyle} />
            </div>
          ))}
        </div>
      </div>

      {/* Contact Emails & Reorderable Social Links */}
      <div style={cardStyle}>
        <h2 style={{ margin: "0 0 16px", fontSize: 18, fontWeight: 800, color: "#fff" }}>
          ✉️ Contact Emails &amp; Social Networks
        </h2>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 14, marginBottom: 22 }}>
          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            <label style={labelStyle}>Primary Email</label>
            <input
              type="email"
              value={form.emails.primary}
              onChange={(e) => setForm((p) => ({ ...p, emails: { ...p.emails, primary: e.target.value } }))}
              style={inputStyle}
            />
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
            <label style={labelStyle}>Secondary / Gmail Email</label>
            <input
              type="email"
              value={form.emails.secondary}
              onChange={(e) => setForm((p) => ({ ...p, emails: { ...p.emails, secondary: e.target.value } }))}
              style={inputStyle}
            />
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <label style={labelStyle}>Social &amp; Developer Networks (Top 3 appear in first row)</label>
          <button type="button" onClick={addSocial} style={editBtnStyle}>+ Add Social Link</button>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          {form.socialLinks.map((link, idx) => (
            <div
              key={link.id}
              style={{
                display: "grid",
                gridTemplateColumns: "auto 120px 1fr 1fr 1.3fr auto",
                gap: 8,
                alignItems: "center",
                background: "rgba(11,17,32,0.75)",
                border: "1px solid rgba(30,58,95,0.7)",
                borderRadius: 12,
                padding: 10,
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <button type="button" disabled={idx === 0} onClick={() => moveSocial(idx, -1)} style={smallIconBtn(idx === 0)}>▲</button>
                <button type="button" disabled={idx === form.socialLinks.length - 1} onClick={() => moveSocial(idx, 1)} style={smallIconBtn(idx === form.socialLinks.length - 1)}>▼</button>
              </div>
              <select
                value={link.platform}
                onChange={(e) => updateSocial(idx, { platform: e.target.value as SocialLinkItem["platform"] })}
                style={inputStyle}
              >
                {PLATFORMS.map((p) => (
                  <option key={p} value={p} style={{ background: "#111827" }}>{p}</option>
                ))}
              </select>
              <input value={link.name} onChange={(e) => updateSocial(idx, { name: e.target.value })} placeholder="Name" style={inputStyle} />
              <input value={link.action} onChange={(e) => updateSocial(idx, { action: e.target.value })} placeholder="Action label" style={inputStyle} />
              <input value={link.url} onChange={(e) => updateSocial(idx, { url: e.target.value })} placeholder="https://..." style={inputStyle} />
              <button type="button" onClick={() => removeSocial(idx)} style={deleteBtnStyle}>✕</button>
            </div>
          ))}
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <button type="submit" disabled={saving || uploadingCv} style={{ ...primaryBtnStyle, minWidth: 220 }}>
          {saving ? "Saving Settings..." : "Save Site Profile & Settings"}
        </button>
      </div>
    </form>
  );
}
