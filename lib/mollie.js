import createMollieClient from "@mollie/api-client";

let client;
export function mollie() {
  if (!client) client = createMollieClient({ apiKey: process.env.MOLLIE_API_KEY });
  return client;
}

export function siteUrl() {
  return (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
}

export function plusMaand(datum = new Date(), extraDagen = 0) {
  const d = new Date(datum);
  d.setMonth(d.getMonth() + 1);
  d.setDate(d.getDate() + extraDagen);
  return d;
}

export function checkoutUrl(payment) {
  if (typeof payment.getCheckoutUrl === "function") return payment.getCheckoutUrl();
  return payment._links?.checkout?.href;
}

// Stopt een abonnement bij Mollie. Geeft pas "gelukt" als Mollie bevestigt dat er niets meer wordt afgeschreven:
// opgezegd, al afgelopen of niet (meer) bekend. Lukt dat niet, dan gooit deze functie een fout, zodat we de gebruiker
// nooit "opgezegd" laten zien terwijl er nog afgeschreven wordt.
export async function stopAbonnement(subscriptionId, customerId) {
  try {
    await mollie().customerSubscriptions.cancel(subscriptionId, { customerId });
    return;
  } catch (e) {
    if (e?.statusCode === 404 || e?.statusCode === 410) return;
    let status;
    try {
      status = (await mollie().customerSubscriptions.get(subscriptionId, { customerId }))?.status;
    } catch (e2) {
      if (e2?.statusCode === 404 || e2?.statusCode === 410) return;
    }
    if (["canceled", "completed", "suspended"].includes(status)) return;
    console.error("opzeggen bij Mollie mislukt", e?.statusCode, e?.message);
    throw Object.assign(new Error("Opzeggen bij de betaaldienst is niet gelukt. Er is niets gewijzigd; probeer het later opnieuw of neem contact met ons op."), { gebruiker: true });
  }
}
