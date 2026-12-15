import { permutationen } from '../lib/logic.js';

const MGU = ['x/g(h(u))', 't/a', 'z/k(c,u)', 'v/h(u)', 'w/m(u,a)', 'y/f(g(h(u)),k(c,u))'];
const LOESUNGEN = new Set([...permutationen(MGU)].map((teile) => teile.join(',')));

/**
 * Vergleicht die Eingabe mit allen 720 Reihenfolgen des allgemeinsten Unifikators.
 * Statt x/t gehen auch x↦t, x->t, x=>t, x:=t und x=t.
 * @param {string} eingabe
 * @returns {{valid: boolean, message: string}}
 */
export function pruefeUnifizierung(eingabe) {
  const bereinigt = eingabe.replace(/[\s\u200B{}]/g, '').replace(/↦|->|=>|:=|=/g, '/');
  if (!bereinigt) return { valid: false, message: 'Bitte gib eine Antwort ein.' };
  return LOESUNGEN.has(bereinigt)
    ? { valid: true, message: 'Diese Lösung ist richtig!' }
    : { valid: false, message: 'Diese Lösung ist falsch. Versuche es nochmal.' };
}
