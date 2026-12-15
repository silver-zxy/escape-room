import { Link, NavLink, Outlet } from 'react-router';
import { useSpiel } from '../SpielContext.jsx';

/** Kopfzeile mit Navigation, darunter die aktuelle Unterseite. */
export function Layout() {
  const { spielstand, abmelden } = useSpiel();

  return (
    <>
      <header className="kopf">
        <Link to="/" className="kopf-titel">Informatik-Escape-Room</Link>
        <nav aria-label="Hauptnavigation">
          {spielstand && <NavLink to="/raum">Raum</NavLink>}
          <NavLink to="/hinweise">Hinweise</NavLink>
          <NavLink to="/highscore">Bestenliste</NavLink>
          {spielstand ? (
            <button type="button" onClick={abmelden}>{spielstand.user.username} abmelden</button>
          ) : (
            <>
              <NavLink to="/login">Anmelden</NavLink>
              <NavLink to="/register">Registrieren</NavLink>
            </>
          )}
        </nav>
      </header>
      <main>
        <Outlet />
      </main>
    </>
  );
}
