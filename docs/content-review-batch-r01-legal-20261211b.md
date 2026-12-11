# Legal reference follow-up batch r01 — 2026-12-11

## Fixes

The German references of these items had already been corrected in commits
`9da2504` and `326eeeb`; the Arabic explanation tail still carried the old
reference. All tails now equal `de.ref`:

| Item | Old Arabic tail | New tail |
|---|---|---|
| `SK-R01-0047` | § 34a Abs. 1a GewO | § 11 Abs. 6 BewachV |
| `SK-R01-0058` | § 34a Abs. 1 Nr. 3 GewO | § 34a Abs. 1 Nr. 4 GewO |
| `SK-R01-0059` | § 34a Abs. 1 GewO | § 34a Abs. 1 GewO; § 16 BewachV |
| `SK-R01-0064` | § 35 GewO | § 34a Abs. 4 GewO |
| `SK-R01-0110` | § 34a GewO | § 201a StGB; Art. 2 Abs. 1, Art. 1 Abs. 1 GG |
| `SK-R01-0112` | § 34a GewO | Art. 6 Abs. 1 DSGVO; § 4 BDSG |
| `SK-R01-0113` | § 34a GewO | § 240 StGB |
| `SK-R01-0146` | § 34a Abs. 5 GewO | § 34a Abs. 1a GewO; § 16 BewachV |
| `SK-R01-0148` | § 34a Abs. 5 GewO | § 34a Abs. 4 GewO |
| `SK-R01-0149` | § 34a Abs. 5 GewO | § 34a Abs. 1a GewO |
| `SK-R01-0160` | § 34 StGB | § 32 StGB |

Additionally `SK-R01-0164` was checked against § 127 StPO: a private guard
may only act under Abs. 1 (Jedermann-Festnahme); the ref and the German and
Arabic explanation tails said Abs. 2. Corrected to Abs. 1.

## Verification

- The replacement required the exact old tail to be present; otherwise the
  script aborted.
- After the change every Arabic tail was re-extracted and compared with
  `de.ref`; only the eleven rows above plus `SK-R01-0164` had differed.
- `node scripts/build-content.mjs` and `node scripts/validate-content.mjs`
  run clean (`problems: 0`).

## Limits

Statutory text was checked against gesetze-im-internet.de in the earlier
batch. This follow-up only aligns already-decided references; it is not a
fresh full review of the items and not a lawyer certification.
