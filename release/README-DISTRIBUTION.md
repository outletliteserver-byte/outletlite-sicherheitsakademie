# Installation und Verteilung

Alle Pakete sind eigenständig, offline und ohne Konto nutzbar.
Der Lernfortschritt bleibt lokal auf dem Gerät.

## Windows

1. `OutletLite-Sicherheitsakademie-1.0.0-Windows-x64.exe` starten.
2. SmartScreen-Hinweis: „Weitere Informationen“ → „Trotzdem ausführen“
   (das Paket ist nicht mit einem kostenpflichtigen Codesignatur-Zertifikat signiert).
3. Installation wählen, danach Startmenü-/Desktop-Verknüpfung nutzen.

## Linux

1. `OutletLite-Sicherheitsakademie-1.0.0-Linux-x86_64.AppImage` ausführbar machen:
   `chmod +x OutletLite-Sicherheitsakademie-1.0.0-Linux-x86_64.AppImage`
2. Starten: `./OutletLite-Sicherheitsakademie-1.0.0-Linux-x86_64.AppImage`
3. Falls FUSE fehlt: `./…AppImage --appimage-extract-and-run`

## Android

1. `OutletLite-Sicherheitsakademie-1.0.0-Android.apk` auf das Gerät übertragen.
2. „Unbekannte Quellen“ bzw. „Dieses Mal zulassen“ für den Dateimanager erlauben.
3. APK antippen und installieren.
   Die App ist mit einem eigenen Release-Schlüssel signiert; Updates müssen mit demselben
   Schlüssel gebaut werden (`release/android/olsa-release.keystore` aufbewahren).

## macOS

1. `OutletLite-Sicherheitsakademie-1.0.0-macOS-*.dmg` öffnen, App in „Programme“ ziehen.
2. Beim ersten Start: Rechtsklick → „Öffnen“ (unnotarisiertes Build).
   Für eine notarisierte Verteilung ist ein Apple-Developer-Konto nötig.

## iOS

Die iOS-App wird über Xcode/TestFlight verteilt. Dafür sind ein Apple-Developer-Konto,
ein Signaturzertifikat und ein Provisioning-Profil erforderlich. Das Projekt liegt unter
`ios/App`; der Build läuft über `.github/workflows/build-all.yml` (Job `ios`).

## Prüfsummen

`SHA256SUMS.txt` enthält die Prüfsummen aller Pakete:

```
sha256sum -c SHA256SUMS.txt        # Linux/macOS
Get-FileHash <Datei> -Algorithm SHA256   # Windows
```

## Systemvoraussetzungen

| Plattform | Mindestanforderung |
|-----------|--------------------|
| Windows   | Windows 10 64-bit |
| Linux     | glibc 2.31, x86_64, FUSE optional |
| Android   | Android 7.0 (API 24) oder neuer |
| macOS     | macOS 11 oder neuer |
| iOS       | iOS 14 oder neuer |

## Support

Fragen und Fehlerberichte über die Kontaktadresse auf https://outletlite.com.
