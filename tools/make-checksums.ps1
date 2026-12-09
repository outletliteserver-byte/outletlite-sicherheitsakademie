#Requires -Version 5.1
# Writes release/SHA256SUMS.txt for every distributable package.
$ErrorActionPreference = 'Stop'
$release = Join-Path (Get-Location) 'release'
$patterns = @('*.exe', '*.msi', '*.AppImage', '*.dmg', '*.apk', '*.ipa', '*.zip')
$files = @()
foreach ($p in $patterns) {
  $files += Get-ChildItem -Path $release -Recurse -File -Filter $p -ErrorAction SilentlyContinue
}
$files = $files | Sort-Object FullName -Unique
if (-not $files) { Write-Host 'no packages found'; exit 1 }
$lines = foreach ($f in $files) {
  $h = (Get-FileHash -Algorithm SHA256 -LiteralPath $f.FullName).Hash.ToLower()
  $rel = $f.FullName.Substring($release.Length + 1) -replace '\\', '/'
  "$h  $rel"
}
$lines | Set-Content -Encoding ascii (Join-Path $release 'SHA256SUMS.txt')
Write-Host "SHA256SUMS.txt written for $($files.Count) package(s)"
$lines
