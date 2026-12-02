import Link from "next/link";
import SiteFooter from "@/components/SiteFooter";
import { PLANS } from "@/lib/plans";
import { BEDRIJF, BEDRIJF_COMPLEET, toon, BIJGEWERKT } from "@/lib/juridisch";

export const metadata = { title: "Algemene voorwaarden" };

export default function Voorwaarden() {
  const mail = BEDRIJF.email ? <a href={`mailto:${BEDRIJF.email}`}>{BEDRIJF.email}</a> : "[e-mailadres]";
  return (
    <>
      <header className="site-head"><div className="in"><Link href="/" className="logo">Stagejacht</Link></div></header>
      <main className="page">
        <article className="legal">
          <h1>Algemene voorwaarden</h1>
          {!BEDRIJF_COMPLEET && <p className="concept"><b>Let op.</b> Niet alle contactgegevens van Stagejacht zijn al ingevuld.</p>}
          <p>Laatst bijgewerkt: {BIJGEWERKT}</p>

          <h2>1. Wie</h2>
          <p>
            Deze voorwaarden gelden voor Stagejacht van {toon(BEDRIJF.naam, "bedrijfsnaam")}, KvK {toon(BEDRIJF.kvk, "KvK-nummer")},{" "}
            {toon(BEDRIJF.adres, "adres")}, {mail}.
          </p>

          <h2>2. De dienst</h2>
          <p>
            Stagejacht helpt je bij het zoeken naar een stageplek. We doen ons best, maar we garanderen niet dat je een stageplek vindt.
            AI-teksten en advies kunnen fouten bevatten: jij controleert alles voordat je het verstuurt en bent zelf verantwoordelijk voor wat je verstuurt.
          </p>

          <h2>3. Account en leeftijd</h2>
          <p>
            Je hebt een Google-account nodig. Ben je jonger dan 16, dan mag je Stagejacht alleen gebruiken met toestemming van je ouder of verzorger;
            daar vragen we na het inloggen om. Een betaald abonnement afsluiten mag alleen met toestemming van je ouder of verzorger als je jonger bent dan 18.
          </p>

          <h2>4. Abonnementen en betalen</h2>
          <ul>
            <li>Gratis: {PLANS.free.voordelen.join(", ").toLowerCase()}.</li>
            <li>Pro: {PLANS.pro.prijsTekst} per maand. Premium: {PLANS.premium.prijsTekst} per maand. Alle prijzen zijn eindprijzen; je betaalt niets extra.</li>
            <li>Je betaalt de eerste maand met iDEAL of een andere methode via Mollie. Daarna wordt elke maand automatisch afgeschreven, tot je opzegt.</li>
            <li>We mogen prijzen aanpassen. Dat melden we minstens 30 dagen van tevoren; je mag dan kosteloos opzeggen voordat de nieuwe prijs ingaat.</li>
          </ul>

          <h2 id="terugbetalen">5. Opzeggen, bedenktijd en terugbetalen</h2>
          <ul>
            <li><b>Opzeggen</b> kan altijd, zonder opzegtermijn, bij Profiel → Abonnement opzeggen. Er wordt daarna niets meer afgeschreven en je houdt je abonnement tot het einde van de maand die je al hebt betaald.</li>
            <li><b>Bedenktijd (herroepingsrecht)</b>: na het afsluiten van een betaald abonnement heb je 14 dagen bedenktijd. Je kunt het abonnement in die tijd zonder opgaaf van reden ontbinden door ons te mailen op {mail}, bijvoorbeeld met: &quot;Ik herroep mijn abonnement op Stagejacht, afgesloten op [datum], op naam van [naam en e-mailadres].&quot;</li>
            <li>Omdat je bij het afsluiten uitdrukkelijk vraagt om het abonnement direct te laten ingaan, betaal je bij herroeping alleen voor de dagen die je het abonnement hebt gehad. Het rest betalen we binnen 14 dagen terug, via dezelfde betaalmethode.</li>
            <li><b>Na de bedenktijd</b> betalen we een maand die al is begonnen niet terug; je houdt het abonnement dan tot het einde van die maand.</li>
            <li><b>Dubbel of onterecht afgeschreven?</b> Mail ons; dat betalen we binnen 14 dagen terug. Je kunt een automatische incasso ook zelf binnen 8 weken via je bank terugboeken.</li>
            <li>Stoppen wij met Stagejacht, dan betalen we betaalde maanden die je nog niet hebt gebruikt terug.</li>
          </ul>

          <h2>6. Eerlijk gebruik</h2>
          <p>Gebruik Stagejacht alleen voor je eigen stagezoektocht. Geen spam, geen massamails en geen misbruik. Bij misbruik mogen we je account blokkeren; we laten je dan weten waarom.</p>

          <h2>7. Aansprakelijkheid</h2>
          <p>We zijn niet aansprakelijk voor schade door het gebruik van Stagejacht, behalve bij opzet of grove nalatigheid. Onze aansprakelijkheid is in elk geval beperkt tot wat je in de laatste 12 maanden hebt betaald. Je wettelijke rechten als consument blijven altijd gelden.</p>

          <h2>8. Stoppen</h2>
          <p>Je kunt je account altijd verwijderen bij Profiel. Wij mogen de dienst stoppen met 30 dagen opzegtermijn.</p>

          <h2>9. Klachten en recht</h2>
          <p>Klachten kun je mailen naar {mail}; we reageren binnen 14 dagen. Op deze voorwaarden is Nederlands recht van toepassing.</p>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
