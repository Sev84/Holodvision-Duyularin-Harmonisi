# DUYU SENSE — iOS App Store & TestFlight Yayın Paketi Rehberi

Bu rehber, **DUYU SENSE** uygulamasının (`com.holodvision.duyusense`, sürüm `4.8.0`) Apple App Store ve TestFlight'ta yayınlanması için hazırlanan tüm teknik yapılandırma, Apple inceleme uyumluluğu ve mağaza metinlerini içerir.

---

## 1. Pakette Hazır Olan Apple Uyumluluk Özellikleri

- **Bundle ID:** `com.holodvision.duyusense` (`capacitor.config.json`)
- **Opak 1024×1024 App Store İkonu:** `duyu-sense-mobile/ios-config/AppIcon-1024.png` (alfa kanalsız RGB — Apple zorunluluğu)
- **Zorunlu `Info.plist` İzin Açıklamaları (`ios-config/setup-ios-project.sh`):**
  - `NSCameraUsageDescription` (Kamera)
  - `NSPhotoLibraryUsageDescription` & `NSPhotoLibraryAddUsageDescription` (Galeri okuma/kaydetme)
  - `NSMicrophoneUsageDescription` & `NSSpeechRecognitionUsageDescription` (Türkçe sesli komut)
  - `ITSAppUsesNonExemptEncryption = false` (Şifreleme onay beklemesini kaldırır)
  - `UIFileSharingEnabled = true` & `LSSupportsOpeningDocumentsInPlace = true` (Dışa aktarılan `.STL`, `.WAV`, `.PNG` dosyaları iPhone **Dosyalar** uygulamasında görünür)
- **Apple Kural 4.8 (Sign in with Apple):** Uygulama içi **Apple ile Giriş** (`#appleSignInBtn`) hazır (Firebase Console → Authentication → Sign-in method → Apple sağlayıcısı etkinleştirildiğinde çalışır; ayrıca misafir modu giriş yapmadan da tüm stüdyo, 3B eldiven ve `.STL` özelliklerini açar).
- **Apple Kural 5.1.1(v) (Uygulama İçi Hesap ve Veri Silme):** Hesap panelindeki **Hesabı & Verileri Sil** düğmesi, kullanıcının tüm Firestore kayıtlarını (`works`, `userStats`) ve kimlik hesabını 2 aşamalı onayla kalıcı olarak siler.

---

## 2. Mac Olmadan GitHub Actions İle İmzalı `.ipa` ve TestFlight Yükleme

`.github/workflows/duyu-sense-ios.yml` iş akışı Apple Silicon (`macos-latest`) üzerinde Xcode ile otomatik derleme yapar:

### A) Sertifika Olmadan Doğrulama Derlemesi (Hemen Çalışır)
GitHub deposunda **Actions → Build DUYU SENSE iOS (.ipa & TestFlight) → Run workflow** düğmesine bastığınızda, Xcode projesi otomatik oluşturulur ve simülatör derlemesi (`DUYU-SENSE-iOS-Simulator.app.zip`) doğrulanır.

### B) İmzalı App Store `.ipa` & TestFlight Yüklemesi İçin GitHub Secrets
Apple Developer hesabınızdan ([developer.apple.com](https://developer.apple.com)) aldığınız 6 gizli değeri GitHub'da **Settings → Secrets and variables → Actions** altına ekleyin:

| Secret Adı | Açıklama |
|---|---|
| `APPLE_TEAM_ID` | 10 karakterlik Apple Developer Team ID (ör. `A1B2C3D4E5`) |
| `IOS_P12_BASE64` | Apple Distribution `.p12` sertifikasının Base64 metni (`base64 -i cert.p12 \| pbcopy`) |
| `IOS_P12_PASSWORD` | `.p12` sertifika şifresi |
| `IOS_PROVISION_PROFILE_BASE64` | `com.holodvision.duyusense` için App Store Distribution `.mobileprovision` dosyasının Base64 metni |
| `APP_STORE_CONNECT_API_KEY_ID` | App Store Connect → Users & Access → Integrations → App Store Connect API Key ID |
| `APP_STORE_CONNECT_ISSUER_ID` | Aynı sayfadaki Issuer ID |
| `APP_STORE_CONNECT_API_KEY_P8_BASE64` | İndirilen `AuthKey_XXXX.p8` dosyasının Base64 metni |

Ardından **Actions → Build DUYU SENSE iOS → Run workflow** menüsünde `upload_testflight: true` seçerek doğrudan TestFlight'a yükleyebilirsiniz.

### C) Kendi Mac Bilgisayarınızda Derlemek İsterseniz
```bash
cd duyu-sense-mobile
npm run ios:prepare
npx cap open ios
```
Xcode açıldığında **Signing & Capabilities** sekmesinde Team seçin → **Product → Archive → Distribute App → App Store Connect**.

---

## 3. App Store Connect Mağaza Bilgileri (Kopyala-Yapıştır Hazır)

- **Uygulama Adı (30 kr):** `DUYU SENSE: Renklerin Sesi`
- **Alt Başlık (30 kr):** `Görselden Müziğe & 3B Kabartma`
- **Birincil Kategori:** Eğitim (*Education*) · **İkincil Kategori:** Müzik (*Music*)
- **Yaş Derecelendirmesi:** `4+`
- **Gizlilik Politikası URL:** `https://duyu-sense.cloud.run/privacy-policy.html`
- **Destek / Pazarlama URL:** `https://duyu-sense.cloud.run`
- **Anahtar Kelimeler (100 kr):** `erişilebilirlik,görme engelli,renkten müzik,3b kabartma,stl,piyano,keman,duyu,sanat,akıllı eldiven`

### Tanıtım Metni (TR — 170 kr)
> Fotoğrafları ve günlük nesneleri canlı enstrüman müziğine, stereo akustik ızgaraya, sürüklenebilir 3B akıllı eldiven simülasyonuna ve 3B yazıcı .STL kabartmasına dönüştürün.

### Açıklama (TR)
> **DUYU SENSE**, görme engelli bireyler, öğrenciler ve sanatseverler için geliştirilmiş çok duyulu görsel-işitsel dönüşüm ve 3B dokunsal laboratuvar uygulamasıdır.
>
> **Öne Çıkan Özellikler:**
> - **Günlük Fotoğraf & Eski Albüm Canlandırıcı:** Kamera veya galeriden aldığınız fotoğrafları, sararmış eski baskıları otomatik canlandırarak Piksel, Neon Glow, Ana-Ara Renk ve Siyah-Beyaz modlarına dönüştürür.
> - **Gerçek Akustik Enstrümanlar & Ritim:** Renkleri Piyano, Keman, Orkestra, Yan Flüt, Akustik Gitar, Çello ve Marimba notalarına; siyah-beyaz parlaklık değerlerini ise Kick, Snare, Hi-Hat ve Es ritimlerine dönüştürür.
> - **Canlı Tarama İşaretleyicisi & 3B Uzamsal Izgara:** Çalan notanın görsel üzerindeki tam konumunu, yönünü (`Sol / Orta / Sağ`) canlı takip edin veya parmağınızla 3B akustik ızgarada gezinin.
> - **Renklerin Senfonisi · 3B Akıllı Eldiven & 3B Yazıcı (.STL):** Akıllı eldiven bağlıyken canlı sensör verisini okur; eldiven yokken Pasif 3B Simülasyon modunda eldiveni 3B nesneler ve stüdyo kabartması üzerinde sürükleyerek dinleyebilirsiniz. Her görseli 3B yazıcıda doğrudan basılabilir, yön çentikli `.STL` kabartma ızgarası olarak indirebilirsiniz.
> - **Kişisel Bulut Hafızası & Topluluk Galerisi:** İsteğe bağlı Google veya Apple hesabınızla eserlerinizi bulut hafızanızda saklayabilir, topluluk galerisinde paylaşabilir ve istediğiniz an uygulama içinden hesabınızı ve verilerinizi kalıcı olarak silebilirsiniz.

### Apple İnceleme Ekibi İçin Notlar (App Review Notes — EN)
> - **Full Guest Access:** All core features (Photo-to-Music Studio, Multi-Instrument Synthesis, 3D Acoustic Grid, 2048 Hann FFT, Passive 3D Smart Glove Simulation, and 3D-Printer `.STL` Tactile Relief Export) work immediately without signing in.
> - **Optional Cloud Sign-In & Account Deletion:** Users may optionally sign in via Google or Apple in the top Account sheet to save personal works to Cloud Memory and view Türkiye usage statistics. Permanent in-app account and data deletion is provided in the same Account sheet (`Hesabı & Verileri Sil`).
> - **Smart Glove Hardware Not Required for Review:** The rightmost **Eldiven** tab automatically launches in **Passive 3D Simulation Mode** when the optional Deneyap Kart hardware glove is not connected. Reviewers can drag the 3D glove over the Studio 3D Relief, 3D Rainbow Spheres, or 3D Daily Objects, and export a watertight `.STL` tactile model directly from the same screen.
