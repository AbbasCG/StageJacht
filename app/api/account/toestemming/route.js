import { metGebruiker, ok, fout } from "@/lib/api";
import { db } from "@/lib/db";
import { JURIDISCHE_VERSIE } from "@/lib/juridisch";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Legt vast dat de gebruiker akkoord gaat met de voorwaarden en privacyverklaring, en hoe het zit met de leeftijd.
// AVG art. 8 + UAVG art. 5: onder de 16 is toestemming van een ouder of verzorger nodig.
export const POST = metGebruiker(async (req, { user }) => {
  const b = await req.json().catch(() => ({}));
  if (b.voorwaarden !== true) return fout("Ga akkoord met de voorwaarden en de privacyverklaring.");
  if (!["16plus", "onder16_ouder"].includes(b.leeftijd)) return fout("Geef aan hoe oud je bent.");

  const wijziging = {
    akkoord_op: new Date().toISOString(),
    akkoord_versie: JURIDISCHE_VERSIE,
    leeftijd_verklaring: b.leeftijd,
    ouder_naam: null,
    ouder_email: null,
  };
  if (b.leeftijd === "onder16_ouder") {
    const naam = String(b.ouderNaam || "").trim().slice(0, 120);
    const email = String(b.ouderEmail || "").trim().toLowerCase().slice(0, 200);
    if (naam.length < 2) return fout("Vul de naam van je ouder of verzorger in.");
    if (!EMAIL.test(email)) return fout("Vul een geldig e-mailadres van je ouder of verzorger in.");
    if (b.ouderAkkoord !== true) return fout("Je ouder of verzorger moet toestemming geven.");
    wijziging.ouder_naam = naam;
    wijziging.ouder_email = email;
  }

  const { error } = await db().from("profiles").update(wijziging).eq("id", user.id);
  if (error) throw error;
  return ok();
}, { zonderToestemming: true });
