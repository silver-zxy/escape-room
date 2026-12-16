# Informatik-Escape-Room

React-SPA (`frontend/`) und REST-API mit SQLite (`backend/`). Voraussetzung: Node.js ab Version 22.22.

## Entwickeln

```bash
cd backend
npm install
npm run dev        # API auf http://localhost:3000

# zweites Terminal
cd frontend
npm install
npm run dev        # Seite auf http://localhost:5173, /api geht an Port 3000
```

Port und Datenbankpfad lassen sich in `backend/.env` ändern, Vorlage ist `.env.example`.
Die Datenbank entsteht beim ersten Start in `backend/data/`.

## Mit Nix

Die Flake bringt Node.js mit.

| Befehl | Wirkung |
|---|---|
| `nix run` | installiert die Pakete, startet Backend und Frontend und öffnet den Browser |
| `nix run .#test` | Backend-Tests |
| `nix run .#lint` | ESLint |
| `nix run .#server` | baut alles und startet die fertige Anwendung auf Port 3000 |
| `nix develop` | Shell mit Node.js, npm und sqlite3 |
| `nix build` | baut die fertige Anwendung nach `result/` |
| `nix flake check` | baut und testet alles |

Bei `nix run .#server` liegt die Datenbank in `~/.local/share/escape-room/`, sonst in `backend/data/`.

## Testen

```bash
npm install && npm run lint   # ESLint, im Hauptordner
cd backend && npm test
```

Bei jedem Pull Request prüft GitHub Actions Linter, Tests und Frontend-Build (`.github/workflows/ci.yml`).

## Ausliefern

`npm run build` in `frontend/`, danach `npm start` in `backend/`. Der Server liefert dann auch die Seite aus.
Basic-Auth schickt das Passwort bei jeder Anfrage unverschlüsselt mit, außerhalb von localhost also nur über HTTPS betreiben.

## API

| Methode | Pfad | Login | Body | Statuscodes |
|---|---|---|---|---|
| POST | `/api/users` | nein | `username, email, password, semester, schwierigkeitsgrad` | 201, 400, 409 |
| GET | `/api/users/me` | ja | | 200, 401 |
| POST | `/api/puzzles/aussagenlogik` | ja | `part` (knf, dnf, tautologie), `value` | 200, 400, 401 |
| POST | `/api/puzzles/praedikatenlogik` | ja | `part` (praenex, skolem), `value` | 200, 400, 401, 403 |
| POST | `/api/puzzles/unifizierung` | ja | `input` | 200, 400, 401, 403 |
| POST | `/api/puzzles/master-theorem` | ja | `formelIndex` (1–3), `answer` | 200, 400, 401 |
| POST | `/api/puzzles/trees` | ja | `puzzle: "rbt", knoten, stageIndex` oder `puzzle: "heapsort", tree, sortedList` | 200, 400, 401 |
| GET | `/api/scores` | nein | | 200 |
| POST | `/api/scores` | ja | | 201, 401, 403, 409 |

Login heißt `Authorization: Basic base64(name:passwort)`. Fehler kommen als `{ "error": "…" }`, unbekannte Routen mit 404.
Eine falsche Rätselantwort ist kein Fehler, sondern 200 mit `{ "valid": false, "message": "…" }`.
Jede Rätselantwort enthält außerdem den aktuellen `spielstand`.

403 gibt es bei den Rätseln, solange das Vorgängerrätsel offen ist (Aussagenlogik → Prädikatenlogik → Unifizierung),
und bei `/api/scores`, solange nicht alle sechs gelöst sind.

Schwierigkeitsgrad: „leicht“ zeigt den Lernzettel direkt am Rätsel, „mittel“ begründet falsche Antworten,
„schwer“ meldet nur, dass die Antwort falsch ist.

Die Spielzeit läuft ab der Registrierung bis zum letzten gelösten Rätsel und wird vom Server berechnet.

## Aufbau

```
backend/src/
  routes.js        alle neun Endpoints
  controllers/     Anfrage prüfen, Antwort bauen
  puzzles/         Lösungen und Prüfung je Rätsel, spielstand.js für Fortschritt und Sperren
  lib/logic.js     Formelparser, KNF/DNF, Vergleich von Pränexformen
  db/              Schema und SQL
frontend/src/
  pages/           eine Datei pro Unterseite
  components/      Formelfeld, Baum, Rätselrahmen, Layout
  services/api.js  alle API-Aufrufe
  data/            Stationen und Vorlesungsnotizen
```

## Mitarbeiten

Auf `master` kommt nichts direkt. Für jede Änderung:

1. `git switch master && git pull`
2. `git switch -c mein-thema`
3. Ändern, committen und mit `git push -u origin mein-thema` hochladen
4. Pull Request öffnen und mergen, sobald `lint`, `test` und `build` grün sind
