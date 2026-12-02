import Link from "next/link";
import SiteFooter from "@/components/SiteFooter";
import { BEDRIJF, BEDRIJF_COMPLEET, toon, BIJGEWERKT, BACKUP_DAGEN } from "@/lib/juridisch";

export const metadata = { title: "Privacyverklaring" };

export default function Privacy() {
  return (
    <>
      <header className="site-head"><div className="in"><Link href="/" className="logo">Stagejacht</Link></div></header>
      <main className="page">
        <article className="legal">
          <h1>Privacyverklaring</h1>
          {!BEDRIJF_COMPLEET && <p className="concept"><b>Let op.</b> Niet alle contactgegevens van Stagejacht zijn al ingevuld.</p>}
          <p>Laatst bijgewerkt: {BIJGEWERKT}</p>

          <h2>Wie zijn wij</h2>
          <p>
            Stagejacht is een dienst van {toon(BEDRIJF.naam, "bedrijfsnaam")}, ingeschreven bij de KvK onder nummer {toon(BEDRIJF.kvk, "KvK-nummer")},{" "}
            {toon(BEDRIJF.adres, "adres")}. Wij zijn verwerkingsverantwoordelijke voor je gegevens. Vragen over privacy of een verzoek over je gegevens:{" "}
            {BEDRIJF.email ? <a href={`mailto:${BEDRIJF.email}`}>{BEDRIJF.email}</a> : "[e-mailadres]"}.
          </p>

          <h2>Welke gegevens we verwerken</h2>
          <ul>
            <li><b>Account</b>: naam, e-mailadres en profielfoto van je Google-account.</li>
            <li><b>Wat je zelf invult</b>: profiel, opleiding, school, woonplaats, telefoonnummer, bedrijven, notities en je cv.</li>
            <li><b>Gmail</b> (alleen als je dat koppelt): mails van en naar de bedrijven in je lijst, en mails die je via Stagejacht verstuurt.</li>
            <li><b>Toestemming en leeftijd</b>: wanneer je akkoord gaf, of je 16 of ouder bent en, als je jonger bent, naam en e-mailadres van je ouder of verzorger.</li>
            <li><b>Betalingen</b>: die verwerkt Mollie. Wij zien alleen of een betaling gelukt is, niet je bankgegevens.</li>
            <li><b>Gebruik</b>: hoeveel AI-acties je per maand gebruikt.</li>
          </ul>
          <p>We gebruiken geen advertenties, geen tracking en geen analysediensten.</p>

          <h2>Waarvoor en op welke grondslag</h2>
          <ul>
            <li><b>De dienst leveren</b> (overzicht bijhouden, mails opstellen en versturen, reacties herkennen, vacatures zoeken, cv-advies): uitvoering van de overeenkomst met jou (AVG art. 6 lid 1 b).</li>
            <li><b>Gmail lezen en versturen</b>: jouw toestemming (art. 6 lid 1 a). Je trekt die in met Profiel → Gmail ontkoppelen.</li>
            <li><b>Abonnement en betalingen</b>: uitvoering van de overeenkomst; de administratie bewaren we omdat de wet dat verplicht (art. 6 lid 1 c).</li>
            <li><b>Beveiliging en misbruik voorkomen</b> (bijvoorbeeld limieten op het aantal mails): ons gerechtvaardigd belang (art. 6 lid 1 f).</li>
          </ul>
          <p>We verkopen je gegevens nooit en gebruiken ze niet voor advertenties.</p>

          <h2>Gmail en Google-gegevens</h2>
          <p>
            Stagejacht leest alleen mails die passen bij de bedrijven in jouw lijst, om te zien of ze hebben gereageerd. Mails worden alleen verstuurd als jij daar zelf op drukt.
            Het gebruik van informatie die Stagejacht van Google API&apos;s ontvangt, houdt zich aan de{" "}
            <a href="https://developers.google.com/terms/api-services-user-data-policy" target="_blank" rel="noopener noreferrer">Google API Services User Data Policy</a>, inclusief de eisen voor Limited Use.
            We gebruiken Gmail-gegevens niet om AI-modellen te trainen en geven ze niet door aan anderen, behalve aan de verwerkers hieronder die nodig zijn om de dienst te leveren.
          </p>

          <h2>Verwerkers en andere partijen</h2>
          <ul>
            <li><b>Hetzner Online GmbH</b> (Duitsland): de server, database en cv-bestanden, in een datacenter in de EU.</li>
            <li><b>Anthropic</b> (Verenigde Staten): de AI voor mails, reacties en cv-advies. Alleen de tekst die voor die taak nodig is gaat naar Anthropic. Anthropic gebruikt deze gegevens niet om modellen te trainen.</li>
            <li><b>Google</b> (Verenigde Staten): inloggen en, als je dat koppelt, Gmail.</li>
            <li><b>Mollie</b> (Nederland): betalingen.</li>
            <li><b>Brave Search</b>: bij het zoeken naar vacatures sturen we je opleiding en woonplaats als zoekterm mee, niet je naam of andere gegevens.</li>
            <li><b>PDOK</b> (Nederlandse overheid): plaatsnamen omzetten naar een locatie om de reisafstand te berekenen.</li>
          </ul>
          <p>
            Voor doorgifte naar de Verenigde Staten gebruiken deze partijen het EU-VS Data Privacy Framework of de standaardcontractbepalingen van de Europese Commissie.
            Lettertypes en alle andere onderdelen van de website komen van onze eigen server; je browser maakt geen verbinding met Google of andere partijen als je de site bezoekt.
          </p>

          <h2>Hoe lang we gegevens bewaren</h2>
          <ul>
            <li>Je gegevens bewaren we zolang je account bestaat.</li>
            <li>Verwijder je je account, dan wissen we je gegevens direct uit de database en verwijderen we je cv-bestand. In onze back-ups blijven ze nog maximaal {BACKUP_DAGEN} dagen staan; daarna zijn ze overal weg.</li>
            <li>Betaalgegevens en facturen bewaren we 7 jaar, omdat de belastingwet dat verplicht.</li>
          </ul>

          <h2>Jouw rechten</h2>
          <ul>
            <li><b>Inzage en overdraagbaarheid</b>: download al je gegevens zelf bij Profiel → Mijn gegevens downloaden.</li>
            <li><b>Aanpassen</b>: je profiel en bedrijven pas je zelf aan in de app.</li>
            <li><b>Verwijderen</b>: verwijder je account en alle gegevens zelf bij Profiel → Account verwijderen.</li>
            <li><b>Toestemming intrekken</b>: ontkoppel Gmail of verwijder je account.</li>
            <li><b>Bezwaar en beperking</b>: mail ons; we reageren binnen een maand.</li>
          </ul>
          <p>Ben je het niet eens met hoe we met je gegevens omgaan, dan kun je een klacht indienen bij de <a href="https://autoriteitpersoonsgegevens.nl" target="_blank" rel="noopener noreferrer">Autoriteit Persoonsgegevens</a>.</p>

          <h2>Jonger dan 16?</h2>
          <p>
            Dan mag je Stagejacht alleen gebruiken met toestemming van je ouder of verzorger. Na het inloggen vragen we je leeftijd; ben je jonger dan 16, dan vult je ouder of verzorger
            zijn of haar naam en e-mailadres in en geeft toestemming. Ouders en verzorgers kunnen ons altijd mailen om de gegevens van hun kind in te zien of te laten verwijderen.
          </p>

          <h2>Cookies</h2>
          <p>We gebruiken alleen cookies die nodig zijn om in te loggen. Zie de <Link href="/cookies">cookieverklaring</Link>.</p>

          <h2>Beveiliging</h2>
          <p>
            Iedere gebruiker ziet alleen zijn eigen gegevens. De toegang tot Gmail wordt versleuteld opgeslagen. Alle verbindingen gaan via HTTPS. Alleen de beheerder van
            Stagejacht heeft toegang tot de server, en kijkt alleen in gegevens als dat nodig is om een probleem op te lossen of als jij daarom vraagt.
          </p>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
