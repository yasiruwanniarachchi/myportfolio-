import type React from "react";

export const GRAD = "linear-gradient(135deg, #3b82f6, #6366f1)";

export const GRAD_TEXT: React.CSSProperties = {
  background: GRAD,
  WebkitBackgroundClip: "text",
  WebkitTextFillColor: "transparent",
  backgroundClip: "text",
};

export const CARD_BG = "#111827";
export const BORDER_COLOR = "rgba(30, 58, 95, 0.7)";

export const cardStyle: React.CSSProperties = {
  background: CARD_BG,
  border: `1px solid ${BORDER_COLOR}`,
  borderRadius: 20,
  padding: "24px 22px",
  boxShadow: "0 8px 32px rgba(0,0,0,0.28)",
};

export const inputStyle: React.CSSProperties = {
  width: "100%",
  padding: "11px 14px",
  fontSize: 13.5,
  color: "#ffffff",
  background: "rgba(11, 17, 32, 0.88)",
  border: "1px solid rgba(30, 58, 95, 0.85)",
  borderRadius: 11,
  outline: "none",
  boxSizing: "border-box",
};

export const labelStyle: React.CSSProperties = {
  fontSize: 11.5,
  fontWeight: 700,
  textTransform: "uppercase",
  letterSpacing: "0.05em",
  color: "#94a3b8",
};

export const primaryBtnStyle: React.CSSProperties = {
  padding: "13px 20px",
  borderRadius: 12,
  border: "none",
  background: GRAD,
  color: "#ffffff",
  fontSize: 14,
  fontWeight: 700,
  cursor: "pointer",
  boxShadow: "0 6px 20px rgba(59, 130, 246, 0.35)",
};

export const smallIconBtn = (disabled = false): React.CSSProperties => ({
  background: "rgba(255,255,255,0.08)",
  border: "none",
  color: disabled ? "#475569" : "#cbd5e1",
  borderRadius: 6,
  width: 26,
  height: 26,
  cursor: disabled ? "not-allowed" : "pointer",
  fontSize: 11,
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
});

export const editBtnStyle: React.CSSProperties = {
  background: "rgba(59, 130, 246, 0.15)",
  border: "1px solid rgba(59, 130, 246, 0.35)",
  color: "#60a5fa",
  borderRadius: 8,
  padding: "6px 11px",
  fontSize: 12,
  fontWeight: 600,
  cursor: "pointer",
};

export const deleteBtnStyle: React.CSSProperties = {
  background: "rgba(239, 68, 68, 0.14)",
  border: "1px solid rgba(239, 68, 68, 0.3)",
  color: "#f87171",
  borderRadius: 8,
  padding: "6px 11px",
  fontSize: 12,
  fontWeight: 600,
  cursor: "pointer",
};

export async function uploadFilesToCloudinary(
  files: File[],
  folder: string,
  kind: "image" | "pdf" = "image"
): Promise<string[]> {
  const fd = new FormData();
  fd.append("folder", folder);
  fd.append("kind", kind);
  files.forEach((file) => fd.append("files", file));

  const res = await fetch("/api/upload", { method: "POST", body: fd });
  const json = await res.json();
  if (!res.ok || !json.success) {
    throw new Error(json.error || "Cloudinary upload failed");
  }
  return Array.isArray(json.urls) ? json.urls : json.url ? [json.url] : [];
}

export async function deleteAssetFromCloudinary(url: string): Promise<void> {
  if (!url || !url.includes("res.cloudinary.com")) return;
  try {
    await fetch("/api/upload", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url }),
    });
  } catch {
    // Best-effort cleanup
  }
}
