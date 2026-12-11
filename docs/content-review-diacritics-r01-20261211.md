# Diacritics batch r01 — 2026-12-11

## Scope

The 38 `r01` written items whose Arabic content carried no harakat at all:

`0007, 0032, 0034, 0037, 0043, 0044, 0050, 0052, 0056, 0062, 0068, 0070,
0073, 0082, 0085, 0086, 0088, 0092, 0094, 0100, 0103, 0104, 0106, 0109,
0112, 0116, 0139, 0140, 0152, 0154, 0157, 0164, 0166, 0170, 0176, 0178,
0182, 0187` (SK-R01-…).

Question, all four options and the explanation were fully vocalized.

## Method and guard

- Vocalization was written field by field and then checked mechanically:
  after removing all harakat and tatweel, every field had to equal the
  previous text character for character. Any wording drift aborted the
  write, so no sentence was reworded, shortened or expanded.
- Exception, deliberate and separately declared: `SK-R01-0056` and
  `SK-R01-0164` Arabic explanation tails were aligned to their corrected
  legal references (see below).
- The two Latin reference corrections already committed for
  `SK-R01-0056` (`§ 34a Abs. 1 Nr. 4 GewO`) and `SK-R01-0164`
  (`§ 127 Abs. 1 StPO`) were replicated in the Arabic explanation text.

## Result

`node scripts/validate-content.mjs`: `problems: 0`, warnings drop from 431
to 393; the `r01` section now has zero missing-diacritics warnings.

## Limits

- This is assistant-produced vocalization checked for text identity, not a
  certified linguistic review. Translation and educational quality remain
  `PENDING` in the review queue.
- 249 written and 144 oral warnings remain in the other sections; this
  document claims nothing about them.
- The validator only proves presence of harakat, not grammatical
  correctness of every vowel.
