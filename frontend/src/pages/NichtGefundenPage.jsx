import { Link } from 'react-router';

/** Anzeige für unbekannte Adressen. */
export function NichtGefundenPage() {
  return (
    <section className="blatt schmal">
      <title>Nicht gefunden – Informatik-Escape-Room</title>
      <h1>Hier ist nur Wand</h1>
      <p>Diese Seite gibt es nicht. <Link to="/">Zur Startseite</Link></p>
    </section>
  );
}
