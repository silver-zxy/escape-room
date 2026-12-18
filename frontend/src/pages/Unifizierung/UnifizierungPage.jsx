import { useState } from 'react';
import { FormelFeld } from '../../components/FormelFeld.jsx';
import { Meldung } from '../../components/Meldung.jsx';
import { RaetselSeite } from '../../components/RaetselSeite.jsx';
import { pruefeUnifizierung } from '../../services/api.js';
import { usePruefung, useSpiel } from '../../SpielContext.jsx';
import './UnifizierungStyle.css'

const SYMBOLE = ['{', '}', '/', '↦', '(', ')'];

/** Rätsel 3: allgemeinster Unifikator zweier Formeln. */
export function UnifizierungPage() {
  const { geloest } = useSpiel().spielstand.fortschritt.unifizierung;
  const [eingabe, setEingabe] = useState('');
  const [meldung, pruefen] = usePruefung();

  return (
      <div className= "unifizierung-page">
    <RaetselSeite id="unifizierung" aufgabe="Unifiziere die beiden Formeln und gib den allgemeinsten Unifikator an.">
      <p className="formel links">¬P(x, a) ∨ ((Q(x, f(x, z), z) ∧ R(z, b)) ∨ ¬S(w, f(x, z)))</p>
      <p className="formel links">¬P(g(h(u)), t) ∨ (Q(g(v), f(g(h(u)), k(c, u)), k(c, u)) ∧ R(k(c, u), b)) ∨ ¬S(m(u, t), y)</p>

      <FormelFeld
        id="mgu"
        label="Allgemeinster Unifikator (Variable/Term)"
        symbole={SYMBOLE}
        wert={eingabe}
        setWert={setEingabe}
        onPruefen={() => pruefen(() => pruefeUnifizierung(eingabe))}
        fertig={geloest}
        placeholder="{x/…, t/…}"
      />

      <Meldung meldung={meldung} />
    </RaetselSeite>
      </div>
  );
}
