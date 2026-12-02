// Welke profielvelden nodig zijn voor een actie, en welke daarvan nog leeg zijn.
// Wordt zowel in de browser (doorsturen naar Profiel) als op de server (controle) gebruikt.

export const VELD_LABELS = {
  naam: "Naam",
  opleiding: "Opleiding",
  woonplaats: "Woonplaats",
  niveau: "Niveau",
  leerweg: "Leerweg",
};

// Nodig om stageplekken te kunnen zoeken
export const VEREIST_VACATURES = ["opleiding", "woonplaats", "niveau", "leerweg"];

export function ontbrekendeVelden(profiel, velden) {
  const p = profiel || {};
  return velden.filter((k) => !String(p[k] ?? "").trim());
}

export function veldenTekst(velden) {
  const namen = velden.map((k) => (VELD_LABELS[k] || k).toLowerCase());
  return namen.length > 1 ? namen.slice(0, -1).join(", ") + " en " + namen[namen.length - 1] : namen[0] || "";
}
