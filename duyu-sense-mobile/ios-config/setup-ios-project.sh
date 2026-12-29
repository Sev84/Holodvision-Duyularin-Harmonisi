#!/usr/bin/env bash
# ==========================================================================
# DUYU SENSE — iOS Capacitor & Xcode App Store Project Preparation Script
# Run on macOS (local Mac or GitHub Actions macos-latest runner)
# ==========================================================================
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APP_ROOT="$(cd "${SCRIPT_DIR}/.." && pwd)"
cd "${APP_ROOT}"

APP_VERSION="${APP_VERSION:-4.8.0}"
BUILD_NUMBER="${BUILD_NUMBER:-48}"
BUNDLE_ID="${BUNDLE_ID:-com.holodvision.duyusense}"

echo "[1/5] Installing Capacitor iOS packages (temporary --no-save so Cloud Run stays zero-dep)..."
npm install --no-save \
  @capacitor/core@^6.1.2 \
  @capacitor/cli@^6.1.2 \
  @capacitor/ios@^6.1.2 \
  @capacitor/camera@^6.0.2 \
  @capacitor/haptics@^6.0.1 \
  @capacitor/share@^6.0.1 \
  @capacitor/filesystem@^6.0.1 \
  @capacitor/status-bar@^6.0.1

echo "[2/5] Generating and syncing native iOS Xcode project..."
if [ ! -d "ios" ]; then
  npx cap add ios
fi
npx cap sync ios

INFO_PLIST="ios/App/App/Info.plist"
ICON_SET="ios/App/App/Assets.xcassets/AppIcon.appiconset"

if [ ! -f "${INFO_PLIST}" ]; then
  echo "ERROR: ${INFO_PLIST} not found after npx cap add ios"
  exit 1
fi

echo "[3/5] Patching Info.plist with mandatory Apple App Store Usage Descriptions & Export Compliance..."
set_plist() {
  local key="$1"
  local type="$2"
  local value="$3"
  if /usr/libexec/PlistBuddy -c "Print :${key}" "${INFO_PLIST}" >/dev/null 2>&1; then
    /usr/libexec/PlistBuddy -c "Set :${key} ${value}" "${INFO_PLIST}"
  else
    /usr/libexec/PlistBuddy -c "Add :${key} ${type} ${value}" "${INFO_PLIST}"
  fi
}

set_plist "CFBundleDisplayName" "string" "DUYU SENSE"
set_plist "CFBundleShortVersionString" "string" "${APP_VERSION}"
set_plist "CFBundleVersion" "string" "${BUILD_NUMBER}"
set_plist "CFBundleDevelopmentRegion" "string" "tr"
set_plist "ITSAppUsesNonExemptEncryption" "bool" "false"
set_plist "UIFileSharingEnabled" "bool" "true"
set_plist "LSSupportsOpeningDocumentsInPlace" "bool" "true"

set_plist "NSCameraUsageDescription" "string" "DUYU SENSE, günlük hayattaki fotoğrafları veya eski albüm resimlerini çekip renkten uzamsal müziğe ve 3B dokunsal kabartmaya dönüştürmek için kameranızı kullanır."
set_plist "NSPhotoLibraryUsageDescription" "string" "DUYU SENSE, fotoğraf galerinizden seçtiğiniz görselleri seslendirmek, canlandırmak ve 3B yazıcı .STL modeline dönüştürmek için galeri erişimi ister."
set_plist "NSPhotoLibraryAddUsageDescription" "string" "DUYU SENSE, pikselleştirilmiş veya Neon Glow görselleri fotoğraf arşivinize kaydetmeniz için izin ister."
set_plist "NSMicrophoneUsageDescription" "string" "DUYU SENSE, görme engelli ve erişilebilir kullanım için Türkçe sesli komutları dinlemek amacıyla mikrofonunuzu kullanır."
set_plist "NSSpeechRecognitionUsageDescription" "string" "DUYU SENSE, uygulama içinde 'besteyi çal', 'ızgara', 'eldiven' gibi Türkçe sesli komutları algılamak için konuşma tanıma izni kullanır."

echo "[4/5] Installing opaque 1024x1024 Apple App Store AppIcon..."
mkdir -p "${ICON_SET}"
cp "${SCRIPT_DIR}/AppIcon-1024.png" "${ICON_SET}/AppIcon-512@2x.png"
cat > "${ICON_SET}/Contents.json" <<'JSON'
{
  "images": [
    {
      "filename": "AppIcon-512@2x.png",
      "idiom": "universal",
      "platform": "ios",
      "size": "1024x1024"
    }
  ],
  "info": {
    "author": "xcode",
    "version": 1
  }
}
JSON

echo "[5/5] Updating Xcode project bundle ID (${BUNDLE_ID}) and version (${APP_VERSION} / ${BUILD_NUMBER})..."
PBXPROJ="ios/App/App.xcodeproj/project.pbxproj"
if [ -f "${PBXPROJ}" ]; then
  sed -i '' "s/MARKETING_VERSION = [^;]*;/MARKETING_VERSION = ${APP_VERSION};/g" "${PBXPROJ}" || true
  sed -i '' "s/CURRENT_PROJECT_VERSION = [^;]*;/CURRENT_PROJECT_VERSION = ${BUILD_NUMBER};/g" "${PBXPROJ}" || true
fi

if [ -d "ios/App" ] && [ -f "ios/App/Podfile" ]; then
  (cd ios/App && pod install)
fi

echo "SUCCESS: iOS Xcode workspace ready at ${APP_ROOT}/ios/App/App.xcworkspace"
