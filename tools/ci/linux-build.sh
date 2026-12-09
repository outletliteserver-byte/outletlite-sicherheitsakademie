#!/usr/bin/env bash
# Runs INSIDE a Debian/Node container. Builds the Linux AppImage.
# Expects /app = project copy, /out = mounted artifact directory.
set -euo pipefail

export DEBIAN_FRONTEND=noninteractive
echo "== installing Electron/AppImage build dependencies =="
apt-get update -qq
apt-get install -y -qq --no-install-recommends \
  libarchive-tools libglib2.0-0 libnss3 libatk1.0-0 libatk-bridge2.0-0 libcups2 \
  libdrm2 libxkbcommon0 libxcomposite1 libxdamage1 libxfixes3 libxrandr2 \
  libgbm1 libasound2 libpango-1.0-0 libcairo2 >/dev/null

cd /app
echo "== npm install =="
npm install --no-audit --no-fund --loglevel=error

echo "== building web app =="
npm run build

echo "== electron-builder AppImage =="
npx electron-builder --linux AppImage --x64 --publish never

APPIMAGE=$(find /app/release -maxdepth 1 -name "*.AppImage" | head -n 1)
if [ -z "$APPIMAGE" ]; then
  echo "ERROR: no AppImage produced" >&2
  exit 1
fi
mkdir -p /out/linux
cp "$APPIMAGE" "/out/linux/$(basename "$APPIMAGE")"
echo "AppImage: /out/linux/$(basename "$APPIMAGE")"
