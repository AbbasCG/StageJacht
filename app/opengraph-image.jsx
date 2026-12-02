import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

// Voorbeeldafbeelding als iemand een link naar Stagejacht deelt (WhatsApp, LinkedIn, Facebook, X, Slack, ...).
// 1200x630 is de maat die al die apps zonder bijsnijden tonen. Wordt één keer gemaakt tijdens het bouwen.
export const alt = "Stagejacht: vind je stageplek met overzicht en vertrouwen";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OgAfbeelding() {
  const logo = await readFile(join(process.cwd(), "public", "icons", "icon-512.png"));
  const logoSrc = `data:image/png;base64,${logo.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between",
          padding: "72px 80px", color: "#ffffff",
          background: "linear-gradient(135deg, #16212b 0%, #17345f 55%, #1f5fbf 100%)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <img src={logoSrc} width={96} height={96} alt="" />
          <div style={{ fontSize: 52, fontWeight: 700, letterSpacing: -1 }}>Stagejacht</div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div style={{ fontSize: 66, fontWeight: 700, lineHeight: 1.08, letterSpacing: -1.5, maxWidth: 980 }}>
            Vind je stageplek met overzicht en vertrouwen
          </div>
          <div style={{ fontSize: 30, lineHeight: 1.35, color: "#c9d6e6", maxWidth: 940 }}>
            Bedrijven, gesprekken en reacties op één plek. Hulp bij je mails, advies bij elke stap.
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 26, color: "#c9d6e6" }}>
          <div style={{ display: "flex" }}>Voor mbo-studenten</div>
          <div style={{ display: "flex", padding: "10px 22px", borderRadius: 999, background: "#5be49b", color: "#0b1420", fontWeight: 700 }}>
            stagejacht.nl
          </div>
        </div>
      </div>
    ),
    size
  );
}
