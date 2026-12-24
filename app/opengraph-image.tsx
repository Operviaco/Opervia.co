import { ImageResponse } from "next/og";


export const alt = "Opervia. Your Gateway to Japanese Products.";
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
        <span style={{ fontSize: 40, fontWeight: 700 }}>Opervia<span style={{ color: "#eea591" }}>.</span></span>
        <div style={{ display: "flex", flexDirection: "column", fontSize: 96, fontWeight: 700, letterSpacing: -5 }}>
          <span>Your Gateway to</span>
          <span style={{ color: "#f2baaa" }}>Japanese Products.</span>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 26, color: "#c4d1e0" }}>
          <span>Product Sourcing and Trade</span>
          <span>opervia.co</span>
        </div>
      </div>
    ),
    size,
  );
}
