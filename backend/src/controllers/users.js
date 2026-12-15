import bcrypt from 'bcryptjs';
import { users } from '../db/index.js';
import { HttpError } from '../middleware/errors.js';
import { spielstandVon } from '../puzzles/spielstand.js';

const SCHWIERIGKEITSGRADE = ['leicht', 'mittel', 'schwer'];

function pruefeRegistrierung({ username, email, password, semester, schwierigkeitsgrad } = {}) {
  if (typeof username !== 'string' || !/^[A-Za-z0-9_]{3,20}$/.test(username)) {
    throw new HttpError(400, 'Benutzername: 3–20 Zeichen, nur Buchstaben, Ziffern und _');
  }
  if (typeof email !== 'string' || email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new HttpError(400, 'Die E-Mail-Adresse ist ungültig');
  }
  // bcrypt wertet nur die ersten 72 Byte aus
  if (typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password) > 72) {
    throw new HttpError(400, 'Passwort: 8 bis 72 Zeichen');
  }
  if (!Number.isInteger(semester) || semester < 1 || semester > 20) {
    throw new HttpError(400, 'Semester: Zahl von 1 bis 20');
  }
  if (!SCHWIERIGKEITSGRADE.includes(schwierigkeitsgrad)) {
    throw new HttpError(400, `Schwierigkeitsgrad: ${SCHWIERIGKEITSGRADE.join(', ')}`);
  }
  return { username, email, password, semester, difficulty: schwierigkeitsgrad };
}

/**
 * POST /api/users – legt ein Konto an und startet damit die Spielzeit.
 * Body: { username, email, password, semester, schwierigkeitsgrad }
 * Antwort: 201 mit Spielstand, 400 bei ungültigen Feldern, 409 wenn Name oder E-Mail vergeben ist.
 */
export async function registrieren(req, res) {
  const { password, ...daten } = pruefeRegistrierung(req.body);
  const passwordHash = await bcrypt.hash(password, 10);
  let user;
  try {
    user = users.create({ ...daten, passwordHash });
  } catch (err) {
    if (err.code !== 'SQLITE_CONSTRAINT_UNIQUE') throw err;
    const feld = err.message.includes('email') ? 'Diese E-Mail-Adresse' : 'Dieser Benutzername';
    throw new HttpError(409, `${feld} ist schon vergeben`);
  }
  res.status(201).location('/api/users/me').json({ spielstand: spielstandVon(user) });
}

/**
 * GET /api/users/me – prüft die Anmeldung und liefert den Spielstand.
 * Antwort: 200, oder 401 ohne gültige Zugangsdaten.
 */
export function ich(req, res) {
  res.json({ spielstand: spielstandVon(req.user) });
}
