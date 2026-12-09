# CHECKPOINT — 2026-12-09 (laufend aktualisiert)

## Verified state

- **Fragen:** `content/questions/r01.json` … `r12.json` — zuletzt verifiziert **1.140 Fragen**
  (Generator `scripts/build-bank.cjs`, SELF-CHECK OK). Ausbau auf >2.000 läuft in 6 parallelen
  Autoren-Batches (Fakten in `content/facts/rNN.txt`).
- **Generator-Fix:** Multiple-Choice-Stämme enthielten zuvor unübersetzte deutsche Keywords im
  arabischen Text. Jetzt: „Fall 1 … Fall 2 …" mit den echten `ctxDe`/`ctxAr`-Kontexten.
  Verifiziert an `SK-R01-0003` und `SK-R01-0006` (rein arabischer Stamm, DE/AR-Indizes gleich).
- **Oral:** `oral-a.json` 47 + `oral-b.json` 25 = **72 verifiziert**. Das defekte `oral-c.json`
  (18 maschinell zerstörte Szenarien) wurde entfernt. Drei Autoren-Batches schreiben
  `content/oral-src/oral-c1.txt` (073–098), `oral-c2.txt` (099–125), `oral-d.txt` (126–140);
  Kompilierung über `node scripts/build-oral.cjs`.
- **Validator:** `scripts/validate-content.mjs` (Schema, IDs, DE/AR-Indexgleichheit,
  Arabic-Script, Mindestumfänge, ≤45 % Multiple, Near-Duplicate ≥0.86).
- **Sprach-Audit:** `scripts/audit-language.mjs` neu — erkennt vertauschte Sprachen, Mojibake,
  gemischtsprachige Felder.
- **Gesamt-Gate:** `scripts/test-all.mjs` — baut Fragen neu, prüft JSON/Duplikate/Arabisch,
  `tsc --noEmit`, Vite-Build, Asset-Auflösung, keine Netzwerk-APIs in Quelle und Bundle,
  ≥2.000-Fragen-Assertion.
- **App:** Domänenschicht in `app/src/` (Store, Study, TTS, Router, UI-Atome) fertig;
  Oberfläche (`src/main.tsx`, Screens, Styles) und `electron/main.cjs` werden vom
  UI-Subagenten gebaut.
- **Icons:** `build/icon.png`, `build/icon.ico`, `build/icons/*`, `assets/{icon,splash}.png`
  ohne externe Abhängigkeit erzeugt (`scripts/make-icon.cjs`).
- **Paketierung:** Windows NSIS + Linux AppImage über electron-builder; Android und Linux
  zusätzlich über Docker (`tools/build-android.ps1`, `tools/build-linux.ps1`);
  macOS/iOS über `.github/workflows/build-all.yml` (Hosted Runner).
- **Recht/Datenschutz:** `docs/PRIVACY.md`, `docs/LEGAL.md`, `docs/SECURITY.md`.
- **Git:** lokales Repository initialisiert, Baseline-Commit `ad6a160`. Legacy-Skripte nach
  `_legacy/` verschoben und von Git ausgeschlossen.

## Offen

1. 6 Fakten-Batches einsammeln → `build-bank.cjs` → `validate-content.mjs` → Nacharbeiten an
   die jeweilige Subagent-Session; Ziel >2.000 eindeutige Fragen.
2. 3 Oral-Batches einsammeln → `build-oral.cjs` → Validator; Ziel 140 Szenarien.
3. UI/Electron-Subagent: `npm run typecheck`, `npm run build`, responsive und DE/AR prüfen.
4. Distraktor-Pools je Sachgebiet von 16 auf ≥40 erweitern (Wiederholungsdichte senken).
5. Validator-Endschwellen auf 2.000 Gesamtfragen und neue Abschnittsminima setzen.
6. Pakete bauen: Windows lokal, Linux/Android via Docker, macOS/iOS via CI.
7. `release/`-Verteilung: Installer, `SHA256SUMS.txt`, Installationsanleitung, ehrlicher
   Plattformstatus (iOS/macOS benötigen macOS bzw. Apple-Konto).

## Regeln

- Nur eigene Übungsinhalte, keine IHK-Prüfungsfragen.
- ASCII-Kommas in Autorentexten (kein U+060C/U+3001), kein `|` in Oral-Feldern.
- Jede arabische Feld muss arabische Schrift enthalten; DE/AR-Antwortindizes identisch.
- Frische, unterscheidbare Kontexte (Near-Duplicate < 0.86).
- Keine kostenpflichtigen Dienste, keine Netzwerkaufrufe aus der App.

## Befehle

```
node scripts/build-bank.cjs        # Fakten -> Fragen
node scripts/build-oral.cjs        # oral-src -> Oral-JSON
node scripts/validate-content.mjs  # Inhalts-Gate
node scripts/audit-language.mjs    # Sprachintegrität
node scripts/test-all.mjs          # Gesamt-Gate (Inhalt + App + Bundle)
node scripts/build-content.mjs     # App-Daten + Manifest
npm run build                      # App-Bundle
npm run typecheck                  # TypeScript
```
