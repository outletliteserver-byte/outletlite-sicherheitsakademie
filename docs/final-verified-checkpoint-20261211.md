# Sicherheitsakademie — Final Verified Checkpoint (2026-12-11)

## Verified commit (provenance)
- Repo: `outletliteserver-byte/outletlite-sicherheitsakademie` (`master`)
- Final verified commit: `b93739b` (pushed). Prior verified commits in same chain: `b129126`, `eee835a`, `68d622f`, `d76eed5`, `6ce92ca`, `432b2d1`.
- Working tree: clean at checkpoint time. No untracked production changes left behind (repository-identity scripts preserved/committed).

## Gates / evidence (local, free)
- `node scripts/validate-content.mjs` → 0 problems, 0 warnings (2074 entries).
- `node scripts/test-all.mjs` → 18/18 PASS.
- Targeted PASS: `test-review-queue.mjs` (2074 hash-bound), `test-diacritics-r01-20261211.mjs`, `test-legal-refs-20261211.mjs`, `test-legal-corrections-20261211b.mjs`, `test-unterrichtung-law.mjs`, `test-unterrichtung-coverage.mjs`.
- Content bundle: 1855 questions, 144 oral, 75 Unterrichtung. Arabic vocalization applied mechanically with text-identity guard (not linguistic/legal certification).

## Final artifacts (rebuilt from clean committed state)
- Windows (unsigned): `release/OutletLite-Sicherheitsakademie-1.0.0-Windows-Setup-x64.exe` (82,756,458 bytes)
  - SHA256: `26B7B70D82B0AC4DD18121CE92120A280E28FEC66899C7A0B2392FD183C9DB2D`
- Android (signed, existing keystore preserved): `release/android/OutletLite-Sicherheitsakademie-1.0.0-Android.apk` (4,126,786 bytes)
  - SHA256: `2C3F8FB0BB186ADC268BC1628335DE6C0EFA403BE89DC6C0EC0397376A4D1B2D`
- Checksums recorded in `release/SHA256SUMS.txt`.

## Signing / recovery assets preserved (untouched)
- `release/android/olsa-release.keystore` (kept; gitignored)
- `release/android/.keystore-pass` (kept; gitignored)
- Pre-fix backup artifacts preserved in `release/backup-pre-b129126/` (local).

## PWA / CI
- Public PWA URL: https://outletliteserver-byte.github.io/outletlite-sicherheitsakademie/ (HTTP 200). Manifest + SW served (200).
- GitHub Actions latest Deploy PWA (GitHub Pages) runs: success (verified via `gh run list`).
- Root cause fixed: Pages was configured as legacy `gh-pages` branch; switched to workflow build type via GitHub API. `build-all.yml` hardened for workflow validation (secrets-if via env) and remains tag/workflow_dispatch only.

## Genuine external blockers (not completed/claimed)
- No macOS/Xcode/Apple Developer account: native iOS/iPadOS build/signing/TestFlight/App Store not executable.
- No Safari/iPhone/iPad device/runtime: PWA install/offline/audio/exam/progress not runtime-verified on iOS Safari.
- No Android device/emulator: APK not install/runtime-verified on device.
- No human legal review; no certified Arabic linguistic/diacritics review (mechanical only).
- DIHK partial-credit formula/weighting remains provisional (no official formula retrieved).
- Windows installer unsigned (no code-signing cert).
