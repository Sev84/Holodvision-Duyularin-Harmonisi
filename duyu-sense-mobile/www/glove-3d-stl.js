/* ==========================================================================
   DUYU SENSE — Passive 3D Smart Glove Simulation & 3D-Printable .STL Engine
   Provides:
   1. Active (Firebase RTDB) vs Passive (Interactive 3D Drag Simulation) mode
   2. 3 Interactive 3D Tactile Scenes:
      - Studio Image as 3D Extruded Tactile Pixel Relief Grid
      - 3D Rainbow Spheres & B&W Tactile Percussion Blocks
      - 3D Daily-Life Tactile Desk Objects (Apple, Orange, Banana, Leaf, Mug...)
   3. Watertight Binary .STL Mesh Exporter (Baseplate + Raised Frame +
      Top-Left Orientation Marker + Extruded Tactile Pixel Blocks)
   ========================================================================== */
(function () {
  "use strict";

  function byId(id) { return document.getElementById(id); }
  function clamp(v, lo, hi) { return Math.min(hi, Math.max(lo, v)); }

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
    return [h * 360, s, l];
  }

  function luminanceInt(r, g, b) {
    return Math.floor((299 * Math.round(r) + 587 * Math.round(g) + 114 * Math.round(b)) / 1000);
  }

  function rgbToHex(r, g, b) {
    return "#" + [r, g, b].map(function (v) {
      return clamp(Math.round(v), 0, 255).toString(16).padStart(2, "0");
    }).join("");
  }

  function shadeRgb(r, g, b, factor) {
    return rgbToHex(r * factor, g * factor, b * factor);
  }

  function classifyRgbToGloveCode(r, g, b) {
    var lum = luminanceInt(r, g, b);
    var hsl = rgbToHsl(r, g, b);
    var hue = hsl[0], sat = hsl[1];
    if (lum >= 225 && sat < 0.22) return "beyaz";
    if (lum < 65 && sat < 0.28) return "siyah";
    if (sat < 0.16) return "gri";
    if (hue < 16 || hue >= 342) return "krmz";
    if (hue < 42) return "trnc";
    if (hue < 68) return "sari";
    if (hue < 162) return "ysl";
    if (hue < 248) return "mavi";
    if (hue < 296) return "mor";
    return "pembe";
  }

  function computeElevationMm(r, g, b, mode, maxHeightMm) {
    var lum = luminanceInt(r, g, b);
    var hsl = rgbToHsl(r, g, b);
    var sat = hsl[1];
    var code = classifyRgbToGloveCode(r, g, b);

    if (mode === "lithophane") {
      return Number(((lum / 255) * maxHeightMm).toFixed(2));
    }

    if (mode === "rainbow-pitch") {
      var pitchSteps = {
        beyaz: 0.0,
        krmz: 0.25,
        trnc: 0.37,
        sari: 0.50,
        ysl: 0.62,
        mavi: 0.75,
        mor: 0.87,
        pembe: 1.0,
        gri: 0.45,
        siyah: 0.92
      };
      var ratio = pitchSteps[code] != null ? pitchSteps[code] : 0.4;
      return Number((ratio * maxHeightMm).toFixed(2));
    }

    // Default "tactile-dark": dark/black strokes rise highest, colors sit in distinct middle tiers, white stays flat
    if (lum >= 225 && sat < 0.2) return 0.0;
    var darkRatio = 1 - (lum / 255);
    var colorBoost = sat > 0.22 ? 0.16 : 0;
    return Number((clamp(darkRatio * 0.88 + colorBoost, 0.15, 1.0) * maxHeightMm).toFixed(2));
  }

  // 3D Preset Scenes
  var SPHERE_OBJECTS = [
    { id: "s1", name: "Kırmızı Küre", code: "krmz", hex: "#ef4444", cx: 0.14, cy: 0.28, rx: 0.085, ry: 0.135, elev: 3.6, label: "Do4" },
    { id: "s2", name: "Turuncu Küre", code: "trnc", hex: "#f97316", cx: 0.32, cy: 0.28, rx: 0.085, ry: 0.135, elev: 3.2, label: "Re4" },
    { id: "s3", name: "Sarı Küre", code: "sari", hex: "#eab308", cx: 0.50, cy: 0.28, rx: 0.085, ry: 0.135, elev: 2.8, label: "Mi4" },
    { id: "s4", name: "Yeşil Küre", code: "ysl", hex: "#22c55e", cx: 0.68, cy: 0.28, rx: 0.085, ry: 0.135, elev: 3.0, label: "Fa4" },
    { id: "s5", name: "Mavi Küre", code: "mavi", hex: "#3b82f6", cx: 0.86, cy: 0.28, rx: 0.085, ry: 0.135, elev: 3.8, label: "Sol4" },
    { id: "s6", name: "Mor Prizma", code: "mor", hex: "#8b5cf6", cx: 0.18, cy: 0.72, rx: 0.095, ry: 0.145, elev: 4.0, label: "La4" },
    { id: "s7", name: "Pembe Küre", code: "pembe", hex: "#ec4899", cx: 0.39, cy: 0.72, rx: 0.088, ry: 0.14, elev: 3.5, label: "Si4" },
    { id: "s8", name: "Siyah Bas Blok", code: "siyah", hex: "#111827", cx: 0.60, cy: 0.72, rx: 0.085, ry: 0.13, elev: 4.5, label: "Kick" },
    { id: "s9", name: "Gri Doku Blok", code: "gri", hex: "#6b7280", cx: 0.77, cy: 0.72, rx: 0.075, ry: 0.12, elev: 2.2, label: "Snare" },
    { id: "s10", name: "Beyaz Es Alanı", code: "beyaz", hex: "#f8fafc", cx: 0.91, cy: 0.72, rx: 0.065, ry: 0.11, elev: 0.0, label: "Es" }
  ];

  var DAILY_OBJECTS = [
    { id: "d1", name: "Kırmızı Elma", emoji: "🍎", code: "krmz", hex: "#ef4444", cx: 0.15, cy: 0.30, rx: 0.10, ry: 0.16, elev: 3.8 },
    { id: "d2", name: "Turuncu Portakal", emoji: "🍊", code: "trnc", hex: "#f97316", cx: 0.38, cy: 0.28, rx: 0.10, ry: 0.16, elev: 3.4 },
    { id: "d3", name: "Sarı Muz", emoji: "🍌", code: "sari", hex: "#eab308", cx: 0.62, cy: 0.28, rx: 0.11, ry: 0.15, elev: 2.8 },
    { id: "d4", name: "Yeşil Yaprak", emoji: "🌿", code: "ysl", hex: "#22c55e", cx: 0.85, cy: 0.30, rx: 0.10, ry: 0.16, elev: 2.4 },
    { id: "d5", name: "Mavi Kupa", emoji: "☕", code: "mavi", hex: "#3b82f6", cx: 0.18, cy: 0.72, rx: 0.10, ry: 0.16, elev: 4.0 },
    { id: "d6", name: "Mor Üzüm", emoji: "🍇", code: "mor", hex: "#8b5cf6", cx: 0.42, cy: 0.72, rx: 0.10, ry: 0.16, elev: 3.6 },
    { id: "d7", name: "Pembe Çiçek", emoji: "🌸", code: "pembe", hex: "#ec4899", cx: 0.66, cy: 0.72, rx: 0.10, ry: 0.16, elev: 3.2 },
    { id: "d8", name: "Siyah Kahve", emoji: "⚫", code: "siyah", hex: "#111827", cx: 0.86, cy: 0.72, rx: 0.09, ry: 0.15, elev: 4.4 }
  ];

  var state3d = {
    mode: "passive",        // "passive" (3D drag simulation) | "active" (live Firebase hardware)
    scene: "studio",        // "studio" | "spheres" | "daily"
    tilted3d: true,
    isDragging: false,
    normX: 0.5,
    normY: 0.5,
    lastHitKey: "",
    lastSoundMs: 0,
    reliefMatrix: null,
    activeHighlight: null
  };

  function getGridDims() {
    var sel = byId("stlGridSelect");
    var val = sel ? sel.value : "16x10";
    var parts = val.split("x");
    return {
      cols: clamp(parseInt(parts[0], 10) || 16, 8, 32),
      rows: clamp(parseInt(parts[1], 10) || 10, 6, 24)
    };
  }

  function getStlSettings() {
    var dims = getGridDims();
    var modeSel = byId("stlModeSelect");
    var hRange = byId("stlHeightRange");
    var wRange = byId("stlWidthRange");
    var widthMm = wRange ? Number(wRange.value) : 120;
    var heightMm = Math.round(widthMm * (dims.rows / dims.cols));
    var maxReliefMm = hRange ? Number(hRange.value) : 4.0;
    return {
      cols: dims.cols,
      rows: dims.rows,
      mode: modeSel ? modeSel.value : "tactile-dark",
      baseMm: 2.0,
      frameMm: 1.6,
      maxReliefMm: maxReliefMm,
      widthMm: widthMm,
      heightMm: heightMm
    };
  }

  function sampleStudioReliefMatrix() {
    var src = byId("processedCanvas");
    if (!src || !src.width || src.hidden) src = byId("sourceCanvas");
    var cfg = getStlSettings();
    var cells = [];

    if (!src || !src.width || !src.height) {
      // Fallback colorful pattern if canvas not ready yet
      var fallbackColors = [
        [239, 68, 68], [249, 115, 22], [234, 179, 8], [34, 197, 94],
        [59, 130, 246], [139, 92, 246], [236, 72, 153]
      ];
      for (var r0 = 0; r0 < cfg.rows; r0++) {
        for (var c0 = 0; c0 < cfg.cols; c0++) {
          var fc = fallbackColors[(r0 + c0) % fallbackColors.length];
          var code0 = classifyRgbToGloveCode(fc[0], fc[1], fc[2]);
          cells.push({
            row: r0, col: c0,
            r: fc[0], g: fc[1], b: fc[2],
            hex: rgbToHex(fc[0], fc[1], fc[2]),
            code: code0,
            lum: luminanceInt(fc[0], fc[1], fc[2]),
            elevMm: computeElevationMm(fc[0], fc[1], fc[2], cfg.mode, cfg.maxReliefMm)
          });
        }
      }
      state3d.reliefMatrix = { cfg: cfg, cells: cells };
      return state3d.reliefMatrix;
    }

    var ctx = src.getContext("2d", { willReadFrequently: true });
    var W = src.width, H = src.height;
    var data = ctx.getImageData(0, 0, W, H).data;
    var cw = W / cfg.cols;
    var ch = H / cfg.rows;

    for (var r = 0; r < cfg.rows; r++) {
      for (var c = 0; c < cfg.cols; c++) {
        var sx = Math.floor(c * cw);
        var sy = Math.floor(r * ch);
        var ex = Math.min(W, Math.ceil((c + 1) * cw));
        var ey = Math.min(H, Math.ceil((r + 1) * ch));
        var step = Math.max(1, Math.floor(Math.min(cw, ch) / 4));
        var sr = 0, sg = 0, sb = 0, cnt = 0;
        for (var py = sy; py < ey; py += step) {
          for (var px = sx; px < ex; px += step) {
            var idx = (py * W + px) * 4;
            sr += data[idx];
            sg += data[idx + 1];
            sb += data[idx + 2];
            cnt++;
          }
        }
        var ar = cnt ? Math.round(sr / cnt) : 30;
        var ag = cnt ? Math.round(sg / cnt) : 41;
        var ab = cnt ? Math.round(sb / cnt) : 59;
        var code = classifyRgbToGloveCode(ar, ag, ab);
        var elevMm = computeElevationMm(ar, ag, ab, cfg.mode, cfg.maxReliefMm);
        cells.push({
          row: r, col: c,
          r: ar, g: ag, b: ab,
          hex: rgbToHex(ar, ag, ab),
          code: code,
          lum: luminanceInt(ar, ag, ab),
          elevMm: elevMm
        });
      }
    }
    state3d.reliefMatrix = { cfg: cfg, cells: cells };
    updateStlSummary();
    return state3d.reliefMatrix;
  }

  function updateStlSummary() {
    var cfg = getStlSettings();
    var hOut = byId("stlHeightOutput");
    var wOut = byId("stlWidthOutput");
    var sum = byId("stlSpecSummary");
    if (hOut) hOut.textContent = cfg.maxReliefMm.toFixed(1) + " mm";
    if (wOut) wOut.textContent = cfg.widthMm + " mm";
    if (sum) {
      var boxes = 1 + 4 + 1 + (cfg.cols * cfg.rows); // base + 4 frame walls + corner marker + cells
      var tris = boxes * 12;
      sum.textContent =
        cfg.widthMm + " × " + cfg.heightMm + " mm · " + cfg.cols + "×" + cfg.rows +
        " piksel blok · Taban " + cfg.baseMm.toFixed(1) + " mm + Kabartma " + cfg.maxReliefMm.toFixed(1) +
        " mm · " + tris + " üçgen (su geçirmez .STL) · Sol-üst yön çentikli.";
    }
  }

  // =========================================================================
  // 3D VISUAL CANVAS RENDERER (EXTRUDED PIXEL RELIEF / SPHERES / DAILY OBJECTS)
  // =========================================================================
  function renderStudioRelief3D(ctx, W, H) {
    var mat = sampleStudioReliefMatrix();
    var cfg = mat.cfg;
    var padX = 24, padY = 22;
    var innerW = W - padX * 2;
    var innerH = H - padY * 2;
    var cw = innerW / cfg.cols;
    var ch = innerH / cfg.rows;

    // Dark slate tactile printing bed background
    var bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#0b1120");
    bg.addColorStop(1, "#162033");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Raised 3D tactile perimeter frame preview
    ctx.save();
    ctx.strokeStyle = "rgba(148, 163, 184, 0.55)";
    ctx.lineWidth = 6;
    ctx.strokeRect(padX - 8, padY - 8, innerW + 16, innerH + 16);
    // Top-left tactile orientation corner marker (visible raised pyramid/circle)
    ctx.fillStyle = "#38bdf8";
    ctx.shadowColor = "#38bdf8";
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(padX - 8, padY - 8, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    var maxLiftPx = state3d.tilted3d ? 16 : 3;

    // Draw rows back-to-front so front extruded walls naturally occlude rear cells
    for (var r = 0; r < cfg.rows; r++) {
      for (var c = 0; c < cfg.cols; c++) {
        var cell = mat.cells[r * cfg.cols + c];
        var gap = Math.max(1.2, Math.min(cw, ch) * 0.08);
        var x = padX + c * cw + gap * 0.5;
        var y = padY + r * ch + gap * 0.5;
        var bw = Math.max(2, cw - gap);
        var bh = Math.max(2, ch - gap);
        var lift = (cell.elevMm / Math.max(0.5, cfg.maxReliefMm)) * maxLiftPx;

        var isHot = state3d.activeHighlight &&
          state3d.activeHighlight.type === "cell" &&
          state3d.activeHighlight.row === r &&
          state3d.activeHighlight.col === c;

        // Cast drop shadow
        if (lift > 1) {
          ctx.fillStyle = "rgba(0, 0, 0, 0.44)";
          ctx.fillRect(x + 2, y + 3, bw, bh);
        }

        // Front extruded 3D wall (extrusion height = lift)
        if (lift > 0.8) {
          ctx.fillStyle = shadeRgb(cell.r, cell.g, cell.b, 0.52);
          ctx.fillRect(x, y + bh - lift, bw, lift + 1);
          // Subtle right bevel wall
          ctx.fillStyle = shadeRgb(cell.r, cell.g, cell.b, 0.68);
          ctx.fillRect(x + bw - 2.5, y - lift, 2.5, bh + lift);
        }

        // Top tactile face shifted upward by `lift`
        var topY = y - lift;
        ctx.fillStyle = cell.hex;
        ctx.fillRect(x, topY, bw, bh);

        // Specular top bevel edge
        ctx.strokeStyle = isHot ? "#ffffff" : "rgba(255, 255, 255, 0.28)";
        ctx.lineWidth = isHot ? 2.6 : 0.9;
        ctx.strokeRect(x + 0.5, topY + 0.5, bw - 1, bh - 1);

        // Tactile ridge mark on dark/high cells for visual clarity
        if (cell.elevMm >= cfg.maxReliefMm * 0.65 && bw >= 14 && bh >= 12) {
          ctx.fillStyle = cell.lum < 120 ? "rgba(255,255,255,0.28)" : "rgba(15,23,42,0.22)";
          ctx.beginPath();
          ctx.arc(x + bw * 0.5, topY + bh * 0.5, Math.min(bw, bh) * 0.16, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    // Corner legend
    ctx.fillStyle = "rgba(226, 232, 240, 0.85)";
    ctx.font = "700 11px Inter, system-ui, sans-serif";
    ctx.fillText("● Sol-Üst Yön Çentiği  |  " + cfg.cols + "×" + cfg.rows + " 3B Kabartma Izgara", padX + 6, H - 6);
  }

  function render3DFloor(ctx, W, H) {
    var bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, "#0b1222");
    bg.addColorStop(0.55, "#111c33");
    bg.addColorStop(1, "#090f1d");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle 3D perspective floor grid
    ctx.strokeStyle = "rgba(148, 163, 184, 0.14)";
    ctx.lineWidth = 1;
    for (var gx = 0; gx <= 12; gx++) {
      var x = (gx / 12) * W;
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (var gy = 0; gy <= 8; gy++) {
      var y = (gy / 8) * H;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
  }

  function renderSpheres3D(ctx, W, H) {
    render3DFloor(ctx, W, H);
    SPHERE_OBJECTS.forEach(function (obj) {
      var cx = obj.cx * W;
      var cy = obj.cy * H;
      var rad = Math.min(obj.rx * W, obj.ry * H);
      var isHot = state3d.activeHighlight && state3d.activeHighlight.id === obj.id;

      // Ground drop shadow
      ctx.save();
      ctx.fillStyle = "rgba(0, 0, 0, 0.52)";
      ctx.beginPath();
      ctx.ellipse(cx + 5, cy + rad * 0.88, rad * 0.92, rad * 0.34, 0, 0, Math.PI * 2);
      ctx.fill();

      // 3D lit sphere gradient
      var grad = ctx.createRadialGradient(cx - rad * 0.34, cy - rad * 0.34, rad * 0.12, cx, cy, rad);
      grad.addColorStop(0, "#ffffff");
      grad.addColorStop(0.28, obj.hex);
      grad.addColorStop(1, obj.code === "beyaz" ? "#94a3b8" : "#060911");

      if (isHot) {
        ctx.shadowColor = obj.hex;
        ctx.shadowBlur = 24;
      }
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy - (isHot ? 5 : 0), rad, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = isHot ? "#ffffff" : "rgba(255, 255, 255, 0.38)";
      ctx.lineWidth = isHot ? 3 : 1.3;
      ctx.stroke();

      ctx.shadowBlur = 0;
      ctx.fillStyle = obj.code === "beyaz" || obj.code === "sari" ? "#0f172a" : "#ffffff";
      ctx.font = "800 13px Inter, system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(obj.label, cx, cy - (isHot ? 5 : 0));

      ctx.fillStyle = "rgba(226, 232, 240, 0.86)";
      ctx.font = "700 10px Inter, system-ui, sans-serif";
      ctx.fillText(obj.name.split(" ")[0], cx, cy + rad + 15);
      ctx.restore();
    });
  }

  function renderDailyObjects3D(ctx, W, H) {
    render3DFloor(ctx, W, H);
    DAILY_OBJECTS.forEach(function (obj) {
      var cx = obj.cx * W;
      var cy = obj.cy * H;
      var rad = Math.min(obj.rx * W, obj.ry * H);
      var isHot = state3d.activeHighlight && state3d.activeHighlight.id === obj.id;

      ctx.save();
      // Pedestal shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.55)";
      ctx.beginPath();
      ctx.ellipse(cx + 4, cy + rad * 0.82, rad * 0.96, rad * 0.36, 0, 0, Math.PI * 2);
      ctx.fill();

      // 3D tactile pedestal disc
      var ped = ctx.createRadialGradient(cx - rad * 0.28, cy - rad * 0.32, 6, cx, cy, rad);
      ped.addColorStop(0, "rgba(255,255,255,0.42)");
      ped.addColorStop(0.35, obj.hex);
      ped.addColorStop(1, "#0b1120");
      if (isHot) {
        ctx.shadowColor = obj.hex;
        ctx.shadowBlur = 24;
      }
      ctx.fillStyle = ped;
      ctx.beginPath();
      ctx.arc(cx, cy - (isHot ? 6 : 0), rad * 0.9, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = isHot ? "#ffffff" : "rgba(255,255,255,0.34)";
      ctx.lineWidth = isHot ? 3 : 1.4;
      ctx.stroke();

      // Emoji / 3D object glyph
      ctx.shadowBlur = 0;
      ctx.font = Math.round(rad * 0.9) + "px 'Segoe UI Emoji', 'Apple Color Emoji', sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(obj.emoji, cx, cy - (isHot ? 5 : 0));

      ctx.fillStyle = "#f1f5f9";
      ctx.font = "800 11px Inter, system-ui, sans-serif";
      ctx.fillText(obj.name, cx, cy + rad + 12);
      ctx.restore();
    });
  }

  function renderScene() {
    var canvas = byId("glove3dCanvas");
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext("2d");
    var W = canvas.width, H = canvas.height;
    ctx.clearRect(0, 0, W, H);

    if (state3d.scene === "spheres") renderSpheres3D(ctx, W, H);
    else if (state3d.scene === "daily") renderDailyObjects3D(ctx, W, H);
    else renderStudioRelief3D(ctx, W, H);
  }

  // =========================================================================
  // DRAGGABLE SMART GLOVE FINGERTIP SENSOR SAMPLING
  // =========================================================================
  function positionGloveVisual(normX, normY) {
    state3d.normX = clamp(normX, 0.04, 0.96);
    state3d.normY = clamp(normY, 0.05, 0.95);
    var gloveEl = byId("gloveDraggable");
    var boardEl = byId("glove3dBoard");
    if (gloveEl) {
      gloveEl.style.left = (state3d.normX * 100).toFixed(2) + "%";
      gloveEl.style.top = (state3d.normY * 100).toFixed(2) + "%";
    }
    if (boardEl && state3d.tilted3d) {
      var tiltY = (state3d.normX - 0.5) * 16;
      var tiltX = 24 - (state3d.normY - 0.5) * 12;
      boardEl.style.setProperty("--tilt-x", tiltX.toFixed(1) + "deg");
      boardEl.style.setProperty("--tilt-y", tiltY.toFixed(1) + "deg");
    }
  }

  function updateSensorAccent(hex) {
    var vp = byId("glove3dViewport");
    if (!vp || !hex) return;
    var clean = String(hex).replace("#", "");
    if (clean.length === 3) clean = clean[0] + clean[0] + clean[1] + clean[1] + clean[2] + clean[2];
    var num = parseInt(clean, 16);
    var rgb = isNaN(num) ? "239, 68, 68" : (((num >> 16) & 255) + ", " + ((num >> 8) & 255) + ", " + (num & 255));
    vp.style.setProperty("--glove-hex", hex);
    vp.style.setProperty("--glove-rgb", rgb);
  }

  function sampleGloveAtNormalized(normX, normY, forceTrigger) {
    positionGloveVisual(normX, normY);
    var pan = Number(((state3d.normX * 2) - 1).toFixed(2));
    var dirStr = pan < -0.18 ? "◄ Sol" : (pan > 0.18 ? "Sağ ►" : "● Orta");
    var posEl = byId("glove3dSensorPos");
    var infoEl = byId("glove3dSensorInfo");

    var hit = null;
    if (state3d.scene === "spheres" || state3d.scene === "daily") {
      var list = state3d.scene === "spheres" ? SPHERE_OBJECTS : DAILY_OBJECTS;
      var bestDist = Infinity;
      list.forEach(function (obj) {
        var dx = (state3d.normX - obj.cx) / (obj.rx * 1.15);
        var dy = (state3d.normY - obj.cy) / (obj.ry * 1.15);
        var d2 = dx * dx + dy * dy;
        if (d2 <= 1.15 && d2 < bestDist) {
          bestDist = d2;
          hit = obj;
        }
      });
      if (hit) {
        state3d.activeHighlight = { type: "obj", id: hit.id };
        updateSensorAccent(hit.hex);
        if (posEl) posEl.textContent = "🧤 Dokunulan: " + hit.name + " (" + hit.code + ")";
        if (infoEl) infoEl.textContent = "Kabartma: " + hit.elev.toFixed(1) + " mm · " + dirStr;
        var key = state3d.scene + ":" + hit.id;
        var nowMs = Date.now();
        if (forceTrigger || (key !== state3d.lastHitKey && nowMs - state3d.lastSoundMs > 120)) {
          state3d.lastHitKey = key;
          state3d.lastSoundMs = nowMs;
          if (window.DuyuGlove) {
            window.DuyuGlove.simulateColor(hit.code, {
              pan: pan,
              objectName: hit.name,
              elevationMm: hit.elev,
              sourceLabel: "3B Simülasyon"
            });
          }
        }
      } else {
        state3d.activeHighlight = null;
        if (posEl) posEl.textContent = "🧤 3B Zemin — Bir nesnenin üzerine sürükleyin";
        if (infoEl) infoEl.textContent = "Yükseklik: 0.0 mm · " + dirStr;
      }
      renderScene();
      return;
    }

    // Studio 3D Relief Grid mode
    if (!state3d.reliefMatrix) sampleStudioReliefMatrix();
    var mat = state3d.reliefMatrix;
    var cfg = mat.cfg;
    var col = clamp(Math.floor(state3d.normX * cfg.cols), 0, cfg.cols - 1);
    var row = clamp(Math.floor(state3d.normY * cfg.rows), 0, cfg.rows - 1);
    var cell = mat.cells[row * cfg.cols + col];
    if (!cell) return;

    state3d.activeHighlight = { type: "cell", row: row, col: col };
    updateSensorAccent(cell.hex);
    if (posEl) {
      posEl.textContent = "🧤 Satır " + (row + 1) + "/" + cfg.rows + " · Sütun " + (col + 1) + "/" + cfg.cols + " (" + cell.code + ")";
    }
    if (infoEl) {
      infoEl.textContent = "Kabartma: +" + cell.elevMm.toFixed(1) + " mm · " + dirStr;
    }

    var cellKey = "studio:" + row + ":" + col;
    var tNow = Date.now();
    if (forceTrigger || (cellKey !== state3d.lastHitKey && tNow - state3d.lastSoundMs > 115)) {
      state3d.lastHitKey = cellKey;
      state3d.lastSoundMs = tNow;
      if (window.DuyuGlove) {
        window.DuyuGlove.simulateColor(cell.code, {
          pan: pan,
          objectName: "Satır " + (row + 1) + " Sütun " + (col + 1),
          elevationMm: cell.elevMm,
          sourceLabel: "3B Kabartma"
        });
      }
    }
    renderScene();
  }

  function handlePointerOnStage(ev, forceTrigger) {
    var vp = byId("glove3dViewport");
    var board = byId("glove3dBoard");
    if (!vp || !board) return;
    var rect = board.getBoundingClientRect();
    var nx = (ev.clientX - rect.left) / Math.max(1, rect.width);
    var ny = (ev.clientY - rect.top) / Math.max(1, rect.height);
    sampleGloveAtNormalized(nx, ny, forceTrigger);
  }

  // =========================================================================
  // WATER-TIGHT BINARY .STL GENERATOR FOR 3D PRINTERS
  // =========================================================================
  function appendBoxTriangles(triList, x0, y0, z0, x1, y1, z1) {
    if (x1 <= x0 || y1 <= y0 || z1 <= z0) return;
    // 6 faces, 2 triangles per face, consistent outward CCW winding
    var faces = [
      // Top (+Z)
      [[0, 0, 1], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1]],
      [[0, 0, 1], [x0, y0, z1], [x1, y1, z1], [x0, y1, z1]],
      // Bottom (-Z)
      [[0, 0, -1], [x0, y0, z0], [x1, y1, z0], [x1, y0, z0]],
      [[0, 0, -1], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]],
      // Front (-Y)
      [[0, -1, 0], [x0, y0, z0], [x1, y0, z0], [x1, y0, z1]],
      [[0, -1, 0], [x0, y0, z0], [x1, y0, z1], [x0, y0, z1]],
      // Back (+Y)
      [[0, 1, 0], [x0, y1, z0], [x1, y1, z1], [x1, y1, z0]],
      [[0, 1, 0], [x0, y1, z0], [x0, y1, z1], [x1, y1, z1]],
      // Left (-X)
      [[-1, 0, 0], [x0, y0, z0], [x0, y0, z1], [x0, y1, z1]],
      [[-1, 0, 0], [x0, y0, z0], [x0, y1, z1], [x0, y1, z0]],
      // Right (+X)
      [[1, 0, 0], [x1, y0, z0], [x1, y1, z1], [x1, y0, z1]],
      [[1, 0, 0], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]]
    ];
    for (var i = 0; i < faces.length; i++) triList.push(faces[i]);
  }

  function buildWatertightReliefStlBlob() {
    var mat = sampleStudioReliefMatrix();
    var cfg = mat.cfg;
    var W = cfg.widthMm;
    var H = cfg.heightMm;
    var baseZ = cfg.baseMm;
    var rim = 3.2;
    var frameTopZ = baseZ + cfg.frameMm;
    var tris = [];

    // 1. Solid continuous baseplate
    appendBoxTriangles(tris, 0, 0, 0, W, H, baseZ);

    // 2. Raised tactile perimeter border (4 frame walls seated slightly into baseZ - 0.05 for manifold overlap)
    var overlap = 0.05;
    appendBoxTriangles(tris, 0, 0, baseZ - overlap, W, rim, frameTopZ);             // Bottom wall
    appendBoxTriangles(tris, 0, H - rim, baseZ - overlap, W, H, frameTopZ);         // Top wall
    appendBoxTriangles(tris, 0, rim - overlap, baseZ - overlap, rim, H - rim + overlap, frameTopZ);         // Left wall
    appendBoxTriangles(tris, W - rim, rim - overlap, baseZ - overlap, W, H - rim + overlap, frameTopZ);     // Right wall

    // 3. Top-left tactile orientation corner bump (Y is flipped so top of image = +Y on 3D print bed)
    appendBoxTriangles(tris, 0, H - 6.0, frameTopZ - overlap, 6.0, H, frameTopZ + 1.8);

    // 4. Extruded pixel relief blocks inside the tactile frame
    var innerW = W - rim * 2;
    var innerH = H - rim * 2;
    var cellW = innerW / cfg.cols;
    var cellH = innerH / cfg.rows;
    var groove = Math.min(0.45, Math.min(cellW, cellH) * 0.08);

    mat.cells.forEach(function (cell) {
      if (cell.elevMm <= 0.15) return; // White / rest remains smoothly flat on the 2.0mm baseplate
      var x0 = rim + cell.col * cellW + groove * 0.5;
      var x1 = rim + (cell.col + 1) * cellW - groove * 0.5;
      // Flip Y so row 0 is at the TOP (+Y) of the physical tactile plate
      var y1 = H - rim - cell.row * cellH - groove * 0.5;
      var y0 = H - rim - (cell.row + 1) * cellH + groove * 0.5;
      appendBoxTriangles(tris, x0, y0, baseZ - overlap, x1, y1, baseZ + cell.elevMm);
    });

    // Encode binary STL (80-byte header + uint32 count + 50 bytes per triangle)
    var bufLen = 84 + tris.length * 50;
    var buffer = new ArrayBuffer(bufLen);
    var view = new DataView(buffer);
    var header = "DUYU SENSE 3D Tactile Pixel Relief Grid (" + cfg.cols + "x" + cfg.rows + ", " + W + "x" + H + "mm)";
    for (var hi = 0; hi < Math.min(80, header.length); hi++) {
      view.setUint8(hi, header.charCodeAt(hi));
    }
    view.setUint32(80, tris.length, true);

    var off = 84;
    for (var ti = 0; ti < tris.length; ti++) {
      var t = tris[ti];
      // Normal
      view.setFloat32(off, t[0][0], true); off += 4;
      view.setFloat32(off, t[0][1], true); off += 4;
      view.setFloat32(off, t[0][2], true); off += 4;
      // Vertex 1, 2, 3
      for (var vi = 1; vi <= 3; vi++) {
        view.setFloat32(off, t[vi][0], true); off += 4;
        view.setFloat32(off, t[vi][1], true); off += 4;
        view.setFloat32(off, t[vi][2], true); off += 4;
      }
      // Attribute byte count = 0
      view.setUint16(off, 0, true); off += 2;
    }

    return {
      blob: new Blob([buffer], { type: "model/stl" }),
      triangles: tris.length,
      cfg: cfg
    };
  }

  // =========================================================================
  // ACTIVE vs PASSIVE MODE MANAGEMENT & BINDINGS
  // =========================================================================
  function setGloveMode(mode) {
    state3d.mode = mode === "active" ? "active" : "passive";
    var banner = byId("gloveModeBanner");
    var modeText = byId("gloveModeText");
    var badge = byId("gloveConnBadge");
    var hint = byId("glove3dHint");

    var isHw = state3d.mode === "active";
    if (banner) banner.classList.toggle("is-active-hw", isHw);
    document.querySelectorAll("[data-glove-mode]").forEach(function (btn) {
      btn.classList.toggle("active", btn.getAttribute("data-glove-mode") === state3d.mode);
    });

    if (isHw) {
      if (modeText) modeText.textContent = "Aktif Mod: Canlı Deneyap Eldiveni Dinleniyor";
      if (badge) badge.textContent = "● Aktif · Firebase";
      if (hint) hint.textContent = "⚡ Canlı eldiven bekleniyor (dokunarak da test edebilirsiniz)";
      if (window.DuyuGlove && !window.DuyuGlove.getSnapshot().listening) {
        window.DuyuGlove.startLiveListener();
      }
    } else {
      if (modeText) modeText.textContent = "Pasif Mod: 3B Eldiven Simülasyonu Aktif";
      if (badge) badge.textContent = "Pasif · 3B";
      if (hint) hint.textContent = "👆 Eldiveni 3B nesneler üzerinde sürükleyin";
    }
  }

  function syncHardwareSnapshot(snap) {
    if (!snap) return;
    if (snap.connected && state3d.mode !== "active") {
      setGloveMode("active");
    } else if (!snap.connected && snap.manualMode && state3d.mode === "active") {
      setGloveMode("passive");
    }
    // If a live hardware color arrives, animate the 3D glove smoothly to matching zone
    if (snap.lastColor && snap.lastColor.source === "Deneyap Eldiven") {
      updateSensorAccent(snap.lastColor.hex);
      var match = SPHERE_OBJECTS.find(function (o) { return o.code === snap.lastColor.code; });
      if (match && state3d.scene === "spheres") {
        state3d.activeHighlight = { type: "obj", id: match.id };
        positionGloveVisual(match.cx, match.cy);
        renderScene();
      }
    }
  }

  function initGlove3D() {
    var vp = byId("glove3dViewport");
    var board = byId("glove3dBoard");
    if (!vp || !board) return;

    // Mode toggle buttons
    document.querySelectorAll("[data-glove-mode]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setGloveMode(btn.getAttribute("data-glove-mode"));
      });
    });

    // 3D Scene switcher
    document.querySelectorAll("[data-glove-scene]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state3d.scene = btn.getAttribute("data-glove-scene") || "studio";
        state3d.activeHighlight = null;
        state3d.lastHitKey = "";
        document.querySelectorAll("[data-glove-scene]").forEach(function (b) {
          b.classList.toggle("is-selected", b === btn);
        });
        renderScene();
      });
    });

    // 3D Perspective tilt toggle
    var tiltBtn = byId("glove3dTiltBtn");
    if (tiltBtn) {
      tiltBtn.addEventListener("click", function () {
        state3d.tilted3d = !state3d.tilted3d;
        board.classList.toggle("flat-view", !state3d.tilted3d);
        tiltBtn.setAttribute("aria-pressed", String(state3d.tilted3d));
        tiltBtn.textContent = state3d.tilted3d ? "🧊 3B Perspektif: Açık" : "⊞ 2B Üstten Görünüm";
        renderScene();
      });
    }

    // Pointer-drag interaction for Smart Glove over 3D objects & relief
    vp.addEventListener("pointerdown", function (ev) {
      state3d.isDragging = true;
      vp.classList.add("is-dragging");
      if (vp.setPointerCapture) {
        try { vp.setPointerCapture(ev.pointerId); } catch (e) {}
      }
      handlePointerOnStage(ev, true);
    });
    vp.addEventListener("pointermove", function (ev) {
      if (!state3d.isDragging) return;
      handlePointerOnStage(ev, false);
    });
    vp.addEventListener("pointerup", function () {
      state3d.isDragging = false;
      vp.classList.remove("is-dragging");
    });
    vp.addEventListener("pointercancel", function () {
      state3d.isDragging = false;
      vp.classList.remove("is-dragging");
    });

    // STL controls live preview sync
    ["stlGridSelect", "stlModeSelect", "stlHeightRange", "stlWidthRange"].forEach(function (id) {
      var el = byId(id);
      if (!el) return;
      el.addEventListener("input", function () {
        updateStlSummary();
        if (state3d.scene === "studio") renderScene();
      });
      el.addEventListener("change", function () {
        updateStlSummary();
        if (state3d.scene === "studio") renderScene();
      });
    });

    // Export watertight binary .STL file for 3D printer
    var exportStlBtn = byId("exportStlBtn");
    if (exportStlBtn) {
      exportStlBtn.addEventListener("click", async function () {
        var res = buildWatertightReliefStlBlob();
        var titleEl = byId("workTitle");
        var safeName = ((titleEl && titleEl.value.trim()) || "duyu-sense-kabartma")
          .toLocaleLowerCase("tr-TR")
          .replace(/ı/g, "i").replace(/ğ/g, "g").replace(/ü/g, "u")
          .replace(/ş/g, "s").replace(/ö/g, "o").replace(/ç/g, "c")
          .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 48) || "duyu-sense-kabartma";
        var filename = safeName + "-3b-kabartma.stl";
        if (window.DuyuBridge && window.DuyuBridge.saveOrDownloadBlob) {
          await window.DuyuBridge.saveOrDownloadBlob(res.blob, filename);
        } else {
          var a = document.createElement("a");
          a.href = URL.createObjectURL(res.blob);
          a.download = filename;
          a.click();
        }
        var sum = byId("stlSpecSummary");
        if (sum) {
          sum.textContent = "✓ İndirildi: " + filename + " (" + res.triangles + " üçgen · " + res.cfg.widthMm + "×" + res.cfg.heightMm + " mm · 3B yazıcıya hazır!)";
        }
      });
    }

    // Export 3D Relief visual PNG preview
    var exportPngBtn = byId("exportReliefPngBtn");
    if (exportPngBtn) {
      exportPngBtn.addEventListener("click", function () {
        var canvas = byId("glove3dCanvas");
        if (!canvas || !canvas.toBlob) return;
        canvas.toBlob(function (blob) {
          if (blob && window.DuyuBridge && window.DuyuBridge.saveOrDownloadBlob) {
            window.DuyuBridge.saveOrDownloadBlob(blob, "duyu-sense-3b-kabartma-onizleme.png");
          }
        }, "image/png", 0.95);
      });
    }

    if (window.DuyuGlove) {
      window.DuyuGlove.onChange(syncHardwareSnapshot);
    }

    setGloveMode("passive");
    updateStlSummary();
    positionGloveVisual(0.5, 0.5);
    window.setTimeout(renderScene, 180);
  }

  window.DuyuGlove3D = {
    refresh: function () {
      updateStlSummary();
      renderScene();
    },
    setMode: setGloveMode,
    buildStl: buildWatertightReliefStlBlob,
    getState: function () { return state3d; }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initGlove3D);
  } else {
    initGlove3D();
  }
})();
