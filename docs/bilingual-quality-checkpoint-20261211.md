# Bilingual quality correction — working checkpoint

Status: **not accepted for publication**. This checkpoint supersedes any
earlier suggestion that mechanically inserted Arabic vowel marks constituted
linguistic review. Existing public deployments and binaries have not been
withdrawn or replaced by this change.

The existing question/oral/Unterrichtung review queue contains 2,074 records.
This is not a complete inventory of the application's interface, narration,
glossary, or other text. All 2,074 queue records remain pending in every review
dimension; coverage is not equivalent to review.

## Targeted correction

The original German source for SK-R01-0128 and SK-R01-0129 in
`content/facts/r01.txt` used “Rausschmeißer”. Its Arabic translation described
the person as “قاذف عنيف”. The scenario now describes a
`Sicherheitsmitarbeiter` / `مُوَظَّفُ أَمْنٍ`, maintaining the neck-grip
scenario. Answer indices remain `[1]` and `[0, 2]`, respectively.
The questions' answer choices and explanations, including their treatment
of physical coercion, require independent linguistic and legal review.

Official primary sources consulted:

- https://www.gesetze-im-internet.de/gg/art_2.html — bodily integrity.
- https://www.gesetze-im-internet.de/gg/art_19.html — judicial protection.
- https://www.gesetze-im-internet.de/stgb/__32.html — self-defence.

These sources do not by themselves establish that either question is fully
correct. In particular, the multiple-answer question's single reference to
Article 19(4) GG does not substantiate all propositions. Keep it pending.

## Engineering risk

`scripts/build-bank.cjs` previously overwrote curated question files when
`scripts/test-all.mjs` ran. It now checks in memory by default and only writes
candidate output to a newly created external directory. The isolated
`scripts/test-bank-safety.mjs` regression test checks this behavior. Candidate
output is not reviewed content and must not be copied over the curated bank.
The contextual regression check is `node scripts/test-security-context-regression.mjs`.

The PWA workflow on the non-deploying quality branch now checks queue
integrity and the administrative bilingual acceptance gate before deployment.
The gate requires recorded review evidence for each queue dimension and for
questions, oral, Unterrichtung, learning materials, vocabulary, UI, audio,
and rendering. It currently blocks publication: 8,304 requirements are
unresolved. Evidence records are necessary, not proof of quality, and the
gate does not replace independent expert review. This workflow change is not
active on `master` until separately merged.

## Outstanding

Complete the full content and interface inventory, contextual German/Arabic
and legal reviews, terminology database, independent review, accessibility,
audio, rendering and device tests, release gates, and final same-revision
builds. Mechanical vowel insertion is not proof of correct tashkīl.
No new installer, APK, or deployed PWA has been certified from this checkpoint.
