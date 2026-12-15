const LOESUNGEN = [
  'Fall 2: T(n) = Θ(n^(log_3 9) log n)',
  'Fall 2: T(n) = Θ(n^(log_2 4) log n)',
  'Fall 3: T(n) = Θ(n^2*log n)',
];

export const ANZAHL_FORMELN = LOESUNGEN.length;

/**
 * Vergleicht die gewählte Laufzeitklasse mit der Lösung.
 * @param {number} formelIndex - 1 bis 3
 * @param {string} auswahl - Text der Dropdown-Option
 * @returns {{valid: boolean, message: string}}
 */
export function pruefeMasterTheorem(formelIndex, auswahl) {
  if (!auswahl) return { valid: false, message: 'Bitte wähle eine Lösung aus.' };
  return auswahl === LOESUNGEN[formelIndex - 1]
    ? { valid: true, message: 'Diese Antwort ist richtig!' }
    : { valid: false, message: 'Diese Antwort ist falsch. Versuche es nochmal.' };
}
