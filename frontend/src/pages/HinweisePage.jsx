import { HINWEISE } from '../data/hinweise.jsx';

/** Vorlesungsnotizen zu allen sechs Rätseln. */
export function HinweisePage() {
  return (
    <article className="blatt">
      <title>Hinweise – Informatik-Escape-Room</title>
      <h1>Vorlesungsnotizen</h1>
      {HINWEISE.map(({ id, titel, inhalt }) => (
        <details key={id}>
          <summary>{titel}</summary>
          {inhalt}
        </details>
      ))}
    </article>
  );
}
