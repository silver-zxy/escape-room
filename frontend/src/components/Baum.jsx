const ZEILE = 68;

/**
 * Zeichnet einen Binärbaum aus einem Array, Kinder von i liegen bei 2i+1 und 2i+2.
 * @param {{plaetze: {text: string|number, label: string, klasse: string, belegt: boolean}[], ebenen: number,
 *   ausgewaehlt: number|null, onKlick: (index: number) => void, wurzelUnten?: boolean}} props
 */
export function Baum({ plaetze, ebenen, ausgewaehlt, onKlick, wurzelUnten = false }) {
  const position = (i) => {
    const ebene = Math.floor(Math.log2(i + 1));
    const breite = 2 ** ebene;
    return {
      x: ((i + 1 - breite + 0.5) / breite) * 100,
      y: ((wurzelUnten ? ebenen - 1 - ebene : ebene) + 0.5) * ZEILE,
    };
  };
  const hoehe = ebenen * ZEILE;

  return (
    <div className="baum-rahmen">
      <div className="baum" style={{ height: hoehe, minWidth: 2 ** (ebenen - 1) * 46 }}>
        <svg viewBox={`0 0 100 ${hoehe}`} preserveAspectRatio="none" aria-hidden="true">
          {plaetze.map((platz, i) => {
            const eltern = Math.floor((i - 1) / 2);
            if (i === 0 || !platz.belegt || !plaetze[eltern].belegt) return null;
            const von = position(eltern);
            const zu = position(i);
            return <line key={i} x1={von.x} y1={von.y} x2={zu.x} y2={zu.y} />;
          })}
        </svg>
        {plaetze.map((platz, i) => {
          const { x, y } = position(i);
          return (
            <button
              key={i}
              type="button"
              className={`knoten ${platz.klasse}`}
              style={{ left: `${x}%`, top: y }}
              aria-label={platz.label}
              aria-pressed={ausgewaehlt === i}
              onClick={() => onKlick(i)}
            >
              {platz.text}
            </button>
          );
        })}
      </div>
    </div>
  );
}
