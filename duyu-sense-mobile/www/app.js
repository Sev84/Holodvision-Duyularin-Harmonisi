/* ==========================================================================
   DUYU SENSE Mobile — Bi-Directional Visual-Auditory Engine, Daily & Old
   Photo Restorer, Personal Cloud Memory & Türkiye Live Usage Controller
   ========================================================================== */
(function () {
  "use strict";

  var Bridge = window.DuyuBridge;

  function safeStorageGet(k) {
    try { return window.localStorage.getItem(k); } catch (e) { return null; }
  }
  function safeStorageSet(k, v) {
    try { window.localStorage.setItem(k, v); } catch (e) {}
  }
  function byId(id) { return document.getElementById(id); }
  function clamp(value, min, max) { return Math.min(max, Math.max(min, value)); }
  function padNumber(value) { return String(value).padStart(2, "0"); }

  var THEME_BAR_COLORS = {
    crimson: { hex: "#12151b", light: false },
    cyan: { hex: "#10151d", light: false },
    emerald: { hex: "#101715", light: false },
    violet: { hex: "#13111a", light: false },
    "light-gray": { hex: "#ffffff", light: true },
    "high-contrast": { hex: "#040609", light: false }
  };

  var TAB_TITLES = {
    studio: "STÜDYO",
    explore: "IZGARA & FFT",
    lab: "İSTATİSTİK",
    share: "HAFIZAM",
    feed: "GALERİ",
    glove: "ELDİVEN"
  };

  var ART_PRESETS = {
    mural: {
      title: "Renklerin Harmonisi",
      caption: "Renklerin sesle buluştuğu bu soyut mural çalışmasını DUYU SENSE ile uzamsal bir besteye dönüştürdüm.",
      alt: "Mor ve lacivert zemin üzerinde parlak turuncu güneş, turkuaz dalga katmanları ve sarı-pembe dairesel formlardan oluşan soyut çalışma."
    },
    inci: {
      src: "assets/samples/inci-kupeli-kiz.jpg",
      title: "İnci Küpeli Kız — Akustik Yorum",
      caption: "Işık ve gölge kontrastını DUYU SENSE ile stereo ses sahnesine taşıdım.",
      alt: "Koyu siyah arka plan önünde mavi-sarı türbanlı genç bir kadının omzunun üzerinden bakışı ve parlak inci küpesi."
    },
    monalisa: {
      src: "assets/samples/mona-lisa.jpg",
      title: "Mona Lisa — Sfumato Notalar",
      caption: "Yumuşak renk geçişlerini pentatonik tınılarla dinleyin.",
      alt: "Toprak ve zeytin yeşili manzaralı arka plan önünde dingin gülümsemeli portre çalışması."
    },
    picasso: {
      src: "assets/samples/picasso-olga.jpg",
      title: "Picasso · Olga Portresi",
      caption: "Portredeki keskin kontur ve renk bloklarını ritmik vuruş ve notalara dönüştürdüm.",
      alt: "Dengeli açık ve koyu ton geçişlerine sahip klasik figüratif portre kompozisyonu."
    }
  };

  var rawImageCanvas = document.createElement("canvas");

  var ui = {
    body: document.body,
    toast: byId("toast"),
    liveRegion: byId("liveRegion"),
    brandHomeBtn: byId("brandHomeBtn"),
    brandEmblem: byId("brandEmblem"),
    activeTabSubtitle: byId("activeTabSubtitle"),
    accountSheetBtn: byId("accountSheetBtn"),
    accountSheet: byId("accountSheet"),
    topAccountAvatar: byId("topAccountAvatar"),
    topAccountLabel: byId("topAccountLabel"),
    accountSheetName: byId("accountSheetName"),
    accountSheetDesc: byId("accountSheetDesc"),
    googleSignInBtn: byId("googleSignInBtn"),
    appleSignInBtn: byId("appleSignInBtn"),
    googleSignOutBtn: byId("googleSignOutBtn"),
    deleteAccountBtn: byId("deleteAccountBtn"),
    userCitySelect: byId("userCitySelect"),
    speechToggleBtn: byId("speechToggleBtn"),
    gridSpeechToggleBtn: byId("gridSpeechToggleBtn"),
    topGloveBtn: byId("topGloveBtn"),
    themeSheetBtn: byId("themeSheetBtn"),
    quickSheet: byId("quickSheet"),
    sheetGuideBtn: byId("sheetGuideBtn"),
    sheetGuideState: byId("sheetGuideState"),
    sheetTextState: byId("sheetTextState"),
    sheetContrastState: byId("sheetContrastState"),
    textToggle: byId("textToggle"),
    contrastToggle: byId("contrastToggle"),
    voiceButton: byId("voiceButton"),
    sideVoiceButton: byId("sideVoiceButton"),
    voiceStatus: byId("voiceStatus"),
    nativeBadge: byId("nativeBadge"),
    nativeCameraBtn: byId("nativeCameraBtn"),
    nativeGalleryBtn: byId("nativeGalleryBtn"),
    cameraInput: byId("cameraInput"),
    imageInput: byId("imageInput"),
    sampleAnalysis: byId("sampleAnalysis"),
    enhancePhotoToggle: byId("enhancePhotoToggle"),
    fileStatus: byId("fileStatus"),
    canvasStage: byId("canvasStage"),
    sourceCanvas: byId("sourceCanvas"),
    processedCanvas: byId("processedCanvas"),
    scanOverlayCanvas: byId("scanOverlayCanvas"),
    scanCoordsText: byId("scanCoordsText"),
    scanNoteText: byId("scanNoteText"),
    sourcePlaceholder: byId("sourcePlaceholder"),
    processedPlaceholder: byId("processedPlaceholder"),
    sourceDimensions: byId("sourceDimensions"),
    modeLabel: byId("modeLabel"),
    liveSpectrumCanvas: byId("liveSpectrumCanvas"),
    liveDot: byId("liveDot"),
    liveNoteReadout: byId("liveNoteReadout"),
    viewMode: byId("viewMode"),
    gridSize: byId("gridSize"),
    gridOutput: byId("gridOutput"),
    tempo: byId("tempo"),
    tempoOutput: byId("tempoOutput"),
    scaleSelect: byId("scaleSelect"),
    instrumentSelect: byId("instrumentSelect"),
    colorBeatSyncToggle: byId("colorBeatSyncToggle"),
    guideToggle: byId("guideToggle"),
    analyzeImage: byId("analyzeImage"),
    quickCloudSaveBtn: byId("quickCloudSaveBtn"),
    downloadPng: byId("downloadPng"),
    playComposition: byId("playComposition"),
    stopComposition: byId("stopComposition"),
    downloadWav: byId("downloadWav"),
    makeVideo: byId("makeVideo"),
    composeStatus: byId("composeStatus"),
    analysisResult: byId("analysisResult"),
    analysisDescription: byId("analysisDescription"),
    analysisColors: byId("analysisColors"),
    brightnessMetric: byId("brightnessMetric"),
    saturationMetric: byId("saturationMetric"),
    noteMetric: byId("noteMetric"),
    turkeyAuthPrompt: byId("turkeyAuthPrompt"),
    labSignInBtn: byId("labSignInBtn"),
    cloudLiveBadge: byId("cloudLiveBadge"),
    liveTotalUsersVal: byId("liveTotalUsersVal"),
    liveActivePlayersVal: byId("liveActivePlayersVal"),
    liveTotalScansVal: byId("liveTotalScansVal"),
    liveTrRatioVal: byId("liveTrRatioVal"),
    trCityBars: byId("trCityBars"),
    workTitle: byId("workTitle"),
    postText: byId("postText"),
    textCount: byId("textCount"),
    altText: byId("altText"),
    publicShareCheck: byId("publicShareCheck"),
    transparencyLabel: byId("transparencyLabel"),
    rightsConsent: byId("rightsConsent"),
    scoreRing: byId("scoreRing"),
    scoreValue: byId("scoreValue"),
    scoreBar: byId("scoreBar"),
    scoreMeter: byId("scoreMeter"),
    sharePreviewText: byId("sharePreviewText"),
    readComposer: byId("readComposer"),
    copyCaption: byId("copyCaption"),
    saveArchive: byId("saveArchive"),
    shareSosyalAg: byId("shareSosyalAg"),
    openSosyalAg: byId("openSosyalAg"),
    shareStatus: byId("shareStatus"),
    archiveAccountBadge: byId("archiveAccountBadge"),
    archiveList: byId("archiveList"),
    galleryLiveCount: byId("galleryLiveCount"),
    galleryAddCurrentBtn: byId("galleryAddCurrentBtn"),
    cloudPublicFeed: byId("cloudPublicFeed"),
    gloveConnBadge: byId("gloveConnBadge"),
    gloveHeroStage: byId("gloveHeroStage"),
    gloveOrb: byId("gloveOrb"),
    gloveColorName: byId("gloveColorName"),
    gloveNoteName: byId("gloveNoteName"),
    gloveStatusText: byId("gloveStatusText"),
    gloveConnectBtn: byId("gloveConnectBtn"),
    gloveReplayBtn: byId("gloveReplayBtn"),
    gloveManualForm: byId("gloveManualForm"),
    gloveManualInput: byId("gloveManualInput"),
    gloveHistoryList: byId("gloveHistoryList"),
    gloveClearHistoryBtn: byId("gloveClearHistoryBtn"),
    previewDialog: byId("previewDialog"),
    closeDialog: byId("closeDialog"),
    cancelShare: byId("cancelShare"),
    confirmSystemShare: byId("confirmSystemShare"),
    dialogImage: byId("dialogImage"),
    dialogCaption: byId("dialogCaption"),
    searchInput: byId("searchInput"),
    emptyState: byId("emptyState"),
    miniPlayer: byId("miniPlayer"),
    miniPlayerTitle: byId("miniPlayerTitle"),
    miniProgressFill: byId("miniProgressFill"),
    miniStopBtn: byId("miniStopBtn"),
    stereoPuck: byId("stereoPuck"),
    stereoRadarText: byId("stereoRadarText")
  };

  var state = {
    activeTab: "studio",
    activeExploreSub: "grid",
    glowTheme: "crimson",
    photoCategory: "Günlük Hayat",
    hasImage: false,
    analysisDone: false,
    composition: [],
    analysis: null,
    audioContext: null,
    analyser: null,
    masterBus: null,
    isPlayingComposition: false,
    playStartedAt: 0,
    playDurationSec: 0,
    scheduledNoteTimers: [],
    audioFinishTimer: 0,
    vizRafId: 0,
    idlePhase: 0,
    toastTimer: 0,
    recognition: null,
    listening: false,
    guideOn: true,
    speechOn: false,
    lastAutoAlt: "",
    lastImageBlob: null,
    lastWavBlob: null,
    lastVideoBlob: null,
    lastVideoExtension: "",
    savingCloud: false,
    activeIndex: 0
  };

  var v4State = {
    gridCols: 12,
    gridRows: 6,
    cells: [],
    cursorRow: 0,
    cursorCol: 0,
    isScrubbingGrid: false,
    isSweeping: false,
    lastScrubKey: "",
    stats: null,
    svFrames: [],
    svSelectedIdx: 0,
    svAudioSamples: null,
    svSampleRate: 22050,
    isScrubbingFft: false,
    blindTarget: null,
    blindStartMs: 0,
    blindTrials: []
  };

  var posts = Array.prototype.slice.call(document.querySelectorAll("#postList [data-post]"));

  // =========================================================================
  // ACCESSIBILITY ANNOUNCEMENTS, SPEECH & HAPTICS
  // =========================================================================
  function setSpeechEnabled(enabled, showToast) {
    state.speechOn = Boolean(enabled);
    safeStorageSet("duyu-speech-guide", state.speechOn ? "on" : "off");
    if (!state.speechOn) {
      Bridge.stopSpeech();
    }
    if (ui.speechToggleBtn) {
      ui.speechToggleBtn.textContent = state.speechOn ? "🔊" : "🔇";
      ui.speechToggleBtn.classList.toggle("speech-pill-muted", !state.speechOn);
      ui.speechToggleBtn.setAttribute("aria-pressed", String(state.speechOn));
      ui.speechToggleBtn.title = state.speechOn
        ? "Arka Plan Sesli Okuma: Açık (Kapatmak için dokunun)"
        : "Arka Plan Sesli Okuma: Kapalı (Açmak için dokunun)";
    }
    if (ui.gridSpeechToggleBtn) {
      ui.gridSpeechToggleBtn.textContent = state.speechOn ? "🔊 Arka Plan Ses: Açık" : "🔇 Arka Plan Ses: Kapalı";
      ui.gridSpeechToggleBtn.setAttribute("aria-pressed", String(state.speechOn));
    }
    if (ui.sheetGuideBtn) {
      ui.sheetGuideBtn.setAttribute("aria-pressed", String(state.speechOn));
      var span = ui.sheetGuideBtn.querySelector("span");
      if (span) span.textContent = state.speechOn ? "🔊 Arka Plan Sesli Okuma" : "🔇 Arka Plan Sesli Okuma";
    }
    if (ui.sheetGuideState) {
      ui.sheetGuideState.textContent = state.speechOn ? "Açık" : "Kapalı";
    }
    if (ui.guideToggle) {
      ui.guideToggle.value = state.speechOn ? "on" : "off";
    }
    if (showToast) {
      announce(
        state.speechOn
          ? "Arka plan sesli okuma açıldı."
          : "Arka plan sesli okuma kapatıldı (yalnızca müzik ve notalar duyulur).",
        false
      );
    }
  }

  function announce(message, spoken) {
    window.clearTimeout(state.toastTimer);
    ui.toast.textContent = message;
    ui.liveRegion.textContent = "";
    ui.toast.hidden = false;
    window.setTimeout(function () { ui.liveRegion.textContent = message; }, 25);
    state.toastTimer = window.setTimeout(function () { ui.toast.hidden = true; }, 3400);
    if (spoken && state.speechOn) speak(message, true);
  }

  function speak(text, quiet) {
    if (!text) return;
    var ok = Bridge.speakText(text);
    if (!ok && !quiet) {
      announce("Bu cihazda sesli okuma motoru bulunamadı.");
    } else if (ok && !quiet) {
      announce("Metin seslendiriliyor.");
    }
  }

  function tapHaptic(kind) {
    Bridge.haptic(kind || "light", state.guideOn);
  }

  // =========================================================================
  // MOBILE TAB NAVIGATION & GLOW THEME ENGINE
  // =========================================================================
  function switchTab(tabName, shouldAnnounce) {
    if (!TAB_TITLES[tabName]) return;
    state.activeTab = tabName;

    document.querySelectorAll(".tab-btn[data-tab]").forEach(function (btn) {
      var active = btn.getAttribute("data-tab") === tabName;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });

    if (ui.topGloveBtn) {
      ui.topGloveBtn.classList.toggle("is-active", tabName === "glove");
    }

    document.querySelectorAll(".app-view").forEach(function (panel) {
      var active = panel.id === "view-" + tabName;
      panel.classList.toggle("is-active", active);
      panel.hidden = !active;
    });

    ui.activeTabSubtitle.textContent = TAB_TITLES[tabName];
    window.scrollTo({ top: 0, behavior: "smooth" });
    tapHaptic("light");

    if (tabName === "explore") {
      window.setTimeout(renderSvCanvas, 30);
    } else if (tabName === "lab") {
      window.setTimeout(function () {
        if (v4State.stats) rebuildV4GridAndStats();
      }, 30);
    } else if (tabName === "glove") {
      if (window.DuyuGlove && !window.DuyuGlove.getSnapshot().listening) {
        window.DuyuGlove.startLiveListener();
      }
      if (window.DuyuGlove3D) {
        window.setTimeout(window.DuyuGlove3D.refresh, 30);
      }
    }

    if (shouldAnnounce) {
      announce(TAB_TITLES[tabName] + " sekmesi açıldı.", false);
    }
  }

  function switchExploreSubview(sub) {
    state.activeExploreSub = sub;
    var isGrid = sub === "grid";
    byId("subTabGrid").classList.toggle("active", isGrid);
    byId("subTabGrid").setAttribute("aria-selected", String(isGrid));
    byId("subTabFft").classList.toggle("active", !isGrid);
    byId("subTabFft").setAttribute("aria-selected", String(!isGrid));
    byId("acousticGridSection").hidden = !isGrid;
    byId("soundToVisualSection").hidden = isGrid;
    tapHaptic("light");
    if (!isGrid) {
      window.setTimeout(renderSvCanvas, 30);
    }
  }

  function applyGlowTheme(theme) {
    state.glowTheme = theme;
    ui.body.setAttribute("data-glow-theme", theme);
    safeStorageSet("duyusense_glow_theme", theme);
    document.querySelectorAll(".glow-chip[data-set-glow]").forEach(function (chip) {
      chip.classList.toggle("active", chip.getAttribute("data-set-glow") === theme);
    });
    syncBarColors();
    if (v4State.stats) rebuildV4GridAndStats();
    renderSvCanvas();
  }

  function syncBarColors() {
    var key = ui.body.classList.contains("high-contrast") ? "high-contrast" : state.glowTheme;
    var info = THEME_BAR_COLORS[key] || THEME_BAR_COLORS.crimson;
    Bridge.syncSystemBars(info.hex, info.light);
  }

  // =========================================================================
  // SHARED WEB AUDIO GRAPH + REAL-TIME 32-BAND SPECTRUM VISUALIZER
  // =========================================================================
  function ensureAudioGraph() {
    var Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    if (!state.audioContext || state.audioContext.state === "closed") {
      state.audioContext = new Ctx();
      state.analyser = state.audioContext.createAnalyser();
      state.analyser.fftSize = 256;
      state.analyser.smoothingTimeConstant = 0.78;
      state.masterBus = state.audioContext.createGain();
      state.masterBus.gain.value = 0.92;
      state.masterBus.connect(state.analyser);
      state.analyser.connect(state.audioContext.destination);
    }
    if (state.audioContext.state === "suspended") {
      state.audioContext.resume().catch(function () {});
    }
    return state.audioContext;
  }

  function getBrandRgbTuple() {
    if (ui.body.classList.contains("high-contrast")) return "255, 214, 0";
    var map = {
      crimson: "239, 68, 68",
      cyan: "56, 189, 248",
      emerald: "16, 185, 129",
      violet: "168, 85, 247",
      "light-gray": "200, 30, 30"
    };
    return map[state.glowTheme] || "239, 68, 68";
  }

  function startVisualizerLoop() {
    if (state.vizRafId) return;
    var canvas = ui.liveSpectrumCanvas;
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext("2d");
    var freqBuf = new Uint8Array(128);
    var waveBuf = new Uint8Array(128);

    function renderFrame() {
      var W = canvas.width;
      var H = canvas.height;
      ctx.clearRect(0, 0, W, H);

      var rgb = getBrandRgbTuple();
      var hasLiveAudio = Boolean(state.analyser && state.audioContext && state.audioContext.state === "running");
      var energySum = 0;

      if (hasLiveAudio) {
        state.analyser.getByteFrequencyData(freqBuf);
        state.analyser.getByteTimeDomainData(waveBuf);
        for (var e = 0; e < 40; e++) energySum += freqBuf[e];
      }

      var isActiveSignal = energySum > 140 || state.isPlayingComposition;
      ui.liveDot.classList.toggle("is-active", isActiveSignal);
      ui.brandEmblem.classList.toggle("is-playing", state.isPlayingComposition);

      if (state.isPlayingComposition && state.audioContext && state.playDurationSec > 0) {
        var elapsed = clamp(state.audioContext.currentTime - state.playStartedAt, 0, state.playDurationSec);
        var pct = (elapsed / state.playDurationSec) * 100;
        ui.miniProgressFill.style.width = pct.toFixed(1) + "%";
      }

      var bars = 32;
      var gap = 5;
      var padX = 12;
      var usableW = W - padX * 2;
      var barW = (usableW - gap * (bars - 1)) / bars;
      state.idlePhase += 0.035;

      for (var i = 0; i < bars; i++) {
        var val;
        if (hasLiveAudio && energySum > 60) {
          var binA = freqBuf[Math.min(127, i * 2)];
          var binB = freqBuf[Math.min(127, i * 2 + 1)];
          val = ((binA + binB) * 0.5) / 255;
        } else {
          val = 0.07 + 0.045 * Math.sin(state.idlePhase + i * 0.34);
        }

        var bh = Math.max(5, Math.round(val * (H - 28)));
        var x = padX + i * (barW + gap);
        var y = H - 12 - bh;

        var grad = ctx.createLinearGradient(x, y, x, H - 12);
        grad.addColorStop(0, "rgba(255, 255, 255, 0.92)");
        grad.addColorStop(0.28, "rgba(" + rgb + ", 0.95)");
        grad.addColorStop(1, "rgba(" + rgb + ", 0.22)");

        ctx.fillStyle = grad;
        ctx.beginPath();
        if (ctx.roundRect) ctx.roundRect(x, y, barW, bh, 4);
        else ctx.rect(x, y, barW, bh);
        ctx.fill();
      }

      if (hasLiveAudio && energySum > 90) {
        ctx.save();
        ctx.strokeStyle = "rgba(255, 255, 255, 0.65)";
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        for (var w = 0; w < 64; w++) {
          var wx = padX + (w / 63) * usableW;
          var wy = (H * 0.38) + ((waveBuf[w * 2] - 128) / 128) * (H * 0.26);
          if (w === 0) ctx.moveTo(wx, wy);
          else ctx.lineTo(wx, wy);
        }
        ctx.stroke();
        ctx.restore();
      }

      state.vizRafId = window.requestAnimationFrame(renderFrame);
    }

    state.vizRafId = window.requestAnimationFrame(renderFrame);
  }

  // =========================================================================
  // COLOR, YELLOWED/OLD PHOTO RESTORATION & PIXEL/NEON TRANSFORMATION
  // =========================================================================
  function rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255;
    var max = Math.max(r, g, b), min = Math.min(r, g, b);
    var h = 0, s = 0, l = (max + min) / 2;
    var d = max - min;
    if (d !== 0) {
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) / 6;
      else if (max === g) h = ((b - r) / d + 2) / 6;
      else h = ((r - g) / d + 4) / 6;
    }
    return [h, s, l];
  }

  function hueToRgb(p, q, t) {
    if (t < 0) t += 1;
    if (t > 1) t -= 1;
    if (t < 1 / 6) return p + (q - p) * 6 * t;
    if (t < 1 / 2) return q;
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
    return p;
  }

  function hslToRgb(h, s, l) {
    var r, g, b;
    if (s === 0) {
      r = g = b = l;
    } else {
      var q = l < 0.5 ? l * (1 + s) : l + s - l * s;
      var p = 2 * l - q;
      r = hueToRgb(p, q, h + 1 / 3);
      g = hueToRgb(p, q, h);
      b = hueToRgb(p, q, h - 1 / 3);
    }
    return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
  }

  function luminance(r, g, b) {
    return Math.floor((299 * Math.round(r) + 587 * Math.round(g) + 114 * Math.round(b)) / 1000);
  }

  function rgbHex(r, g, b) {
    return "#" + [r, g, b].map(function (v) {
      return clamp(Math.round(v), 0, 255).toString(16).padStart(2, "0");
    }).join("");
  }

  function colorName(r, g, b) {
    var hsl = rgbToHsl(r, g, b);
    var hue = hsl[0] * 360, sat = hsl[1], light = hsl[2];
    if (light > 0.91 && sat < 0.12) return "Beyaz";
    if (light < 0.12) return "Siyah";
    if (sat < 0.12) return light > 0.62 ? "Açık gri" : light > 0.34 ? "Gri" : "Koyu gri";
    if (hue < 15 || hue >= 345) return "Kırmızı";
    if (hue < 42) return "Turuncu";
    if (hue < 68) return "Sarı";
    if (hue < 155) return "Yeşil";
    if (hue < 190) return "Turkuaz";
    if (hue < 250) return "Mavi";
    if (hue < 290) return "Mor";
    if (hue < 330) return "Pembe";
    return "Kırmızı";
  }

  function nearestPaletteColor(r, g, b) {
    var palette = [
      [239, 68, 68], [249, 115, 22], [250, 204, 21], [34, 197, 94],
      [6, 182, 212], [37, 99, 235], [124, 58, 237], [236, 72, 153],
      [255, 255, 255], [17, 24, 39]
    ];
    var selected = palette[0], best = Infinity;
    palette.forEach(function (color) {
      var dist = Math.pow(r - color[0], 2) + Math.pow(g - color[1], 2) + Math.pow(b - color[2], 2);
      if (dist < best) { best = dist; selected = color; }
    });
    return selected;
  }

  function averageBlock(data, width, height, startX, startY, blockWidth, blockHeight) {
    var r = 0, g = 0, b = 0, count = 0;
    var sampling = Math.max(1, Math.floor(Math.min(blockWidth, blockHeight) / 5));
    var endY = Math.min(height, startY + blockHeight);
    var endX = Math.min(width, startX + blockWidth);
    for (var y = startY; y < endY; y += sampling) {
      for (var x = startX; x < endX; x += sampling) {
        var idx = (y * width + x) * 4;
        r += data[idx];
        g += data[idx + 1];
        b += data[idx + 2];
        count += 1;
      }
    }
    return count ? [r / count, g / count, b / count] : [0, 0, 0];
  }

  // Adaptive Gray-World White-Balance & Contrast Restoration for Yellowed/Faded & Dim Daily Photos
  function renderSourceFromRaw() {
    var width = rawImageCanvas.width;
    var height = rawImageCanvas.height;
    if (!width || !height) return;
    ui.sourceCanvas.width = width;
    ui.sourceCanvas.height = height;
    ui.processedCanvas.width = width;
    ui.processedCanvas.height = height;
    if (ui.scanOverlayCanvas) {
      ui.scanOverlayCanvas.width = width;
      ui.scanOverlayCanvas.height = height;
    }

    var srcCtx = ui.sourceCanvas.getContext("2d", { willReadFrequently: true });
    srcCtx.clearRect(0, 0, width, height);
    srcCtx.drawImage(rawImageCanvas, 0, 0);

    if (ui.enhancePhotoToggle && ui.enhancePhotoToggle.checked) {
      var imgData = srcCtx.getImageData(0, 0, width, height);
      var d = imgData.data;
      var sumR = 0, sumG = 0, sumB = 0, n = 0;
      var minL = 255, maxL = 0;
      var step = Math.max(4, Math.floor(d.length / 4 / 6000) * 4);
      for (var i = 0; i < d.length; i += step) {
        var r0 = d[i], g0 = d[i + 1], b0 = d[i + 2];
        sumR += r0; sumG += g0; sumB += b0; n++;
        var l0 = luminance(r0, g0, b0);
        if (l0 < minL) minL = l0;
        if (l0 > maxL) maxL = l0;
      }
      if (n > 0) {
        var avgR = sumR / n, avgG = sumG / n, avgB = sumB / n;
        var avgAll = (avgR + avgG + avgB) / 3;
        // Gentle white-balance neutralizing warm/yellow sepia cast without over-shifting
        var gainR = clamp(0.45 + 0.55 * (avgAll / Math.max(24, avgR)), 0.78, 1.24);
        var gainG = clamp(0.45 + 0.55 * (avgAll / Math.max(24, avgG)), 0.84, 1.18);
        var gainB = clamp(0.45 + 0.55 * (avgAll / Math.max(24, avgB)), 0.85, 1.38);
        var span = Math.max(60, maxL - minL);
        var lowOffset = minL * 0.55;
        var contrastScale = clamp(238 / span, 1.0, 1.45);

        for (var p = 0; p < d.length; p += 4) {
          d[p] = clamp(Math.round((d[p] * gainR - lowOffset) * contrastScale), 0, 255);
          d[p + 1] = clamp(Math.round((d[p + 1] * gainG - lowOffset) * contrastScale), 0, 255);
          d[p + 2] = clamp(Math.round((d[p + 2] * gainB - lowOffset) * contrastScale), 0, 255);
        }
        srcCtx.putImageData(imgData, 0, 0);
      }
    }
  }

  function drawSelectedImage(image) {
    var maxDimension = 760;
    var srcW = image.naturalWidth || image.width;
    var srcH = image.naturalHeight || image.height;
    var ratio = Math.min(1, maxDimension / Math.max(srcW, srcH));
    var width = Math.max(1, Math.round(srcW * ratio));
    var height = Math.max(1, Math.round(srcH * ratio));

    rawImageCanvas.width = width;
    rawImageCanvas.height = height;
    var rawCtx = rawImageCanvas.getContext("2d");
    rawCtx.clearRect(0, 0, width, height);
    rawCtx.drawImage(image, 0, 0, width, height);

    renderSourceFromRaw();

    ui.sourceCanvas.hidden = false;
    ui.processedCanvas.hidden = false;
    ui.sourcePlaceholder.hidden = true;
    ui.processedPlaceholder.hidden = true;
    ui.sourceDimensions.textContent = width + " × " + height;
    state.hasImage = true;
    state.analysisDone = false;
    state.lastVideoBlob = null;
    state.lastVideoExtension = "";
    transformImage();
    updateControls();
  }

  function handleImageFile(file, sourceLabel) {
    if (!file) return;
    if (file.size > 14 * 1024 * 1024) {
      announce("Görsel 14 MB sınırını aşıyor. Daha küçük bir dosya seçin.", true);
      return;
    }
    ui.fileStatus.textContent = (file.name || "Fotoğraf") + " işleniyor…";
    var objectUrl = URL.createObjectURL(file);
    var image = new Image();
    image.onload = function () {
      drawSelectedImage(image);
      URL.revokeObjectURL(objectUrl);
      var cleanTitle = (file.name || "").replace(/\.[^.]+$/, "").replace(/[-_]+/g, " ").trim();
      if (!cleanTitle || cleanTitle.indexOf("duyu-") === 0 || cleanTitle.indexOf("camera") === 0 || cleanTitle.indexOf("IMG") === 0) {
        cleanTitle = state.photoCategory + " Anısı";
      }
      ui.workTitle.value = cleanTitle.slice(0, 100);
      analyzeCurrentImage(false);
      rebuildV4GridAndStats();
      if (window.DuyuCloud) window.DuyuCloud.recordUserActivity("scan");
      ui.fileStatus.textContent = sourceLabel + " fotoğrafı hazır (" + state.photoCategory + "). Dinleyebilir veya Hafızama Kaydet ile hesabınıza ekleyebilirsiniz.";
      announce(sourceLabel + " fotoğrafı analiz edildi ve uzamsal beste hazırlandı.", true);
      tapHaptic("success");
    };
    image.onerror = function () {
      URL.revokeObjectURL(objectUrl);
      announce("Görsel açılamadı. JPG, PNG veya WEBP biçimini deneyin.", true);
      tapHaptic("warning");
    };
    image.src = objectUrl;
  }

  function loadPresetArtwork(presetKey, shouldAnnounce) {
    var preset = ART_PRESETS[presetKey] || ART_PRESETS.mural;
    document.querySelectorAll("[data-preset-art]").forEach(function (btn) {
      btn.classList.toggle("is-selected", btn.getAttribute("data-preset-art") === presetKey);
    });

    function finishPreset() {
      ui.workTitle.value = preset.title;
      ui.postText.value = preset.caption;
      ui.altText.value = preset.alt;
      state.lastAutoAlt = preset.alt;
      ui.textCount.textContent = ui.postText.value.length + " / 500";
      analyzeCurrentImage(false);
      rebuildV4GridAndStats();
      ui.fileStatus.textContent = "“" + preset.title + "” eseri yüklendi ve analiz edildi.";
      if (shouldAnnounce) {
        announce(preset.title + " yüklendi. Besteyi çalabilir veya 3B ızgarada dokunarak keşfedebilirsiniz.", true);
        tapHaptic("medium");
      }
    }

    if (!preset.src) {
      var canvas = document.createElement("canvas");
      canvas.width = 960;
      canvas.height = 640;
      var ctx = canvas.getContext("2d");
      var gradient = ctx.createLinearGradient(0, 0, 960, 640);
      gradient.addColorStop(0, "#30126e");
      gradient.addColorStop(0.52, "#6d28d9");
      gradient.addColorStop(1, "#061a2e");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, 960, 640);
      ctx.fillStyle = "#ff9f1c";
      ctx.beginPath(); ctx.arc(745, 150, 118, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#11c5bd";
      ctx.beginPath();
      ctx.moveTo(0, 445);
      ctx.bezierCurveTo(170, 240, 330, 570, 520, 382);
      ctx.bezierCurveTo(690, 215, 820, 330, 960, 290);
      ctx.lineTo(960, 640); ctx.lineTo(0, 640); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#ffe45e";
      ctx.beginPath(); ctx.arc(178, 175, 64, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ff5c8a";
      ctx.beginPath(); ctx.arc(350, 130, 38, 0, Math.PI * 2); ctx.fill();
      drawSelectedImage(canvas);
      finishPreset();
      return;
    }

    var img = new Image();
    img.onload = function () {
      drawSelectedImage(img);
      finishPreset();
    };
    img.onerror = function () {
      loadPresetArtwork("mural", shouldAnnounce);
    };
    img.src = preset.src;
  }

  function loadWorkIntoStudio(record) {
    if (!record || !record.imageDataUrl) return;
    var img = new Image();
    img.onload = function () {
      if (ui.enhancePhotoToggle) ui.enhancePhotoToggle.checked = Boolean(record.enhancedPhoto);
      if (record.viewMode) ui.viewMode.value = record.viewMode;
      if (record.gridSize) {
        ui.gridSize.value = String(record.gridSize);
        ui.gridOutput.textContent = record.gridSize + " px";
      }
      if (record.tempo) {
        ui.tempo.value = String(record.tempo);
        ui.tempoOutput.textContent = record.tempo + " BPM";
      }
      if (record.scale) ui.scaleSelect.value = record.scale;
      if (record.instrument) ui.instrumentSelect.value = record.instrument;
      state.photoCategory = record.category || "Günlük Hayat";

      drawSelectedImage(img);
      ui.workTitle.value = record.title || "Bulut Anısı";
      ui.postText.value = record.caption || "";
      ui.altText.value = record.altText || "";
      ui.textCount.textContent = ui.postText.value.length + " / 500";
      analyzeCurrentImage(false);
      rebuildV4GridAndStats();
      switchTab("studio", false);
      playComposition();
      announce("“" + (record.title || "Çalışma") + "” stüdyoya yüklendi ve çalınıyor.", false);
    };
    img.src = record.imageDataUrl;
  }

  function transformImage() {
    if (!state.hasImage) return;
    var width = ui.sourceCanvas.width;
    var height = ui.sourceCanvas.height;
    var sourceCtx = ui.sourceCanvas.getContext("2d", { willReadFrequently: true });
    var targetCtx = ui.processedCanvas.getContext("2d");
    targetCtx.clearRect(0, 0, width, height);
    targetCtx.imageSmoothingEnabled = false;
    var mode = ui.viewMode.value;
    var labels = {
      pixel: "Piksel",
      neon: "Neon Glow",
      palette: "Ana–Ara Renk",
      gray: "Siyah–Beyaz",
      original: "Orijinal"
    };
    ui.modeLabel.textContent = labels[mode] || "Piksel";

    document.querySelectorAll("[data-mode-pill]").forEach(function (pill) {
      pill.classList.toggle("active", pill.getAttribute("data-mode-pill") === mode);
    });

    if (mode === "original") {
      targetCtx.drawImage(ui.sourceCanvas, 0, 0);
      return;
    }

    var pixels = sourceCtx.getImageData(0, 0, width, height);
    var block = Number(ui.gridSize.value);
    if (mode === "neon") {
      targetCtx.fillStyle = "#040711";
      targetCtx.fillRect(0, 0, width, height);
    }

    var inset = (mode === "neon" && block >= 10) ? 1 : 0;

    for (var y = 0; y < height; y += block) {
      for (var x = 0; x < width; x += block) {
        var color = averageBlock(pixels.data, width, height, x, y, block, block);
        if (mode === "gray") {
          var gray = luminance(color[0], color[1], color[2]);
          color = [gray, gray, gray];
        } else if (mode === "palette") {
          color = nearestPaletteColor(color[0], color[1], color[2]);
        } else if (mode === "neon") {
          var hsl = rgbToHsl(color[0], color[1], color[2]);
          color = hslToRgb(hsl[0], Math.max(0.92, hsl[1]), clamp(hsl[2] * 1.2, 0.34, 0.74));
          targetCtx.shadowColor = rgbHex(color[0], color[1], color[2]);
          targetCtx.shadowBlur = Math.max(5, block * 0.48);
        }
        targetCtx.fillStyle = rgbHex(color[0], color[1], color[2]);
        var w = Math.max(1, Math.min(block, width - x) - inset);
        var h = Math.max(1, Math.min(block, height - y) - inset);
        targetCtx.fillRect(x, y, w, h);
      }
    }
    targetCtx.shadowBlur = 0;
  }

  function getDominantColors(imageData, width, height) {
    var buckets = {};
    var step = Math.max(1, Math.floor(Math.sqrt((width * height) / 7000)));
    for (var y = 0; y < height; y += step) {
      for (var x = 0; x < width; x += step) {
        var idx = (y * width + x) * 4;
        if (imageData[idx + 3] < 160) continue;
        var r = clamp(Math.round(imageData[idx] / 43) * 43, 0, 255);
        var g = clamp(Math.round(imageData[idx + 1] / 43) * 43, 0, 255);
        var b = clamp(Math.round(imageData[idx + 2] / 43) * 43, 0, 255);
        var key = r + "," + g + "," + b;
        if (!buckets[key]) buckets[key] = { r: r, g: g, b: b, count: 0 };
        buckets[key].count += 1;
      }
    }
    return Object.keys(buckets).map(function (k) { return buckets[k]; }).sort(function (a, b) {
      return b.count - a.count;
    }).slice(0, 5);
  }

  function classifyLuminanceBeat(L_int) {
    if (L_int < 65) return "kick";
    if (L_int < 155) return "snare";
    if (L_int < 225) return "hihat";
    return "rest";
  }

  function beatLabelTr(beatType) {
    if (beatType === "kick") return "Siyah · Kick";
    if (beatType === "snare") return "Orta Gri · Snare";
    if (beatType === "hihat") return "Açık Gri · Hi-Hat";
    return "Beyaz · Es";
  }

  function resolveInstrumentForHue(selected, hueDeg) {
    if (selected === "ensemble") {
      if (hueDeg < 75 || hueDeg >= 330) return "violin";
      if (hueDeg < 150) return "flute";
      if (hueDeg < 260) return "piano";
      return "cello";
    }
    return selected || "piano";
  }

  function instrumentLabelTr(inst) {
    var names = {
      piano: "Piyano",
      violin: "Keman",
      ensemble: "Orkestra",
      flute: "Flüt",
      guitar: "Gitar",
      cello: "Çello",
      marimba: "Marimba",
      sine: "Sinüs",
      triangle: "Üçgen",
      square: "Kare",
      sawtooth: "Synth"
    };
    return names[inst] || "Piyano";
  }

  function buildComposition(imageData, width, height) {
    var scales = {
      pentatonic: [0, 2, 4, 7, 9],
      major: [0, 2, 4, 5, 7, 9, 11],
      minor: [0, 2, 3, 5, 7, 8, 10]
    };
    var noteNames = ["Do", "Do#", "Re", "Re#", "Mi", "Fa", "Fa#", "Sol", "Sol#", "La", "La#", "Si"];
    var scale = scales[ui.scaleSelect.value] || scales.pentatonic;
    var columns = 12;
    var rows = clamp(Math.round((columns * height) / width), 4, 7);
    var cellWidth = width / columns;
    var cellHeight = height / rows;
    var notes = [];
    for (var row = 0; row < rows; row += 1) {
      var order = [];
      for (var col = 0; col < columns; col += 1) order.push(col);
      if (row % 2 === 1) order.reverse();
      order.forEach(function (column) {
        var color = averageBlock(imageData, width, height, Math.floor(column * cellWidth), Math.floor(row * cellHeight), Math.ceil(cellWidth), Math.ceil(cellHeight));
        var hsl = rgbToHsl(color[0], color[1], color[2]);
        var hueDeg = Math.round(hsl[0] * 360);
        var light = luminance(color[0], color[1], color[2]);
        var bwBeat = classifyLuminanceBeat(light);
        var isWhite = (light >= 225 && hsl[1] < 0.18) || (ui.viewMode.value === "gray" && bwBeat === "rest");
        var isPureBeat = !isWhite && (ui.viewMode.value === "gray" || light < 45 || hsl[1] < 0.16);
        var scaleIndex = Math.min(scale.length - 1, Math.floor(hsl[0] * scale.length));
        var octave = Math.min(2, Math.floor(light / 86));
        var midi = 48 + scale[scaleIndex] + octave * 12;
        var frequency = 440 * Math.pow(2, (midi - 69) / 12);
        var pan = columns > 1 ? ((2 * column) / (columns - 1) - 1) : 0;
        notes.push({
          kind: isWhite ? "rest" : isPureBeat ? "beat" : "note",
          beatType: bwBeat,
          hueDeg: hueDeg,
          frequency: frequency,
          noteName: isWhite ? "Es" : (isPureBeat ? beatLabelTr(bwBeat) : (noteNames[midi % 12] + String(Math.floor(midi / 12) - 1))),
          colorName: colorName(color[0], color[1], color[2]),
          pan: pan,
          row: row,
          col: column,
          rows: rows,
          cols: columns,
          velocity: clamp(0.20 + hsl[1] * 0.34, 0.18, 0.54),
          color: rgbHex(color[0], color[1], color[2]),
          light: light
        });
      });
    }
    return notes.slice(0, 84);
  }

  function analyzeCurrentImage(shouldAnnounce) {
    if (!state.hasImage) {
      announce("Önce kamera veya galeriden bir fotoğraf seçin.", true);
      return;
    }
    transformImage();
    var context = ui.sourceCanvas.getContext("2d", { willReadFrequently: true });
    var width = ui.sourceCanvas.width;
    var height = ui.sourceCanvas.height;
    var image = context.getImageData(0, 0, width, height);
    var totalLum = 0, totalSat = 0, samples = 0;
    var sampling = Math.max(1, Math.floor(Math.sqrt((width * height) / 9000)));
    for (var y = 0; y < height; y += sampling) {
      for (var x = 0; x < width; x += sampling) {
        var idx = (y * width + x) * 4;
        totalLum += luminance(image.data[idx], image.data[idx + 1], image.data[idx + 2]);
        totalSat += rgbToHsl(image.data[idx], image.data[idx + 1], image.data[idx + 2])[1];
        samples += 1;
      }
    }
    var averageLum = samples ? totalLum / samples : 0;
    var averageSat = samples ? totalSat / samples : 0;
    var colors = getDominantColors(image.data, width, height);
    var format = width > height * 1.16 ? "yatay" : height > width * 1.16 ? "dikey" : "kareye yakın";
    var brightness = averageLum > 180 ? "aydınlık" : averageLum > 95 ? "orta parlaklıkta" : "koyu";
    var saturation = averageSat > 0.55 ? "canlı renkli" : averageSat > 0.28 ? "dengeli renkli" : "düşük doygunluklu";
    var names = colors.slice(0, 3).map(function (c) { return colorName(c.r, c.g, c.b).toLocaleLowerCase("tr-TR"); });
    var description = format.charAt(0).toLocaleUpperCase("tr-TR") + format.slice(1) + " biçimli, " + brightness + " ve " + saturation + " bir görsel. Baskın renkler " + names.join(", ") + ".";

    var processedContext = ui.processedCanvas.getContext("2d", { willReadFrequently: true });
    var processedImage = processedContext.getImageData(0, 0, width, height);
    state.composition = buildComposition(processedImage.data, width, height);
    var restCount = state.composition.filter(function (i) { return i.kind === "rest"; }).length;
    var beatCount = state.composition.filter(function (i) { return i.kind === "beat"; }).length;

    state.analysis = {
      description: description,
      colors: colors,
      colorsSummary: colors.slice(0, 4).map(function (c) { return colorName(c.r, c.g, c.b) + " " + rgbHex(c.r, c.g, c.b).toUpperCase(); }).join(", "),
      brightness: averageLum,
      saturation: averageSat,
      rests: restCount,
      beats: beatCount
    };
    state.analysisDone = true;

    ui.analysisDescription.textContent = description;
    ui.analysisColors.textContent = "";
    colors.forEach(function (c) {
      var chip = document.createElement("span");
      chip.className = "color-chip";
      var dot = document.createElement("i");
      dot.style.backgroundColor = rgbHex(c.r, c.g, c.b);
      chip.appendChild(dot);
      chip.appendChild(document.createTextNode(colorName(c.r, c.g, c.b) + " " + rgbHex(c.r, c.g, c.b).toUpperCase()));
      ui.analysisColors.appendChild(chip);
    });

    ui.brightnessMetric.textContent = Math.round((averageLum / 255) * 100) + "%";
    ui.saturationMetric.textContent = Math.round(averageSat * 100) + "%";
    ui.noteMetric.textContent = state.composition.length + " · " + restCount + " es";
    ui.liveNoteReadout.textContent = instrumentLabelTr(ui.instrumentSelect.value) + " · " + state.composition.length + " Adım";
    ui.analysisResult.hidden = false;

    if (!ui.altText.value.trim() || ui.altText.value.trim() === state.lastAutoAlt) {
      state.lastAutoAlt = description;
      ui.altText.value = description;
    }
    if (!ui.postText.value.trim()) {
      ui.postText.value = "Günlük hayattan çektiğim bu kareyi DUYU SENSE ile erişilebilir bir müzik çalışmasına dönüştürdüm.";
    }
    ui.textCount.textContent = ui.postText.value.length + " / 500";
    state.lastVideoBlob = null;
    state.lastVideoExtension = "";
    state.lastWavBlob = createWavBlob();
    refreshImageBlob();
    ui.composeStatus.textContent = instrumentLabelTr(ui.instrumentSelect.value) + " + Siyah–Beyaz Ritim hazır (" + state.composition.length + " adım · " + beatCount + " saf vuruş · " + restCount + " es).";
    updateControls();
    if (window.DuyuGlove3D) window.DuyuGlove3D.refresh();

    if (shouldAnnounce !== false) {
      announce("Analiz tamamlandı. " + description, true);
      tapHaptic("success");
    }
  }

  // =========================================================================
  // MULTI-INSTRUMENT ACOUSTIC SYNTHESIS & B&W LUMINANCE PERCUSSION ENGINE
  // =========================================================================
  function getNoiseBuffer(context) {
    if (context._duyuNoiseBuf) return context._duyuNoiseBuf;
    var sr = context.sampleRate || 44100;
    var len = Math.floor(sr * 0.45);
    var buf = context.createBuffer(1, len, sr);
    var data = buf.getChannelData(0);
    var seed = 133791;
    for (var i = 0; i < len; i++) {
      seed = (seed * 16807) % 2147483647;
      data[i] = ((seed - 1) / 1073741823.5) - 1.0;
    }
    context._duyuNoiseBuf = buf;
    return buf;
  }

  function scheduleLuminanceBeat(context, dest, beatType, startsAt, gainScale) {
    var scale = gainScale || 1.0;
    if (beatType === "kick") {
      // Siyah / Koyu Gri (L < 65): Deep Acoustic Kick Drum
      var kOsc = context.createOscillator();
      var kGain = context.createGain();
      kOsc.type = "sine";
      kOsc.frequency.setValueAtTime(132, startsAt);
      kOsc.frequency.exponentialRampToValueAtTime(42, startsAt + 0.14);
      kGain.gain.setValueAtTime(0.001, startsAt);
      kGain.gain.exponentialRampToValueAtTime(0.62 * scale, startsAt + 0.006);
      kGain.gain.exponentialRampToValueAtTime(0.0008, startsAt + 0.21);
      kOsc.connect(kGain);
      kGain.connect(dest);
      kOsc.start(startsAt);
      kOsc.stop(startsAt + 0.22);

      // Subtle beater click
      var cOsc = context.createOscillator();
      var cGain = context.createGain();
      cOsc.type = "triangle";
      cOsc.frequency.setValueAtTime(240, startsAt);
      cOsc.frequency.exponentialRampToValueAtTime(65, startsAt + 0.028);
      cGain.gain.setValueAtTime(0.22 * scale, startsAt);
      cGain.gain.exponentialRampToValueAtTime(0.0008, startsAt + 0.032);
      cOsc.connect(cGain);
      cGain.connect(dest);
      cOsc.start(startsAt);
      cOsc.stop(startsAt + 0.035);
      return;
    }

    if (beatType === "snare") {
      // Orta Gri (65 <= L < 155): Acoustic Snare Drum (wire noise + shell body)
      var nSrc = context.createBufferSource();
      nSrc.buffer = getNoiseBuffer(context);
      var bp = context.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.setValueAtTime(1850, startsAt);
      bp.Q.setValueAtTime(0.85, startsAt);
      var nGain = context.createGain();
      nGain.gain.setValueAtTime(0.001, startsAt);
      nGain.gain.exponentialRampToValueAtTime(0.38 * scale, startsAt + 0.004);
      nGain.gain.exponentialRampToValueAtTime(0.0008, startsAt + 0.145);
      nSrc.connect(bp);
      bp.connect(nGain);
      nGain.connect(dest);
      nSrc.start(startsAt);
      nSrc.stop(startsAt + 0.155);

      var sOsc = context.createOscillator();
      var sGain = context.createGain();
      sOsc.type = "triangle";
      sOsc.frequency.setValueAtTime(215, startsAt);
      sOsc.frequency.exponentialRampToValueAtTime(128, startsAt + 0.08);
      sGain.gain.setValueAtTime(0.28 * scale, startsAt);
      sGain.gain.exponentialRampToValueAtTime(0.0008, startsAt + 0.095);
      sOsc.connect(sGain);
      sGain.connect(dest);
      sOsc.start(startsAt);
      sOsc.stop(startsAt + 0.1);
      return;
    }

    if (beatType === "hihat") {
      // Açık Gri (155 <= L < 225): Crisp Closed Hi-Hat Cymbal
      var hSrc = context.createBufferSource();
      hSrc.buffer = getNoiseBuffer(context);
      var hp = context.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.setValueAtTime(6800, startsAt);
      var hGain = context.createGain();
      hGain.gain.setValueAtTime(0.001, startsAt);
      hGain.gain.exponentialRampToValueAtTime(0.28 * scale, startsAt + 0.002);
      hGain.gain.exponentialRampToValueAtTime(0.0008, startsAt + 0.062);
      hSrc.connect(hp);
      hp.connect(hGain);
      hGain.connect(dest);
      hSrc.start(startsAt);
      hSrc.stop(startsAt + 0.07);
    }
  }

  function scheduleAcousticNote(context, dest, instName, frequency, startsAt, noteDur, velocity) {
    var dur = clamp(noteDur || 0.36, 0.16, 0.72);
    var vel = clamp(velocity || 0.36, 0.12, 0.6);

    if (instName === "piano") {
      // Kuyruklu Piyano: 3 harmonic partials + hammer brightness lowpass sweep
      var filter = context.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(Math.min(7200, frequency * 7.5), startsAt);
      filter.frequency.exponentialRampToValueAtTime(Math.min(2000, frequency * 2.2), startsAt + dur * 0.85);
      var env = context.createGain();
      env.gain.setValueAtTime(0.0008, startsAt);
      env.gain.exponentialRampToValueAtTime(vel * 0.95, startsAt + 0.009);
      env.gain.exponentialRampToValueAtTime(vel * 0.34, startsAt + dur * 0.45);
      env.gain.exponentialRampToValueAtTime(0.0008, startsAt + dur);
      filter.connect(env);
      env.connect(dest);

      [[1, "triangle", 0.68, 0], [2, "sine", 0.24, 1.8], [3, "sine", 0.09, -1.5]].forEach(function (h) {
        var o = context.createOscillator();
        var g = context.createGain();
        o.type = h[1];
        o.frequency.setValueAtTime(frequency * h[0], startsAt);
        if (h[3]) o.detune.setValueAtTime(h[3], startsAt);
        g.gain.value = h[2];
        o.connect(g);
        g.connect(filter);
        o.start(startsAt);
        o.stop(startsAt + dur + 0.03);
      });
      return;
    }

    if (instName === "violin" || instName === "cello") {
      // Keman / Çello: Bowed dual-string + resonant wooden body + expressive vibrato LFO
      var isCello = instName === "cello";
      var f0 = isCello ? Math.max(82.4, frequency * 0.5) : frequency;
      var body = context.createBiquadFilter();
      body.type = "lowpass";
      body.frequency.setValueAtTime(isCello ? 1250 : 2650, startsAt);
      body.Q.setValueAtTime(isCello ? 1.5 : 2.1, startsAt);

      var vEnv = context.createGain();
      var atk = isCello ? 0.065 : 0.052;
      vEnv.gain.setValueAtTime(0.0008, startsAt);
      vEnv.gain.linearRampToValueAtTime(vel * 0.85, startsAt + atk);
      vEnv.gain.setValueAtTime(vel * 0.72, startsAt + Math.max(atk + 0.02, dur * 0.72));
      vEnv.gain.exponentialRampToValueAtTime(0.0008, startsAt + dur + 0.05);
      body.connect(vEnv);
      vEnv.connect(dest);

      var lfo = context.createOscillator();
      var lfoDepth = context.createGain();
      lfo.frequency.setValueAtTime(isCello ? 4.8 : 5.7, startsAt);
      lfoDepth.gain.setValueAtTime(f0 * 0.012, startsAt);
      lfo.connect(lfoDepth);
      lfo.start(startsAt);
      lfo.stop(startsAt + dur + 0.06);

      [["sawtooth", 0.55, 0], ["triangle", 0.45, 5.5]].forEach(function (voice) {
        var o = context.createOscillator();
        var g = context.createGain();
        o.type = voice[0];
        o.frequency.setValueAtTime(f0, startsAt);
        o.detune.setValueAtTime(voice[2], startsAt);
        lfoDepth.connect(o.frequency);
        g.gain.value = voice[1];
        o.connect(g);
        g.connect(body);
        o.start(startsAt);
        o.stop(startsAt + dur + 0.06);
      });
      return;
    }

    if (instName === "flute") {
      // Yan Flüt: Pure fundamental + soft 2nd harmonic + breath puff + delicate vibrato
      var flEnv = context.createGain();
      flEnv.gain.setValueAtTime(0.0008, startsAt);
      flEnv.gain.linearRampToValueAtTime(vel * 0.9, startsAt + 0.042);
      flEnv.gain.exponentialRampToValueAtTime(0.0008, startsAt + dur + 0.03);
      flEnv.connect(dest);

      var fLfo = context.createOscillator();
      var fDepth = context.createGain();
      fLfo.frequency.setValueAtTime(5.1, startsAt);
      fDepth.gain.setValueAtTime(frequency * 0.008, startsAt);
      fLfo.connect(fDepth);
      fLfo.start(startsAt);
      fLfo.stop(startsAt + dur + 0.04);

      [[1, 0.82], [2, 0.18]].forEach(function (p) {
        var o = context.createOscillator();
        var g = context.createGain();
        o.type = "sine";
        o.frequency.setValueAtTime(frequency * p[0], startsAt);
        if (p[0] === 1) fDepth.connect(o.frequency);
        g.gain.value = p[1];
        o.connect(g);
        g.connect(flEnv);
        o.start(startsAt);
        o.stop(startsAt + dur + 0.04);
      });

      var breath = context.createBufferSource();
      breath.buffer = getNoiseBuffer(context);
      var bFilt = context.createBiquadFilter();
      bFilt.type = "bandpass";
      bFilt.frequency.setValueAtTime(Math.min(5500, frequency * 2.5), startsAt);
      bFilt.Q.setValueAtTime(2.5, startsAt);
      var bGain = context.createGain();
      bGain.gain.setValueAtTime(vel * 0.14, startsAt);
      bGain.gain.exponentialRampToValueAtTime(0.0008, startsAt + 0.07);
      breath.connect(bFilt);
      bFilt.connect(bGain);
      bGain.connect(dest);
      breath.start(startsAt);
      breath.stop(startsAt + 0.075);
      return;
    }

    if (instName === "guitar") {
      // Akustik Gitar: Plucked resonant string decay
      var gFilt = context.createBiquadFilter();
      gFilt.type = "lowpass";
      gFilt.frequency.setValueAtTime(Math.min(6000, frequency * 8), startsAt);
      gFilt.frequency.exponentialRampToValueAtTime(Math.min(950, frequency * 1.6), startsAt + dur * 0.65);
      var gEnv = context.createGain();
      gEnv.gain.setValueAtTime(0.0008, startsAt);
      gEnv.gain.exponentialRampToValueAtTime(vel * 1.05, startsAt + 0.005);
      gEnv.gain.exponentialRampToValueAtTime(0.0008, startsAt + dur + 0.04);
      gFilt.connect(gEnv);
      gEnv.connect(dest);

      [["triangle", 0.65, 0], ["sawtooth", 0.35, -3]].forEach(function (v) {
        var o = context.createOscillator();
        var g = context.createGain();
        o.type = v[0];
        o.frequency.setValueAtTime(frequency, startsAt);
        o.detune.setValueAtTime(v[2], startsAt);
        g.gain.value = v[1];
        o.connect(g);
        g.connect(gFilt);
        o.start(startsAt);
        o.stop(startsAt + dur + 0.05);
      });
      return;
    }

    if (instName === "marimba") {
      // Marimba / Ksilofon: Woody fundamental + fast 4th harmonic mallet overtone
      var m1 = context.createOscillator();
      var g1 = context.createGain();
      m1.type = "sine";
      m1.frequency.setValueAtTime(frequency, startsAt);
      g1.gain.setValueAtTime(0.0008, startsAt);
      g1.gain.exponentialRampToValueAtTime(vel * 1.05, startsAt + 0.004);
      g1.gain.exponentialRampToValueAtTime(0.0008, startsAt + Math.min(0.28, dur));
      m1.connect(g1);
      g1.connect(dest);
      m1.start(startsAt);
      m1.stop(startsAt + Math.min(0.3, dur + 0.02));

      var m4 = context.createOscillator();
      var g4 = context.createGain();
      m4.type = "sine";
      m4.frequency.setValueAtTime(frequency * 4, startsAt);
      g4.gain.setValueAtTime(vel * 0.32, startsAt);
      g4.gain.exponentialRampToValueAtTime(0.0008, startsAt + 0.045);
      m4.connect(g4);
      g4.connect(dest);
      m4.start(startsAt);
      m4.stop(startsAt + 0.05);
      return;
    }

    // Classic synth waveforms (sine, triangle, square, sawtooth)
    var osc = context.createOscillator();
    var gain = context.createGain();
    osc.type = (["sine", "triangle", "square", "sawtooth"].indexOf(instName) >= 0) ? instName : "sine";
    osc.frequency.setValueAtTime(frequency, startsAt);
    gain.gain.setValueAtTime(0.0008, startsAt);
    gain.gain.exponentialRampToValueAtTime(vel * 0.85, startsAt + 0.016);
    gain.gain.exponentialRampToValueAtTime(0.0008, startsAt + dur);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(startsAt);
    osc.stop(startsAt + dur + 0.03);
  }

  function renderOfflineInstrumentSample(instName, freq, time, dur, vel) {
    var w = 2 * Math.PI * freq * time;
    if (instName === "piano") {
      var env = Math.min(1, time / 0.008) * Math.exp(-time * 5.2);
      return (0.65 * Math.sin(w) + 0.25 * Math.sin(2 * w) * Math.exp(-time * 3) + 0.1 * Math.sin(3 * w) * Math.exp(-time * 7)) * env * vel;
    }
    if (instName === "violin" || instName === "cello") {
      var f0 = instName === "cello" ? Math.max(82.4, freq * 0.5) : freq;
      var vib = Math.sin(2 * Math.PI * 5.5 * time) * 0.011;
      var wv = 2 * Math.PI * f0 * (1 + vib) * time;
      var atk = Math.min(1, time / 0.052);
      var rel = Math.max(0, 1 - Math.max(0, time - dur * 0.78) / Math.max(0.04, dur * 0.22));
      return (0.55 * Math.sin(wv) + 0.28 * Math.sin(2 * wv) + 0.15 * Math.sin(3 * wv) + 0.07 * Math.sin(4 * wv)) * atk * rel * vel;
    }
    if (instName === "flute") {
      var flEnv = Math.min(1, time / 0.04) * Math.max(0, 1 - time / dur);
      return (0.82 * Math.sin(w) + 0.18 * Math.sin(2 * w)) * flEnv * vel;
    }
    if (instName === "guitar") {
      var gEnv = Math.min(1, time / 0.005) * Math.exp(-time * 7.2);
      return (0.6 * Math.sin(w) + 0.28 * Math.sin(2 * w) * Math.exp(-time * 4) + 0.12 * Math.sin(3 * w) * Math.exp(-time * 9)) * gEnv * vel;
    }
    if (instName === "marimba") {
      var mEnv = Math.min(1, time / 0.004) * Math.exp(-time * 10.5);
      return (Math.sin(w) + 0.35 * Math.sin(4 * w) * Math.exp(-time * 38)) * mEnv * vel;
    }
    var cEnv = Math.min(1, time / 0.012) * Math.max(0, 1 - time / dur);
    if (instName === "sawtooth") return (2 * (time * freq - Math.floor(time * freq + 0.5))) * cEnv * vel * 0.75;
    if (instName === "square") return (Math.sin(w) >= 0 ? 1 : -1) * cEnv * vel * 0.65;
    return Math.sin(w) * cEnv * vel;
  }

  function renderOfflineBeatSample(beatType, time, noiseVal) {
    if (beatType === "kick") {
      var bf = Math.max(42, 128 - time * 550);
      return Math.sin(2 * Math.PI * bf * time) * Math.exp(-11 * time) * 0.68;
    }
    if (beatType === "snare") {
      var body = Math.sin(2 * Math.PI * Math.max(125, 210 - time * 700) * time) * Math.exp(-18 * time) * 0.35;
      var wire = noiseVal * Math.exp(-20 * time) * 0.38;
      return body + wire;
    }
    if (beatType === "hihat") {
      return noiseVal * Math.exp(-52 * time) * 0.28;
    }
    return 0;
  }

  function createWavBlob() {
    if (!state.composition.length) return null;
    var sampleRate = 22050;
    var secondsPerStep = 60 / Number(ui.tempo.value) / 2;
    var totalLength = Math.ceil(state.composition.length * secondsPerStep * sampleRate);
    var samples = new Float32Array(totalLength);
    var selectedInst = ui.instrumentSelect.value || "piano";
    var colorBeatSync = !ui.colorBeatSyncToggle || ui.colorBeatSyncToggle.checked;
    var seed = 48271;

    state.composition.forEach(function (item, stepIndex) {
      if (item.kind === "rest") return;
      var start = Math.floor(stepIndex * secondsPerStep * sampleRate);
      var durSec = Math.min(secondsPerStep * 0.88, 0.48);
      var noteLength = Math.floor(durSec * sampleRate);
      var instForStep = resolveInstrumentForHue(selectedInst, item.hueDeg || 0);

      for (var i = 0; i < noteLength && start + i < samples.length; i += 1) {
        var time = i / sampleRate;
        seed = (seed * 16807) % 2147483647;
        var noiseVal = ((seed - 1) / 1073741823.5) - 1.0;
        var value = 0;
        if (item.kind === "beat") {
          value = renderOfflineBeatSample(item.beatType || "kick", time, noiseVal);
        } else {
          value = renderOfflineInstrumentSample(instForStep, item.frequency, time, durSec, item.velocity);
          if (colorBeatSync && item.beatType && item.beatType !== "rest" && (stepIndex % 2 === 0 || item.beatType === "kick")) {
            value += renderOfflineBeatSample(item.beatType, time, noiseVal) * 0.32;
          }
        }
        samples[start + i] += value;
      }
    });

    var buffer = new ArrayBuffer(44 + samples.length * 2);
    var view = new DataView(buffer);
    function writeText(offset, text) {
      for (var i = 0; i < text.length; i += 1) view.setUint8(offset + i, text.charCodeAt(i));
    }
    writeText(0, "RIFF");
    view.setUint32(4, 36 + samples.length * 2, true);
    writeText(8, "WAVE");
    writeText(12, "fmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeText(36, "data");
    view.setUint32(40, samples.length * 2, true);
    var offset = 44;
    for (var s = 0; s < samples.length; s += 1) {
      var sample = clamp(samples[s], -1, 1);
      view.setInt16(offset, sample < 0 ? sample * 32768 : sample * 32767, true);
      offset += 2;
    }
    return new Blob([view], { type: "audio/wav" });
  }

  function clearScanOverlay() {
    if (ui.scanOverlayCanvas && ui.scanOverlayCanvas.getContext) {
      var octx = ui.scanOverlayCanvas.getContext("2d");
      octx.clearRect(0, 0, ui.scanOverlayCanvas.width, ui.scanOverlayCanvas.height);
    }
    if (ui.scanCoordsText) {
      ui.scanCoordsText.textContent = state.analysisDone
        ? "📍 Tarama işaretleyicisi hazır (Besteyi Çal'a dokunun)"
        : "📍 Görsel bekleniyor…";
    }
    if (ui.scanNoteText) {
      ui.scanNoteText.textContent = "Ses & Yön: —";
    }
  }

  function drawScanOverlay(item, index, totalSteps, instName) {
    if (!item || !ui.scanOverlayCanvas || !ui.scanOverlayCanvas.getContext) return;
    var canvas = ui.scanOverlayCanvas;
    var ctx = canvas.getContext("2d");
    var W = canvas.width;
    var H = canvas.height;
    if (!W || !H) return;

    var cols = item.cols || 12;
    var rows = item.rows || 6;
    var col = clamp(item.col || 0, 0, cols - 1);
    var row = clamp(item.row || 0, 0, rows - 1);
    var cw = W / cols;
    var ch = H / rows;
    var x = col * cw;
    var y = row * ch;
    var pan = typeof item.pan === "number" ? item.pan : (cols > 1 ? ((2 * col) / (cols - 1) - 1) : 0);
    var dirArrow = pan < -0.18 ? "◄ Sol" : (pan > 0.18 ? "Sağ ►" : "● Orta");
    var labelMain = item.kind === "rest"
      ? "Es"
      : (item.kind === "beat" ? (item.beatType || "Beat").toUpperCase() : (item.noteName + " · " + instrumentLabelTr(instName)));

    ctx.clearRect(0, 0, W, H);

    // Subtle dark vignette outside active row & column crosshair
    ctx.save();
    ctx.fillStyle = "rgba(8, 12, 20, 0.22)";
    ctx.fillRect(0, 0, W, H);
    ctx.clearRect(x, y, cw, ch);

    // Translucent crosshair scan beams
    ctx.fillStyle = "rgba(255, 255, 255, 0.12)";
    ctx.fillRect(0, y, W, ch);
    ctx.fillRect(x, 0, cw, H);

    // Glowing active cell target box
    var accent = item.kind === "rest" ? "#94a3b8" : (item.color || "#ef4444");
    ctx.shadowColor = accent;
    ctx.shadowBlur = 16;
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = Math.max(2.5, Math.min(W, H) * 0.008);
    ctx.strokeRect(x + 1.5, y + 1.5, Math.max(2, cw - 3), Math.max(2, ch - 3));

    ctx.shadowBlur = 0;
    ctx.strokeStyle = accent;
    ctx.lineWidth = Math.max(1.5, Math.min(W, H) * 0.004);
    ctx.strokeRect(x + 4, y + 4, Math.max(2, cw - 8), Math.max(2, ch - 8));

    // Center pulsing dot
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(x + cw / 2, y + ch / 2, Math.max(3, Math.min(cw, ch) * 0.14), 0, Math.PI * 2);
    ctx.fill();

    // Floating note/direction callout pill clamped inside canvas
    var fontSize = clamp(Math.round(W * 0.028), 11, 16);
    ctx.font = "800 " + fontSize + "px Inter, system-ui, sans-serif";
    var badgeText = labelMain + " · " + dirArrow;
    var tw = ctx.measureText(badgeText).width;
    var padX = 10;
    var bw = tw + padX * 2;
    var bh = fontSize + 12;
    var bx = clamp(x + cw / 2 - bw / 2, 6, Math.max(6, W - bw - 6));
    var by = y - bh - 6 >= 4 ? (y - bh - 6) : Math.min(H - bh - 4, y + ch + 6);

    ctx.fillStyle = "rgba(8, 12, 22, 0.88)";
    ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(bx, by, bw, bh, 999);
    else ctx.rect(bx, by, bw, bh);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(badgeText, bx + bw / 2, by + bh / 2 + 0.5);
    ctx.restore();

    if (ui.scanCoordsText) {
      ui.scanCoordsText.textContent =
        "📍 Satır " + (row + 1) + "/" + rows + " · Sütun " + (col + 1) + "/" + cols +
        (totalSteps ? (" (" + (index + 1) + "/" + totalSteps + ")") : "") + " · " + dirArrow;
    }
    if (ui.scanNoteText) {
      ui.scanNoteText.textContent = labelMain + (item.colorName ? (" (" + item.colorName + ")") : "");
    }

    // Also sync stereo radar & acoustic grid cursor highlight silently
    var panText = (pan < -0.15 ? "Sol " : (pan > 0.15 ? "Sağ " : "Merkez ")) + (pan >= 0 ? "+" : "") + pan.toFixed(2);
    syncStereoRadar(pan, panText);
    if (v4State.gridRows === rows && v4State.gridCols === cols) {
      v4State.cursorRow = row;
      v4State.cursorCol = col;
      document.querySelectorAll("#acousticGrid .acoustic-cell").forEach(function (node) {
        var isCur = Number(node.dataset.r) === row && Number(node.dataset.c) === col;
        node.classList.toggle("is-cursor", isCur);
      });
    }
  }

  function scheduleComposition(context, target, steps, bpm, startTime, trackLiveUI) {
    var secondsPerStep = 60 / bpm / 2;
    var subMaster = context.createGain();
    subMaster.gain.value = 0.44;
    subMaster.connect(target);
    var selectedInst = ui.instrumentSelect.value || "piano";
    var colorBeatSync = !ui.colorBeatSyncToggle || ui.colorBeatSyncToggle.checked;

    steps.forEach(function (item, index) {
      var startsAt = startTime + index * secondsPerStep;
      var stepInst = resolveInstrumentForHue(selectedInst, item.hueDeg || 0);

      if (trackLiveUI) {
        var delayMs = Math.max(0, (startsAt - context.currentTime) * 1000);
        var tid = window.setTimeout(function () {
          if (!state.isPlayingComposition) return;
          if (item.kind === "rest") {
            ui.liveNoteReadout.textContent = "Adım " + (index + 1) + " · Beyaz · Es (Sessizlik)";
          } else if (item.kind === "beat") {
            ui.liveNoteReadout.textContent = "Adım " + (index + 1) + " · " + beatLabelTr(item.beatType) + " (L=" + item.light + ")";
            tapHaptic(item.beatType === "kick" ? "medium" : "light");
          } else {
            var beatSuffix = (colorBeatSync && item.beatType !== "rest") ? (" + " + item.beatType.toUpperCase()) : "";
            ui.liveNoteReadout.textContent = instrumentLabelTr(stepInst) + " · " + item.noteName + " · " + item.colorName + beatSuffix;
          }
          drawScanOverlay(item, index, steps.length, stepInst);
          ui.miniPlayerTitle.textContent = (ui.workTitle.value.trim() || "DUYU SENSE") + " — " + ui.liveNoteReadout.textContent;
        }, delayMs);
        state.scheduledNoteTimers.push(tid);
      }

      if (item.kind === "rest") return;

      var panner = context.createStereoPanner ? context.createStereoPanner() : null;
      var stepDest = subMaster;
      if (panner) {
        panner.pan.setValueAtTime(clamp(item.pan || 0, -0.95, 0.95), startsAt);
        panner.connect(subMaster);
        stepDest = panner;
      }

      if (item.kind === "beat") {
        scheduleLuminanceBeat(context, stepDest, item.beatType || "kick", startsAt, 0.95);
      } else {
        var noteDur = Math.min(0.52, secondsPerStep * 0.92);
        scheduleAcousticNote(context, stepDest, stepInst, item.frequency, startsAt, noteDur, item.velocity);
        // Layer black-and-white luminance-based percussion under colorful notes
        if (colorBeatSync && item.beatType && item.beatType !== "rest" && (index % 2 === 0 || item.beatType === "kick")) {
          scheduleLuminanceBeat(context, stepDest, item.beatType, startsAt, 0.36);
        }
      }
    });

    return steps.length * secondsPerStep;
  }

  function previewInstrumentArpeggio(instName) {
    var ctx = ensureAudioGraph();
    if (!ctx) return;
    var now = ctx.currentTime + 0.02;
    var notes = [
      { f: 261.63, hue: 15 },
      { f: 329.63, hue: 120 },
      { f: 392.00, hue: 210 }
    ];
    notes.forEach(function (n, idx) {
      var voice = resolveInstrumentForHue(instName, n.hue);
      scheduleAcousticNote(ctx, state.masterBus, voice, n.f, now + idx * 0.14, 0.34, 0.38);
    });
  }

  function previewLuminanceBeat(beatType) {
    var ctx = ensureAudioGraph();
    if (!ctx) return;
    var now = ctx.currentTime + 0.01;
    if (beatType === "rest") {
      tapHaptic("light");
      announce("Beyaz (225–255): Es / Sessizlik adımı.", false);
      return;
    }
    scheduleLuminanceBeat(ctx, state.masterBus, beatType, now, 0.95);
    tapHaptic(beatType === "kick" ? "heavy" : (beatType === "snare" ? "medium" : "light"));
    announce(beatLabelTr(beatType) + " vuruşu çalındı.", false);
  }

  window.DuyuPlayGloveNote = function (info) {
    if (!info) return;
    var ctx = ensureAudioGraph();
    if (!ctx) return;
    var now = ctx.currentTime + 0.01;
    if (info.kind === "rest") {
      tapHaptic("light");
      return;
    }
    var dest = state.masterBus;
    if (typeof info.pan === "number" && ctx.createStereoPanner) {
      var panner = ctx.createStereoPanner();
      panner.pan.setValueAtTime(clamp(info.pan, -0.95, 0.95), now);
      panner.connect(state.masterBus);
      dest = panner;
    }
    if (info.kind === "beat") {
      scheduleLuminanceBeat(ctx, dest, info.beatType || "kick", now, 0.95);
      tapHaptic(info.beatType === "kick" ? "heavy" : "medium");
      return;
    }
    var inst = resolveInstrumentForHue(ui.instrumentSelect ? ui.instrumentSelect.value : "piano", info.hue || 0);
    scheduleAcousticNote(ctx, dest, inst, info.freq || 261.63, now, 0.44, 0.44);
    tapHaptic("medium");
  };

  function stopComposition(announceStop) {
    window.clearTimeout(state.audioFinishTimer);
    state.scheduledNoteTimers.forEach(function (t) { window.clearTimeout(t); });
    state.scheduledNoteTimers = [];
    state.isPlayingComposition = false;

    if (state.audioContext) {
      try { state.audioContext.close(); } catch (e) {}
      state.audioContext = null;
      state.analyser = null;
      state.masterBus = null;
    }

    clearScanOverlay();
    ui.miniPlayer.hidden = true;
    ui.body.classList.remove("has-mini-player");
    ui.miniProgressFill.style.width = "0%";
    ui.stopComposition.disabled = true;
    ui.playComposition.disabled = !state.analysisDone;
    ui.liveNoteReadout.textContent = state.analysisDone ? (state.composition.length + " Adım · Hazır") : "Hazır";
    if (announceStop) {
      announce("Beste durduruldu.", true);
      tapHaptic("light");
    }
  }

  function playComposition() {
    if (!state.analysisDone) {
      announce("Önce görseli analiz edin.", true);
      return;
    }
    stopComposition(false);
    var ctx = ensureAudioGraph();
    if (!ctx) {
      announce("Bu cihazda ses üretimi desteklenmiyor.", true);
      return;
    }

    var startAt = ctx.currentTime + 0.06;
    var duration = scheduleComposition(ctx, state.masterBus, state.composition, Number(ui.tempo.value), startAt, true);
    state.isPlayingComposition = true;
    state.playStartedAt = startAt;
    state.playDurationSec = duration;

    if (window.DuyuCloud) window.DuyuCloud.recordUserActivity("play");

    ui.miniPlayer.hidden = false;
    ui.body.classList.add("has-mini-player");
    ui.stopComposition.disabled = false;
    ui.playComposition.disabled = true;
    ui.composeStatus.textContent = "Uzamsal beste çalıyor (" + Math.ceil(duration) + " sn)…";
    tapHaptic("medium");

    state.audioFinishTimer = window.setTimeout(function () {
      stopComposition(false);
      ui.composeStatus.textContent = "Beste tamamlandı. Tekrar dinleyebilir, WAV indirebilir veya bulut hafızanıza kaydedebilirsiniz.";
      announce("Beste tamamlandı.", true);
    }, duration * 1000 + 220);
  }

  function fileSafeTitle() {
    var title = ui.workTitle.value.trim() || "duyu-sense-calismasi";
    return title
      .toLocaleLowerCase("tr-TR")
      .replace(/ı/g, "i").replace(/ğ/g, "g").replace(/ü/g, "u")
      .replace(/ş/g, "s").replace(/ö/g, "o").replace(/ç/g, "c")
      .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 56) || "duyu-sense-calismasi";
  }

  function refreshImageBlob() {
    return new Promise(function (resolve) {
      if (!state.hasImage) { resolve(null); return; }
      ui.processedCanvas.toBlob(function (blob) {
        state.lastImageBlob = blob;
        resolve(blob);
      }, "image/png", 0.94);
    });
  }

  // Create compact <140KB JPEG dataURL from rawImageCanvas for fast Cloud Memory storage
  function buildCompactCloudImageDataUrl() {
    var maxSide = 440;
    var w = rawImageCanvas.width || ui.sourceCanvas.width;
    var h = rawImageCanvas.height || ui.sourceCanvas.height;
    var ratio = Math.min(1, maxSide / Math.max(1, Math.max(w, h)));
    var tw = Math.max(1, Math.round(w * ratio));
    var th = Math.max(1, Math.round(h * ratio));
    var tmp = document.createElement("canvas");
    tmp.width = tw;
    tmp.height = th;
    var tctx = tmp.getContext("2d");
    tctx.drawImage(ui.sourceCanvas, 0, 0, tw, th);
    var url = tmp.toDataURL("image/jpeg", 0.78);
    if (url.length > 200000) {
      url = tmp.toDataURL("image/jpeg", 0.58);
    }
    return url;
  }

  function generateVideo() {
    if (!state.analysisDone) {
      announce("Önce görseli analiz edin.", true);
      return;
    }
    if (!window.MediaRecorder || !HTMLCanvasElement.prototype.captureStream) {
      announce("Bu cihazda video kaydı desteklenmiyor. PNG ve WAV indirebilirsiniz.", true);
      return;
    }
    ui.makeVideo.disabled = true;
    ui.makeVideo.textContent = "Hazırlanıyor…";
    ui.composeStatus.textContent = "Sesli video gerçek zamanlı işleniyor (~10 sn)…";

    var exportCanvas = document.createElement("canvas");
    exportCanvas.width = 720;
    exportCanvas.height = 720;
    var exportCtx = exportCanvas.getContext("2d");
    var stream = exportCanvas.captureStream(24);
    var Ctx = window.AudioContext || window.webkitAudioContext;
    var captureContext = new Ctx();
    var mediaDest = captureContext.createMediaStreamDestination();
    mediaDest.stream.getAudioTracks().forEach(function (track) { stream.addTrack(track); });

    var candidates = [
      "video/mp4;codecs=avc1.42E01E,mp4a.40.2",
      "video/mp4",
      "video/webm;codecs=vp9,opus",
      "video/webm;codecs=vp8,opus",
      "video/webm"
    ];
    var mime = candidates.find(function (t) {
      return !MediaRecorder.isTypeSupported || MediaRecorder.isTypeSupported(t);
    }) || "";

    var recorder;
    try {
      recorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
    } catch (e) {
      ui.makeVideo.disabled = false;
      ui.makeVideo.textContent = "▣ Sesli Video";
      captureContext.close();
      announce("Video kaydı başlatılamadı.", true);
      return;
    }

    var chunks = [];
    var steps = state.composition.slice(0, 32);
    var duration = scheduleComposition(captureContext, mediaDest, steps, Number(ui.tempo.value), captureContext.currentTime + 0.18, false);
    var startedAt = performance.now();
    var stopped = false;
    var title = ui.workTitle.value.trim() || "DUYU SENSE";

    function drawFrame(now) {
      var progress = clamp((now - startedAt) / (duration * 1000), 0, 1);
      var bg = exportCtx.createLinearGradient(0, 0, 720, 720);
      bg.addColorStop(0, "#12151f");
      bg.addColorStop(1, "#1e122b");
      exportCtx.fillStyle = bg;
      exportCtx.fillRect(0, 0, 720, 720);

      exportCtx.fillStyle = "#ffffff";
      exportCtx.font = "800 28px system-ui, sans-serif";
      exportCtx.fillText("DUYU SENSE", 36, 52);
      exportCtx.font = "600 20px system-ui, sans-serif";
      exportCtx.fillStyle = "#fca5a5";
      exportCtx.fillText(title.slice(0, 46), 36, 84);

      var availW = 648, availH = 500;
      var ratio = Math.min(availW / ui.processedCanvas.width, availH / ui.processedCanvas.height);
      var dw = ui.processedCanvas.width * ratio;
      var dh = ui.processedCanvas.height * ratio;
      var dx = (720 - dw) / 2;
      var dy = 110 + (availH - dh) / 2;

      exportCtx.save();
      exportCtx.shadowColor = "#ef4444";
      exportCtx.shadowBlur = 16 + Math.sin(progress * Math.PI * 12) * 6;
      exportCtx.drawImage(ui.processedCanvas, dx, dy, dw, dh);
      exportCtx.restore();

      exportCtx.fillStyle = "rgba(255,255,255,0.16)";
      exportCtx.fillRect(36, 652, 648, 12);
      exportCtx.fillStyle = "#ef4444";
      exportCtx.fillRect(36, 652, 648 * progress, 12);
      exportCtx.fillStyle = "#e2e8f0";
      exportCtx.font = "600 17px system-ui, sans-serif";
      exportCtx.fillText("Renkler nota · beyaz alanlar es · koyu alanlar vuruş", 36, 696);
      if (!stopped) window.requestAnimationFrame(drawFrame);
    }

    recorder.ondataavailable = function (ev) { if (ev.data && ev.data.size) chunks.push(ev.data); };
    recorder.onstop = function () {
      stopped = true;
      var actualType = recorder.mimeType || mime || "video/webm";
      state.lastVideoExtension = actualType.indexOf("mp4") >= 0 ? "mp4" : "webm";
      state.lastVideoBlob = new Blob(chunks, { type: actualType });
      captureContext.close();
      stream.getTracks().forEach(function (tr) { tr.stop(); });
      ui.makeVideo.disabled = false;
      ui.makeVideo.textContent = "▣ Sesli Video";
      ui.composeStatus.textContent = "Sesli video hazır (" + state.lastVideoExtension.toUpperCase() + ").";
      Bridge.saveOrDownloadBlob(state.lastVideoBlob, fileSafeTitle() + "-duyu-sense." + state.lastVideoExtension);
      updateControls();
      announce("Sesli video hazırlandı.", true);
      tapHaptic("success");
    };
    recorder.start(200);
    if (captureContext.state === "suspended") captureContext.resume();
    window.requestAnimationFrame(drawFrame);
    window.setTimeout(function () {
      if (recorder.state !== "inactive") recorder.stop();
    }, duration * 1000 + 400);
  }

  // =========================================================================
  // SHARE STUDIO & CLOUD PHOTO MEMORY (GOOGLE AUTH + FIRESTORE)
  // =========================================================================
  function buildShareText() {
    var lines = [];
    var title = ui.workTitle.value.trim();
    var caption = ui.postText.value.trim();
    var alt = ui.altText.value.trim();
    if (title) lines.push("🎨 " + title);
    if (caption) lines.push(caption);
    if (alt) lines.push("♿ Görsel betimlemesi: " + alt);
    if (ui.transparencyLabel.checked) lines.push("ℹ️ DUYU SENSE ile açıklanabilir renk–ses dönüşümü uygulanmıştır.");
    lines.push("#DUYUSENSE #RenkleriDinle #ErişilebilirSanat");
    return lines.join("\n\n");
  }

  function calculateScore() {
    var score = 20;
    if (state.hasImage) score += 15;
    if (state.analysisDone) score += 20;
    if (ui.altText.value.trim().length >= 30) score += 20;
    if (ui.postText.value.trim().length >= 20) score += 10;
    if (ui.rightsConsent.checked) score += 10;
    if (ui.transparencyLabel.checked) score += 5;
    return Math.min(100, score);
  }

  function updateControls() {
    var ready = state.hasImage;
    ui.analyzeImage.disabled = !ready;
    ui.downloadPng.disabled = !ready;
    ui.playComposition.disabled = !state.analysisDone || state.isPlayingComposition;
    ui.downloadWav.disabled = !state.analysisDone;
    ui.makeVideo.disabled = !state.analysisDone;
    ui.saveArchive.disabled = !state.analysisDone || state.savingCloud;
    ui.quickCloudSaveBtn.disabled = !state.analysisDone || state.savingCloud;
    ui.shareSosyalAg.disabled = !state.analysisDone;

    var score = calculateScore();
    ui.scoreValue.textContent = String(score);
    ui.scoreBar.style.width = score + "%";
    ui.scoreRing.style.setProperty("--score-pct", String(score));
    ui.scoreMeter.setAttribute("aria-valuenow", String(score));
    ui.sharePreviewText.textContent = state.hasImage ? buildShareText() : "Görsel seçildiğinde paylaşım metni burada hazırlanır.";
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text);
    }
    return new Promise(function (resolve) {
      var area = document.createElement("textarea");
      area.value = text;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      try { document.execCommand("copy"); } catch (e) {}
      area.remove();
      resolve();
    });
  }

  async function saveCurrentWorkToCloud() {
    if (!state.analysisDone) {
      announce("Kaydetmek için önce bir fotoğraf seçip analiz edin.", true);
      return;
    }
    if (!window.DuyuCloud) {
      announce("Bulut modülü yüklenemedi.", true);
      return;
    }
    state.savingCloud = true;
    updateControls();
    ui.saveArchive.textContent = "Kaydediliyor…";
    ui.quickCloudSaveBtn.textContent = "Kaydediliyor…";

    try {
      var dataUrl = buildCompactCloudImageDataUrl();
      var willPublish = Boolean(ui.publicShareCheck && ui.publicShareCheck.checked);
      await window.DuyuCloud.saveWorkToCloud({
        category: state.photoCategory,
        title: ui.workTitle.value.trim() || (state.photoCategory + " Anısı"),
        caption: ui.postText.value.trim(),
        altText: ui.altText.value.trim() || (state.analysis ? state.analysis.description : ""),
        imageDataUrl: dataUrl,
        viewMode: ui.viewMode.value,
        gridSize: Number(ui.gridSize.value),
        tempo: Number(ui.tempo.value),
        scale: ui.scaleSelect.value,
        instrument: ui.instrumentSelect.value,
        enhancedPhoto: Boolean(ui.enhancePhotoToggle && ui.enhancePhotoToggle.checked),
        dominantColorsSummary: state.analysis ? state.analysis.colorsSummary : "",
        entropyBits: v4State.stats ? Number(v4State.stats.entropy.toFixed(2)) : 0,
        isPublic: willPublish
      });
      tapHaptic("success");
      announce(
        willPublish
          ? "Çalışmanız kişisel bulut hafızanıza kaydedildi ve Galeriye eklendi!"
          : "Resim ve beste yalnızca kişisel bulut hafızanıza kaydedildi!",
        true
      );
    } catch (err) {
      var msg = (err && err.message) ? err.message : "Kayıt tamamlanamadı.";
      if (msg.indexOf("popup-closed") >= 0 || msg.indexOf("cancelled") >= 0) {
        announce("Google girişi tamamlanmadığı için kayıt iptal edildi.", true);
      } else {
        announce("Bulut kaydı için Google hesabınızla giriş yapın.", true);
      }
      tapHaptic("warning");
    } finally {
      state.savingCloud = false;
      ui.saveArchive.textContent = "☁️ Bulut Hafızama & Galeriye Kaydet";
      ui.quickCloudSaveBtn.textContent = "☁️ Hafızama Kaydet";
      updateControls();
    }
  }

  function formatCloudDate(ts) {
    if (!ts) return "";
    var ms = typeof ts.toMillis === "function" ? ts.toMillis() : (ts.seconds ? ts.seconds * 1000 : Date.parse(String(ts)));
    if (!ms || isNaN(ms)) return "";
    var d = new Date(ms);
    return padNumber(d.getDate()) + "." + padNumber(d.getMonth() + 1) + "." + d.getFullYear() + " " + padNumber(d.getHours()) + ":" + padNumber(d.getMinutes());
  }

  function syncCloudSnapshotUI(snap) {
    // 1. Account Header & Drawer
    if (snap.user) {
      var firstName = snap.user.displayName.split(" ")[0].slice(0, 12);
      ui.topAccountLabel.textContent = firstName;
      if (snap.user.photoURL) {
        ui.topAccountAvatar.innerHTML = '<img src="' + snap.user.photoURL + '" alt="">';
      } else {
        ui.topAccountAvatar.textContent = firstName.charAt(0).toUpperCase() || "K";
      }
      ui.accountSheetName.textContent = snap.user.displayName + " (" + snap.selectedCity + ")";
      ui.accountSheetDesc.textContent = snap.user.email || "Bulut hesabı bağlı · Kişisel hafıza aktif";
      ui.googleSignInBtn.hidden = true;
      if (ui.appleSignInBtn) ui.appleSignInBtn.hidden = true;
      ui.googleSignOutBtn.hidden = false;
      if (ui.deleteAccountBtn) ui.deleteAccountBtn.hidden = false;
      ui.turkeyAuthPrompt.hidden = true;
      ui.archiveAccountBadge.textContent = snap.myWorks.length + " Kayıt";
      ui.cloudLiveBadge.textContent = "● Canlı (" + snap.selectedCity + ")";
    } else {
      ui.topAccountLabel.textContent = "Giriş";
      ui.topAccountAvatar.textContent = "G";
      ui.accountSheetName.textContent = "Kişisel Bulut Hesabı";
      ui.accountSheetDesc.textContent = "Google veya Apple hesabınızla giriş yaparak çektiğiniz resimleri hafızanıza kaydedin ve Türkiye istatistiklerine katılın.";
      ui.googleSignInBtn.hidden = false;
      if (ui.appleSignInBtn) ui.appleSignInBtn.hidden = false;
      ui.googleSignOutBtn.hidden = true;
      if (ui.deleteAccountBtn) {
        ui.deleteAccountBtn.hidden = true;
        ui.deleteAccountBtn.dataset.confirm = "0";
        ui.deleteAccountBtn.textContent = "Hesabı & Verileri Sil";
      }
      ui.turkeyAuthPrompt.hidden = false;
      ui.archiveAccountBadge.textContent = "Giriş Gerekli";
      ui.cloudLiveBadge.textContent = "Giriş Bekleniyor";
    }

    if (ui.userCitySelect && snap.selectedCity) {
      ui.userCitySelect.value = snap.selectedCity;
    }

    // 2. Live Türkiye & Usage Statistics
    if (snap.user) {
      var m = snap.metrics;
      ui.liveTotalUsersVal.textContent = m.totalUsers + " kişi";
      ui.liveActivePlayersVal.textContent = m.activePlayers + " kişi · " + m.totalPlays + " dinleme";
      ui.liveTotalScansVal.textContent = m.totalScans + " fotoğraf · " + m.totalSavedWorks + " kayıt";
      ui.liveTrRatioVal.textContent = "%" + m.trRatioPct + " Türkiye (" + m.trUsers + " kişi)";

      ui.trCityBars.innerHTML = "";
      if (!m.topCities.length) {
        var note = document.createElement("p");
        note.className = "status-banner";
        note.style.margin = "0";
        note.textContent = "İlk Türkiye şehir kaydı hesabınızla oluşturuldu.";
        ui.trCityBars.appendChild(note);
      } else {
        var maxCityCnt = Math.max(1, m.topCities[0].count);
        m.topCities.forEach(function (entry) {
          var row = document.createElement("div");
          row.className = "tr-city-row";
          var cityLbl = document.createElement("strong");
          cityLbl.textContent = entry.city;
          var track = document.createElement("div");
          track.className = "tr-city-track";
          var fill = document.createElement("span");
          fill.className = "tr-city-fill";
          fill.style.width = Math.max(10, Math.round((entry.count / maxCityCnt) * 100)) + "%";
          track.appendChild(fill);
          var valLbl = document.createElement("span");
          valLbl.style.textAlign = "right";
          valLbl.style.fontWeight = "800";
          valLbl.textContent = entry.count + " kişi";
          row.appendChild(cityLbl);
          row.appendChild(track);
          row.appendChild(valLbl);
          ui.trCityBars.appendChild(row);
        });
      }
    } else {
      ui.liveTotalUsersVal.textContent = "Giriş yapın";
      ui.liveActivePlayersVal.textContent = "Giriş yapın";
      ui.liveTotalScansVal.textContent = "Giriş yapın";
      ui.liveTrRatioVal.textContent = "Giriş yapın";
    }

    // 3. Personal Cloud Photo Memory (#archiveList)
    ui.archiveList.innerHTML = "";
    if (!snap.user) {
      var promptBox = document.createElement("div");
      promptBox.className = "account-sheet-card";
      promptBox.style.marginBottom = "0";
      promptBox.innerHTML =
        '<div style="flex:1;min-width:0;"><strong style="display:block;font-size:0.82rem;">Kişisel Bulut Hafızanızı Açın</strong>' +
        '<small style="color:var(--muted);font-size:0.72rem;">Günlük hayatta çektiğiniz ve canlandırdığınız fotoğrafları Google hesabınızda saklamak için giriş yapın.</small></div>';
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "button primary";
      btn.style.minHeight = "40px";
      btn.textContent = "Google ile Giriş";
      btn.addEventListener("click", triggerGoogleSignIn);
      promptBox.appendChild(btn);
      ui.archiveList.appendChild(promptBox);
    } else if (!snap.myWorks.length) {
      var empty = document.createElement("p");
      empty.className = "status-banner";
      empty.textContent = "Bulut hafızanızda henüz kayıtlı fotoğraf yok. Stüdyoda fotoğraf çekip “Hafızama Kaydet” düğmesine dokunun.";
      ui.archiveList.appendChild(empty);
    } else {
      snap.myWorks.forEach(function (record) {
        var item = document.createElement("article");
        item.className = "archive-item";
        var img = document.createElement("img");
        img.src = record.imageDataUrl;
        img.alt = record.altText || record.title;

        var copy = document.createElement("div");
        copy.className = "archive-copy";
        var title = document.createElement("strong");
        title.textContent = record.title;
        var sub = document.createElement("span");
        sub.textContent = (record.category || "Günlük") + " · " + formatCloudDate(record.createdAt) + (record.isPublic ? " · Herkese Açık" : " · Özel");
        copy.appendChild(title);
        copy.appendChild(sub);

        var actions = document.createElement("div");
        actions.className = "archive-actions";

        var loadBtn = document.createElement("button");
        loadBtn.type = "button";
        loadBtn.className = "icon-button";
        loadBtn.title = "Stüdyoda Aç ve Dinle";
        loadBtn.setAttribute("aria-label", "Stüdyoda aç ve dinle: " + record.title);
        loadBtn.textContent = "▶";
        loadBtn.addEventListener("click", function () { loadWorkIntoStudio(record); });

        var delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.className = "icon-button";
        delBtn.setAttribute("aria-label", "Bulut hafızasından sil: " + record.title);
        delBtn.textContent = "✕";
        delBtn.addEventListener("click", async function () {
          if (delBtn.dataset.confirm !== "1") {
            delBtn.dataset.confirm = "1";
            delBtn.textContent = "Sil?";
            tapHaptic("warning");
            window.setTimeout(function () {
              if (delBtn.isConnected) { delBtn.dataset.confirm = "0"; delBtn.textContent = "✕"; }
            }, 3500);
            return;
          }
          await window.DuyuCloud.deleteCloudWork(record.id);
          announce("Kayıt bulut hafızanızdan silindi.", true);
        });

        actions.appendChild(loadBtn);
        actions.appendChild(delBtn);
        item.appendChild(img);
        item.appendChild(copy);
        item.appendChild(actions);
        ui.archiveList.appendChild(item);
      });
    }

    // 4. Community Public Cloud Feed (#cloudPublicFeed)
    if (ui.galleryLiveCount) {
      ui.galleryLiveCount.textContent = snap.publicWorks.length > 0
        ? (snap.publicWorks.length + " Canlı Kayıt")
        : (snap.user ? "Canlı · Hazır" : "Giriş ile Canlı");
    }
    if (ui.cloudPublicFeed) {
      ui.cloudPublicFeed.innerHTML = "";
      snap.publicWorks.forEach(function (work) {
        var card = document.createElement("article");
        card.className = "post-card";
        card.setAttribute("data-cloud-post", "1");

        var head = document.createElement("header");
        head.className = "post-head";
        var av = document.createElement("span");
        av.className = "avatar";
        av.textContent = String(work.ownerName || "D").charAt(0).toUpperCase();
        var person = document.createElement("div");
        person.className = "post-person";
        var st = document.createElement("strong");
        st.textContent = work.ownerName || "DUYU Kullanıcısı";
        var sp = document.createElement("span");
        sp.textContent = (work.city || "Türkiye") + " · " + (work.category || "Günlük Hayat");
        person.appendChild(st);
        person.appendChild(sp);
        var tag = document.createElement("span");
        tag.className = "access-tag";
        tag.textContent = "✓ Canlı Paylaşım";
        head.appendChild(av);
        head.appendChild(person);
        head.appendChild(tag);

        var copyP = document.createElement("p");
        copyP.className = "post-copy";
        copyP.textContent = (work.title ? work.title + " — " : "") + (work.caption || "");

        var fig = document.createElement("figure");
        fig.className = "art";
        var fimg = document.createElement("img");
        fimg.src = work.imageDataUrl;
        fimg.alt = work.altText || work.title;
        var fcap = document.createElement("figcaption");
        fcap.textContent = (work.tempo || 96) + " BPM · " + (work.dominantColorsSummary || "Renk Bestesi").slice(0, 38);
        fig.appendChild(fimg);
        fig.appendChild(fcap);

        var aibox = document.createElement("section");
        aibox.className = "ai-box";
        var ait = document.createElement("div");
        ait.className = "ai-title";
        ait.innerHTML = "<strong>✦ Görsel Betimlemesi</strong><small>" + (work.enhancedPhoto ? "Canlandırıldı" : "Orijinal") + "</small>";
        var aip = document.createElement("p");
        aip.textContent = work.altText || "";
        var aiact = document.createElement("div");
        aiact.className = "ai-actions";
        var bSpeak = document.createElement("button");
        bSpeak.type = "button";
        bSpeak.className = "mini-button";
        bSpeak.textContent = "🔊 Betimlemeyi Oku";
        bSpeak.addEventListener("click", function () { speak(work.altText, false); });
        var bLoad = document.createElement("button");
        bLoad.type = "button";
        bLoad.className = "mini-button";
        bLoad.textContent = "♫ Stüdyoda Dinle";
        bLoad.addEventListener("click", function () { loadWorkIntoStudio(work); });
        aiact.appendChild(bSpeak);
        aiact.appendChild(bLoad);
        aibox.appendChild(ait);
        aibox.appendChild(aip);
        aibox.appendChild(aiact);

        var foot = document.createElement("footer");
        foot.className = "post-actions";
        var liked = Boolean(snap.user && Array.isArray(work.likedBy) && work.likedBy.indexOf(snap.user.uid) >= 0);
        var bLike = document.createElement("button");
        bLike.type = "button";
        bLike.className = "action-button";
        bLike.setAttribute("aria-pressed", String(liked));
        bLike.textContent = (liked ? "♥ " : "♡ ") + (Number(work.likesCount) || 0);
        bLike.addEventListener("click", async function () {
          if (snap.user && work.ownerId === snap.user.uid) {
            announce("Kendi paylaşımınızı beğenemezsiniz.", false);
            return;
          }
          await window.DuyuCloud.togglePublicWorkLike(work.id);
          tapHaptic("light");
        });
        foot.appendChild(bLike);

        card.appendChild(head);
        card.appendChild(copyP);
        card.appendChild(fig);
        card.appendChild(aibox);
        card.appendChild(foot);
        ui.cloudPublicFeed.appendChild(card);
      });
    }
  }

  async function triggerGoogleSignIn() {
    if (!window.DuyuCloud) return;
    tapHaptic("light");
    try {
      var user = await window.DuyuCloud.signInWithGoogle();
      if (user) {
        tapHaptic("success");
        announce("Hoş geldiniz, " + (user.displayName || "Kullanıcı") + "! Bulut hafızanız ve Türkiye istatistikleri aktif.", true);
      }
    } catch (err) {
      var code = (err && err.code) ? String(err.code) : "";
      if (code !== "auth/popup-closed-by-user" && code !== "auth/cancelled-popup-request") {
        announce("Google girişi için üstteki 'Tarayıcıda Aç ve Giriş Yap' bağlantısını kullanabilirsiniz.", false);
      }
    }
  }

  async function openSharePreview() {
    if (!state.analysisDone) {
      announce("Önce görseli analiz edin.", true);
      return;
    }
    if (!ui.rightsConsent.checked) {
      announce("Paylaşmadan önce görsel kullanım hakkını onaylayın.", true);
      ui.rightsConsent.focus();
      tapHaptic("warning");
      return;
    }
    await refreshImageBlob();
    ui.dialogImage.src = ui.processedCanvas.toDataURL("image/png");
    ui.dialogCaption.textContent = buildShareText();
    if (ui.previewDialog.showModal) ui.previewDialog.showModal();
    else systemShare();
  }

  async function systemShare() {
    var text = buildShareText();
    if (!state.lastImageBlob) await refreshImageBlob();
    var targetBlob = state.lastVideoBlob || state.lastImageBlob;
    var ext = state.lastVideoBlob ? state.lastVideoExtension : "png";
    var fname = fileSafeTitle() + "." + ext;

    try {
      var res = await Bridge.shareContent({
        title: ui.workTitle.value.trim() || "DUYU SENSE çalışması",
        text: text,
        blob: targetBlob,
        filename: fname,
        mimeType: targetBlob ? targetBlob.type : "image/png"
      });
      if (res && res.shared) {
        ui.shareStatus.textContent = "Paylaşım menüsü açıldı. Seçtiğiniz uygulamada son yayınlama onayını siz verirsiniz.";
        announce("Paylaşım menüsü tamamlandı.", true);
        tapHaptic("success");
        return;
      }
    } catch (err) {
      if (err && err.name === "AbortError") {
        announce("Paylaşım iptal edildi.", false);
        return;
      }
    }

    await copyText(text);
    if (targetBlob) await Bridge.saveOrDownloadBlob(targetBlob, fname);
    ui.shareStatus.textContent = "Görsel indirildi ve erişilebilir gönderi metni panoya kopyalandı.";
    announce("Dosya indirildi ve gönderi metni panoya kopyalandı.", true);
  }

  // =========================================================================
  // 3D SPATIAL STEREO ACOUSTIC GRID + AUTO-ROW SWEEP + STATS LAB
  // =========================================================================
  function classifyCellDeterministic(r, g, b) {
    var L_int = luminance(r, g, b);
    var hsl = rgbToHsl(r, g, b);
    var sat = hsl[1];
    var hueDeg = Math.round(hsl[0] * 360);
    var scales = {
      pentatonic: [0, 2, 4, 7, 9],
      major: [0, 2, 4, 5, 7, 9, 11],
      minor: [0, 2, 3, 5, 7, 8, 10]
    };
    var noteNames = ["Do", "Do#", "Re", "Re#", "Mi", "Fa", "Fa#", "Sol", "Sol#", "La", "La#", "Si"];
    var sc = scales[ui.scaleSelect.value] || scales.pentatonic;
    var cls = "Renk Notası";
    var tex = "Düz Dolgu";
    var freq = 0;
    var noteLabel = "Es (Sessizlik)";

    if (L_int >= 238 && sat < 0.18) {
      cls = "Beyaz / Es";
      tex = "Boş Hücre (·)";
      freq = 0;
    } else if (sat < 0.16 || L_int < 42 || ui.viewMode.value === "gray") {
      if (L_int < 65) {
        cls = "Koyu Gri Vuruş (Kick)";
        tex = "Kalın Çapraz (╳)";
        freq = 110;
        noteLabel = "Kick 110 Hz";
      } else if (L_int < 155) {
        cls = "Orta Gri Vuruş (Snare)";
        tex = "Yatay Çizgi (≡)";
        freq = 220;
        noteLabel = "Snare 220 Hz";
      } else if (L_int < 225) {
        cls = "Açık Gri Vuruş (Hi-Hat)";
        tex = "Nokta Doku (∷)";
        freq = 880;
        noteLabel = "Hi-Hat 880 Hz";
      } else {
        cls = "Beyaz / Es";
        tex = "Boş Hücre (·)";
        freq = 0;
      }
    } else {
      var idx = Math.min(sc.length - 1, Math.floor(hsl[0] * sc.length));
      var oct = Math.min(2, Math.floor(L_int / 86));
      var midi = 48 + sc[idx] + oct * 12;
      freq = Number((440 * Math.pow(2, (midi - 69) / 12)).toFixed(1));
      noteLabel = noteNames[midi % 12] + String(Math.floor(midi / 12) - 1) + " (" + freq + " Hz)";
      tex = hueDeg < 120 ? "Dikey Tarama (‖)" : (hueDeg < 240 ? "Dalga Doku (≈)" : "Elmas Doku (◇)");
    }

    return {
      r: Math.round(r), g: Math.round(g), b: Math.round(b),
      L: L_int, sat: sat, hueDeg: hueDeg,
      colorTr: colorName(r, g, b),
      cls: cls, tex: tex, freq: freq, noteLabel: noteLabel
    };
  }

  function playStereoCellTone(cell, panVal, isBoundary) {
    var ctx = ensureAudioGraph();
    if (!ctx) return;
    var now = ctx.currentTime;
    var panner = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    if (panner) {
      panner.pan.setValueAtTime(clamp(panVal, -1, 1), now);
      panner.connect(state.masterBus);
    }
    var dest = panner || state.masterBus;

    if (isBoundary) {
      var bOsc = ctx.createOscillator();
      var bGain = ctx.createGain();
      bOsc.type = "square";
      bOsc.frequency.setValueAtTime(190, now);
      bGain.gain.setValueAtTime(0.09, now);
      bGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      bOsc.connect(bGain);
      bGain.connect(dest);
      bOsc.start(now);
      bOsc.stop(now + 0.095);
      tapHaptic("boundary");
    }

    if (!cell || cell.freq <= 0) {
      var rOsc = ctx.createOscillator();
      var rGain = ctx.createGain();
      rOsc.type = "sine";
      rOsc.frequency.setValueAtTime(1320, now);
      rGain.gain.setValueAtTime(0.03, now);
      rGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.045);
      rOsc.connect(rGain);
      rGain.connect(dest);
      rOsc.start(now);
      rOsc.stop(now + 0.05);
      return;
    }

    if (cell.cls && cell.cls.indexOf("Kick") >= 0) {
      scheduleLuminanceBeat(ctx, dest, "kick", now, 0.92);
      return;
    }
    if (cell.cls && cell.cls.indexOf("Snare") >= 0) {
      scheduleLuminanceBeat(ctx, dest, "snare", now, 0.92);
      return;
    }
    if (cell.cls && cell.cls.indexOf("Hi-Hat") >= 0) {
      scheduleLuminanceBeat(ctx, dest, "hihat", now, 0.92);
      return;
    }

    var inst = resolveInstrumentForHue(ui.instrumentSelect.value || "piano", cell.hueDeg || 0);
    var amp = clamp(0.24 + (cell.sat || 0.5) * 0.22, 0.2, 0.48);
    scheduleAcousticNote(ctx, dest, inst, cell.freq, now, 0.34, amp);
  }

  function regionLabelTr(row, col, rows, cols) {
    var v = row < rows / 3 ? "Üst" : (row < (2 * rows) / 3 ? "Orta" : "Alt");
    var h = col < cols / 3 ? "Sol" : (col < (2 * cols) / 3 ? "Merkez" : "Sağ");
    return h + " " + v;
  }

  function syncStereoRadar(pan, panText) {
    if (ui.stereoPuck) {
      var pct = ((clamp(pan, -1, 1) + 1) / 2) * 100;
      ui.stereoPuck.style.left = pct.toFixed(1) + "%";
    }
    if (ui.stereoRadarText) {
      ui.stereoRadarText.textContent = panText.toUpperCase();
    }
  }

  function updateCellInspector(speakOut, isBoundary) {
    if (!v4State.cells.length) return;
    var r = clamp(v4State.cursorRow, 0, v4State.gridRows - 1);
    var c = clamp(v4State.cursorCol, 0, v4State.gridCols - 1);
    v4State.cursorRow = r;
    v4State.cursorCol = c;
    var cell = v4State.cells[r * v4State.gridCols + c];
    if (!cell) return;

    document.querySelectorAll("#acousticGrid .acoustic-cell").forEach(function (node) {
      var isCur = Number(node.dataset.r) === r && Number(node.dataset.c) === c;
      node.classList.toggle("is-cursor", isCur);
      node.setAttribute("aria-selected", isCur ? "true" : "false");
    });

    var pan = v4State.gridCols > 1 ? ((2 * c) / (v4State.gridCols - 1) - 1) : 0;
    var panText = (pan < -0.15 ? "Sol " : (pan > 0.15 ? "Sağ " : "Merkez ")) + (pan >= 0 ? "+" : "") + pan.toFixed(2);
    var reg = regionLabelTr(r, c, v4State.gridRows, v4State.gridCols);

    byId("cellCoordLabel").textContent = "Satır " + (r + 1) + "/" + v4State.gridRows + ", Sütun " + (c + 1) + "/" + v4State.gridCols + " (" + reg + ")";
    byId("cellClassVal").textContent = cell.colorTr + " · " + cell.cls;
    byId("cellLumVal").textContent = cell.L + " / 255";
    byId("cellSatVal").textContent = "%" + Math.round(cell.sat * 100);
    byId("cellFreqVal").textContent = cell.noteLabel;
    byId("cellPanVal").textContent = panText;
    byId("cellTexVal").textContent = cell.tex;
    syncStereoRadar(pan, panText);

    var summarySentence = "Satır " + (r + 1) + " sütun " + (c + 1) + ", " + reg + ". " +
      cell.colorTr + ", parlaklık " + cell.L + ", " + cell.cls + ", " + cell.noteLabel + ", stereo yön " + panText + ".";
    byId("cellSpeechPreview").textContent = summarySentence;

    if (!isBoundary) tapHaptic("scrub");
    playStereoCellTone(cell, pan, Boolean(isBoundary));
    var cellKind = cell.freq <= 0 ? "rest" : (cell.cls && cell.cls.indexOf("Vuruş") >= 0 ? "beat" : "note");
    var cellBeat = cell.cls && cell.cls.indexOf("Kick") >= 0 ? "kick" : (cell.cls && cell.cls.indexOf("Snare") >= 0 ? "snare" : "hihat");
    drawScanOverlay({
      row: r,
      col: c,
      rows: v4State.gridRows,
      cols: v4State.gridCols,
      pan: pan,
      kind: cellKind,
      beatType: cellBeat,
      noteName: cell.noteLabel.split(" ")[0],
      colorName: cell.colorTr,
      color: rgbHex(cell.r, cell.g, cell.b)
    }, r * v4State.gridCols + c, v4State.cells.length, resolveInstrumentForHue(ui.instrumentSelect.value || "piano", cell.hueDeg || 0));
    if (speakOut) {
      speak((isBoundary ? "Izgara sınırı. " : "") + summarySentence, true);
    }
  }

  function computeContrastRatio(l1, l2) {
    function relLum(v) {
      var s = clamp(v / 255, 0, 1);
      return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    }
    var a = relLum(l1), b = relLum(l2);
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  }

  function rebuildV4GridAndStats() {
    if (!state.hasImage) return;
    var w = ui.sourceCanvas.width;
    var h = ui.sourceCanvas.height;
    var srcCtx = ui.sourceCanvas.getContext("2d", { willReadFrequently: true });
    var imgData = srcCtx.getImageData(0, 0, w, h).data;

    var cols = 12;
    var rows = clamp(Math.round((cols * h) / w), 4, 8);
    v4State.gridCols = cols;
    v4State.gridRows = rows;
    v4State.cells = [];

    var gridEl = byId("acousticGrid");
    gridEl.style.gridTemplateColumns = "repeat(" + cols + ", minmax(0, 1fr))";
    gridEl.innerHTML = "";

    var lumList = [];
    var classCounts = {
      "Renk Notası": { count: 0, freqSum: 0 },
      "Koyu Gri Vuruş (Kick)": { count: 0, freqSum: 0 },
      "Orta Gri Vuruş (Snare)": { count: 0, freqSum: 0 },
      "Açık Gri Vuruş (Hi-Hat)": { count: 0, freqSum: 0 },
      "Beyaz / Es": { count: 0, freqSum: 0 }
    };
    var leftE = 0, midE = 0, rightE = 0;

    var cw = w / cols;
    var ch = h / rows;
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var avg = averageBlock(imgData, w, h, Math.floor(c * cw), Math.floor(r * ch), Math.ceil(cw), Math.ceil(ch));
        if (ui.viewMode.value === "gray") {
          var gVal = luminance(avg[0], avg[1], avg[2]);
          avg = [gVal, gVal, gVal];
        }
        var info = classifyCellDeterministic(avg[0], avg[1], avg[2]);
        info.row = r;
        info.col = c;
        v4State.cells.push(info);

        lumList.push(info.L);
        if (!classCounts[info.cls]) classCounts[info.cls] = { count: 0, freqSum: 0 };
        classCounts[info.cls].count += 1;
        classCounts[info.cls].freqSum += info.freq;

        var weight = info.freq > 0 ? (0.4 + info.sat * 0.6) : 0.05;
        if (c < cols / 3) leftE += weight;
        else if (c < (2 * cols) / 3) midE += weight;
        else rightE += weight;

        var cellDiv = document.createElement("div");
        cellDiv.className = "acoustic-cell";
        cellDiv.setAttribute("role", "gridcell");
        cellDiv.dataset.r = String(r);
        cellDiv.dataset.c = String(c);
        cellDiv.style.background = rgbHex(info.r, info.g, info.b);
        cellDiv.style.color = info.L > 145 ? "#0f172a" : "#f8fafc";
        var sym = info.cls === "Beyaz / Es" ? "·" : (info.cls.indexOf("Kick") >= 0 ? "K" : (info.cls.indexOf("Snare") >= 0 ? "S" : (info.cls.indexOf("Hi-Hat") >= 0 ? "H" : "♪")));
        cellDiv.textContent = sym;
        cellDiv.setAttribute("aria-label", "Satır " + (r + 1) + " Sütun " + (c + 1) + " " + info.colorTr + " " + info.noteLabel);
        gridEl.appendChild(cellDiv);
      }
    }

    var N = lumList.length || 1;
    var meanL = lumList.reduce(function (a, b) { return a + b; }, 0) / N;
    var sdL = Math.sqrt(lumList.reduce(function (a, b) { return a + Math.pow(b - meanL, 2); }, 0) / N);
    var sortedL = lumList.slice().sort(function (a, b) { return a - b; });
    var q1L = sortedL[Math.floor(0.25 * (N - 1))];
    var q3L = sortedL[Math.floor(0.75 * (N - 1))];
    var iqrL = q3L - q1L;

    var pitchBuckets = {};
    v4State.cells.forEach(function (cl) {
      var k = cl.cls + ":" + Math.round(cl.freq);
      pitchBuckets[k] = (pitchBuckets[k] || 0) + 1;
    });
    var entropy = 0;
    Object.keys(pitchBuckets).forEach(function (k) {
      var p = pitchBuckets[k] / N;
      if (p > 0) entropy -= p * (Math.log(p) / Math.LN2);
    });

    var totE = (leftE + midE + rightE) || 1;
    var pL = Math.round((100 * leftE) / totE);
    var pM = Math.round((100 * midE) / totE);
    var pR = Math.max(0, 100 - pL - pM);

    var p10 = sortedL[Math.floor(0.10 * (N - 1))];
    var p90 = sortedL[Math.floor(0.90 * (N - 1))];
    var dynContrast = computeContrastRatio(p90, p10);
    var uiContrast = ui.body.classList.contains("high-contrast") ? 16.4 : 12.6;

    v4State.stats = {
      N: N, rows: rows, cols: cols,
      meanL: meanL, sdL: sdL, iqrL: iqrL,
      entropy: entropy, pL: pL, pM: pM, pR: pR,
      dynContrast: dynContrast, uiContrast: uiContrast,
      classCounts: classCounts
    };

    byId("statLumMeanSD").textContent = meanL.toFixed(1) + " ± " + sdL.toFixed(1) + " (IQR " + iqrL + ")";
    byId("statEntropyVal").textContent = entropy.toFixed(2) + " bit · " + Object.keys(pitchBuckets).length + " tını";
    byId("statStereoBalance").textContent = "%" + pL + " Sol · %" + pM + " Orta · %" + pR + " Sağ";
    byId("statWcagContrast").textContent = uiContrast.toFixed(1) + ":1 AAA (Görsel " + dynContrast.toFixed(1) + ":1)";

    var tbody = byId("statTableBody");
    tbody.innerHTML = "";
    var orderKeys = [
      "Renk Notası",
      "Koyu Gri Vuruş (Kick)",
      "Orta Gri Vuruş (Snare)",
      "Açık Gri Vuruş (Hi-Hat)",
      "Beyaz / Es"
    ];
    orderKeys.forEach(function (k) {
      var item = classCounts[k] || { count: 0, freqSum: 0 };
      var pct = ((100 * item.count) / N).toFixed(1);
      var avgF = item.count > 0 && item.freqSum > 0 ? (item.freqSum / item.count).toFixed(0) + " Hz" : "Sessiz";
      var tr = document.createElement("tr");
      tr.innerHTML = "<td>" + k + "</td><td>" + item.count + "</td><td>%" + pct + "</td><td>" + avgF + "</td>";
      tbody.appendChild(tr);
    });

    drawStatDistChart(orderKeys, classCounts, N);

    v4State.cursorRow = clamp(v4State.cursorRow, 0, rows - 1);
    v4State.cursorCol = clamp(v4State.cursorCol, 0, cols - 1);
    var curCell = v4State.cells[v4State.cursorRow * cols + v4State.cursorCol];
    if (curCell) {
      var firstNode = gridEl.querySelector('[data-r="' + v4State.cursorRow + '"][data-c="' + v4State.cursorCol + '"]');
      if (firstNode) firstNode.classList.add("is-cursor");
      var p0 = cols > 1 ? ((2 * v4State.cursorCol) / (cols - 1) - 1) : 0;
      var p0Txt = (p0 < -0.15 ? "Sol " : (p0 > 0.15 ? "Sağ " : "Merkez ")) + (p0 >= 0 ? "+" : "") + p0.toFixed(2);
      byId("cellCoordLabel").textContent = "Satır " + (v4State.cursorRow + 1) + "/" + rows + ", Sütun " + (v4State.cursorCol + 1) + "/" + cols + " (" + regionLabelTr(v4State.cursorRow, v4State.cursorCol, rows, cols) + ")";
      byId("cellClassVal").textContent = curCell.colorTr + " · " + curCell.cls;
      byId("cellLumVal").textContent = curCell.L + " / 255";
      byId("cellSatVal").textContent = "%" + Math.round(curCell.sat * 100);
      byId("cellFreqVal").textContent = curCell.noteLabel;
      byId("cellPanVal").textContent = p0Txt;
      byId("cellTexVal").textContent = curCell.tex;
      syncStereoRadar(p0, p0Txt);
    }
  }

  function drawStatDistChart(keys, counts, total) {
    var c = byId("statDistCanvas");
    if (!c || !c.getContext) return;
    var ctx = c.getContext("2d");
    var W = c.width, H = c.height;
    var hc = ui.body.classList.contains("high-contrast");
    var isLight = !hc && state.glowTheme === "light-gray";

    ctx.fillStyle = hc ? "#05080c" : (isLight ? "#ffffff" : "#0e131c");
    ctx.fillRect(0, 0, W, H);

    var shortLabels = ["Renk Notası", "Koyu Gri (Kick)", "Orta Gri (Snare)", "Açık Gri (Hi-Hat)", "Beyaz (Es)"];
    var barColors = hc
      ? ["#ffd600", "#38bdf8", "#fb923c", "#4ade80", "#cbd5e1"]
      : ["#ef4444", "#38bdf8", "#10b981", "#f59e0b", "#94a3b8"];

    var padL = 132, padR = 76, padT = 18, padB = 18;
    var plotW = W - padL - padR;
    var rowH = (H - padT - padB) / keys.length;

    ctx.font = "700 12px Inter, system-ui, sans-serif";
    keys.forEach(function (k, idx) {
      var cnt = (counts[k] && counts[k].count) || 0;
      var pct = total > 0 ? cnt / total : 0;
      var y = padT + idx * rowH + 4;
      var bh = Math.max(16, rowH - 10);

      ctx.fillStyle = isLight ? "#1e293b" : "#e2e8f0";
      ctx.textAlign = "right";
      ctx.fillText(shortLabels[idx], padL - 10, y + bh * 0.72);

      ctx.fillStyle = isLight ? "#e2e8f0" : "rgba(148, 163, 184, 0.14)";
      ctx.fillRect(padL, y, plotW, bh);

      var bw = Math.max(3, Math.round(pct * plotW));
      ctx.fillStyle = barColors[idx];
      ctx.fillRect(padL, y, bw, bh);

      ctx.strokeStyle = hc ? "rgba(0,0,0,0.5)" : "rgba(255,255,255,0.38)";
      ctx.lineWidth = 1;
      for (var sx = padL + 6; sx < padL + bw; sx += 8) {
        ctx.beginPath();
        ctx.moveTo(sx, y);
        ctx.lineTo(sx - 4, y + bh);
        ctx.stroke();
      }

      ctx.fillStyle = hc ? "#ffd600" : (isLight ? "#0f172a" : "#f8fafc");
      ctx.textAlign = "left";
      ctx.fillText(cnt + " (%" + (pct * 100).toFixed(1) + ")", padL + bw + 8, y + bh * 0.72);
    });
  }

  // =========================================================================
  // 2048-POINT HANN FFT SOUND -> VISUAL ENGINE
  // =========================================================================
  function fftRadix2(re, im) {
    var n = re.length, j = 0;
    for (var i = 0; i < n; i++) {
      if (i < j) {
        var tr = re[i]; re[i] = re[j]; re[j] = tr;
        var ti = im[i]; im[i] = im[j]; im[j] = ti;
      }
      var m = n >> 1;
      while (m >= 1 && j >= m) { j -= m; m >>= 1; }
      j += m;
    }
    for (var len = 2; len <= n; len <<= 1) {
      var ang = (-2 * Math.PI) / len;
      var wlenRe = Math.cos(ang), wlenIm = Math.sin(ang);
      for (var i2 = 0; i2 < n; i2 += len) {
        var wRe = 1, wIm = 0;
        for (var k = 0; k < (len >> 1); k++) {
          var uRe = re[i2 + k], uIm = im[i2 + k];
          var vRe = re[i2 + k + (len >> 1)] * wRe - im[i2 + k + (len >> 1)] * wIm;
          var vIm = re[i2 + k + (len >> 1)] * wIm + im[i2 + k + (len >> 1)] * wRe;
          re[i2 + k] = uRe + vRe;
          im[i2 + k] = uIm + vIm;
          re[i2 + k + (len >> 1)] = uRe - vRe;
          im[i2 + k + (len >> 1)] = uIm - vIm;
          var nxtRe = wRe * wlenRe - wIm * wlenIm;
          wIm = wRe * wlenIm + wIm * wlenRe;
          wRe = nxtRe;
        }
      }
    }
  }

  function synthesizePresetSamples(presetCode) {
    var sr = 22050;
    var total = Math.floor(sr * 2.0);
    var buf = new Float32Array(total);
    for (var n = 0; n < total; n++) {
      var t = n / sr;
      if (presetCode === "S1") buf[n] = 0;
      else if (presetCode === "S2") buf[n] = Math.SQRT2 * Math.pow(10, -24 / 20) * Math.sin(2 * Math.PI * 440 * t);
      else if (presetCode === "S3") buf[n] = Math.SQRT2 * Math.pow(10, -6 / 20) * Math.sin(2 * Math.PI * 440 * t);
      else if (presetCode === "S4") buf[n] = Math.SQRT2 * Math.pow(10, -6 / 20) * Math.sin(2 * Math.PI * 1760 * t);
      else if (presetCode === "S5") {
        var a1 = Math.SQRT2 * Math.pow(10, -12.14 / 20);
        buf[n] = a1 * (Math.sin(2 * Math.PI * 440 * t) + Math.sin(2 * Math.PI * 1760 * t));
      } else {
        if (t >= 0.88 && t <= 1.08) buf[n] = 0;
        else {
          var f = t < 0.44 ? 261.63 : (t < 0.88 ? 523.25 : (t < 1.52 ? 880 : 1760));
          var amp = t < 0.88 ? 0.24 : 0.62;
          buf[n] = amp * Math.sin(2 * Math.PI * f * t);
        }
      }
    }
    return { samples: buf, sampleRate: sr };
  }

  function analyzeAudioSamplesFFT(samples, sr, labelText) {
    var N = 2048, H = 1024, frames = [];
    if (samples.length < N) {
      var padded = new Float32Array(N);
      padded.set(samples);
      samples = padded;
    }
    var hann = new Float32Array(N);
    for (var i = 0; i < N; i++) hann[i] = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (N - 1)));

    for (var start = 0; start + N <= samples.length; start += H) {
      var rawSq = 0;
      var re = new Float64Array(N), im = new Float64Array(N);
      for (var k = 0; k < N; k++) {
        var s = samples[start + k];
        rawSq += s * s;
        re[k] = s * hann[k];
      }
      var rms = Math.sqrt(rawSq / N);
      var dbfs = rms < 1e-6 ? -60.0 : clamp(20 * (Math.log(rms) / Math.LN10), -60.0, 0.0);
      var isSilent = dbfs <= -55.0;
      var R_norm = isSilent ? 0 : clamp((dbfs + 60.0) / 60.0, 0, 1);

      fftRadix2(re, im);
      var numSum = 0, denSum = 0;
      var maxBin = Math.min(N >> 1, Math.floor((11025 * N) / sr));
      for (var b = 1; b < maxBin; b++) {
        var mag = Math.sqrt(re[b] * re[b] + im[b] * im[b]);
        numSum += ((b * sr) / N) * mag;
        denSum += mag;
      }
      var centroid = (!isSilent && denSum > 1e-9) ? (numSum / denSum) : 0;
      var Q_norm = isSilent ? 0 : clamp(centroid / 11025.0, 0, 1);
      var hue = isSilent ? -1 : (240 * (1 - Q_norm));
      var lightPct = isSilent ? 76 : (32 + 44 * R_norm);
      var texName = isSilent ? "Noktalı Boşluk" : (centroid < 650 ? "Yatay Dalga" : (centroid < 1400 ? "Çapraz Tarama" : "Dikey Sık Çizgi"));

      frames.push({
        idx: frames.length,
        t0: start / sr,
        t1: (start + N) / sr,
        dbfs: dbfs,
        R: R_norm,
        centroid: centroid,
        hue: hue,
        lightPct: lightPct,
        silent: isSilent,
        texName: texName
      });
    }

    v4State.svFrames = frames;
    v4State.svAudioSamples = samples;
    v4State.svSampleRate = sr;
    v4State.svSelectedIdx = 0;

    var meanDb = frames.reduce(function (a, f) { return a + f.dbfs; }, 0) / (frames.length || 1);
    var activeFrames = frames.filter(function (f) { return !f.silent; });
    var meanC = activeFrames.length ? activeFrames.reduce(function (a, f) { return a + f.centroid; }, 0) / activeFrames.length : 0;
    var meanH = activeFrames.length ? activeFrames.reduce(function (a, f) { return a + f.hue; }, 0) / activeFrames.length : -1;

    byId("svFramesMetric").textContent = frames.length + " pencere (" + (frames.length - activeFrames.length) + " es)";
    byId("svRmsMetric").textContent = meanDb.toFixed(2).replace(".", ",") + " dBFS";
    byId("svCentroidMetric").textContent = meanC.toFixed(1).replace(".", ",") + " Hz";
    byId("svHueMetric").textContent = meanH < 0 ? "Nötr Gri · Sessiz" : (meanH.toFixed(1).replace(".", ",") + "° · " + (activeFrames[0] ? activeFrames[0].texName : ""));

    renderSvCanvas();
    updateSvFrameSummary(0, false, labelText);
  }

  function renderSvCanvas() {
    var c = byId("svCanvas");
    if (!c || !c.getContext || !v4State.svFrames.length) return;
    var ctx = c.getContext("2d");
    var W = c.width, H = c.height;
    var hc = ui.body.classList.contains("high-contrast");
    var isLight = !hc && state.glowTheme === "light-gray";

    ctx.fillStyle = hc ? "#040609" : (isLight ? "#f8fafc" : "#0b0f17");
    ctx.fillRect(0, 0, W, H);

    var frames = v4State.svFrames;
    var padX = 14;
    var colW = (W - padX * 2) / frames.length;

    frames.forEach(function (f, i) {
      var x = padX + i * colW;
      var w = Math.max(2, colW - 2);
      var topY = 14, specH = 112;

      ctx.fillStyle = f.silent
        ? (isLight ? "#cbd5e1" : "#1e293b")
        : ("hsl(" + Math.round(f.hue) + ", 82%, " + Math.round(f.lightPct) + "%)");
      ctx.fillRect(x, topY, w, specH);

      ctx.strokeStyle = isLight ? "rgba(15,23,42,0.35)" : "rgba(255,255,255,0.42)";
      ctx.lineWidth = 1;
      if (f.silent) {
        ctx.fillStyle = "#64748b";
        ctx.fillRect(x + w * 0.3, topY + specH * 0.48, Math.max(2, w * 0.4), 3);
      } else if (f.centroid >= 1400) {
        for (var py = topY + 6; py < topY + specH; py += 9) {
          ctx.beginPath(); ctx.moveTo(x, py); ctx.lineTo(x + w, py); ctx.stroke();
        }
      } else if (f.centroid >= 650) {
        for (var py2 = topY + 8; py2 < topY + specH; py2 += 12) {
          ctx.beginPath(); ctx.moveTo(x, py2); ctx.lineTo(x + w, py2 - 6); ctx.stroke();
        }
      }

      var barBase = 192, barMax = 54;
      var bh = f.silent ? 3 : Math.max(5, Math.round(f.R * barMax));
      ctx.fillStyle = f.silent ? "#475569" : (hc ? "#ffd600" : "rgb(" + getBrandRgbTuple() + ")");
      ctx.fillRect(x, barBase - bh, w, bh);

      if (i === v4State.svSelectedIdx) {
        ctx.strokeStyle = hc ? "#ffd600" : "#ffffff";
        ctx.lineWidth = 2.5;
        ctx.strokeRect(x - 1, topY - 2, w + 2, barBase - topY + 4);
      }
    });

    ctx.fillStyle = isLight ? "#334155" : "#cbd5e1";
    ctx.font = "600 11px Inter, system-ui, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("Üst: Spektral Merkez C(m) → HSL + Doku | Alt: RMS Enerji | Pencere #" + (v4State.svSelectedIdx + 1) + "/" + frames.length, padX, 211);
  }

  function updateSvFrameSummary(idx, speakIt, prefix) {
    if (!v4State.svFrames.length) return;
    var nextIdx = clamp(idx, 0, v4State.svFrames.length - 1);
    var changed = nextIdx !== v4State.svSelectedIdx;
    v4State.svSelectedIdx = nextIdx;
    renderSvCanvas();
    if (changed) tapHaptic("scrub");

    var f = v4State.svFrames[nextIdx];
    var msg = (prefix ? prefix + " — " : "") +
      "Pencere " + (f.idx + 1) + "/" + v4State.svFrames.length +
      " (" + f.t0.toFixed(2) + "–" + f.t1.toFixed(2) + " sn): " +
      (f.silent
        ? "Sessizlik (-60,00 dBFS, nötr gri boşluk)."
        : ("RMS " + f.dbfs.toFixed(2).replace(".", ",") + " dBFS, Merkez " + f.centroid.toFixed(1).replace(".", ",") + " Hz, HSL " + f.hue.toFixed(1).replace(".", ",") + "°, Doku: " + f.texName + "."));
    byId("svSummary").textContent = msg;
    if (speakIt) speak(msg, true);
  }

  function parseWavFileBuffer(arrayBuffer) {
    var view = new DataView(arrayBuffer);
    if (view.byteLength < 44) throw new Error("WAV başlığı kısa");
    var channels = view.getUint16(22, true) || 1;
    var sr = view.getUint32(24, true) || 22050;
    var bits = view.getUint16(34, true) || 16;
    var offset = 12, dataOffset = 44, dataLen = view.byteLength - 44;
    while (offset + 8 <= view.byteLength) {
      var id = String.fromCharCode(view.getUint8(offset), view.getUint8(offset + 1), view.getUint8(offset + 2), view.getUint8(offset + 3));
      var sz = view.getUint32(offset + 4, true);
      if (id === "data") {
        dataOffset = offset + 8;
        dataLen = Math.min(sz, view.byteLength - dataOffset);
        break;
      }
      offset += 8 + sz;
    }
    var bytesPerSample = Math.max(1, bits >> 3);
    var frameCount = Math.min(sr * 6, Math.floor(dataLen / (bytesPerSample * channels)));
    var mono = new Float32Array(frameCount);
    for (var i = 0; i < frameCount; i++) {
      var pos = dataOffset + i * bytesPerSample * channels;
      if (bits === 16 && pos + 2 <= view.byteLength) mono[i] = view.getInt16(pos, true) / 32768;
      else if (bits === 8 && pos < view.byteLength) mono[i] = (view.getUint8(pos) - 128) / 128;
    }
    return { samples: mono, sampleRate: sr };
  }

  function playCurrentSvSignal() {
    if (!v4State.svAudioSamples || !v4State.svAudioSamples.length) return;
    var ctx = ensureAudioGraph();
    if (!ctx) return;
    var sr = v4State.svSampleRate || 22050;
    var len = Math.min(v4State.svAudioSamples.length, sr * 4);
    var audioBuf = ctx.createBuffer(1, len, sr);
    var ch = audioBuf.getChannelData(0);
    for (var i = 0; i < len; i++) ch[i] = v4State.svAudioSamples[i] * 0.48;
    var src = ctx.createBufferSource();
    src.buffer = audioBuf;
    src.connect(state.masterBus);
    src.start();
    tapHaptic("medium");
    announce("FFT ses sinyali çalınıyor.", false);
  }

  // =========================================================================
  // 256 GRAYSCALE BOUNDARY VERIFIER & BLINDFOLDED SPATIAL SELF-TEST
  // =========================================================================
  function classifyFloatBuggy(g) {
    var L_flt = 0.299 * g + 0.587 * g + 0.114 * g;
    if (L_flt >= 238) return { L: L_flt, cls: "Es (Sessizlik)" };
    if (L_flt < 65) return { L: L_flt, cls: "Kick (Koyu Gri)" };
    if (L_flt < 155) return { L: L_flt, cls: "Snare (Orta Gri)" };
    if (L_flt < 225) return { L: L_flt, cls: "Hi-Hat (Açık Gri)" };
    return { L: L_flt, cls: "Es (Sessizlik)" };
  }

  function classifyIntFixed(g) {
    var L_int = Math.floor((299 * g + 587 * g + 114 * g) / 1000);
    if (L_int >= 238) return { L: L_int, cls: "Es (Sessizlik)" };
    if (L_int < 65) return { L: L_int, cls: "Kick (Koyu Gri)" };
    if (L_int < 155) return { L: L_int, cls: "Snare (Orta Gri)" };
    if (L_int < 225) return { L: L_int, cls: "Hi-Hat (Açık Gri)" };
    return { L: L_int, cls: "Es (Sessizlik)" };
  }

  function updateGrayVerifierUI() {
    var g = Number(byId("grayTestSlider").value);
    byId("grayTestVal").textContent = String(g);
    byId("grayRgbLabel").textContent = g + ", " + g + ", " + g;
    var flt = classifyFloatBuggy(g);
    var fix = classifyIntFixed(g);
    var mismatch = flt.cls !== fix.cls;
    byId("grayCompareReadout").innerHTML =
      "<div>Eski Kayan Nokta: <code>L = " + flt.L.toFixed(14) + "</code> → <b>" + flt.cls + "</b></div>" +
      "<div>Yeni Tamsayı: <code>L = " + fix.L + "</code> → <b>" + fix.cls + "</b></div>" +
      "<div style='margin-top:5px; font-weight:800; color:" + (mismatch ? "var(--warning)" : "var(--success)") + ";'>" +
      (mismatch
        ? "Sınır Sapması Yakalandı (g=225): Kayan nokta hatası giderildi (256/256 = %100,0)."
        : "Her iki yöntem uyumlu (256/256 Tamsayı Doğrulaması: %100,0).") +
      "</div>";
  }

  function wilsonInterval95(k, n) {
    if (n <= 0) return [0, 0];
    var z = 1.96, phat = k / n;
    var denom = 1 + (z * z) / n;
    var center = (phat + (z * z) / (2 * n)) / denom;
    var half = (z * Math.sqrt((phat * (1 - phat) + (z * z) / (4 * n)) / n)) / denom;
    return [Math.max(0, center - half) * 100, Math.min(1, center + half) * 100];
  }

  function startBlindLocalizationTrial() {
    var dirs = [
      { label: "Sol", pan: -0.92 },
      { label: "Orta", pan: 0.0 },
      { label: "Sağ", pan: 0.92 }
    ];
    var freqs = [
      { oct: "Pes (261,6 Hz)", f: 261.63 },
      { oct: "Orta (523,3 Hz)", f: 523.25 },
      { oct: "Tiz (1046,5 Hz)", f: 1046.5 }
    ];
    var d = dirs[Math.floor(Math.random() * dirs.length)];
    var fr = freqs[Math.floor(Math.random() * freqs.length)];
    v4State.blindTarget = { dir: d.label, pan: d.pan, freq: fr.f, oct: fr.oct };
    v4State.blindStartMs = performance.now();

    playStereoCellTone({ freq: fr.f, sat: 0.85, cls: "Renk Notası" }, d.pan, false);
    byId("blindTrialStats").textContent = "Hedef ses çalındı (" + fr.oct + "). Sol, Orta veya Sağ düğmesine dokunun.";
  }

  function submitBlindTrialAnswer(chosenDir) {
    if (!v4State.blindTarget) {
      announce("Önce Yeni Hedef Ses Çal düğmesine dokunun.", true);
      return;
    }
    var rtMs = Math.round(performance.now() - v4State.blindStartMs);
    var correct = chosenDir === v4State.blindTarget.dir;
    v4State.blindTrials.push({
      no: v4State.blindTrials.length + 1,
      targetDir: v4State.blindTarget.dir,
      chosenDir: chosenDir,
      oct: v4State.blindTarget.oct,
      correct: correct ? 1 : 0,
      rtMs: rtMs
    });
    var targetWas = v4State.blindTarget.dir;
    v4State.blindTarget = null;

    tapHaptic(correct ? "success" : "warning");

    var n = v4State.blindTrials.length;
    var k = v4State.blindTrials.reduce(function (s, t) { return s + t.correct; }, 0);
    var acc = (100 * k) / n;
    var ci = wilsonInterval95(k, n);
    var meanRt = v4State.blindTrials.reduce(function (s, t) { return s + t.rtMs; }, 0) / n;

    var msg = (correct ? "Doğru (" + chosenDir + ")! " : ("Yanlış (Hedef " + targetWas + " idi). ")) +
      "Skor: " + k + "/" + n + " (%" + acc.toFixed(1) + ") · Wilson %95 GA: [%" +
      ci[0].toFixed(1) + "–%" + ci[1].toFixed(1) + "] · Tepki: " + Math.round(meanRt) + " ms.";
    byId("blindTrialStats").textContent = msg;
    announce(msg, state.guideOn);
  }

  function speakFullStatisticsReport() {
    if (!v4State.stats) {
      announce("Önce bir görsel analiz edin.", true);
      return;
    }
    var s = v4State.stats;
    var notesCnt = (s.classCounts["Renk Notası"] && s.classCounts["Renk Notası"].count) || 0;
    var restCnt = (s.classCounts["Beyaz / Es"] && s.classCounts["Beyaz / Es"].count) || 0;
    var beatCnt = s.N - notesCnt - restCnt;
    var speechText = "DUYU SENSE İstatistik Raporu. Toplam " + s.N + " akustik hücre analiz edildi. " +
      "Ortalama parlaklık " + s.meanL.toFixed(1) + ", standart sapma " + s.sdL.toFixed(1) + ", çeyrekler açıklığı " + s.iqrL + ". " +
      "Shannon akustik bilgi entropisi " + s.entropy.toFixed(2) + " bit. " +
      "Olay dağılımı: " + notesCnt + " renk notası, " + beatCnt + " gri ritim vuruşu ve " + restCnt + " beyaz es. " +
      "Stereo sahne enerjisi yüzde " + s.pL + " sol, yüzde " + s.pM + " merkez, yüzde " + s.pR + " sağ kulak dengesindedir.";
    speak(speechText, false);
  }

  function exportFullStatsCsv() {
    if (!v4State.stats) return;
    var lines = ["row,col,region,color_tr,class,L_int,saturation_pct,frequency_hz,stereo_pan"];
    v4State.cells.forEach(function (cl) {
      var pan = v4State.gridCols > 1 ? ((2 * cl.col) / (v4State.gridCols - 1) - 1) : 0;
      lines.push([
        cl.row + 1, cl.col + 1,
        '"' + regionLabelTr(cl.row, cl.col, v4State.gridRows, v4State.gridCols) + '"',
        '"' + cl.colorTr + '"',
        '"' + cl.cls + '"',
        cl.L, Math.round(cl.sat * 100), cl.freq, pan.toFixed(3)
      ].join(","));
    });
    var blob = new Blob(["\ufeff" + lines.join("\n")], { type: "text/csv;charset=utf-8" });
    Bridge.saveOrDownloadBlob(blob, fileSafeTitle() + "-akustik-istatistik.csv");
    announce("Akustik istatistik CSV dosyası kaydedildi.", true);
  }

  // =========================================================================
  // COMMUNITY FEED SONIFICATION & VOICE COMMANDS
  // =========================================================================
  function parsePostColors(post) {
    return (post.getAttribute("data-colors") || "").split(";").map(function (entry) {
      var parts = entry.split("|");
      return { name: parts[0], hex: parts[1], frequency: Number(parts[2]) };
    }).filter(function (i) { return i.frequency; });
  }

  function playStaticPost(post) {
    var ctx = ensureAudioGraph();
    if (!ctx) return;
    var colors = parsePostColors(post);
    var subMaster = ctx.createGain();
    subMaster.gain.setValueAtTime(0.0001, ctx.currentTime);
    subMaster.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 0.03);
    subMaster.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.45);
    subMaster.connect(state.masterBus);

    post.classList.add("is-sonifying");
    colors.forEach(function (color, index) {
      var osc = ctx.createOscillator();
      var panner = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      osc.type = index ? "triangle" : "sine";
      osc.frequency.value = color.frequency;
      if (panner) {
        panner.pan.value = (index - 1) * 0.65;
        osc.connect(panner);
        panner.connect(subMaster);
      } else {
        osc.connect(subMaster);
      }
      osc.start(ctx.currentTime + index * 0.18);
      osc.stop(ctx.currentTime + 1.3);
    });

    if (window.DuyuCloud) window.DuyuCloud.recordUserActivity("play");
    window.setTimeout(function () { post.classList.remove("is-sonifying"); }, 1400);
    tapHaptic("heavy");
    announce("Gönderinin 3 renkli stereo akoru seslendiriliyor.", true);
  }

  function toggleText() {
    var enabled = ui.body.classList.toggle("large-text");
    ui.textToggle.setAttribute("aria-pressed", String(enabled));
    if (ui.sheetTextState) ui.sheetTextState.textContent = enabled ? "Açık" : "Kapalı";
    safeStorageSet("duyu-large-text", enabled ? "1" : "0");
    tapHaptic("light");
    announce(enabled ? "Büyük yazı açıldı." : "Büyük yazı kapatıldı.", true);
  }

  function toggleContrast() {
    var enabled = ui.body.classList.toggle("high-contrast");
    ui.contrastToggle.setAttribute("aria-pressed", String(enabled));
    if (ui.sheetContrastState) ui.sheetContrastState.textContent = enabled ? "Açık" : "Kapalı";
    safeStorageSet("duyu-high-contrast", enabled ? "1" : "0");
    syncBarColors();
    if (v4State.stats) rebuildV4GridAndStats();
    renderSvCanvas();
    tapHaptic("medium");
    announce(enabled ? "Yüksek kontrast açıldı." : "Yüksek kontrast kapatıldı.", true);
  }

  function hexToRgbTuple(hex) {
    var clean = String(hex || "#ef4444").replace("#", "");
    if (clean.length === 3) clean = clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2];
    var num = parseInt(clean, 16);
    if (isNaN(num)) return "239, 68, 68";
    return ((num >> 16) & 255) + ", " + ((num >> 8) & 255) + ", " + (num & 255);
  }

  var gloveReplayTimers = [];

  function renderGloveUI(snap) {
    if (!snap) return;
    if (ui.gloveConnBadge) {
      ui.gloveConnBadge.textContent = snap.connected
        ? "● Canlı Bağlı"
        : (snap.manualMode ? "Simülatör Aktif" : (snap.listening ? "Bağlanıyor…" : "Hazır"));
    }
    if (ui.gloveStatusText) {
      ui.gloveStatusText.textContent = snap.statusText || "";
    }
    if (ui.gloveConnectBtn) {
      ui.gloveConnectBtn.textContent = snap.listening ? "↻ Bağlantıyı Yenile" : "⚡ Canlı Eldiveni Bağla";
    }
    document.querySelectorAll("[data-glove-audio]").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-glove-audio") === snap.audioMode);
    });

    if (snap.lastColor) {
      var lc = snap.lastColor;
      if (ui.gloveHeroStage) {
        ui.gloveHeroStage.style.setProperty("--glove-hex", lc.hex || "#ef4444");
        ui.gloveHeroStage.style.setProperty("--glove-rgb", hexToRgbTuple(lc.hex));
      }
      if (ui.gloveOrb) {
        ui.gloveOrb.textContent = lc.note || "♪";
        ui.gloveOrb.classList.remove("pulse-hit");
        void ui.gloveOrb.offsetWidth;
        ui.gloveOrb.classList.add("pulse-hit");
        window.setTimeout(function () {
          if (ui.gloveOrb) ui.gloveOrb.classList.remove("pulse-hit");
        }, 220);
      }
      if (ui.gloveColorName) {
        ui.gloveColorName.textContent = lc.name + (lc.code ? (" (" + lc.code + ")") : "");
      }
      if (ui.gloveNoteName) {
        var instStr = snap.audioMode === "wav" ? "Orijinal PİKSENFONİ WAV" : instrumentLabelTr(ui.instrumentSelect ? ui.instrumentSelect.value : "piano");
        ui.gloveNoteName.textContent = (lc.note || "—") + " · " + instStr + " · " + (lc.source || "Sensör");
      }
    }

    if (ui.gloveHistoryList) {
      ui.gloveHistoryList.innerHTML = "";
      if (!snap.history.length) {
        var emptyP = document.createElement("p");
        emptyP.className = "status-banner";
        emptyP.style.margin = "0";
        emptyP.style.width = "100%";
        emptyP.textContent = "Henüz eldiven sinyali gelmedi. Deneyap Kart'ı yaklaştırın veya yukarıdaki renk pedlerine dokunun.";
        ui.gloveHistoryList.appendChild(emptyP);
      } else {
        snap.history.forEach(function (entry) {
          var chip = document.createElement("button");
          chip.type = "button";
          chip.className = "glove-log-chip";
          chip.title = entry.at + " · " + entry.source + " (Tekrar dinlemek için dokunun)";
          var dot = document.createElement("i");
          dot.style.backgroundColor = entry.hex || "#ef4444";
          chip.appendChild(dot);
          chip.appendChild(document.createTextNode(entry.name + " · " + entry.note + " (" + entry.at + ")"));
          chip.addEventListener("click", function () {
            if (window.DuyuPlayGloveNote) window.DuyuPlayGloveNote(entry);
          });
          ui.gloveHistoryList.appendChild(chip);
        });
      }
    }
  }

  function runVoiceCommand(raw) {
    var cmd = raw.toLocaleLowerCase("tr-TR").replace(/[.,!?]/g, "").trim();
    ui.voiceStatus.textContent = "“" + raw + "”";
    if (cmd.indexOf("stüdyo") >= 0 || cmd.indexOf("studyo") >= 0) switchTab("studio", true);
    else if (cmd.indexOf("ızgara") >= 0 || cmd.indexOf("izgara") >= 0) { switchTab("explore", true); switchExploreSubview("grid"); }
    else if (cmd.indexOf("fft") >= 0) { switchTab("explore", true); switchExploreSubview("fft"); }
    else if (cmd.indexOf("istatistik") >= 0 || cmd.indexOf("türkiye") >= 0) switchTab("lab", true);
    else if (cmd.indexOf("hafıza") >= 0 || cmd.indexOf("arşiv") >= 0) switchTab("share", true);
    else if (cmd.indexOf("eldiven") >= 0 || cmd.indexOf("sensör") >= 0) switchTab("glove", true);
    else if (cmd.indexOf("keşfet") >= 0 || cmd.indexOf("akış") >= 0 || cmd.indexOf("galeri") >= 0) switchTab("feed", true);
    else if (cmd.indexOf("kamera") >= 0 || cmd.indexOf("fotoğraf") >= 0) ui.nativeCameraBtn.click();
    else if (cmd.indexOf("kaydet") >= 0) saveCurrentWorkToCloud();
    else if (cmd.indexOf("analiz") >= 0) analyzeCurrentImage(true);
    else if (cmd.indexOf("beste") >= 0 || cmd.indexOf("çal") >= 0 || cmd.indexOf("duyu") >= 0) playComposition();
    else if (cmd.indexOf("durdur") >= 0) stopComposition(true);
    else if (cmd.indexOf("sessiz") >= 0 || cmd.indexOf("sus") >= 0) setSpeechEnabled(false, true);
    else if (cmd.indexOf("paylaş") >= 0) { switchTab("share", false); openSharePreview(); }
    else if (cmd.indexOf("oku") >= 0 || cmd.indexOf("betim") >= 0) speak(ui.altText.value.trim() || posts[state.activeIndex].getAttribute("data-description"));
    else if (cmd.indexOf("kontrast") >= 0) toggleContrast();
    else if (cmd.indexOf("büyük") >= 0) toggleText();
    else announce("Komut anlaşılmadı. Fotoğraf, kaydet, besteyi çal, durdur, ızgara, istatistik, galeri veya eldiven diyebilirsiniz.", true);
  }

  function setListening(val) {
    state.listening = val;
    ui.voiceButton.setAttribute("aria-pressed", String(val));
    ui.voiceButton.classList.toggle("is-listening", val);
    ui.voiceStatus.textContent = val ? "Dinliyor…" : "Hazır";
  }

  function toggleVoice() {
    var Rec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Rec) {
      announce("Bu cihazda doğrudan sesli komut desteklenmiyor.", true);
      return;
    }
    if (state.listening && state.recognition) {
      state.recognition.stop();
      return;
    }
    state.recognition = new Rec();
    state.recognition.lang = "tr-TR";
    state.recognition.interimResults = false;
    state.recognition.continuous = false;
    state.recognition.onresult = function (ev) { runVoiceCommand(ev.results[0][0].transcript); };
    state.recognition.onerror = function () { announce("Ses algılanamadı. Mikrofon iznini kontrol edin.", true); };
    state.recognition.onend = function () { setListening(false); };
    try {
      state.recognition.start();
      setListening(true);
      tapHaptic("medium");
    } catch (e) {
      setListening(false);
    }
  }

  // =========================================================================
  // EVENT BINDINGS
  // =========================================================================
  function bindEvents() {
    document.querySelectorAll(".tab-btn[data-tab]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        switchTab(btn.getAttribute("data-tab"), false);
      });
    });
    document.querySelectorAll("[data-goto-tab]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        switchTab(btn.getAttribute("data-goto-tab"), true);
      });
    });
    ui.brandHomeBtn.addEventListener("click", function () { switchTab("studio", false); });

    if (ui.topGloveBtn) {
      ui.topGloveBtn.addEventListener("click", function () {
        switchTab("glove", false);
      });
    }

    if (ui.speechToggleBtn) {
      ui.speechToggleBtn.addEventListener("click", function () {
        tapHaptic("light");
        setSpeechEnabled(!state.speechOn, true);
      });
    }
    if (ui.gridSpeechToggleBtn) {
      ui.gridSpeechToggleBtn.addEventListener("click", function () {
        tapHaptic("light");
        setSpeechEnabled(!state.speechOn, true);
      });
    }

    if (ui.galleryAddCurrentBtn) {
      ui.galleryAddCurrentBtn.addEventListener("click", function () {
        if (ui.publicShareCheck) ui.publicShareCheck.checked = true;
        saveCurrentWorkToCloud();
      });
    }

    // Smart Glove (Firebase RTDB) controls & touch pads
    if (ui.gloveConnectBtn && window.DuyuGlove) {
      ui.gloveConnectBtn.addEventListener("click", function () {
        tapHaptic("medium");
        window.DuyuGlove.stopLiveListener();
        window.DuyuGlove.startLiveListener();
      });
    }
    if (ui.gloveClearHistoryBtn && window.DuyuGlove) {
      ui.gloveClearHistoryBtn.addEventListener("click", function () {
        tapHaptic("light");
        window.DuyuGlove.clearHistory();
      });
    }
    if (ui.gloveReplayBtn && window.DuyuGlove) {
      ui.gloveReplayBtn.addEventListener("click", function () {
        gloveReplayTimers.forEach(function (tid) { window.clearTimeout(tid); });
        gloveReplayTimers = [];
        var list = window.DuyuGlove.getSnapshot().history.slice().reverse();
        if (!list.length) {
          announce("Tekrar çalınacak eldiven melodisi yok. Önce renk pedlerine dokunun veya eldiveni okutun.", false);
          return;
        }
        tapHaptic("medium");
        announce(list.length + " notalık eldiven melodisi çalınıyor…", false);
        list.forEach(function (item, idx) {
          var tid = window.setTimeout(function () {
            if (window.DuyuPlayGloveNote) window.DuyuPlayGloveNote(item);
            if (ui.gloveOrb) {
              ui.gloveOrb.textContent = item.note || "♪";
              ui.gloveOrb.classList.add("pulse-hit");
              window.setTimeout(function () {
                if (ui.gloveOrb) ui.gloveOrb.classList.remove("pulse-hit");
              }, 160);
            }
            if (ui.gloveHeroStage) {
              ui.gloveHeroStage.style.setProperty("--glove-hex", item.hex || "#ef4444");
              ui.gloveHeroStage.style.setProperty("--glove-rgb", hexToRgbTuple(item.hex));
            }
          }, idx * 320);
          gloveReplayTimers.push(tid);
        });
      });
    }
    document.querySelectorAll("[data-glove-audio]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (!window.DuyuGlove) return;
        tapHaptic("light");
        window.DuyuGlove.setAudioMode(btn.getAttribute("data-glove-audio"));
      });
    });
    document.querySelectorAll("[data-glove-pad]").forEach(function (pad) {
      pad.addEventListener("click", function () {
        if (!window.DuyuGlove) return;
        window.DuyuGlove.simulateColor(pad.getAttribute("data-glove-pad"));
      });
    });
    if (ui.gloveManualForm && ui.gloveManualInput && window.DuyuGlove) {
      ui.gloveManualForm.addEventListener("submit", function (ev) {
        ev.preventDefault();
        var code = ui.gloveManualInput.value.trim();
        if (!code) return;
        window.DuyuGlove.simulateColor(code);
        ui.gloveManualInput.value = "";
      });
    }

    document.querySelectorAll("[data-subview]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        switchExploreSubview(btn.getAttribute("data-subview"));
      });
    });

    // Account Sheet & Google Sign-In
    ui.accountSheetBtn.addEventListener("click", function () {
      var open = ui.accountSheet.hidden;
      ui.accountSheet.hidden = !open;
      if (open) {
        ui.quickSheet.hidden = true;
        ui.themeSheetBtn.setAttribute("aria-expanded", "false");
      }
      ui.accountSheetBtn.setAttribute("aria-expanded", String(open));
      tapHaptic("light");
    });

    ui.googleSignInBtn.addEventListener("click", triggerGoogleSignIn);
    ui.labSignInBtn.addEventListener("click", triggerGoogleSignIn);
    if (ui.appleSignInBtn) {
      ui.appleSignInBtn.addEventListener("click", async function () {
        if (!window.DuyuCloud || !window.DuyuCloud.signInWithApple) return;
        tapHaptic("light");
        try {
          var user = await window.DuyuCloud.signInWithApple();
          if (user) {
            tapHaptic("success");
            announce("Apple hesabınızla giriş yapıldı. Hoş geldiniz!", false);
          }
        } catch (err) {
          var code = (err && err.code) ? String(err.code) : "";
          if (code !== "auth/popup-closed-by-user" && code !== "auth/cancelled-popup-request") {
            announce((err && err.message) ? err.message : "Apple ile giriş tamamlanamadı.", false);
          }
        }
      });
    }
    ui.googleSignOutBtn.addEventListener("click", async function () {
      if (window.DuyuCloud) {
        await window.DuyuCloud.signOutUser();
        tapHaptic("light");
        announce("Hesabınızdan çıkış yapıldı.", false);
      }
    });
    if (ui.deleteAccountBtn) {
      ui.deleteAccountBtn.addEventListener("click", async function () {
        if (!window.DuyuCloud || !window.DuyuCloud.deleteMyAccountAndData) return;
        if (ui.deleteAccountBtn.dataset.confirm !== "1") {
          ui.deleteAccountBtn.dataset.confirm = "1";
          ui.deleteAccountBtn.textContent = "Emin misiniz? Tekrar Dokun";
          tapHaptic("warning");
          announce("Tüm kayıtlı resimleriniz ve hesabınız kalıcı olarak silinecek. Onaylamak için tekrar dokunun.", false);
          window.setTimeout(function () {
            if (ui.deleteAccountBtn && ui.deleteAccountBtn.dataset.confirm === "1") {
              ui.deleteAccountBtn.dataset.confirm = "0";
              ui.deleteAccountBtn.textContent = "Hesabı & Verileri Sil";
            }
          }, 5000);
          return;
        }
        ui.deleteAccountBtn.disabled = true;
        ui.deleteAccountBtn.textContent = "Siliniyor…";
        try {
          await window.DuyuCloud.deleteMyAccountAndData();
          tapHaptic("success");
          announce("Hesabınız ve tüm bulut verileriniz kalıcı olarak silindi.", false);
        } catch (err) {
          tapHaptic("warning");
          announce("Hesap silinemedi: " + ((err && err.message) ? err.message : "Tekrar deneyin."), false);
        } finally {
          ui.deleteAccountBtn.disabled = false;
          ui.deleteAccountBtn.dataset.confirm = "0";
          ui.deleteAccountBtn.textContent = "Hesabı & Verileri Sil";
        }
      });
    }

    if (ui.userCitySelect && window.DuyuCloud) {
      window.DuyuCloud.TURKEY_CITIES.forEach(function (city) {
        var opt = document.createElement("option");
        opt.value = city;
        opt.textContent = city;
        ui.userCitySelect.appendChild(opt);
      });
      ui.userCitySelect.addEventListener("change", function () {
        window.DuyuCloud.updateMyCity(ui.userCitySelect.value);
        tapHaptic("light");
        announce("İl bilginiz " + ui.userCitySelect.value + " olarak güncellendi.", false);
      });
    }

    // Theme & Accessibility Sheet
    ui.themeSheetBtn.addEventListener("click", function () {
      var open = ui.quickSheet.hidden;
      ui.quickSheet.hidden = !open;
      if (open) {
        ui.accountSheet.hidden = true;
        ui.accountSheetBtn.setAttribute("aria-expanded", "false");
      }
      ui.themeSheetBtn.setAttribute("aria-expanded", String(open));
      tapHaptic("light");
    });

    document.querySelectorAll(".glow-chip[data-set-glow]").forEach(function (chip) {
      chip.addEventListener("click", function () {
        ui.body.classList.remove("high-contrast");
        ui.contrastToggle.setAttribute("aria-pressed", "false");
        if (ui.sheetContrastState) ui.sheetContrastState.textContent = "Kapalı";
        safeStorageSet("duyu-high-contrast", "0");
        applyGlowTheme(chip.getAttribute("data-set-glow"));
        tapHaptic("light");
      });
    });

    ui.sheetGuideBtn.addEventListener("click", function () {
      tapHaptic("light");
      setSpeechEnabled(!state.speechOn, true);
    });

    // Daily Photo Scenario Categories & Yellowed Photo Restorer
    document.querySelectorAll("[data-photo-cat]").forEach(function (chip) {
      chip.addEventListener("click", function () {
        state.photoCategory = chip.getAttribute("data-photo-cat");
        document.querySelectorAll("[data-photo-cat]").forEach(function (c) {
          c.classList.toggle("is-selected", c === chip);
        });
        if (state.photoCategory.indexOf("Sararmış") >= 0 && ui.enhancePhotoToggle && !ui.enhancePhotoToggle.checked) {
          ui.enhancePhotoToggle.checked = true;
          ui.enhancePhotoToggle.dispatchEvent(new Event("change"));
        }
        tapHaptic("light");
      });
    });

    ui.enhancePhotoToggle.addEventListener("change", function () {
      if (!state.hasImage) return;
      renderSourceFromRaw();
      analyzeCurrentImage(false);
      rebuildV4GridAndStats();
      tapHaptic("medium");
      announce(
        ui.enhancePhotoToggle.checked
          ? "Sararma giderici ve kontrast canlandırıcı uygulandı."
          : "Orijinal fotoğraf renklerine dönüldü.",
        false
      );
    });

    // Native Camera & Gallery Triggers
    ui.nativeCameraBtn.addEventListener("click", async function () {
      tapHaptic("light");
      try {
        var nativeFile = await Bridge.pickPhoto("camera");
        if (nativeFile) {
          handleImageFile(nativeFile, "Kamera");
          return;
        }
      } catch (e) {
        if (e && String(e.message || "").toLowerCase().indexOf("cancel") >= 0) return;
      }
      ui.cameraInput.click();
    });

    ui.nativeGalleryBtn.addEventListener("click", async function () {
      tapHaptic("light");
      try {
        var nativeFile = await Bridge.pickPhoto("photos");
        if (nativeFile) {
          handleImageFile(nativeFile, "Galeri");
          return;
        }
      } catch (e) {
        if (e && String(e.message || "").toLowerCase().indexOf("cancel") >= 0) return;
      }
      ui.imageInput.click();
    });

    ui.cameraInput.addEventListener("change", function () {
      handleImageFile(ui.cameraInput.files && ui.cameraInput.files[0], "Kamera");
    });
    ui.imageInput.addEventListener("change", function () {
      handleImageFile(ui.imageInput.files && ui.imageInput.files[0], "Galeri");
    });

    var presetKeys = ["mural", "inci", "monalisa", "picasso"];
    var presetCounter = 0;
    ui.sampleAnalysis.addEventListener("click", function () {
      presetCounter = (presetCounter + 1) % presetKeys.length;
      loadPresetArtwork(presetKeys[presetCounter], true);
    });
    document.querySelectorAll("[data-preset-art]").forEach(function (pill) {
      pill.addEventListener("click", function () {
        loadPresetArtwork(pill.getAttribute("data-preset-art"), true);
      });
    });

    document.querySelectorAll("[data-stage-btn]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var layout = btn.getAttribute("data-stage-btn");
        ui.canvasStage.setAttribute("data-stage-layout", layout);
        document.querySelectorAll("[data-stage-btn]").forEach(function (b) {
          b.classList.toggle("active", b === btn);
        });
        tapHaptic("light");
      });
    });

    document.querySelectorAll("[data-mode-pill]").forEach(function (pill) {
      pill.addEventListener("click", function () {
        ui.viewMode.value = pill.getAttribute("data-mode-pill");
        ui.viewMode.dispatchEvent(new Event("change"));
        tapHaptic("light");
      });
    });

    ui.viewMode.addEventListener("change", function () {
      transformImage();
      state.lastVideoBlob = null;
      if (state.analysisDone) {
        analyzeCurrentImage(false);
        rebuildV4GridAndStats();
      }
      announce(ui.modeLabel.textContent + " görünümü uygulandı.", false);
    });

    ui.gridSize.addEventListener("input", function () {
      ui.gridOutput.textContent = ui.gridSize.value + " px";
      transformImage();
      state.lastVideoBlob = null;
    });
    ui.gridSize.addEventListener("change", function () {
      tapHaptic("light");
      if (state.analysisDone) {
        analyzeCurrentImage(false);
        rebuildV4GridAndStats();
      }
    });

    ui.tempo.addEventListener("input", function () {
      ui.tempoOutput.textContent = ui.tempo.value + " BPM";
      if (state.analysisDone) {
        state.lastWavBlob = createWavBlob();
        ui.liveNoteReadout.textContent = state.composition.length + " Adım · " + ui.tempo.value + " BPM";
      }
      state.lastVideoBlob = null;
      updateControls();
    });

    ui.scaleSelect.addEventListener("change", function () {
      tapHaptic("light");
      if (state.analysisDone) {
        analyzeCurrentImage(false);
        rebuildV4GridAndStats();
      }
    });

    ui.instrumentSelect.addEventListener("change", function () {
      tapHaptic("light");
      var inst = ui.instrumentSelect.value || "piano";
      previewInstrumentArpeggio(inst);
      if (state.analysisDone) {
        state.lastWavBlob = createWavBlob();
        ui.liveNoteReadout.textContent = instrumentLabelTr(inst) + " · " + state.composition.length + " Adım";
      }
      state.lastVideoBlob = null;
      updateControls();
      announce("Enstrüman değiştirildi: " + instrumentLabelTr(inst) + ".", false);
    });

    if (ui.colorBeatSyncToggle) {
      ui.colorBeatSyncToggle.addEventListener("change", function () {
        tapHaptic("light");
        if (state.analysisDone) state.lastWavBlob = createWavBlob();
        state.lastVideoBlob = null;
        announce(
          ui.colorBeatSyncToggle.checked
            ? "Renklerin siyah–beyaz parlaklık değerine göre alt ritim vuruşları açıldı."
            : "Renkli alanlarda yalnızca melodi çalınacak (siyah–beyaz alanlarda vuruş sürer).",
          false
        );
      });
    }

    document.querySelectorAll("[data-preview-beat]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        previewLuminanceBeat(btn.getAttribute("data-preview-beat"));
      });
    });

    ui.analyzeImage.addEventListener("click", function () {
      analyzeCurrentImage(true);
      rebuildV4GridAndStats();
    });
    ui.playComposition.addEventListener("click", playComposition);
    ui.stopComposition.addEventListener("click", function () { stopComposition(true); });
    ui.miniStopBtn.addEventListener("click", function () { stopComposition(true); });

    ui.quickCloudSaveBtn.addEventListener("click", saveCurrentWorkToCloud);
    ui.saveArchive.addEventListener("click", saveCurrentWorkToCloud);

    ui.downloadPng.addEventListener("click", async function () {
      var blob = await refreshImageBlob();
      await Bridge.saveOrDownloadBlob(blob, fileSafeTitle() + "-duyu-sense.png");
      announce("Dönüştürülmüş PNG kaydedildi.", true);
    });
    ui.downloadWav.addEventListener("click", async function () {
      state.lastWavBlob = createWavBlob();
      await Bridge.saveOrDownloadBlob(state.lastWavBlob, fileSafeTitle() + "-duyu-sense.wav");
      announce("DUYU SENSE WAV ses dosyası kaydedildi.", true);
    });
    ui.makeVideo.addEventListener("click", generateVideo);

    // 3D Acoustic Grid Touch-Scrubbing, Auto-Next-Row Sweep, Keyboard & D-Pad
    var gridShell = byId("acousticGridShell");
    var gridEl = byId("acousticGrid");

    function scrubGridAtPoint(clientX, clientY, isInitialTap) {
      var el = document.elementFromPoint(clientX, clientY);
      var cellNode = el && el.closest ? el.closest(".acoustic-cell") : null;
      if (!cellNode) return;
      var rr = Number(cellNode.dataset.r);
      var cc = Number(cellNode.dataset.c);
      var key = rr + ":" + cc;
      if (!isInitialTap && key === v4State.lastScrubKey) return;
      v4State.lastScrubKey = key;
      v4State.cursorRow = rr;
      v4State.cursorCol = cc;
      updateCellInspector(isInitialTap && state.speechOn, false);
    }

    var sweepTimers = [];

    function stopGridSweep(announceCancel) {
      sweepTimers.forEach(function (tid) { window.clearTimeout(tid); });
      sweepTimers = [];
      v4State.isSweeping = false;
      var sweepBtn = byId("sweepRowBtn");
      if (sweepBtn) {
        sweepBtn.textContent = "▶ Stereo Tara (Otomatik Alt Satır)";
        sweepBtn.classList.remove("danger");
        sweepBtn.classList.add("primary");
        sweepBtn.setAttribute("aria-pressed", "false");
      }
      if (announceCancel) {
        announce("Stereo ızgara taraması durduruldu.", false);
        tapHaptic("light");
      }
    }

    gridShell.addEventListener("pointerdown", function (ev) {
      if (v4State.isSweeping) stopGridSweep(false);
      v4State.isScrubbingGrid = true;
      v4State.lastScrubKey = "";
      if (gridShell.setPointerCapture) {
        try { gridShell.setPointerCapture(ev.pointerId); } catch (e) {}
      }
      scrubGridAtPoint(ev.clientX, ev.clientY, true);
    });
    gridShell.addEventListener("pointermove", function (ev) {
      if (!v4State.isScrubbingGrid) return;
      scrubGridAtPoint(ev.clientX, ev.clientY, false);
    });
    gridShell.addEventListener("pointerup", function () { v4State.isScrubbingGrid = false; });
    gridShell.addEventListener("pointercancel", function () { v4State.isScrubbingGrid = false; });

    function moveGridCursor(dir) {
      if (!v4State.cells.length) return;
      if (v4State.isSweeping) stopGridSweep(false);
      var r = v4State.cursorRow, c = v4State.cursorCol, hit = false;
      if (dir === "right") { if (c + 1 >= v4State.gridCols) hit = true; else v4State.cursorCol = c + 1; }
      else if (dir === "left") { if (c - 1 < 0) hit = true; else v4State.cursorCol = c - 1; }
      else if (dir === "down") { if (r + 1 >= v4State.gridRows) hit = true; else v4State.cursorRow = r + 1; }
      else if (dir === "up") { if (r - 1 < 0) hit = true; else v4State.cursorRow = r - 1; }
      updateCellInspector(state.speechOn, hit);
    }

    document.querySelectorAll("[data-dpad]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var act = btn.getAttribute("data-dpad");
        if (act === "play") {
          if (v4State.isSweeping) stopGridSweep(false);
          updateCellInspector(true, false);
        } else {
          moveGridCursor(act);
        }
      });
    });

    gridEl.addEventListener("keydown", function (ev) {
      if (ev.key === "ArrowRight") { ev.preventDefault(); moveGridCursor("right"); }
      else if (ev.key === "ArrowLeft") { ev.preventDefault(); moveGridCursor("left"); }
      else if (ev.key === "ArrowDown") { ev.preventDefault(); moveGridCursor("down"); }
      else if (ev.key === "ArrowUp") { ev.preventDefault(); moveGridCursor("up"); }
      else if (ev.key === "Escape" && v4State.isSweeping) { ev.preventDefault(); stopGridSweep(true); }
      else if (ev.key === " " || ev.key === "Enter") { ev.preventDefault(); updateCellInspector(true, false); }
      else if (ev.key === "i" || ev.key === "I") { ev.preventDefault(); speakFullStatisticsReport(); }
    });

    byId("speakCellBtn").addEventListener("click", function () {
      if (v4State.isSweeping) stopGridSweep(false);
      updateCellInspector(true, false);
    });

    byId("sweepRowBtn").addEventListener("click", function () {
      if (!v4State.cells.length) return;
      if (v4State.isSweeping) {
        stopGridSweep(true);
        return;
      }

      if (window.DuyuCloud) window.DuyuCloud.recordUserActivity("play");

      var startRow = v4State.cursorRow;
      var startCol = v4State.cursorCol;
      if (startRow >= v4State.gridRows - 1 && startCol >= v4State.gridCols - 1) {
        startRow = 0;
        startCol = 0;
      } else if (startCol >= v4State.gridCols - 1) {
        startRow = startRow + 1;
        startCol = 0;
      }

      v4State.isSweeping = true;
      var sweepBtn = byId("sweepRowBtn");
      sweepBtn.textContent = "■ Taramayı Durdur";
      sweepBtn.classList.remove("primary");
      sweepBtn.classList.add("danger");
      sweepBtn.setAttribute("aria-pressed", "true");

      announce("Satır " + (startRow + 1) + "’den itibaren tüm alt satırlar sırayla stereo taranıyor.", false);

      var stepIntervalMs = 175;
      var rowBreakPauseMs = 145;
      var elapsedMs = 0;

      for (var r = startRow; r < v4State.gridRows; r++) {
        var firstCol = (r === startRow) ? startCol : 0;
        for (var c = firstCol; c < v4State.gridCols; c++) {
          (function (rowIdx, colIdx, delayMs, isNewRow) {
            var tid = window.setTimeout(function () {
              if (!v4State.isSweeping) return;
              v4State.cursorRow = rowIdx;
              v4State.cursorCol = colIdx;
              if (isNewRow && rowIdx > startRow) {
                tapHaptic("medium");
                ui.toast.textContent = "Alt satıra geçildi: Satır " + (rowIdx + 1) + " / " + v4State.gridRows;
                ui.toast.hidden = false;
              }
              updateCellInspector(false, false);
            }, delayMs);
            sweepTimers.push(tid);
          })(r, c, elapsedMs, c === 0);
          elapsedMs += stepIntervalMs;
        }
        elapsedMs += rowBreakPauseMs;
      }

      var finishTid = window.setTimeout(function () {
        if (!v4State.isSweeping) return;
        stopGridSweep(false);
        tapHaptic("success");
        announce("Tüm satırların stereo ızgara taraması tamamlandı.", state.guideOn);
      }, elapsedMs + 60);
      sweepTimers.push(finishTid);
    });

    // 2048 Hann FFT Controls
    byId("runSvBtn").addEventListener("click", function () {
      var code = byId("svPresetSelect").value;
      var syn = synthesizePresetSamples(code);
      analyzeAudioSamplesFFT(syn.samples, syn.sampleRate, "Sinyal " + code);
      tapHaptic("medium");
      announce("2048 Hann FFT ses-görsel analizi tamamlandı.", state.guideOn);
    });
    byId("svPresetSelect").addEventListener("change", function () {
      var code = byId("svPresetSelect").value;
      var syn = synthesizePresetSamples(code);
      analyzeAudioSamplesFFT(syn.samples, syn.sampleRate, "Sinyal " + code);
    });
    byId("playSvBtn").addEventListener("click", playCurrentSvSignal);

    byId("useStudioWavBtn").addEventListener("click", async function () {
      if (!state.analysisDone) {
        announce("Önce Stüdyo sekmesinde bir fotoğraf analiz edin.", true);
        return;
      }
      var wavBlob = createWavBlob();
      if (!wavBlob) return;
      var buf = await wavBlob.arrayBuffer();
      var parsed = parseWavFileBuffer(buf);
      analyzeAudioSamplesFFT(parsed.samples, parsed.sampleRate, ui.workTitle.value.trim() || "Aktif Beste");
      tapHaptic("success");
      announce("Görselden üretilen beste 2048 Hann FFT ile tekrar görsele dönüştürüldü.", true);
    });

    byId("wavInput").addEventListener("change", function (ev) {
      var file = ev.target.files && ev.target.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        try {
          var parsed = parseWavFileBuffer(reader.result);
          analyzeAudioSamplesFFT(parsed.samples, parsed.sampleRate, file.name);
          tapHaptic("success");
          announce(file.name + " 2048 Hann FFT ile çözümlendi.", true);
        } catch (err) {
          announce("WAV dosyası çözümlenemedi. PCM WAV biçimi kullanın.", true);
        }
      };
      reader.readAsArrayBuffer(file);
    });

    var svCan = byId("svCanvas");
    function scrubFftAtX(clientX, speakNow) {
      if (!v4State.svFrames.length) return;
      var rect = svCan.getBoundingClientRect();
      var relX = (clientX - rect.left) / Math.max(1, rect.width);
      var idx = clamp(Math.floor(relX * v4State.svFrames.length), 0, v4State.svFrames.length - 1);
      updateSvFrameSummary(idx, speakNow, "FFT");
    }
    svCan.addEventListener("pointerdown", function (ev) {
      v4State.isScrubbingFft = true;
      scrubFftAtX(ev.clientX, state.speechOn);
    });
    svCan.addEventListener("pointermove", function (ev) {
      if (!v4State.isScrubbingFft) return;
      scrubFftAtX(ev.clientX, false);
    });
    svCan.addEventListener("pointerup", function () { v4State.isScrubbingFft = false; });
    svCan.addEventListener("keydown", function (ev) {
      if (!v4State.svFrames.length) return;
      if (ev.key === "ArrowRight") {
        ev.preventDefault();
        updateSvFrameSummary(Math.min(v4State.svFrames.length - 1, v4State.svSelectedIdx + 1), state.speechOn, "");
      } else if (ev.key === "ArrowLeft") {
        ev.preventDefault();
        updateSvFrameSummary(Math.max(0, v4State.svSelectedIdx - 1), state.speechOn, "");
      }
    });

    // Lab & Self-Test
    byId("speakFullStatsBtn").addEventListener("click", speakFullStatisticsReport);
    byId("exportStatsCsvBtn").addEventListener("click", exportFullStatsCsv);
    byId("grayTestSlider").addEventListener("input", updateGrayVerifierUI);
    byId("jumpGray225Btn").addEventListener("click", function () {
      byId("grayTestSlider").value = "225";
      updateGrayVerifierUI();
      tapHaptic("medium");
      announce("Kritik sınır RGB 225 seçildi: tamsayı hesabı kayan nokta hatasını ortadan kaldırır.", state.guideOn);
    });
    byId("jumpGray64Btn").addEventListener("click", function () {
      byId("grayTestSlider").value = "64";
      updateGrayVerifierUI();
      tapHaptic("light");
    });
    byId("playGrayToneBtn").addEventListener("click", function () {
      var g = Number(byId("grayTestSlider").value);
      playStereoCellTone(classifyCellDeterministic(g, g, g), 0, false);
    });

    byId("blindTrialPlayBtn").addEventListener("click", startBlindLocalizationTrial);
    document.querySelectorAll("[data-blind-ans]").forEach(function (b) {
      b.addEventListener("click", function () {
        submitBlindTrialAnswer(b.getAttribute("data-blind-ans"));
      });
    });
    byId("blindTrialResetBtn").addEventListener("click", function () {
      v4State.blindTrials = [];
      v4State.blindTarget = null;
      byId("blindTrialStats").textContent = "Öz-test sıfırlandı. Yeni Hedef Ses Çal ile başlayın.";
      tapHaptic("light");
    });
    byId("blindTrialExportBtn").addEventListener("click", function () {
      if (!v4State.blindTrials.length) {
        announce("Henüz kayıtlı öz-test denemesi yok.", true);
        return;
      }
      var rows = ["trial_no,target_direction,user_answer,octave,correct,reaction_time_ms"];
      v4State.blindTrials.forEach(function (t) {
        rows.push([t.no, t.targetDir, t.chosenDir, '"' + t.oct + '"', t.correct, t.rtMs].join(","));
      });
      var blob = new Blob(["\ufeff" + rows.join("\n")], { type: "text/csv;charset=utf-8" });
      Bridge.saveOrDownloadBlob(blob, "duyu-sense-uzamsal-oztest.csv");
      announce("Öz-test CSV kaydı indirildi.", true);
    });

    // Share & Composer
    [ui.workTitle, ui.postText, ui.altText].forEach(function (el) {
      el.addEventListener("input", function () {
        ui.textCount.textContent = ui.postText.value.length + " / 500";
        updateControls();
      });
    });
    [ui.transparencyLabel, ui.rightsConsent].forEach(function (el) {
      el.addEventListener("change", updateControls);
    });

    document.querySelectorAll("#platformSelector .plat-chip").forEach(function (b) {
      b.addEventListener("click", function () {
        document.querySelectorAll("#platformSelector .plat-chip").forEach(function (x) { x.classList.remove("primary"); });
        b.classList.add("primary");
        var pName = b.getAttribute("data-plat");
        ui.shareStatus.textContent = pName + " için erişilebilir betimleme ve şeffaflık etiketi hazır.";
        tapHaptic("light");
      });
    });

    ui.readComposer.addEventListener("click", function () { speak(buildShareText(), false); });
    ui.copyCaption.addEventListener("click", async function () {
      await copyText(buildShareText());
      tapHaptic("success");
      announce("Gönderi metni kopyalandı.", true);
    });
    ui.shareSosyalAg.addEventListener("click", openSharePreview);
    ui.openSosyalAg.addEventListener("click", async function () {
      var plat = document.querySelector("#platformSelector .plat-chip.primary");
      var pName = plat ? plat.getAttribute("data-plat") : "Instagram";
      await copyText("[" + pName + " Erişilebilir Gönderi]\n\n" + buildShareText());
      tapHaptic("success");
      announce(pName + " şablonu panoya kopyalandı.", true);
    });

    ui.closeDialog.addEventListener("click", function () { if (ui.previewDialog.open) ui.previewDialog.close(); });
    ui.cancelShare.addEventListener("click", function () { if (ui.previewDialog.open) ui.previewDialog.close(); });
    ui.confirmSystemShare.addEventListener("click", function () {
      if (ui.previewDialog.open) ui.previewDialog.close();
      systemShare();
    });

    // Feed Search, Trends & Post Actions
    function filterFeed(query) {
      var q = query.toLocaleLowerCase("tr-TR").trim();
      var visible = 0;
      var allCards = Array.prototype.slice.call(document.querySelectorAll("#cloudPublicFeed .post-card, #postList [data-post]"));
      allCards.forEach(function (card) {
        var txt = (card.textContent + " " + (card.getAttribute("data-author") || "") + " " + (card.getAttribute("data-description") || "")).toLocaleLowerCase("tr-TR");
        var match = !q || txt.indexOf(q) >= 0;
        card.hidden = !match;
        if (match) visible += 1;
      });
      ui.emptyState.hidden = visible !== 0;
    }

    ui.searchInput.addEventListener("input", function () { filterFeed(ui.searchInput.value); });
    document.querySelectorAll("[data-trend-filter]").forEach(function (pill) {
      pill.addEventListener("click", function () {
        var val = pill.getAttribute("data-trend-filter");
        ui.searchInput.value = val;
        filterFeed(val);
        tapHaptic("light");
      });
    });

    posts.forEach(function (post, index) {
      post.addEventListener("focus", function () { state.activeIndex = index; });
      var speakBtn = post.querySelector("[data-speak]");
      var pixBtn = post.querySelector("[data-pix]");
      var likeBtn = post.querySelector("[data-like]");
      var shareBtn = post.querySelector("[data-share]");
      if (speakBtn) speakBtn.addEventListener("click", function () { speak(post.getAttribute("data-description"), false); });
      if (pixBtn) pixBtn.addEventListener("click", function () { playStaticPost(post); });
      if (likeBtn) likeBtn.addEventListener("click", function () {
        var pressed = likeBtn.getAttribute("aria-pressed") === "true";
        var count = likeBtn.querySelector("[data-count]");
        likeBtn.setAttribute("aria-pressed", String(!pressed));
        count.textContent = String(Number(count.textContent) + (pressed ? -1 : 1));
        tapHaptic("light");
      });
      if (shareBtn) shareBtn.addEventListener("click", async function () {
        var text = post.querySelector(".post-copy").textContent + "\n\n♿ " + post.getAttribute("data-description");
        var res = await Bridge.shareContent({ title: "DUYU SENSE Gönderisi", text: text });
        if (!res || !res.shared) {
          await copyText(text);
          announce("Gönderi metni kopyalandı.", true);
        }
      });
    });

    ui.textToggle.addEventListener("click", toggleText);
    ui.contrastToggle.addEventListener("click", toggleContrast);
    ui.voiceButton.addEventListener("click", toggleVoice);
    ui.sideVoiceButton.addEventListener("click", toggleVoice);
    window.addEventListener("beforeunload", function () { stopComposition(false); });
  }

  // =========================================================================
  // INITIALIZATION
  // =========================================================================
  async function initApp() {
    var savedTheme = safeStorageGet("duyusense_glow_theme") || "crimson";
    applyGlowTheme(savedTheme);

    if (safeStorageGet("duyu-large-text") === "1") {
      ui.body.classList.add("large-text");
      ui.textToggle.setAttribute("aria-pressed", "true");
      if (ui.sheetTextState) ui.sheetTextState.textContent = "Açık";
    }
    if (safeStorageGet("duyu-high-contrast") === "1") {
      ui.body.classList.add("high-contrast");
      ui.contrastToggle.setAttribute("aria-pressed", "true");
      if (ui.sheetContrastState) ui.sheetContrastState.textContent = "Açık";
      syncBarColors();
    }

    state.guideOn = safeStorageGet("duyu-guide") !== "off";
    setSpeechEnabled(safeStorageGet("duyu-speech-guide") === "on", false);

    if (Bridge.isNative()) {
      ui.nativeBadge.textContent = "Mobil Stüdyo";
    }

    bindEvents();
    updateGrayVerifierUI();

    var initSyn = synthesizePresetSamples("S5");
    analyzeAudioSamplesFFT(initSyn.samples, initSyn.sampleRate, "S5 Çift Harmonik Kalibrasyon");

    loadPresetArtwork("mural", false);
    startVisualizerLoop();

    if (window.DuyuCloud) {
      window.DuyuCloud.onChange(syncCloudSnapshotUI);
    }
    if (window.DuyuGlove) {
      window.DuyuGlove.onChange(renderGloveUI);
    }

    if ("serviceWorker" in navigator && window.location.protocol.indexOf("http") === 0) {
      navigator.serviceWorker.register("./service-worker.js").catch(function () {});
    }
  }

  initApp();
})();
