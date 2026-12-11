#Requires -Version 5.1
# Builds the signed Android APK inside Docker so the host needs no JDK/SDK.
$ErrorActionPreference = 'Stop'
$proj = (Get-Location).Path -replace '\\', '/'
$release = "$proj/release"
New-Item -ItemType Directory -Force -Path "$release/android" | Out-Null

# persistent signing password (generated once, kept out of the app bundle)
$passFile = "$release/android/.keystore-pass"
if (-not (Test-Path $passFile)) {
  $bytes = New-Object byte[] 24
  [System.Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
  ($bytes | ForEach-Object { $_.ToString('x2') }) -join '' | Set-Content -NoNewline -Encoding ascii $passFile
  Write-Host "Generated new Android signing password: release/android/.keystore-pass"
}
$ksPass = Get-Content -Raw $passFile

Write-Host "== building android builder image (cached) =="
docker build -q -t olsa-android-builder -f tools/docker/Dockerfile.android . | Out-Null

Write-Host "== running Android release build =="
docker run --rm `
  -e "OLSA_KS_PASS=$ksPass" `
  -e "OLSA_KEY_ALIAS=olsa" `
  -v "${proj}:/src:ro" `
  -v "${release}:/out" `
  olsa-android-builder `
  bash -c "cp -a /src/. /app/ && rm -rf /app/node_modules /app/release && bash /app/tools/ci/android-build.sh"

if ($LASTEXITCODE -ne 0) { throw "Android build failed with exit code $LASTEXITCODE" }
Get-ChildItem "$release/android" -Filter *.apk | Select-Object Name, Length

