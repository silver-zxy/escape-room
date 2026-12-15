/** Lernzettel in der Reihenfolge der Rätsel. id entspricht der Station in raetsel.js. */
export const HINWEISE = [
  {
    id: 'aussagenlogik',
    titel: 'KNF und DNF',
    inhalt: (
      <>
        <p>Beide Normalformen lassen sich aus der Wahrheitstabelle ablesen.</p>
        <ul>
          <li>DNF: Nimm jede Zeile mit Ergebnis 1. Verbinde die Variablen mit ∧, Variablen mit Wert 0 werden negiert. Verbinde die Klammern mit ∨.</li>
          <li>KNF: Nimm jede Zeile mit Ergebnis 0. Verbinde die Variablen mit ∨, Variablen mit Wert 1 werden negiert. Verbinde die Klammern mit ∧.</li>
          <li><code>A → B</code> ist dasselbe wie <code>¬A ∨ B</code>. <code>A ↔ B</code> ist wahr, wenn beide Seiten gleich sind.</li>
          <li>Eine Tautologie ist in jeder Zeile wahr.</li>
        </ul>
        <p>Beispiel <code>A → B</code>: Nur die Zeile A = 1, B = 0 ergibt 0, die KNF ist also <code>(¬A∨B)</code>.</p>
      </>
    ),
  },
  {
    id: 'praedikatenlogik',
    titel: 'Pränex- und Skolemnormalform',
    inhalt: (
      <>
        <ol>
          <li>Implikationen auflösen: <code>F → G</code> wird zu <code>¬F ∨ G</code>.</li>
          <li>Negationen nach innen ziehen: <code>¬∃x F</code> wird zu <code>∀x ¬F</code>, <code>¬∀x F</code> zu <code>∃x ¬F</code>.</li>
          <li>Bereinigen: Jeder Quantor bekommt eine eigene Variable.</li>
          <li>Quantoren in derselben Reihenfolge nach vorne ziehen. Das ist die Pränexform.</li>
          <li>Skolemisieren: Ersetze jede ∃-Variable durch eine neue Funktion aller ∀-Variablen, die links von ihr stehen, und streiche das ∃.</li>
        </ol>
        <p>Beispiel: <code>∀x ∃y P(x, y)</code> wird zu <code>∀x P(x, f(x))</code>.</p>
      </>
    ),
  },
  {
    id: 'unifizierung',
    titel: 'Unifikation',
    inhalt: (
      <>
        <p><code>x/t</code> heißt: Die Variable x wird durch den Term t ersetzt.</p>
        <ol>
          <li>Geh beide Formeln von links nach rechts durch bis zur ersten Stelle, an der sie sich unterscheiden.</li>
          <li>Steht dort auf einer Seite eine Variable, ersetze sie überall durch den Term der anderen Seite. Der Term darf die Variable nicht selbst enthalten.</li>
          <li>Wiederhole das, bis beide Formeln gleich sind. Wende neue Ersetzungen auch auf die schon gefundenen Terme an.</li>
        </ol>
        <p>Beispiel: <code>P(x, f(y))</code> und <code>P(a, f(x))</code> ergeben <code>{'{x/a, y/a}'}</code>.</p>
      </>
    ),
  },
  {
    id: 'master-theorem',
    titel: 'Master-Theorem',
    inhalt: (
      <>
        <p>Für <code>T(n) = a · T(n/b) + f(n)</code> vergleichst du f(n) mit <code>n^(log_b a)</code>.</p>
        <ul>
          <li>Fall 1: f(n) wächst polynomiell langsamer. Dann ist <code>T(n) = Θ(n^(log_b a))</code>.</li>
          <li>Fall 2: Beide wachsen gleich schnell. Dann ist <code>T(n) = Θ(n^(log_b a) log n)</code>.</li>
          <li>Fall 3: f(n) wächst polynomiell schneller und es gibt c &lt; 1 mit <code>a · f(n/b) ≤ c · f(n)</code> für große n. Dann ist <code>T(n) = Θ(f(n))</code>.</li>
        </ul>
        <p>Beispiel Mergesort: <code>T(n) = 2 · T(n/2) + n</code> ist Fall 2, also <code>Θ(n log n)</code>.</p>
      </>
    ),
  },
  {
    id: 'rot-schwarz-baum',
    titel: 'Rot-Schwarz-Baum',
    inhalt: (
      <>
        <ul>
          <li>Links stehen kleinere, rechts größere Zahlen.</li>
          <li>Die Wurzel ist schwarz.</li>
          <li>Ein roter Knoten hat keine roten Kinder.</li>
          <li>Auf jedem Weg von der Wurzel bis zu einem freien Platz liegen gleich viele schwarze Knoten.</li>
        </ul>
        <p>Neue Knoten werden rot eingefügt. Ist der Elternknoten auch rot, hilft der Onkel weiter:</p>
        <ul>
          <li>Onkel rot: Eltern und Onkel schwarz färben, Großeltern rot, dann dort weiter prüfen.</li>
          <li>Onkel schwarz oder nicht vorhanden: rotieren und umfärben.</li>
        </ul>
      </>
    ),
  },
  {
    id: 'heapsort',
    titel: 'Heapsort',
    inhalt: (
      <>
        <p>In einem Max-Heap ist jeder Elternknoten mindestens so groß wie seine Kinder. Die größte Zahl steht in der Wurzel.</p>
        <ol>
          <li>Heap aufbauen: Beginne beim letzten Elternknoten und tausche ihn mit dem größeren Kind, solange dieses größer ist. Arbeite dich bis zur Wurzel vor.</li>
          <li>Wurzel entnehmen, das letzte Element rückt an ihre Stelle.</li>
          <li>Die neue Wurzel wieder absinken lassen und von vorne.</li>
        </ol>
        <p>Im Array liegen die Kinder von Position i bei 2i + 1 und 2i + 2.</p>
      </>
    ),
  },
];
