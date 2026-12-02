import { metGebruiker, ok, fout, profielVan } from "@/lib/api";
import { effectivePlan } from "@/lib/plans";
import { zoekVacaturesVoor } from "@/lib/vacatures";
import { teVaak } from "@/lib/beveilig";
import { VEREIST_VACATURES, ontbrekendeVelden, veldenTekst } from "@/lib/profielcheck";

export const maxDuration = 60;

// Tussen twee zoekopdrachten zit een korte pauze, en er geldt een maximum per uur.
// Zo kan een student vaker verversen, maar blijven de kosten voor Stagemarkt en de AI beperkt.
const PAUZE_MS = 2 * 60 * 1000;
const MAX_PER_UUR = 10;

// Handmatig zoeken (Pro en Premium)
export const POST = metGebruiker(async (_req, { user }) => {
  const profiel = await profielVan(user.id);
  const plan = effectivePlan(profiel);
  if (!plan.vacatures) return fout("Automatisch vacatures zoeken zit in Pro en Premium.", 402, { code: "upgrade" });
  const ontbreekt = ontbrekendeVelden(profiel, VEREIST_VACATURES);
  if (ontbreekt.length) {
    return fout(`Vul eerst je ${veldenTekst(ontbreekt)} in bij Profiel.`, 400, { code: "profiel", velden: ontbreekt });
  }
  const sinds = profiel.laatste_vacaturecheck ? Date.now() - new Date(profiel.laatste_vacaturecheck).getTime() : Infinity;
  if (sinds < PAUZE_MS) {
    const sec = Math.ceil((PAUZE_MS - sinds) / 1000);
    return fout(`Je hebt net gezocht. Probeer het over ${sec > 60 ? Math.ceil(sec / 60) + " minuten" : sec + " seconden"} opnieuw.`, 429);
  }
  if (teVaak("vacatures:" + user.id, MAX_PER_UUR, 3600e3)) {
    return fout(`Je hebt het afgelopen uur ${MAX_PER_UUR} keer gezocht. Probeer het later opnieuw.`, 429);
  }
  const aantal = await zoekVacaturesVoor(user.id, profiel);
  return ok({ aantal });
});
