import { metGebruiker, ok, fout, profielVan } from "@/lib/api";
import { db } from "@/lib/db";
import { stopAbonnement } from "@/lib/mollie";

// Opzeggen: er wordt niets meer afgeschreven. Je houdt je abonnement tot het einde van de betaalde maand.
// Alleen als Mollie het opzeggen bevestigt, wordt het abonnement hier als opgezegd gemarkeerd.
export const POST = metGebruiker(async (_req, { user }) => {
  const profiel = await profielVan(user.id);
  if (!profiel.mollie_subscription_id) return fout("Je hebt geen lopend abonnement.");
  try {
    await stopAbonnement(profiel.mollie_subscription_id, profiel.mollie_customer_id);
  } catch (e) {
    return fout(e.gebruiker ? e.message : "Opzeggen is niet gelukt. Probeer het opnieuw.", 502);
  }
  await db().from("profiles").update({ mollie_subscription_id: null, mollie_abonnement_fout: null }).eq("id", user.id);
  return ok({ tot: profiel.plan_tot });
}, { zonderToestemming: true });
