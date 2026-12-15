import { progress, scores } from '../db/index.js';

const RAETSEL = {
  aussagenlogik: { teile: ['knf', 'dnf', 'tautologie'] },
  praedikatenlogik: { teile: ['praenex', 'skolem'], braucht: 'aussagenlogik' },
  unifizierung: { teile: ['mgu'], braucht: 'praedikatenlogik' },
  'master-theorem': { teile: ['1', '2', '3'] },
  'rot-schwarz-baum': { teile: ['baum'] },
  heapsort: { teile: ['liste'] },
};

/**
 * Fasst zusammen, was das Frontend über einen Spieler wissen muss.
 * Die Uhr läuft ab der Registrierung bis zum letzten gelösten Teil.
 * @param {object} user - Zeile aus der Tabelle users
 * @returns {{user: object, startedAt: string, finishedAt: string|null, eingetragen: boolean,
 *   fortschritt: Object<string, {teile: string[], geloest: boolean, braucht: string|null, gesperrt: boolean}>}}
 */
export function spielstandVon(user) {
  const zeilen = progress.all(user.id);
  const teileVon = (id) => zeilen.filter((z) => z.puzzle === id).map((z) => z.part);
  const istGeloest = (id) => teileVon(id).length === RAETSEL[id].teile.length;

  const fortschritt = {};
  for (const [id, { braucht }] of Object.entries(RAETSEL)) {
    fortschritt[id] = {
      teile: teileVon(id),
      geloest: istGeloest(id),
      braucht: braucht ?? null,
      gesperrt: braucht ? !istGeloest(braucht) : false,
    };
  }

  const fertig = Object.keys(RAETSEL).every(istGeloest);
  return {
    user: {
      username: user.username,
      email: user.email,
      semester: user.semester,
      schwierigkeitsgrad: user.difficulty,
    },
    startedAt: user.started_at,
    finishedAt: fertig ? zeilen.map((z) => z.solved_at).sort().at(-1) : null,
    eingetragen: Boolean(scores.find(user.id)),
    fortschritt,
  };
}
