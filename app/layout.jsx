import "./globals.css";
import { Bricolage_Grotesque, Figtree, Source_Serif_4 } from "next/font/google";
import PwaRegister from "@/components/PwaRegister";

// Lettertypes worden tijdens het bouwen gedownload en vanaf onze eigen server geleverd:
// bezoekers maken dus geen verbinding met Google. Alle drie vallen onder de SIL Open Font License.
const display = Bricolage_Grotesque({ subsets: ["latin"], axes: ["opsz"], variable: "--font-display", display: "swap" });
const body = Figtree({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const serif = Source_Serif_4({ subsets: ["latin"], axes: ["opsz"], variable: "--font-serif", display: "swap" });

export const metadata = {
  title: { default: "Stagejacht", template: "%s · Stagejacht" },
  description: "Vind sneller een stageplek. Houd bedrijven bij, laat AI je mails schrijven en krijg advies bij elke reactie.",
  manifest: "/manifest.webmanifest",
  applicationName: "Stagejacht",
  appleWebApp: { capable: true, title: "Stagejacht", statusBarStyle: "black-translucent" },
  icons: {
    icon: [{ url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" }],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#16212b" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0f14" },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html lang="nl" className={`${display.variable} ${body.variable} ${serif.variable}`}>
      <body>
        {children}
        <PwaRegister />
      </body>
    </html>
  );
}
