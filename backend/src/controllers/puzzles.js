import { progress } from '../db/index.js';
import { HttpError } from '../middleware/errors.js';
import { spielstandVon } from '../puzzles/spielstand.js';
import { pruefeKNF, pruefeDNF, pruefeTautologie } from '../puzzles/aussagenlogik.js';
import { pruefePraenex, pruefeSkolem } from '../puzzles/praedikatenlogik.js';
import { pruefeUnifizierung } from '../puzzles/unifizierung.js';
import { pruefeMasterTheorem, ANZAHL_FORMELN } from '../puzzles/masterTheorem.js';
import { pruefeRotSchwarzBaum, istBaum, RBT_STAGES } from '../puzzles/rotSchwarzBaum.js';
import { pruefeHeapSort } from '../puzzles/heapsort.js';

const MAX_LAENGE = 500;

function text(wert, feld) {
  if (typeof wert !== 'string') throw new HttpError(400, `${feld} muss ein Text sein`);
  if (wert.length > MAX_LAENGE) throw new HttpError(400, `${feld} ist länger als ${MAX_LAENGE} Zeichen`);
  return wert;
}

function pruefeSperre(user, raetsel) {
  const { gesperrt, braucht } = spielstandVon(user).fortschritt[raetsel];
  if (gesperrt) throw new HttpError(403, `Gesperrt: Löse zuerst das Rätsel ${braucht}`);
}

function antworten(req, res, raetsel, teil, ergebnis) {
  if (ergebnis.valid && ergebnis.finished !== false) progress.add(req.user.id, raetsel, teil);
  if (!ergebnis.valid && req.user.difficulty === 'schwer') ergebnis.message = 'Das ist nicht richtig.';
  res.json({ ...ergebnis, spielstand: spielstandVon(req.user) });
}

/**
 * POST /api/puzzles/aussagenlogik – prüft KNF, DNF oder die Tautologie-Frage.
 * Body: { part: 'knf' | 'dnf' | 'tautologie', value }
 * Antwort: 200 mit { valid, message, spielstand }, 400 bei unbekanntem Teil.
 */
export function aussagenlogik(req, res) {
  const { part, value } = req.body ?? {};
  const pruefer = { knf: pruefeKNF, dnf: pruefeDNF, tautologie: pruefeTautologie };
  if (!Object.hasOwn(pruefer, part)) throw new HttpError(400, 'part muss knf, dnf oder tautologie sein');
  antworten(req, res, 'aussagenlogik', part, pruefer[part](text(value, 'value')));
}

/**
 * POST /api/puzzles/praedikatenlogik – prüft Pränex- oder Skolemnormalform.
 * Body: { part: 'praenex' | 'skolem', value }
 * Antwort: 200, 400 bei unbekanntem Teil, 403 solange die Aussagenlogik nicht gelöst ist.
 */
export function praedikatenlogik(req, res) {
  pruefeSperre(req.user, 'praedikatenlogik');
  const { part, value } = req.body ?? {};
  const pruefer = { praenex: pruefePraenex, skolem: pruefeSkolem };
  if (!Object.hasOwn(pruefer, part)) throw new HttpError(400, 'part muss praenex oder skolem sein');
  antworten(req, res, 'praedikatenlogik', part, pruefer[part](text(value, 'value')));
}

/**
 * POST /api/puzzles/unifizierung – prüft den allgemeinsten Unifikator.
 * Body: { input: '{x/…, t/…}' }
 * Antwort: 200, 400 ohne Text, 403 solange die Prädikatenlogik nicht gelöst ist.
 */
export function unifizierung(req, res) {
  pruefeSperre(req.user, 'unifizierung');
  antworten(req, res, 'unifizierung', 'mgu', pruefeUnifizierung(text(req.body?.input, 'input')));
}

/**
 * POST /api/puzzles/master-theorem – prüft die Auswahl zu einer der drei Rekursionsgleichungen.
 * Body: { formelIndex: 1 | 2 | 3, answer }
 */
export function masterTheorem(req, res) {
  const { formelIndex, answer } = req.body ?? {};
  if (!Number.isInteger(formelIndex) || formelIndex < 1 || formelIndex > ANZAHL_FORMELN) {
    throw new HttpError(400, `formelIndex muss zwischen 1 und ${ANZAHL_FORMELN} liegen`);
  }
  const ergebnis = pruefeMasterTheorem(formelIndex, text(answer, 'answer'));
  antworten(req, res, 'master-theorem', String(formelIndex), ergebnis);
}

/**
 * POST /api/puzzles/trees – prüft Rot-Schwarz-Baum oder Heapsort.
 * Body: { puzzle: 'rbt', knoten, stageIndex } oder { puzzle: 'heapsort', tree, sortedList }
 * Der Rot-Schwarz-Baum gilt erst nach der letzten Stage als gelöst (finished: true).
 */
export function trees(req, res) {
  const { puzzle, knoten, stageIndex, tree, sortedList } = req.body ?? {};
  if (puzzle === 'rbt') {
    if (!istBaum(knoten)) throw new HttpError(400, 'knoten muss 31 Einträge { belegt, wert, istRot } enthalten');
    if (![...RBT_STAGES.keys()].includes(stageIndex)) throw new HttpError(400, 'Unbekannte Stage');
    antworten(req, res, 'rot-schwarz-baum', 'baum', pruefeRotSchwarzBaum(knoten, stageIndex));
  } else if (puzzle === 'heapsort') {
    if (!Array.isArray(tree) || !Array.isArray(sortedList)) throw new HttpError(400, 'tree und sortedList müssen Listen sein');
    antworten(req, res, 'heapsort', 'liste', pruefeHeapSort(tree, sortedList));
  } else {
    throw new HttpError(400, 'puzzle muss rbt oder heapsort sein');
  }
}
