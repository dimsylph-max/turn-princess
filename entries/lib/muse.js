// Muse案 — entries/muse.html から抜き出したゲーム組み込み用（デモ画面は除く）。元を直したら作り直す
(function(){var s=document.createElement('style');s.textContent="  .cf-root { position: absolute; inset: 0; perspective: 950px; overflow: hidden; }\n  .cf-canvas { position: absolute; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 6; }\n  .cf-pos {\n    position: absolute; left: 50%; bottom: 9%;\n    width: min(56%, 225px); aspect-ratio: 5 / 7;\n    transform: translateX(-50%); z-index: 4;\n  }\n  .cf-deck { position: absolute; left: 50%; bottom: 9%; width: min(56%, 225px); aspect-ratio: 5 / 7; transform: translateX(-50%); z-index: 2; }\n  .cf-deckcard {\n    position: absolute; inset: 0; border-radius: 14px;\n    background: repeating-linear-gradient(45deg, #fff8e6 0 14px, #fdf3d8 14px 28px);\n    border: 3px solid #c9a94f; box-shadow: 0 6px 16px rgba(91,74,47,.25);\n  }\n  .cf-deckcard.d1 { transform: translate(5px, 5px); opacity: .75; }\n  .cf-deckcard.d2 { transform: translate(10px, 10px); opacity: .5; }\n  .cf-shadow {\n    position: absolute; left: 50%; bottom: 6.5%; width: min(50%, 200px); height: 22px;\n    transform: translateX(-50%); border-radius: 50%;\n    background: radial-gradient(50% 50% at 50% 50%, rgba(90,65,25,.4), rgba(90,65,25,0) 70%);\n    z-index: 1;\n  }\n  .cf-float { width: 100%; height: 100%; will-change: transform; }\n  .cf-flip { width: 100%; height: 100%; position: relative; transform-style: preserve-3d; will-change: transform; }\n  .cf-face {\n    position: absolute; inset: 0; border-radius: 14px; overflow: hidden;\n    backface-visibility: hidden; -webkit-backface-visibility: hidden;\n    box-shadow: 0 10px 26px rgba(91,74,47,.28);\n    background: #fff8e6;\n  }\n  .cf-face svg { width: 100%; height: 100%; display: block; }\n  .cf-front { transform: rotateY(180deg); }\n  .cf-facechar { transform-box: fill-box; transform-origin: center; }\n  .cf-orb {\n    position: absolute; width: 30px; height: 30px; border-radius: 50%;\n    left: 50%; bottom: 52%; margin-left: -15px; z-index: 5; opacity: 0; pointer-events: none;\n    background: radial-gradient(circle, #fffbe9 0%, #ffe98a 35%, rgba(255,210,80,.55) 60%, rgba(255,210,80,0) 72%);\n    filter: blur(.4px);\n  }\n  .cf-glow { animation: cfGlowPulse .55s ease-in-out; }\n  @keyframes cfGlowPulse {\n    0% { filter: brightness(1); }\n    40% { filter: brightness(1.22) drop-shadow(0 0 18px rgba(255,214,90,.95)); }\n    100% { filter: brightness(1); }\n  }";document.head.appendChild(s);})();
(function(){
'use strict';
/* =====================================================================
   CardFlip — 坊主めくり「魔法で目覚めて宙に浮いてめくれる」アニメーション
   使い方:
     await CardFlip.play(container, { result:'hime'|'bouzu'|'normal', pattern:'A'|'B'|'C'|'D'|'E'|'random' });
     CardFlip.reset(container);
   ===================================================================== */
window.CardFlip = (() => {

  /* ---------- SVGアート（コードで描画・外部画像なし） ---------- */
  let uidSeq = 0;

  function backSVG(uid) {
    return `
    <svg viewBox="0 0 200 280" xmlns="http://www.w3.org/2000/svg" aria-label="カードの裏">
      <defs>
        <linearGradient id="cbg${uid}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#fff9ea"/><stop offset="1" stop-color="#f6e9c9"/>
        </linearGradient>
        <radialGradient id="cgl${uid}" cx="0.5" cy="0.42" r="0.55">
          <stop offset="0" stop-color="#fff3c4" stop-opacity=".85"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect x="0" y="0" width="200" height="280" fill="url(#cbg${uid})"/>
      <rect x="0" y="0" width="200" height="280" fill="url(#cgl${uid})"/>
      <g fill="#e8d193" opacity=".5">
        <path d="M100 22 l7 10 -7 10 -7 -10 Z"/><path d="M100 238 l7 10 -7 10 -7 -10 Z"/>
        <path d="M22 140 l6 9 -6 9 -6 -9 Z"/><path d="M178 140 l6 9 -6 9 -6 -9 Z"/>
      </g>
      <rect x="7" y="7" width="186" height="266" rx="13" fill="none" stroke="#c9a227" stroke-width="3"/>
      <rect x="15" y="15" width="170" height="250" rx="9" fill="none" stroke="#dcbc60" stroke-width="1.4"/>
      <g fill="none" stroke="#c9a227" stroke-width="1.6" opacity=".85">
        <path d="M15 34 q0 -19 19 -19"/><path d="M185 34 q0 -19 -19 -19"/>
        <path d="M15 246 q0 19 19 19"/><path d="M185 246 q0 19 -19 19"/>
      </g>
      <!-- 中央のバラの紋章（顔が生まれる場所） -->
      <g transform="translate(100,118)">
        <circle r="41" fill="#fdf6da" stroke="#dcbc60" stroke-width="1.4"/>
        <g>
          <path d="M0 -17 C 9 -12, 10 -2, 0 2 C -10 -2, -9 -12, 0 -17 Z" fill="#e58aa0"/>
          <path d="M15 -6 C 12 3, 4 7, -2 3 C 0 -6, 7 -10, 15 -6 Z" fill="#d96a86"/>
          <path d="M-15 -6 C -7 -10, 0 -6, 2 3 C -4 7, -12 3, -15 -6 Z" fill="#d96a86"/>
          <circle r="4.6" fill="#c24d68"/>
          <path d="M-16 12 q7 6 15 3 q-8 7 -16 1 Z" fill="#7fae6d"/>
          <path d="M16 12 q-7 6 -15 3 q8 7 16 1 Z" fill="#7fae6d"/>
        </g>
      </g>
      <!-- 裏面の顔（魔法で生まれる） -->
      <g class="cf-facechar" opacity="0">
        <g transform="translate(100,116)">
          <ellipse cx="-35" cy="17" rx="9.5" ry="6" fill="#f4a9b8" opacity=".85"/>
          <ellipse cx="35" cy="17" rx="9.5" ry="6" fill="#f4a9b8" opacity=".85"/>
          <g class="browL"><path d="M-29 -19 Q-20 -24 -11 -19" fill="none" stroke="#7a5c33" stroke-width="2.6" stroke-linecap="round"/></g>
          <g class="browR"><path d="M11 -19 Q20 -24 29 -19" fill="none" stroke="#7a5c33" stroke-width="2.6" stroke-linecap="round"/></g>
          <g class="eyeOpenL"><ellipse cx="-20" cy="0" rx="6.8" ry="9" fill="#43301d"/><circle cx="-22.2" cy="-3.2" r="2.2" fill="#fff"/></g>
          <g class="eyeOpenR"><ellipse cx="20" cy="0" rx="6.8" ry="9" fill="#43301d"/><circle cx="17.8" cy="-3.2" r="2.2" fill="#fff"/></g>
          <g class="eyeShutL" style="display:none"><path d="M-28 0 Q-20 7 -12 0" fill="none" stroke="#43301d" stroke-width="2.8" stroke-linecap="round"/></g>
          <g class="eyeShutR" style="display:none"><path d="M12 0 Q20 7 28 0" fill="none" stroke="#43301d" stroke-width="2.8" stroke-linecap="round"/></g>
          <g class="eyeHappyL" style="display:none"><path d="M-28 2 Q-20 -8 -12 2" fill="none" stroke="#43301d" stroke-width="2.8" stroke-linecap="round"/></g>
          <g class="eyeHappyR" style="display:none"><path d="M12 2 Q20 -8 28 2" fill="none" stroke="#43301d" stroke-width="2.8" stroke-linecap="round"/></g>
          <g class="eyeXL" style="display:none" stroke="#43301d" stroke-width="2.8" stroke-linecap="round"><path d="M-27 -7 L-13 7 M-13 -7 L-27 7" fill="none"/></g>
          <g class="eyeXR" style="display:none" stroke="#43301d" stroke-width="2.8" stroke-linecap="round"><path d="M13 -7 L27 7 M27 -7 L13 7" fill="none"/></g>
          <path class="mouthLine" d="M-11 12 Q0 21 11 12" fill="none" stroke="#7a4636" stroke-width="3" stroke-linecap="round"/>
          <path class="mouthOpen" style="display:none" d="M-13 10 Q0 26 13 10 Q0 15 -13 10 Z" fill="#8a4a3a"/>
          <circle class="mouthO" style="display:none" cx="0" cy="15" r="5.2" fill="#8a4a3a"/>
          <path class="mouthWave" style="display:none" d="M-11 15 Q-5.5 10 0 15 Q5.5 20 11 15" fill="none" stroke="#7a4636" stroke-width="2.8" stroke-linecap="round"/>
        </g>
        <!-- 小さな蝶ネクタイ（召使い風） -->
        <g transform="translate(100,196)">
          <path d="M0 0 L-17 -9 L-17 9 Z" fill="#2b6fd6"/><path d="M0 0 L17 -9 L17 9 Z" fill="#2b6fd6"/>
          <circle r="4.6" fill="#1f56ad"/>
        </g>
      </g>
      <g fill="#c9a227"><path d="M100 252 l3.4 6.8 6.8 3.4 -6.8 3.4 -3.4 6.8 -3.4 -6.8 -6.8 -3.4 6.8 -3.4 Z"/></g>
    </svg>`;
  }

  function frameSVG(uid, inner) {
    return `
    <svg viewBox="0 0 200 280" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="fbg${uid}" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#fff9ea"/><stop offset="1" stop-color="#f6e9c9"/>
        </linearGradient>
      </defs>
      <rect x="0" y="0" width="200" height="280" fill="url(#fbg${uid})"/>
      ${inner}
      <rect x="7" y="7" width="186" height="266" rx="13" fill="none" stroke="#c9a227" stroke-width="3"/>
      <rect x="15" y="15" width="170" height="250" rx="9" fill="none" stroke="#dcbc60" stroke-width="1.4"/>
    </svg>`;
  }

  function frontHime(uid) {
    return frameSVG(uid, `
      <circle cx="100" cy="128" r="72" fill="#ffe9a8" opacity=".55"/>
      <g fill="#f2c230">
        <path d="M34 52 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3 Z"/>
        <path d="M166 66 l2.4 5.6 5.6 2.4 -5.6 2.4 -2.4 5.6 -2.4 -5.6 -5.6 -2.4 5.6 -2.4 Z"/>
        <path d="M156 196 l2.4 5.6 5.6 2.4 -5.6 2.4 -2.4 5.6 -2.4 -5.6 -5.6 -2.4 5.6 -2.4 Z"/>
      </g>
      <!-- ドレス -->
      <path d="M100 148 L62 240 Q100 254 138 240 Z" fill="#f0718c"/>
      <path d="M62 240 Q74 228 84 240 Q94 228 104 240 Q114 228 124 240 Q132 230 138 240 Q100 254 62 240 Z" fill="#f7a8bc"/>
      <path d="M84 158 Q100 168 116 158 L112 178 Q100 184 88 178 Z" fill="#fff3f6"/>
      <!-- 腕 -->
      <path d="M70 168 Q52 184 48 200" fill="none" stroke="#ffd9b8" stroke-width="9" stroke-linecap="round"/>
      <path d="M130 168 Q148 184 152 200" fill="none" stroke="#ffd9b8" stroke-width="9" stroke-linecap="round"/>
      <!-- 顔 -->
      <circle cx="100" cy="106" r="31" fill="#ffe3d0"/>
      <path d="M68 108 Q62 58 100 56 Q138 58 132 108 Q134 82 120 74 Q100 88 80 74 Q66 82 68 108 Z" fill="#8a5a3b"/>
      <path d="M66 100 q-4 34 4 46 l10 -2 q-6 -22 -4 -42 Z" fill="#8a5a3b"/>
      <path d="M134 100 q4 34 -4 46 l-10 -2 q6 -22 4 -42 Z" fill="#8a5a3b"/>
      <ellipse cx="-24" cy="0" rx="0" ry="0" fill="none"/>
      <ellipse cx="84" cy="114" rx="6.5" ry="4.2" fill="#f4a9b8"/>
      <ellipse cx="116" cy="114" rx="6.5" ry="4.2" fill="#f4a9b8"/>
      <path d="M84 104 Q89 99 94 104" fill="none" stroke="#43301d" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M106 104 Q111 99 116 104" fill="none" stroke="#43301d" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M93 118 Q100 125 107 118" fill="none" stroke="#b3543e" stroke-width="2.6" stroke-linecap="round"/>
      <!-- かんむり -->
      <path d="M76 62 L82 38 L93 52 L100 32 L107 52 L118 38 L124 62 Z" fill="#f2c230" stroke="#c9a227" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="100" cy="52" r="3.6" fill="#e23b2e"/><circle cx="85" cy="55" r="2.6" fill="#2b6fd6"/><circle cx="115" cy="55" r="2.6" fill="#2b6fd6"/>
    `);
  }

  function frontBouzu(uid) {
    return frameSVG(uid, `
      <circle cx="100" cy="126" r="70" fill="#e9e4d2" opacity=".6"/>
      <!-- 法衣 -->
      <path d="M100 146 Q56 156 52 240 Q100 252 148 240 Q144 156 100 146 Z" fill="#8d99ae"/>
      <path d="M84 150 L100 178 L116 150 L108 146 L100 158 L92 146 Z" fill="#6e7a8f"/>
      <g fill="#6b4a2f">${Array.from({length:7},(_,i)=>{const a=Math.PI*(0.18+0.11*i);return `<circle cx="${100+Math.cos(a)*30}" cy="${168+Math.sin(a)*26}" r="3.4"/>`;}).join('')}</g>
      <!-- 木魚 -->
      <ellipse cx="100" cy="212" rx="27" ry="17" fill="#b5713f"/>
      <path d="M78 208 Q100 216 122 208" fill="none" stroke="#7d4c22" stroke-width="3"/>
      <path d="M126 190 L142 172" stroke="#7d4c22" stroke-width="4" stroke-linecap="round"/>
      <circle cx="145" cy="169" r="6" fill="#8a5a3b"/>
      <!-- 頭 -->
      <circle cx="63" cy="106" r="8.5" fill="#ffd9b8"/><circle cx="137" cy="106" r="8.5" fill="#ffd9b8"/>
      <circle cx="100" cy="102" r="35" fill="#ffd9b8"/>
      <circle cx="100" cy="72" r="3" fill="#d9a066"/>
      <path d="M78 96 Q84 91 90 96" fill="none" stroke="#43301d" stroke-width="2.6" stroke-linecap="round"/>
      <path d="M110 96 Q116 91 122 96" fill="none" stroke="#43301d" stroke-width="2.6" stroke-linecap="round"/>
      <circle cx="100" cy="106" r="2.2" fill="#e0aa7e"/>
      <path d="M90 120 Q100 128 110 120" fill="none" stroke="#b3543e" stroke-width="2.6" stroke-linecap="round"/>
      <ellipse cx="76" cy="114" rx="6.5" ry="4.2" fill="#f4a9b8" opacity=".8"/>
      <ellipse cx="124" cy="114" rx="6.5" ry="4.2" fill="#f4a9b8" opacity=".8"/>
      <!-- 汗マーク（ずっこけ時に出す） -->
      <g class="cf-sweat" opacity="0"><path d="M150 62 q7 11 0 16 q-7 -5 0 -16 Z" fill="#7cc4e8"/></g>
    `);
  }

  const NORMAL_VARIANTS = [
    (uid) => frameSVG(uid, `
      <path d="M100 246 Q96 190 100 148" fill="none" stroke="#6da557" stroke-width="6" stroke-linecap="round"/>
      <path d="M100 208 Q76 200 68 178 Q92 182 100 196 Z" fill="#7fae6d"/>
      <path d="M100 192 Q124 184 132 162 Q108 166 100 180 Z" fill="#7fae6d"/>
      <g transform="translate(100,112)">
        ${[0,60,120,180,240,300].map(a=>`<ellipse cx="0" cy="-30" rx="15" ry="24" fill="#f49ec0" transform="rotate(${a})"/>`).join('')}
        <circle r="21" fill="#f7c948"/>
        <circle cx="-7" cy="-2" r="2.8" fill="#43301d"/><circle cx="7" cy="-2" r="2.8" fill="#43301d"/>
        <path d="M-6 6 Q0 11 6 6" fill="none" stroke="#b3543e" stroke-width="2.4" stroke-linecap="round"/>
        <ellipse cx="-13" cy="4" rx="4.6" ry="3" fill="#f4a9b8"/><ellipse cx="13" cy="4" rx="4.6" ry="3" fill="#f4a9b8"/>
      </g>`),
    (uid) => frameSVG(uid, `
      <g transform="translate(100,138)">
        <path d="M-26 -52 Q-34 -104 -14 -112 Q2 -104 -4 -54 Z" fill="#fdfdf8" stroke="#ddd6c4" stroke-width="2"/>
        <path d="M26 -52 Q40 -96 58 -92 Q66 -74 34 -48 Z" fill="#fdfdf8" stroke="#ddd6c4" stroke-width="2"/>
        <path d="M-22 -66 Q-26 -92 -16 -98" fill="none" stroke="#f4a9b8" stroke-width="6" stroke-linecap="round"/>
        <path d="M34 -66 Q46 -84 54 -84" fill="none" stroke="#f4a9b8" stroke-width="6" stroke-linecap="round"/>
        <ellipse rx="47" ry="43" fill="#fdfdf8" stroke="#ddd6c4" stroke-width="2"/>
        <circle cx="-16" cy="-4" r="4" fill="#43301d"/><circle cx="16" cy="-4" r="4" fill="#43301d"/>
        <circle cx="-17.6" cy="-5.6" r="1.4" fill="#fff"/><circle cx="14.4" cy="-5.6" r="1.4" fill="#fff"/>
        <ellipse cx="0" cy="7" rx="5" ry="3.8" fill="#f49ec0"/>
        <path d="M-8 16 Q0 22 8 16" fill="none" stroke="#b3543e" stroke-width="2.4" stroke-linecap="round"/>
        <ellipse cx="-30" cy="8" rx="7" ry="4.4" fill="#f4a9b8"/><ellipse cx="30" cy="8" rx="7" ry="4.4" fill="#f4a9b8"/>
      </g>`),
    (uid) => frameSVG(uid, `
      <g transform="translate(100,140)">
        <circle cx="-36" cy="-36" r="15" fill="#b98a5e"/><circle cx="-36" cy="-36" r="7.5" fill="#e8c39a"/>
        <circle cx="36" cy="-36" r="15" fill="#b98a5e"/><circle cx="36" cy="-36" r="7.5" fill="#e8c39a"/>
        <ellipse rx="49" ry="45" fill="#c99a68"/>
        <ellipse cx="0" cy="12" rx="19" ry="14.5" fill="#f0d7b4"/>
        <ellipse cx="0" cy="5" rx="6" ry="4.4" fill="#7a4a2e"/>
        <path d="M0 9 L0 13 M0 13 Q-6 18 -11 14 M0 13 Q6 18 11 14" fill="none" stroke="#7a4a2e" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="-19" cy="-10" r="4.2" fill="#43301d"/><circle cx="19" cy="-10" r="4.2" fill="#43301d"/>
        <circle cx="-20.6" cy="-11.6" r="1.5" fill="#fff"/><circle cx="17.4" cy="-11.6" r="1.5" fill="#fff"/>
        <ellipse cx="-33" cy="6" rx="7" ry="4.4" fill="#f4a9b8" opacity=".85"/><ellipse cx="33" cy="6" rx="7" ry="4.4" fill="#f4a9b8" opacity=".85"/>
      </g>`),
    (uid) => frameSVG(uid, `
      <g transform="translate(100,142)">
        <path d="M0 -58 Q4 -72 -6 -80 M0 -58 Q10 -68 20 -64" fill="none" stroke="#6da557" stroke-width="4.5" stroke-linecap="round"/>
        <path d="M-6 -80 Q-18 -76 -16 -64 Q-4 -64 -6 -80 Z" fill="#7fae6d"/>
        <ellipse rx="45" ry="42" fill="#f7cf4a"/>
        <path d="M-44 2 Q-62 -6 -58 -20 Q-44 -18 -40 -6 Z" fill="#eda93c"/>
        <path d="M44 2 Q62 -6 58 -20 Q44 -18 40 -6 Z" fill="#eda93c"/>
        <circle cx="-15" cy="-8" r="4" fill="#43301d"/><circle cx="15" cy="-8" r="4" fill="#43301d"/>
        <circle cx="-16.6" cy="-9.6" r="1.4" fill="#fff"/><circle cx="13.4" cy="-9.6" r="1.4" fill="#fff"/>
        <path d="M0 0 L-7 6 L7 6 Z" fill="#ef8f3c"/>
        <ellipse cx="-27" cy="4" rx="6.6" ry="4" fill="#f4a9b8"/><ellipse cx="27" cy="4" rx="6.6" ry="4" fill="#f4a9b8"/>
        <path d="M-30 34 h60" stroke="#eda93c" stroke-width="4" stroke-linecap="round"/>
      </g>`),
  ];

  /* ---------- 状態管理 ---------- */
  const states = new WeakMap();

  function build(container) {
    const uid = ++uidSeq;
    container.innerHTML = '';
    const root = document.createElement('div');
    root.className = 'cf-root';
    root.innerHTML = `
      <div class="cf-shadow"></div>
      <div class="cf-deck"><div class="cf-deckcard d2"></div><div class="cf-deckcard d1"></div></div>
      <div class="cf-orb"></div>
      <div class="cf-pos"><div class="cf-float"><div class="cf-flip">
        <div class="cf-face cf-back">${backSVG(uid)}</div>
        <div class="cf-face cf-front"></div>
      </div></div></div>
      <canvas class="cf-canvas"></canvas>`;
    container.appendChild(root);
    const st = {
      uid, root, playing: false, revealed: false, promise: null,
      timers: [], particles: [], raf: 0,
      float: root.querySelector('.cf-float'),
      flip: root.querySelector('.cf-flip'),
      back: root.querySelector('.cf-back'),
      front: root.querySelector('.cf-front'),
      face: root.querySelector('.cf-facechar'),
      orb: root.querySelector('.cf-orb'),
      shadow: root.querySelector('.cf-shadow'),
      canvas: root.querySelector('.cf-canvas'),
      audio: null,
    };
    states.set(container, st);
    return st;
  }

  function state(container) {
    return states.get(container) || build(container);
  }

  function later(st, fn, ms) {
    const id = setTimeout(fn, ms);
    st.timers.push(id);
    return id;
  }
  function clearTimers(st) { st.timers.forEach(clearTimeout); st.timers = []; }
  function wait(st, ms) { return new Promise(res => later(st, res, ms)); }

  function animate(el, keyframes, options) {
    const a = el.animate(keyframes, options);
    return a.finished.catch(() => {});
  }

  /* ---------- 顔の表情 ---------- */
  function setExpr(st, name) {
    const f = st.face;
    if (!f) return;
    const show = (cls, on) => { const e = f.querySelector('.' + cls); if (e) e.style.display = on ? '' : 'none'; };
    const all = ['eyeOpenL','eyeOpenR','eyeShutL','eyeShutR','eyeHappyL','eyeHappyR','eyeXL','eyeXR','mouthLine','mouthOpen','mouthO','mouthWave'];
    all.forEach(c => show(c, false));
    const brow = (dy) => {
      const bl = f.querySelector('.browL'), br = f.querySelector('.browR');
      if (bl) bl.setAttribute('transform', `translate(0,${dy})`);
      if (br) br.setAttribute('transform', `translate(0,${dy})`);
    };
    brow(0);
    switch (name) {
      case 'sleep': show('eyeShutL',1); show('eyeShutR',1); show('mouthLine',1); break;
      case 'awake': show('eyeOpenL',1); show('eyeOpenR',1); show('mouthLine',1); break;
      case 'surprise': show('eyeOpenL',1); show('eyeOpenR',1); show('mouthO',1); brow(-4); break;
      case 'grin': show('eyeHappyL',1); show('eyeHappyR',1); show('mouthOpen',1); break;
      case 'wink': show('eyeOpenL',1); show('eyeShutR',1); show('mouthLine',1); break;
      case 'panic': show('eyeOpenL',1); show('eyeOpenR',1); show('mouthWave',1); brow(-5); break;
      case 'dizzy': show('eyeXL',1); show('eyeXR',1); show('mouthWave',1); break;
      default: show('eyeOpenL',1); show('eyeOpenR',1); show('mouthLine',1);
    }
  }

  function blink(st) {
    if (!st.face || st.face.style.opacity === '0') return;
    const l = st.face.querySelector('.eyeOpenL ellipse'), r = st.face.querySelector('.eyeOpenR ellipse');
    if (!l || !r || l.closest('g').style.display === 'none') return;
    l.setAttribute('ry', '1'); r.setAttribute('ry', '1');
    later(st, () => { l.setAttribute('ry', '9'); r.setAttribute('ry', '9'); }, 130);
  }

  /* ---------- パーティクル（Canvas） ---------- */
  function sizeCanvas(st) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = st.root.clientWidth, h = st.root.clientHeight;
    st.canvas.width = w * dpr; st.canvas.height = h * dpr;
    st.ctx = st.canvas.getContext('2d');
    st.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    st.W = w; st.H = h;
  }

  function particleLoop(st) {
    if (st.raf) return;
    const tick = () => {
      const ctx = st.ctx;
      if (!ctx) { st.raf = 0; return; }
      ctx.clearRect(0, 0, st.W, st.H);
      const now = performance.now();
      st.particles = st.particles.filter(p => now - p.born < p.life);
      for (const p of st.particles) {
        const t = (now - p.born) / p.life;
        if (p.kind === 'gather') {
          const e = 1 - Math.pow(1 - t, 2);
          p.x = p.sx + (p.tx - p.sx) * e;
          p.y = p.sy + (p.ty - p.sy) * e;
          p.alpha = t > .8 ? 1 - (t - .8) / .2 : 1;
        } else {
          p.vy += (p.grav || 0);
          p.x += p.vx; p.y += p.vy;
          p.rot += p.vr || 0;
          p.alpha = t > .65 ? 1 - (t - .65) / .35 : 1;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(p.alpha, 0);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot || 0);
        if (p.kind === 'confetti') {
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * .66);
        } else {
          const s = p.size * (0.7 + 0.3 * Math.sin(now / 90 + p.phase));
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.moveTo(0, -s); ctx.quadraticCurveTo(0, 0, s, 0); ctx.quadraticCurveTo(0, 0, 0, s);
          ctx.quadraticCurveTo(0, 0, -s, 0); ctx.quadraticCurveTo(0, 0, 0, -s);
          ctx.fill();
        }
        ctx.restore();
      }
      if (st.particles.length) { st.raf = requestAnimationFrame(tick); }
      else { ctx.clearRect(0, 0, st.W, st.H); st.raf = 0; }
    };
    st.raf = requestAnimationFrame(tick);
  }

  function cardCenter(st) {
    const r = st.float.getBoundingClientRect(), base = st.root.getBoundingClientRect();
    return { x: r.left - base.left + r.width / 2, y: r.top - base.top + r.height / 2, w: r.width, h: r.height };
  }

  function gatherSparkles(st) {
    sizeCanvas(st);
    const c = cardCenter(st);
    for (let i = 0; i < 26; i++) {
      const a = (Math.PI * 2 * i) / 26 + Math.random() * .3;
      const rad = c.w * (0.75 + Math.random() * 0.45);
      st.particles.push({
        kind: 'gather', sx: c.x + Math.cos(a) * rad, sy: c.y + Math.sin(a) * rad * 1.25,
        tx: c.x + (Math.random() - .5) * 20, ty: c.y - c.h * .18,
        born: performance.now(), life: 520 + Math.random() * 120,
        size: 4.5 + Math.random() * 4, color: Math.random() < .75 ? '#f2c230' : '#fff3b0',
        rot: Math.random() * 3, alpha: 1, phase: Math.random() * 6,
      });
    }
    particleLoop(st);
  }

  function burst(st, confetti) {
    sizeCanvas(st);
    const c = cardCenter(st);
    const colors = ['#e23b2e', '#2b6fd6', '#f2c200'];
    const n = confetti ? 22 : 14;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, sp = 1.4 + Math.random() * 2.6;
      st.particles.push({
        kind: confetti ? 'confetti' : 'spark',
        x: c.x, y: c.y - 10, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1.6,
        grav: confetti ? .055 : .03, born: performance.now(), life: 750 + Math.random() * 450,
        size: confetti ? 7 + Math.random() * 5 : 4 + Math.random() * 4.5,
        color: confetti ? colors[i % 3] : (Math.random() < .7 ? '#f2c230' : '#fff3b0'),
        rot: Math.random() * 3, vr: (Math.random() - .5) * .3, alpha: 1, phase: Math.random() * 6,
      });
    }
    particleLoop(st);
  }

  /* ---------- 音（Web Audio・任意） ---------- */
  function audio(st) {
    if (!st.audio) {
      try {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return null;
        const ctx = new Ctx();
        const master = ctx.createGain(); master.gain.value = 0.14; master.connect(ctx.destination);
        st.audio = { ctx, master };
      } catch (e) { return null; }
    }
    if (st.audio.ctx.state === 'suspended') st.audio.ctx.resume();
    return st.audio;
  }
  function tone(st, { f = 440, t = 0, d = .15, type = 'sine', g = .5, slide = 0 }) {
    const a = audio(st); if (!a) return;
    const { ctx, master } = a;
    const o = ctx.createOscillator(), gn = ctx.createGain();
    const start = ctx.currentTime + t;
    o.type = type; o.frequency.setValueAtTime(f, start);
    if (slide) o.frequency.exponentialRampToValueAtTime(slide, start + d);
    gn.gain.setValueAtTime(0, start);
    gn.gain.linearRampToValueAtTime(g, start + .012);
    gn.gain.exponentialRampToValueAtTime(.001, start + d);
    o.connect(gn); gn.connect(master);
    o.start(start); o.stop(start + d + .05);
  }
  const sndMagic = (st) => { [880, 1174, 1568].forEach((f, i) => tone(st, { f, t: i * .06, d: .22, type: 'triangle', g: .32 })); tone(st, { f: 2093, t: .16, d: .3, g: .1 }); };
  const sndPop = (st) => tone(st, { f: 480, slide: 920, d: .1, g: .4 });
  const sndFanfare = (st) => { [523, 659, 784, 1046].forEach((f, i) => tone(st, { f, t: i * .085, d: i === 3 ? .34 : .16, type: 'triangle', g: .4 })); };
  const sndBell = (st) => {
    const a = audio(st); if (!a) return;
    const { ctx, master } = a; const base = 330;
    [[1, .5], [2.02, .22], [2.74, .18], [3.76, .08], [5.4, .04]].forEach(([m, g]) => {
      const o = ctx.createOscillator(), gn = ctx.createGain();
      o.type = 'sine'; o.frequency.value = base * m;
      gn.gain.setValueAtTime(g, ctx.currentTime);
      gn.gain.exponentialRampToValueAtTime(.001, ctx.currentTime + 1.5);
      o.connect(gn); gn.connect(master); o.start(); o.stop(ctx.currentTime + 1.6);
    });
  };

  /* ---------- 浮き上がりパターン ---------- */
  function risePx(st) { return Math.max(90, st.root.clientHeight * 0.30); }

  function flipAnim(st, totalDeg, dur) {
    return animate(st.flip,
      [{ transform: 'rotateY(0deg)' }, { transform: `rotateY(${totalDeg}deg)` }],
      { duration: dur, easing: 'cubic-bezier(.4,.05,.3,1)', fill: 'forwards' })
      .then(() => { st.flip.style.transform = `rotateY(${totalDeg}deg)`; });
  }

  function shadowAnim(st, dur, dip) {
    return animate(st.shadow,
      [{ transform: 'translateX(-50%) scale(1)', opacity: .9 },
       { transform: `translateX(-50%) scale(${dip || .68})`, opacity: .45, offset: .55 },
       { transform: 'translateX(-50%) scale(.8)', opacity: .6 }],
      { duration: dur, easing: 'ease-out', fill: 'forwards' });
  }

  const patterns = {
    /* A：まっすぐ優雅に */
    async A(st) {
      const r = risePx(st);
      shadowAnim(st, 1500);
      await animate(st.float,
        [{ transform: 'translateY(0) rotate(0deg)' },
         { transform: `translateY(${-r * .55}px) rotate(-1.6deg)`, offset: .5 },
         { transform: `translateY(${-r}px) rotate(0deg)` }],
        { duration: 880, easing: 'cubic-bezier(.25,.7,.3,1)', fill: 'forwards' });
      st.float.style.transform = `translateY(${-r}px)`;
      await flipAnim(st, 180, 520);
    },
    /* B：くるくる踊りながら */
    async B(st) {
      const r = risePx(st);
      shadowAnim(st, 1700);
      const f = animate(st.float,
        [{ transform: 'translateY(0) rotate(0deg)' },
         { transform: `translateY(${-r * .35}px) rotate(-11deg)`, offset: .3 },
         { transform: `translateY(${-r * .7}px) rotate(10deg)`, offset: .6 },
         { transform: `translateY(${-r}px) rotate(-3deg)`, offset: .85 },
         { transform: `translateY(${-r}px) rotate(0deg)` }],
        { duration: 1150, easing: 'ease-in-out', fill: 'forwards' });
      await wait(st, 260);
      await Promise.all([f, flipAnim(st, 540, 980)]);
      st.float.style.transform = `translateY(${-r}px)`;
    },
    /* C：魔法だけ先に上がり、札が慌てて追いかける */
    async C(st) {
      const r = risePx(st);
      const c = cardCenter(st);
      st.orb.style.left = '50%';
      setExpr(st, 'panic');
      const orbUp = animate(st.orb,
        [{ opacity: 0, transform: 'translateY(30px) scale(.6)' },
         { opacity: 1, transform: 'translateY(0) scale(1)', offset: .25 },
         { opacity: 1, transform: `translateY(${-r - 26}px) scale(1.1)` }],
        { duration: 520, easing: 'ease-out', fill: 'forwards' });
      await animate(st.float,
        [{ transform: 'translateY(0)' }, { transform: 'translateY(3px)' },
         { transform: 'translateY(0) translateX(-3px)' }, { transform: 'translateY(0) translateX(3px)' },
         { transform: 'translateY(0) translateX(-2px)' }, { transform: 'translateY(0)' }],
        { duration: 500, easing: 'linear' });
      await orbUp;
      sndPop(st);
      shadowAnim(st, 800);
      await animate(st.float,
        [{ transform: 'translateY(0) rotate(0deg)' },
         { transform: `translateY(${-r - 24}px) rotate(-4deg)`, offset: .62 },
         { transform: `translateY(${-r + 7}px) rotate(2deg)`, offset: .84 },
         { transform: `translateY(${-r}px) rotate(0deg)` }],
        { duration: 560, easing: 'cubic-bezier(.3,.8,.4,1)', fill: 'forwards' });
      st.float.style.transform = `translateY(${-r}px)`;
      st.orb.style.opacity = '0';
      burst(st, false);
      setExpr(st, 'grin');
      await flipAnim(st, 180, 500);
    },
    /* D：お辞儀してから浮く（召使い風） */
    async D(st) {
      const r = risePx(st);
      await animate(st.float,
        [{ transform: 'rotateX(0deg)', transformOrigin: '50% 100%' },
         { transform: 'rotateX(17deg)', transformOrigin: '50% 100%', offset: .45 },
         { transform: 'rotateX(17deg)', transformOrigin: '50% 100%', offset: .6 },
         { transform: 'rotateX(0deg)', transformOrigin: '50% 100%' }],
        { duration: 620, easing: 'ease-in-out' });
      shadowAnim(st, 1400);
      await animate(st.float,
        [{ transform: 'translateY(0) rotate(0deg)' },
         { transform: `translateY(${-r * .5}px) rotate(2.4deg)`, offset: .5 },
         { transform: `translateY(${-r}px) rotate(0deg)` }],
        { duration: 860, easing: 'cubic-bezier(.25,.7,.3,1)', fill: 'forwards' });
      st.float.style.transform = `translateY(${-r}px)`;
      await flipAnim(st, 180, 520);
    },
    /* E：勢い余って回りすぎ、目が回る */
    async E(st) {
      const r = risePx(st);
      shadowAnim(st, 1500);
      setExpr(st, 'surprise');
      const f = animate(st.float,
        [{ transform: 'translateY(0) rotate(0deg)' },
         { transform: `translateY(${-r - 12}px) rotate(3deg)`, offset: .55 },
         { transform: `translateY(${-r}px) rotate(0deg)` }],
        { duration: 900, easing: 'cubic-bezier(.2,.75,.3,1)', fill: 'forwards' });
      await wait(st, 120);
      setExpr(st, 'dizzy');
      await Promise.all([f, flipAnim(st, 900, 1050)]);
      st.float.style.transform = `translateY(${-r}px)`;
      await animate(st.float,
        [{ transform: `translateY(${-r}px) rotate(0deg)` },
         { transform: `translateY(${-r}px) rotate(5deg)`, offset: .3 },
         { transform: `translateY(${-r}px) rotate(-4deg)`, offset: .6 },
         { transform: `translateY(${-r}px) rotate(0deg)` }],
        { duration: 480, easing: 'ease-in-out', fill: 'forwards' });
      st.float.style.transform = `translateY(${-r}px)`;
    },
  };

  /* ---------- リアクション ---------- */
  async function reaction(st, result) {
    const r = risePx(st);
    if (result === 'hime') {
      sndFanfare(st);
      burst(st, true);
      await animate(st.float,
        [{ transform: `translateY(${-r}px) scale(1)` },
         { transform: `translateY(${-r - 16}px) scale(1.045)`, offset: .35 },
         { transform: `translateY(${-r}px) scale(1)`, offset: .6 },
         { transform: `translateY(${-r - 9}px) scale(1.02)`, offset: .8 },
         { transform: `translateY(${-r}px) scale(1)` }],
        { duration: 720, easing: 'ease-out', fill: 'forwards' });
      st.float.style.transform = `translateY(${-r}px)`;
    } else if (result === 'bouzu') {
      sndBell(st);
      const sweat = st.front.querySelector('.cf-sweat');
      if (sweat) sweat.setAttribute('opacity', '1');
      await animate(st.float,
        [{ transform: `translateY(${-r}px) rotate(0deg)` },
         { transform: `translateY(${-r + 4}px) rotate(-3deg)`, offset: .18 },
         { transform: `translateY(${-r + 26}px) rotate(17deg) scaleY(.93)`, offset: .42 },
         { transform: `translateY(${-r + 8}px) rotate(9deg) scaleY(1)`, offset: .68 },
         { transform: `translateY(${-r + 14}px) rotate(12deg)` }],
        { duration: 780, easing: 'cubic-bezier(.3,.7,.4,1)', fill: 'forwards' });
      st.float.style.transform = `translateY(${-r + 14}px) rotate(12deg)`;
      if (sweat) later(st, () => sweat.setAttribute('opacity', '0'), 1400);
    } else {
      sndPop(st);
      burst(st, false);
      await animate(st.float,
        [{ transform: `translateY(${-r}px)` },
         { transform: `translateY(${-r - 11}px)`, offset: .4 },
         { transform: `translateY(${-r}px)` }],
        { duration: 460, easing: 'ease-out', fill: 'forwards' });
      st.float.style.transform = `translateY(${-r}px)`;
    }
  }

  /* ---------- メイン ---------- */
  async function play(container, opts = {}) {
    const st = state(container);
    if (st.playing) return st.promise;
    if (st.revealed) reset(container);
    st.playing = true;
    st.promise = (async () => {
      try {
        const result = opts.result && opts.result !== 'random'
          ? opts.result
          : ['hime', 'bouzu', 'normal'][Math.floor(Math.random() * 3)];
        const names = Object.keys(patterns);
        const pattern = opts.pattern && opts.pattern !== 'random' && patterns[opts.pattern]
          ? opts.pattern
          : names[Math.floor(Math.random() * names.length)];

        /* 表の絵をセット */
        st.front.innerHTML = result === 'hime' ? frontHime(st.uid)
          : result === 'bouzu' ? frontBouzu(st.uid)
          : NORMAL_VARIANTS[Math.floor(Math.random() * NORMAL_VARIANTS.length)](st.uid);

        /* 1) 魔法がかかる */
        audio(st);
        gatherSparkles(st);
        st.back.classList.remove('cf-glow'); void st.back.offsetWidth; st.back.classList.add('cf-glow');
        sndMagic(st);
        await wait(st, 560);

        /* 2) 裏に顔が生まれる */
        setExpr(st, 'sleep');
        st.face.style.opacity = '1';
        await animate(st.face,
          [{ opacity: 0, transform: 'scale(.3)' }, { opacity: 1, transform: 'scale(1.12)', offset: .7 }, { opacity: 1, transform: 'scale(1)' }],
          { duration: 380, easing: 'cubic-bezier(.34,1.4,.64,1)', fill: 'forwards' });
        st.face.style.transform = 'scale(1)';
        setExpr(st, 'awake');
        blink(st);
        await wait(st, 300);
        blink(st);

        /* 3) 姫のときだけ、こっそりウインク（予告） */
        if (result === 'hime') {
          setExpr(st, 'wink');
          await wait(st, 380);
          setExpr(st, 'awake');
        }

        /* 4) 浮き上がって、空中でめくれる */
        await patterns[pattern](st);
        st.revealed = true;

        /* 5) 種類ごとのリアクション */
        await reaction(st, result);
      } finally {
        st.playing = false;
      }
    })();
    return st.promise;
  }

  function reset(container) {
    const st = state(container);
    clearTimers(st);
    [st.float, st.flip, st.face, st.orb, st.shadow].forEach(el => {
      if (el) el.getAnimations().forEach(a => a.cancel());
    });
    st.float.style.transform = '';
    st.flip.style.transform = '';
    st.shadow.style.transform = 'translateX(-50%) scale(1)';
    st.shadow.style.opacity = '.9';
    st.orb.style.opacity = '0';
    st.face.style.opacity = '0';
    st.face.style.transform = 'scale(.3)';
    setExpr(st, 'sleep');
    st.particles = [];
    if (st.ctx) st.ctx.clearRect(0, 0, st.W || 0, st.H || 0);
    st.playing = false;
    st.revealed = false;
    st.promise = null;
  }

  return { play, reset };
})();

})();
