import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router';
import { Meldung } from '../components/Meldung.jsx';
import { useSpiel } from '../SpielContext.jsx';

/** Anmeldung. Führt danach zur ursprünglich aufgerufenen Seite, sonst in den Raum. */
export function LoginPage() {
  const { spielstand, anmelden } = useSpiel();
  const { state } = useLocation();
  const [meldung, setMeldung] = useState(null);

  if (spielstand) return <Navigate to={state?.ziel ?? '/raum'} replace />;

  async function handleSubmit(e) {
    e.preventDefault();
    const { username, password } = Object.fromEntries(new FormData(e.target));
    try {
      await anmelden(username, password);
    } catch (err) {
      setMeldung({ text: err.message, ok: false });
    }
  }

  return (
    <section className="blatt schmal">
      <title>Anmelden – Informatik-Escape-Room</title>
      <h1>Anmelden</h1>
      <form className="formular" onSubmit={handleSubmit}>
        <label htmlFor="username">Benutzername</label>
        <input id="username" name="username" required autoComplete="username" />
        <label htmlFor="password">Passwort</label>
        <input id="password" name="password" type="password" required autoComplete="current-password" />
        <button type="submit" className="primaer">Anmelden</button>
      </form>
      <Meldung meldung={meldung} />
      <p>Noch kein Konto? <Link to="/register">Registrieren</Link></p>
    </section>
  );
}
