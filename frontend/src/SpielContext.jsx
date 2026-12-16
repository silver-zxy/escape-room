import { createContext, use, useEffect, useState } from 'react';
import * as api from './services/api.js';

const SpielContext = createContext(null);

/** Hält Anmeldung und Spielstand für alle Seiten. */
export function SpielProvider({ children }) {
  const [spielstand, setSpielstand] = useState(null);
  const [laedt, setLaedt] = useState(api.hatZugang);

  function abmelden() {
    api.vergissZugang();
    setSpielstand(null);
  }

  async function ausfuehren(aufruf) {
    try {
      const daten = await aufruf();
      if (daten.spielstand) setSpielstand(daten.spielstand);
      return daten;
    } catch (err) {
      if (err.status === 401) abmelden();
      throw err;
    }
  }

  async function anmelden(username, password) {
    api.merkeZugang(username, password);
    try {
      await ausfuehren(api.ladeSpielstand);
    } catch (err) {
      abmelden();
      throw err;
    }
  }

  async function registrieren(daten) {
    await ausfuehren(() => api.registriere(daten));
    api.merkeZugang(daten.username, daten.password);
  }

  useEffect(() => {
    if (!api.hatZugang()) return;
    api.ladeSpielstand()
      .then((daten) => setSpielstand(daten.spielstand))
      .catch((err) => { if (err.status === 401) api.vergissZugang(); })
      .finally(() => setLaedt(false));
  }, []);

  return (
    <SpielContext value={{ spielstand, laedt, anmelden, registrieren, abmelden, ausfuehren }}>
      {children}
    </SpielContext>
  );
}

/**
 * @returns {{spielstand: object|null, laedt: boolean, anmelden: Function, registrieren: Function,
 *   abmelden: Function, ausfuehren: Function}} ausfuehren übernimmt den Spielstand aus jeder API-Antwort
 */
export const useSpiel = () => use(SpielContext);

/**
 * Schickt Antworten zur Prüfung und merkt sich die Rückmeldung.
 * @returns {[{text: string, ok: boolean}|null, Function, Function]} Meldung, pruefen(aufruf), setMeldung
 */
export function usePruefung() {
  const { ausfuehren } = useSpiel();
  const [meldung, setMeldung] = useState(null);

  async function pruefen(aufruf) {
    try {
      const daten = await ausfuehren(aufruf);
      setMeldung({ text: daten.message, ok: daten.valid });
      return daten;
    } catch (err) {
      setMeldung({ text: err.message, ok: false });
      return { valid: false };
    }
  }

  return [meldung, pruefen, setMeldung];
}
