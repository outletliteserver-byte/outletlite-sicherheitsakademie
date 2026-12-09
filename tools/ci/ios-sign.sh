#!/usr/bin/env bash
# Signs the Capacitor iOS archive with a .p12 certificate and exports an IPA.
# Required secrets: APPLE_CERTIFICATE_BASE64, APPLE_CERTIFICATE_PASSWORD,
# KEYCHAIN_PASSWORD, plus a provisioning profile installed on the runner.
set -euo pipefail
cd "$(dirname "$0")/../.."
mkdir -p release/ios

CERT_PATH="$RUNNER_TEMP/cert.p12"
KEYCHAIN="$RUNNER_TEMP/app.keychain-db"
echo "$APPLE_CERTIFICATE_BASE64" | base64 -d > "$CERT_PATH"

security create-keychain -p "$KEYCHAIN_PASSWORD" "$KEYCHAIN"
security set-keychain-settings -lut 21600 "$KEYCHAIN"
security unlock-keychain -p "$KEYCHAIN_PASSWORD" "$KEYCHAIN"
security import "$CERT_PATH" -P "$APPLE_CERTIFICATE_PASSWORD" -A -t cert -f pkcs12 -k "$KEYCHAIN"
security list-keychain -d user -s "$KEYCHAIN"
security set-key-partition-list -S apple-tool:,apple: -k "$KEYCHAIN_PASSWORD" "$KEYCHAIN"

cd ios/App
xcodebuild -workspace App.xcworkspace -scheme App -configuration Release \
  -sdk iphoneos -archivePath "$PWD/build/App.xcarchive" archive \
  -allowProvisioningUpdates

cat > "$RUNNER_TEMP/exportOptions.plist" <<'PLIST'
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>method</key><string>app-store-connect</string>
  <key>signingStyle</key><string>automatic</string>
  <key>stripSwiftSymbols</key><true/>
  <key>compileBitcode</key><false/>
</dict>
</plist>
PLIST

xcodebuild -exportArchive \
  -archivePath "$PWD/build/App.xcarchive" \
  -exportPath "$PWD/build/export" \
  -exportOptionsPlist "$RUNNER_TEMP/exportOptions.plist" \
  -allowProvisioningUpdates

find "$PWD/build/export" -name "*.ipa" -exec cp {} ../../../release/ios/ \;
ls -l ../../../release/ios
