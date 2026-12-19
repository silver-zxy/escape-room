import { useState } from 'react';
import { FormelFeld } from '../../components/FormelFeld.jsx';
import { Meldung } from '../../components/Meldung.jsx';
import { RaetselSeite } from '../../components/RaetselSeite.jsx';
import { pruefeAussagenlogik } from '../../services/api.js';
import { usePruefung, useSpiel } from '../../SpielContext.jsx';
import './AussagenlogikStyle.css';
const SYMBOLE = ['∧', '∨', '¬', '(', ')'];

/** Rätsel 1: KNF, DNF und Tautologie. Schaltet die Prädikatenlogik frei. */
export function AussagenlogikPage() {
  const { teile } = useSpiel().spielstand.fortschritt.aussagenlogik;
  const [knf, setKnf] = useState('');
  const [dnf, setDnf] = useState('');
  const [tautologie, setTautologie] = useState('');
  const [meldung, pruefen] = usePruefung();

  function handleTautologie(e) {
    e.preventDefault();
    pruefen(() => pruefeAussagenlogik('tautologie', tautologie));
  }

  return (
      <div className= "aussagenlogik-page">
        <RaetselSeite
      id="aussagenlogik"
      aufgabe="Stelle die Wahrheitstabelle der Formel auf und lies die vollständige KNF und DNF daraus ab. Ist die Formel eine Tautologie?"
    >
      <p className="formel">((A → B) ∧ (B → C)) ↔ (A → C)</p>

      <FormelFeld
        id="knf"
        label="Konjunktive Normalform"
        symbole={SYMBOLE}
        wert={knf}
        setWert={setKnf}
        onPruefen={() => pruefen(() => pruefeAussagenlogik('knf', knf))}
        fertig={teile.includes('knf')}
        placeholder="(A∨B∨C)∧…"
      />
      <FormelFeld
        id="dnf"
        label="Disjunktive Normalform"
        symbole={SYMBOLE}
        wert={dnf}
        setWert={setDnf}
        onPruefen={() => pruefen(() => pruefeAussagenlogik('dnf', dnf))}
        fertig={teile.includes('dnf')}
        placeholder="(A∧B∧C)∨…"
      />
      <form className="teil" onSubmit={handleTautologie}>
        <label htmlFor="tautologie">
          Ist die Formel eine Tautologie?{teile.includes('tautologie') && <span className="haken">richtig</span>}
        </label>
        <div className="zeile">
          <select id="tautologie" value={tautologie} onChange={(e) => setTautologie(e.target.value)}>
            <option value="">Bitte wählen</option>
            <option value="Ja">Ja</option>
            <option value="Nein">Nein</option>
          </select>
          <button type="submit" className="primaer">Prüfen</button>
        </div>
      </form>

      <Meldung meldung={meldung} />
    </RaetselSeite>
      </div>
  );
}
