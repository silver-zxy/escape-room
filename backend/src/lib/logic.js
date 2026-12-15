const VARIABLE = /^[u-z][0-9]*$/;
const MAX_ATOME = 10;

/** Die Eingabe ist keine lesbare Formel. */
export class ParseError extends Error {}

// Reihenfolge zählt: längere Schreibweisen vor ihren Präfixen
const SYMBOLE = [
  ['<->', 'IFF'], ['<=>', 'IFF'], ['↔', 'IFF'], ['⇔', 'IFF'],
  ['->', 'IMP'], ['=>', 'IMP'], ['→', 'IMP'], ['⇒', 'IMP'],
  ['&&', 'AND'], ['∧', 'AND'], ['&', 'AND'],
  ['||', 'OR'], ['∨', 'OR'], ['|', 'OR'],
  ['¬', 'NOT'], ['~', 'NOT'], ['!', 'NOT'], ['-', 'NOT'],
  ['∀', 'FORALL'], ['∃', 'EXISTS'],
  ['(', 'LP'], [')', 'RP'], [',', 'COMMA'], ['.', 'DOT'], [':', 'DOT'],
];
const WOERTER = { not: 'NOT', and: 'AND', or: 'OR', forall: 'FORALL', exists: 'EXISTS' };

function tokenize(input) {
  const tokens = [];
  let i = 0;
  while (i < input.length) {
    if (/[\s\u200B]/.test(input[i])) { i++; continue; }

    const symbol = SYMBOLE.find(([s]) => input.startsWith(s, i));
    if (symbol) {
      tokens.push({ type: symbol[1], pos: i });
      i += symbol[0].length;
      continue;
    }

    const wort = /^[A-Za-z_][A-Za-z0-9_]*/.exec(input.slice(i))?.[0];
    if (!wort) throw new ParseError(`Unbekanntes Zeichen „${input[i]}“ an Position ${i + 1}`);
    tokens.push({ type: WOERTER[wort.toLowerCase()] ?? 'ID', value: wort, pos: i });
    i += wort.length;
  }
  tokens.push({ type: 'EOF', pos: input.length });
  return tokens;
}

/**
 * Parst eine Formel. Quantoren binden so stark wie ¬: „∀x P(x) ∧ Q(x)“ ist „(∀x P(x)) ∧ Q(x)“.
 * u–z und gebundene Namen sind Variablen, alle anderen Namen Konstanten oder Funktionen.
 * @param {string} input
 * @param {{praedikate?: boolean}} [optionen] - praedikate: false lässt nur Aussagenlogik zu
 * @returns {object} Syntaxbaum mit den Typen var, pred, not, and, or, imp, iff, forall, exists
 * @throws {ParseError}
 */
export function parseFormula(input, { praedikate = true } = {}) {
  if (!input.trim()) throw new ParseError('Bitte gib eine Formel ein.');
  const tokens = tokenize(input);
  const gebunden = [];
  let p = 0;

  const peek = () => tokens[p].type;
  const next = () => tokens[p++];
  const fehler = () => new ParseError(
    peek() === 'EOF' ? 'Die Formel ist unvollständig.' : `Unerwartetes Zeichen an Position ${tokens[p].pos + 1}`);
  const expect = (type) => {
    if (peek() !== type) throw fehler();
    return next();
  };

  const linksAssoziativ = (token, type, operand) => () => {
    let links = operand();
    while (peek() === token) { next(); links = { type, a: links, b: operand() }; }
    return links;
  };
  const parseAnd = linksAssoziativ('AND', 'and', parseUnary);
  const parseOr = linksAssoziativ('OR', 'or', parseAnd);
  const parseIff = linksAssoziativ('IFF', 'iff', parseImp);

  function parseImp() {
    const links = parseOr();
    if (peek() !== 'IMP') return links;
    next();
    return { type: 'imp', a: links, b: parseImp() };
  }

  function parseUnary() {
    const t = tokens[p];
    switch (t.type) {
      case 'NOT':
        next();
        return { type: 'not', a: parseUnary() };
      case 'LP': {
        next();
        const f = parseIff();
        expect('RP');
        return f;
      }
      case 'FORALL':
      case 'EXISTS': {
        if (!praedikate) throw new ParseError('Quantoren gibt es in der Aussagenlogik nicht.');
        next();
        const v = expect('ID').value;
        if (peek() === 'DOT') next();
        gebunden.push(v);
        const body = parseUnary();
        gebunden.pop();
        return { type: t.type === 'FORALL' ? 'forall' : 'exists', v, body };
      }
      case 'ID':
        next();
        if (peek() !== 'LP') return { type: 'var', name: t.value };
        if (!praedikate) throw new ParseError('Prädikate gibt es in der Aussagenlogik nicht.');
        return { type: 'pred', name: t.value, args: parseArgs() };
      default:
        throw fehler();
    }
  }

  function parseArgs() {
    expect('LP');
    const args = [parseTerm()];
    while (peek() === 'COMMA') { next(); args.push(parseTerm()); }
    expect('RP');
    return args;
  }

  function parseTerm() {
    const name = expect('ID').value;
    if (peek() === 'LP') return { type: 'fn', name, args: parseArgs() };
    const istVariable = gebunden.includes(name) || VARIABLE.test(name);
    return istVariable ? { type: 'tvar', name } : { type: 'fn', name, args: [] };
  }

  const formel = parseIff();
  if (peek() !== 'EOF') throw fehler();
  return formel;
}

// Auswertung über Wahrheitstafeln. Quantorenfreie Prädikate zählen dabei als Atome.

const termText = (t) => (t.args?.length ? `${t.name}(${t.args.map(termText)})` : t.name);
const atomName = (f) => (f.type === 'pred' ? termText(f) : f.name);
const istAtom = (f) => f.type === 'var' || f.type === 'pred';

function atome(f, menge = new Set()) {
  if (istAtom(f)) return menge.add(atomName(f));
  atome(f.a, menge);
  if (f.b) atome(f.b, menge);
  return menge;
}

function auswerten(f, wahr) {
  switch (f.type) {
    case 'not': return !auswerten(f.a, wahr);
    case 'and': return auswerten(f.a, wahr) && auswerten(f.b, wahr);
    case 'or': return auswerten(f.a, wahr) || auswerten(f.b, wahr);
    case 'imp': return !auswerten(f.a, wahr) || auswerten(f.b, wahr);
    case 'iff': return auswerten(f.a, wahr) === auswerten(f.b, wahr);
    default: return wahr.has(atomName(f));
  }
}

/**
 * Vergleicht zwei quantorenfreie Formeln über alle Belegungen.
 * @returns {boolean}
 */
export function equivalent(f, g) {
  const namen = [...new Set([...atome(f), ...atome(g)])];
  if (namen.length > MAX_ATOME) return false;
  for (let i = 0; i < 2 ** namen.length; i++) {
    const wahr = new Set(namen.filter((_, k) => (i >> k) & 1));
    if (auswerten(f, wahr) !== auswerten(g, wahr)) return false;
  }
  return true;
}

const zerlegen = (f, type) => (f.type === type ? [...zerlegen(f.a, type), ...zerlegen(f.b, type)] : [f]);

/**
 * Zerlegt eine KNF oder DNF in ihre Klauseln.
 * @param {object} f
 * @param {'knf' | 'dnf'} art
 * @returns {object[][] | null} Literale je Klausel, null wenn f nicht in dieser Form ist
 */
export function klauseln(f, art) {
  const [aussen, innen] = art === 'knf' ? ['and', 'or'] : ['or', 'and'];
  const liste = zerlegen(f, aussen).map((k) => zerlegen(k, innen));
  const istLiteral = (l) => istAtom(l) || (l.type === 'not' && istAtom(l.a));
  return liste.every((k) => k.every(istLiteral)) ? liste : null;
}

/**
 * Prüft, ob jede Klausel jede Variable genau einmal enthält.
 * @param {object[][]} liste - Ergebnis von klauseln()
 * @param {string[]} variablen
 * @returns {boolean}
 */
export function istKanonisch(liste, variablen) {
  return liste.every((klausel) => {
    const namen = klausel.map((l) => atomName(l.type === 'not' ? l.a : l));
    return namen.length === variablen.length && variablen.every((v) => namen.includes(v));
  });
}

const istQuantor = (f) => f.type === 'forall' || f.type === 'exists';

/**
 * Trennt Quantoren und Matrix.
 * @returns {{praefix: {q: string, v: string}[], matrix: object} | null} null, wenn f nicht pränex ist
 */
export function splitPrenex(f) {
  const praefix = [];
  while (istQuantor(f)) { praefix.push({ q: f.type, v: f.v }); f = f.body; }
  const quantorenfrei = (g) => istAtom(g) || (!istQuantor(g) && quantorenfrei(g.a) && (!g.b || quantorenfrei(g.b)));
  return quantorenfrei(f) ? { praefix, matrix: f } : null;
}

function besucheTerme(f, besuch) {
  const term = (t) => { besuch(t); t.args?.forEach(term); };
  if (f.type === 'pred') f.args.forEach(term);
  else if (f.type !== 'var') { besucheTerme(f.a, besuch); if (f.b) besucheTerme(f.b, besuch); }
}

/**
 * Prüft eine Pränexform auf doppelt quantifizierte und freie Variablen.
 * @param {{praefix: {q: string, v: string}[], matrix: object}} form - Ergebnis von splitPrenex()
 * @returns {string | null} Beschreibung des Problems
 */
export function variablenFehler({ praefix, matrix }) {
  const namen = praefix.map(({ v }) => v);
  const doppelt = namen.find((v, i) => namen.indexOf(v) !== i);
  if (doppelt) return `Die Variable ${doppelt} wird mehrfach quantifiziert.`;

  let frei = null;
  besucheTerme(matrix, (t) => { if (t.type === 'tvar' && !namen.includes(t.name)) frei ??= t.name; });
  return frei && `Die Variable ${frei} ist nicht gebunden.`;
}

/**
 * Liefert alle Anordnungen einer Liste.
 * @template T
 * @param {T[]} liste
 * @returns {Generator<T[]>}
 */
export function* permutationen(liste) {
  if (liste.length <= 1) { yield liste; return; }
  for (let i = 0; i < liste.length; i++) {
    for (const rest of permutationen(liste.toSpliced(i, 1))) yield [liste[i], ...rest];
  }
}

function* produkt([erste, ...rest]) {
  if (!erste) { yield []; return; }
  for (const kopf of erste) for (const schwanz of produkt(rest)) yield [kopf, ...schwanz];
}

function quantorBloecke(praefix) {
  const bloecke = [];
  for (const { q, v } of praefix) {
    if (bloecke.at(-1)?.q === q) bloecke.at(-1).vars.push(v);
    else bloecke.push({ q, vars: [v] });
  }
  return bloecke;
}

function funktionen(f, ausser) {
  const stellen = new Map();
  besucheTerme(f, (t) => { if (t.type === 'fn' && !ausser.includes(t.name)) stellen.set(t.name, t.args.length); });
  return stellen;
}

function umbenennen(f, vars, fns) {
  const term = (t) => (t.type === 'tvar'
    ? { ...t, name: vars[t.name] ?? t.name }
    : { ...t, name: fns[t.name] ?? t.name, args: t.args.map(term) });
  if (f.type === 'var') return f;
  if (f.type === 'pred') return { ...f, args: f.args.map(term) };
  return { ...f, a: umbenennen(f.a, vars, fns), ...(f.b && { b: umbenennen(f.b, vars, fns) }) };
}

/**
 * Vergleicht zwei Pränexformen. Egal sind die Namen gebundener Variablen, die Reihenfolge
 * gleicher Quantoren hintereinander, die Schreibweise der Matrix und die Namen der Skolemfunktionen.
 * @param {{praefix: object[], matrix: object}} antwort
 * @param {{praefix: object[], matrix: object}} loesung
 * @param {string[]} konstanten - Funktionssymbole der Aufgabe, die ihren Namen behalten müssen
 * @returns {boolean}
 */
export function prenexEquivalent(antwort, loesung, konstanten) {
  const bA = quantorBloecke(antwort.praefix);
  const bL = quantorBloecke(loesung.praefix);
  if (bA.length !== bL.length) return false;
  if (bA.some((b, i) => b.q !== bL[i].q || b.vars.length !== bL[i].vars.length)) return false;

  const fA = funktionen(antwort.matrix, konstanten);
  const fL = funktionen(loesung.matrix, konstanten);
  if (fA.size !== fL.size) return false;

  const namenA = [...fA.keys()];
  for (const ziel of permutationen([...fL.keys()])) {
    if (namenA.some((name, i) => fA.get(name) !== fL.get(ziel[i]))) continue;
    const fns = Object.fromEntries(namenA.map((name, i) => [name, ziel[i]]));

    for (const wahl of produkt(bL.map((b) => [...permutationen(b.vars)]))) {
      const vars = Object.fromEntries(bA.flatMap((b, i) => b.vars.map((v, k) => [v, wahl[i][k]])));
      if (equivalent(umbenennen(antwort.matrix, vars, fns), loesung.matrix)) return true;
    }
  }
  return false;
}
