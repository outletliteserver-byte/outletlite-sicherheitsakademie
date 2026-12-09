#!/usr/bin/env bash
# GitHub Actions (ubuntu) helper: signed release APK when a keystore is provided,
# otherwise an installable debug APK.
set -euo pipefail
cd "$(dirname "$0")/../.."
mkdir -p release/android

KS="android/release.keystore"
if [ -f "$KS" ] && [ -n "${OLSA_KS_PASS:-}" ]; then
  if ! grep -q "OutletLite release signing" android/app/build.gradle; then
    cat >> android/app/build.gradle <<'GRADLE'

// ---- OutletLite release signing (env-driven) ----
android {
    signingConfigs {
        release {
            storeFile file(System.getenv("OLSA_KS_PATH"))
            storePassword System.getenv("OLSA_KS_PASS")
            keyAlias System.getenv("OLSA_KEY_ALIAS")
            keyPassword System.getenv("OLSA_KS_PASS")
        }
    }
    buildTypes {
        release {
            signingConfig signingConfigs.release
        }
    }
}
GRADLE
  fi
  export OLSA_KS_PATH="$PWD/$KS"
  export OLSA_KEY_ALIAS="${OLSA_KEY_ALIAS:-olsa}"
  (cd android && ./gradlew assembleRelease --no-daemon)
  cp android/app/build/outputs/apk/release/*.apk release/android/OutletLite-Sicherheitsakademie-1.0.0-Android.apk
else
  (cd android && ./gradlew assembleDebug --no-daemon)
  cp android/app/build/outputs/apk/debug/*.apk release/android/OutletLite-Sicherheitsakademie-1.0.0-Android-debug.apk
fi
