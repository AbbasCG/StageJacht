import Link from "next/link";
import SiteFooter from "@/components/SiteFooter";
import { BIJGEWERKT } from "@/lib/juridisch";

export const metadata = { title: "Cookieverklaring" };

// Houd deze lijst gelijk met de code: lib/session.js (sj_session) en app/auth/google/route.js (sj_oauth).
// Komen er ooit analytische of andere niet-noodzakelijke cookies bij, dan is vooraf toestemming (een cookiemelding) verplicht.
const COOKIES = [
  { naam: "sj_session", doel: "Houdt je ingelogd. Bevat alleen een willekeurige code, geen persoonsgegevens.", duur: "30 dagen of tot je uitlogt" },
  { naam: "sj_oauth", doel: "Beveiligt het inloggen met Google (controle dat het verzoek echt van jou komt).", duur: "10 minuten" },
];

export default function Cookies() {
  return (
    <>
      <header className="site-head"><div className="in"><Link href="/" className="logo">Stagejacht</Link></div></header>
      <main className="page">
        <article className="legal">
          <h1>Cookieverklaring</h1>
          <p>Laatst bijgewerkt: {BIJGEWERKT}</p>

          <h2>Alleen noodzakelijke cookies</h2>
          <p>
            Stagejacht gebruikt alleen cookies die nodig zijn om de website te laten werken. We gebruiken geen analytische cookies, geen tracking
            en geen advertentiecookies, en we laden niets van andere partijen. Daarom vragen we je niet om toestemming voor cookies: voor noodzakelijke cookies
            is dat volgens de Telecommunicatiewet niet nodig.
          </p>

          <h2>Welke cookies</h2>
          <ul>
            {COOKIES.map((c) => (
              <li key={c.naam}><b>{c.naam}</b>: {c.doel} Bewaard: {c.duur}.</li>
            ))}
          </ul>

          <h2>Opslag in je browser</h2>
          <p>
            Als je Stagejacht als app installeert, bewaart je browser een paar bestanden van de website (zoals het logo en een offline-pagina), zodat de app snel opent.
            Daar staan geen persoonsgegevens in.
          </p>

          <h2>Cookies verwijderen</h2>
          <p>Je kunt cookies altijd verwijderen in de instellingen van je browser. Je wordt dan uitgelogd. Meer over hoe we met gegevens omgaan lees je in de <Link href="/privacy">privacyverklaring</Link>.</p>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
