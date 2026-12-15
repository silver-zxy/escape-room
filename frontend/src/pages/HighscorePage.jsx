import { useEffect, useState } from 'react';
import { Meldung } from '../components/Meldung.jsx';
import { ladeBestenliste, trageZeitEin } from '../services/api.js';
import { formatiereZeit } from '../services/zeit.js';
import { useSpiel } from '../SpielContext.jsx';

/** Bestenliste. Wer alle Rätsel gelöst hat, kann hier die eigene Zeit eintragen. */
export function HighscorePage() {
  const { spielstand, ausfuehren } = useSpiel();
  const [scores, setScores] = useState(null);
  const [meldung, setMeldung] = useState(null);

  async function laden() {
    try {
      setScores((await ladeBestenliste()).scores);
    } catch (err) {
      setMeldung({ text: err.message, ok: false });
    }
  }

  async function handleEintragen() {
    try {
      const { seconds } = await ausfuehren(trageZeitEin);
      setMeldung({ text: `Eingetragen: ${formatiereZeit(seconds)}`, ok: true });
      await laden();
    } catch (err) {
      setMeldung({ text: err.message, ok: false });
    }
  }

  useEffect(() => { laden(); }, []);

  return (
    <section className="blatt">
      <title>Bestenliste – Informatik-Escape-Room</title>
      <h1>Bestenliste</h1>
      {spielstand?.finishedAt && !spielstand.eingetragen && (
        <button type="button" className="primaer" onClick={handleEintragen}>Meine Zeit eintragen</button>
      )}
      <Meldung meldung={meldung} />
      {scores?.length === 0 && <p>Noch ist niemand entkommen. Löse alle sechs Rätsel, dann stehst du hier als Erstes.</p>}
      {scores?.length > 0 && (
        <div className="tabelle-rahmen">
          <table>
            <thead>
              <tr><th>Platz</th><th>Name</th><th>Zeit</th><th>Semester</th><th>Schwierigkeit</th></tr>
            </thead>
            <tbody>
              {scores.map((s, i) => (
                <tr key={s.username} className={s.username === spielstand?.user.username ? 'ich' : undefined}>
                  <td>{i + 1}</td><td>{s.username}</td><td>{formatiereZeit(s.seconds)}</td>
                  <td>{s.semester}</td><td>{s.schwierigkeitsgrad}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
