#!/usr/bin/env bash
# ==============================================================================
# DUYU SENSE Mobile v4.5 — Offline Zero-Maven Android SDK APK Compiler
# Compiles www/ + android-native/ directly into a signed, zipaligned Android APK
# using standard Android SDK build-tools (aapt2, javac, d8, zipalign, apksigner).
# ==============================================================================
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APP_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"

ANDROID_SDK="${ANDROID_HOME:-/opt/android-sdk}"
BUILD_TOOLS="$(ls -1d "$ANDROID_SDK/build-tools/"* | sort -V | tail -n 1)"
PLATFORM_JAR="$ANDROID_SDK/platforms/android-35/android.jar"
if [ ! -f "$PLATFORM_JAR" ]; then
  PLATFORM_JAR="$(ls -1 "$ANDROID_SDK/platforms/"*/android.jar | sort -V | tail -n 1)"
fi

AAPT2="$BUILD_TOOLS/aapt2"
D8="$BUILD_TOOLS/d8"
ZIPALIGN="$BUILD_TOOLS/zipalign"
APKSIGNER="$BUILD_TOOLS/apksigner"

WORK_DIR="$(mktemp -d)"
trap 'rm -rf "$WORK_DIR"' EXIT

OUT_DIR="$APP_ROOT/releases"
mkdir -p "$OUT_DIR"
FINAL_APK="$OUT_DIR/duyu-sense-v4.5-glow.apk"

echo "[1/6] Compiling Android resources with aapt2..."
mkdir -p "$WORK_DIR/compiled_res" "$WORK_DIR/gen" "$WORK_DIR/classes" "$WORK_DIR/assets_stage/assets/public"
"$AAPT2" compile --dir "$APP_ROOT/android-native/res" -o "$WORK_DIR/compiled_res/res.zip"

echo "[2/6] Staging web bundle into assets/public/ and linking base APK..."
cp -R "$APP_ROOT/www/." "$WORK_DIR/assets_stage/assets/public/"

"$AAPT2" link \
  -I "$PLATFORM_JAR" \
  --manifest "$APP_ROOT/android-native/AndroidManifest.xml" \
  -A "$WORK_DIR/assets_stage/assets" \
  --java "$WORK_DIR/gen" \
  --min-sdk-version 26 \
  --target-sdk-version 35 \
  -o "$WORK_DIR/unaligned.apk" \
  "$WORK_DIR/compiled_res/res.zip"

echo "[3/6] Compiling Java native container & hardware bridge (Java 11 bytecode)..."
find "$APP_ROOT/android-native/src" "$WORK_DIR/gen" -name "*.java" > "$WORK_DIR/sources.txt"
javac --release 11 \
  -cp "$PLATFORM_JAR" \
  -d "$WORK_DIR/classes" \
  @"$WORK_DIR/sources.txt"

echo "[4/6] Converting bytecode to Dalvik DEX with d8..."
mkdir -p "$WORK_DIR/dex"
find "$WORK_DIR/classes" -name "*.class" > "$WORK_DIR/classes.txt"
"$D8" --min-api 26 \
  --lib "$PLATFORM_JAR" \
  --output "$WORK_DIR/dex" \
  $(cat "$WORK_DIR/classes.txt")

echo "[5/6] Packaging classes.dex & zipaligning APK..."
(cd "$WORK_DIR/dex" && zip -q "$WORK_DIR/unaligned.apk" classes.dex)
"$ZIPALIGN" -f -p 4 "$WORK_DIR/unaligned.apk" "$WORK_DIR/aligned.apk"

echo "[6/6] Signing APK (v1 + v2 + v3 schemes) and verifying..."
KEYSTORE="$WORK_DIR/debug.keystore"
keytool -genkeypair \
  -keystore "$KEYSTORE" \
  -storepass android \
  -keypass android \
  -alias androiddebugkey \
  -keyalg RSA \
  -keysize 2048 \
  -validity 10000 \
  -dname "CN=DUYU SENSE Mobile,O=HoloDVision,C=TR" >/dev/null 2>&1

"$APKSIGNER" sign \
  --ks "$KEYSTORE" \
  --ks-key-alias androiddebugkey \
  --ks-pass pass:android \
  --key-pass pass:android \
  --out "$FINAL_APK" \
  "$WORK_DIR/aligned.apk"

"$APKSIGNER" verify --verbose "$FINAL_APK" | head -n 8
ls -lh "$FINAL_APK"
echo "SUCCESS: APK ready at $FINAL_APK"
