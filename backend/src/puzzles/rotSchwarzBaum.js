const ANZAHL_SLOTS = 31;
const START_ZAHLEN = [67, 48, 80, 25, 59, 44, 34];
export const RBT_STAGES = [72, 36, 14];

/** @typedef {{belegt: boolean, wert: number, istRot: boolean}} Knoten */

const links = (i) => 2 * i + 1;
const rechts = (i) => 2 * i + 2;
const eltern = (i) => Math.floor((i - 1) / 2);

/**
 * Prüft nur den Aufbau der Daten, nicht die Baumregeln.
 * @param {unknown} knoten
 * @returns {boolean}
 */
export function istBaum(knoten) {
  return Array.isArray(knoten) && knoten.length === ANZAHL_SLOTS && knoten.every((k) =>
    typeof k?.belegt === 'boolean' && typeof k.istRot === 'boolean' && Number.isInteger(k.wert));
}

function hatErwarteteZahlen(knoten, stageIndex) {
  const erwartet = [...START_ZAHLEN, ...RBT_STAGES.slice(0, stageIndex + 1)];
  const vorhanden = knoten.filter((k) => k.belegt).map((k) => k.wert);
  return vorhanden.length === erwartet.length && erwartet.every((wert) => vorhanden.includes(wert));
}

function istSuchbaum(knoten, i = 0, min = -Infinity, max = Infinity) {
  if (!knoten[i]?.belegt) return true;
  const { wert } = knoten[i];
  return wert > min && wert < max
    && istSuchbaum(knoten, links(i), min, wert)
    && istSuchbaum(knoten, rechts(i), wert, max);
}

/** Liefert -1, wenn die Pfade unterschiedlich viele schwarze Knoten haben. */
function schwarzhoehe(knoten, i = 0) {
  if (!knoten[i]?.belegt) return 1;
  const l = schwarzhoehe(knoten, links(i));
  const r = schwarzhoehe(knoten, rechts(i));
  if (l === -1 || l !== r) return -1;
  return l + (knoten[i].istRot ? 0 : 1);
}

/**
 * Prüft den Baum nach dem Einfügen der Zahl einer Stage.
 * @param {Knoten[]} knoten - Baum als Array, Kinder von i liegen bei 2i+1 und 2i+2
 * @param {number} stageIndex - Index in RBT_STAGES
 * @returns {{valid: boolean, finished: boolean, message: string}}
 */
export function pruefeRotSchwarzBaum(knoten, stageIndex) {
  const falsch = (message) => ({ valid: false, finished: false, message });
  const belegt = (i) => knoten[i].belegt;

  if (!knoten.some((k) => k.belegt && k.wert === RBT_STAGES[stageIndex])) {
    return falsch('Du musst zuerst die aktuelle Zahl einsetzen!');
  }
  if (!hatErwarteteZahlen(knoten, stageIndex)) return falsch('Im Baum stehen nicht die vorgegebenen Zahlen!');
  if (!belegt(0)) return falsch('Die Wurzel fehlt!');
  if (knoten[0].istRot) return falsch('Die Wurzel muss schwarz sein!');
  if (knoten.some((k, i) => i > 0 && k.belegt && !belegt(eltern(i)))) {
    return falsch('Mindestens ein Knoten hängt nicht am Baum!');
  }
  if (!istSuchbaum(knoten)) return falsch('Die Zahlen sind nicht richtig angeordnet!');
  if (knoten.some((k, i) => i > 0 && k.belegt && k.istRot && knoten[eltern(i)].istRot)) {
    return falsch('Ein roter Knoten hat ein rotes Kind!');
  }
  if (schwarzhoehe(knoten) === -1) return falsch('Die schwarze Höhe stimmt nicht!');

  const finished = stageIndex === RBT_STAGES.length - 1;
  return {
    valid: true,
    finished,
    message: finished ? 'Rot-Schwarz-Baum gelöst!' : 'Richtig! Weiter mit der nächsten Zahl.',
  };
}
