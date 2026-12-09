import { ImageResponse } from "next/og";
import { site } from "../lib/site";

export const alt = `${site.name}. ${site.tagline} ${site.category}.`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          width: "100%",
          height: "100%",
          background: "#142438",
          color: "#fff",
          padding: 82,
        }}
      >
        <span style={{ fontSize: 40, fontWeight: 700 }}>{site.name}<span style={{ color: "#9aabff" }}>.</span></span>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 96, fontWeight: 700, letterSpacing: -5 }}>
          <span>{site.taglineLines[0]}</span>
          <span style={{ color: "#b1beff" }}>{site.taglineLines[1]}</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, color: "#c4d1e0" }}>
          <span>{site.category}</span>
          <span>{new URL(site.url).hostname}</span>
        </div>
      </div>
    ),
    size,
  );
}
