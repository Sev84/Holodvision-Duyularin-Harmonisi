# DUYU SENSE Mobile v4.5 (Glow Edition)

**DUYU SENSE v4 / Glow** görsel-işitsel dönüşüm ve akustik istatistik laboratuvarının, görsel kimliğine ve deterministik algoritmalarına sadık kalınarak yükseltilmiş **Capacitor + Native Android** mobil uygulaması.

## Öne Çıkan Mobil & Grafik Yükseltmeleri

- **5 Sekmeli Tam Ekran Mobil Mimari (`Bottom Navigation`):**
  1. **Stüdyo:** Kamera, galeri ve çevrimdışı sanat eserleri (*Soyut Mural*, *İnci Küpeli Kız*, *Mona Lisa*, *Picasso · Olga*), yan yana / odak karşılaştırmalı tuval, **32 bantlı canlı frekans spektrumu + stereo dalga formu görselleştiricisi** ve tüm sekmelerde görünür **Kayan Mini Oynatıcı**.
  2. **Izgara & FFT:** Parmağınızı hücreler üzerinde sürükleyerek (`touch-scrubbing`) sol-orta-sağ kulak panlamasını ve haptik titreşimi canlı deneyimleyebildiğiniz **3B Uzamsal Stereo Akustik Izgara + Stereo Radar + Tek Elle D-Pad**, ayrıca **2048 Noktalı Cooley-Tukey Hann FFT Ses → Görsel Motoru** (aktif besteyi tek dokunuşla tekrar görsele dönüştürme dahil).
  3. **İstatistik Lab:** Shannon akustik bilgi entropisi (`H`), çeyrekler açıklığı (`IQR`), WCAG 2.2 AAA kontrast doğrulaması, dokulu dağılım grafiği, **256 Gri Düzey (`g=225`) Deterministik Sınır Doğrulayıcı** ve **Gözü Kapalı Uzamsal Ses Öz-Testi** (Wilson %95 güven aralığı).
  4. **Paylaş & Arşiv:** Dairesel erişilebilirlik hazırlık puanı (0–100), 8 sosyal ağ şablonu, sistem paylaşım menüsü (`@capacitor/share` / Android `Intent.ACTION_SEND`) ve cihaz içi özel arşiv (`IndexedDB`).
  5. **Keşfet:** Etiket filtreli erişilebilir topluluk akışı, tek dokunuşla Türkçe sesli betimleme ve 3 renkli stereo akor çalıcı.
- **5 İmzalı Glow Teması + WCAG 2.2 AAA Yüksek Kontrast:** *Füme Kırmızı*, *Buz Mavisi*, *Füme Zümrüt*, *Mor Neon*, *Açık Modern* ve *WCAG AAA Yüksek Kontrast* (`#ffd600` / `#040609`), sistem durum çubuğu (`StatusBar`) rengiyle otomatik senkronize çalışır.

## Hazır Derlenmiş Android Kurulum Paketi (APK)

Doğrudan Android telefon/tablete kurulabilir imzalı paket:
- `releases/duyu-sense-v4.5-glow.apk`

Çevrimdışı olarak Android SDK ile yeniden derlemek için:
```bash
chmod +x scripts/setup-capacitor.sh scripts/build-offline-apk.sh
npm run build:offline-apk
```

## Capacitor (Android Studio & Xcode / iOS) Kurulumu

```bash
cd duyu-sense-mobile
npm run cap:init-platforms
npm run build:apk   # Android Debug APK üretir
npm run cap:android # Android Studio'da açar
npm run cap:ios     # Xcode'da açar (macOS)
```
