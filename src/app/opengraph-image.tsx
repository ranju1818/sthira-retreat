import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { brand } from "@/content/brand";

export const alt = `${brand.name}. Where movement meets stillness.`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpenGraphImage() {
  const [regular, italic, extended] = await Promise.all([
    readFile(join(process.cwd(), "src/fonts/cormorant-garamond-latin-500-normal.woff")),
    readFile(join(process.cwd(), "src/fonts/cormorant-garamond-latin-400-italic.woff")),
    // Carries the macron in Anāhata.
    readFile(join(process.cwd(), "src/fonts/cormorant-garamond-latin-ext-500-normal.woff")),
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
        <div style={{ display: "flex", fontSize: 40, letterSpacing: 14 }}>{brand.name}</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 104, lineHeight: 1 }}>Where movement</div>
          <div style={{ display: "flex", fontSize: 104, lineHeight: 1.05 }}>
            <span style={{ marginRight: 26 }}>meets</span>
            <span style={{ fontStyle: "italic", fontWeight: 400 }}>stillness.</span>
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 30, color: "#d8c8b2" }}>
          <span>Anāhata Sound and Sthira Yoga, Malta</span>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Cormorant", data: regular, weight: 500, style: "normal" },
        { name: "Cormorant", data: italic, weight: 400, style: "italic" },
        { name: "Cormorant", data: extended, weight: 500, style: "normal" },
      ],
    },
  );
}
