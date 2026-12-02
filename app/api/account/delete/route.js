import { metGebruiker, ok, fout, profielVan } from "@/lib/api";
import { sql } from "@/lib/db";
import { disconnectGmail } from "@/lib/gmail";
import { stopAbonnement } from "@/lib/mollie";
import { verwijderAlleCvs } from "@/lib/storage";
import { stopSessie } from "@/lib/session";

// Verwijdert het account en alle gegevens (AVG: recht op vergetelheid).
export const POST = metGebruiker(async (_req, { user }) => {
  const profiel = await profielVan(user.id);
  // Eerst het abonnement stoppen; lukt dat niet, dan niets verwijderen (anders loopt de incasso door zonder account).
  if (profiel.mollie_subscription_id) {
    try {
      await stopAbonnement(profiel.mollie_subscription_id, profiel.mollie_customer_id);
    } catch (e) {
      return fout(e.gebruiker ? e.message : "Je abonnement kon niet worden gestopt. Je account is niet verwijderd.", 502);
    }
  }
  try {
    await disconnectGmail(user.id);
  } catch {}
  await verwijderAlleCvs(user.id);
  await stopSessie();
  // Verwijdert ook profiel, bedrijven, vacatures, gebruik en sessies (on delete cascade)
  await sql("delete from users where id = $1", [user.id]);
  return ok();
}, { zonderToestemming: true });
