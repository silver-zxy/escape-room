import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

/**
 * Repräsentiert eine interagierbare Rätsel-Station im 2D-Raum analog zu SimpleRaetselBox.cs.
 * Zeigt bei gesperrten oder bereits gelösten Rätseln eine Dialogbox an und leitet sonst
 * zur jeweiligen Rätsel-Unterseite weiter.
 *
 * @param {object} props - Komponenten-Eigenschaften
 * @param {string} props.titel - Name der Station (z. B. "1. Aussagenlogik")
 * @param {string} props.pfad - Zielroute der Rätsel-Seite (z. B. "/raetsel/aussagenlogik")
 * @param {boolean} [props.istFertig=false] - True, wenn das Rätsel bereits gelöst wurde
 * @param {boolean} [props.istGesperrt=false] - True, wenn eine Vorbedingung noch fehlt
 * @param {string} [props.gesperrtNachricht] - Dialogtext bei gesperrtem Rätsel
 * @param {string} [props.fertigNachricht] - Dialogtext bei bereits gelöstem Rätsel
 * @param {boolean} [props.aktiv=false] - True, wenn der Spieler gerade mit dieser Station interagiert
 * @param {() => void} [props.onSchliessen] - Callback zum Schließen der Dialogbox (gibt Movement frei)
 * @returns {JSX.Element | null} Dialogbox-Overlay bei Hinweis/Sperre
 */
export function RaetselStation({
                                   titel,
                                   pfad,
                                   istFertig = false,
                                   istGesperrt = false,
                                   gesperrtNachricht = 'Dir fehlt noch die Voraussetzung, um dieses Rätsel zu starten.',
                                   fertigNachricht = 'Das Rätsel ist bereits gelöst.',
                                   aktiv = false,
                                   onSchliessen
                               }) {
    const navigate = useNavigate();
    const [dialogText, setDialogText] = useState(null);

    useEffect(() => {
        if (!aktiv) {
            setDialogText(null);
            return;
        }

        if (istFertig) {
            setDialogText(fertigNachricht);
            return;
        }

        if (istGesperrt) {
            setDialogText(gesperrtNachricht);
            return;
        }

        // Rätsel ist offen -> direkt zur Rätsel-Seite navigieren
        if (onSchliessen) onSchliessen();
        navigate(pfad);
    }, [aktiv, istFertig, istGesperrt, fertigNachricht, gesperrtNachricht, pfad, navigate, onSchliessen]);

    function handleDialogSchliessen() {
        setDialogText(null);
        if (onSchliessen) {
            onSchliessen();
        }
    }

    if (!dialogText) return null;

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="station-dialog-titel"
            className="station-dialog-overlay"
            style={{
                position: 'fixed',
                inset: 0,
                backgroundColor: 'rgba(15, 23, 42, 0.55)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 1000
            }}
        >
            <div
                className="station-dialog-box"
                style={{
                    backgroundColor: '#ffffff',
                    border: '2px solid #15803d',
                    borderRadius: '12px',
                    padding: '1.5rem 2rem',
                    maxWidth: '420px',
                    width: '90%',
                    textAlign: 'center',
                    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.2)'
                }}
            >
                <h3 id="station-dialog-titel" style={{ marginTop: 0, color: '#0f172a' }}>
                    {titel}
                </h3>
                <p style={{ margin: '1rem 0 1.5rem', color: '#334155' }}>{dialogText}</p>
                <button
                    type="button"
                    onClick={handleDialogSchliessen}
                    style={{
                        backgroundColor: '#15803d',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '8px',
                        padding: '0.6rem 1.4rem',
                        fontWeight: 'bold',
                        cursor: 'pointer'
                    }}
                >
                    Verstanden (Enter)
                </button>
            </div>
        </div>
    );
}