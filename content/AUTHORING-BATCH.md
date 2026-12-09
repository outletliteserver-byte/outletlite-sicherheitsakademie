# AUTHORING BATCH — rules for content expansion agents

Append new facts to ONE OR TWO existing files: `content/facts/rNN.txt`.
Never edit other files. Never run `scripts/build-bank.cjs` or `scripts/validate-content.mjs`
(the coordinator runs them centrally after all batches).

## Exact line format (the generator parses this literally)

```
@Topic|level|legal reference
German context sentence :: Arabic context sentence :: German correct statement :: Arabic correct statement
```

- A `@Topic|level|ref` line opens a block; every fact line under it inherits topic/level/ref.
- Repeat the `@Topic|level|ref` line whenever level or reference changes. Level is 1, 2 or 3.
- Fact lines have **exactly four parts separated by ` :: `** (space, two colons, space).
- No `|` anywhere except in the `@Topic|...` header.
- No line breaks inside a fact.

## Hard rules

1. **Original content only.** Never copy IHK/prüfungsfragen wording. Write fresh practice items.
2. **ASCII punctuation inside text.** Never use `،` (U+060C) or `、` (U+3001) or `|`. Use `,` and `.` only.
3. **Arabic fields must contain Arabic script** (every context sentence, every correct statement).
4. **DE and AR must say the same thing** — same legal rule, same meaning. AR is a translation, not a summary.
5. **German context** = one complete sentence describing a concrete situation (usually 50+ chars).
   Vary the opening and the nouns; do not clone sentences with one word swapped. A global
   near-duplicate scan rejects stems above 86 % token overlap.
6. **Correct statement** = the rule that answers it, 60–180 chars, legally accurate.
7. **Legal reference** must be real and apt (`§ 823 BGB`, `Art. 5 GG`, `§ 34a GewO`, `DIN VDE 0833-3`).
8. Level mix across your batch: roughly 25 % level 1, 55 % level 2, 20 % level 3.
9. Facts are paired two-by-two for multiple-answer items, so keep consecutive facts on the same
   broad topic but with clearly different situations.
10. Append only. Never delete or rewrite existing lines. Keep the file UTF-8.

## Self-check before you report

Run this from the project root (PowerShell-safe), replacing `rNN`:

```
node -e "const fs=require('fs');const f='content/facts/rNN.txt';const lines=fs.readFileSync(f,'utf8').split(/\r?\n/);let facts=0;for(const l of lines){const t=l.trim();if(!t||t.startsWith('#'))continue;if(t.startsWith('@')){if(t.split('|').length!==3)console.log('BAD HEADER: '+t);continue}facts++;const p=t.split(' :: ');if(p.length!==4)console.log('BAD LINE ('+p.length+'): '+t.slice(0,80));else if(!/[\u0600-\u06FF]/.test(p[1])||!/[\u0600-\u06FF]/.test(p[3]))console.log('NO ARABIC: '+t.slice(0,80))}console.log(f+' facts: '+facts)"
```

Expected: `facts: <previous + your additions>` and no BAD/NO ARABIC lines.

## Topic seeds (choose freely, stay inside the section)

- **r01** öffentliche Sicherheit und Ordnung, Grundrechte (Art. 1, 2, 3, 5, 8 GG), Polizei- und
  Ordnungsrecht, Gewerberecht § 34a GewO, Erlaubnis, Zuverlässigkeit, Sachkunde, Unterrichtung,
  private Befugnisse, Hausrecht, Jedermannsfestnahme, Amtsanmaßung, Versammlungsrecht.
- **r02** BGB AT: Geschäftsfähigkeit, Willenserklärung, Anfechtung, Stellvertretung, Verjährung;
  Schuldrecht: Vertrag, Pflichtverletzung, Schadensersatz, Verzug, AGB, Dienst- und Werkvertrag,
  Bürgschaft, GoA, ungerechtfertigte Bereicherung, Verbraucherschutz.
- **r03** Sachenrecht: Besitz und Eigentum, Eigentumserwerb, gutgläubiger Erwerb, Pfandrecht,
  Sicherungsübereignung, Grundpfandrechte, Fund, Verarbeitung, Verbindung, Ersitzung, Anwartschaft.
- **r04** Strafrecht: Vorsatz, Fahrlässigkeit, Kausalität, Täterschaft, Teilnahme, Versuch,
  Unterlassen, Notwehr, Notstand, Einwilligung, Schuldfähigkeit, Verbotsirrtum, Diebstahl, Raub,
  Erpressung, Betrug, Untreue, Körperverletzung, Nötigung, Bedrohung, Sachbeschädigung,
  Brandstiftung, Hehlerei, Urkundenfälschung, Hausfriedensbruch, Beleidigung, § 142 StGB.
- **r05** StPO: Vernehmung, Belehrung, Verteidigung, Beweisverwertung, Zeugen, Durchsuchung,
  Beschlagnahme, Untersuchungshaft, Strafbefehl, Hauptverhandlung, Rechtsmittel, Wiederaufnahme;
  WaffG: Bedürfnis, WBK, Waffenschein, Aufbewahrung, Transport, § 42a, Waffenverbotszone,
  Erwerb und Überlassung, Munition, Verlustanzeige, Sachkunde.
- **r06** BewachV: Anwendungsbereich, Dienstkleidung, Kennzeichen, Dienstausweis, Qualifikation,
  Haftpflicht, Veranstaltungsschutz, Geld- und Werttransporte, Leitstelle, Intervention,
  Dienstanweisung, Subunternehmer, Ordnungswidrigkeiten.
- **r07** DSGVO/BDSG: Grundsätze, Rechtsgrundlagen, Einwilligung, Betroffenenrechte, Auftrags-
  verarbeitung, Verzeichnis, DSFA, Datenschutzbeauftragter, Meldepflichten, Videoüberwachung,
  Beschäftigtendatenschutz, Drittlandtransfer, Bußgelder, Pseudonymisierung.
- **r08** Sicherheitstechnik: mechanische Sicherungen, Widerstandsklassen, Schließanlagen,
  Zutrittskontrolle, Einbruchmeldeanlage, Brandmeldeanlage, Videotechnik, Fluchtwege,
  Feuerlöscher, Rauchwarnmelder, Sicherheitskonzept, Gefährdungsanalyse, Alarmkette.
- **r09** Umgang mit Menschen: Konfliktarten, Kommunikation, Körpersprache, Distanz, Deeskalation,
  besondere Personengruppen, Eigensicherung, Nachbereitung, Stress, Hausverbot,
  Beschwerdemanagement, interkulturelle Kompetenz.
- **r10** Arbeitsschutz: ArbSchG, ArbZG, JArbSchG, MuSchG, PSA, BetrSichV, DGUV V1/V23,
  Ergonomie, Erste-Hilfe-Organisation, SGB VII, ASiG, Gefährdungsbeurteilung, Unterweisung.
- **r11** Erste Hilfe: Rettungskette, Bewusstsein, Atmung, Reanimation, AED, Blutungen, Wunden,
  Verbrennungen, Knochen, Vergiftungen, Atemnot, Herzinfarkt, Schlaganfall, Schock, Krampfanfall,
  Unterkühlung, Hitzschlag, Dokumentation.
- **r12** Berufsbild und Service: Unterrichtung, Dokumentation, Übergabe, Dienstanweisung,
  Serviceorientierung, Arbeitsrecht, AGG, BetrVG, Erscheinungsbild, Verschwiegenheit,
  Nebentätigkeit, Korruption, Behördenkontrolle.
