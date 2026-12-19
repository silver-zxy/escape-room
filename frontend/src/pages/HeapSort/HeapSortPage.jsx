import { useState } from 'react';
import { Baum } from '../../components/Baum.jsx';
import { Meldung } from '../../components/Meldung.jsx';
import { RaetselSeite } from '../../components/RaetselSeite.jsx';
import { pruefeHeapsort } from '../../services/api.js';
import { usePruefung } from '../../SpielContext.jsx';
import './HeapSortStyle.css'

const ANZAHL = 8;
const EBENEN = 4;

const sindVerbunden = (i, j) => Math.floor((Math.max(i, j) - 1) / 2) === Math.min(i, j);

/** Rätsel 6: acht eigene Zahlen von Hand mit einem Max-Heap sortieren. */
export function HeapSortPage() {
  const [eingabe, setEingabe] = useState('');
  const [heap, setHeap] = useState([]);
  const [sortiert, setSortiert] = useState([]);
  const [ausgewaehlt, setAusgewaehlt] = useState(null);
  const [wurzelUnten, setWurzelUnten] = useState(false);
  const [meldung, pruefen, setMeldung] = usePruefung();

  const vollstaendig = heap.length + sortiert.length === ANZAHL;
  const wurzelIstMaximum = heap.length > 0 && heap[0] === Math.max(...heap);

  function handleHinzufuegen(e) {
    e.preventDefault();
    setHeap([...heap, Number(eingabe)]);
    setEingabe('');
    setMeldung(null);
  }

  function handleKlick(index) {
    if (ausgewaehlt === null) {
      setAusgewaehlt(index);
      return;
    }
    setAusgewaehlt(null);
    if (ausgewaehlt === index) return;
    if (sindVerbunden(ausgewaehlt, index)) {
      setHeap(heap.with(index, heap[ausgewaehlt]).with(ausgewaehlt, heap[index]));
      setMeldung(null);
    } else {
      setMeldung({ text: 'Tauschen geht nur zwischen direkt verbundenen Knoten.', ok: false });
    }
  }

  function handleEntnehmen() {
    const rest = heap.slice(0, -1);
    const neuerHeap = rest.length ? rest.with(0, heap.at(-1)) : [];
    const neueListe = [heap[0], ...sortiert];
    setHeap(neuerHeap);
    setSortiert(neueListe);
    setAusgewaehlt(null);
    setMeldung(null);
    if (neuerHeap.length === 0) pruefen(() => pruefeHeapsort(neuerHeap, neueListe));
  }

  function handleReset() {
    setHeap([]);
    setSortiert([]);
    setAusgewaehlt(null);
    setMeldung(null);
  }

  const plaetze = heap.map((wert) => ({ belegt: true, text: wert, label: String(wert), klasse: 'heap' }));

  return (
      <div className = "heapsort-page">
    <RaetselSeite
      id="heapsort"
      aufgabe="Füge acht Zahlen von 0 bis 100 hinzu. Tausche verbundene Knoten, bis die größte Zahl in der Wurzel steht, und entnimm sie. Wiederhole das, bis der Heap leer ist."
    >
      <form className="werkzeuge" onSubmit={handleHinzufuegen}>
        <label htmlFor="zahl">Zahl</label>
        <input
          id="zahl"
          type="number"
          min={0}
          max={100}
          required
          disabled={vollstaendig}
          value={eingabe}
          onChange={(e) => setEingabe(e.target.value)}
        />
        <button type="submit" className= "sekundaer" disabled={vollstaendig}>Hinzufügen</button>
        <span>{heap.length + sortiert.length} von {ANZAHL}</span>
      </form>

      <Baum plaetze={plaetze} ebenen={EBENEN} ausgewaehlt={ausgewaehlt} onKlick={handleKlick} wurzelUnten={wurzelUnten} />

      <div className="werkzeuge werkzeuge unten">
        <button type="button" className="primaer" disabled={!vollstaendig || !wurzelIstMaximum} onClick={handleEntnehmen}>
          Wurzel entnehmen
        </button>
        <div className= "werkzeuge-gruppe">
        <button type="button" className="sekundaer" onClick={() => setWurzelUnten(!wurzelUnten)}>
          {wurzelUnten ? 'Wurzel nach oben' : 'Wurzel nach unten'}
        </button>
        <button type="button" className="sekundaer" onClick={handleReset}>Zurücksetzen</button>
        </div>
      </div>

      <p>Sortierte Liste: <output className="liste">{sortiert.length ? sortiert.join(', ') : 'noch leer'}</output></p>

      <Meldung meldung={meldung} />
    </RaetselSeite>
      </div>
  );
}
