#Requires -Version 5.1
# Builds the Linux AppImage inside Docker (electron-builder cannot target Linux natively on Windows).
$ErrorActionPreference = 'Stop'
$proj = (Get-Location).Path -replace '\\', '/'
$release = "$proj/release"
New-Item -ItemType Directory -Force -Path "$release/linux" | Out-Null

Write-Host "== building linux builder image (cached) =="
docker build -q -t olsa-linux-builder -f tools/docker/Dockerfile.linux . | Out-Null

Write-Host "== running Linux AppImage build =="
docker run --rm `
  -v "${proj}:/src:ro" `
  -v "${release}:/out" `
  olsa-linux-builder `
  bash -c "cp -a /src /app && rm -rf /app/node_modules /app/release && bash /app/tools/ci/linux-build.sh"

if ($LASTEXITCODE -ne 0) { throw "Linux build failed with exit code $LASTEXITCODE" }
Get-ChildItem "$release/linux" | Select-Object Name, Length
