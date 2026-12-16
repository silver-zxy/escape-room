const ANZAHL = 8;

/**
 * Prüft das Ergebnis: Heap leer und acht Zahlen von 0 bis 100 aufsteigend sortiert.
 * @param {number[]} tree - Rest des Heaps
 * @param {number[]} sortedList
 * @returns {{valid: boolean, message: string}}
 */
export function pruefeHeapSort(tree, sortedList) {
  if (tree.length !== 0 || sortedList.length !== ANZAHL) {
    return { valid: false, message: `Alle ${ANZAHL} Zahlen müssen aus dem Heap in die sortierte Liste.` };
  }
  if (!sortedList.every((z) => Number.isInteger(z) && z >= 0 && z <= 100)) {
    return { valid: false, message: 'Alle Zahlen müssen zwischen 0 und 100 liegen.' };
  }
  if (sortedList.some((z, i) => i > 0 && sortedList[i - 1] > z)) {
    return { valid: false, message: 'Die Liste ist nicht aufsteigend sortiert.' };
  }
  return { valid: true, message: 'Geschafft! Alle 8 Zahlen sind sortiert.' };
}
