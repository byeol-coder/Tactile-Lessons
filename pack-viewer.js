/* ============================================================
   pack-viewer.js — 촉각 팩 뷰어
   ------------------------------------------------------------
   구조: 데이터(pack-data.js) → 부품 4개 → 조립(mount)
     PinGrid   촉각 화면 렌더 + 탐색 커서
     PageRail  페이지 목록(ARIA tabs)
     Speech    음성 안내 (TW_TTS → speechSynthesis 순)
     Device    닷패드 연결·출력 (DotPadSDK-3.0.0.js 로드 시에만 실동작)
   외부 의존: 없음. 있으면 쓰고, 없으면 기능만 비활성화합니다.
   전역: window.__TW_PACK__.mount(el, pack)
   ============================================================ */
(function (w, d) {
  "use strict";
  if (w.__TW_PACK__) return;

  /* ── i18n : 앱 사전과 같은 "네임스페이스.키" 규칙 ───────── */
  var I18N = {
    ko: {
      "pack.pages": "단계", "pack.voice": "음성 안내",
      "pack.overview": "개요 듣기 (O)", "pack.detail": "상세 설명",
      "pack.wideOn": "넓게 보기 켜기. 시각 조력자용 넓은 미리보기",
      "pack.wideOff": "넓게 보기 끄기",
      "pack.spatialOn": "위치 소리 켜기. 이동 시 방향을 스테레오 소리로 안내",
      "pack.spatialOff": "위치 소리 끄기",
      "pack.unit": "수업",
      "pack.pageUnit": "단계", "pack.approx": "약", "pack.min": "분",
      "pack.braille": "점자 한 줄 (20칸)", "pack.device": "닷패드",
      "pack.speak": "설명 듣기", "pack.emboss": "이 단계 출력",
      "pack.connect": "닷패드 연결", "pack.disconnect": "연결 해제",
      "pack.notConnected": "닷패드 미연결", "pack.connecting": "연결 중…",
      "pack.connected": "DotPad-320 · BLE 연결됨",
      "pack.connectFail": "닷패드 연결에 실패했어요. 기기 전원·블루투스를 확인하고 다시 시도해 주세요",
      "pack.outOk": "닷패드로 출력했어요", "pack.outFail": "출력에 실패했어요. 연결을 확인해 주세요",
      "pack.outTextFail": "점자 줄 출력에 실패했어요",
      "pack.auto": "단계 넘길 때 자동 출력",
      "pack.prev": "이전 단계", "pack.next": "다음 단계",
      "pack.prevShort": "이전 단계", "pack.nextShort": "다음 단계",
      "pack.up": "볼록", "pack.flat": "평평",
      "pack.row": "행", "pack.col": "열",
      "pack.hint": "화면을 선택한 뒤 방향키로 한 칸씩 더듬어 볼 수 있어요.",
      "pack.brailleOff": "점자 변환기가 연결되면 화면 미리보기와 닷패드 점자 줄에 함께 표시됩니다.",
      "pack.brailleLoading": "점자로 바꾸는 중…",
      "pack.brailleLong": "라벨이 20칸을 넘어 한 줄에 들어가지 않아요."
    },
    en: {
      "pack.pages": "Steps", "pack.voice": "Voice Guidance",
      "pack.overview": "Hear overview (O)", "pack.detail": "Detailed Description",
      "pack.wideOn": "Turn on wide view. Larger preview for sighted assistants",
      "pack.wideOff": "Turn off wide view",
      "pack.spatialOn": "Turn on positional sound. Announces direction of movement with stereo sound",
      "pack.spatialOff": "Turn off positional sound",
      "pack.unit": "Lesson",
      "pack.pageUnit": "steps", "pack.approx": "about", "pack.min": "min",
      "pack.braille": "Braille line (20 cells)", "pack.device": "Dot Pad",
      "pack.speak": "Read aloud", "pack.emboss": "Emboss this step",
      "pack.connect": "Connect Dot Pad", "pack.disconnect": "Disconnect",
      "pack.notConnected": "Not connected", "pack.connecting": "Connecting…",
      "pack.connected": "DotPad-320 · BLE connected",
      "pack.connectFail": "Couldn't connect. Check the device power and Bluetooth, then try again",
      "pack.outOk": "Sent to Dot Pad", "pack.outFail": "Couldn't emboss. Check the connection",
      "pack.outTextFail": "Couldn't send the braille line",
      "pack.auto": "Auto-emboss on step turn",
      "pack.prev": "Previous step", "pack.next": "Next step",
      "pack.prevShort": "Previous Step", "pack.nextShort": "Next Step",
      "pack.up": "raised", "pack.flat": "flat",
      "pack.row": "row", "pack.col": "col",
      "pack.hint": "Focus the display, then use arrow keys to feel one dot at a time.",
      "pack.brailleOff": "Connect a braille translator to show it here and on the Dot Pad's braille line.",
      "pack.brailleLoading": "Translating to braille…",
      "pack.brailleLong": "This label is longer than 20 cells and won't fit on one line."
    }
  };
  function lang() { return (d.documentElement.lang || "ko").slice(0, 2) === "en" ? "en" : "ko"; }
  function t(k) { var L = I18N[lang()]; return (L && L[k]) || I18N.ko[k] || k; }

  /* ── DTMS 디코드 : hex → 2차원 배열 (dotBit = lx*4 + ly) ─── */
  function decode(hex, W, H) {
    var g = [], y, x;
    for (y = 0; y < H; y++) { g.push(new Array(W).fill(0)); }
    var cols = W / 2, i = 0;
    for (var by = 0; by < H / 4; by++) {
      for (var bx = 0; bx < cols; bx++) {
        var v = parseInt(hex.substr(i * 2, 2), 16) || 0; i++;
        for (var lx = 0; lx < 2; lx++) {
          for (var ly = 0; ly < 4; ly++) {
            if (v & (1 << (lx * 4 + ly))) g[by * 4 + ly][bx * 2 + lx] = 1;
          }
        }
      }
    }
    return g;
  }

  /* ── 부품 1 : PinGrid ───────────────────────────── */
  /* 축소판 렌더러 — 목록·상세 화면에서 "이 수업이 실제로 어떤 촉각 패턴인지"를
     아이콘이 아니라 진짜 축소 렌더링으로 보여줍니다(디자인의 시그니처 요소).
     주의: 실제 캔버스(PinGrid)와 같은 점 하나하나 크기로 그대로 축소하면 안 됩니다 —
     카드 폭 200px 기준 점 하나가 2px 미만이 되어(핀 반지름 0.95px vs 0.59px, 육안 구분
     불가) 무늬가 아니라 회색 얼룩으로 보입니다. 그래서 실제 점을 블록으로 묶어
     "채워진 비율"을 진하기로 표현하는 밀도 지도로 그립니다 — 형태는 그대로 보이면서
     블록 하나가 최소 4px는 되도록 보장합니다. */
  function renderThumb(canvas, hex, gw, gh, forceWidth) {
    gw = gw || 60; gh = gh || 40;
    var g = decode(hex, gw, gh);
    var dpr = w.devicePixelRatio || 1;
    var css = getComputedStyle(canvas);
    var UP = css.getPropertyValue("--pin-up").trim() || "#1F1D1A";
    /* getBoundingClientRect()는 캔버스가 hidden(예: 접힌 미리보기 안)이면 0을 돌려줍니다 —
       그럴 땐 호출부가 이미 알고 있는 실제 CSS 폭을 forceWidth로 넘겨받습니다. */
    var box = canvas.getBoundingClientRect();
    var cw = forceWidth || box.width || 90;
    var ch = cw * (gh / gw);
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    canvas.style.height = ch + "px";
    var c = canvas.getContext && canvas.getContext("2d");
    if (!c) return;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, cw, ch);
    var cellPx = 4;                                     /* 블록 하나의 최소 화면 크기 */
    var cols = Math.max(6, Math.min(gw, Math.round(cw / cellPx)));
    var rows = Math.max(4, Math.round(cols * gh / gw));
    var bw = cw / cols, bh = ch / rows;
    for (var by = 0; by < rows; by++) {
      var y0 = Math.floor(by * gh / rows), y1 = Math.max(y0 + 1, Math.floor((by + 1) * gh / rows));
      for (var bx = 0; bx < cols; bx++) {
        var x0 = Math.floor(bx * gw / cols), x1 = Math.max(x0 + 1, Math.floor((bx + 1) * gw / cols));
        var on = 0, total = 0;
        for (var y = y0; y < y1; y++) for (var x = x0; x < x1; x++) { total++; if (g[y][x]) on++; }
        var ratio = total ? on / total : 0;
        if (ratio <= 0) continue;
        c.globalAlpha = Math.min(1, 0.3 + ratio * 0.85);
        c.fillStyle = UP;
        c.fillRect(bx * bw, by * bh, Math.ceil(bw), Math.ceil(bh));
      }
    }
    c.globalAlpha = 1;
  }

  function PinGrid(canvas, onMove) {
    var grid = null, W = 60, H = 40, cur = { x: 0, y: 0 }, hasCur = false;
    var css = getComputedStyle(canvas);
    var UP = css.getPropertyValue("--pin-up").trim() || "#1F1D1A";
    var DN = css.getPropertyValue("--pin-dn").trim() || "#D9D1C0";
    var AC = css.getPropertyValue("--accent").trim() || "#FF4F00";

    function draw() {
      if (!grid) return;
      var dpr = w.devicePixelRatio || 1;
      var box = canvas.getBoundingClientRect();
      var cw = Math.max(240, box.width || 640);
      /* 실제 닷패드처럼 2x4 셀 사이에 홈(gutter)을 둡니다 — 손끝 간격을 눈으로도 같게. */
      var gut = 0.55;
      var unitsX = W + (W / 2 - 1) * gut, step = cw / unitsX;
      var unitsY = H + (H / 4 - 1) * gut, ch = step * unitsY;
      canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
      canvas.style.height = ch + "px";
      var c = canvas.getContext && canvas.getContext("2d");
      if (!c) return;              /* 캔버스를 못 쓰는 환경에서도 설명·점자·출력은 살아 있게 */
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, cw, ch);
      var r = step * 0.36;
      for (var y = 0; y < H; y++) {
        for (var x = 0; x < W; x++) {
          var px = (x + Math.floor(x / 2) * gut) * step + step / 2;
          var py = (y + Math.floor(y / 4) * gut) * step + step / 2;
          c.beginPath(); c.arc(px, py, grid[y][x] ? r : r * 0.62, 0, 6.2832);
          c.fillStyle = grid[y][x] ? UP : DN; c.fill();
          if (hasCur && cur.x === x && cur.y === y) {
            c.beginPath(); c.arc(px, py, r * 1.9, 0, 6.2832);
            c.lineWidth = 2; c.strokeStyle = AC; c.stroke();
          }
        }
      }
    }
    function move(dx, dy) {
      hasCur = true;
      cur.x = Math.min(W - 1, Math.max(0, cur.x + dx));
      cur.y = Math.min(H - 1, Math.max(0, cur.y + dy));
      draw();
      if (onMove) onMove(cur.x, cur.y, grid[cur.y][cur.x] === 1);
    }
    canvas.addEventListener("keydown", function (e) {
      var m = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
      if (!m) return;
      e.preventDefault(); move(m[0], m[1]);
    });
    w.addEventListener("resize", draw);
    return {
      set: function (hex, gw, gh) { W = gw; H = gh; grid = decode(hex, gw, gh); hasCur = false; draw(); },
      redraw: draw,
      grid: function () { return grid; }
    };
  }

  /* ── 부품 2 : Speech ────────────────────────────── */
  var Speech = {
    say: function (text) {
      if (!text) return;
      try {
        if (w.TW_TTS && w.TW_TTS.speak) { w.TW_TTS.speak(text); return; }
        if (w.speechSynthesis) {
          w.speechSynthesis.cancel();
          var u = new SpeechSynthesisUtterance(text);
          u.lang = lang() === "en" ? "en-US" : "ko-KR";
          w.speechSynthesis.speak(u);
        }
      } catch (e) { /* 음성이 없어도 화면·점자·출력은 그대로 동작 */ }
    }
  };

  /* ── 부품 3 : Device (닷패드) ───────────────────
     실제 SDK 표면에 맞춘 어댑터입니다 (DotPadSDK-3.0.0):
       scanner.startBleScan()        → BluetoothDevice | undefined(사용자 취소)
       sdk.connectBleDevice(bt)      → DotDevice | null
       sdk.displayLineData(row, offset, hex, mode, dot)  ← 행 단위 전송(아래 이유 참조)
       sdk.disconnect(dot)
       sdk.setCallBack(message, key) → key 는 KeyCodes (PanningLeft/Right, KeyFunction1 …)

     전역은 DotPadSDK-3.0.0.js 표준 노출명(window.DotPadSDK 등)을 읽습니다 —
     Dot Games 전 저장소가 이 파일 하나로 통일돼 있어(dot-minesweeper, mole-whack,
     dot_lens, tactile-bowling …), 이 이름을 기준으로 해야 tib-preview 밖에서도
     그대로 동작합니다. tib-preview의 React 번들은 내부적으로 __DPSDK__ 라는
     이름으로 한 번 더 감싸 쓰지만, 같은 스크립트가 끝에서 window.DotPadSDK 로도
     동일하게 재노출하므로 아래 코드는 __DPSDK__ 를 몰라도 됩니다.

     그래픽은 sdk.displayGraphicData()로 한 번에 통째로 보내지 않고 행(줄) 단위로
     나눠 sdk.displayLineData()로 보냅니다 — baekjunjoo/superdot(같은 조직, DotPad
     실기기로 검증)의 HANDOFF 문서가 "displayGraphicData 전체 전송으로 되돌리지
     말 것(윗줄 무한 리프레시 재발)"이라고 명시한 실기기 회귀 버그입니다. 연결이
     끊기지 않아도 첫 줄이 계속 리프레시되는 증상으로 나타나, 시뮬레이터로는
     재현되지 않습니다. 1행을 1초마다 다시 보내는 keep-alive도 같은 이유로 있습니다.
     10행×30바이트 구조(60×40=2×4 셀)를 지원하지 않는 기기는 displayGraphicData로
     그대로 폴백합니다. */
  function Device(onState, onKey) {
    var sdk = null, scanner = null, dot = null, state = "off";
    var DataCodes = w.DotPadDataCodes, DisplayMode = w.DotPadDisplayMode;
    var lastHex = null, kaTimer = null;
    var ROWS = 10, ROW_HEX = 60;                              /* 60×40 → 10행 × 30바이트(60 hex) */
    var listeners = onState ? [onState] : [];                 /* 런처 팝업도 같은 연결 상태를 구독 */
    function set(s) { state = s; listeners.forEach(function (fn) { fn(s); }); }
    try {
      if (w.DotPadSDK && w.DotPadScanner) {
        sdk = new w.DotPadSDK();
        scanner = new w.DotPadScanner();
        sdk.setCallBack(function (device, code) {
          if (DataCodes && code === DataCodes.Disconnected) { dot = null; lastHex = null; stopKeepalive(); set("off"); }
        }, function (device, key) { if (onKey) onKey(key); });
      }
    } catch (e) { sdk = null; scanner = null; }

    function stopKeepalive() { if (kaTimer) { clearInterval(kaTimer); kaTimer = null; } }
    function startKeepalive() {
      stopKeepalive();
      kaTimer = setInterval(function () {
        if (!sdk || !dot || !lastHex || !DisplayMode) return;
        try { sdk.displayLineData(1, 0, lastHex.slice(0, ROW_HEX), DisplayMode.GraphicMode, dot); } catch (e) {}
      }, 1000);
    }

    return {
      available: function () { return !!sdk && !!(navigator.bluetooth); },
      state: function () { return state; },
      subscribe: function (fn) { listeners.push(fn); fn(state); },
      connect: function () {
        if (!sdk) return Promise.reject(new Error("no-sdk"));
        set("connecting");
        return Promise.resolve(scanner.startBleScan()).then(function (bt) {
          if (!bt) { set("off"); return null; }          /* 기기 선택창을 닫음 — 오류 아님 */
          return Promise.resolve(sdk.connectBleDevice(bt)).then(function (x) {
            if (!x) { set("off"); throw new Error("connect-failed"); }
            dot = x; set("on"); startKeepalive(); return x;
          });
        }).catch(function (e) { set("off"); throw e; });
      },
      disconnect: function () {
        stopKeepalive(); lastHex = null;
        try { if (sdk) sdk.disconnect(dot || null); } catch (e) {}
        dot = null; set("off");
      },
      emboss: function (hex) {
        if (!sdk || !dot) return Promise.reject(new Error("not-connected"));
        var rowsOk = DisplayMode && dot.numberCellRows === ROWS && dot.numberCellColumns === ROW_HEX / 2;
        if (!rowsOk) { lastHex = hex; return Promise.resolve(sdk.displayGraphicData(hex, dot)); }
        for (var r = 0; r < ROWS; r++) {
          sdk.displayLineData(r + 1, 0, hex.substr(r * ROW_HEX, ROW_HEX), DisplayMode.GraphicMode, dot);
        }
        lastHex = hex;
        return Promise.resolve(true);
      },
      /* 20칸 점자 물리 라인 출력. 텍스트 줄은 원래부터 단일 라인(0번)이라 이 문제와 무관합니다. */
      embossText: function (hex) {
        if (!sdk || !dot) return Promise.reject(new Error("not-connected"));
        return Promise.resolve(sdk.displayTextData(hex, dot));
      }
    };
  }

  /* ── 부품 4 : Braille (있으면 쓰고 없으면 안내) ────
     __TW_BRAILLE__.translate 은 Worker를 태울 수 있어 비동기입니다.
     동기 어댑터가 배열을 바로 반환해도 Promise.resolve로 그대로 받습니다. */
  function brailleAsync(text) {
    try {
      if (w.__TW_BRAILLE__ && w.__TW_BRAILLE__.translate) {
        return Promise.resolve(w.__TW_BRAILLE__.translate(text)).catch(function () { return null; });
      }
    } catch (e) {}
    return Promise.resolve(null);   /* 가짜 점형을 그리지 않습니다 */
  }

  /* 점자 셀 배열([[1,2],[1,3,4],…])을 20바이트 hex로 인코딩합니다.
     한 칸 = 1바이트, dot n → bit(n-1) (Unicode Braille Pattern과 같은 규칙).
     20칸을 넘는 라벨은 자르지 않고 그대로 실패시켜 눈에 보이는 점자와
     기기 출력이 어긋나지 않게 합니다. */
  function toBrailleLineHex(cells) {
    if (!cells || cells.length > 20) return null;
    var bytes = [];
    for (var i = 0; i < 20; i++) {
      var v = 0, cell = cells[i];
      if (cell) cell.forEach(function (n) { if (n >= 1 && n <= 8) v |= 1 << (n - 1); });
      bytes.push((v < 16 ? "0" : "") + v.toString(16).toUpperCase());
    }
    return bytes.join("");
  }

  /* ── 조립 ───────────────────────────────────────
     mount(root, pack) : 한 번만 부착. 반환된 api.load(pack) 으로 꾸러미를 갈아끼웁니다.
     (꾸러미 목록·선택은 호스트 화면의 몫이고, 뷰어는 한 번에 하나만 보여줍니다)
     ───────────────────────────────────────────── */
  function mount(root, pack) {
    if (!root) return null;
    var $ = function (id) { return root.querySelector("#" + id); };
    var cur = null, idx = 0, curCells = null, autoOn = true, brailleSeq = 0, spatialOn = false;

    root.querySelectorAll("[data-i18n]").forEach(function (el) { el.textContent = t(el.dataset.i18n); });
    root.querySelectorAll("[data-i18n-aria]").forEach(function (el) { el.setAttribute("aria-label", t(el.dataset.i18nAria)); });

    /* 위치 소리 — 켜져 있을 때만, 커서가 움직일 때마다 아주 짧은 톤을 스테레오로 냅니다.
       왼쪽일수록 왼쪽 채널, 위쪽일수록 높은 음. 오디오는 브라우저가 사용자 제스처 없이
       재생을 막으므로, 켜는 버튼 클릭 자체가 그 제스처 역할을 합니다. */
    var audioCtx = null;
    function playSpatialTone(x, gw, y, gh) {
      try {
        if (!audioCtx) audioCtx = new (w.AudioContext || w.webkitAudioContext)();
        var pan = (x / Math.max(1, gw - 1)) * 2 - 1;
        var freq = 220 + (1 - y / Math.max(1, gh - 1)) * 440;
        var osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
        var panner = audioCtx.createStereoPanner ? audioCtx.createStereoPanner() : null;
        osc.frequency.value = freq; osc.type = "sine";
        gain.gain.setValueAtTime(0.001, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.12, audioCtx.currentTime + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.09);
        if (panner) { panner.pan.value = pan; osc.connect(gain).connect(panner).connect(audioCtx.destination); }
        else { osc.connect(gain).connect(audioCtx.destination); }
        osc.start(); osc.stop(audioCtx.currentTime + 0.1);
      } catch (e) { /* 오디오가 없어도 촉각·시각 정보는 그대로 동작 */ }
    }

    var canvas = $("twp-canvas"), readout = $("twp-readout"), live = $("twp-live"), rail = $("twp-rail");
    var pg = PinGrid(canvas, function (x, y, up) {
      readout.innerHTML = "<b>" + (y + 1) + "</b>" + t("pack.row") + " <b>" + (x + 1) + "</b>" + t("pack.col") +
        " · " + (up ? t("pack.up") : t("pack.flat"));
      if (spatialOn && cur) playSpatialTone(x, cur.grid.w, y, cur.grid.h);
    });
    var dev = Device(function (s) { renderDevice(s); }, function (key) { onHardwareKey(key); });

    function announce(msg) { live.textContent = ""; setTimeout(function () { live.textContent = msg; }, 30); }

    /* 기기 패널 ─ 꾸러미와 무관하므로 한 번만 만듭니다 */
    function renderDevice(s) {
      var st = $("twp-state"), cb = $("twp-connect"), eb = $("twp-emboss");
      st.className = "twp-state" + (s === "on" ? " is-on" : s === "connecting" ? " is-busy" : "");
      st.textContent = s === "on" ? t("pack.connected") : s === "connecting" ? t("pack.connecting") : t("pack.notConnected");
      cb.textContent = s === "on" ? t("pack.disconnect") : t("pack.connect");
      cb.disabled = !dev.available() || s === "connecting";
      eb.disabled = s !== "on";
    }
    $("twp-connect").addEventListener("click", function () {
      if (dev.state() === "on") { dev.disconnect(); return; }
      dev.connect()
        .then(function (x) { if (x) { announce(t("pack.connected")); if (autoOn) embossCurrent(false); } })
        .catch(function () { announce(t("pack.connectFail")); });
    });
    $("twp-emboss").addEventListener("click", function () { embossCurrent(true); });
    $("twp-auto").addEventListener("change", function (e) { autoOn = e.target.checked; });
    renderDevice("off");

    /* 그래픽(60x40)과 점자 물리 라인(20칸)을 함께 내보냅니다.
       점자 변환기가 없거나 아직 번역 중이면 물리 라인은 보내지 않습니다
       — 가짜 점형을 만들지 않기 위해서입니다. 번역이 늦게 도착하면
       embossBrailleLine()만 따로 다시 불러 그래픽을 중복 전송하지 않습니다. */
    function embossBrailleLine() {
      if (dev.state() !== "on") return;
      var bhex = curCells && toBrailleLineHex(curCells);
      if (bhex) dev.embossText(bhex).catch(function () { announce(t("pack.outTextFail")); });
    }
    function embossCurrent(announceSuccess) {
      if (dev.state() !== "on" || !cur) return;
      dev.emboss(cur.pages[idx].hex)
        .then(function () { if (announceSuccess) announce(t("pack.outOk")); })
        .catch(function () { announce(t("pack.outFail")); });
      embossBrailleLine();
    }

    $("twp-speak").addEventListener("click", function () { Speech.say(cur.pages[idx].audio); });
    $("twp-overview").addEventListener("click", function () { Speech.say(cur.legend || cur.title); });
    $("twp-prev").addEventListener("click", function () { go(Math.max(0, idx - 1)); });
    $("twp-next").addEventListener("click", function () { go(Math.min(cur.pages.length - 1, idx + 1)); });

    /* 넓게 보기 — 시각 조력자용. 캔버스가 옆 패널 자리까지 차지합니다. */
    $("twp-wide").addEventListener("click", function () {
      var on = root.classList.toggle("is-wide");
      $("twp-wide").setAttribute("aria-pressed", on ? "true" : "false");
      $("twp-wide").setAttribute("aria-label", t(on ? "pack.wideOff" : "pack.wideOn"));
      pg.redraw();                                 /* 캔버스 폭이 바뀌었으니 다시 그림 */
    });
    /* 위치 소리 — 커서 이동 시 방향을 스테레오 톤으로. 켜기 전엔 소리를 전혀 안 냅니다. */
    $("twp-spatial").addEventListener("click", function () {
      spatialOn = !spatialOn;
      $("twp-spatial").setAttribute("aria-pressed", spatialOn ? "true" : "false");
      $("twp-spatial").setAttribute("aria-label", t(spatialOn ? "pack.spatialOff" : "pack.spatialOn"));
    });

    /* 닷패드 물리키 (KeyCodes) — 화면 조작과 같은 동작으로 묶습니다 */
    function onHardwareKey(key) {
      if (!cur) return;
      if (key === "PanningLeft") go(Math.max(0, idx - 1));
      else if (key === "PanningRight") go(Math.min(cur.pages.length - 1, idx + 1));
      else if (key === "KeyFunction1") Speech.say(cur.pages[idx].audio);
    }
    root.addEventListener("keydown", function (e) {
      if (!cur) return;
      if (e.key === "F1") { e.preventDefault(); Speech.say(cur.pages[idx].audio); return; }
      if (e.target === canvas) return;                     /* 캔버스 안에서는 방향키가 커서용 */
      if (e.key === "o" || e.key === "O") { e.preventDefault(); Speech.say(cur.legend || cur.title); return; }
      if (e.key === "PageUp") { e.preventDefault(); go(Math.max(0, idx - 1)); }
      if (e.key === "PageDown") { e.preventDefault(); go(Math.min(cur.pages.length - 1, idx + 1)); }
    });
    w.addEventListener("message", function (ev) {
      var m = ev && ev.data;
      if (!m || m.source !== "dotarcade" || !cur) return;
      if (m.type === "panLeft") go(Math.max(0, idx - 1));
      if (m.type === "panRight") go(Math.min(cur.pages.length - 1, idx + 1));
      if (m.type === "f1") Speech.say(cur.pages[idx].audio);
    });

    /* 점자 한 줄 — 번역이 Worker를 거칠 수 있어 비동기입니다.
       mySeq로 "그 사이 다른 페이지로 넘어갔다"를 감지해 낡은 결과를 버립니다. */
    function renderBraille(label) {
      var box = $("twp-braille"), hint = $("twp-bhint");
      var mySeq = ++brailleSeq;
      box.innerHTML = ""; box.setAttribute("aria-label", label);
      curCells = null;
      hint.textContent = label + " — " + t("pack.brailleLoading");
      brailleAsync(label).then(function (cells) {
        if (mySeq !== brailleSeq) return;      /* 이미 다른 페이지로 넘어감 — 낡은 결과 무시 */
        curCells = cells;
        if (!cells) { hint.textContent = label + " — " + t("pack.brailleOff"); return; }
        box.innerHTML = "";
        cells.slice(0, 20).forEach(function (cell) {
          var el = d.createElement("span"); el.className = "twp-cell";
          [1, 4, 2, 5, 3, 6].forEach(function (n) {
            var i2 = d.createElement("i");
            if (cell.indexOf(n) >= 0) i2.className = "on";
            el.appendChild(i2);
          });
          box.appendChild(el);
        });
        hint.textContent = cells.length > 20 ? t("pack.brailleLong") : label + " · " + cells.length + "/20";
        if (autoOn) embossBrailleLine();       /* 늦게 도착한 번역을 점자 줄에 마저 보냄 */
      });
    }

    function go(i, focus) {
      idx = i;
      var p = cur.pages[i];
      pg.set(p.hex, cur.grid.w, cur.grid.h);
      canvas.setAttribute("aria-label", p.title + ". " + p.alt);
      $("twp-pageno").textContent = (i + 1) + " / " + cur.pages.length;
      $("twp-say").textContent = p.audio;
      $("twp-detail").textContent = p.alt;
      readout.textContent = p.alt;
      renderBraille(p.braille);
      rail.querySelectorAll(".twp-page").forEach(function (b, n) {
        b.setAttribute("aria-selected", n === i ? "true" : "false");
        b.tabIndex = n === i ? 0 : -1;
      });
      $("twp-prev").disabled = i === 0;
      $("twp-next").disabled = i === cur.pages.length - 1;
      if (focus) rail.querySelectorAll(".twp-page")[i].focus();
      announce(p.title + " · " + (i + 1) + "/" + cur.pages.length);
      if (autoOn) embossCurrent(false);           /* 성공은 조용히(핀이 실제로 바뀌는 게 피드백), 실패만 안내 */
    }

    function load(next) {
      if (!next) return;
      cur = next;
      $("twp-eyebrow").textContent = next.subject || "";
      $("twp-title").textContent = lang() === "en" ? (next.titleEn || next.title) : next.title;
      $("twp-meta").innerHTML = t("pack.unit") + " · <b>" + next.pages.length + "</b>" + t("pack.pageUnit") +
        " · " + next.grid.w + "×" + next.grid.h + " · " + t("pack.approx") +
        " <b>" + next.minutes + "</b>" + t("pack.min");
      $("twp-note").textContent = (next.legend ? next.legend + " " : "") + next.source + " — " + t("pack.hint");

      rail.innerHTML = "";
      next.pages.forEach(function (p, i) {
        var b = d.createElement("button");
        b.type = "button"; b.className = "twp-page"; b.setAttribute("role", "tab");
        b.id = "twp-tab-" + i; b.setAttribute("aria-controls", "twp-canvas");
        b.innerHTML = '<span class="twp-num" aria-hidden="true">' + (i + 1) + '</span>' +
                      '<span class="twp-plabel"></span>';
        b.querySelector(".twp-plabel").textContent = p.title;
        b.addEventListener("click", function () { go(i); });
        b.addEventListener("keydown", function (e) {
          var n = e.key === "ArrowDown" ? 1 : e.key === "ArrowUp" ? -1 : 0;
          if (!n) return;
          e.preventDefault(); go((idx + n + next.pages.length) % next.pages.length, true);
        });
        rail.appendChild(b);
      });

      var keys = $("twp-keys");
      keys.innerHTML = "";
      (next.keys || []).forEach(function (k) {
        var li = d.createElement("li");
        li.innerHTML = "<kbd></kbd><span></span>";
        li.querySelector("kbd").textContent = k.k;
        li.querySelector("span").textContent = k.d;
        keys.appendChild(li);
      });

      root.hidden = false;
      go(0);
    }

    load(pack);
    return { load: load, go: go, current: function () { return cur; }, device: dev };
  }

  w.__TW_PACK__ = { mount: mount, decode: decode, i18n: I18N, toBrailleLineHex: toBrailleLineHex, renderThumb: renderThumb };
})(window, document);
