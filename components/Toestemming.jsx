"use client";
import { useState } from "react";
import { api } from "@/lib/ui";

// Verschijnt vóór het gebruik van de app zolang er geen (actuele) toestemming is vastgelegd.
// Niets is vooraf aangevinkt; onder de 16 is toestemming van een ouder of verzorger nodig (AVG art. 8).
export default function Toestemming({ profile, toast, onKlaar, isNieuweVersie }) {
  const [voorwaarden, setVoorwaarden] = useState(false);
  const [leeftijd, setLeeftijd] = useState(profile?.leeftijd_verklaring || "");
  const [ouderNaam, setOuderNaam] = useState(profile?.ouder_naam || "");
  const [ouderEmail, setOuderEmail] = useState(profile?.ouder_email || "");
  const [ouderAkkoord, setOuderAkkoord] = useState(false);
  const [bezig, setBezig] = useState(false);

  async function bevestig(e) {
    e.preventDefault();
    setBezig(true);
    try {
      await api("/api/account/toestemming", { voorwaarden, leeftijd, ouderNaam, ouderEmail, ouderAkkoord });
      await onKlaar();
    } catch (err) {
      toast(err.message);
      setBezig(false);
    }
  }

  const onder16 = leeftijd === "onder16_ouder";
  const klaar = voorwaarden && leeftijd && (!onder16 || (ouderNaam.trim() && ouderEmail.trim() && ouderAkkoord));

  return (
    <main className="wrap">
      <section className="view welcome">
        <div className="welcome-card">
          <div className="welcome-hero">
            <span className="eyebrow">{isNieuweVersie ? "Bijgewerkte voorwaarden" : "Voordat je begint"}</span>
            <h1>{isNieuweVersie ? "Onze voorwaarden zijn bijgewerkt" : "Toestemming en leeftijd"}</h1>
            <p>{isNieuweVersie
              ? "We hebben de voorwaarden en de privacyverklaring aangepast. Lees ze en geef opnieuw akkoord om verder te gaan."
              : "Stagejacht verwerkt persoonsgegevens, zoals je cv en mails aan bedrijven. Daarom vragen we eerst je akkoord en je leeftijd."}</p>
          </div>
          <form className="box" style={{ gap: 14 }} onSubmit={bevestig}>
            <fieldset className="q" style={{ border: 0, padding: 0, margin: 0, display: "grid", gap: 8 }}>
              <legend style={{ fontWeight: 600, marginBottom: 6 }}>Hoe oud ben je?</legend>
              <label className="check"><input type="radio" name="leeftijd" value="16plus" checked={leeftijd === "16plus"} onChange={() => setLeeftijd("16plus")} /> <span>Ik ben 16 jaar of ouder</span></label>
              <label className="check"><input type="radio" name="leeftijd" value="onder16_ouder" checked={onder16} onChange={() => setLeeftijd("onder16_ouder")} /> <span>Ik ben jonger dan 16</span></label>
            </fieldset>

            {onder16 && (
              <div className="box" style={{ gap: 12, background: "var(--soft)" }}>
                <p className="note" style={{ margin: 0 }}>Onder de 16 mag je Stagejacht alleen gebruiken met toestemming van je ouder of verzorger. Laat je ouder of verzorger dit samen met jou invullen.</p>
                <label className="q"><span>Naam ouder of verzorger</span><input value={ouderNaam} onChange={(e) => setOuderNaam(e.target.value)} autoComplete="off" required /></label>
                <label className="q"><span>E-mailadres ouder of verzorger</span><input type="email" value={ouderEmail} onChange={(e) => setOuderEmail(e.target.value)} autoComplete="off" required /></label>
                <label className="check"><input type="checkbox" checked={ouderAkkoord} onChange={(e) => setOuderAkkoord(e.target.checked)} /> <span>Ik ben de ouder of verzorger, heb de <a href="/privacy" target="_blank" rel="noopener">privacyverklaring</a> gelezen en geef toestemming dat mijn kind Stagejacht gebruikt.</span></label>
              </div>
            )}

            <label className="check">
              <input type="checkbox" checked={voorwaarden} onChange={(e) => setVoorwaarden(e.target.checked)} />
              <span>Ik ga akkoord met de <a href="/voorwaarden" target="_blank" rel="noopener">algemene voorwaarden</a> en heb de <a href="/privacy" target="_blank" rel="noopener">privacyverklaring</a> gelezen.</span>
            </label>
            <button className="btn wide" type="submit" disabled={!klaar || bezig}>{bezig ? "Een moment geduld…" : "Bevestigen en doorgaan"}</button>
            <p className="note" style={{ margin: 0 }}>Je toestemming kun je altijd intrekken door je account te verwijderen bij Profiel.</p>
          </form>
        </div>
      </section>
    </main>
  );
}
