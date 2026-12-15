import { Navigate, Outlet, useLocation } from 'react-router';
import { useSpiel } from '../SpielContext.jsx';

/** Leitet ohne Anmeldung zu /login und merkt sich das Ziel. */
export function NurAngemeldet() {
  const { spielstand, laedt } = useSpiel();
  const { pathname } = useLocation();

  if (laedt) return <p>Spielstand wird geladen …</p>;
  if (!spielstand) return <Navigate to="/login" replace state={{ ziel: pathname }} />;
  return <Outlet />;
}
