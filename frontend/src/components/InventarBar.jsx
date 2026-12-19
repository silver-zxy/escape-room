/**
 * Zeigt die 3 Inventar-Slots am unteren Bildschirmrand an analog zur UI in SpielerInventory.cs.
 *
 * @param {object} props - Komponenten-Eigenschaften
 * @param {Array<string | null>} props.items - Inhalt der 3 Inventar-Slots
 * @param {number} props.ausgewaehlterSlotIndex - Aktuell aktiver Slot (0 bis 2)
 * @param {(index: number, aktivieren: boolean) => void} props.onSelectSlot - Klick-Handler zur Slot-Auswahl
 * @returns {JSX.Element} Inventar-Leiste
 */
export function InventarBar({ items, ausgewaehlterSlotIndex, onSelectSlot }) {
    return (
        <div
            aria-label="Spieler-Inventar"
            style={{
                display: 'flex',
                justifyContent: 'center',
                gap: '0.75rem',
                marginTop: '1rem'
            }}
        >
            {items.map((item, index) => {
                const istAktiv = index === ausgewaehlterSlotIndex;
                return (
                    <button
                        key={index}
                        type="button"
                        onClick={() => onSelectSlot(index, true)}
                        style={{
                            minWidth: '140px',
                            padding: '0.6rem 1rem',
                            borderRadius: '8px',
                            border: istAktiv ? '2px solid #eab308' : '2px solid #475569',
                            backgroundColor: istAktiv ? 'rgba(242, 199, 51, 0.95)' : 'rgba(38, 38, 38, 0.85)',
                            color: istAktiv ? '#0f172a' : '#ffffff',
                            fontWeight: 'bold',
                            cursor: 'pointer'
                        }}
                    >
                        {index + 1}: {item || 'Leer'}
                    </button>
                );
            })}
        </div>
    );
}