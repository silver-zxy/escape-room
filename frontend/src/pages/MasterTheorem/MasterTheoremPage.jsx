import { useState } from 'react';
import { Meldung } from '../../components/Meldung.jsx';
import { RaetselSeite } from '../../components/RaetselSeite.jsx';
import { pruefeMasterTheorem } from '../../services/api.js';
import { usePruefung, useSpiel } from '../../SpielContext.jsx';
import './MasterTheoremStyle.css'

const AUFGABEN = [
  {
    formel: 'T(n) = 9 · T(n/3) + n²',
    optionen: [
      'Fall 1: T(n) = Θ(n^(log_3 9))',
      'Fall 2: T(n) = Θ(n^(log_3 9) log n)',
      'Fall 3: T(n) = Θ(n^2)',
      'kein Fall passt',
    ],
  },
  {
    formel: 'T(n) = 4 · T(n/2) + n²',
    optionen: [
      'Fall 1: T(n) = Θ(n^(log_2 4))',
      'Fall 2: T(n) = Θ(n^(log_2 4) log n)',
      'Fall 3: T(n) = Θ(n^2)',
      'kein Fall passt',
    ],
  },
  {
    formel: 'T(n) = 3 · T(n/2) + n² · log n',
    optionen: [
      'Fall 1: T(n) = Θ(n^(log_2 4))',
      'Fall 2: T(n) = Θ(n^(log_3 9) log n)',
      'Fall 3: T(n) = Θ(n^2*log n)',
      'kein Fall passt',
    ],
  },
];

/** Rätsel 4: Laufzeitklassen für drei Rekursionsgleichungen. */
export function MasterTheoremPage() {
  const { teile } = useSpiel().spielstand.fortschritt['master-theorem'];
  const [auswahl, setAuswahl] = useState(['', '', '']);
  const [meldung, pruefen] = usePruefung();

  function handleSubmit(e, i) {
    e.preventDefault();
    pruefen(async () => {
      const daten = await pruefeMasterTheorem(i + 1, auswahl[i]);
      return { ...daten, message: `Gleichung ${i + 1}: ${daten.message}` };
    });
  }

  return (
      <div className= "mastertheorem-page">
    <RaetselSeite id="master-theorem" aufgabe="Welcher Fall des Master-Theorems passt, und welche Laufzeit folgt daraus?">
      {AUFGABEN.map(({ formel, optionen }, i) => (
        <form key={formel} className="teil" onSubmit={(e) => handleSubmit(e, i)}>
          <label htmlFor={`gleichung-${i + 1}`}>
            Gleichung {i + 1}{teile.includes(String(i + 1)) && <span className="haken">richtig</span>}
          </label>
          <p className="formel">{formel}</p>
          <div className="zeile">
            <select
              id={`gleichung-${i + 1}`}
              value={auswahl[i]}
              onChange={(e) => setAuswahl(auswahl.with(i, e.target.value))}
            >
              <option value="">Fall auswählen</option>
              {optionen.map((o) => <option key={o}>{o}</option>)}
            </select>
            <button type="submit" className="primaer">Prüfen</button>
          </div>
        </form>
      ))}
      <Meldung meldung={meldung} />
    </RaetselSeite>
      </div>
  );
}
