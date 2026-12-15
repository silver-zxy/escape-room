import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pruefeKNF, pruefeDNF, pruefeTautologie } from '../src/puzzles/aussagenlogik.js';
import { pruefePraenex, pruefeSkolem } from '../src/puzzles/praedikatenlogik.js';
import { pruefeUnifizierung } from '../src/puzzles/unifizierung.js';
import { pruefeMasterTheorem } from '../src/puzzles/masterTheorem.js';
import { pruefeRotSchwarzBaum } from '../src/puzzles/rotSchwarzBaum.js';
import { pruefeHeapSort } from '../src/puzzles/heapsort.js';
import { KNF, DNF, PRAENEX, SKOLEM, MGU, baum, STAGE_3 } from './loesungen.js';

const richtig = (ergebnis) => assert.equal(ergebnis.valid, true, ergebnis.message);
const falsch = (ergebnis, meldung) => {
  assert.equal(ergebnis.valid, false);
  if (meldung) assert.match(ergebnis.message, meldung);
};

test('KNF', () => {
  richtig(pruefeKNF(KNF));
  richtig(pruefeKNF('(C | A | ~B) & (-A | B | -C)'));
  falsch(pruefeKNF(DNF), /keine KNF/);
  falsch(pruefeKNF('(A∨B)'), /genau einmal/);
  falsch(pruefeKNF('(A∨B∨C)'), /passt nicht/);
  falsch(pruefeKNF('(A∨B'), /unvollständig/);
  falsch(pruefeKNF('  '), /gib eine Formel ein/);
});

test('DNF', () => {
  richtig(pruefeDNF(DNF));
  richtig(pruefeDNF(DNF.split('∨').reverse().join(' ∨ ')));
  falsch(pruefeDNF(DNF.split('∨').slice(1).join('∨')), /passt nicht/);
});

test('Tautologie', () => {
  richtig(pruefeTautologie('Nein'));
  falsch(pruefeTautologie('Ja'));
  falsch(pruefeTautologie(''));
});

test('Pränexnormalform', () => {
  richtig(pruefePraenex(PRAENEX));
  richtig(pruefePraenex('∀z∀x∃u∀y(¬S(y,u)∨¬P(x,a)∨(R(z,b)∧Q(x,u,z)))'));
  falsch(pruefePraenex('∀x∃y∀z∀w(¬P(x,a)∨((Q(x,y,z)∧R(z,b))∨¬S(w,y)))'));
  falsch(pruefePraenex('∀x∀z∃y(¬P(x,a)∨((Q(x,y,z)∧R(z,b))∨¬S(w,y)))'), /w ist nicht gebunden/);
  falsch(pruefePraenex('∀x∀z∃y∀x(¬P(x,a)∨((Q(x,y,z)∧R(z,b))∨¬S(x,y)))'), /mehrfach/);
  falsch(pruefePraenex('∀x (P(x,a) → ∀z R(z,b))'), /ganz vorne/);
});

test('Skolemnormalform', () => {
  richtig(pruefeSkolem(SKOLEM));
  richtig(pruefeSkolem('∀x∀z∀w((¬P(x,a)∨Q(x,g(x,z),z)∨¬S(w,g(x,z)))∧(¬P(x,a)∨R(z,b)∨¬S(w,g(x,z))))'));
  falsch(pruefeSkolem(PRAENEX), /kein ∃/);
  falsch(pruefeSkolem('∀x∀z∀w(¬P(x,a)∨((Q(x,f(x),z)∧R(z,b))∨¬S(w,f(x))))'));
});

test('Unifikator', () => {
  richtig(pruefeUnifizierung(MGU));
  richtig(pruefeUnifizierung('w=m(u,a), t -> a, x ↦ g(h(u)), v/h(u), y/f(g(h(u)), k(c,u)), z/k(c,u)'));
  falsch(pruefeUnifizierung('{x/g(h(u)), t/a}'));
});

test('Master-Theorem', () => {
  richtig(pruefeMasterTheorem(3, 'Fall 3: T(n) = Θ(n^2*log n)'));
  falsch(pruefeMasterTheorem(1, 'Fall 3: T(n) = Θ(n^2)'));
});

test('Rot-Schwarz-Baum', () => {
  const ergebnis = pruefeRotSchwarzBaum(baum(STAGE_3), 2);
  assert.deepEqual([ergebnis.valid, ergebnis.finished], [true, true]);

  falsch(pruefeRotSchwarzBaum(baum({ 0: 14 }), 2), /vorgegebenen Zahlen/);
  falsch(pruefeRotSchwarzBaum(baum({ ...STAGE_3, 6: undefined, 27: 80 }), 2), /hängt nicht/);
  falsch(pruefeRotSchwarzBaum(baum(STAGE_3), 0), /vorgegebenen Zahlen/);
});

test('Heapsort', () => {
  richtig(pruefeHeapSort([], [1, 2, 3, 4, 5, 5, 7, 100]));
  falsch(pruefeHeapSort([], [2, 1, 3, 4, 5, 6, 7, 8]), /sortiert/);
  falsch(pruefeHeapSort([9], [1, 2, 3, 4, 5, 6, 7]));
  falsch(pruefeHeapSort([], [1, 2, 3, 4, 5, 6, 7, 101]), /0 und 100/);
});
