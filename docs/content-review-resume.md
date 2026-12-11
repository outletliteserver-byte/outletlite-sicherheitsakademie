# Content review — resumable checkpoint

## Scope and evidence

- Queue: `content/review-queue.json`; verify with `node scripts/test-review-queue.mjs`.
- Queue inventory: 2,054 Sachkunde written, 144 Sachkunde oral, 44 Unterrichtung written.
- As of this checkpoint, `SK-R01-0004` has an assistant legal source check and
  correction. Its Arabic translation, diacritics and educational quality remain
  pending independent review. Evidence: `docs/content-review-batch-r01-20261211.md`.
- `u03-005` and `u04-005` have prior partial statutory checks and corrections:
  `docs/content-review-20261211.md`. All their full review dimensions remain pending.
- `SK-R01-0001` through `SK-R01-0050` received a German legal triage, not a
  complete review. Findings and corrections to `SK-R01-0020` and
  `SK-R01-0021` are recorded in `docs/content-review-batch-r01-0001-0050.md`.
  Their full review dimensions remain pending.
- Every other item remains pending. No expert certification is recorded.

## Resume precisely

1. Continue Sachkunde written `content/questions/r01.json`: resolve the
   findings in `docs/content-review-batch-r01-0001-0050.md` and complete the
   still-pending full reviews for those items, then continue at `SK-R01-0051`.
   Use the subject and stable ID in each queue record.
2. Verify the legal proposition and distractors against authoritative sources.
   Document sources, findings, reviewer identity and date; record independent
   translation, vocalization and educational reviews separately.
3. If an item changes, preserve its ID and update its bundled data, its queue
   `contentSha256` and its review evidence. Re-review previously accepted
   dimensions affected by the change; never copy approval between items.
4. Run `node scripts/test-review-queue.mjs`, the relevant batch regression test
   and `node scripts/validate-content.mjs` before checkpointing.
5. Continue to the next item and subject; separately complete Unterrichtung
   lessons, checks and oral material against BewachV § 7 and Anlage 2.

The validator reported **438 missing-mark warnings** at this checkpoint. It
tests for some marks, not complete or correct vocalization; the queue's pending
Arabic reviews are not limited to those warnings.

Existing Android and Windows candidate installers predate this content
checkpoint and are not final deliverables. Do not rebuild or overwrite the
existing releases until the content and acceptance gates are met.
