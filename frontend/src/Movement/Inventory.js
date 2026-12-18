import { useEffect, useState } from 'react';

export const INVENTAR_SLOTS = 3;

/**
 * Verwaltet das 3-Slot-Inventar des Spielers (inklusive Tastenwahl 1-3)
 * analog zu SpielerInventory.cs in Unity.
 *
 * @returns {{
 *   items: Array<string | null>,
 *   ausgewaehlterSlotIndex: number,
 *   kannSlotBenutztWerden: boolean,
 *   ausgewaehltesItem: string | null,
 *   slotAuswaehlen: (index: number, itemKannBenutztWerden?: boolean) => void,
 *   benutzeAusgewaehltesItem: () => string | null,
 *   itemHinzufuegen: (itemName: string) => boolean,
 *   itemEntfernen: (itemName: string) => boolean,
 *   hatItem: (itemName: string) => boolean
 * }} Inventarzustand und Steuerungsmethoden
 */
export function Inventory() {
    const [items, setItems] = useState([null, null, null]);
    const [ausgewaehlterSlotIndex, setAusgewaehlterSlotIndex] = useState(0);
    const [kannSlotBenutztWerden, setKannSlotBenutztWerden] = useState(false);

    /**
     * Wählt einen der 3 Inventar-Slots aus.
     * @param {number} index - Slot-Index (0 bis 2)
     * @param {boolean} [itemKannBenutztWerden=true] - Ob das Item aktiviert wird
     */
    function slotAuswaehlen(index, itemKannBenutztWerden = true) {
        if (index < 0 || index >= INVENTAR_SLOTS) return;
        setAusgewaehlterSlotIndex(index);
        setKannSlotBenutztWerden(itemKannBenutztWerden && Boolean(items[index]));
    }

    // Tasten 1, 2, 3 zum Slot-Wechsel (wie Alpha1/2/3 in Unity)
    useEffect(() => {
        function handleKeyDown(e) {
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
            if (e.key === '1') slotAuswaehlen(0, true);
            if (e.key === '2') slotAuswaehlen(1, true);
            if (e.key === '3') slotAuswaehlen(2, true);
        }

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    });

    /**
     * Verbraucht die Benutzungsbereitschaft des ausgewählten Items und gibt dessen Namen zurück.
     * @returns {string | null} Name des benutzten Items oder null
     */
    function benutzeAusgewaehltesItem() {
        if (!kannSlotBenutztWerden) return null;
        setKannSlotBenutztWerden(false);
        return items[ausgewaehlterSlotIndex];
    }

    /**
     * Fügt ein Item zuerst in den ausgewählten oder sonst in den nächsten freien Slot ein.
     * @param {string} itemName - Name des Items
     * @returns {boolean} True, wenn ein freier Slot gefunden wurde
     */
    function itemHinzufuegen(itemName) {
        if (!itemName) return false;

        if (!items[ausgewaehlterSlotIndex]) {
            setItems(items.with(ausgewaehlterSlotIndex, itemName));
            return true;
        }

        const freierIndex = items.findIndex((slot) => !slot);
        if (freierIndex !== -1) {
            setItems(items.with(freierIndex, itemName));
            return true;
        }

        return false;
    }

    /**
     * Entfernt das angegebene Item (Groß-/Kleinschreibung ignoriert) aus dem Inventar.
     * @param {string} itemName - Name des zu entfernenden Items
     * @returns {boolean} True, wenn das Item entfernt wurde
     */
    function itemEntfernen(itemName) {
        if (!itemName) return false;
        const ziel = itemName.toLowerCase();

        if (items[ausgewaehlterSlotIndex]?.toLowerCase() === ziel) {
            setItems(items.with(ausgewaehlterSlotIndex, null));
            setKannSlotBenutztWerden(false);
            return true;
        }

        const fundIndex = items.findIndex((slot) => slot?.toLowerCase() === ziel);
        if (fundIndex !== -1) {
            setItems(items.with(fundIndex, null));
            if (fundIndex === ausgewaehlterSlotIndex) {
                setKannSlotBenutztWerden(false);
            }
            return true;
        }

        return false;
    }

    /**
     * Prüft, ob ein bestimmtes Item im Inventar vorhanden ist.
     * @param {string} itemName - Gesuchter Item-Name
     * @returns {boolean} True, wenn das Item im Inventar liegt
     */
    function hatItem(itemName) {
        if (!itemName) return false;
        const ziel = itemName.toLowerCase();
        return items.some((slot) => slot?.toLowerCase() === ziel);
    }

    return {
        items,
        ausgewaehlterSlotIndex,
        kannSlotBenutztWerden,
        ausgewaehltesItem: items[ausgewaehlterSlotIndex],
        slotAuswaehlen,
        benutzeAusgewaehltesItem,
        itemHinzufuegen,
        itemEntfernen,
        hatItem
    };
}