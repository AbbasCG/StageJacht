import "./globals.css";
import { Bricolage_Grotesque, Figtree, Source_Serif_4 } from "next/font/google";
import PwaRegister from "@/components/PwaRegister";

// Lettertypes worden tijdens het bouwen gedownload en vanaf onze eigen server geleverd:
// bezoekers maken dus geen verbinding met Google. Alle drie vallen onder de SIL Open Font License.
const display = Bricolage_Grotesque({ subsets: ["latin"], axes: ["opsz"], variable: "--font-display", display: "swap" });
const body = Figtree({ subsets: ["latin"], variable: "--font-body", display: "swap" });
const serif = Source_Serif_4({ subsets: ["latin"], axes: ["opsz"], variable: "--font-serif", display: "swap" });

// Tekst voor de linkvoorbeelden (WhatsApp, LinkedIn, Facebook, X, ...). De afbeelding staat in app/opengraph-image.jsx.
const OG_TITEL = "Stagejacht: vind je stageplek met overzicht en vertrouwen";
const OG_TEKST = "Bedrijven, gesprekken en reacties op één plek. Hulp bij het opstellen van je mails en advies bij elke vervolgstap. Gratis te proberen.";

export const metadata = {
  // Nodig om de afbeelding als volledige https-link in het voorbeeld te zetten
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://stagejacht.nl"),
  title: { default: "Stagejacht", template: "%s · Stagejacht" },
  description: "Vind sneller een stageplek. Houd bedrijven bij, laat AI je mails schrijven en krijg advies bij elke reactie.",
  manifest: "/manifest.webmanifest",
  applicationName: "Stagejacht",
  appleWebApp: { capable: true, title: "Stagejacht", statusBarStyle: "black-translucent" },
  icons: {
    // Klein logo: tabblad, bladwijzers en het kleine icoon naast de link in sommige apps
    icon: [
      { url: "/icons/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
  openGraph: {
    type: "website",
    locale: "nl_NL",
    siteName: "Stagejacht",
    url: "/",
    title: OG_TITEL,
    description: OG_TEKST,
  },
  twitter: { card: "summary_large_image", title: OG_TITEL, description: OG_TEKST },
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
