# Sicherheits- und Datenschutzprüfung

Stand: Version 1.0.0 · Dezember 2026 · gilt für Windows, Linux, Android, iOS, macOS.

Die App ist eine **rein lokale Offline-Anwendung**. Diese Checkliste dokumentiert die
technischen Maßnahmen und die Prüfungen, mit denen sie belegt wurden.

## 1. Netzwerk

| Prüfung | Maßnahme | Nachweis |
|---|---|---|
| Keine Netzwerkaufrufe im Quellcode | Kein `fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, `sendBeacon` | `scripts/test-all.mjs` → „security: no network APIs in app source" |
| Keine Netzwerkaufrufe im Bundle | gleicher Scan über alle `dist/assets/*.js` | `scripts/test-all.mjs` → „security: bundle contains no runtime network APIs" |
| Desktop-CSP | `default-src 'self'; connect-src 'none'; object-src 'none'; frame-src 'none'` | `electron/main.cjs` (`onHeadersReceived`) |
| Keine externen Ressourcen | keine Webfonts, CDNs, Bilder oder Skripte von Dritten; alle Assets im Paket | `vite.config.ts` (`base: './'`), Bundle-Prüfung |
| Navigation gesperrt | `will-navigate` und `setWindowOpenHandler` blockieren alles außer der App selbst | `electron/main.cjs` |
| Android | `androidScheme: https`, `allowMixedContent: false`, `webContentsDebuggingEnabled: false` | `capacitor.config.json` |

## 2. Electron-Härtung

- `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true`.
- Kein Preload mit Node-Zugriff; die App hat keinen Zugriff auf Dateisystem oder IPC.
- `webSecurity` bleibt aktiv (nicht deaktiviert).
- Nur ein Fenster, Single-Instance-Lock.
- Menü auf Minimum reduziert (Beenden, Zoom), keine Entwicklerwerkzeuge im Release.

## 3. Datenspeicherung

- Lernfortschritt ausschließlich in `localStorage` unter dem Schlüssel `olsa.state.v1`.
- Keine Konten, keine Cloud, keine Synchronisierung, keine Telemetrie, keine Werbung.
- Import einer Fortschrittsdatei wird vor der Übernahme validiert (Version, Struktur,
  Typen, Wertebereiche) und erst nach ausdrücklicher Bestätigung angewendet.
- „Fortschritt zurücksetzen" verlangt eine eingetippte Bestätigung.
- Deinstallation bzw. Zurücksetzen entfernt alle Daten.

## 4. Inhaltliche Integrität

- `scripts/validate-content.mjs`: Schema, Pflichtfelder, ID-Formate, eindeutige IDs,
  Antwortindizes DE/AR identisch, Arabic-Script in allen arabischen Feldern,
  Mindestumfang je Sachgebiet, Multiple-Choice-Anteil ≤ 45 %, Near-Duplicate-Scan.
- `scripts/audit-language.mjs`: erkennt vertauschte Sprachen, Mojibake und
  gemischtsprachige Felder (der frühere oral-b-Defekt).
- `scripts/test-all.mjs`: baut den Fragenbestand neu, prüft JSON, Duplikate,
  arabische Felder und den Produktions-Build.

## 5. Rechte und Rechtstexte

- Alle Fragen und Fallszenarien sind eigene Lerninhalte, keine IHK-Prüfungsfragen.
- Keine behauptete Verbindung zur IHK oder einer Kammer (`docs/LEGAL.md`).
- Keine Rechtsberatung; Quellenangaben zu GewO, BGB, StGB, StPO, WaffG, DSGVO/BDSG,
  ArbSchG, ArbZG, BewachV, DGUV und DIN.
- Datenschutzerklärung und Offline-Garantie: `docs/PRIVACY.md`.

## 6. Lieferkette

- Nur freie, quelloffene Abhängigkeiten (React, Vite, TypeScript, Electron,
  electron-builder). Keine kostenpflichtigen Dienste, keine bezahlten APIs.
- `package-lock.json` fixiert die aufgelösten Versionen.
- Release-Pakete werden mit SHA-256-Prüfsummen ausgeliefert (`release/SHA256SUMS.txt`).
- Der Android-Release-Schlüssel liegt außerhalb des Quellbaums
  (`release/android/olsa-release.keystore`) und ist von Git ausgeschlossen.

## 7. Bekannte Einschränkungen

- Die Pakete sind **nicht mit einem kostenpflichtigen Zertifikat signiert**
  (Windows SmartScreen, macOS Gatekeeper). Signatur würde kostenpflichtige
  Zertifikate bzw. ein Apple-Developer-Konto erfordern und ist bewusst nicht Teil
  dieser Auslieferung.
- Die iOS-Verteilung über den App Store erfordert ein Apple-Developer-Konto.

## 8. Prüfbefehle

```
node scripts/test-all.mjs          # vollständige Prüfung
node scripts/validate-content.mjs  # Inhalte
node scripts/audit-language.mjs    # Sprachintegrität
npm run typecheck                  # TypeScript
npm run build                      # Produktions-Bundle
```
