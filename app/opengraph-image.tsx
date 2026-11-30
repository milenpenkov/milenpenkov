import { ImageResponse } from "next/og";
import { content } from "@/lib/content";

export const alt = `${content.profile.name}, ${content.profile.headline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OG() {
  const { profile } = content;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#fbfaf8", color: "#17171a", padding: 80 }}>
        <div style={{ display: "flex", fontSize: 26, color: "#1b4fbd", letterSpacing: 4 }}>PORTFOLIO</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 96, fontWeight: 700, lineHeight: 1 }}>{profile.name}</div>
          <div style={{ fontSize: 44, marginTop: 24 }}>{profile.headline}</div>
          <div style={{ fontSize: 28, marginTop: 24, color: "#55555c" }}>React · TypeScript · Node.js · Python · AWS · GCP</div>
        </div>
        <div style={{ display: "flex", fontSize: 24, color: "#55555c" }}>{profile.location.city}, {profile.location.country}</div>
      </div>
    ),
    size,
  );
}
