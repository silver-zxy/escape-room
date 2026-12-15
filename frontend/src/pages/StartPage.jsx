import { Link } from 'react-router';
import { useSpiel } from '../SpielContext.jsx';

/** Startseite mit Story, Spielregeln und Einstieg. */
export function StartPage() {
  const { spielstand } = useSpiel();

  return (
    <>
      <title>Informatik-Escape-Room</title>
      <section className="schild">
        <svg viewBox="0 0 120 140" aria-hidden="true">
          <path className="schild-rahmen" d="M14 134V8h92v126" />
          <path className="schild-tuer" d="M26 134V20h68v114z" />
          <circle cx="83" cy="80" r="5" />
        </svg>
        <div>
          <h1>Die Tür ist zu.</h1>
          <p>
            Du bist in der letzten Vorlesung eingeschlafen, und der Hausmeister hat abgeschlossen. Das Türschloss
            stammt von der Fachschaft: Es geht nur auf, wenn jemand die sechs Aufgaben im Raum löst.
          </p>
          <div className="knopfreihe">
            {spielstand ? (
              <Link className="knopf" to="/raum">Zurück in den Raum</Link>
            ) : (
              <>
                <Link className="knopf" to="/register">Konto anlegen und starten</Link>
                <Link className="knopf zweit" to="/login">Anmelden</Link>
              </>
            )}
          </div>
        </div>
      </section>

      <section className="blatt">
        <h2>Spielregeln</h2>
        <ul>
          <li>Im Raum liegen sechs Rätsel. Die Prädikatenlogik öffnet sich erst nach der Aussagenlogik, die Unifizierung erst nach der Prädikatenlogik. Sonst ist die Reihenfolge frei.</li>
          <li>Du kannst jede Antwort beliebig oft prüfen lassen. Gelöste Teile bleiben gespeichert.</li>
          <li>Die Uhr startet mit der Registrierung und stoppt beim letzten gelösten Rätsel. Danach kannst du deine Zeit in die <Link to="/highscore">Bestenliste</Link> eintragen.</li>
          <li>Kommst du nicht weiter, helfen die <Link to="/hinweise">Vorlesungsnotizen</Link>.</li>
        </ul>
      </section>
    </>
  );
}
