import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Soumil Roy, software engineer. I build web products end to end.";

// Satori cannot read the woff2 files next/font serves, so the share card
// ships its own static TTF cuts of Spline Sans Mono, matching the site.
const font = (file: string) => readFile(join(process.cwd(), "app/fonts", file));

export default async function Image() {
  const [regular, light] = await Promise.all([font("SplineSansMono-400.ttf"), font("SplineSansMono-300.ttf")]);
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#f5f6f3",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "80px",
          position: "relative",
          color: "#1a1c1a",
          fontFamily: "Spline Sans Mono",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage:
              "linear-gradient(to right, rgba(70,80,90,0.10) 1px, transparent 1px), linear-gradient(to bottom, rgba(70,80,90,0.10) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
            display: "flex",
          }}
        />
        <div
          style={{
            position: "absolute",
            inset: 0,
            background:
              "radial-gradient(ellipse 60% 60% at 50% 50%, rgba(23, 116, 74, 0.08), transparent)",
            display: "flex",
          }}
        />

        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "14px",
            marginBottom: "44px",
            position: "relative",
          }}
        >
          <div
            style={{
              width: 14,
              height: 14,
              borderRadius: "50%",
              background: "#1f8f52",
              display: "flex",
            }}
          />
          <span
            style={{
              fontSize: 22,
              color: "#5a5f5a",
              letterSpacing: "4px",
              textTransform: "uppercase",
              display: "flex",
            }}
          >
            open to freelance work
          </span>
        </div>

        <div
          style={{
            fontSize: 132,
            fontWeight: 400,
            letterSpacing: "-3px",
            lineHeight: 1,
            color: "#1a1c1a",
            position: "relative",
            display: "flex",
          }}
        >
          Soumil Roy
        </div>

        <div
          style={{
            marginTop: 32,
            fontSize: 32,
            fontWeight: 300,
            color: "#5a5f5a",
            position: "relative",
            display: "flex",
          }}
        >
          Software engineer. I build web products end to end.
        </div>

        <div
          style={{
            marginTop: 60,
            fontSize: 24,
            color: "#7a7f7a",
            letterSpacing: "3px",
            position: "relative",
            display: "flex",
          }}
        >
          SOUMILROY.COM
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Spline Sans Mono", data: regular, weight: 400, style: "normal" },
        { name: "Spline Sans Mono", data: light, weight: 300, style: "normal" },
      ],
    },
  );
}
