import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { Meldung } from '../components/Meldung.jsx';
import { useSpiel } from '../SpielContext.jsx';

/** Registrierungsformular. Ein neues Konto startet sofort das Spiel. */
export function RegisterPage() {
  const { registrieren } = useSpiel();
  const navigate = useNavigate();
  const [meldung, setMeldung] = useState(null);
  const [sendet, setSendet] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    const daten = Object.fromEntries(new FormData(e.target));
    setSendet(true);
    try {
      await registrieren({ ...daten, semester: Number(daten.semester) });
      navigate('/raum');
    } catch (err) {
      setMeldung({ text: err.message, ok: false });
      setSendet(false);
    }
  }

  return (
    <section className="blatt schmal">
      <title>Registrieren – Informatik-Escape-Room</title>
      <h1>Konto anlegen</h1>
      <form className="formular" onSubmit={handleSubmit}>
        <label htmlFor="username">Benutzername</label>
        <input id="username" name="username" required pattern="[A-Za-z0-9_]{3,20}" autoComplete="username" aria-describedby="username-hilfe" />
        <small id="username-hilfe">3–20 Zeichen: Buchstaben, Ziffern und _. Steht in der Bestenliste.</small>

        <label htmlFor="email">E-Mail</label>
        <input id="email" name="email" type="email" required autoComplete="email" />

        <label htmlFor="password">Passwort</label>
        <input id="password" name="password" type="password" required minLength={8} maxLength={72} autoComplete="new-password" aria-describedby="password-hilfe" />
        <small id="password-hilfe">Mindestens 8 Zeichen.</small>

        <label htmlFor="semester">Semester</label>
        <input id="semester" name="semester" type="number" required min={1} max={20} />

        <label htmlFor="schwierigkeitsgrad">Schwierigkeitsgrad</label>
        <select id="schwierigkeitsgrad" name="schwierigkeitsgrad" defaultValue="mittel" aria-describedby="schwierigkeitsgrad-hilfe">
          <option value="leicht">Leicht</option>
          <option value="mittel">Mittel</option>
          <option value="schwer">Schwer</option>
        </select>
        <small id="schwierigkeitsgrad-hilfe">
          Leicht zeigt den Lernzettel direkt am Rätsel. Mittel sagt dir, was an einer Antwort falsch ist. Schwer sagt nur, dass sie falsch ist.
        </small>

        <button type="submit" className="primaer" disabled={sendet}>Konto anlegen und starten</button>
      </form>
      <Meldung meldung={meldung} />
      <p>Schon registriert? <Link to="/login">Anmelden</Link></p>
    </section>
  );
}
