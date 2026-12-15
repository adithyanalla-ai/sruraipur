import { ImageResponse } from "next/og";

export const alt = "SRU Raipur Admissions 2027 | Shri Rawatpura Sarkar University";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Typographic social card. Replace with an approved campus-photo card in /public once photography is supplied. */
export default function OG() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#FFFBF5", padding: 72, fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 26, letterSpacing: 6, color: "#C92026", fontWeight: 700 }}>ADMISSIONS 2027</div>
          <div style={{ display: "flex", flexDirection: "column", marginTop: 28, fontSize: 104, fontWeight: 800, lineHeight: 1.02, letterSpacing: -3, color: "#171D2B" }}>
            <span>Your Ambition.</span>
            <span style={{ color: "#E2501F" }}>Our Commitment.</span>
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", flexDirection: "column", color: "#171D2B" }}>
            <span style={{ fontSize: 34, fontWeight: 800 }}>Shri Rawatpura Sarkar University</span>
            <span style={{ fontSize: 26, color: "#667085", marginTop: 6 }}>Raipur, Chhattisgarh</span>
          </div>
          <div style={{ width: 140, height: 14, borderRadius: 7, background: "linear-gradient(90deg,#F58220,#C92026)" }} />
        </div>
      </div>
    ),
    size,
  );
}
