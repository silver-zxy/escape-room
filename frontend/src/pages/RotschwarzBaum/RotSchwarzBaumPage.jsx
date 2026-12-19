import { useState } from 'react';
import { Baum } from '../../components/Baum.jsx';
import { Meldung } from '../../components/Meldung.jsx';
import { RaetselSeite } from '../../components/RaetselSeite.jsx';
import { pruefeRotSchwarzBaum } from '../../services/api.js';
import { usePruefung } from '../../SpielContext.jsx';
import './RotSchwarzBaumStyle.css'

const START_KNOTEN = {
  0: { wert: 67, istRot: false },
  1: { wert: 48, istRot: true },
  2: { wert: 80, istRot: false },
  3: { wert: 34, istRot: false },
  4: { wert: 59, istRot: false },
  7: { wert: 25, istRot: true },
  8: { wert: 44, istRot: true },
};
const STAGES = [72, 36, 14];
const EBENEN = 5;
const LEER = { belegt: false, wert: 0, istRot: false };

const startbaum = () => Array.from({ length: 2 ** EBENEN - 1 }, (_, i) => (
  START_KNOTEN[i] ? { belegt: true, ...START_KNOTEN[i] } : LEER
));

function darstellung({ belegt, wert, istRot }) {
  if (!belegt) return { belegt, text: '+', label: 'Freier Platz', klasse: 'leer' };
  const farbe = istRot ? 'rot' : 'schwarz';
  return { belegt, text: wert, label: `${wert}, ${farbe}`, klasse: farbe };
}

/** Rätsel 5: drei Zahlen nacheinander in einen Rot-Schwarz-Baum einfügen. */
export function RotSchwarzBaumPage() {
  const [knoten, setKnoten] = useState(startbaum);
  const [stageStart, setStageStart] = useState(startbaum);
  const [stageIndex, setStageIndex] = useState(0);
  const [eingesetzt, setEingesetzt] = useState(false);
  const [zahlGewaehlt, setZahlGewaehlt] = useState(false);
  const [ausgewaehlt, setAusgewaehlt] = useState(null);
  const [fertig, setFertig] = useState(false);
  const [meldung, pruefen, setMeldung] = usePruefung();

  function handleKlick(index) {
    if (fertig) return;
    if (knoten[index].belegt) {
      setZahlGewaehlt(false);
      setAusgewaehlt(index);
    } else if (zahlGewaehlt) {
      setKnoten(knoten.with(index, { belegt: true, wert: STAGES[stageIndex], istRot: false }));
      setEingesetzt(true);
      setZahlGewaehlt(false);
      setAusgewaehlt(index);
    } else if (ausgewaehlt !== null) {
      setKnoten(knoten.with(index, knoten[ausgewaehlt]).with(ausgewaehlt, LEER));
      setAusgewaehlt(index);
    }
  }

  function faerben(istRot) {
    if (ausgewaehlt === null || fertig) return;
    setKnoten(knoten.with(ausgewaehlt, { ...knoten[ausgewaehlt], istRot }));
  }

  function stageBeginnen(baum) {
    setKnoten(baum);
    setStageStart(baum);
    setEingesetzt(false);
    setZahlGewaehlt(false);
    setAusgewaehlt(null);
  }

  function zuruecksetzen() {
    stageBeginnen(stageStart);
    setMeldung(null);
  }

  async function handlePruefen() {
    const { valid, finished } = await pruefen(() => pruefeRotSchwarzBaum(knoten, stageIndex));
    if (!valid) return;
    if (finished) {
      setFertig(true);
      setAusgewaehlt(null);
    } else {
      stageBeginnen(knoten);
      setStageIndex(stageIndex + 1);
    }
  }

  return (
      <div className= "rotschwarz-page">
    <RaetselSeite
      id="rot-schwarz-baum"
      aufgabe="Füge die Zahlen nacheinander ein, sodass am Ende wieder ein gültiger Rot-Schwarz-Baum steht. Klicke die Zahl an und dann einen freien Platz (+). Knoten im Baum kannst du auswählen, verschieben und umfärben."
    >
      <div className="werkzeuge">
        <span>Einzufügen:</span>
        {STAGES.map((zahl, i) => {
          const offen = i === stageIndex && !eingesetzt && !fertig;
          const erledigt = i < stageIndex || (i === stageIndex && !offen);
          return (
            <button
              key={zahl}
              type="button"
              className={erledigt ? 'zahl erledigt' : 'zahl'}
              disabled={!offen}
              aria-pressed={offen && zahlGewaehlt}
              onClick={() => { setZahlGewaehlt(true); setAusgewaehlt(null); }}
            >
              {zahl}
            </button>
          );
        })}
      </div>

      <Baum plaetze={knoten.map(darstellung)} ebenen={EBENEN} ausgewaehlt={ausgewaehlt} onKlick={handleKlick} />

      <div className="werkzeuge">
        <button type="button" disabled={ausgewaehlt === null} className= "rot" onClick={() => faerben(true)}>Rot färben</button>
        <button type="button" disabled={ausgewaehlt === null} className= "schwarz" onClick={() => faerben(false)}>Schwarz färben</button>
        <button type="button" disabled={fertig} className= "schwarz" onClick={zuruecksetzen}>Zurücksetzen</button>
        <button type="button" disabled={fertig} className="primaer" onClick={handlePruefen}>Prüfen</button>
      </div>

      <Meldung meldung={meldung} />
    </RaetselSeite>
      </div>
  );
}
