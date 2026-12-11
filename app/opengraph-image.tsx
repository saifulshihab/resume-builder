import { ImageResponse } from "next/og";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";

export const alt = `${SITE_NAME} — build your resume in minutes`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        padding: "80px",
        background: "white",
        color: "#111",
      }}
    >
      <div style={{ fontSize: 32, color: "#6b7280", marginBottom: 24 }}>{SITE_NAME}</div>
      <div style={{ fontSize: 84, fontWeight: 700, lineHeight: 1.05, letterSpacing: -2 }}>
        Build your resume
      </div>
      <div style={{ fontSize: 84, fontWeight: 700, lineHeight: 1.05, color: "#9ca3af" }}>
        in minutes
      </div>
      <div style={{ fontSize: 30, color: "#4b5563", marginTop: 40, maxWidth: 900 }}>
        {SITE_DESCRIPTION}
      </div>
    </div>,
    size
  );
}
