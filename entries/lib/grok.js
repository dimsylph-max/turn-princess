// Grok案のめくり演出（entries/grok.html から CardFlip 本体だけを取り出したもの）
// ゲーム本体の ?flip=grok で読み込む。見た目の確認用ページは entries/grok.html
(function () {
  var st = document.createElement('style');
  st.textContent = "  .bm-root {\n    --card-w: 220px;\n    --spot: 60%;\n    container-type: size;\n    position: absolute;\n    inset: 0;\n    overflow: hidden;\n    z-index: 1;\n  }\n  @supports (width: 1cqw) {\n    .bm-root { --card-w: clamp(150px, min(62cqw, 44cqh), 300px); }\n  }\n  .bm-pool, .bm-cloth, .bm-mote { pointer-events: none; }\n  .bm-pool {\n    position: absolute;\n    left: 50%;\n    top: 46%;\n    width: 140%;\n    height: 70%;\n    transform: translate(-50%, -50%);\n    background: radial-gradient(ellipse, rgba(255, 214, 160, 0.22), transparent 62%);\n  }\n  .bm-cloth {\n    position: absolute;\n    left: 50%;\n    top: 84%;\n    width: calc(var(--card-w) * 1.9);\n    height: calc(var(--card-w) * 0.58);\n    transform: translate(-50%, -50%);\n    background: radial-gradient(ellipse, rgba(150, 58, 52, 0.42), rgba(80, 28, 24, 0.08) 60%, transparent 74%);\n  }\n  .bm-mote {\n    position: absolute;\n    width: 5px;\n    height: 5px;\n    border-radius: 50%;\n    background: #ffe9b8;\n    opacity: 0.35;\n    animation: bm-mote 7.5s ease-in-out infinite;\n  }\n  @keyframes bm-mote {\n    0%, 100% { transform: translate3d(0, 0, 0); }\n    50% { transform: translate3d(6px, -16px, 0); }\n  }\n  .bm-under {\n    position: absolute;\n    left: 50%;\n    top: 63%;\n    width: var(--card-w);\n    aspect-ratio: 200 / 286;\n    border-radius: 7.5% / 5.2%;\n    background:\n      radial-gradient(circle at 50% 42%, #fffdf8, #f3e4c4 72%);\n    box-shadow: inset 0 0 0 7px #e6b34d, 0 12px 16px rgba(40, 16, 10, 0.16);\n  }\n  .bm-under::after {\n    content: \"\";\n    position: absolute;\n    left: 50%;\n    top: 28%;\n    width: 18%;\n    height: 12%;\n    transform: translate(-50%, -50%);\n    border-radius: 50%;\n    border: 2px solid rgba(200, 150, 60, 0.7);\n  }\n  .bm-under.a { transform: translate(-56%, -48%) rotate(-7deg); z-index: 1; }\n  .bm-under.b { transform: translate(-44%, -47%) rotate(6.5deg); z-index: 2; }\n  .bm-under.c { transform: translate(-50%, -44%) rotate(-1deg); z-index: 3; }\n  .bm-shadow {\n    position: absolute;\n    left: 50%;\n    top: 78%;\n    width: calc(var(--card-w) * 0.82);\n    height: calc(var(--card-w) * 0.2);\n    transform: translateX(-50%);\n    background: radial-gradient(ellipse, rgba(28, 10, 8, 0.45), rgba(28, 10, 8, 0) 70%);\n    pointer-events: none;\n    z-index: 4;\n  }\n  .bm-anchor {\n    position: absolute;\n    left: 50%;\n    top: var(--spot);\n    transform: translate(-50%, -50%);\n    z-index: 5;\n    perspective: 1200px;\n  }\n  .bm-card {\n    width: var(--card-w);\n    aspect-ratio: 200 / 286;\n    position: relative;\n    transform-style: preserve-3d;\n    -webkit-transform-style: preserve-3d;\n  }\n  .bm-card.bm-idle { animation: bm-idle 3.4s ease-in-out infinite; }\n  @keyframes bm-idle {\n    0%, 100% { transform: translate3d(0, 6px, 0) rotateX(8deg) rotateY(0deg) rotateZ(-3deg) scale(1, 1); }\n    50% { transform: translate3d(0, 1px, 0) rotateX(5deg) rotateY(0deg) rotateZ(-1.4deg) scale(1.012, 1.012); }\n  }\n  .bm-face {\n    position: absolute;\n    inset: 0;\n    border-radius: 7.5% / 5.2%;\n    overflow: hidden;\n    -webkit-backface-visibility: hidden;\n    backface-visibility: hidden;\n  }\n  .bm-back {\n    background: radial-gradient(circle at 50% 42%, #fffdf8, #f4e6c8 70%, #e7d3a4);\n    transform: translateZ(0.4px);\n  }\n  .bm-front {\n    background: #fffaf0;\n    transform: rotateY(180deg) translateZ(0.4px);\n    visibility: hidden;\n  }\n  .bm-rim {\n    position: absolute;\n    top: 2%;\n    height: 96%;\n    left: 50%;\n    width: 11px;\n    margin-left: -5.5px;\n    border-radius: 5px;\n    background: linear-gradient(#fff6d4, #e6b34d 28%, #a87422 62%, #f3d48a);\n    transform: rotateY(90deg);\n  }\n  .bm-gold {\n    position: absolute;\n    inset: 0;\n    border-radius: inherit;\n    pointer-events: none;\n    z-index: 5;\n    box-shadow:\n      inset 0 0 0 2px #fff6d8,\n      inset 0 0 0 8px #e6b34d,\n      inset 0 0 0 10px #8d5e16;\n  }\n  .bm-gloss {\n    position: absolute;\n    left: 12%;\n    top: 5%;\n    width: 46%;\n    height: 18%;\n    border-radius: 50%;\n    background: linear-gradient(180deg, rgba(255, 255, 255, 0.55), rgba(255, 255, 255, 0));\n    transform: rotate(-14deg);\n    pointer-events: none;\n    z-index: 4;\n  }\n  .bm-sheen {\n    position: absolute;\n    top: -20%;\n    left: 0;\n    width: 34%;\n    height: 140%;\n    background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.5), transparent);\n    transform: translateX(-140%) rotate(18deg);\n    opacity: 0;\n    pointer-events: none;\n    z-index: 4;\n  }\n  .bm-aura {\n    position: absolute;\n    left: 50%;\n    top: 48%;\n    width: 78%;\n    height: 50%;\n    transform: translate(-50%, -50%);\n    border-radius: 50%;\n    background: radial-gradient(circle, rgba(255, 236, 170, 0.95), rgba(255, 186, 80, 0) 68%);\n    opacity: 0;\n    pointer-events: none;\n    z-index: 1;\n  }\n  .bm-frame {\n    position: absolute;\n    inset: 0;\n    width: 100%;\n    height: 100%;\n    z-index: 1;\n    pointer-events: none;\n  }\n  .bm-servant {\n    position: absolute;\n    left: 50%;\n    top: 49%;\n    width: 64%;\n    z-index: 2;\n    opacity: 0;\n    transform: translate(-50%, -50%) scale(0.35);\n    transition: opacity 0.28s ease, transform 0.46s cubic-bezier(0.18, 1.45, 0.36, 1);\n    pointer-events: none;\n  }\n  .bm-servant.on { opacity: 1; transform: translate(-50%, -50%) scale(1); }\n  .bm-servant.bm-snap { transition: none; }\n  .bm-servant svg { width: 100%; height: auto; display: block; overflow: visible; }\n  .bm-servant .eye, .bm-servant .brow, .bm-servant .pupil, .bm-servant .ahoge, .bm-servant .wink-star {\n    transform-box: fill-box;\n    transform-origin: center;\n    transition: transform 90ms linear;\n  }\n  .bm-servant[data-mood=\"shut\"] .eye,\n  .bm-servant[data-mood=\"blink\"] .eye,\n  .bm-servant[data-mood=\"bow\"] .eye,\n  .bm-servant[data-mood=\"wink\"] .eye.l { transform: scaleY(0.14); }\n  .bm-servant[data-mood=\"panic\"] .brow.l { transform: rotate(-16deg) translateY(-1px); }\n  .bm-servant[data-mood=\"panic\"] .brow.r { transform: rotate(16deg) translateY(-1px); }\n  .bm-servant[data-mood=\"wow\"] .brow.l,\n  .bm-servant[data-mood=\"wow\"] .brow.r { transform: translateY(-3px); }\n  .bm-servant[data-mood=\"dizzy\"] .brow.l { transform: rotate(14deg); }\n  .bm-servant[data-mood=\"dizzy\"] .brow.r { transform: rotate(-14deg); }\n  .bm-servant[data-mood=\"panic\"] .pupil { transform: translateY(-2.5px); }\n  .bm-servant[data-mood=\"dizzy\"] .pupil { opacity: 0; }\n  .bm-servant .mouth { display: none; }\n  .bm-servant[data-mood=\"off\"] .m-smile,\n  .bm-servant[data-mood=\"shut\"] .m-smile,\n  .bm-servant[data-mood=\"blink\"] .m-smile,\n  .bm-servant[data-mood=\"polite\"] .m-smile,\n  .bm-servant[data-mood=\"bow\"] .m-smile,\n  .bm-servant[data-mood=\"happy\"] .m-smile { display: inline; }\n  .bm-servant[data-mood=\"wow\"] .m-o,\n  .bm-servant[data-mood=\"dizzy\"] .m-o { display: inline; }\n  .bm-servant[data-mood=\"panic\"] .m-wavy { display: inline; }\n  .bm-servant[data-mood=\"wink\"] .m-wink { display: inline; }\n  .bm-servant .sweat, .bm-servant .wink-star, .bm-servant .dizzy-stars { opacity: 0; }\n  .bm-servant[data-mood=\"panic\"] .sweat { opacity: 1; }\n  .bm-servant[data-mood=\"wink\"] .wink-star { opacity: 1; }\n  .bm-servant[data-mood=\"wink\"] .blush,\n  .bm-servant[data-mood=\"happy\"] .blush { opacity: 1; }\n  .bm-servant .blush { opacity: 0.72; }\n  .bm-servant[data-mood=\"dizzy\"] .dizzy-stars { opacity: 1; }\n  .bm-servant[data-mood=\"panic\"] .ahoge,\n  .bm-servant[data-mood=\"wow\"] .ahoge { animation: bm-ahoge 0.22s ease-in-out infinite; }\n  @keyframes bm-ahoge {\n    0%, 100% { transform: rotate(-8deg); }\n    50% { transform: rotate(12deg); }\n  }\n  .bm-art { position: absolute; inset: 0; }\n  .bm-art svg { width: 100%; height: 100%; display: block; }\n  .bm-art .eye-wow { visibility: hidden; }\n  .bm-art.react .eye-calm { visibility: hidden; }\n  .bm-art.react .eye-wow { visibility: visible; }\n  .bm-art .glint { opacity: 0; }\n  .bm-art.react .glint { animation: bm-glint 0.34s ease-in-out 4; }\n  @keyframes bm-glint {\n    0%, 100% { opacity: 0; }\n    50% { opacity: 1; }\n  }\n  .bm-fx {\n    position: absolute;\n    left: 50%;\n    top: var(--spot);\n    width: 0;\n    height: 0;\n    z-index: 8;\n    pointer-events: none;\n  }\n  .bm-sp {\n    position: absolute;\n    left: 0;\n    top: 0;\n    width: 8px;\n    height: 8px;\n    margin: -4px 0 0 -4px;\n    border-radius: 50%;\n    background: #ffe08a;\n    opacity: 0;\n  }\n  .bm-orb {\n    position: absolute;\n    left: 0;\n    top: 0;\n    width: 54px;\n    height: 54px;\n    margin: -27px 0 0 -27px;\n    border-radius: 50%;\n    background: radial-gradient(circle, #fff 0%, #ffe08a 36%, rgba(255, 170, 70, 0) 72%);\n    opacity: 0;\n  }\n  .bm-ring {\n    position: absolute;\n    left: 0;\n    top: 0;\n    width: 36px;\n    height: 36px;\n    margin: -18px 0 0 -18px;\n    border-radius: 50%;\n    border: 3px solid rgba(255, 220, 140, 0.95);\n    opacity: 0;\n  }\n  .bm-ring.go { animation: bm-ring 0.8s ease-out forwards; }\n  @keyframes bm-ring {\n    0% { opacity: 0.95; transform: scale(0.2); }\n    100% { opacity: 0; transform: scale(7); }\n  }\n  .bm-burst {\n    position: absolute;\n    left: 0;\n    top: 0;\n    width: 200px;\n    height: 200px;\n    margin: -100px 0 0 -100px;\n    border-radius: 50%;\n    background: repeating-conic-gradient(from 0deg, rgba(255, 228, 150, 0.7) 0 7deg, transparent 7deg 26deg);\n    -webkit-mask-image: radial-gradient(circle, transparent 18%, #000 42%, transparent 72%);\n    mask-image: radial-gradient(circle, transparent 18%, #000 42%, transparent 72%);\n    opacity: 0;\n  }\n  .bm-ono {\n    position: absolute;\n    left: 0;\n    top: 0;\n    display: flex;\n    align-items: center;\n    gap: 2px;\n    font-size: 40px;\n    font-weight: 900;\n    color: #ffe7a8;\n    text-shadow: 0 3px 0 #a85a22, 0 10px 16px rgba(60, 20, 10, 0.35);\n    opacity: 0;\n    white-space: nowrap;\n  }\n  .bm-ono.show { animation: bm-ono 1.25s cubic-bezier(0.18, 1.25, 0.4, 1) forwards; }\n  .bm-ono.show .bm-bell { transform-origin: 50% 0; animation: bm-swing 0.28s ease-in-out 4; }\n  @keyframes bm-ono {\n    0% { opacity: 0; transform: translate(-40%, -8px) scale(0.4) rotate(-8deg); }\n    16% { opacity: 1; transform: translate(-82%, -92px) scale(1.08) rotate(4deg); }\n    68% { opacity: 1; transform: translate(-78%, -104px) scale(1) rotate(-2deg); }\n    100% { opacity: 0; transform: translate(-88%, -128px) scale(0.94) rotate(0deg); }\n  }\n  @keyframes bm-swing {\n    0%, 100% { transform: rotate(-16deg); }\n    50% { transform: rotate(16deg); }\n  }\n  .bm-flash {\n    position: absolute;\n    inset: 0;\n    z-index: 7;\n    pointer-events: none;\n    opacity: 0;\n    background: radial-gradient(circle at 50% 60%, rgba(255, 236, 190, 0.88), rgba(255, 210, 150, 0) 56%);\n  }\n  .bm-live {\n    position: absolute;\n    width: 1px;\n    height: 1px;\n    overflow: hidden;\n    clip: rect(0 0 0 0);\n  }\n  .bm-root.busy .bm-card,\n  .bm-root.busy .bm-sp,\n  .bm-root.busy .bm-orb { will-change: transform, opacity; }\n  @media (prefers-reduced-motion: reduce) {\n    .bm-card.bm-idle, .bm-mote { animation: none !important; }\n  }";
  (document.head || document.documentElement).appendChild(st);
  var fl = document.createElement('link'); fl.rel = 'stylesheet';
  fl.href = 'https://fonts.googleapis.com/css2?family=Zen+Maru+Gothic:wght@500;700;900&display=swap';
  (document.head || document.documentElement).appendChild(fl);
})();
/* global CardFlip
   window.CardFlip.play(container, { result: 'hime'|'bouzu'|'normal'|'random', pattern: 'A'|'B'|'C'|'D'|'random' })
   window.CardFlip.reset(container)
   A まっすぐ  B くるくる  C 光が先に逃げて札が追いかける  D おじぎしてから跳ねる
   姫のときだけ、めくる直前に召使いがウインクする
*/
(function () {
  "use strict";
  var REST = { x: 0, y: 6, rx: 8, ry: 0, rz: -3, sx: 1, sy: 1 };
  var map = new WeakMap();
  var seq = 0;
  var actx = null;
  var master = null;
  var noiseBuf = null;
  var STAR = "polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)";

  function lerp(a, b, t) { return a + (b - a) * t; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
  function easeInOut(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  function scopeSvg(svg, prefix) {
    return svg
      .replace(/id="([^"]+)"/g, function (_, id) { return 'id="' + prefix + "-" + id + '"'; })
      .replace(/url\(#([^)]+)\)/g, function (_, id) { return "url(#" + prefix + "-" + id + ")"; });
  }

  function ac() {
    var AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    if (!actx) {
      actx = new AC();
      master = actx.createGain();
      master.gain.value = 0.55;
      master.connect(actx.destination);
    }
    if (actx.state === "suspended") actx.resume();
    return actx;
  }
  function tone(freq, t, dur, type, peak, slideTo) {
    var ctx = ac();
    if (!ctx || !master) return;
    var o = ctx.createOscillator();
    var g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(Math.max(48, slideTo), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + Math.min(0.02, dur * 0.25));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(master);
    o.start(t);
    o.stop(t + dur + 0.03);
  }
  function soundMagic() {
    try {
      var ctx = ac();
      if (!ctx) return;
      var t = ctx.currentTime;
      [784, 988, 1175, 1568].forEach(function (f, i) { tone(f, t + i * 0.045, 0.18, "sine", 0.03); });
    } catch (e) { /* ignore */ }
  }
  function soundWhoosh() {
    try {
      var ctx = ac();
      if (!ctx || !master) return;
      if (!noiseBuf) {
        var len = Math.floor(ctx.sampleRate * 0.35);
        noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
        var d = noiseBuf.getChannelData(0);
        for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      }
      var src = ctx.createBufferSource();
      src.buffer = noiseBuf;
      var f = ctx.createBiquadFilter();
      f.type = "bandpass";
      f.Q.value = 0.6;
      var t = ctx.currentTime;
      f.frequency.setValueAtTime(480, t);
      f.frequency.exponentialRampToValueAtTime(2100, t + 0.22);
      var g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.04, t + 0.04);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.28);
      src.connect(f);
      f.connect(g);
      g.connect(master);
      src.start(t);
      src.stop(t + 0.34);
    } catch (e) { /* ignore */ }
  }
  function soundHime() {
    try {
      var ctx = ac();
      if (!ctx) return;
      var t = ctx.currentTime;
      [659, 880, 1175, 1568].forEach(function (f, i) { tone(f, t + i * 0.07, 0.26, "triangle", 0.04); });
      tone(2093, t + 0.26, 0.14, "sine", 0.018);
    } catch (e) { /* ignore */ }
  }
  function soundBouzu() {
    try {
      var ctx = ac();
      if (!ctx) return;
      var t = ctx.currentTime;
      tone(523, t, 0.7, "sine", 0.045, 392);
      tone(784, t, 0.45, "triangle", 0.028, 520);
      tone(420, t + 0.05, 0.32, "sine", 0.04, 150);
    } catch (e) { /* ignore */ }
  }
  function soundNormal() {
    try {
      var ctx = ac();
      if (!ctx) return;
      var t = ctx.currentTime;
      tone(880, t, 0.16, "sine", 0.032);
      tone(1175, t + 0.09, 0.18, "sine", 0.028);
    } catch (e) { /* ignore */ }
  }
  function soundBonk() {
    try {
      var ctx = ac();
      if (!ctx) return;
      tone(230, ctx.currentTime, 0.09, "triangle", 0.05, 110);
    } catch (e) { /* ignore */ }
  }

  function frameSvg() {
    return '<svg class="bm-frame" viewBox="0 0 200 286" aria-hidden="true">' +
      '<defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#fff1c2"/><stop offset="0.5" stop-color="#e6b34d"/><stop offset="1" stop-color="#a87422"/>' +
      '</linearGradient></defs>' +
      '<circle cx="100" cy="78" r="16" fill="none" stroke="url(#g)" stroke-width="2.4"/>' +
      '<path d="M100 66 a8 8 0 1 0 0.1 0" fill="none" stroke="#e6b34d" stroke-width="2"/>' +
      '<circle cx="112" cy="68" r="2" fill="#e6b34d"/>' +
      '<path d="M28 36 q10 8 4 16" fill="none" stroke="url(#g)" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M172 36 q-10 8 -4 16" fill="none" stroke="url(#g)" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M28 250 q10 -8 4 -16" fill="none" stroke="url(#g)" stroke-width="2" stroke-linecap="round"/>' +
      '<path d="M172 250 q-10 -8 -4 -16" fill="none" stroke="url(#g)" stroke-width="2" stroke-linecap="round"/>' +
      '<circle cx="100" cy="132" r="62" fill="none" stroke="rgba(210,168,90,0.45)" stroke-width="1.4"/>' +
      '</svg>';
  }
  function servantSvg() {
    return '<svg viewBox="0 0 160 180" aria-hidden="true">' +
      '<defs>' +
      '<radialGradient id="skin" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#fff3e6"/><stop offset="55%" stop-color="#f6c8a8"/><stop offset="100%" stop-color="#e7a888"/></radialGradient>' +
      '<radialGradient id="hair" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#6d4838"/><stop offset="100%" stop-color="#2a1812"/></radialGradient>' +
      '</defs>' +
      '<path d="M48 152 Q80 176 112 152 L106 166 Q80 178 54 166 Z" fill="#fffaf3"/>' +
      '<path d="M74 156 l6 12 l6 -12" fill="#e25b78"/>' +
      '<ellipse cx="80" cy="90" rx="58" ry="60" fill="url(#hair)"/>' +
      '<ellipse cx="80" cy="92" rx="46" ry="48" fill="url(#skin)"/>' +
      '<path d="M34 86 Q52 42 80 40 Q110 42 126 88 Q108 66 80 70 Q52 66 34 86" fill="url(#hair)"/>' +
      '<ellipse cx="38" cy="108" rx="13" ry="26" fill="url(#hair)"/>' +
      '<ellipse cx="122" cy="108" rx="13" ry="26" fill="url(#hair)"/>' +
      '<path class="ahoge" d="M76 40 Q84 16 98 24" fill="none" stroke="#3a241c" stroke-width="4" stroke-linecap="round"/>' +
      '<ellipse class="blush" cx="48" cy="108" rx="10" ry="6" fill="#f3a0ae"/>' +
      '<ellipse class="blush" cx="112" cy="108" rx="10" ry="6" fill="#f3a0ae"/>' +
      '<path class="brow l" d="M46 74 Q58 68 70 74" fill="none" stroke="#5a3a32" stroke-width="2.5" stroke-linecap="round"/>' +
      '<path class="brow r" d="M90 74 Q102 68 114 74" fill="none" stroke="#5a3a32" stroke-width="2.5" stroke-linecap="round"/>' +
      '<g class="eye l"><ellipse cx="58" cy="90" rx="11" ry="13" fill="#fff"/><ellipse class="pupil" cx="59" cy="92" rx="6.2" ry="7.6" fill="#2c1c18"/><ellipse cx="61" cy="86" rx="2.3" ry="3" fill="#fff"/></g>' +
      '<g class="eye r"><ellipse cx="102" cy="90" rx="11" ry="13" fill="#fff"/><ellipse class="pupil" cx="103" cy="92" rx="6.2" ry="7.6" fill="#2c1c18"/><ellipse cx="105" cy="86" rx="2.3" ry="3" fill="#fff"/></g>' +
      '<path class="mouth m-smile" d="M66 118 Q80 130 94 118" fill="none" stroke="#c86a6e" stroke-width="2.6" stroke-linecap="round"/>' +
      '<ellipse class="mouth m-o" cx="80" cy="120" rx="7" ry="8" fill="#fff6f2" stroke="#c86a6e" stroke-width="2.4"/>' +
      '<path class="mouth m-wavy" d="M62 120 Q70 112 78 120 T96 120" fill="none" stroke="#c86a6e" stroke-width="2.6" stroke-linecap="round"/>' +
      '<path class="mouth m-wink" d="M62 116 Q80 136 98 116" fill="none" stroke="#c86a6e" stroke-width="2.8" stroke-linecap="round"/>' +
      '<path class="sweat" d="M128 78 Q136 94 128 106 Q120 94 128 78" fill="#c9eefb" stroke="#7ec4de" stroke-width="1"/>' +
      '<path class="wink-star" d="M38 78 l2.2 6 6.2 1.6 -4.8 3.8 1.6 6.2 -5.2 -3.6 -5.2 3.6 1.6 -6.2 -4.8 -3.8 6.2 -1.6 z" fill="#ffe28a"/>' +
      '<g class="dizzy-stars"><path d="M46 62 l1.4 4 4 .8 -3.2 2.4 1 4 -3.2 -2.2 -3.2 2.2 1 -4 -3.2 -2.4 4 -.8 z" fill="#ffe28a"/><path d="M112 60 l1.4 4 4 .8 -3.2 2.4 1 4 -3.2 -2.2 -3.2 2.2 1 -4 -3.2 -2.4 4 -.8 z" fill="#fff"/></g>' +
      '</svg>';
  }

  function label(text, fill) {
    return '<rect x="68" y="252" width="64" height="22" rx="11" fill="rgba(255,250,240,0.9)"/>' +
      '<text x="100" y="268" text-anchor="middle" font-size="14" font-weight="700" fill="' + fill + '" font-family="Zen Maru Gothic, Hiragino Maru Gothic ProN, sans-serif">' + text + "</text>";
  }
  function artHime() {
    return '<svg viewBox="0 0 200 286" preserveAspectRatio="xMidYMid slice">' +
      '<defs>' +
      '<radialGradient id="bg" cx="50%" cy="38%" r="75%"><stop offset="0" stop-color="#ffe7f2"/><stop offset="100%" stop-color="#f3b7d0"/></radialGradient>' +
      '<radialGradient id="skin" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="#fff1e4"/><stop offset="60%" stop-color="#f6c8a8"/><stop offset="100%" stop-color="#e8aa8c"/></radialGradient>' +
      '<radialGradient id="hair" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#6a4634"/><stop offset="100%" stop-color="#2b1a14"/></radialGradient>' +
      '<linearGradient id="dress" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9dbe"/><stop offset="100%" stop-color="#d4537e"/></linearGradient>' +
      '<linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3c8"/><stop offset="45%" stop-color="#f0c14d"/><stop offset="100%" stop-color="#c4892a"/></linearGradient>' +
      '</defs>' +
      '<rect width="200" height="286" fill="url(#bg)"/>' +
      '<ellipse cx="100" cy="214" rx="70" ry="40" fill="url(#dress)"/>' +
      '<path d="M62 186 Q100 160 138 186 L156 228 Q100 248 44 228 Z" fill="url(#dress)"/>' +
      '<path d="M78 186 Q100 204 122 186" fill="#fff6ea"/>' +
      '<ellipse cx="46" cy="176" rx="16" ry="11" fill="url(#skin)" transform="rotate(-24 46 176)"/>' +
      '<ellipse cx="154" cy="176" rx="16" ry="11" fill="url(#skin)" transform="rotate(24 154 176)"/>' +
      '<ellipse cx="40" cy="168" rx="8" ry="7" fill="url(#skin)"/>' +
      '<ellipse cx="160" cy="168" rx="8" ry="7" fill="url(#skin)"/>' +
      '<rect x="90" y="158" width="20" height="22" rx="8" fill="#f3c2a4"/>' +
      '<ellipse cx="100" cy="124" rx="56" ry="58" fill="url(#hair)"/>' +
      '<ellipse cx="100" cy="126" rx="44" ry="46" fill="url(#skin)"/>' +
      '<path d="M52 112 Q70 74 100 72 Q132 74 148 114 Q130 96 100 100 Q70 96 52 112" fill="url(#hair)"/>' +
      '<ellipse cx="56" cy="138" rx="13" ry="26" fill="url(#hair)"/>' +
      '<ellipse cx="144" cy="138" rx="13" ry="26" fill="url(#hair)"/>' +
      '<ellipse cx="70" cy="140" rx="10" ry="6" fill="#f4a0b0" opacity="0.75"/>' +
      '<ellipse cx="130" cy="140" rx="10" ry="6" fill="#f4a0b0" opacity="0.75"/>' +
      '<ellipse cx="82" cy="124" rx="10" ry="12" fill="#fff"/><ellipse cx="118" cy="124" rx="10" ry="12" fill="#fff"/>' +
      '<ellipse cx="83" cy="126" rx="6" ry="7.5" fill="#3a241c"/><ellipse cx="119" cy="126" rx="6" ry="7.5" fill="#3a241c"/>' +
      '<ellipse cx="85" cy="122" rx="2.2" ry="2.6" fill="#fff"/><ellipse cx="121" cy="122" rx="2.2" ry="2.6" fill="#fff"/>' +
      '<path d="M88 148 Q100 160 112 148" fill="none" stroke="#c46a6a" stroke-width="2.5" stroke-linecap="round"/>' +
      '<g transform="rotate(-8 100 86)">' +
      '<path d="M58 100 L72 64 L90 92 L100 50 L110 92 L128 64 L142 100 Z" fill="url(#gold)" stroke="#a87420" stroke-width="1.4" stroke-linejoin="round"/>' +
      '<circle cx="100" cy="92" r="5.5" fill="#e85a8c"/>' +
      '<circle class="glint" cx="98" cy="90" r="2.4" fill="#fff"/>' +
      '<circle cx="74" cy="82" r="3" fill="#8fd0ea"/><circle cx="126" cy="82" r="3" fill="#8fd0ea"/>' +
      "</g>" +
      '<path d="M28 70 l3 8 8 2 -6 5 2 8 -7 -5 -7 5 2 -8 -6 -5 8 -2 z" fill="#fff6c8"/>' +
      '<path d="M168 108 l2 6 6 1.5 -5 3.5 1.5 6 -4.5 -3.5 -4.5 3.5 1.5 -6 -5 -3.5 6 -1.5 z" fill="#fff"/>' +
      label("ひめ", "#a14b68") +
      "</svg>";
  }
  function artBouzu() {
    return '<svg viewBox="0 0 200 286" preserveAspectRatio="xMidYMid slice">' +
      '<defs>' +
      '<radialGradient id="bg" cx="50%" cy="40%" r="75%"><stop offset="0" stop-color="#fff1dc"/><stop offset="100%" stop-color="#f0c48a"/></radialGradient>' +
      '<radialGradient id="skin" cx="38%" cy="32%" r="70%"><stop offset="0" stop-color="#fff6ea"/><stop offset="55%" stop-color="#f3c7a4"/><stop offset="100%" stop-color="#e0a888"/></radialGradient>' +
      '<linearGradient id="robe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb15a"/><stop offset="100%" stop-color="#e07a32"/></linearGradient>' +
      '</defs>' +
      '<rect width="200" height="286" fill="url(#bg)"/>' +
      '<ellipse cx="100" cy="214" rx="58" ry="36" fill="url(#robe)"/>' +
      '<path d="M58 196 Q100 176 142 196 L150 230 Q100 246 50 230 Z" fill="url(#robe)"/>' +
      '<path d="M86 196 Q100 214 114 196 L110 188 Q100 198 90 188 Z" fill="#f6d7b0"/>' +
      '<ellipse cx="100" cy="118" rx="62" ry="60" fill="url(#skin)"/>' +
      '<ellipse cx="78" cy="96" rx="18" ry="10" fill="#fff" opacity="0.35"/>' +
      '<path class="ahoge" d="M100 58 Q108 40 118 48" fill="none" stroke="#5a3a28" stroke-width="3" stroke-linecap="round"/>' +
      '<ellipse cx="64" cy="128" rx="10" ry="6" fill="#f0a898" opacity="0.7"/>' +
      '<ellipse cx="136" cy="128" rx="10" ry="6" fill="#f0a898" opacity="0.7"/>' +
      '<g class="eye-calm">' +
      '<path d="M70 112 Q80 104 90 112" fill="none" stroke="#5a3a32" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M110 112 Q120 104 130 112" fill="none" stroke="#5a3a32" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M84 140 Q100 152 116 140" fill="none" stroke="#c86a6e" stroke-width="2.6" stroke-linecap="round"/>' +
      "</g>" +
      '<g class="eye-wow">' +
      '<path d="M64 98 Q80 88 96 98" fill="none" stroke="#5a3a32" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M104 98 Q120 88 136 98" fill="none" stroke="#5a3a32" stroke-width="3" stroke-linecap="round"/>' +
      '<ellipse cx="80" cy="116" rx="12" ry="14" fill="#fff"/><ellipse cx="120" cy="116" rx="12" ry="14" fill="#fff"/>' +
      '<ellipse cx="80" cy="118" rx="6" ry="7" fill="#3a241c"/><ellipse cx="120" cy="118" rx="6" ry="7" fill="#3a241c"/>' +
      '<ellipse cx="100" cy="150" rx="9" ry="11" fill="#fff6f2" stroke="#c86a6e" stroke-width="2.6"/>' +
      "</g>" +
      '<path d="M78 188 Q88 198 78 208 Q68 198 78 188" fill="#f6d7b0"/>' +
      '<path d="M122 188 Q132 198 122 208 Q112 198 122 188" fill="#f6d7b0"/>' +
      '<path d="M86 200 q-16 8 -8 16 q10 -2 14 -8" fill="none" stroke="#f3d27a" stroke-width="3" stroke-linecap="round"/>' +
      '<circle cx="74" cy="214" r="3.2" fill="#f3d27a"/><circle cx="82" cy="220" r="3" fill="#e6b34d"/><circle cx="90" cy="214" r="2.6" fill="#f3d27a"/>' +
      '<ellipse cx="78" cy="246" rx="14" ry="6" fill="#6b3a24"/><ellipse cx="122" cy="246" rx="14" ry="6" fill="#6b3a24"/>' +
      label("ぼうず", "#a85a22") +
      "</svg>";
  }
  function artSuzume() {
    return '<svg viewBox="0 0 200 286" preserveAspectRatio="xMidYMid slice">' +
      '<defs><linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6e4"/><stop offset="100%" stop-color="#f3d7b0"/></linearGradient></defs>' +
      '<rect width="200" height="286" fill="url(#bg)"/>' +
      '<path d="M24 214 Q70 196 120 208 T190 200" fill="none" stroke="#8a5a32" stroke-width="8" stroke-linecap="round"/>' +
      '<ellipse cx="108" cy="150" rx="46" ry="36" fill="#f4e2c4"/>' +
      '<ellipse cx="112" cy="156" rx="28" ry="22" fill="#fffaf0"/>' +
      '<ellipse cx="70" cy="146" rx="22" ry="16" fill="#c9844e" transform="rotate(-20 70 146)"/>' +
      '<ellipse cx="148" cy="132" rx="20" ry="12" fill="#d99258" transform="rotate(-30 148 132)"/>' +
      '<circle cx="146" cy="118" r="18" fill="#f6d2a4"/>' +
      '<circle cx="152" cy="116" r="5.5" fill="#3a241c"/><circle cx="154" cy="114" r="2" fill="#fff"/>' +
      '<path d="M160 122 l16 4 l-16 6 z" fill="#e07a32"/>' +
      '<ellipse cx="92" cy="168" rx="8" ry="5" fill="#f4a0b0" opacity="0.7"/>' +
      '<path d="M100 186 q4 16 2 22" stroke="#e07a32" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      '<path d="M118 188 q2 10 10 16" stroke="#e07a32" stroke-width="3" fill="none" stroke-linecap="round"/>' +
      label("すずめ", "#8a5a32") +
      "</svg>";
  }
  function artUme() {
    return '<svg viewBox="0 0 200 286" preserveAspectRatio="xMidYMid slice">' +
      '<rect width="200" height="286" fill="#fff4ea"/>' +
      '<path d="M10 200 Q80 150 120 176 T200 150" fill="none" stroke="#7a4636" stroke-width="7" stroke-linecap="round"/>' +
      '<path d="M70 186 Q60 150 86 142" fill="none" stroke="#7a4636" stroke-width="4" stroke-linecap="round"/>' +
      flower(78, 128) + flower(124, 150) + flower(156, 112) + flower(96, 186) +
      '<ellipse cx="132" cy="210" rx="7" ry="5" fill="#f3a8c0" transform="rotate(20 132 210)"/>' +
      label("うめ", "#a14b68") +
      "</svg>";
  }
  function flower(x, y) {
    var p = "";
    for (var i = 0; i < 5; i++) {
      var a = (i / 5) * Math.PI * 2 - Math.PI / 2;
      var cx = x + Math.cos(a) * 12;
      var cy = y + Math.sin(a) * 12;
      p += '<ellipse cx="' + cx.toFixed(1) + '" cy="' + cy.toFixed(1) + '" rx="8" ry="6" fill="#f7b7cc" transform="rotate(' + (i * 72) + " " + cx.toFixed(1) + " " + cy.toFixed(1) + ')"/>';
    }
    return p + '<circle cx="' + x + '" cy="' + y + '" r="5" fill="#f0c14d"/>';
  }
  function artKingyo() {
    return '<svg viewBox="0 0 200 286" preserveAspectRatio="xMidYMid slice">' +
      '<defs><radialGradient id="bg" cx="50%" cy="45%" r="70%"><stop offset="0" stop-color="#fff1d4"/><stop offset="100%" stop-color="#f6c98a"/></radialGradient>' +
      '<radialGradient id="fish" cx="35%" cy="35%" r="70%"><stop offset="0" stop-color="#ffd0a0"/><stop offset="60%" stop-color="#f08a3c"/><stop offset="100%" stop-color="#d4652a"/></radialGradient></defs>' +
      '<rect width="200" height="286" fill="url(#bg)"/>' +
      '<ellipse cx="46" cy="230" rx="16" ry="8" fill="#e7c49a"/><ellipse cx="150" cy="236" rx="18" ry="8" fill="#efd0a4"/>' +
      '<path d="M150 150 q30 -28 28 -6 q20 10 8 28 q-16 8 -36 2 z" fill="#f0a05a"/>' +
      '<ellipse cx="102" cy="150" rx="48" ry="32" fill="url(#fish)"/>' +
      '<ellipse cx="96" cy="156" rx="22" ry="14" fill="#ffe1c2" opacity="0.85"/>' +
      '<path d="M70 132 q-20 -16 -8 8 z" fill="#f0a05a"/>' +
      '<circle cx="128" cy="142" r="10" fill="#fff"/><circle cx="130" cy="142" r="5.5" fill="#3a241c"/><circle cx="132" cy="140" r="2" fill="#fff"/>' +
      '<path d="M138 156 q8 6 0 10" fill="none" stroke="#a14b3a" stroke-width="2" stroke-linecap="round"/>' +
      '<circle cx="48" cy="96" r="5" fill="none" stroke="#e7b56a" stroke-width="2"/><circle cx="40" cy="70" r="3.5" fill="none" stroke="#e7b56a" stroke-width="1.6"/><circle cx="60" cy="78" r="3" fill="none" stroke="#efc98a" stroke-width="1.5"/>' +
      label("きんぎょ", "#a85a22") +
      "</svg>";
  }
  function artDango() {
    return '<svg viewBox="0 0 200 286" preserveAspectRatio="xMidYMid slice">' +
      '<rect width="200" height="286" fill="#fff6ea"/>' +
      '<rect x="96" y="70" width="8" height="170" rx="4" fill="#c4924a" transform="rotate(8 100 150)"/>' +
      '<ellipse cx="92" cy="188" rx="32" ry="28" fill="#8fbf78"/>' +
      '<ellipse cx="78" cy="176" rx="10" ry="6" fill="#fff" opacity="0.35"/>' +
      '<ellipse cx="108" cy="150" rx="32" ry="28" fill="#fffaf2"/>' +
      '<ellipse cx="96" cy="140" rx="10" ry="6" fill="#fff" opacity="0.8"/>' +
      '<circle cx="98" cy="148" r="3" fill="#5a3a32"/><circle cx="116" cy="148" r="3" fill="#5a3a32"/>' +
      '<path d="M100 160 Q108 168 118 160" fill="none" stroke="#e07a8a" stroke-width="2.2" stroke-linecap="round"/>' +
      '<ellipse cx="92" cy="156" rx="6" ry="3.5" fill="#f4a0b0" opacity="0.8"/>' +
      '<ellipse cx="122" cy="108" rx="30" ry="26" fill="#f3a0b8"/>' +
      '<ellipse cx="110" cy="98" rx="9" ry="5" fill="#fff" opacity="0.45"/>' +
      '<path d="M136 96 q10 -8 6 6" fill="#e07a8a"/>' +
      label("だんご", "#a14b68") +
      "</svg>";
  }

  function artFor(result, variant) {
    if (result === "hime") return artHime();
    if (result === "bouzu") return artBouzu();
    if (variant === "ume") return artUme();
    if (variant === "kingyo") return artKingyo();
    if (variant === "dango") return artDango();
    return artSuzume();
  }

  var NORMALS = ["suzume", "ume", "kingyo", "dango"];
  var NORMAL_LABEL = { suzume: "すずめ", ume: "うめ", kingyo: "きんぎょ", dango: "だんご" };

  function normResult(v) {
    var s = String(v || "random").toLowerCase();
    if (s === "姫" || s === "hime") return "hime";
    if (s === "坊主" || s === "bouzu" || s === "bozu") return "bouzu";
    if (s === "ふつう" || s === "普通" || s === "normal") return "normal";
    return ["hime", "bouzu", "normal"][(Math.random() * 3) | 0];
  }
  function normPattern(v) {
    var s = String(v || "random").toUpperCase();
    if (s === "A" || s === "B" || s === "C" || s === "D") return s;
    return ["A", "B", "C", "D"][(Math.random() * 4) | 0];
  }

  function bind(root) {
    var prefix = "bm" + ++seq;
    root.querySelector(".bm-back").insertAdjacentHTML("beforeend", scopeSvg(frameSvg(), prefix + "r"));
    root.querySelector(".bm-servant").innerHTML = scopeSvg(servantSvg(), prefix + "s");
    var sparks = [];
    var fx = root.querySelector(".bm-fx");
    for (var i = 0; i < 24; i++) {
      var el = document.createElement("i");
      el.className = "bm-sp";
      fx.appendChild(el);
      sparks.push({ el: el, ang: Math.random() * Math.PI * 2, dist: 40, delay: 0, size: 1, petal: false });
    }
    for (var m = 0; m < 8; m++) {
      var mote = document.createElement("i");
      mote.className = "bm-mote";
      mote.style.left = 10 + Math.random() * 80 + "%";
      mote.style.top = 8 + Math.random() * 72 + "%";
      mote.style.animationDelay = -Math.random() * 7 + "s";
      mote.style.animationDuration = 6 + Math.random() * 4 + "s";
      root.appendChild(mote);
    }
    return {
      root: root,
      card: root.querySelector(".bm-card"),
      front: root.querySelector(".bm-front"),
      back: root.querySelector(".bm-back"),
      art: root.querySelector(".bm-art"),
      servant: root.querySelector(".bm-servant"),
      aura: root.querySelector(".bm-aura"),
      sheen: root.querySelector(".bm-sheen"),
      shadow: root.querySelector(".bm-shadow"),
      orb: root.querySelector(".bm-orb"),
      burst: root.querySelector(".bm-burst"),
      ono: root.querySelector(".bm-ono"),
      flash: root.querySelector(".bm-flash"),
      rings: [].slice.call(root.querySelectorAll(".bm-ring")),
      live: root.querySelector(".bm-live"),
      sparks: sparks,
      prefix: prefix,
      artN: 0,
      mood: "off",
      pose: Object.assign({}, REST),
      raf: 0,
      gen: 0,
      playing: false,
      promise: null,
      revealed: false,
      reduce: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
      lift: 80,
      unit: 1,
      bonked: false,
      result: "normal",
      variant: "suzume"
    };
  }

  function rootHtml() {
    return '<div class="bm-pool"></div><div class="bm-cloth"></div>' +
      '<i class="bm-under c"></i><i class="bm-under b"></i><i class="bm-under a"></i>' +
      '<div class="bm-shadow"></div>' +
      '<div class="bm-anchor"><div class="bm-card">' +
      '<div class="bm-rim"></div>' +
      '<div class="bm-face bm-back"><div class="bm-aura"></div><div class="bm-gloss"></div><div class="bm-sheen"></div><div class="bm-servant" data-mood="off"></div><div class="bm-gold"></div></div>' +
      '<div class="bm-face bm-front"><div class="bm-art"></div><div class="bm-gold"></div></div>' +
      "</div></div>" +
      '<div class="bm-fx"><div class="bm-burst"></div><div class="bm-orb"></div><i class="bm-ring"></i><i class="bm-ring"></i>' +
      '<div class="bm-ono"><svg class="bm-bell" viewBox="0 0 40 36" width="34" height="30" aria-hidden="true"><path d="M20 2 v4" stroke="#a87422" stroke-width="3" stroke-linecap="round"/><path d="M8 16 a12 12 0 0 1 24 0 l3 12 H5 z" fill="#f0c14d" stroke="#a87422" stroke-width="2"/><path d="M14 28 a6 6 0 0 0 12 0" fill="none" stroke="#a87422" stroke-width="2"/></svg>ごーん</div></div>' +
      '<div class="bm-flash"></div><div class="bm-live" aria-live="polite"></div>';
  }

  function ensure(container) {
    var state = map.get(container);
    if (state && state.root.isConnected) return state;
    var cs = getComputedStyle(container);
    if (cs.position === "static") container.style.position = "relative";
    var root = document.createElement("div");
    root.className = "bm-root";
    root.innerHTML = rootHtml();
    container.appendChild(root);
    state = bind(root);
    map.set(container, state);
    poseRest(state, true);
    return state;
  }

  function setCard(state, pose) {
    state.pose = pose;
    state.card.style.transform =
      "translate3d(" + pose.x + "px," + pose.y + "px,0) rotateX(" + pose.rx +
      "deg) rotateY(" + pose.ry + "deg) rotateZ(" + pose.rz + "deg) scale(" + pose.sx + "," + pose.sy + ")";
    var lift = clamp((REST.y - pose.y) / (state.lift || 90), 0, 1);
    state.shadow.style.transform = "translateX(-50%) scale(" + (1 - lift * 0.42) + ")";
    state.shadow.style.opacity = String(0.5 - lift * 0.28);
  }
  function poseRest(state, idle) {
    state.card.classList.remove("bm-idle");
    setCard(state, { x: REST.x, y: REST.y, rx: REST.rx, ry: REST.ry, rz: REST.rz, sx: 1, sy: 1 });
    state.front.style.visibility = "hidden";
    state.back.style.visibility = "visible";
    if (idle && !state.reduce) state.card.classList.add("bm-idle");
  }
  function setMood(state, mood) {
    if (state.mood === mood) return;
    state.mood = mood;
    state.servant.dataset.mood = mood;
    state.servant.classList.toggle("on", mood !== "off");
  }
  function hideFace(state) {
    state.servant.classList.add("bm-snap");
    state.mood = "off";
    state.servant.dataset.mood = "off";
    state.servant.classList.remove("on");
    void state.servant.offsetWidth;
    state.servant.classList.remove("bm-snap");
  }
  function hideFx(state) {
    state.sparks.forEach(function (s) { s.el.style.opacity = "0"; });
    state.orb.style.opacity = "0";
    state.burst.style.opacity = "0";
    state.flash.style.opacity = "0";
    state.aura.style.opacity = "0";
    state.sheen.style.opacity = "0";
    state.ono.classList.remove("show");
    state.rings.forEach(function (r) { r.classList.remove("go"); });
  }
  function stopRaf(state) {
    if (state.raf) cancelAnimationFrame(state.raf);
    state.raf = 0;
  }
  function ms(state, n) { return state.reduce ? Math.round(n * 0.62) : n; }
  function tween(state, gen, dur, tick) {
    return new Promise(function (resolve) {
      if (state.gen !== gen) { resolve(false); return; }
      var t0 = performance.now();
      function frame(now) {
        if (state.gen !== gen) { resolve(false); return; }
        var p = dur <= 0 ? 1 : Math.min(1, (now - t0) / dur);
        tick(p);
        if (p < 1) state.raf = requestAnimationFrame(frame);
        else resolve(true);
      }
      state.raf = requestAnimationFrame(frame);
    });
  }
  function measure(state) {
    var w = state.card.offsetWidth || 220;
    state.unit = clamp(w / 230, 0.72, 1.2);
    var room = state.root.clientHeight || 600;
    var ch = state.card.offsetHeight || w * 1.43;
    var anchor = room * 0.6;
    var maxUp = Math.max(36, anchor - ch / 2 - 24);
    state.lift = Math.max(42, Math.min(ch * 0.46, room * 0.2, maxUp));
  }
  function paintSparks(state, kind) {
    var palette = kind === "dust"
      ? ["#e7c39a", "#c4a574", "#f0d8b4"]
      : kind === "hime"
        ? ["#ffe08a", "#ffc2d8", "#fff6d8", "#ff9ec2"]
        : ["#ffe7a8", "#fffaf0", "#ffd27a"];
    state.sparks.forEach(function (s, i) {
      s.ang = Math.random() * Math.PI * 2;
      s.dist = 32 + Math.random() * 108;
      s.delay = Math.random() * 0.18;
      s.size = 0.55 + Math.random() * 1;
      s.petal = kind === "hime" && i % 4 === 0;
      var px = (s.petal ? 9 : 7) * s.size + 4;
      s.el.style.background = palette[i % palette.length];
      s.el.style.borderRadius = s.petal ? "80% 20% 70% 30%" : "50%";
      s.el.style.clipPath = !s.petal && i % 3 === 0 ? STAR : "none";
      s.el.style.width = px + "px";
      s.el.style.height = px + "px";
      s.el.style.marginLeft = -px / 2 + "px";
      s.el.style.marginTop = -px / 2 + "px";
    });
  }
  function moveSpark(s, x, y, sc, rot, o) {
    s.el.style.opacity = String(Math.max(0, o));
    s.el.style.transform = "translate3d(" + x + "px," + y + "px,0) scale(" + sc + ") rotate(" + rot + "deg)";
  }
  function sparksGather(state, p) {
    state.sparks.forEach(function (s, i) {
      var u = clamp((p - (i % 8) * 0.035) / 0.82, 0, 1);
      var e = easeOut(u);
      var rad = s.dist * (1 - e);
      moveSpark(s, Math.cos(s.ang) * rad, Math.sin(s.ang) * rad * 0.72, s.size * (0.4 + 0.6 * (1 - e)), p * 90, u === 0 ? 0 : 0.25 + 0.7 * (1 - e));
    });
  }
  function sparksHime(state, p, originY) {
    state.sparks.forEach(function (s) {
      var u = clamp((p - s.delay) / 0.78, 0, 1);
      var e = easeOut(u);
      var x = Math.cos(s.ang) * s.dist * 1.25 * e;
      var y = originY + Math.sin(s.ang) * s.dist * 0.72 * e + (s.petal ? 80 : 16) * u * u;
      moveSpark(s, x, y, s.size, u * (s.petal ? 240 : 30), u === 0 ? 0 : 1 - u);
    });
  }
  function sparksNormal(state, p, originY) {
    state.sparks.forEach(function (s, i) {
      if (i > 9) { s.el.style.opacity = "0"; return; }
      var u = clamp(p / 0.85, 0, 1);
      moveSpark(s, Math.cos(s.ang) * 28 * u, originY - u * (28 + (i % 5) * 12), s.size, u * 40, 1 - u);
    });
  }
  function sparksDust(state, p, originY) {
    state.sparks.forEach(function (s, i) {
      if (i > 7) { s.el.style.opacity = "0"; return; }
      var u = clamp((p - 0.35) / 0.5, 0, 1);
      moveSpark(s, 26 + Math.cos(s.ang) * 18 * u, originY + 50 + u * 12, s.size, u * 20, u === 0 ? 0 : (1 - u) * 0.55);
    });
  }
  function pulse(el) {
    el.classList.remove("go");
    void el.offsetWidth;
    el.classList.add("go");
  }

  function floatA(state, gen) {
    var lift = state.lift;
    var y0 = REST.y;
    return tween(state, gen, ms(state, 1080), function (p) {
      var e = easeInOut(p);
      setCard(state, {
        x: Math.sin(p * Math.PI) * 8,
        y: lerp(y0, -lift, e),
        rx: lerp(8, 5, e),
        ry: Math.sin(p * Math.PI) * 8,
        rz: lerp(-3, 0, e),
        sx: lerp(1, 1.045, e),
        sy: lerp(1, 1.045, e)
      });
      setMood(state, p > 0.7 && p < 0.84 ? "blink" : "polite");
      state.aura.style.opacity = String(0.35);
    });
  }
  function floatB(state, gen) {
    var lift = state.lift;
    var y0 = REST.y;
    return tween(state, gen, ms(state, 1280), function (p) {
      var e = easeOut(p);
      var wob = Math.sin(p * Math.PI * 4);
      setCard(state, {
        x: Math.sin(p * Math.PI * 2) * 16 * state.unit,
        y: lerp(y0, -lift, e) + Math.sin(p * Math.PI * 2) * 8,
        rx: Math.sin(p * Math.PI * 2) * 10,
        ry: 0,
        rz: -3 + easeInOut(p) * 360,
        sx: 1 + wob * 0.06,
        sy: 1 - wob * 0.06
      });
      setMood(state, "happy");
      state.aura.style.opacity = "0.4";
    });
  }
  function floatC(state, gen) {
    var lift = state.lift;
    var y0 = REST.y;
    state.bonked = false;
    return tween(state, gen, ms(state, 1560), function (p) {
      var orbU = easeOut(clamp(p / 0.36, 0, 1));
      var orbY = lerp(10, -lift, orbU);
      var fade = p < 0.08 ? p / 0.08 : p > 0.88 ? (1 - p) / 0.12 : 1;
      state.orb.style.opacity = String(Math.max(0, fade));
      state.orb.style.transform = "translate3d(" + Math.sin(p * 16) * 6 + "px," + orbY + "px,0) scale(" + (0.5 + orbU * 0.75) + ")";
      var y = y0, rx = 8, rz = -3, sx = 1, sy = 1, x = 0, mood = "polite";
      if (p < 0.34) {
        var u0 = p / 0.34;
        rx = lerp(8, -16, u0);
        mood = u0 < 0.28 ? "wow" : "panic";
      } else if (p < 0.78) {
        var u1 = easeInOut((p - 0.34) / 0.44);
        y = lerp(y0, -lift, u1);
        rx = lerp(-16, 4, u1);
        rz = Math.sin(p * 34) * 12;
        x = Math.sin(p * 20) * 8 * state.unit;
        sx = 1 + Math.sin(p * 26) * 0.05;
        sy = 1 - Math.sin(p * 26) * 0.05;
        mood = "panic";
      } else {
        var u2 = (p - 0.78) / 0.22;
        y = -lift + Math.sin(u2 * Math.PI) * 7;
        rx = 4;
        rz = 0;
        var k = Math.sin(Math.min(1, u2 * 1.4) * Math.PI);
        sx = 1 + 0.08 * k;
        sy = 1 - 0.1 * k;
        mood = u2 < 0.5 ? "dizzy" : "polite";
        if (!state.bonked) { state.bonked = true; soundBonk(); }
      }
      setMood(state, mood);
      setCard(state, { x: x, y: y, rx: rx, ry: 0, rz: rz, sx: sx, sy: sy });
    });
  }
  function floatD(state, gen) {
    var lift = state.lift;
    var y0 = REST.y;
    return tween(state, gen, ms(state, 1360), function (p) {
      var x = 0, y = y0, rx = 8, rz = -3, sx = 1, sy = 1, mood = "bow";
      if (p < 0.3) {
        var u0 = easeInOut(p / 0.3);
        rx = lerp(8, 42, u0);
        y = lerp(y0, y0 + 18, u0);
        sx = lerp(1, 1.06, u0);
        sy = lerp(1, 0.9, u0);
        mood = "bow";
      } else if (p < 0.68) {
        var u1 = easeOut((p - 0.3) / 0.38);
        y = lerp(y0 + 18, -lift * 1.05, u1);
        rx = lerp(42, -8, u1);
        sy = lerp(0.9, 1.14, Math.min(1, u1 * 1.4));
        sx = lerp(1.06, 0.9, Math.min(1, u1 * 1.4));
        x = Math.sin(u1 * Math.PI) * 6;
        mood = "wow";
      } else {
        var u2 = easeOut((p - 0.68) / 0.32);
        y = lerp(-lift * 1.05, -lift, u2);
        rx = lerp(-8, 5, u2);
        sx = lerp(0.9, 1.04, u2);
        sy = lerp(1.14, 1.04, u2);
        mood = "happy";
      }
      setMood(state, mood);
      setCard(state, { x: x, y: y, rx: rx, ry: 0, rz: rz, sx: sx, sy: sy });
      state.aura.style.opacity = "0.3";
    });
  }

  function normalize(state) {
    var rz = state.pose.rz % 360;
    if (rz > 180) rz -= 360;
    if (rz < -180) rz += 360;
    var ry = state.pose.ry % 360;
    if (ry > 180) ry -= 360;
    if (ry < -180) ry += 360;
    setCard(state, {
      x: state.pose.x, y: state.pose.y, rx: state.pose.rx, ry: ry, rz: rz,
      sx: state.pose.sx, sy: state.pose.sy
    });
  }

  async function rewind(state, gen) {
    var ok = await tween(state, gen, ms(state, 220), function (p) {
      var a = p < 0.42 ? p / 0.42 : 1 - (p - 0.42) / 0.58;
      state.flash.style.opacity = String(Math.max(0, a));
      if (p > 0.4 && state.revealed) {
        state.revealed = false;
        state.art.classList.remove("react");
        hideFace(state);
        poseRest(state, false);
        state.live.textContent = "";
      }
    });
    if (state.gen === gen) state.flash.style.opacity = "0";
    return ok;
  }

  async function doFlip(state, gen) {
    normalize(state);
    var start = state.pose;
    var endY = -state.lift * 0.7;
    soundWhoosh();
    return tween(state, gen, ms(state, 800), function (p) {
      var e = easeInOut(p);
      setCard(state, {
        x: lerp(start.x, 0, e),
        y: lerp(start.y, endY, e) + Math.sin(p * Math.PI) * -Math.min(22, state.lift * 0.22),
        rx: lerp(start.rx, 7, e),
        ry: lerp(start.ry, 180, e),
        rz: lerp(start.rz, 0, e),
        sx: 1.04,
        sy: 1.04
      });
      var show = p >= 0.5;
      state.front.style.visibility = show ? "visible" : "hidden";
      state.back.style.visibility = show ? "hidden" : "visible";
      state.aura.style.opacity = show ? "0" : "0.25";
    });
  }

  async function react(state, gen, result) {
    var baseY = -state.lift * 0.7;
    if (result === "hime") {
      soundHime();
      state.art.classList.add("react");
      paintSparks(state, "hime");
      pulse(state.rings[0]);
      var ring2 = false;
      return tween(state, gen, ms(state, 980), function (p) {
        if (!ring2 && p > 0.18) { ring2 = true; pulse(state.rings[1]); }
        var hop = Math.sin(p * Math.PI * 2) * (1 - p * 0.35) * Math.min(20, state.lift * 0.22);
        var y = baseY - hop;
        setCard(state, { x: 0, y: y, rx: 6, ry: 180, rz: Math.sin(p * Math.PI * 2) * 2, sx: 1.05, sy: 1.05 });
        sparksHime(state, p, y);
        state.burst.style.opacity = String(Math.sin(p * Math.PI) * 0.8);
        state.burst.style.transform = "translate3d(0," + y + "px,0) rotate(" + p * 48 + "deg) scale(" + (0.7 + p) + ")";
      });
    }
    if (result === "bouzu") {
      soundBouzu();
      state.art.classList.add("react");
      paintSparks(state, "dust");
      pulse(state.rings[0]);
      state.ono.classList.remove("show");
      void state.ono.offsetWidth;
      state.ono.classList.add("show");
      var slip = 38 * state.unit;
      return tween(state, gen, ms(state, 1100), function (p) {
        var e = easeOut(Math.min(1, p / 0.58));
        var bounce = p > 0.58 ? Math.sin((p - 0.58) / 0.42 * Math.PI) * 8 : 0;
        var y = lerp(baseY, 24, e) - bounce;
        var squash = 0;
        if (p > 0.46 && p < 0.7) squash = Math.sin((p - 0.46) / 0.24 * Math.PI);
        setCard(state, {
          x: lerp(0, slip, e),
          y: y,
          rx: lerp(7, 14, e),
          ry: 180,
          rz: lerp(0, 22, e),
          sx: 1 + 0.12 * squash,
          sy: 1 - 0.16 * squash
        });
        sparksDust(state, p, y);
      });
    }
    soundNormal();
    paintSparks(state, "normal");
    return tween(state, gen, ms(state, 680), function (p) {
      var hop = Math.sin(Math.min(1, p / 0.7) * Math.PI) * 14;
      var y = baseY + 6 - hop;
      setCard(state, { x: 0, y: y, rx: 6, ry: 180, rz: -2, sx: 1.03, sy: 1.03 });
      sparksNormal(state, p, y);
    });
  }

  async function run(state, gen, result, pattern) {
    try {
      measure(state);
      if (state.revealed) {
        if (!(await rewind(state, gen))) return;
        if (state.gen !== gen) return;
      }
      hideFx(state);
      state.art.classList.remove("react");
      poseRest(state, false);
      measure(state);
      state.result = result;
      state.variant = NORMALS[(Math.random() * NORMALS.length) | 0];
      state.artN += 1;
      state.art.innerHTML = scopeSvg(artFor(result, state.variant), state.prefix + "f" + state.artN);
      paintSparks(state, "magic");
      state.root.classList.add("busy");

      if (!(await tween(state, gen, ms(state, 100), function (p) {
        var e = easeOut(p);
        setCard(state, { x: 0, y: REST.y + 5 * e, rx: 8, ry: 0, rz: -3, sx: 1 + 0.04 * e, sy: 1 - 0.07 * e });
      }))) return;

      if (!(await tween(state, gen, ms(state, 760), function (p) {
        sparksGather(state, p);
        state.aura.style.opacity = String(Math.sin(Math.min(1, p * 1.1) * Math.PI) * 0.85);
        state.sheen.style.opacity = p < 0.75 ? "0.85" : "0";
        state.sheen.style.transform = "translateX(" + (-40 + p * 280) + "%) rotate(18deg)";
        if (p > 0.2) setMood(state, p < 0.5 ? "shut" : "polite");
        var rise = easeOut(Math.min(1, p / 0.65));
        setCard(state, {
          x: 0,
          y: lerp(REST.y + 5, REST.y, rise),
          rx: 8,
          ry: 0,
          rz: -3,
          sx: lerp(1.04, 1, rise),
          sy: lerp(0.93, 1, rise)
        });
      }))) return;
      state.sheen.style.opacity = "0";

      setMood(state, "blink");
      if (!(await tween(state, gen, ms(state, 120), function () {}))) return;
      setMood(state, "polite");

      var floated = pattern === "B" ? await floatB(state, gen)
        : pattern === "C" ? await floatC(state, gen)
        : pattern === "D" ? await floatD(state, gen)
        : await floatA(state, gen);
      if (!floated || state.gen !== gen) return;
      state.orb.style.opacity = "0";

      if (result === "hime") {
        normalize(state);
        var hold = state.pose;
        setMood(state, "wink");
        if (!(await tween(state, gen, ms(state, 320), function (p) {
          setCard(state, {
            x: hold.x + Math.sin(p * Math.PI) * 2,
            y: hold.y,
            rx: hold.rx,
            ry: hold.ry,
            rz: hold.rz,
            sx: hold.sx,
            sy: hold.sy
          });
        }))) return;
        if (state.gen !== gen) return;
        setMood(state, "happy");
      }

      if (!(await doFlip(state, gen))) return;
      if (state.gen !== gen) return;
      if (!(await react(state, gen, result))) return;
      if (state.gen !== gen) return;
      if (!(await tween(state, gen, ms(state, 160), function () {}))) return;
      if (state.gen !== gen) return;
      state.revealed = true;
      state.burst.style.opacity = "0";
      hideSparks(state);
      var said = result === "hime" ? "姫でした" : result === "bouzu" ? "坊主でした" : NORMAL_LABEL[state.variant] + "の札でした";
      state.live.textContent = said;
    } finally {
      if (state.gen === gen) state.root.classList.remove("busy");
    }
  }
  function hideSparks(state) {
    state.sparks.forEach(function (s) { s.el.style.opacity = "0"; });
  }

  function play(container, opts) {
    if (!container || typeof container.appendChild !== "function") return Promise.resolve();
    var state = ensure(container);
    if (state.playing) return state.promise || Promise.resolve();
    opts = opts || {};
    soundMagic();
    state.playing = true;
    state.gen += 1;
    var gen = state.gen;
    stopRaf(state);
    var result = normResult(opts.result);
    var pattern = normPattern(opts.pattern);
    var promise = run(state, gen, result, pattern).finally(function () {
      if (state.gen === gen) state.playing = false;
    });
    state.promise = promise;
    return promise;
  }
  function reset(container) {
    if (!container || typeof container.appendChild !== "function") return;
    var state = ensure(container);
    state.gen += 1;
    state.playing = false;
    state.promise = null;
    state.revealed = false;
    stopRaf(state);
    hideFx(state);
    hideFace(state);
    state.art.classList.remove("react");
    state.art.innerHTML = "";
    state.live.textContent = "";
    state.root.classList.remove("busy");
    poseRest(state, true);
  }

  window.CardFlip = { play: play, reset: reset };

  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "visible" && actx && actx.state === "suspended") actx.resume();
  });
})();
