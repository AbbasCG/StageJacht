// Gegevens voor de privacyverklaring, voorwaarden en cookieverklaring. Vul ze in .env.local in en rol daarna opnieuw uit
// (de juridische pagina's worden tijdens het bouwen gemaakt). Zolang er iets ontbreekt, tonen de pagina's een melding.
export const BEDRIJF = {
  naam: process.env.NEXT_PUBLIC_BEDRIJF_NAAM || "",
  kvk: process.env.NEXT_PUBLIC_BEDRIJF_KVK || "",
  adres: process.env.NEXT_PUBLIC_BEDRIJF_ADRES || "",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
};
export const BEDRIJF_COMPLEET = Object.values(BEDRIJF).every(Boolean);
export const toon = (waarde, label) => waarde || `[${label}]`;

// Verhoog deze versie als de voorwaarden of privacyverklaring wezenlijk veranderen:
// iedere gebruiker moet dan bij de volgende keer opnieuw akkoord geven.
export const JURIDISCHE_VERSIE = "2026-12-02";
export const BIJGEWERKT = "2 december 2026";

// Hoe lang back-ups bewaard worden (moet kloppen met de server: dagelijkse en pre-deploy back-ups).
export const BACKUP_DAGEN = 14;
