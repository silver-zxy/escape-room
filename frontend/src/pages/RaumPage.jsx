import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { RAETSEL } from '../data/raetsel.js';
import { formatiereZeit } from '../services/zeit.js';
import { useSpiel } from '../SpielContext.jsx';

const MOEBEL = {
  aussagenlogik: <><path className="voll" d="M4 8h72v14H4z" /><path d="M4 27h72" /></>,
  praedikatenlogik: <><path d="M12 4h56v20H12z" /><path d="M32 30a8 8 0 0 0 16 0z" /></>,
  unifizierung: <><path d="M8 10h32v20H8zM40 10h32v20H40z" /><path d="M18 3h12M50 3h12M18 37h12M50 37h12" /></>,
  'master-theorem': <path d="M4 10h72v20H4zM14 10v20M20 10v20M30 10v20M36 10v20M46 10v20M56 10v20M62 10v20" />,
  'rot-schwarz-baum': <><circle cx="40" cy="20" r="17" /><path d="M40 20V5M40 20l13-8M40 20l13 8M40 20v15M40 20l-13 8M40 20l-13-8" /></>,
  heapsort: <path d="M10 14h22v22H10zM10 14l22 22M32 14L10 36M36 4h32v32H36zM36 4l32 32M68 4L36 36" />,
};

function Station({ raetsel, stand }) {
  const { nr, titel, ort, teile } = raetsel;
  let status = teile > 1 ? `${stand.teile.length} von ${teile} gelöst` : 'offen';
  if (stand.geloest) status = 'gelöst';
  if (stand.gesperrt) status = 'gesperrt';

  const inhalt = (
    <>
      <svg viewBox="0 0 80 40" aria-hidden="true">{MOEBEL[raetsel.id]}</svg>
      <strong>{nr}. {titel}</strong>
      <span>{ort}, {status}</span>
    </>
  );
  const klasse = `station station-${nr} ${status === 'gelöst' ? 'fertig' : ''}`;
  return stand.gesperrt
    ? <div className={`${klasse} zu`}>{inhalt}</div>
    : <Link className={klasse} to={`/raetsel/${raetsel.id}`}>{inhalt}</Link>;
}

function Uhr({ start, ende }) {
  const [jetzt, setJetzt] = useState(Date.now);

  useEffect(() => {
    if (ende) return;
    const timer = setInterval(() => setJetzt(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [ende]);

  const bis = ende ? Date.parse(ende) : jetzt;
  return <span className="uhr">{formatiereZeit((bis - Date.parse(start)) / 1000)}</span>;
}

/** Raum im Stil eines Fluchtplans. Die Tür öffnet sich, wenn alle sechs Stationen gelöst sind. */
export function RaumPage() {
  const { spielstand } = useSpiel();
  const { fortschritt, startedAt, finishedAt, eingetragen } = spielstand;
  const anzahl = RAETSEL.filter(({ id }) => fortschritt[id].geloest).length;

  return (
    <section className="plan">
      <title>Raum – Informatik-Escape-Room</title>
      <header>
        <h1>Flucht- und Rettungsplan</h1>
        <p>{anzahl} von {RAETSEL.length} Rätseln gelöst</p>
        <p>Zeit im Raum <Uhr start={startedAt} ende={finishedAt} /></p>
      </header>

      <div className={finishedAt ? 'grundriss offen' : 'grundriss'}>
        <svg viewBox="0 0 1000 560" aria-hidden="true">
          <path className="flur" d="M60 240h930v80H60z" />
          <path className="fluchtweg" d="M110 280H925M905 262l22 18-22 18" />
          <path className="wand" d="M985 235V15H15v530h970V325" />
          <path className="tuer" d="M985 235v90" />
          <circle className="standort" cx="80" cy="280" r="13" />
          <text x="102" y="312">Dein Standort</text>
          <text x="965" y="352" textAnchor="end">{finishedAt ? 'Ausgang offen' : 'Ausgang verriegelt'}</text>
        </svg>
        {RAETSEL.map((r) => <Station key={r.id} raetsel={r} stand={fortschritt[r.id]} />)}
      </div>

      {finishedAt && (
        <p className="geloest">
          Die Tür ist offen.{' '}
          <Link to="/highscore">{eingetragen ? 'Zur Bestenliste' : 'Zeit in die Bestenliste eintragen'}</Link>
        </p>
      )}
    </section>
  );
}
