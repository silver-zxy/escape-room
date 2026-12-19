/**
 * Zeigt eine Dialogbox für nicht-rätselbasierte Raum-Objekte (z. B. Dekoration,
 * Hinweise oder die verschlossene Ausgangstür) analog zu SimpleDialogueBox.cs.
 * Solange die Box offen ist, bleibt die Spielerbewegung im Movement-Hook gesperrt.
 *
 * @param {object} props - Komponenten-Eigenschaften
 * @param {boolean} props.offen - Steuert, ob die Dialogbox sichtbar ist (entspricht IstBeschaeftigt)
 * @param {string} [props.titel='Hinweis'] - Überschrift der Dialogbox
 * @param {string} [props.nachricht='Mhm, Topfpflanze.'] - Anzuzeigender Dialogtext
 * @param {() => void} props.onSchliessen - Callback zum Schließen (entspricht VersuchWegwerfen)
 * @returns {JSX.Element | null} Dialogbox-Overlay oder null
 */
export function DialogueBox({
                                offen,
                                titel = 'Hinweis',
                                nachricht = 'Mhm, Topfpflanze.',
                                onSchliessen
                            }) {
    if (!offen) return null;

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="dialogue-box-titel"
            className="dialogue-box-overlay"
            style=
                {
            {
                position: 'fixed',
                inset: 0,
                backgroundColor: 'rgba(15, 23, 42, 0.55)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                zIndex: 1000
            }
        }
        >
            <div
                className="dialogue-box-panel"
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
                <h3 id="dialogue-box-titel" style={{ marginTop: 0, color: '#0f172a' }}>
                    {titel}
                </h3>
                <p style={{ margin: '1rem 0 1.5rem', color: '#334155' }}>{nachricht}</p>
                <button
                    type="button"
                    onClick={onSchliessen}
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
                    Schließen (Enter)
                </button>
            </div>
        </div>
    );
}