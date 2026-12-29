/* ==========================================================================
   DUYU SENSE Mobile v4.5 — Capacitor & Native Android Hardware Bridge
   Seamlessly bridges @capacitor/* plugins, DuyuAndroid native WebView bridge,
   and standard Web/PWA APIs (Camera, Haptics, Share, Filesystem, StatusBar, TTS).
   ========================================================================== */
(function () {
  "use strict";

  function getCapPlugins() {
    return (window.Capacitor && window.Capacitor.Plugins) ? window.Capacitor.Plugins : null;
  }

  function getAndroidBridge() {
    return window.DuyuAndroid || null;
  }

  function isNativePlatform() {
    if (window.Capacitor && typeof window.Capacitor.isNativePlatform === "function") {
      return Boolean(window.Capacitor.isNativePlatform());
    }
    return Boolean(getAndroidBridge());
  }

  function blobToBase64(blob) {
    return new Promise(function (resolve, reject) {
      var reader = new FileReader();
      reader.onloadend = function () {
        var res = String(reader.result || "");
        var comma = res.indexOf(",");
        resolve(comma >= 0 ? res.slice(comma + 1) : res);
      };
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }

  // 1. Rich Tactile Haptics (Light / Medium / Heavy / Boundary / Success / Warning)
  async function haptic(kind, enabled) {
    if (enabled === false) return;
    var plugins = getCapPlugins();
    var android = getAndroidBridge();

    try {
      if (plugins && plugins.Haptics) {
        if (kind === "light" || kind === "scrub") {
          await plugins.Haptics.impact({ style: "LIGHT" });
          return;
        }
        if (kind === "medium") {
          await plugins.Haptics.impact({ style: "MEDIUM" });
          return;
        }
        if (kind === "heavy") {
          await plugins.Haptics.impact({ style: "HEAVY" });
          return;
        }
        if (kind === "success") {
          await plugins.Haptics.notification({ type: "SUCCESS" });
          return;
        }
        if (kind === "warning" || kind === "boundary") {
          await plugins.Haptics.notification({ type: "WARNING" });
          return;
        }
      }
      if (android && typeof android.haptic === "function") {
        android.haptic(String(kind || "light"));
        return;
      }
    } catch (e) {
      // Fallback to navigator.vibrate
    }

    if (navigator.vibrate) {
      var patterns = {
        scrub: 12,
        light: 18,
        medium: 35,
        heavy: [55, 30, 75],
        boundary: [32, 25, 32],
        success: [45, 35, 85],
        warning: [70, 40, 70]
      };
      navigator.vibrate(patterns[kind] || 22);
    }
  }

  // 2. Native Camera & Photo Library Picker
  async function pickPhoto(source) {
    var plugins = getCapPlugins();
    if (plugins && plugins.Camera && isNativePlatform()) {
      var photo = await plugins.Camera.getPhoto({
        quality: 92,
        allowEditing: false,
        resultType: "dataUrl",
        source: source === "camera" ? "CAMERA" : "PHOTOS"
      });
      if (photo && photo.dataUrl) {
        var resp = await fetch(photo.dataUrl);
        var blob = await resp.blob();
        return new File([blob], "duyu-" + source + "." + (photo.format || "jpg"), {
          type: blob.type || "image/jpeg"
        });
      }
    }
    return null; // Signals caller to trigger standard file/camera input
  }

  // 3. Native OS Share Sheet (with File attachment support)
  async function shareContent(options) {
    var title = options.title || "DUYU SENSE";
    var text = options.text || "";
    var blob = options.blob || null;
    var filename = options.filename || "duyu-sense.png";
    var mimeType = options.mimeType || (blob ? blob.type : "text/plain");

    var plugins = getCapPlugins();
    var android = getAndroidBridge();

    // A) Capacitor Native Share + Filesystem Cache
    if (plugins && plugins.Share && isNativePlatform()) {
      var shareOpts = { title: title, text: text, dialogTitle: title };
      if (blob && plugins.Filesystem) {
        try {
          var b64 = await blobToBase64(blob);
          var written = await plugins.Filesystem.writeFile({
            path: filename,
            data: b64,
            directory: "CACHE"
          });
          if (written && written.uri) {
            shareOpts.files = [written.uri];
          }
        } catch (err) {
          // Continue with text share if file write fails
        }
      }
      await plugins.Share.share(shareOpts);
      return { shared: true, method: "capacitor" };
    }

    // B) Offline-Compiled DuyuAndroid Native Share Bridge
    if (android && typeof android.shareFileBase64 === "function") {
      if (blob) {
        var base64Data = await blobToBase64(blob);
        android.shareFileBase64(title, text, filename, mimeType || "application/octet-stream", base64Data);
      } else if (typeof android.shareText === "function") {
        android.shareText(title, text);
      }
      return { shared: true, method: "android-bridge" };
    }

    // C) Web Share API Level 2
    if (navigator.share) {
      var payload = { title: title, text: text };
      if (blob) {
        var file = new File([blob], filename, { type: mimeType });
        if (!navigator.canShare || navigator.canShare({ files: [file] })) {
          payload.files = [file];
        }
      }
      await navigator.share(payload);
      return { shared: true, method: "web-share" };
    }

    return { shared: false, method: "fallback" };
  }

  // 4. Native File Save / Export Helper
  async function saveOrDownloadBlob(blob, filename) {
    if (!blob) return;
    var android = getAndroidBridge();
    if (android && typeof android.saveFileBase64 === "function") {
      try {
        var b64 = await blobToBase64(blob);
        android.saveFileBase64(filename, blob.type || "application/octet-stream", b64);
        return true;
      } catch (e) {
        // Fallback below
      }
    }
    var url = URL.createObjectURL(blob);
    var anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
    return true;
  }

  // 5. Native Status Bar & System Bar Theme Sync
  async function syncSystemBars(hexColor, isLightSurface) {
    var meta = document.getElementById("metaThemeColor");
    if (meta) meta.setAttribute("content", hexColor);

    var plugins = getCapPlugins();
    var android = getAndroidBridge();
    try {
      if (plugins && plugins.StatusBar && isNativePlatform()) {
        await plugins.StatusBar.setBackgroundColor({ color: hexColor });
        await plugins.StatusBar.setStyle({ style: isLightSurface ? "LIGHT" : "DARK" });
      } else if (android && typeof android.setSystemBarColors === "function") {
        android.setSystemBarColors(hexColor, Boolean(isLightSurface));
      }
    } catch (e) {
      // Ignore on unsupported web platforms
    }
  }

  // 6. Accessible Turkish TTS (Web Speech API + Native Android TextToSpeech Fallback)
  function speakText(text) {
    if (!text) return false;
    var android = getAndroidBridge();
    if (android && typeof android.speak === "function") {
      android.speak(String(text));
      return true;
    }
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      var utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = "tr-TR";
      utterance.rate = 0.95;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
      return true;
    }
    return false;
  }

  function stopSpeech() {
    var android = getAndroidBridge();
    if (android && typeof android.stopSpeak === "function") {
      android.stopSpeak();
    }
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  }

  window.DuyuBridge = {
    isNative: isNativePlatform,
    haptic: haptic,
    pickPhoto: pickPhoto,
    shareContent: shareContent,
    saveOrDownloadBlob: saveOrDownloadBlob,
    syncSystemBars: syncSystemBars,
    speakText: speakText,
    stopSpeech: stopSpeech
  };
})();
