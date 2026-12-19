import { useEffect, useState, useRef, useCallback } from 'react';

const WALK_SPEED = 240; // Pixel pro Sekunde (entspricht walkSpeed = 4f)
const RUN_SPEED = 420;  // Pixel pro Sekunde (entspricht runSpeed = 7f)

/**
 * Verwaltet die 2D-Spielerbewegung (WASD/Pfeiltasten, Shift-Sprint, diagonaler Ausgleich),
 * die Bewegungssperre (MovementLock), die Trigger-Erkennung (OnTriggerEnter2D/Exit2D)
 * sowie den Interaktionsvertrag (InteragierbarInterface: E-Taste & Enter/Escape-Abbruch).
 *
 * @param {object} options - Konfigurationsoptionen für den 2D-Raum
 * @param {{ x: number, y: number }} [options.startPos] - Startkoordinaten des Spielers
 * @param {{ width: number, height: number, padding?: number }} options.bounds - Raumgrenzen
 * @param {Array<{
 *   id: string,
 *   name: string,
 *   x: number,
 *   y: number,
 *   radius?: number,
 *   pfad?: string,
 *   kannAbbrechen?: () => boolean
 * }>} [options.objekte=[]] - Interagierbare Stationen auf der Map (entspricht InteragierbarInterface)
 * @param {boolean} [options.externalLock=false] - Externe Bewegungssperre (entspricht MovementLockBool)
 * @param {(objekt: object) => void} [options.onInteract] - Callback beim Drücken der E-Taste (entspricht Interagieren)
 * @returns {{
 *   position: { x: number, y: number },
 *   direction: { moveX: number, moveY: number },
 *   isWalking: boolean,
 *   isRunning: boolean,
 *   nahesObjekt: object | null,
 *   aktivesObjekt: object | null,
 *   istBeschaeftigt: boolean,
 *   interaktionBeenden: () => boolean
 * }} Aktueller Bewegungs-, Animations- und Interaktionszustand
 */
export function PlayerMovement({
                                   startPos = { x: 100, y: 240 },
                                   bounds = { width: 800, height: 480, padding: 20 },
                                   objekte = [],
                                   externalLock = false,
                                   onInteract
                               }) {
    const [position, setPosition] = useState(startPos);
    const [direction, setDirection] = useState({ moveX: 0, moveY: 1 });
    const [isWalking, setIsWalking] = useState(false);
    const [isRunning, setIsRunning] = useState(false);
    const [aktivesObjekt, setAktivesObjekt] = useState(null);

    // Trigger-Check (OnTriggerEnter2D / OnTriggerExit2D): Findet das Objekt in Reichweite
    const nahesObjekt =
        objekte.find((obj) => Math.hypot(position.x - obj.x, position.y - obj.y) <= (obj.radius ?? 55)) ||
        null;

    const nahesObjektRef = useRef(nahesObjekt);
    nahesObjektRef.current = nahesObjekt;

    // Entspricht InteragierbarInterface.IstBeschaeftigt & MovementLock.MovementLockBool
    const istBeschaeftigt = aktivesObjekt !== null;
    const movementLock = externalLock || istBeschaeftigt;

    /**
     * Versucht die laufende Interaktion zu beenden (entspricht VersuchWegwerfen).
     * @returns {boolean} True, wenn die Interaktion erfolgreich beendet wurde
     */
    const interaktionBeenden = useCallback(() => {
        if (!aktivesObjekt) return true;
        if (typeof aktivesObjekt.kannAbbrechen === 'function' && !aktivesObjekt.kannAbbrechen()) {
            return false;
        }
        setAktivesObjekt(null);
        return true;
    }, [aktivesObjekt]);

    useEffect(() => {
        const keys = {};
        let lastTime = performance.now();
        let frameId;

        const handleKeyDown = (e) => {
            const key = e.key.toLowerCase();

            if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
                e.preventDefault();
            }

            keys[key] = true;

            // 1. Laufende Interaktion abbrechen (Enter/Escape -> VersuchWegwerfen)
            if (aktivesObjekt !== null) {
                if (key === 'enter' || key === 'escape') {
                    interaktionBeenden();
                }
                return;
            }

            // 2. Interaktion starten per E-Taste (wenn nahInteragierbaresObjekt != null)
            if (key === 'e' && !externalLock && nahesObjektRef.current) {
                const ziel = nahesObjektRef.current;
                setAktivesObjekt(ziel);
                if (onInteract) {
                    onInteract(ziel);
                }
            }
        };

        const handleKeyUp = (e) => {
            keys[e.key.toLowerCase()] = false;
        };

        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);

        function updateLoop(now) {
            const deltaTime = (now - lastTime) / 1000;
            lastTime = now;

            if (movementLock) {
                setIsWalking(false);
                setIsRunning(false);
                frameId = requestAnimationFrame(updateLoop);
                return;
            }

            // Input auslesen (WASD oder Pfeiltasten)
            let moveX = 0;
            let moveY = 0;
            if (keys['a'] || keys['arrowleft']) moveX -= 1;
            if (keys['d'] || keys['arrowright']) moveX += 1;
            if (keys['w'] || keys['arrowup']) moveY -= 1;
            if (keys['s'] || keys['arrowdown']) moveY += 1;

            // Vektor normalisieren (.normalized in Unity)
            const length = Math.hypot(moveX, moveY);
            if (length > 0) {
                moveX /= length;
                moveY /= length;
            }

            const moving = length > 0;
            const running = moving && Boolean(keys['shift']);
            const currentSpeed = running ? RUN_SPEED : WALK_SPEED;

            setIsWalking(moving && !running);
            setIsRunning(running);
            if (moving) {
                setDirection({ moveX, moveY });
            }

            if (moving) {
                const pad = bounds.padding ?? 20;
                setPosition((prev) => ({
                    x: Math.min(bounds.width - pad, Math.max(pad, prev.x + moveX * currentSpeed * deltaTime)),
                    y: Math.min(bounds.height - pad, Math.max(pad, prev.y + moveY * currentSpeed * deltaTime))
                }));
            }

            frameId = requestAnimationFrame(updateLoop);
        }

        frameId = requestAnimationFrame(updateLoop);

        return () => {
            cancelAnimationFrame(frameId);
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
        };
    }, [bounds.width, bounds.height, bounds.padding, movementLock, externalLock, aktivesObjekt, onInteract, interaktionBeenden]);

    return {
        position,
        direction,
        isWalking,
        isRunning,
        nahesObjekt,
        aktivesObjekt,
        istBeschaeftigt,
        interaktionBeenden
    };
}