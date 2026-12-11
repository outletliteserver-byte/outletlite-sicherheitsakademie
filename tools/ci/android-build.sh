#!/usr/bin/env bash
# Runs inside the olsa-android-builder image. Expects /app = project copy,
# /out = host-mounted release directory.
set -euo pipefail

export JAVA_HOME="${JAVA_HOME:-$(dirname $(dirname $(readlink -f $(which javac))))}"
export ANDROID_SDK_ROOT=/opt/android-sdk
export ANDROID_HOME=/opt/android-sdk
export PATH="/opt/android-sdk/cmdline-tools/latest/bin:/opt/android-sdk/platform-tools:$PATH"

cd /app
echo "== npm install =="
npm install --no-audit --no-fund --loglevel=error

echo "== building web app =="
npm run build

echo "== capacitor android =="
npm install --no-save --no-audit --no-fund @capacitor/core@6 @capacitor/cli@6 @capacitor/android@6
if [ ! -f android/gradlew ]; then
  rm -rf android
  npx cap add android
fi
npx cap sync android

echo "== app icons and splash =="
if [ -f assets/icon.png ]; then
  npx --yes @capacitor/assets generate --android >/dev/null 2>&1 || echo "asset generation skipped"
fi

echo "== signing =="
mkdir -p /out/android
KS="/out/android/olsa-release.keystore"
if [ ! -f "$KS" ]; then
  keytool -genkeypair -v -keystore "$KS" -alias "${OLSA_KEY_ALIAS:-olsa}" \
    -keyalg RSA -keysize 2048 -validity 10000 \
    -storepass "${OLSA_KS_PASS}" -keypass "${OLSA_KS_PASS}" \
    -dname "CN=OutletLite, O=OutletLite, C=DE" >/dev/null 2>&1
  echo "created new release keystore"
fi
chmod 600 "$KS" || true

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

export OLSA_KS_PATH="$KS"
export OLSA_KEY_ALIAS="${OLSA_KEY_ALIAS:-olsa}"

echo "== gradle assembleRelease =="
cd android
chmod +x gradlew
./gradlew assembleRelease --no-daemon -q

APK=$(find /app/android/app/build/outputs/apk/release -name "*.apk" | head -n 1)
if [ -z "$APK" ]; then
  echo "ERROR: no APK produced" >&2
  exit 1
fi
cp "$APK" "/out/android/OutletLite-Sicherheitsakademie-1.0.0-Android.apk"
echo "APK: /out/android/OutletLite-Sicherheitsakademie-1.0.0-Android.apk"