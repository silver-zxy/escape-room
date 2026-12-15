/**
 * Rückmeldung zu einer Eingabe.
 * @param {{meldung: {text: string, ok: boolean}|null}} props
 */
export function Meldung({ meldung }) {
  return (
    <div role="status">
      {meldung && <p className={meldung.ok ? 'meldung ok' : 'meldung fehler'}>{meldung.text}</p>}
    </div>
  );
}
