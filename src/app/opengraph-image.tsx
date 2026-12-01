import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "STHIRA. Rooted in stillness. Open to transformation.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const [regular, italic] = await Promise.all([
    readFile(join(process.cwd(), "src/fonts/cormorant-garamond-latin-500-normal.woff")),
    readFile(join(process.cwd(), "src/fonts/cormorant-garamond-latin-400-italic.woff")),
  ]);

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          backgroundColor: "#1c2c24",
          color: "#f6f2ea",
          fontFamily: "Cormorant",
        }}
      >
        <div style={{ display: "flex", fontSize: 44, letterSpacing: 18 }}>STHIRA</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 104, lineHeight: 1 }}>Return to what</div>
          <div style={{ display: "flex", fontSize: 104, lineHeight: 1.05 }}>
            <span style={{ fontStyle: "italic", fontWeight: 400, marginRight: 26 }}>grounds</span>
            <span>you.</span>
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 30, color: "#d8c8b2" }}>
          <span>Yoga, sound and wellness retreats in Malta</span>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Cormorant", data: regular, weight: 500, style: "normal" },
        { name: "Cormorant", data: italic, weight: 400, style: "italic" },
      ],
    },
  );
}
