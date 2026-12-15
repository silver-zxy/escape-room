import { parseFormula, splitPrenex, variablenFehler, prenexEquivalent, ParseError } from '../lib/logic.js';

// Aufgabe: ∀x (P(x, a) → ∀z ∃y ((Q(x, y, z) ∧ R(z, b)) ∨ ¬∃x S(x, y)))
const KONSTANTEN = ['a', 'b'];
const loesung = (formel) => splitPrenex(parseFormula(formel));

const PRAENEX = [loesung('∀x∀z∃y∀w (¬P(x,a) ∨ (Q(x,y,z) ∧ R(z,b)) ∨ ¬S(w,y))')];
const SKOLEM = [
  loesung('∀x∀z∀w (¬P(x,a) ∨ (Q(x,f(x,z),z) ∧ R(z,b)) ∨ ¬S(w,f(x,z)))'),
  loesung('∀x∀z∀w (¬P(x,a) ∨ (Q(x,f(z,x),z) ∧ R(z,b)) ∨ ¬S(w,f(z,x)))'),
];

function pruefe(eingabe, loesungen, { skolem = false } = {}) {
  let form;
  try {
    form = splitPrenex(parseFormula(eingabe));
  } catch (err) {
    if (err instanceof ParseError) return { valid: false, message: err.message };
    throw err;
  }

  if (!form) return { valid: false, message: 'Alle Quantoren müssen ganz vorne stehen und für die ganze Formel gelten.' };
  const fehler = variablenFehler(form);
  if (fehler) return { valid: false, message: fehler };
  if (skolem && form.praefix.some(({ q }) => q === 'exists')) {
    return { valid: false, message: 'In der Skolemnormalform darf kein ∃ mehr vorkommen.' };
  }
  return loesungen.some((l) => prenexEquivalent(form, l, KONSTANTEN))
    ? { valid: true, message: 'Die Formel ist richtig!' }
    : { valid: false, message: 'Die Formel ist nicht richtig. Versuche es nochmal.' };
}

/**
 * Prüft die bereinigte Pränexnormalform.
 * @param {string} eingabe
 * @returns {{valid: boolean, message: string}}
 */
export const pruefePraenex = (eingabe) => pruefe(eingabe, PRAENEX);

/**
 * Prüft die Skolemnormalform. Der Name der Skolemfunktion ist frei.
 * @param {string} eingabe
 * @returns {{valid: boolean, message: string}}
 */
export const pruefeSkolem = (eingabe) => pruefe(eingabe, SKOLEM, { skolem: true });
