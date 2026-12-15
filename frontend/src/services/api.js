const TOKEN = 'authToken';

/** Fehlerantwort der API. status ist 0, wenn der Server nicht erreichbar war. */
export class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

async function anfrage(method, pfad, body) {
  const token = sessionStorage.getItem(TOKEN);
  let res;
  try {
    res = await fetch(`/api${pfad}`, {
      method,
      // Ohne "omit" öffnet der Browser bei 401 seinen eigenen Login-Dialog
      credentials: 'omit',
      headers: {
        ...(body && { 'Content-Type': 'application/json' }),
        ...(token && { Authorization: `Basic ${token}` }),
      },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, 'Der Server ist nicht erreichbar. Läuft das Backend?');
  }
  const daten = await res.json().catch(() => null);
  if (!res.ok || !daten) throw new ApiError(res.status, daten?.error ?? `Der Server antwortet mit Fehler ${res.status}.`);
  return daten;
}

/**
 * Merkt sich die Zugangsdaten bis zum Schließen des Tabs.
 * btoa kann nur Latin-1, deshalb der Umweg über UTF-8-Bytes.
 * @param {string} username
 * @param {string} password
 */
export function merkeZugang(username, password) {
  const bytes = new TextEncoder().encode(`${username}:${password}`);
  sessionStorage.setItem(TOKEN, btoa(String.fromCharCode(...bytes)));
}

/** Löscht die gemerkten Zugangsdaten. */
export const vergissZugang = () => sessionStorage.removeItem(TOKEN);

/** @returns {boolean} */
export const hatZugang = () => sessionStorage.getItem(TOKEN) !== null;

/**
 * @param {{username: string, email: string, password: string, semester: number, schwierigkeitsgrad: string}} daten
 * @returns {Promise<{spielstand: object}>}
 */
export const registriere = (daten) => anfrage('POST', '/users', daten);

/**
 * Prüft die gemerkten Zugangsdaten und lädt den Fortschritt.
 * @returns {Promise<{spielstand: object}>}
 */
export const ladeSpielstand = () => anfrage('GET', '/users/me');

/**
 * @param {'knf' | 'dnf' | 'tautologie'} part
 * @param {string} value
 * @returns {Promise<{valid: boolean, message: string, spielstand: object}>}
 */
export const pruefeAussagenlogik = (part, value) => anfrage('POST', '/puzzles/aussagenlogik', { part, value });

/**
 * @param {'praenex' | 'skolem'} part
 * @param {string} value
 * @returns {Promise<{valid: boolean, message: string, spielstand: object}>}
 */
export const pruefePraedikatenlogik = (part, value) => anfrage('POST', '/puzzles/praedikatenlogik', { part, value });

/**
 * @param {string} input - z. B. "{x/a, y/f(z)}"
 * @returns {Promise<{valid: boolean, message: string, spielstand: object}>}
 */
export const pruefeUnifizierung = (input) => anfrage('POST', '/puzzles/unifizierung', { input });

/**
 * @param {number} formelIndex - 1 bis 3
 * @param {string} answer - Text der gewählten Option
 * @returns {Promise<{valid: boolean, message: string, spielstand: object}>}
 */
export const pruefeMasterTheorem = (formelIndex, answer) =>
  anfrage('POST', '/puzzles/master-theorem', { formelIndex, answer });

/**
 * @param {{belegt: boolean, wert: number, istRot: boolean}[]} knoten
 * @param {number} stageIndex
 * @returns {Promise<{valid: boolean, finished: boolean, message: string, spielstand: object}>}
 */
export const pruefeRotSchwarzBaum = (knoten, stageIndex) =>
  anfrage('POST', '/puzzles/trees', { puzzle: 'rbt', knoten, stageIndex });

/**
 * @param {number[]} tree - Rest des Heaps
 * @param {number[]} sortedList
 * @returns {Promise<{valid: boolean, message: string, spielstand: object}>}
 */
export const pruefeHeapsort = (tree, sortedList) =>
  anfrage('POST', '/puzzles/trees', { puzzle: 'heapsort', tree, sortedList });

/** @returns {Promise<{scores: {username: string, semester: number, schwierigkeitsgrad: string, seconds: number}[]}>} */
export const ladeBestenliste = () => anfrage('GET', '/scores');

/**
 * Trägt die vom Server gemessene Zeit des angemeldeten Spielers ein.
 * @returns {Promise<{seconds: number, spielstand: object}>}
 */
export const trageZeitEin = () => anfrage('POST', '/scores');
