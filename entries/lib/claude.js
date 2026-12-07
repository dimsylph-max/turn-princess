// Claude案 — ゲーム本体の「めくり演出」（2026-12-03 採用）。entries/claude.html から抜き出し、ゲーム用に手を入れたもの
// ゲーム用の追加：play の opts に geom（位置と大きさ）/ frontHTML（表の絵）/ speed（速さ）/ ingame（暗幕を半透明に）
//                CardFlip.backHTML()（裏の絵）・frontHTML(kind)（表の絵）・setMuted()（おとON/OFF）
/* =====================================================================
   CardFlip — 魔法で目を覚まして、浮いて、めくれる札
   使い方：
     CardFlip.play(container, { result: 'hime'|'bouzu'|'normal', pattern: 'A'|'B'|'C'|'D'|'random' }) → Promise
     CardFlip.reset(container)
   外部ライブラリなし。DOM＋CSS 3D＋インラインSVG＋Web Audio だけで描く。
   ===================================================================== */
(function () {
  'use strict';

  // ---------- 共通の絵の部品（グラデーション） ----------
  var DEFS =
    '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
      '<linearGradient id="cfPaper" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffbf1"/><stop offset=".6" stop-color="#fbefd2"/><stop offset="1" stop-color="#f1dcaa"/></linearGradient>' +
      '<linearGradient id="cfGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbe7a1"/><stop offset=".45" stop-color="#d7a63a"/><stop offset=".7" stop-color="#f5d882"/><stop offset="1" stop-color="#b8862a"/></linearGradient>' +
      '<radialGradient id="cfIris" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#a9c6ff"/><stop offset=".45" stop-color="#4a6fd6"/><stop offset="1" stop-color="#1c2a6e"/></radialGradient>' +
      '<radialGradient id="cfSkin" cx=".42" cy=".38" r=".7"><stop offset="0" stop-color="#fff1e4"/><stop offset=".7" stop-color="#fbd2b6"/><stop offset="1" stop-color="#eeb08e"/></radialGradient>' +
      '<radialGradient id="cfPinkBg" cx=".5" cy=".42" r=".7"><stop offset="0" stop-color="#fff6fa"/><stop offset="1" stop-color="#ffc7dc"/></radialGradient>' +
      '<radialGradient id="cfBlueBg" cx=".5" cy=".42" r=".7"><stop offset="0" stop-color="#f6f9fc"/><stop offset="1" stop-color="#c9d7ea"/></radialGradient>' +
      '<radialGradient id="cfMintBg" cx=".5" cy=".42" r=".7"><stop offset="0" stop-color="#f7fff9"/><stop offset="1" stop-color="#bfe8d0"/></radialGradient>' +
      '<radialGradient id="cfPeachBg" cx=".5" cy=".42" r=".7"><stop offset="0" stop-color="#fffaf3"/><stop offset="1" stop-color="#ffd9b8"/></radialGradient>' +
      '<radialGradient id="cfSkyBg" cx=".5" cy=".42" r=".7"><stop offset="0" stop-color="#fbfdff"/><stop offset="1" stop-color="#cfe3fb"/></radialGradient>' +
      '<linearGradient id="cfHair" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7c35c"/><stop offset="1" stop-color="#c47d24"/></linearGradient>' +
      '<linearGradient id="cfDress" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff9cc0"/><stop offset="1" stop-color="#d94d7c"/></linearGradient>' +
      '<linearGradient id="cfRobe" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f2a04f"/><stop offset="1" stop-color="#b75a1c"/></linearGradient>' +
      '<radialGradient id="cfHead" cx=".38" cy=".3" r=".75"><stop offset="0" stop-color="#fff0e2"/><stop offset=".65" stop-color="#f8c9a4"/><stop offset="1" stop-color="#e6a27a"/></radialGradient>' +
      '<radialGradient id="cfBird" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#fff7b8"/><stop offset=".7" stop-color="#ffd23a"/><stop offset="1" stop-color="#e7a815"/></radialGradient>' +
      '<radialGradient id="cfBunny" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#ffffff"/><stop offset=".75" stop-color="#f4eee9"/><stop offset="1" stop-color="#ddd2c8"/></radialGradient>' +
      '<radialGradient id="cfCap" cx=".4" cy=".3" r=".8"><stop offset="0" stop-color="#ff7d6e"/><stop offset=".7" stop-color="#e8382c"/><stop offset="1" stop-color="#b31f17"/></radialGradient>' +
      '<linearGradient id="cfStem" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f1e2c5"/><stop offset=".5" stop-color="#fff8ea"/><stop offset="1" stop-color="#e5d1aa"/></linearGradient>' +
      '<linearGradient id="cfBow" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7aa6f0"/><stop offset="1" stop-color="#3561c2"/></linearGradient>' +
      '<radialGradient id="cfGem" cx=".35" cy=".3" r=".7"><stop offset="0" stop-color="#ffd0d6"/><stop offset=".5" stop-color="#e8304a"/><stop offset="1" stop-color="#8a0f22"/></radialGradient>' +
      '<radialGradient id="cfGemB" cx=".35" cy=".3" r=".7"><stop offset="0" stop-color="#d6ecff"/><stop offset=".5" stop-color="#3b84e8"/><stop offset="1" stop-color="#173f8a"/></radialGradient>' +
    '</defs></svg>';

  var STAR = function (x, y, r, fill, op) {
    var s = r, t = r * 0.28;
    return '<path d="M' + x + ' ' + (y - s) + ' L' + (x + t) + ' ' + (y - t) + ' L' + (x + s) + ' ' + y + ' L' + (x + t) + ' ' + (y + t) + ' L' + x + ' ' + (y + s) + ' L' + (x - t) + ' ' + (y + t) + ' L' + (x - s) + ' ' + y + ' L' + (x - t) + ' ' + (y - t) + ' Z" fill="' + fill + '" opacity="' + (op == null ? 1 : op) + '"/>';
  };
  var CORNER = '<path d="M20 70 C20 40 40 20 70 20" fill="none" stroke="#c99a3a" stroke-width="2" stroke-linecap="round"/>' +
    '<path d="M30 52 C30 38 38 30 52 30" fill="none" stroke="#c99a3a" stroke-width="1.2" opacity=".6"/>' +
    '<path d="M34 34 c-7 0 -10 5 -8 9 c2 4 8 4 10 0 c1 -3 -2 -6 -5 -4" fill="none" stroke="#c99a3a" stroke-width="1.5"/>' +
    '<circle cx="78" cy="20" r="2.2" fill="#c99a3a"/><circle cx="20" cy="78" r="2.2" fill="#c99a3a"/>';
  function frame(inner, bg) {
    return '<svg viewBox="0 0 200 280" xmlns="http://www.w3.org/2000/svg">' +
      '<rect x="3" y="3" width="194" height="274" rx="18" fill="url(#cfPaper)"/>' +
      (bg ? '<rect x="14" y="14" width="172" height="252" rx="12" fill="url(#' + bg + ')"/>' : '') +
      inner +
      '<rect x="3" y="3" width="194" height="274" rx="18" fill="none" stroke="url(#cfGold)" stroke-width="5"/>' +
      '<rect x="12" y="12" width="176" height="256" rx="12" fill="none" stroke="#d7b35a" stroke-width="1.4" opacity=".8"/>' +
      '<g>' + CORNER + '</g><g transform="translate(200,0) scale(-1,1)">' + CORNER + '</g>' +
      '<g transform="translate(0,280) scale(1,-1)">' + CORNER + '</g><g transform="translate(200,280) scale(-1,-1)">' + CORNER + '</g>' +
      '</svg>';
  }

  // ---------- 裏面と顔 ----------
  function eyeOpen(cx, cy, dy) {
    dy = dy || 0;
    return '<g class="cf-eye"><ellipse cx="' + cx + '" cy="' + cy + '" rx="14" ry="17" fill="#fff" stroke="#7a5a32" stroke-width="1.6"/>' +
      '<circle cx="' + cx + '" cy="' + (cy + 2 + dy) + '" r="10" fill="url(#cfIris)"/>' +
      '<circle cx="' + cx + '" cy="' + (cy + 2 + dy) + '" r="4.6" fill="#0f173d"/>' +
      '<circle cx="' + (cx - 3.6) + '" cy="' + (cy - 3 + dy) + '" r="3.3" fill="#fff"/>' +
      '<circle cx="' + (cx + 3.4) + '" cy="' + (cy + 6 + dy) + '" r="1.5" fill="#fff" opacity=".9"/></g>';
  }
  function eyeBig(cx, cy) {
    return '<g class="cf-eye"><ellipse cx="' + cx + '" cy="' + cy + '" rx="16" ry="20" fill="#fff" stroke="#7a5a32" stroke-width="1.6"/>' +
      '<circle cx="' + cx + '" cy="' + cy + '" r="6.5" fill="url(#cfIris)"/><circle cx="' + cx + '" cy="' + cy + '" r="3" fill="#0f173d"/>' +
      '<circle cx="' + (cx - 2.4) + '" cy="' + (cy - 2.6) + '" r="2" fill="#fff"/></g>';
  }
  var L = 70, R = 130, EY = 128;
  var FACE =
    '<g class="cf-facegrp">' +
      '<ellipse cx="60" cy="156" rx="12" ry="7" fill="#ff9aa6" opacity=".55"/><ellipse cx="140" cy="156" rx="12" ry="7" fill="#ff9aa6" opacity=".55"/>' +
      '<g class="x-brow"><path d="M57 100 Q70 92 83 99" fill="none" stroke="#8a6a3a" stroke-width="3" stroke-linecap="round"/><path d="M117 99 Q130 92 143 100" fill="none" stroke="#8a6a3a" stroke-width="3" stroke-linecap="round"/></g>' +
      '<g class="x-browup" style="display:none"><path d="M57 92 Q70 82 83 90" fill="none" stroke="#8a6a3a" stroke-width="3" stroke-linecap="round"/><path d="M117 90 Q130 82 143 92" fill="none" stroke="#8a6a3a" stroke-width="3" stroke-linecap="round"/></g>' +
      '<g class="x-browworry" style="display:none"><path d="M58 96 Q70 96 82 90" fill="none" stroke="#8a6a3a" stroke-width="3" stroke-linecap="round"/><path d="M118 90 Q130 96 142 96" fill="none" stroke="#8a6a3a" stroke-width="3" stroke-linecap="round"/></g>' +
      '<g class="x-open" style="display:none">' + eyeOpen(L, EY) + eyeOpen(R, EY) + '</g>' +
      '<g class="x-up" style="display:none">' + eyeOpen(L, EY, -7) + eyeOpen(R, EY, -7) + '</g>' +
      '<g class="x-big" style="display:none">' + eyeBig(L, EY - 2) + eyeBig(R, EY - 2) + '</g>' +
      '<g class="x-closed"><path d="M56 128 Q70 136 84 128" fill="none" stroke="#6b4e2a" stroke-width="3.2" stroke-linecap="round"/><path d="M116 128 Q130 136 144 128" fill="none" stroke="#6b4e2a" stroke-width="3.2" stroke-linecap="round"/></g>' +
      '<g class="x-happy" style="display:none"><path d="M56 132 Q70 116 84 132" fill="none" stroke="#6b4e2a" stroke-width="3.6" stroke-linecap="round"/><path d="M116 132 Q130 116 144 132" fill="none" stroke="#6b4e2a" stroke-width="3.6" stroke-linecap="round"/></g>' +
      '<g class="x-wink" style="display:none">' + eyeOpen(L, EY) + '<path d="M116 130 Q130 118 144 130" fill="none" stroke="#6b4e2a" stroke-width="3.6" stroke-linecap="round"/>' + STAR(152, 112, 7, '#f4c430') + '</g>' +
      '<g class="x-dizzy" style="display:none"><path d="M60 120 l20 16 M80 120 l-20 16 M120 120 l20 16 M140 120 l-20 16" stroke="#6b4e2a" stroke-width="3.4" stroke-linecap="round"/></g>' +
      '<g class="x-msleep"><path d="M94 166 Q100 170 106 166" fill="none" stroke="#9a5a3a" stroke-width="2.6" stroke-linecap="round"/></g>' +
      '<g class="x-msmile" style="display:none"><path d="M84 162 Q100 176 116 162" fill="none" stroke="#8a3b2c" stroke-width="3.2" stroke-linecap="round"/></g>' +
      '<g class="x-mgrin" style="display:none"><path d="M82 160 Q100 186 118 160 Z" fill="#b8473a"/><path d="M90 172 Q100 180 110 172 Q100 168 90 172 Z" fill="#ff8f8a"/></g>' +
      '<g class="x-mo" style="display:none"><ellipse cx="100" cy="168" rx="7" ry="9" fill="#8a3326"/><ellipse cx="100" cy="172" rx="4" ry="3" fill="#ff8f8a"/></g>' +
      '<g class="x-mworry" style="display:none"><path d="M84 170 Q92 162 100 170 Q108 178 116 170" fill="none" stroke="#8a3b2c" stroke-width="3" stroke-linecap="round"/></g>' +
      '<g class="x-sweat" style="display:none"><path d="M156 86 Q148 102 156 108 Q164 102 156 86 Z" fill="#a8d8ff" stroke="#5a9ad8" stroke-width="1.4"/></g>' +
      '<g transform="translate(100,206)"><path d="M0 0 L-26 -14 Q-32 0 -26 14 Z" fill="url(#cfBow)"/><path d="M0 0 L26 -14 Q32 0 26 14 Z" fill="url(#cfBow)"/><rect x="-6" y="-7" width="12" height="14" rx="4" fill="#2f55ad"/><path d="M-22 -8 L-8 -2" stroke="#fff" stroke-width="2" opacity=".5" stroke-linecap="round"/></g>' +
    '</g>';
  var BACK_ORN =
    '<g opacity=".55">' + STAR(100, 40, 9, '#d7a63a') + STAR(100, 244, 9, '#d7a63a') + STAR(46, 140, 4, '#d7a63a') + STAR(154, 140, 4, '#d7a63a') + '</g>' +
    '<ellipse cx="100" cy="140" rx="66" ry="84" fill="none" stroke="#d7b35a" stroke-width="1.2" opacity=".5"/>';
  function backSVG(withFace) {
    // テーマ側が札の絵を差し替えているとき（手描き風など）はそちらを使う
    var o = window.CardFlipArt; if (o && o.back) return o.back(withFace);
    return frame(BACK_ORN + (withFace ? FACE : ''), null);
  }

  var EXPR_GROUPS = ['x-brow', 'x-browup', 'x-browworry', 'x-open', 'x-up', 'x-big', 'x-closed', 'x-happy', 'x-wink', 'x-dizzy', 'x-msleep', 'x-msmile', 'x-mgrin', 'x-mo', 'x-mworry', 'x-sweat'];
  var EXPR = {
    sleep:    ['x-brow', 'x-closed', 'x-msleep'],
    open:     ['x-brow', 'x-open', 'x-msmile'],
    blink:    ['x-brow', 'x-closed', 'x-msmile'],
    up:       ['x-browup', 'x-up', 'x-mo'],
    surprise: ['x-browup', 'x-big', 'x-mo'],
    worry:    ['x-browworry', 'x-up', 'x-mworry', 'x-sweat'],
    happy:    ['x-brow', 'x-happy', 'x-mgrin'],
    phew:     ['x-brow', 'x-happy', 'x-msmile', 'x-sweat'],
    wink:     ['x-brow', 'x-wink', 'x-mgrin'],
    dizzy:    ['x-browworry', 'x-dizzy', 'x-mworry']
  };

  // ---------- 表面 ----------
  var FRONTS = {
    hime: frame(
      STAR(40, 50, 7, '#f4c430', .8) + STAR(162, 66, 5, '#f4c430', .8) + STAR(150, 226, 6, '#f4c430', .7) + STAR(46, 214, 4, '#f4c430', .7) +
      '<path d="M48 160 Q44 96 100 88 Q156 96 152 160 Q156 210 132 214 L68 214 Q44 210 48 160 Z" fill="url(#cfHair)"/>' +
      '<path d="M56 266 Q58 214 100 206 Q142 214 144 266 Z" fill="url(#cfDress)"/>' +
      '<path d="M78 214 Q100 232 122 214 Q112 208 100 208 Q88 208 78 214 Z" fill="#fff" opacity=".9"/>' +
      '<rect x="92" y="186" width="16" height="22" rx="6" fill="#f6c3a2"/>' +
      '<circle cx="100" cy="146" r="44" fill="url(#cfSkin)"/>' +
      '<path d="M58 140 Q62 104 100 102 Q138 104 142 140 Q128 120 112 122 Q104 112 96 122 Q76 118 58 140 Z" fill="url(#cfHair)"/>' +
      '<path d="M68 104 L74 78 L86 96 L100 70 L114 96 L126 78 L132 104 Q100 96 68 104 Z" fill="url(#cfGold)" stroke="#a8781c" stroke-width="1.4" stroke-linejoin="round"/>' +
      '<circle cx="100" cy="90" r="5" fill="url(#cfGem)"/><circle cx="80" cy="96" r="3.2" fill="url(#cfGemB)"/><circle cx="120" cy="96" r="3.2" fill="url(#cfGemB)"/>' +
      '<circle cx="74" cy="78" r="2.6" fill="#fff6c8"/><circle cx="100" cy="70" r="3" fill="#fff6c8"/><circle cx="126" cy="78" r="2.6" fill="#fff6c8"/>' +
      '<ellipse cx="84" cy="148" rx="7.5" ry="10" fill="#3a2752"/><ellipse cx="116" cy="148" rx="7.5" ry="10" fill="#3a2752"/>' +
      '<circle cx="81" cy="144" r="3" fill="#fff"/><circle cx="113" cy="144" r="3" fill="#fff"/><circle cx="86.5" cy="152" r="1.4" fill="#fff"/><circle cx="118.5" cy="152" r="1.4" fill="#fff"/>' +
      '<path d="M75 138 l-4 -3 M93 138 l4 -3 M107 138 l-4 -3 M125 138 l4 -3" stroke="#3a2752" stroke-width="1.8" stroke-linecap="round"/>' +
      '<ellipse cx="72" cy="162" rx="8" ry="5" fill="#ff98a8" opacity=".6"/><ellipse cx="128" cy="162" rx="8" ry="5" fill="#ff98a8" opacity=".6"/>' +
      '<path d="M92 166 Q100 174 108 166" fill="none" stroke="#c14a5a" stroke-width="2.6" stroke-linecap="round"/>' +
      '<path d="M64 112 Q70 106 78 108" stroke="#fff" stroke-width="2.4" opacity=".55" fill="none" stroke-linecap="round"/>',
      'cfPinkBg'),
    bouzu: frame(
      '<path d="M44 266 Q46 206 100 196 Q154 206 156 266 Z" fill="url(#cfRobe)"/>' +
      '<path d="M84 200 L100 236 L116 200 Q100 206 84 200 Z" fill="#7a3a12" opacity=".7"/>' +
      '<circle cx="54" cy="140" r="10" fill="#f3bf9a"/><circle cx="146" cy="140" r="10" fill="#f3bf9a"/>' +
      '<circle cx="100" cy="134" r="50" fill="url(#cfHead)"/>' +
      '<ellipse cx="80" cy="104" rx="16" ry="9" fill="#fff" opacity=".55" transform="rotate(-25 80 104)"/>' +
      '<path d="M74 140 Q84 146 94 140" fill="none" stroke="#5a3a22" stroke-width="3" stroke-linecap="round"/><path d="M106 140 Q116 146 126 140" fill="none" stroke="#5a3a22" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M74 126 Q84 122 92 126 M108 126 Q116 122 126 126" fill="none" stroke="#7a5536" stroke-width="2.4" stroke-linecap="round"/>' +
      '<ellipse cx="70" cy="156" rx="8" ry="5" fill="#ff9a8e" opacity=".5"/><ellipse cx="130" cy="156" rx="8" ry="5" fill="#ff9a8e" opacity=".5"/>' +
      '<path d="M92 162 Q100 168 108 162" fill="none" stroke="#9a4a32" stroke-width="2.6" stroke-linecap="round"/>' +
      '<path d="M100 192 Q86 216 92 240 Q100 244 100 236 Q100 244 108 240 Q114 216 100 192 Z" fill="#f6c6a4" stroke="#c98a62" stroke-width="1.5"/>' +
      '<g fill="#6a3a20">' + '<circle cx="72" cy="222" r="4"/><circle cx="80" cy="230" r="4"/><circle cx="120" cy="230" r="4"/><circle cx="128" cy="222" r="4"/>' + '</g>',
      'cfBlueBg'),
    tori: frame(
      STAR(48, 60, 5, '#7fcf9a', .8) + STAR(156, 210, 6, '#7fcf9a', .8) +
      '<path d="M100 92 q-6 -16 6 -20 q-2 8 4 12 q-6 2 -10 8 Z" fill="#f1b21a"/>' +
      '<circle cx="100" cy="150" r="52" fill="url(#cfBird)"/>' +
      '<path d="M56 160 Q40 150 46 132 Q62 140 70 156 Z" fill="#f1b21a"/><path d="M144 160 Q160 150 154 132 Q138 140 130 156 Z" fill="#f1b21a"/>' +
      '<circle cx="84" cy="140" r="7" fill="#2a1f1a"/><circle cx="116" cy="140" r="7" fill="#2a1f1a"/><circle cx="81.5" cy="137" r="2.6" fill="#fff"/><circle cx="113.5" cy="137" r="2.6" fill="#fff"/>' +
      '<path d="M92 152 L108 152 L100 164 Z" fill="#f08a24" stroke="#c46a12" stroke-width="1.2" stroke-linejoin="round"/>' +
      '<ellipse cx="72" cy="158" rx="8" ry="5" fill="#ff8a7a" opacity=".55"/><ellipse cx="128" cy="158" rx="8" ry="5" fill="#ff8a7a" opacity=".55"/>' +
      '<path d="M86 202 l-4 14 M86 202 l4 14 M114 202 l-4 14 M114 202 l4 14" stroke="#f08a24" stroke-width="3" stroke-linecap="round"/>' +
      '<ellipse cx="84" cy="114" rx="14" ry="7" fill="#fff" opacity=".5" transform="rotate(-20 84 114)"/>',
      'cfMintBg'),
    usagi: frame(
      STAR(46, 70, 5, '#f2a46a', .8) + STAR(158, 220, 6, '#f2a46a', .8) +
      '<path d="M76 118 Q60 52 76 40 Q92 48 90 116 Z" fill="url(#cfBunny)" stroke="#d6c8bb" stroke-width="1.2"/><path d="M78 108 Q70 64 78 54 Q86 62 84 106 Z" fill="#ffb3c1"/>' +
      '<path d="M124 118 Q140 52 124 40 Q108 48 110 116 Z" fill="url(#cfBunny)" stroke="#d6c8bb" stroke-width="1.2"/><path d="M122 108 Q130 64 122 54 Q114 62 116 106 Z" fill="#ffb3c1"/>' +
      '<ellipse cx="100" cy="226" rx="44" ry="30" fill="url(#cfBunny)" stroke="#d6c8bb" stroke-width="1.2"/>' +
      '<circle cx="100" cy="156" r="48" fill="url(#cfBunny)" stroke="#d6c8bb" stroke-width="1.2"/>' +
      '<circle cx="82" cy="150" r="7" fill="#3a2a2a"/><circle cx="118" cy="150" r="7" fill="#3a2a2a"/><circle cx="79.5" cy="147" r="2.6" fill="#fff"/><circle cx="115.5" cy="147" r="2.6" fill="#fff"/>' +
      '<ellipse cx="100" cy="166" rx="5" ry="3.6" fill="#ff8fa3"/><path d="M100 170 L100 176 M100 176 Q94 182 90 178 M100 176 Q106 182 110 178" fill="none" stroke="#9a6a6a" stroke-width="2" stroke-linecap="round"/>' +
      '<ellipse cx="72" cy="168" rx="8" ry="5" fill="#ffa3b6" opacity=".6"/><ellipse cx="128" cy="168" rx="8" ry="5" fill="#ffa3b6" opacity=".6"/>',
      'cfPeachBg'),
    kinoko: frame(
      STAR(46, 220, 5, '#8fbde8', .8) + STAR(156, 64, 6, '#8fbde8', .8) +
      '<path d="M76 150 Q72 222 82 236 Q100 244 118 236 Q128 222 124 150 Z" fill="url(#cfStem)" stroke="#cbb48a" stroke-width="1.4"/>' +
      '<path d="M40 150 Q42 82 100 76 Q158 82 160 150 Q100 166 40 150 Z" fill="url(#cfCap)"/>' +
      '<circle cx="72" cy="112" r="10" fill="#fff8ee"/><circle cx="108" cy="98" r="8" fill="#fff8ee"/><circle cx="134" cy="126" r="9" fill="#fff8ee"/><circle cx="96" cy="134" r="6" fill="#fff8ee"/>' +
      '<ellipse cx="70" cy="96" rx="14" ry="6" fill="#fff" opacity=".35" transform="rotate(-25 70 96)"/>' +
      '<circle cx="90" cy="186" r="5.5" fill="#3a2a2a"/><circle cx="110" cy="186" r="5.5" fill="#3a2a2a"/><circle cx="88" cy="184" r="2" fill="#fff"/><circle cx="108" cy="184" r="2" fill="#fff"/>' +
      '<path d="M94 198 Q100 204 106 198" fill="none" stroke="#9a5a3a" stroke-width="2.4" stroke-linecap="round"/>' +
      '<ellipse cx="82" cy="198" rx="6" ry="4" fill="#ff9a8e" opacity=".55"/><ellipse cx="118" cy="198" rx="6" ry="4" fill="#ff9a8e" opacity=".55"/>',
      'cfSkyBg')
  };
  // お姫さま4人（entries/lib/hime-variants.js）。ふだんは A、?hime=a〜d で1人に固定
  var HIME_TRY = (function () {
    var hv = window.HIME_VARIANTS;
    if (!hv) return null;
    var m = location.search.match(/[?&]hime=([a-d])\b/);
    FRONTS.hime = hv.list[m ? m[1] : 'a'].svg;
    hv.fixed = m ? m[1] : null;
    return hv;
  })();
  var NORMALS = ['tori', 'usagi', 'kinoko'];

  // ---------- スタイル ----------
  var CSS =
    '.cf-root{position:absolute;inset:0;overflow:hidden;pointer-events:none;' +
      'background:radial-gradient(ellipse 80% 55% at 50% 38%,#4b3a8e 0%,#2a2060 55%,#170f38 100%)}' +
    '.cf-root *{box-sizing:border-box}' +
    '.cf-root.cf-ingame{background:radial-gradient(ellipse 75% 55% at 50% 42%,rgba(75,58,142,.62) 0%,rgba(42,32,96,.72) 55%,rgba(23,15,56,.8) 100%);animation:cfVeil .35s ease-out both}' +
    '@keyframes cfVeil{from{opacity:0}to{opacity:1}}' +
    '.cf-ingame .cf-deck,.cf-ingame .cf-floor{display:none}' +
    '.cf-vignette{position:absolute;inset:0;background:radial-gradient(ellipse 70% 60% at 50% 45%,transparent 55%,rgba(5,2,20,.55) 100%)}' +
    '.cf-floor{position:absolute;left:0;right:0;bottom:0;height:40%;background:radial-gradient(ellipse 55% 45% at 50% 55%,rgba(255,214,140,.22),transparent 70%)}' +
    '.cf-mote{position:absolute;width:4px;height:4px;border-radius:50%;background:#ffe9a8;box-shadow:0 0 8px 2px rgba(255,220,140,.7);opacity:.0;animation:cfMote 6s ease-in-out infinite}' +
    '@keyframes cfMote{0%{opacity:0;transform:translateY(10px)}30%{opacity:.8}100%{opacity:0;transform:translateY(-60px)}}' +
    '.cf-fx{position:absolute;inset:0}' +
    '.cf-deck,.cf-card{position:absolute;left:0;top:0}' +
    '.cf-deck .cf-layer{position:absolute;inset:0;border-radius:9%/6.5%;filter:drop-shadow(0 2px 2px rgba(0,0,0,.35))}' +
    '.cf-deck svg,.cf-face svg{width:100%;height:100%;display:block}' +
    '.cf-shadow{position:absolute;left:0;top:0;border-radius:50%;background:radial-gradient(ellipse at center,rgba(0,0,0,.55),rgba(0,0,0,0) 70%)}' +
    '.cf-mover{position:absolute;inset:0;will-change:transform}' +
    '.cf-aura{position:absolute;left:-60%;top:-45%;width:220%;height:190%;border-radius:50%;' +
      'background:radial-gradient(closest-side,rgba(255,236,170,.85),rgba(255,200,120,.35) 45%,rgba(255,180,90,0) 75%);opacity:0;mix-blend-mode:screen}' +
    '.cf-tilt{position:absolute;inset:0;perspective:900px;will-change:transform}' +
    '.cf-spin{position:absolute;inset:0;transform-style:preserve-3d;-webkit-transform-style:preserve-3d;will-change:transform}' +
    '.cf-face{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;border-radius:9%/6.5%;overflow:hidden;' +
      'box-shadow:0 10px 24px rgba(10,4,30,.45)}' +
    '.cf-front{transform:rotateY(180deg)}' +
    '.cf-shade{position:absolute;inset:0;background:#2a1a40;opacity:0;pointer-events:none}' +
    '.cf-gloss{position:absolute;inset:-20%;background:linear-gradient(105deg,transparent 38%,rgba(255,255,255,.55) 48%,rgba(255,255,255,0) 58%);' +
      'transform:translateX(-80%);pointer-events:none;mix-blend-mode:screen}' +
    '.cf-facegrp{opacity:0;transform-origin:100px 140px;transform:scale(.6);transition:opacity .35s ease,transform .45s cubic-bezier(.3,1.6,.5,1)}' +
    '.cf-born .cf-facegrp{opacity:1;transform:scale(1)}' +
    '.cf-eye{transform-box:fill-box;transform-origin:center;animation:cfEyePop .32s cubic-bezier(.3,1.7,.5,1)}' +
    '@keyframes cfEyePop{0%{transform:scaleY(.1)}100%{transform:scaleY(1)}}' +
    '.cf-p{position:absolute;left:0;top:0;pointer-events:none;will-change:transform,opacity}' +
    '.cf-dot{border-radius:50%;background:radial-gradient(circle,#fff 0,#fff3c0 30%,rgba(255,210,110,.6) 55%,rgba(255,200,90,0) 72%)}' +
    '.cf-star{background:radial-gradient(circle,#fff 0,#fff6c8 18%,rgba(255,215,110,.55) 38%,rgba(255,200,90,0) 62%)}' +
    '.cf-star:before,.cf-star:after{content:"";position:absolute;left:50%;top:50%;width:100%;height:12%;margin:-6% 0 0 -50%;border-radius:50%;' +
      'background:linear-gradient(90deg,rgba(255,240,190,0),#fff 50%,rgba(255,240,190,0))}' +
    '.cf-star:after{transform:rotate(90deg)}' +
    '.cf-orb{border-radius:50%;background:radial-gradient(circle,#fff 0,#fff5c8 22%,rgba(255,215,120,.75) 42%,rgba(255,190,90,0) 70%);mix-blend-mode:screen}' +
    '.cf-ring{border-radius:50%;border:3px solid rgba(255,230,160,.9);box-shadow:0 0 14px rgba(255,220,140,.8)}' +
    '.cf-gongring{border-radius:50%;border:3px solid rgba(170,190,255,.8)}' +
    '.cf-puff{border-radius:50%;background:radial-gradient(circle,rgba(255,255,255,.9),rgba(230,225,255,.5) 50%,rgba(255,255,255,0) 70%)}' +
    '.cf-conf{border-radius:2px}' +
    '.cf-rays{border-radius:50%;background:repeating-conic-gradient(from 0deg,rgba(255,234,160,.55) 0deg 8deg,rgba(255,234,160,0) 8deg 24deg);' +
      '-webkit-mask:radial-gradient(closest-side,#000 25%,transparent 100%);mask:radial-gradient(closest-side,#000 25%,transparent 100%);mix-blend-mode:screen}' +
    '.cf-bubble{font:800 22px/1 "Hiragino Maru Gothic ProN",sans-serif;color:#fff;text-shadow:0 2px 0 #7a4bd0,0 0 10px rgba(160,120,255,.9)}' +
    '.cf-gong{font:800 26px/1 "Hiragino Maru Gothic ProN",sans-serif;color:#dfe6ff;letter-spacing:.08em;text-shadow:0 2px 0 #3a3a8a,0 0 12px rgba(140,160,255,.9)}';

  function injectOnce() {
    if (document.getElementById('cf-style')) return;
    var st = document.createElement('style'); st.id = 'cf-style'; st.textContent = CSS; document.head.appendChild(st);
    var d = document.createElement('div'); d.innerHTML = DEFS; document.body.appendChild(d.firstChild);
    if (HIME_TRY) { var h = document.createElement('div'); h.innerHTML = HIME_TRY.defs; document.body.appendChild(h.firstChild); }
  }

  // ---------- 音（Web Audioで合成） ----------
  var Sound = (function () {
    var ctx = null, muted = false;
    function ac() {
      if (muted) return null;
      if (!ctx) { var C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ctx = new C(); }
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    }
    function tone(f, t, dur, type, vol, f2) {
      var c = ac(); if (!c) return;
      var o = c.createOscillator(), g = c.createGain(), now = c.currentTime + (t || 0);
      o.type = type || 'sine'; o.frequency.setValueAtTime(f, now);
      if (f2) o.frequency.exponentialRampToValueAtTime(f2, now + dur);
      g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime(vol || 0.15, now + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      o.connect(g); g.connect(c.destination); o.start(now); o.stop(now + dur + 0.05);
    }
    function noise(t, dur, from, to, vol) {
      var c = ac(); if (!c) return;
      var len = Math.floor(c.sampleRate * dur), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      var s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(), now = c.currentTime + (t || 0);
      s.buffer = buf; f.type = 'bandpass'; f.Q.value = 1.2;
      f.frequency.setValueAtTime(from, now); f.frequency.exponentialRampToValueAtTime(to, now + dur);
      g.gain.setValueAtTime(0.0001, now); g.gain.exponentialRampToValueAtTime(vol || 0.2, now + dur * 0.3); g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      s.connect(f); f.connect(g); g.connect(c.destination); s.start(now); s.stop(now + dur);
    }
    return {
      unlock: function () { var m = muted; muted = false; ac(); muted = m; },
      setMuted: function (b) { muted = !!b; },
      magic: function () { [1318, 1568, 1976, 2349, 2637].forEach(function (f, i) { tone(f, i * 0.07, 0.5, 'sine', 0.06); }); },
      wake: function () { tone(660, 0, 0.12, 'sine', 0.12, 990); tone(990, 0.1, 0.14, 'sine', 0.1, 1320); },
      rise: function () { noise(0, 0.7, 400, 2400, 0.08); },
      whoosh: function () { noise(0, 0.45, 1800, 500, 0.14); },
      twinkle: function () { tone(2093, 0, 0.18, 'sine', 0.08); tone(2637, 0.08, 0.25, 'sine', 0.07); },
      blip: function (i) { tone(700 + i * 120, 0, 0.07, 'square', 0.04); },
      boing: function () { tone(180, 0, 0.35, 'sine', 0.22, 520); tone(520, 0.12, 0.25, 'triangle', 0.08, 260); },
      pop: function () { tone(880, 0, 0.08, 'sine', 0.14, 1320); },
      fanfare: function () { [[784, 0], [988, 0.12], [1175, 0.24], [1568, 0.4]].forEach(function (n) { tone(n[0], n[1], 0.5, 'triangle', 0.1); tone(n[0] * 2, n[1], 0.35, 'sine', 0.04); }); },
      gong: function () { tone(110, 0, 2.2, 'sine', 0.3); tone(220.5, 0, 1.6, 'sine', 0.12); tone(331, 0, 1.0, 'sine', 0.06); tone(97, 0.02, 2.4, 'triangle', 0.08); },
      chime: function () { tone(1046, 0, 0.3, 'sine', 0.1); tone(1568, 0.09, 0.35, 'sine', 0.08); }
    };
  })();

  // ---------- 小道具 ----------
  var ABORT = { abort: true };
  function rand(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  var E = {
    lin: function (t) { return t; },
    inQ: function (t) { return t * t; },
    outQ: function (t) { return 1 - (1 - t) * (1 - t); },
    inOutC: function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; },
    outC: function (t) { return 1 - Math.pow(1 - t, 3); },
    inOutS: function (t) { return -(Math.cos(Math.PI * t) - 1) / 2; },
    outBack: function (t) { var c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); },
    outElastic: function (t) { if (t === 0 || t === 1) return t; return Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (2 * Math.PI) / 3) + 1; }
  };
  function lerp(a, b, t) { return a + (b - a) * t; }

  // ---------- 1つのステージ ----------
  function Stage(container) {
    injectOnce();
    if (getComputedStyle(container).position === 'static') container.style.position = 'relative';
    var root = document.createElement('div');
    root.className = 'cf-root';
    root.innerHTML =
      '<div class="cf-floor"></div><div class="cf-vignette"></div>' +
      '<div class="cf-fx cf-fxback"></div>' +
      '<div class="cf-shadow"></div>' +
      '<div class="cf-deck"></div>' +
      '<div class="cf-card"><div class="cf-mover"><div class="cf-aura"></div><div class="cf-tilt"><div class="cf-spin">' +
        '<div class="cf-face cf-back">' + backSVG(true) + '<div class="cf-shade"></div><div class="cf-gloss"></div></div>' +
        '<div class="cf-face cf-front"><div class="cf-frontart"></div><div class="cf-shade"></div><div class="cf-gloss"></div></div>' +
      '</div></div></div></div>' +
      '<div class="cf-fx cf-fxfront"></div>';
    container.appendChild(root);
    this.c = container; this.root = root;
    this.fxBack = root.querySelector('.cf-fxback');
    this.fx = root.querySelector('.cf-fxfront');
    this.deck = root.querySelector('.cf-deck');
    this.card = root.querySelector('.cf-card');
    this.mover = root.querySelector('.cf-mover');
    this.aura = root.querySelector('.cf-aura');
    this.tilt = root.querySelector('.cf-tilt');
    this.spin = root.querySelector('.cf-spin');
    this.backFace = root.querySelector('.cf-back');
    this.frontArt = root.querySelector('.cf-frontart');
    this.shades = root.querySelectorAll('.cf-shade');
    this.glosses = root.querySelectorAll('.cf-gloss');
    this.shadow = root.querySelector('.cf-shadow');
    this.faceGroups = {};
    var self = this;
    EXPR_GROUPS.forEach(function (k) { self.faceGroups[k] = self.backFace.querySelector('.' + k); });
    this.token = 0;
    this.s = { x: 0, y: 0, sc: 1, sx: 1, sy: 1, rz: 0, ry: 0, aura: 0 };
    // ふわふわ漂う光の粒（背景）
    for (var i = 0; i < 14; i++) {
      var m = document.createElement('div'); m.className = 'cf-mote';
      m.style.left = rand(5, 95) + '%'; m.style.top = rand(10, 85) + '%';
      m.style.animationDelay = (-rand(0, 6)) + 's'; m.style.animationDuration = rand(5, 9) + 's';
      root.insertBefore(m, this.fxBack);
    }
    this.layout();
    this.reset();
    this._onResize = function () { self.layout(); self.apply(); };
    window.addEventListener('resize', this._onResize);
  }

  Stage.prototype.layout = function () {
    var r = this.c.getBoundingClientRect();
    var W = r.width || 320, H = r.height || 480;
    var cw = Math.min(W * 0.4, H * 0.3, 200), ch = cw * 1.4;
    var g = this.geom;
    if (g) cw = g.cw, ch = cw * 1.4;
    this.W = W; this.H = H; this.cw = cw; this.ch = ch;
    this.deckCx = g ? g.cx : W / 2; this.deckCy = g ? g.cy : H - ch / 2 - Math.max(16, H * 0.05);
    var peakCy = g ? g.peakCy : H * 0.4;
    this.peakY = peakCy - this.deckCy;
    this.PS = g ? g.ps : clamp((H * 0.5) / ch, 1.05, 1.5);
    var left = this.deckCx - cw / 2, top = this.deckCy - ch / 2;
    [this.deck, this.card].forEach(function (el) { el.style.width = cw + 'px'; el.style.height = ch + 'px'; el.style.left = left + 'px'; el.style.top = top + 'px'; });
    var sw = cw * 1.3, sh = cw * 0.32;
    this.shadow.style.width = sw + 'px'; this.shadow.style.height = sh + 'px';
    this.shadow.style.left = (this.deckCx - sw / 2) + 'px'; this.shadow.style.top = (this.deckCy + ch / 2 - sh * 0.45) + 'px';
    var h = '', n = 4, back = backSVG(false);
    for (var i = n - 1; i >= 1; i--) h += '<div class="cf-layer" style="transform:translate(' + (i * 0.6) + 'px,' + (i * 2.6) + 'px)">' + back + '</div>';
    this.deck.innerHTML = h;
  };

  // 札の位置・向きを実際の見た目に反映する
  Stage.prototype.apply = function () {
    var s = this.s;
    this.mover.style.transform = 'translate3d(' + s.x + 'px,' + s.y + 'px,0) scale(' + s.sc + ')';
    this.tilt.style.transform = 'rotate(' + s.rz + 'deg) scale(' + s.sx + ',' + s.sy + ')';
    this.spin.style.transform = 'rotateY(' + s.ry + 'deg)';
    var rad = s.ry * Math.PI / 180, c = Math.abs(Math.cos(rad));
    for (var i = 0; i < this.shades.length; i++) this.shades[i].style.opacity = ((1 - c) * 0.55).toFixed(3);
    var g = ((s.ry % 360) + 360) % 360;
    var gx = -80 + (g % 180) / 180 * 160;
    for (var j = 0; j < this.glosses.length; j++) this.glosses[j].style.transform = 'translateX(' + gx + '%)';
    this.aura.style.opacity = s.aura.toFixed(3);
    var lift = clamp(-s.y / Math.abs(this.peakY || 1), 0, 1.3);
    this.shadow.style.transform = 'translateX(' + s.x + 'px) scale(' + (1 - lift * 0.45) + ')';
    this.shadow.style.opacity = (0.75 - lift * 0.45).toFixed(3);
  };

  Stage.prototype.setExpr = function (name) {
    var on = EXPR[name] || EXPR.open, fg = this.faceGroups;
    EXPR_GROUPS.forEach(function (k) {
      var show = on.indexOf(k) >= 0;
      if (!fg[k]) return;
      var was = fg[k].style.display !== 'none';
      fg[k].style.display = show ? '' : 'none';
      // 目が開くときはポンと開く（アニメを毎回かけ直す）
      if (show && !was) { var eyes = fg[k].querySelectorAll('.cf-eye'); for (var i = 0; i < eyes.length; i++) { eyes[i].style.animation = 'none'; void eyes[i].getBoundingClientRect(); eyes[i].style.animation = ''; } }
    });
    this.expr = name;
  };

  // 札のいまの中心（ステージ内の座標）
  Stage.prototype.center = function () {
    return { x: this.deckCx + this.s.x, y: this.deckCy + this.s.y, w: this.cw * this.s.sc, h: this.ch * this.s.sc };
  };

  Stage.prototype.tween = function (tok, dur, fn, ease) {
    var self = this;
    ease = ease || E.lin;
    dur = dur * (this.k || 1);
    return new Promise(function (res, rej) {
      var t0 = performance.now();
      function step(now) {
        if (tok !== self.token) return rej(ABORT);
        var t = clamp((now - t0) / dur, 0, 1);
        fn(ease(t), t);
        self.apply();
        if (t < 1) requestAnimationFrame(step); else res();
      }
      requestAnimationFrame(step);
    });
  };
  Stage.prototype.wait = function (tok, ms) {
    var self = this;
    return new Promise(function (res, rej) { setTimeout(function () { if (tok !== self.token) rej(ABORT); else res(); }, ms * (self.k || 1)); });
  };

  // ---------- 粒子 ----------
  Stage.prototype.particle = function (layer, cls, x, y, size, keyframes, opt) {
    var d = document.createElement('div');
    d.className = 'cf-p ' + cls;
    d.style.width = size + 'px'; d.style.height = size + 'px';
    d.style.left = (x - size / 2) + 'px'; d.style.top = (y - size / 2) + 'px';
    if (opt && opt.bg) d.style.background = opt.bg;
    if (opt && opt.text) d.textContent = opt.text, d.style.width = 'auto', d.style.height = 'auto';
    layer.appendChild(d);
    var a = d.animate(keyframes, { duration: (opt && opt.dur) || 800, delay: (opt && opt.delay) || 0, easing: (opt && opt.easing) || 'ease-out', fill: 'both' });
    a.onfinish = function () { d.remove(); };
    return d;
  };
  Stage.prototype.sparkleBurst = function (x, y, n, spread, layer) {
    for (var i = 0; i < n; i++) {
      var a = rand(0, Math.PI * 2), d = rand(spread * 0.4, spread), sz = rand(10, 22);
      this.particle(layer || this.fx, Math.random() < 0.5 ? 'cf-star' : 'cf-dot', x, y, sz, [
        { transform: 'translate(0,0) scale(.2)', opacity: 1 },
        { transform: 'translate(' + Math.cos(a) * d + 'px,' + Math.sin(a) * d + 'px) scale(1)', opacity: 1, offset: 0.6 },
        { transform: 'translate(' + Math.cos(a) * d * 1.1 + 'px,' + (Math.sin(a) * d * 1.1 + 10) + 'px) scale(.3)', opacity: 0 }
      ], { dur: rand(600, 1000) });
    }
  };
  Stage.prototype.trail = function () {
    var c = this.center();
    this.particle(this.fxBack, 'cf-dot', c.x + rand(-c.w * 0.35, c.w * 0.35), c.y + c.h * rand(0.25, 0.5), rand(6, 14), [
      { transform: 'translate(0,0) scale(1)', opacity: 0.95 },
      { transform: 'translate(' + rand(-12, 12) + 'px,' + rand(20, 50) + 'px) scale(.2)', opacity: 0 }
    ], { dur: rand(600, 1000) });
  };

  // ---------- 1回分の演出 ----------
  Stage.prototype.reset = function () {
    this.token++;
    this.fx.innerHTML = ''; this.fxBack.innerHTML = '';
    this.s = { x: 0, y: 0, sc: 1, sx: 1, sy: 1, rz: 0, ry: 0, aura: 0 };
    this.backFace.classList.remove('cf-born');
    this.setExpr('sleep');
    this.frontArt.innerHTML = '';
    this.layout();
    this.apply();
    this.shown = false;
  };

  Stage.prototype.play = function (opts) {
    var self = this;
    opts = opts || {};
    var result = opts.result || 'normal';
    if (['hime', 'bouzu', 'normal'].indexOf(result) < 0) result = 'normal';
    var pattern = opts.pattern;
    if (!pattern || pattern === 'random' || 'ABCD'.indexOf(pattern) < 0) pattern = 'ABCD'.charAt(Math.floor(Math.random() * 4));
    this.geom = opts.geom || null;
    this.k = opts.speed || 1;
    this.root.classList.toggle('cf-ingame', !!opts.ingame);
    if (this.shown || this.token > 0 && this.playing) this.reset();
    this.reset();
    var tok = this.token;
    this.playing = true;
    Sound.unlock();
    this.frontArt.innerHTML = opts.frontHTML || (result === 'normal' ? FRONTS[NORMALS[Math.floor(Math.random() * NORMALS.length)]] : FRONTS[result]);

    var chain = this.magic(tok)
      .then(function () { return self.born(tok); })
      .then(function () { return self['rise' + pattern](tok); })
      .then(function () { return self.flip(tok, result); })
      .then(function () { return self.react(tok, result); })
      .then(function () { self.playing = false; self.shown = true; return { result: result, pattern: pattern }; });
    return chain.catch(function (e) { if (e !== ABORT) console.error(e); self.playing = false; return { aborted: true }; });
  };

  // 1. 魔法がかかる：光の粒が渦を巻いて札に集まる
  Stage.prototype.magic = function (tok) {
    var self = this, c = this.center(), s = this.s;
    Sound.magic();
    for (var i = 0; i < 22; i++) {
      var a0 = rand(0, Math.PI * 2), r0 = rand(this.cw * 0.9, this.cw * 1.6);
      var kf = [], steps = 6;
      for (var k = 0; k <= steps; k++) {
        var t = k / steps, a = a0 + t * 2.4, r = r0 * (1 - t);
        kf.push({ transform: 'translate(' + Math.cos(a) * r + 'px,' + Math.sin(a) * r * 0.8 + 'px) scale(' + (0.6 + t * 0.6) + ')', opacity: k === 0 ? 0 : (k === steps ? 0.2 : 1) });
      }
      this.particle(this.fx, i % 3 ? 'cf-dot' : 'cf-star', c.x, c.y, rand(8, 16), kf, { dur: rand(650, 900), delay: rand(0, 250), easing: 'ease-in' });
    }
    return this.tween(tok, 900, function (e, t) {
      s.aura = Math.sin(t * Math.PI * 0.5) * 0.9;
      s.rz = Math.sin(t * Math.PI * 7) * 1.6 * t;
      s.sc = 1 + 0.03 * Math.sin(t * Math.PI);
    });
  };

  // 2. 顔が生まれる：ポンと光って、寝ぼけ顔 → 目がひらく → まばたき
  Stage.prototype.born = function (tok) {
    var self = this, s = this.s, c = this.center();
    this.particle(this.fx, 'cf-orb', c.x, c.y - c.h * 0.05, c.w * 1.1, [
      { transform: 'scale(.2)', opacity: 0 }, { transform: 'scale(1)', opacity: 1, offset: 0.35 }, { transform: 'scale(1.4)', opacity: 0 }
    ], { dur: 650 });
    this.particle(this.fx, 'cf-ring', c.x, c.y, c.w * 0.6, [{ transform: 'scale(.4)', opacity: 1 }, { transform: 'scale(2.2)', opacity: 0 }], { dur: 700 });
    Sound.wake();
    this.backFace.classList.add('cf-born');
    this.setExpr('sleep');
    return this.tween(tok, 260, function (e) { s.rz = 0; s.sy = 1 + 0.05 * Math.sin(e * Math.PI); s.sx = 1 - 0.03 * Math.sin(e * Math.PI); s.aura = 0.9 - 0.3 * e; })
      .then(function () { return self.wait(tok, 260); })
      .then(function () { self.setExpr('open'); Sound.pop(); return self.tween(tok, 220, function (e) { s.sy = 1 + 0.08 * Math.sin(e * Math.PI); s.sx = 1 - 0.05 * Math.sin(e * Math.PI); }); })
      .then(function () { return self.wait(tok, 200); })
      .then(function () { self.setExpr('blink'); return self.wait(tok, 110); })
      .then(function () { self.setExpr('open'); return self.wait(tok, 220); });
  };

  // ---- 浮き方 A：まっすぐ優雅に ----
  Stage.prototype.riseA = function (tok) {
    var self = this, s = this.s, PY = this.peakY, PS = this.PS, last = 0;
    this.setExpr('happy');
    Sound.rise();
    return this.tween(tok, 1100, function (e, t) {
      s.y = PY * e; s.sc = lerp(1, PS, e);
      s.x = Math.sin(t * Math.PI) * self.W * 0.04;
      s.rz = Math.sin(t * Math.PI * 2) * 6 * (1 - t);
      s.aura = 0.6 * (1 - t) + 0.15;
      if (t - last > 0.04) { last = t; self.trail(); }
    }, E.inOutC);
  };

  // ---- 浮き方 B：くるくる踊りながら ----
  Stage.prototype.riseB = function (tok) {
    var self = this, s = this.s, PY = this.peakY, PS = this.PS, last = 0;
    this.setExpr('happy');
    Sound.rise();
    return this.tween(tok, 1400, function (e, t) {
      var u = E.inOutS(t);
      s.y = PY * u; s.sc = lerp(1, PS, u);
      s.x = Math.sin(t * Math.PI * 3) * self.W * 0.13 * (1 - t);
      var spinT = clamp((t - 0.2) / 0.55, 0, 1);
      s.rz = 360 * E.inOutC(spinT) + Math.sin(t * Math.PI * 6) * 7 * (1 - t);
      s.sy = 1 + 0.06 * Math.sin(t * Math.PI * 6) * (1 - t); s.sx = 2 - s.sy;
      s.aura = 0.5;
      if (t - last > 0.03) { last = t; self.trail(); if (Math.random() < 0.4) { var c = self.center(); self.sparkleBurst(c.x + rand(-c.w * 0.6, c.w * 0.6), c.y + rand(-c.h * 0.5, c.h * 0.5), 1, 18); } }
    }).then(function () { s.rz = 0; self.apply(); });
  };

  // ---- 浮き方 C：光に置いていかれて、慌てて追いつく ----
  Stage.prototype.riseC = function (tok) {
    var self = this, s = this.s, PY = this.peakY, PS = this.PS;
    var c0 = this.center();
    var orb = this.particle(this.fxBack, 'cf-orb', c0.x, c0.y, this.cw * 0.9, [{ opacity: 1 }, { opacity: 1 }], { dur: 99999 });
    var orbY = 0;
    var placeOrb = function () { orb.style.transform = 'translate(0,' + orbY + 'px)'; };
    this.setExpr('happy');
    Sound.rise();
    var last = 0;
    // 光だけがスーッと先に上がる。札はちょっとだけ浮いて止まる
    return this.tween(tok, 700, function (e, t) {
      orbY = (PY - self.ch * 0.15) * E.outC(t); placeOrb();
      s.y = -14 * Math.sin(Math.min(1, t * 2) * Math.PI / 2);
      s.aura = 0.6 * (1 - t);
      if (t - last > 0.05) { last = t; self.particle(self.fxBack, 'cf-dot', c0.x + rand(-10, 10), c0.y + orbY + rand(10, 30), rand(6, 12), [{ opacity: 1, transform: 'scale(1)' }, { opacity: 0, transform: 'translateY(30px) scale(.2)' }], { dur: 700 }); }
    })
      .then(function () {
        // 「あれっ？」見上げて、びっくり
        self.setExpr('up');
        var c = self.center();
        self.particle(self.fx, 'cf-bubble', c.x + c.w * 0.45, c.y - c.h * 0.55, 0, [
          { transform: 'translate(-50%,0) scale(.3)', opacity: 0 }, { transform: 'translate(-50%,-10px) scale(1.2)', opacity: 1, offset: 0.3 }, { transform: 'translate(-50%,-14px) scale(1)', opacity: 1, offset: 0.8 }, { transform: 'translate(-50%,-18px) scale(1)', opacity: 0 }
        ], { dur: 900, text: '！' });
        return self.tween(tok, 420, function (e, t) { s.y = -14 * (1 - e * 0.3); s.rz = Math.sin(t * Math.PI * 6) * 4; }, E.lin);
      })
      .then(function () { self.setExpr('worry'); s.rz = 0; return self.hop(tok, -Math.abs(PY) * 0.22, 380, 0); })
      .then(function () { return self.hop(tok, -Math.abs(PY) * 0.32, 420, 1); })
      .then(function () {
        // ぐぐっと縮んで、ダッシュで追いつく（行き過ぎて戻る）
        self.setExpr('surprise');
        return self.tween(tok, 160, function (e) { s.sy = 1 - 0.22 * e; s.sx = 1 + 0.16 * e; s.y = -4 * e; });
      })
      .then(function () {
        self.setExpr('worry'); Sound.whoosh();
        var y0 = s.y, l2 = 0;
        return self.tween(tok, 430, function (e, t) {
          s.y = lerp(y0, PY * 1.14, e); s.sc = lerp(1, PS, e);
          s.sy = lerp(0.78, 1.28, Math.min(1, t * 2.2)) - (t > 0.6 ? (t - 0.6) * 0.7 : 0); s.sx = 2 - s.sy;
          if (t - l2 > 0.04) { l2 = t; self.trail(); self.trail(); }
        }, E.outQ);
      })
      .then(function () {
        var y0 = s.y;
        return self.tween(tok, 380, function (e) { s.y = lerp(y0, PY, e); s.sy = lerp(s.sy, 1, e); s.sx = 2 - s.sy; }, E.outBack);
      })
      .then(function () {
        // 光と合流して、ほっ
        var c = self.center();
        orb.animate([{ transform: 'translate(0,' + orbY + 'px) scale(1)', opacity: 1 }, { transform: 'translate(0,' + (c.y - c0.y) + 'px) scale(1.6)', opacity: 0 }], { duration: 380, fill: 'forwards' }).onfinish = function () { orb.remove(); };
        self.particle(self.fx, 'cf-ring', c.x, c.y, c.w * 0.6, [{ transform: 'scale(.4)', opacity: 1 }, { transform: 'scale(2)', opacity: 0 }], { dur: 600 });
        self.setExpr('phew'); Sound.chime();
        // 汗がピッと飛ぶ
        self.particle(self.fx, 'cf-dot', c.x + c.w * 0.3, c.y - c.h * 0.25, 12, [{ transform: 'translate(0,0)', opacity: 1, background: '#bfe4ff' }, { transform: 'translate(36px,-24px)', opacity: 0 }], { dur: 500, bg: 'radial-gradient(circle,#e6f5ff,#8ccaff 60%,rgba(140,200,255,0) 72%)' });
        return self.tween(tok, 300, function (e, t) { s.aura = 0.6 * Math.sin(t * Math.PI); });
      })
      .then(function () { return self.wait(tok, 250); });
  };
  // ぴょんと跳ぶ（届かない）
  Stage.prototype.hop = function (tok, h, dur, i) {
    var self = this, s = this.s, base = s.y;
    return this.tween(tok, 110, function (e) { s.sy = 1 - 0.18 * e; s.sx = 1 + 0.12 * e; })
      .then(function () {
        Sound.blip(i * 2); setTimeout(function () { Sound.blip(i * 2 + 1); }, 90);
        return self.tween(tok, dur, function (e, t) {
          var p = Math.sin(t * Math.PI);
          s.y = base + h * p;
          s.sy = t < 0.5 ? lerp(0.82, 1.14, t * 2) : lerp(1.14, 0.9, (t - 0.5) * 2); s.sx = 2 - s.sy;
          s.rz = Math.sin(t * Math.PI * 2) * 5 * (i ? -1 : 1);
        });
      })
      .then(function () { return self.tween(tok, 120, function (e) { s.sy = lerp(0.9, 1, e); s.sx = 2 - s.sy; s.rz = 0; }); });
  };

  // ---- 浮き方 D：途中で力つきて落ちて、ボヨンと跳ね上がる ----
  Stage.prototype.riseD = function (tok) {
    var self = this, s = this.s, PY = this.peakY, PS = this.PS, last = 0;
    this.setExpr('happy'); Sound.rise();
    return this.tween(tok, 600, function (e, t) {
      s.y = PY * 0.55 * e; s.sc = lerp(1, 1 + (PS - 1) * 0.4, e);
      if (t - last > 0.05) { last = t; self.trail(); }
    }, E.outQ)
      .then(function () {
        self.setExpr('worry');
        return self.tween(tok, 420, function (e, t) { s.rz = Math.sin(t * Math.PI * 5) * 7 * (1 - t * 0.5); s.y = PY * 0.55 + Math.sin(t * Math.PI * 5) * 3; });
      })
      .then(function () {
        self.setExpr('surprise');
        var y0 = s.y, sc0 = s.sc;
        return self.tween(tok, 320, function (e) { s.y = lerp(y0, 0, e); s.sc = lerp(sc0, 1, e); s.rz = lerp(s.rz, -8, e); s.sy = lerp(1, 1.12, e); s.sx = 2 - s.sy; }, E.inQ);
      })
      .then(function () {
        Sound.boing(); self.setExpr('dizzy');
        var c = self.center();
        for (var i = 0; i < 6; i++) {
          var dir = i < 3 ? -1 : 1;
          self.particle(self.fx, 'cf-puff', c.x + dir * c.w * rand(0.2, 0.45), c.y + c.h * 0.48, rand(18, 30), [
            { transform: 'translate(0,0) scale(.4)', opacity: 0.9 }, { transform: 'translate(' + dir * rand(20, 45) + 'px,' + rand(-14, -4) + 'px) scale(1.3)', opacity: 0 }
          ], { dur: 600 });
        }
        return self.tween(tok, 200, function (e) { s.sy = lerp(1.12, 0.7, E.outQ(e)); s.sx = 2 - s.sy; s.rz = lerp(-8, 0, e); });
      })
      .then(function () { return self.wait(tok, 260); })
      .then(function () {
        self.setExpr('happy');
        Sound.whoosh();
        var l2 = 0;
        return self.tween(tok, 760, function (e, t) {
          s.y = PY * E.outBack(t); s.sc = lerp(1, PS, E.outC(t));
          s.sy = t < 0.3 ? lerp(0.7, 1.25, t / 0.3) : lerp(1.25, 1, E.outElastic((t - 0.3) / 0.7)); s.sx = 2 - s.sy;
          if (t - l2 > 0.035) { l2 = t; self.trail(); }
        });
      });
  };

  // 3. 空中でくるっとめくれる
  Stage.prototype.flip = function (tok, result) {
    var self = this, s = this.s, PS = this.PS;
    var pre = Promise.resolve();
    if (result === 'hime') {
      // 姫のときだけ、めくれる前にこっそりウインク
      pre = this.wait(tok, 120).then(function () {
        self.setExpr('wink'); Sound.twinkle();
        var c = self.center();
        self.sparkleBurst(c.x + c.w * 0.18, c.y - c.h * 0.05, 5, 26);
        return self.wait(tok, 520);
      }).then(function () { self.setExpr('happy'); });
    } else {
      pre = this.wait(tok, 260);
    }
    var turns = Math.random() < 0.5 ? 180 : 540;
    return pre
      .then(function () { return self.tween(tok, 170, function (e) { s.sc = lerp(PS, PS * 0.94, e); s.sy = lerp(1, 0.92, e); s.sx = 2 - s.sy; }, E.outQ); })
      .then(function () {
        Sound.whoosh();
        var y0 = s.y;
        return self.tween(tok, turns > 180 ? 900 : 700, function (e, t) {
          s.ry = turns * e;
          s.sc = PS * (0.94 + 0.14 * Math.sin(t * Math.PI));
          s.sy = lerp(0.92, 1, Math.min(1, t * 3)); s.sx = 2 - s.sy;
          s.y = y0 - 18 * Math.sin(t * Math.PI);
          s.aura = 0.3 * Math.sin(t * Math.PI);
        }, E.outC);
      })
      .then(function () { s.ry = 180; s.sc = PS; self.apply(); });
  };

  // 4. 表を見てのリアクション
  Stage.prototype.react = function (tok, result) {
    var self = this, s = this.s, PS = this.PS, c = this.center();
    if (result === 'hime') {
      Sound.fanfare();
      var size = c.h * 2.4;
      var rays = this.particle(this.fxBack, 'cf-rays', c.x, c.y, size, [
        { transform: 'rotate(0deg) scale(.3)', opacity: 0 }, { transform: 'rotate(40deg) scale(1)', opacity: 1, offset: 0.25 }, { transform: 'rotate(160deg) scale(1.05)', opacity: 1, offset: 0.85 }, { transform: 'rotate(190deg) scale(1.1)', opacity: 0 }
      ], { dur: 2400, easing: 'linear' });
      this.particle(this.fxBack, 'cf-orb', c.x, c.y, c.h * 1.4, [{ transform: 'scale(.5)', opacity: 0 }, { transform: 'scale(1)', opacity: 0.9, offset: 0.3 }, { transform: 'scale(1.1)', opacity: 0 }], { dur: 1600 });
      this.particle(this.fx, 'cf-ring', c.x, c.y, c.w * 0.8, [{ transform: 'scale(.3)', opacity: 1 }, { transform: 'scale(2.6)', opacity: 0 }], { dur: 800 });
      this.sparkleBurst(c.x, c.y, 18, c.w * 1.1);
      this.confetti(c.x, c.y - c.h * 0.2, 46);
      return this.tween(tok, 900, function (e, t) {
        s.sc = PS * (1 + 0.1 * Math.sin(t * Math.PI) * (1 - t * 0.3));
        s.rz = Math.sin(t * Math.PI * 3) * 4 * (1 - t);
        s.aura = 0.8 * Math.sin(t * Math.PI);
      }).then(function () { return self.wait(tok, 700); });
    }
    if (result === 'bouzu') {
      Sound.gong();
      for (var i = 0; i < 3; i++) {
        this.particle(this.fxBack, 'cf-gongring', c.x, c.y, c.w * 0.9, [{ transform: 'scale(.6)', opacity: 0.9 }, { transform: 'scale(2.4)', opacity: 0 }], { dur: 1400, delay: i * 260 });
      }
      this.particle(this.fx, 'cf-gong', c.x, c.y - c.h * 0.62, 0, [
        { transform: 'translate(-50%,0) scale(.6)', opacity: 0 }, { transform: 'translate(-50%,-6px) scale(1.1)', opacity: 1, offset: 0.2 }, { transform: 'translate(-50%,-10px) scale(1)', opacity: 1, offset: 0.75 }, { transform: 'translate(-50%,-16px) scale(1)', opacity: 0 }
      ], { dur: 1500, text: 'ゴーン' });
      var y0 = s.y;
      // ずっこける：ガクッと落ちて傾き、ぷるぷる
      return this.tween(tok, 260, function (e) { s.y = y0 + 26 * e; s.rz = 14 * e; s.sy = lerp(1, 0.86, e); s.sx = 2 - s.sy; }, E.inQ)
        .then(function () {
          var cc = self.center();
          for (var k = 0; k < 5; k++) {
            var dir = k % 2 ? 1 : -1;
            self.particle(self.fx, 'cf-puff', cc.x + dir * cc.w * rand(0.1, 0.4), cc.y + cc.h * 0.45, rand(16, 26), [
              { transform: 'translate(0,0) scale(.4)', opacity: 0.8 }, { transform: 'translate(' + dir * rand(14, 34) + 'px,-10px) scale(1.2)', opacity: 0 }
            ], { dur: 550 });
          }
          return self.tween(tok, 700, function (e, t) { s.sy = lerp(0.86, 1, E.outElastic(t)); s.sx = 2 - s.sy; s.rz = 14 - 6 * e + Math.sin(t * Math.PI * 8) * 1.5 * (1 - t); });
        })
        .then(function () { return self.wait(tok, 500); });
    }
    // ふつう：ぴょこっと小さくよろこぶ
    Sound.chime();
    this.sparkleBurst(c.x, c.y - c.h * 0.3, 8, c.w * 0.6);
    var yb = s.y;
    return this.tween(tok, 520, function (e, t) {
      var p = Math.sin(t * Math.PI);
      s.y = yb - 22 * p;
      s.sy = t < 0.15 ? lerp(1, 0.9, t / 0.15) : (t < 0.5 ? lerp(0.9, 1.08, (t - 0.15) / 0.35) : lerp(1.08, 1, (t - 0.5) / 0.5)); s.sx = 2 - s.sy;
    }).then(function () { return self.wait(tok, 300); });
  };

  Stage.prototype.confetti = function (x, y, n) {
    var colors = ['#ff5a7a', '#ffd23a', '#4fb3ff', '#7ae08a', '#c58bff', '#ff9a3a', '#ffffff'];
    for (var i = 0; i < n; i++) {
      var a = rand(-Math.PI * 0.95, -Math.PI * 0.05), sp = rand(this.cw * 0.8, this.cw * 1.9);
      var dx = Math.cos(a) * sp, dy = Math.sin(a) * sp, fall = rand(this.H * 0.35, this.H * 0.6);
      var w = rand(6, 10), h = rand(10, 16), rot = rand(360, 1080) * (Math.random() < 0.5 ? -1 : 1);
      var d = this.particle(this.fx, 'cf-conf', x, y, w, [
        { transform: 'translate(0,0) rotate(0deg) rotateX(0deg)', opacity: 1 },
        { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(' + rot * 0.4 + 'deg) rotateX(360deg)', opacity: 1, offset: 0.35 },
        { transform: 'translate(' + (dx * 1.25 + rand(-30, 30)) + 'px,' + (dy + fall) + 'px) rotate(' + rot + 'deg) rotateX(1080deg)', opacity: 0 }
      ], { dur: rand(1600, 2400), easing: 'cubic-bezier(.2,.7,.4,1)', bg: colors[i % colors.length] });
      d.style.height = h + 'px';
    }
  };

  // ---------- 外から呼ぶ入口 ----------
  function stageOf(container) {
    if (!container) throw new Error('CardFlip: container がありません');
    if (!container.__cardflip) container.__cardflip = new Stage(container);
    return container.__cardflip;
  }
  window.CardFlip = {
    play: function (container, opts) { return stageOf(container).play(opts); },
    reset: function (container) { stageOf(container).reset(); },
    unlockSound: function () { Sound.unlock(); },
    setMuted: function (b) { Sound.setMuted(b); },
    // 裏の絵（寝ている札。顔はまだない）。グラデーションの定義もここで用意する
    backHTML: function () { if (document.body) injectOnce(); return backSVG(false); },
    // 表の絵（ゲームでは姫と坊主の「特別な札」に使う）。'hime' / 'bouzu' / 'tori' など
    frontHTML: function (kind) { if (document.body) injectOnce(); return FRONTS[kind] || ''; }
  };
})();

