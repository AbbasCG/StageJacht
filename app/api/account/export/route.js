import { NextResponse } from "next/server";
import { metGebruiker } from "@/lib/api";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

// AVG art. 15 en 20: inzage en overdraagbaarheid. Geeft alle gegevens van de ingelogde gebruiker als één JSON-bestand.
// Niet mee: technische geheimen (versleutelde Gmail-sleutel, sessies) en het interne pad van het cv-bestand.
export const GET = metGebruiker(async (_req, { user }) => {
  const admin = db();
  const [gebruiker, profiel, bedrijven, vacatures, gebruik, gmail] = await Promise.all([
    admin.from("users").select("email, naam, created_at").eq("id", user.id).single(),
    admin.from("profiles").select("*").eq("id", user.id).single(),
    admin.from("bedrijven").select("*").eq("user_id", user.id),
    admin.from("vacatures").select("*").eq("user_id", user.id),
    admin.from("usage").select("*").eq("user_id", user.id),
    admin.from("gmail_tokens").select("scopes, updated_at").eq("user_id", user.id),
  ]);

  const { cv_bestand, ...profielZonderPad } = profiel.data || {};
  const inhoud = {
    toelichting: "Dit zijn alle gegevens die Stagejacht over je bewaart. Het cv-bestand zelf download je in de app bij Cv.",
    gemaakt_op: new Date().toISOString(),
    account: gebruiker.data || null,
    profiel: { ...profielZonderPad, cv_bestand_aanwezig: !!cv_bestand },
    bedrijven: bedrijven.data || [],
    vacatures: vacatures.data || [],
    ai_gebruik_per_maand: gebruik.data || [],
    gmail_koppeling: (gmail.data || []).map((g) => ({ rechten: g.scopes, bijgewerkt_op: g.updated_at })),
  };

  const datum = new Date().toISOString().slice(0, 10);
  return new NextResponse(JSON.stringify(inhoud, null, 2), {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "content-disposition": `attachment; filename="stagejacht-gegevens-${datum}.json"`,
      "cache-control": "no-store",
    },
  });
}, { zonderToestemming: true });
