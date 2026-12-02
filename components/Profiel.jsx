"use client";
import { useEffect, useRef, useState } from "react";
import { PLANS } from "@/lib/plans";
import { api } from "@/lib/ui";
import { ontbrekendeVelden, veldenTekst } from "@/lib/profielcheck";

// Knop om Gmail te koppelen (ook gebruikt in de welkomststappen)
export function GmailKnop({ label = "Gmail koppelen" }) {
  const [bezig, setBezig] = useState(false);
  async function koppel() {
    setBezig(true);
    window.location.href = "/auth/google?gmail=1";
  }
  return <button className="btn wide" type="button" onClick={koppel} disabled={bezig}>{bezig ? "Bezig…" : label}</button>;
}

export default function Profiel({ dbc, user, profile, plan, usage, toast, loadProfile, markeer = [], setMarkeer = () => {} }) {
  const p = profile || {};
  const [f, setF] = useState({});
  const [bezig, setBezig] = useState("");
  const [verwijderTekst, setVerwijderTekst] = useState("");
  const [installPrompt, setInstallPrompt] = useState(null);
  const [opzeggen, setOpzeggen] = useState(false);
  const [directBegin, setDirectBegin] = useState(false);
  const formRef = useRef(null);

  useEffect(() => {
    setF({
      naam: p.naam || "", opleiding: p.opleiding || "", school: p.school || "", woonplaats: p.woonplaats || "",
      niveau: p.niveau || "4", leerweg: p.leerweg || "BOL", crebocode: p.crebocode || "", telefoon: p.telefoon || "",
      email: p.email || user?.email || "", beschikbaar: p.beschikbaar || "", overmij: p.overmij || "", sterk: p.sterk || "", ervaring: p.ervaring || "", maxafstand: String(p.maxafstand || 15),
    });
  }, [profile]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const h = (e) => { e.preventDefault(); setInstallPrompt(e); };
    window.addEventListener("beforeinstallprompt", h);
    return () => window.removeEventListener("beforeinstallprompt", h);
  }, []);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  // Velden die de gebruiker nog moet invullen (doorgestuurd vanaf bijv. Vacatures) worden rood
  const nogLeeg = ontbrekendeVelden(f, markeer);
  const rood = (k) => nogLeeg.includes(k);
  const veld = (k) => ({ className: "q" + (rood(k) ? " fout" : "") });
  const invoer = (k) => (rood(k) ? { "aria-invalid": true, required: true } : {});

  // Bij doorsturen: naar het formulier scrollen en het eerste lege veld selecteren
  useEffect(() => {
    if (!markeer.length) return;
    const t = setTimeout(() => {
      const el = formRef.current?.querySelector('[aria-invalid="true"]');
      if (el) { el.scrollIntoView({ behavior: "smooth", block: "center" }); el.focus({ preventScroll: true }); }
    }, 50);
    return () => clearTimeout(t);
  }, [markeer]);

  async function opslaan(e) {
    e.preventDefault();
    if (nogLeeg.length) {
      toast(`Vul nog je ${veldenTekst(nogLeeg)} in.`);
      formRef.current?.querySelector('[aria-invalid="true"]')?.focus();
      return;
    }
    const { error } = await dbc.from("profiles").update({ ...f, maxafstand: Number(f.maxafstand || 15) }).eq("id", user.id);
    if (error) toast("Het opslaan is niet gelukt. Probeer het opnieuw.");
    else { toast("Je profiel is opgeslagen"); if (markeer.length) setMarkeer([]); loadProfile(); }
  }
  async function kies(planId) {
    if (!directBegin) { toast("Vink eerst aan dat je abonnement direct mag ingaan."); return; }
    setBezig(planId);
    try { const { url } = await api("/api/billing/checkout", { plan: planId, directBegin: true }); window.location.href = url; }
    catch (e) { toast(e.message); setBezig(""); }
  }
  async function zegOp() {
    setBezig("opzeggen");
    try {
      const { tot } = await api("/api/billing/cancel");
      toast(`Je abonnement is opgezegd. ${plan.naam} blijft actief tot ${new Date(tot).toLocaleDateString("nl-NL")}.`);
      setOpzeggen(false); loadProfile();
    } catch (e) { toast(e.message); } finally { setBezig(""); }
  }
  async function ontkoppel() {
    try { await api("/api/gmail/disconnect"); toast("Je Gmail-account is ontkoppeld"); loadProfile(); } catch (e) { toast(e.message); }
  }
  async function verwijderAccount() {
    setBezig("verwijderen");
    try { await api("/api/account/delete"); await dbc.auth.signOut(); window.location.href = "/"; }
    catch (e) { toast(e.message); setBezig(""); }
  }

  const avatar = user?.user_metadata?.avatar_url;
  const procent = plan.aiPerMaand ? Math.min(100, Math.round((usage / plan.aiPerMaand) * 100)) : 0;
  const isBetaald = plan.id !== "free" && plan.id !== "admin";
  const isAdmin = plan.id === "admin";

  return (
    <section className="view">
      <div>
        <h1>Profiel en instellingen</h1>
        <p className="sub">Beheer je account, abonnement, Gmail-koppeling en persoonlijke gegevens.</p>
      </div>

      <div className="box">
        <h2>Account</h2>
        <div className="account">
          {avatar ? <img src={avatar} alt="" referrerPolicy="no-referrer" /> : <span className="lock-icon" style={{ width: 44, height: 44, margin: 0 }} />}
          <div><b>{p.naam || user?.user_metadata?.full_name || "Onbekend"}</b><span className="note">{user?.email}</span></div>
        </div>
        <form action="/auth/logout" method="post"><button className="btn ghost" type="submit">Uitloggen</button></form>
      </div>

      <div className="box">
        <div className="toggle-row"><h2>Abonnement</h2><span className="tag">{plan.naam}</span></div>
        {isAdmin ? (
          <p className="note">Dit is een beheerdersaccount. Alle functies zijn beschikbaar zonder limieten en zonder betaling. AI-acties deze maand: {usage}.</p>
        ) : (
          <div>
            <p className="note" style={{ marginBottom: 6 }}>AI-acties deze maand: {usage} van {plan.aiPerMaand}</p>
            <div className="meter"><span style={{ width: procent + "%" }} /></div>
          </div>
        )}
        {isBetaald && p.plan_tot && (
          <p className="note">
            {p.mollie_abonnement_fout
              ? (p.mollie_subscription_id
                ? "Overstappen is maar half gelukt: je vorige abonnement loopt nog door. Neem contact met ons op, dan zetten we het recht. Je betaalt nooit twee keer per maand."
                : `De automatische verlenging kon niet worden ingesteld. ${plan.naam} blijft actief tot ${new Date(p.plan_tot).toLocaleDateString("nl-NL")} en stopt daarna vanzelf. Je kunt het daarna opnieuw afsluiten.`)
              : p.mollie_subscription_id
                ? `Wordt automatisch verlengd. Volgende afschrijving rond ${new Date(p.plan_tot).toLocaleDateString("nl-NL")}.`
                : `Opgezegd. ${plan.naam} blijft actief tot ${new Date(p.plan_tot).toLocaleDateString("nl-NL")}.`}
          </p>
        )}
        {!isAdmin && <div className="plan-row">
          {[PLANS.free, PLANS.pro, PLANS.premium].map((pl) => (
            <div key={pl.id} className={"plan-card" + (pl.id === plan.id ? " current" : "")}>
              <b>{pl.naam}</b>
              <span className="amount" style={{ fontFamily: "var(--f-display)", fontWeight: 800, fontSize: "1.5rem" }}>{pl.prijsTekst}<small className="note">{pl.prijs ? " /maand" : ""}</small></span>
              <ul className="note" style={{ margin: 0, paddingLeft: 18 }}>{pl.voordelen.map((v) => <li key={v}>{v}</li>)}</ul>
              {pl.id === plan.id ? <span className="tag">Je huidige abonnement</span>
                : pl.id === "free" ? null
                : <button className="btn small" type="button" onClick={() => kies(pl.id)} disabled={!!bezig}>{bezig === pl.id ? "Een moment geduld…" : isBetaald ? `Overstappen naar ${pl.naam}` : `${pl.naam} kiezen`}</button>}
            </div>
          ))}
        </div>}
        {!isAdmin && (
          <label className="check">
            <input type="checkbox" checked={directBegin} onChange={(e) => setDirectBegin(e.target.checked)} />
            <span>Ik wil dat mijn abonnement direct ingaat. Ik weet dat ik 14 dagen bedenktijd heb en bij opzeggen binnen die 14 dagen alleen betaal voor de dagen die ik heb gebruikt (zie <a href="/voorwaarden#terugbetalen" target="_blank" rel="noopener">opzeggen en terugbetalen</a>).</span>
          </label>
        )}
        {!isAdmin && <p className="note">De eerste betaling verloopt via iDEAL; daarna wordt het bedrag maandelijks automatisch afgeschreven via Mollie. Bij overstappen start een nieuwe periode. Maandelijks opzegbaar, zonder opzegtermijn.</p>}
        {isBetaald && p.mollie_subscription_id && (
          opzeggen ? (
            <div className="actions">Weet je het zeker? Je houdt {plan.naam} tot het einde van de betaalde maand.
              <button className="btn danger small" type="button" onClick={zegOp} disabled={!!bezig}>Ja, opzeggen</button>
              <button className="btn ghost small" type="button" onClick={() => setOpzeggen(false)}>Nee</button>
            </div>
          ) : <div className="actions"><button className="btn ghost small" type="button" onClick={() => setOpzeggen(true)}>Abonnement opzeggen</button></div>
        )}
      </div>

      <div className="box">
        <h2>Gmail-koppeling</h2>
        <div className="connect-state" style={{ "--c": p.gmail_verbonden ? "var(--s-yes)" : "var(--s-todo)" }}>
          <span className="dot" /><span>{p.gmail_verbonden ? `Gekoppeld${p.gmail_adres ? " met " + p.gmail_adres : ""}` : "Nog niet gekoppeld"}</span>
        </div>
        {p.gmail_verbonden
          ? <div className="actions"><button className="btn ghost small" type="button" onClick={ontkoppel}>Gmail ontkoppelen</button></div>
          : <GmailKnop />}
        <p className="note">Stagejacht leest uitsluitend mails van bedrijven uit je overzicht en verstuurt alleen mails die jij zelf bevestigt. Bij ontkoppelen wordt de toegang direct bij Google ingetrokken.</p>
      </div>

      <form className="box" onSubmit={opslaan} ref={formRef}>
        <h2>Persoonlijke gegevens</h2>
        {nogLeeg.length > 0 && <p className="profiel-melding" role="alert">Vul de rood gemarkeerde velden in: {veldenTekst(nogLeeg)}. Klik daarna op Profiel opslaan.</p>}
        <div className="grid2">
          <label {...veld("naam")}><span>Naam</span><input value={f.naam || ""} onChange={set("naam")} required {...invoer("naam")} /></label>
          <label {...veld("opleiding")}><span>Opleiding</span><input value={f.opleiding || ""} onChange={set("opleiding")} {...invoer("opleiding")} /></label>
          <label className="q"><span>School</span><input value={f.school || ""} onChange={set("school")} /></label>
          <label {...veld("woonplaats")}><span>Woonplaats</span><input value={f.woonplaats || ""} onChange={set("woonplaats")} {...invoer("woonplaats")} /></label>
          <label {...veld("niveau")}><span>Niveau</span><select value={f.niveau || "4"} onChange={set("niveau")} {...invoer("niveau")}>{["4", "3", "2", "1"].map((n) => <option key={n} value={n}>Niveau {n}</option>)}</select></label>
          <label {...veld("leerweg")}><span>Leerweg</span><select value={f.leerweg || "BOL"} onChange={set("leerweg")} {...invoer("leerweg")}><option value="BOL">BOL</option><option value="BBL">BBL</option></select></label>
          <label className="q"><span>Crebocode <em>(optioneel)</em></span><input value={f.crebocode || ""} onChange={set("crebocode")} inputMode="numeric" placeholder="5 cijfers" /></label>
          <label className="q"><span>Telefoonnummer</span><input value={f.telefoon || ""} onChange={set("telefoon")} type="tel" autoComplete="tel" placeholder="06 …" /></label>
          <label className="q"><span>E-mailadres <em>(wordt onder je mails vermeld)</em></span><input value={f.email || ""} onChange={set("email")} type="email" /></label>
          <label className="q"><span>Beschikbaar vanaf</span><input value={f.beschikbaar || ""} onChange={set("beschikbaar")} placeholder="Bijv. per direct" /></label>
          <label className="q"><span>Maximale reisafstand</span><select value={f.maxafstand || "15"} onChange={set("maxafstand")}>{["5", "10", "15", "25", "40", "60", "80", "100", "125"].map((k) => <option key={k} value={k}>Max {k} km</option>)}</select></label>
          <label className="q span2"><span>Sterke punten <em>(kwaliteiten en vaardigheden)</em></span><textarea value={f.sterk || ""} onChange={set("sterk")} /></label>
          <label className="q span2"><span>Werkervaring, projecten en bijbanen</span><textarea value={f.ervaring || ""} onChange={set("ervaring")} /></label>
          <label className="q span2"><span>Over mij <em>(wie je bent en wat je wilt leren)</em></span><textarea value={f.overmij || ""} onChange={set("overmij")} /></label>
        </div>
        <div className="actions"><button className="btn small" type="submit">Profiel opslaan</button></div>
      </form>

      <div className="box">
        <h2>Stagejacht als app</h2>
        {installPrompt
          ? <div className="actions"><button className="btn small" type="button" onClick={async () => { installPrompt.prompt(); await installPrompt.userChoice; setInstallPrompt(null); }}>Installeer de app</button></div>
          : null}
        <div className="steps">
          <div><b>iPhone (Safari)</b><ol className="note"><li>Selecteer Deel (het vierkant met de pijl).</li><li>Kies Zet op beginscherm.</li><li>Bevestig met Voeg toe.</li></ol></div>
          <div><b>Android (Chrome)</b><ol className="note"><li>Selecteer ⋮ rechtsboven.</li><li>Kies App installeren of Toevoegen aan startscherm.</li></ol></div>
        </div>
      </div>

      <div className="box">
        <h2>Je gegevens</h2>
        <p className="note">Download alles wat Stagejacht over je bewaart (profiel, cv-gegevens, bedrijven, vacatures, gebruik en toestemmingen) als één JSON-bestand. Dit is je recht op inzage en overdraagbaarheid volgens de AVG.</p>
        <div className="actions"><a className="btn ghost small" href="/api/account/export" download>Mijn gegevens downloaden</a></div>
      </div>

      <div className="box danger-zone">
        <h2>Account verwijderen</h2>
        <p className="note">Hiermee worden je account, bedrijven, cv en Gmail-koppeling direct verwijderd. Een lopend abonnement wordt eerst gestopt. Uit onze back-ups verdwijnen je gegevens binnen 14 dagen. Typ VERWIJDER ter bevestiging.</p>
        <div className="actions">
          <input value={verwijderTekst} onChange={(e) => setVerwijderTekst(e.target.value)} placeholder="VERWIJDER" aria-label="Typ VERWIJDER" style={{ maxWidth: 200 }} />
          <button className="btn danger small" type="button" disabled={verwijderTekst !== "VERWIJDER" || !!bezig} onClick={verwijderAccount}>{bezig === "verwijderen" ? "Bezig…" : "Account verwijderen"}</button>
        </div>
      </div>
    </section>
  );
}
