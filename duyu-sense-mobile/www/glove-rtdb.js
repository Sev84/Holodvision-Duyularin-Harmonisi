/* ==========================================================================
   HOLO-D-VISION / PİKSENFONİ — Akıllı Eldiven Firebase Realtime Database
   Reads live Deneyap Kart RGB sensor codes from /sensorData/color using a
   dedicated named Firebase app instance ("holodvision-glove") so it never
   conflicts with DUYU SENSE Auth & Firestore.
   ========================================================================== */
(function () {
  "use strict";

  var GLOVE_FIREBASE_CONFIG = {
    apiKey: "AIzaSyC77aQt7K6CicZYwgcxgLEH8sGmErcbkdc",
    authDomain: "holodvision-piksenfoni.firebaseapp.com",
    databaseURL: "https://holodvision-piksenfoni-default-rtdb.europe-west1.firebasedatabase.app",
    projectId: "holodvision-piksenfoni",
    storageBucket: "holodvision-piksenfoni.firebasestorage.com",
    messagingSenderId: "924131810834",
    appId: "1:924131810834:web:abf8f10b5250e38fc702cb"
  };

  var SOUND_BASE_URL = "https://sev84.github.io/Holodvision-Demo/";

  var COLOR_MAP = {
    krmz: { code: "krmz", name: "Kırmızı", hex: "#ef4444", note: "Do4", freq: 261.63, hue: 4, sound: "krmz", kind: "note" },
    trnc: { code: "trnc", name: "Turuncu", hex: "#f97316", note: "Re4", freq: 293.66, hue: 26, sound: "trnc", kind: "note" },
    sari: { code: "sari", name: "Sarı", hex: "#eab308", note: "Mi4", freq: 329.63, hue: 52, sound: "sari", kind: "note" },
    ysl: { code: "ysl", name: "Yeşil", hex: "#22c55e", note: "Fa4", freq: 349.23, hue: 135, sound: "ysl", kind: "note" },
    mavi: { code: "mavi", name: "Mavi", hex: "#3b82f6", note: "Sol4", freq: 392.00, hue: 215, sound: "mavi", kind: "note" },
    mor: { code: "mor", name: "Mor", hex: "#8b5cf6", note: "La4", freq: 440.00, hue: 270, sound: "mor", kind: "note" },
    pembe: { code: "pembe", name: "Pembe", hex: "#ec4899", note: "Si4", freq: 493.88, hue: 325, sound: "pmb", kind: "note" },
    pmb: { code: "pembe", name: "Pembe", hex: "#ec4899", note: "Si4", freq: 493.88, hue: 325, sound: "pmb", kind: "note" },
    siyah: { code: "siyah", name: "Siyah", hex: "#111827", note: "Kick", freq: 110, hue: 0, sound: null, kind: "beat", beatType: "kick" },
    gri: { code: "gri", name: "Gri", hex: "#6b7280", note: "Snare", freq: 220, hue: 0, sound: null, kind: "beat", beatType: "snare" },
    beyaz: { code: "beyaz", name: "Beyaz", hex: "#f8fafc", note: "Es", freq: 0, hue: 0, sound: null, kind: "rest", beatType: "rest" }
  };

  var gloveState = {
    connected: false,
    manualMode: false,
    listening: false,
    statusText: "Bağlantı bekleniyor…",
    audioMode: "instrument", // "instrument" | "wav"
    lastColor: null,
    history: [],
    unsubscribe: null,
    timeoutId: 0,
    wavAudio: new Audio(),
    listeners: []
  };

  function emit() {
    var snap = getSnapshot();
    gloveState.listeners.forEach(function (fn) {
      try { fn(snap); } catch (e) {}
    });
  }

  function getSnapshot() {
    return {
      connected: gloveState.connected,
      manualMode: gloveState.manualMode,
      listening: gloveState.listening,
      statusText: gloveState.statusText,
      audioMode: gloveState.audioMode,
      lastColor: gloveState.lastColor,
      history: gloveState.history.slice()
    };
  }

  function resolveColor(rawCode) {
    if (!rawCode) return null;
    var key = String(rawCode).toLocaleLowerCase("tr-TR").trim();
    return COLOR_MAP[key] || null;
  }

  function playGloveSound(info) {
    if (!info) return;
    if (gloveState.audioMode === "wav" && info.sound) {
      try {
        gloveState.wavAudio.pause();
        gloveState.wavAudio.currentTime = 0;
        gloveState.wavAudio.src = SOUND_BASE_URL + info.sound + ".wav";
        gloveState.wavAudio.play().catch(function () {
          if (window.DuyuPlayGloveNote) window.DuyuPlayGloveNote(info);
        });
        return;
      } catch (e) {
        // Fallback to acoustic instrument synthesizer
      }
    }
    if (window.DuyuPlayGloveNote) {
      window.DuyuPlayGloveNote(info);
    }
  }

  function handleIncomingColor(rawCode, sourceLabel, extra) {
    var info = resolveColor(rawCode);
    var meta = extra || {};
    if (!info) {
      gloveState.lastColor = {
        code: String(rawCode || ""),
        name: "Bilinmeyen Renk (" + String(rawCode || "—") + ")",
        hex: "#64748b",
        note: "—",
        freq: 0,
        pan: typeof meta.pan === "number" ? meta.pan : 0,
        objectName: meta.objectName || "",
        elevationMm: typeof meta.elevationMm === "number" ? meta.elevationMm : 0,
        source: sourceLabel || "Sensör"
      };
      emit();
      return null;
    }

    var entry = {
      code: info.code,
      name: info.name,
      hex: info.hex,
      note: info.note,
      freq: info.freq,
      hue: info.hue,
      kind: info.kind,
      beatType: info.beatType || null,
      sound: info.sound,
      pan: typeof meta.pan === "number" ? meta.pan : 0,
      objectName: meta.objectName || "",
      elevationMm: typeof meta.elevationMm === "number" ? meta.elevationMm : 0,
      source: sourceLabel || "Eldiven",
      at: new Date().toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit", second: "2-digit" })
    };

    gloveState.lastColor = entry;
    gloveState.history.unshift(entry);
    if (gloveState.history.length > 24) gloveState.history.length = 24;

    playGloveSound(entry);
    emit();
    return entry;
  }

  async function startLiveListener() {
    if (gloveState.listening) return;
    gloveState.listening = true;
    gloveState.statusText = "Firebase Realtime Database (/sensorData/color) bağlanıyor…";
    emit();

    window.clearTimeout(gloveState.timeoutId);
    gloveState.timeoutId = window.setTimeout(function () {
      if (!gloveState.connected) {
        gloveState.manualMode = true;
        gloveState.statusText = "Deneyap Kart sinyali bekleniyor (Manuel simülasyon aktif)";
        emit();
      }
    }, 5000);

    try {
      var appMod = await import("https://www.gstatic.com/firebasejs/11.0.1/firebase-app.js");
      var dbMod = await import("https://www.gstatic.com/firebasejs/11.0.1/firebase-database.js");

      var existingApps = appMod.getApps ? appMod.getApps() : [];
      var gloveApp = existingApps.find(function (a) { return a.name === "holodvision-glove"; });
      if (!gloveApp) {
        gloveApp = appMod.initializeApp(GLOVE_FIREBASE_CONFIG, "holodvision-glove");
      }
      var gloveDb = dbMod.getDatabase(gloveApp);
      var colorRef = dbMod.ref(gloveDb, "/sensorData/color");

      gloveState.unsubscribe = dbMod.onValue(
        colorRef,
        function (snapshot) {
          window.clearTimeout(gloveState.timeoutId);
          gloveState.connected = true;
          gloveState.manualMode = false;
          var val = snapshot.val();
          if (val) {
            gloveState.statusText = "Deneyap Kart Eldiveni Bağlı · Canlı Veri Akıyor";
            handleIncomingColor(val, "Deneyap Eldiven");
          } else {
            gloveState.statusText = "Firebase Eldiven Kanalı Hazır (/sensorData/color)";
            emit();
          }
        },
        function (err) {
          window.clearTimeout(gloveState.timeoutId);
          gloveState.connected = false;
          gloveState.manualMode = true;
          gloveState.statusText = "Bağlantı beklemede — Manuel simülasyon modunda deneyebilirsiniz";
          console.warn("Eldiven RTDB uyarısı:", err && err.message ? err.message : err);
          emit();
        }
      );
    } catch (err) {
      window.clearTimeout(gloveState.timeoutId);
      gloveState.connected = false;
      gloveState.manualMode = true;
      gloveState.listening = false;
      gloveState.statusText = "Çevrimdışı mod — Manuel eldiven simülasyonu aktif";
      emit();
    }
  }

  function stopLiveListener() {
    window.clearTimeout(gloveState.timeoutId);
    if (gloveState.unsubscribe) {
      try { gloveState.unsubscribe(); } catch (e) {}
      gloveState.unsubscribe = null;
    }
    gloveState.listening = false;
    gloveState.connected = false;
    gloveState.statusText = "Eldiven dinleme duraklatıldı";
    emit();
  }

  function setAudioMode(mode) {
    gloveState.audioMode = mode === "wav" ? "wav" : "instrument";
    emit();
  }

  function clearHistory() {
    gloveState.history = [];
    emit();
  }

  window.DuyuGlove = {
    COLOR_MAP: COLOR_MAP,
    onChange: function (fn) {
      gloveState.listeners.push(fn);
      fn(getSnapshot());
    },
    getSnapshot: getSnapshot,
    startLiveListener: startLiveListener,
    stopLiveListener: stopLiveListener,
    simulateColor: function (code, extra) {
      var label = (extra && extra.sourceLabel) ? extra.sourceLabel : "3B Simülasyon";
      return handleIncomingColor(code, label, extra);
    },
    setAudioMode: setAudioMode,
    clearHistory: clearHistory
  };
})();
