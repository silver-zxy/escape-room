import { useRef } from 'react';

/**
 * Textfeld mit Tasten für Sonderzeichen, die an der Cursorposition eingefügt werden.
 * @param {{id: string, label: string, symbole: string[], wert: string, setWert: Function,
 *   onPruefen: Function, fertig: boolean, placeholder: string}} props
 */
export function FormelFeld({ id, label, symbole, wert, setWert, onPruefen, fertig, placeholder }) {
  const feld = useRef(null);

  function einfuegen(symbol) {
    const { selectionStart, selectionEnd } = feld.current;
    setWert(wert.slice(0, selectionStart) + symbol + wert.slice(selectionEnd));
    // Erst nach dem Rendern steht der neue Text im Feld
    requestAnimationFrame(() => {
      const cursor = selectionStart + symbol.length;
      feld.current.focus();
      feld.current.setSelectionRange(cursor, cursor);
    });
  }

  function handleSubmit(e) {
    e.preventDefault();
    onPruefen();
  }

  return (
    <form className="teil" onSubmit={handleSubmit}>
      <label htmlFor={id}>{label}{fertig && <span className="haken">richtig</span>}</label>
      <div className="symbole">
        {symbole.map((s) => (
          <button key={s} type="button" aria-label={`${s} einfügen`} onClick={() => einfuegen(s)}>{s}</button>
        ))}
      </div>
      <div className="zeile">
        <input
          id={id}
          ref={feld}
          className="formel-eingabe"
          value={wert}
          onChange={(e) => setWert(e.target.value)}
          placeholder={placeholder}
          maxLength={500}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
        />
        <button type="button" onClick={() => setWert('')}>Leeren</button>
        <button type="submit" className="primaer">Prüfen</button>
      </div>
    </form>
  );
}
