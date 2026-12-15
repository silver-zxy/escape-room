import { Link } from 'react-router';
import { HINWEISE } from '../data/hinweise.jsx';
import { RAETSEL } from '../data/raetsel.js';
import { useSpiel } from '../SpielContext.jsx';

/**
 * Rahmen einer Rätselseite mit Überschrift, Aufgabentext und Abschlusshinweis.
 * Im Schwierigkeitsgrad „leicht“ steht der passende Lernzettel direkt dabei.
 * @param {{id: string, aufgabe: string, children: React.ReactNode}} props
 */
export function RaetselSeite({ id, aufgabe, children }) {
  const { spielstand } = useSpiel();
  const { nr, titel } = RAETSEL.find((r) => r.id === id);
  const { geloest, gesperrt, braucht } = spielstand.fortschritt[id];
  const vorgaenger = RAETSEL.find((r) => r.id === braucht);
  const hinweis = HINWEISE.find((h) => h.id === id);

  return (
    <article className="blatt">
      <title>{`${titel} – Informatik-Escape-Room`}</title>
      <h1>Rätsel {nr}: {titel}</h1>
      {gesperrt ? (
        <p>
          Dieses Rätsel ist noch gesperrt. Löse zuerst{' '}
          <Link to={`/raetsel/${braucht}`}>Rätsel {vorgaenger.nr}: {vorgaenger.titel}</Link>.
        </p>
      ) : (
        <>
          <p>{aufgabe}</p>
          {spielstand.user.schwierigkeitsgrad === 'leicht' && (
            <details className="lernzettel">
              <summary>Lernzettel: {hinweis.titel}</summary>
              {hinweis.inhalt}
            </details>
          )}
          {children}
          {geloest && (
            <p className="geloest">
              {spielstand.finishedAt ? 'Alle sechs Rätsel sind gelöst, die Tür ist offen. ' : 'Dieses Rätsel ist gelöst. '}
              <Link to="/raum">Zurück in den Raum</Link>
            </p>
          )}
        </>
      )}
    </article>
  );
}
