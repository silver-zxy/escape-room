import { scores } from '../db/index.js';
import { HttpError } from '../middleware/errors.js';
import { spielstandVon } from '../puzzles/spielstand.js';

/** GET /api/scores – die 50 schnellsten Spieler, ohne Anmeldung abrufbar. */
export function bestenliste(_req, res) {
  res.json({ scores: scores.top(50) });
}

/**
 * POST /api/scores – trägt die eigene Zeit ein. Der Server berechnet sie selbst, ein Body ist nicht nötig.
 * Antwort: 201, 403 solange Rätsel offen sind, 409 wenn die Zeit schon eingetragen ist.
 */
export function zeitEintragen(req, res) {
  const { startedAt, finishedAt, eingetragen } = spielstandVon(req.user);
  if (!finishedAt) throw new HttpError(403, 'Löse zuerst alle sechs Rätsel');
  if (eingetragen) throw new HttpError(409, 'Deine Zeit ist schon eingetragen');

  const seconds = Math.round((Date.parse(finishedAt) - Date.parse(startedAt)) / 1000);
  scores.create(req.user.id, seconds);
  res.status(201).json({ seconds, spielstand: spielstandVon(req.user) });
}
