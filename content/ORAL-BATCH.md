# ORAL BATCH — source format for the oral exam trainer

The oral scenarios are authored as pipe-delimited source files in `content/oral-src/`
and compiled by `node scripts/build-oral.cjs` into `content/oral/*.json`.

## File format

```
@file|oral-c1.json|73
r01|3|§ 34a GewO; WaffG|situation DE|situation AR|question DE|question AR|e1 DE|e1 AR|e2 DE|e2 AR|e3 DE|e3 AR|e4 DE|e4 AR|c1 DE|c1 AR|c2 DE|c2 AR
```

- Header line sets output file and the **first id number** (ids increment per scenario, `MO-ORA-###`).
- Exactly **19 fields** per scenario line, separated by a single `|`:
  `section | level | ref | situationDe | situationAr | questionDe | questionAr | e1De | e1Ar | e2De | e2Ar | e3De | e3Ar | e4De | e4Ar | c1De | c1Ar | c2De | c2Ar`
- `section` must be `r01`…`r12`. `level` is `1`, `2` or `3`.
- `situationDe` is a concrete scene, at least 40 characters (aim 120–260).
- `questionDe` is the examiner's question.
- `e1..e4` are four expected answer points (each 40–180 chars, factual and specific).
- `c1..c2` are two assessment criteria ("Erkennt …", "Nennt …").
- Arabic fields are faithful translations, never summaries, and must contain Arabic script.

## Hard rules

1. Original practice scenarios. Never reproduce official IHK/prüfungsfragen.
2. No `|` inside any field. ASCII commas and periods only — never `،` (U+060C) or `、` (U+3001).
3. German must be correct, natural examiner German; Arabic must be correct Modern Standard Arabic.
4. Each scenario is self-contained: an examiner could read the situation and question aloud.
5. Do not edit existing `content/oral/*.json` or any other file. Only create your assigned source file.
6. Do not run `build-oral.cjs` or `validate-content.mjs`; the coordinator compiles centrally.
7. Legal references must be real (`§ 34a GewO`, `Art. 5 GG`, `§ 127 StPO`, `DGUV Vorschrift 1`).

## Self-check

```
node -e "const fs=require('fs');const f='content/oral-src/FILE.txt';const L=fs.readFileSync(f,'utf8').split(/\r?\n/);let n=0;for(const l of L){const t=l.trim();if(!t||t.startsWith('#')||t.startsWith('@'))continue;n++;const p=t.split('|');if(p.length!==19)console.log('BAD('+p.length+'): '+t.slice(0,60));else{const ar=[p[4],p[6],p[8],p[10],p[12],p[14],p[16],p[18]];if(ar.some((x)=>!/[\u0600-\u06FF]/.test(x)))console.log('NO AR: '+t.slice(0,60));if(p[3].length<40)console.log('SHORT: '+t.slice(0,60))}}console.log('scenarios: '+n)"
```
