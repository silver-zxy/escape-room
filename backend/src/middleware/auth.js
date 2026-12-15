import bcrypt from 'bcryptjs';
import { users } from '../db/index.js';
import { HttpError } from './errors.js';

/**
 * Prüft den Header "Authorization: Basic base64(name:passwort)" und setzt req.user.
 * @throws {HttpError} 401 bei fehlenden oder falschen Zugangsdaten
 */
export async function requireAuth(req, _res, next) {
  const [, base64] = /^Basic\s+(\S+)$/i.exec(req.get('Authorization') ?? '') ?? [];
  if (!base64) throw new HttpError(401, 'Nicht angemeldet');

  const klartext = Buffer.from(base64, 'base64').toString('utf8');
  const trenner = klartext.indexOf(':');
  const user = trenner > 0 ? users.findByName(klartext.slice(0, trenner)) : undefined;
  const passwort = klartext.slice(trenner + 1);

  if (!user || !(await bcrypt.compare(passwort, user.password_hash))) {
    throw new HttpError(401, 'Benutzername oder Passwort falsch');
  }
  req.user = user;
  next();
}
