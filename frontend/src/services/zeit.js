/**
 * @param {number} sekunden
 * @returns {string} z. B. "1:04:09"
 */
export function formatiereZeit(sekunden) {
  const zwei = (n) => String(n).padStart(2, '0');
  const s = Math.max(0, Math.floor(sekunden));
  return `${Math.floor(s / 3600)}:${zwei(Math.floor(s / 60) % 60)}:${zwei(s % 60)}`;
}
