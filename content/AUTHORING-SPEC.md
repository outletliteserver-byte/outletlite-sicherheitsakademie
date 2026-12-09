# OutletLite Sicherheitsakademie — Content Authoring Spec v1

Target: German-Arabic study app for **Unterrichtung** and **Sachkundeprüfung §34a GewO**
(German private security trade). All legal statements must be accurate under current German
federal law (GewO, BewachV, BGB, StGB, StPO, DSGVO/BDSG, ArbSchG, DGUV, StVO).

## File format

One JSON array per section file: `content/questions/<section>.json`.

```json
[
  {
    "id": "SK-R01-0001",
    "section": "r01",
    "topic": "Gewerberecht",
    "level": 1,
    "type": "single",
    "de": {
      "q": "Frage auf Deutsch?",
      "options": ["A", "B", "C", "D"],
      "correct": [1],
      "explanation": "Begründung auf Deutsch, 1-3 Sätze.",
      "ref": "§ 34a Abs. 1 GewO"
    },
    "ar": {
      "q": "السؤال بالعربية؟",
      "options": ["أ", "ب", "ج", "د"],
      "explanation": "الشرح بالعربية، جملة إلى ثلاث جمل."
    }
  }
]
```

### Hard rules

1. `id` unique, format `SK-<SECTION>-<4 digits>`, sequential from 0001, no gaps required.
2. `section` equals the file name.
3. `type` is `"single"` (exactly one correct) or `"multiple"` (two or three correct).
   Keep **25–40 %** of a section `"multiple"`: since 1 July 2025 the real IHK written test has
   82 tasks, 1–2 correct answers each, partial credit, 120 minutes, pass at 60 of 120 points.
4. `de.options` has exactly **4** entries. `correct` indexes are 0-based and ascending.
5. `ar.options` has exactly 4 entries and is a faithful translation **in the same order**
   as `de.options`, so the same `correct` indexes apply.
6. `de.level` in {1,2,3}: 1 = basic, 2 = exam-typical, 3 = advanced/tricky.
7. `de.ref` cites the exact norm, e.g. `"§ 859 BGB"`, `"§ 32 StGB"`, `"Art. 6 Abs. 1 DSGVO"`,
   `"§ 15 BewachV"`. Omit `ref` only for non-legal (behavioural, technical, first-aid) items.
8. Every question must be **substantively distinct**. No paraphrases of the same fact.
   If you produce a near-duplicate, replace it with a different fact.
9. No option may be trivially absurd unless that is the pedagogic point; all distractors must
   be plausible for an exam candidate.
10. German must be correct, natural and free of translationese. Arabic must be Modern Standard
    Arabic, correct and complete — never leave Arabic empty, never Mix German into the Arabic
    question or explanation except unavoidable proper nouns and paragraph symbols.
11. Do not invent statistics, court case numbers, or penalties not grounded in the cited norm.
12. Never state that the app itself is an official IHK product.

### Writing style

- Question stems: short, concrete, one sentence plus at most one context clause.
- Prefer applied scenarios ("Ein Wachmann sieht ... Welche Maßnahme ist zulässig?") over
  pure recall for level 2 and 3.
- Explanations teach the rule and, where useful, name the consequence of getting it wrong.

## Coverage

Sections and minimum counts:

| section | Thema | min |
|---|---|---|
| r01 | Recht der öffentlichen Sicherheit und Ordnung, Gewerberecht | 110 |
| r02 | BGB Allgemeiner Teil und Schuldrecht | 120 |
| r03 | Sachenrecht: Besitz, Eigentum, Pfand, Selbsthilfe | 80 |
| r04 | Strafrecht (StGB) | 120 |
| r05 | Strafverfahrensrecht und Umgang mit Waffen | 80 |
| r06 | Bewachungsverordnung und besondere Vorschriften | 100 |
| r07 | Datenschutz (DSGVO/BDSG) | 70 |
| r08 | Sicherheitstechnik | 90 |
| r09 | Deeskalation, Kommunikation, Konfliktpsychologie | 90 |
| r10 | Arbeitsschutz, UVV, Brandschutz | 80 |
| r11 | Erste Hilfe und Notfallmanagement | 70 |
| r12 | Berufsbild, Unterrichtung, Dokumentation, Service | 60 |

## Oral exam file format

`content/oral/<section>.json`:

```json
[
  {
    "id": "MO-R01-001",
    "section": "r01",
    "situation": "Deutsch: kurze Fallsituation (2-4 Sätze).",
    "situationAr": "العربية: نفس الحالة.",
    "question": "Deutsch: Prüfungsfrage.",
    "questionAr": "العربية: السؤال.",
    "expected": ["Deutsch: erwarteter Lösungsbaustein 1", "..."],
    "expectedAr": ["العربية: عنصر الحل 1", "..."],
    "criteria": ["Deutsch: Bewertungskriterium"],
    "criteriaAr": ["العربية: معيار التقييم"],
    "ref": "§ 32 StGB",
    "level": 2
  }
]
```

Each scenario must be a distinct operational situation (not a rewritten written question).
