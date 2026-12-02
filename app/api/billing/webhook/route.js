import { NextResponse } from "next/server";
import { db, sql } from "@/lib/db";
import { geldigId } from "@/lib/beveilig";
import { PLANS, euro } from "@/lib/plans";
import { mollie, siteUrl, plusMaand, stopAbonnement } from "@/lib/mollie";

export const dynamic = "force-dynamic";

/* Mollie roept dit aan bij elke wijziging van een betaling, ook later nog (terugbetaling, storno). We vertrouwen alleen
   op wat we zelf bij Mollie opvragen (het verzoek bevat alleen een id).
   - Elke betaling wordt precies één keer verwerkt: de tabel `betalingen` legt vast welke al verwerkt zijn.
   - Alleen het juiste bedrag voor het juiste abonnement verlengt iets.
   - Bij een storno (chargeback) gaat de verlenging van die betaling er weer af.
   - Antwoord 500 bij een tijdelijke fout vóórdat er iets is vastgelegd: Mollie probeert het dan later opnieuw. */

const OK = () => new NextResponse("ok");
const OPNIEUW = () => new NextResponse("later opnieuw", { status: 500 });
const bedrag = (a) => Number(a?.value || 0);
// Alleen een verse betaling verlengt. Een melding over een oude betaling (bijv. een terugbetaling weken later)
// mag nooit nog een keer verlengen, ook niet als die betaling van vóór de tabel `betalingen` is.
const vers = (p) => p.paidAt && Date.now() - new Date(p.paidAt).getTime() < 7 * 864e5;

export async function POST(request) {
  const form = await request.formData().catch(() => null);
  const id = form?.get("id");
  if (!id || typeof id !== "string" || !/^tr_[A-Za-z0-9]{1,40}$/.test(id)) return OK();

  let payment;
  try {
    payment = await mollie().payments.get(id);
  } catch (e) {
    if (e?.statusCode === 404) return OK(); // onbekend id: negeren
    console.error("webhook: betaling opvragen mislukt", id, e?.statusCode);
    return OPNIEUW();
  }

  try {
    if (bedrag(payment.amountChargedBack) > 0) return (await storno(payment)) ? OK() : OPNIEUW();
    if (payment.status !== "paid") return OK(); // mislukt/verlopen: het abonnement loopt vanzelf af op plan_tot
    if (payment.sequenceType === "first") return (await eersteBetaling(payment)) ? OK() : OPNIEUW();
    if (payment.subscriptionId) return (await maandBetaling(payment)) ? OK() : OPNIEUW();
    return OK();
  } catch (e) {
    console.error("webhook: verwerken mislukt", id, e?.message);
    return OPNIEUW();
  }
}

// Legt vast dat deze betaling verwerkt wordt. false = was al verwerkt (of al teruggeboekt).
async function claim(payment, userId, soort, planId) {
  const r = await sql(
    "insert into betalingen (id, user_id, soort, bedrag, plan) values ($1, $2, $3, $4, $5) on conflict (id) do nothing returning id",
    [payment.id, userId, soort, String(payment.amount?.value || ""), planId || null]
  );
  return r.rowCount > 0;
}

// 1) Eerste betaling betaald → abonnement aanmaken. Geeft false bij een tijdelijke fout (Mollie probeert opnieuw).
async function eersteBetaling(payment) {
  const { userId, plan: planId } = payment.metadata || {};
  const plan = PLANS[planId];
  if (!geldigId(userId) || !plan || plan.id === "free") return true;
  if (payment.amount?.currency !== "EUR" || payment.amount?.value !== euro(plan.prijs)) { console.error("webhook: bedrag klopt niet", payment.id); return true; }

  const admin = db();
  const { data: profiel } = await admin.from("profiles").select("mollie_subscription_id, mollie_customer_id, mollie_laatste_eerste_betaling").eq("id", userId).maybeSingle();
  if (!profiel) return true; // account bestaat niet meer
  if (profiel.mollie_customer_id && profiel.mollie_customer_id !== payment.customerId) { console.error("webhook: klant klopt niet", payment.id); return true; }
  // Al verwerkt vóór de tabel `betalingen` bestond, of te oud: alleen vastleggen
  if (profiel.mollie_laatste_eerste_betaling === payment.id || !vers(payment)) { await claim(payment, userId, "eerste", plan.id); return true; }
  if (!(await claim(payment, userId, "eerste", plan.id))) return true;
  await sql("update profiles set mollie_laatste_eerste_betaling = $2 where id = $1", [userId, payment.id]);

  // Bestaand abonnement (bij upgrade/downgrade) eerst stoppen. Lukt dat niet, dan géén tweede abonnement aanmaken:
  // anders wordt er twee keer per maand afgeschreven. Het oude abonnement loopt dan door (en verlengt het oude plan).
  let oudLooptDoor = false;
  if (profiel.mollie_subscription_id) {
    try { await stopAbonnement(profiel.mollie_subscription_id, payment.customerId); }
    catch { oudLooptDoor = true; console.error("webhook: oud abonnement stoppen mislukt, geen nieuw abonnement aangemaakt", payment.id); }
  }

  let subscription = null;
  if (!oudLooptDoor) {
    for (let poging = 1; poging <= 3 && !subscription; poging++) {
      try {
        subscription = await mollie().customerSubscriptions.create({
          customerId: payment.customerId,
          amount: { currency: "EUR", value: euro(plan.prijs) },
          interval: "1 month",
          startDate: plusMaand(new Date()).toISOString().slice(0, 10),
          description: `Stagejacht ${plan.naam}`,
          webhookUrl: `${siteUrl()}/api/billing/webhook`,
          metadata: { userId, plan: plan.id },
        });
      } catch (e) {
        console.error(`webhook: abonnement aanmaken mislukt (poging ${poging})`, payment.id, e?.message);
        if (poging < 3) await new Promise((r) => setTimeout(r, 1000 * poging));
      }
    }
  }

  const tot = plusMaand(new Date(), 3); // 3 dagen speling voor de incasso
  await admin.from("profiles").update({
    plan: plan.id,
    plan_tot: tot.toISOString(),
    mollie_subscription_id: subscription?.id || (oudLooptDoor ? profiel.mollie_subscription_id : null),
    // Zichtbaar in Profiel: de automatische verlenging is niet goed ingesteld (de betaalde maand blijft gewoon gelden)
    mollie_abonnement_fout: subscription ? null : new Date().toISOString(),
  }).eq("id", userId);
  await sql("update betalingen set verlengd_tot = $2 where id = $1", [payment.id, tot.toISOString()]);
  return true;
}

// 2) Maandelijkse incasso betaald → een maand verlengen, met het plan en bedrag van dát abonnement.
async function maandBetaling(payment) {
  const admin = db();
  const { data: profiel } = await admin.from("profiles").select("id, plan_tot, mollie_customer_id").eq("mollie_subscription_id", payment.subscriptionId).maybeSingle();
  if (!profiel) return true;
  if (profiel.mollie_customer_id && profiel.mollie_customer_id !== payment.customerId) { console.error("webhook: klant klopt niet", payment.id); return true; }

  let sub;
  try {
    sub = await mollie().customerSubscriptions.get(payment.subscriptionId, { customerId: payment.customerId });
  } catch (e) {
    console.error("webhook: abonnement opvragen mislukt", payment.id, e?.statusCode);
    return false;
  }
  const plan = PLANS[sub?.metadata?.plan];
  if (!plan || plan.id === "free" || payment.amount?.currency !== "EUR" || payment.amount?.value !== euro(plan.prijs)) {
    console.error("webhook: bedrag of plan klopt niet", payment.id);
    return true;
  }
  if (!vers(payment)) { await claim(payment, profiel.id, "maand", plan.id); return true; }
  if (!(await claim(payment, profiel.id, "maand", plan.id))) return true;

  const basis = profiel.plan_tot && new Date(profiel.plan_tot) > new Date() ? new Date(profiel.plan_tot) : new Date();
  const tot = plusMaand(basis);
  await admin.from("profiles").update({ plan: plan.id, plan_tot: tot.toISOString() }).eq("id", profiel.id);
  await sql("update betalingen set verlengd_tot = $2 where id = $1", [payment.id, tot.toISOString()]);
  return true;
}

// 3) Storno: de klant heeft de betaling via de bank teruggedraaid. De maand van die betaling gaat er weer af (één keer).
async function storno(payment) {
  let userId = payment.metadata?.userId;
  if (!geldigId(userId) && payment.subscriptionId) {
    const r = await sql("select id from profiles where mollie_subscription_id = $1", [payment.subscriptionId]);
    userId = r.rows[0]?.id;
  }
  // Nog niet verwerkt: vastleggen als teruggeboekt, zodat hij later nooit meer verlengt
  await sql(
    "insert into betalingen (id, user_id, soort, bedrag, teruggeboekt_op) values ($1, $2, $3, $4, now()) on conflict (id) do nothing",
    [payment.id, geldigId(userId) ? userId : null, payment.sequenceType === "first" ? "eerste" : "maand", String(payment.amount?.value || "")]
  );
  const r = await sql(
    "update betalingen set teruggeboekt_op = now() where id = $1 and teruggeboekt_op is null and verlengd_tot is not null returning user_id",
    [payment.id]
  );
  const wie = r.rows[0]?.user_id;
  if (wie) {
    await sql("update profiles set plan_tot = greatest(now(), plan_tot - interval '1 month') where id = $1 and plan_tot is not null", [wie]);
    console.error("webhook: storno verwerkt, verlenging ingetrokken", payment.id);
  }
  return true;
}
