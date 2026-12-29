#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "${BASH_SOURCE[0]}")/.."

echo "[1/3] Installing Capacitor dependencies..."
npm install

echo "[2/3] Adding Android & iOS platforms if not already initialized..."
if [ ! -d "android" ]; then
  npx cap add android
fi
if [ ! -d "ios" ]; then
  npx cap add ios
fi

echo "[3/3] Syncing www/ assets and Capacitor plugins..."
npx cap sync

echo "Capacitor Android & iOS projects are ready!"
