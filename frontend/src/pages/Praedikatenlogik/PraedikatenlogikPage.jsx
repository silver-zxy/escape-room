import { useState } from 'react';
import { FormelFeld } from '../../components/FormelFeld.jsx';
import { Meldung } from '../../components/Meldung.jsx';
import { RaetselSeite } from '../../components/RaetselSeite.jsx';
import { pruefePraedikatenlogik } from '../../services/api.js';
import { usePruefung, useSpiel } from '../../SpielContext.jsx';
import './PraedikatenlogikStyle.css'

const SYMBOLE = ['∀', '∃', '∧', '∨', '¬', '(', ')'];

/** Rätsel 2: bereinigte Pränexnormalform und Skolemnormalform. */
export function PraedikatenlogikPage() {
  const { teile } = useSpiel().spielstand.fortschritt.praedikatenlogik;
  const [praenex, setPraenex] = useState('');
  const [skolem, setSkolem] = useState('');
  const [meldung, pruefen] = usePruefung();

  return (
      <div className= "praedikatenlogik-page">
    <RaetselSeite
      id="praedikatenlogik"
      aufgabe="Bringe die Formel in die bereinigte Pränexnormalform und danach in die Skolemnormalform."
    >
      <p className="formel">∀x (P(x, a) → ∀z ∃y ((Q(x, y, z) ∧ R(z, b)) ∨ ¬∃x S(x, y)))</p>

      <FormelFeld
        id="praenex"
        label="Bereinigte Pränexnormalform"
        symbole={SYMBOLE}
        wert={praenex}
        setWert={setPraenex}
        onPruefen={() => pruefen(() => pruefePraedikatenlogik('praenex', praenex))}
        fertig={teile.includes('praenex')}
        placeholder="∀x∀z∃y∀w(…)"
      />
      <FormelFeld
        id="skolem"
        label="Skolemnormalform"
        symbole={SYMBOLE}
        wert={skolem}
        setWert={setSkolem}
        onPruefen={() => pruefen(() => pruefePraedikatenlogik('skolem', skolem))}
        fertig={teile.includes('skolem')}
        placeholder="∀x∀z∀w(…)"
      />

      <Meldung meldung={meldung} />
    </RaetselSeite>
      </div>
  );
}
