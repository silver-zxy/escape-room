import { parseFormula, klauseln, istKanonisch, equivalent, ParseError } from '../lib/logic.js';

const VARIABLEN = ['A', 'B', 'C'];
const AUFGABE = parseFormula('((A → B) ∧ (B → C)) ↔ (A → C)', { praedikate: false });

function pruefeNormalform(eingabe, art) {
  const name = art.toUpperCase();
  let formel;
  try {
    formel = parseFormula(eingabe, { praedikate: false });
  } catch (err) {
    if (err instanceof ParseError) return { valid: false, message: err.message };
    throw err;
  }

  const liste = klauseln(formel, art);
  if (!liste) return { valid: false, message: `Das ist keine ${name}.` };
  if (!istKanonisch(liste, VARIABLEN)) {
    return { valid: false, message: `In jeder Klammer der ${name} müssen A, B und C genau einmal vorkommen.` };
  }
  if (!equivalent(formel, AUFGABE)) {
    return { valid: false, message: `Die ${name} passt nicht zur Formel. Vergleiche sie mit der Wahrheitstabelle.` };
  }
  return { valid: true, message: `Die ${name} ist richtig!` };
}

/**
 * Prüft die kanonische KNF. Die Reihenfolge der Klauseln und Literale ist egal.
 * @param {string} eingabe
 * @returns {{valid: boolean, message: string}}
 */
export const pruefeKNF = (eingabe) => pruefeNormalform(eingabe, 'knf');

/**
 * Prüft die kanonische DNF. Die Reihenfolge der Klauseln und Literale ist egal.
 * @param {string} eingabe
 * @returns {{valid: boolean, message: string}}
 */
export const pruefeDNF = (eingabe) => pruefeNormalform(eingabe, 'dnf');

/**
 * Die Formel ist keine Tautologie.
 * @param {string} auswahl - 'Ja' oder 'Nein'
 * @returns {{valid: boolean, message: string}}
 */
export function pruefeTautologie(auswahl) {
  if (!auswahl) return { valid: false, message: 'Bitte wähle eine Antwort aus.' };
  return auswahl.toLowerCase() === 'nein'
    ? { valid: true, message: 'Die Antwort ist richtig!' }
    : { valid: false, message: 'Diese Antwort ist falsch. Versuche es nochmal.' };
}
