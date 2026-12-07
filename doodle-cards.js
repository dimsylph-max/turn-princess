// 手描き風の札（テーマ d：てがきのおへや 用）
// 太い墨の線＋くすみパステル。座標はめくり演出（entries/lib/claude.js）と同じ 200×280。
// 裏の顔は claude.js の表情グループ（x-brow / x-open …）と同じクラス名で描くので、めくり演出の表情切り替えがそのまま動く。
(function () {
  'use strict';
  var INK = '#2b2422';
  var PINK = '#e7a2b4', BLUE = '#a9c6cc', GREEN = '#bfd19a', MUSTARD = '#efcb72', LILAC = '#c8a7cb';
  var PAPER = '#fbf1e3', SKIN = '#f6d9c4', CHEEK = '#ef9fae', MOUTH = '#d0685f';

  // ---- 部品 ----
  function P(d, fill, sw, extra) {
    return '<path d="' + d + '" fill="' + (fill || 'none') + '" stroke="' + INK + '" stroke-width="' + (sw || 4) +
      '" stroke-linecap="round" stroke-linejoin="round"' + (extra || '') + '/>';
  }
  function C(cx, cy, r, fill, sw) {
    return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="' + (fill || 'none') + '"' +
      (sw === 0 ? '' : ' stroke="' + INK + '" stroke-width="' + (sw || 3) + '"') + '/>';
  }
  function E(cx, cy, rx, ry, fill, sw) {
    return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + (fill || 'none') + '"' +
      (sw === 0 ? '' : ' stroke="' + INK + '" stroke-width="' + (sw || 3) + '"') + '/>';
  }
  function starD(cx, cy, R, r) {
    var d = '';
    for (var i = 0; i < 10; i++) {
      var a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r : R;
      d += (i ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(1) + ' ' + (cy + rr * Math.sin(a)).toFixed(1) + ' ';
    }
    return d + 'Z';
  }
  function star(cx, cy, R, fill, sw) { return P(starD(cx, cy, R, R * 0.48), fill || MUSTARD, sw || 2.6); }
  function heart(x, y, s, fill) {
    return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
      P('M0 7 C-11 -1 -10 -12 -2.5 -10.5 C-1 -10 0 -8.5 0 -7 C0 -8.5 1 -10 2.5 -10.5 C10 -12 11 -1 0 7 Z', fill || PINK, 2.6 / s) + '</g>';
  }
  function spark(x, y, s) {
    s = s || 7;
    return P('M' + x + ' ' + (y - s) + ' L' + x + ' ' + (y + s) + ' M' + (x - s) + ' ' + y + ' L' + (x + s) + ' ' + y, 'none', 2.6);
  }
  function blob(d, fill) { return '<path d="' + d + '" fill="' + fill + '"/>'; }
  function cheeks(x1, x2, y, rx) { return E(x1, y, rx || 9, (rx || 9) * 0.6, CHEEK, 0) + E(x2, y, rx || 9, (rx || 9) * 0.6, CHEEK, 0); }

  // 札のふち（少しゆがんだ角丸）と、内側の点線
  var OUT = 'M20 5 C70 3 130 7 180 4.5 Q196 5 195.5 21 C197 90 192.5 190 196 258 Q195.5 275.5 179 275 C130 277 70 272.5 21 275.5 Q4.5 275 5 258 C3 190 7.5 90 4 22 Q4.5 5.5 20 5 Z';
  var IN = 'M30 17 C75 15 125 19 170 16.5 Q184 17.5 183.5 31 C185 95 180.5 185 184 249 Q183.5 263 170 262.5 C125 264.5 75 260.5 30 263.5 Q16.5 263 17 249 C15 185 19.5 95 16 31 Q16.5 17.5 30 17 Z';
  function card(bg, inner) {
    return '<svg viewBox="0 0 200 280" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      P(OUT, bg, 5) +
      P(IN, 'none', 1.8, ' stroke-dasharray="1 8" opacity=".45"') +
      inner + '</svg>';
  }

  // ---- 裏 ----
  var BACK_BG = '#eab4bf';
  var BACK_DOTS = (function () {
    var h = '';
    for (var row = 0; row < 8; row++) {
      for (var col = 0; col < 6; col++) {
        var x = 30 + col * 28 + (row % 2 ? 14 : 0), y = 32 + row * 31;
        if (x > 178) continue;
        var dx = (x - 100) / 80, dy = (y - 140) / 98;
        if (dx * dx + dy * dy < 1) continue;
        h += C(x, y, 4.2, '#f8e2e3', 0);
      }
    }
    return h;
  })();
  var BLOB = 'M100 54 C140 51 171 90 168 140 C170 189 142 228 100 226 C57 228 29 190 32 140 C30 91 61 52 100 54 Z';
  var BOW = '<g transform="translate(100 206)">' + P('M0 0 L-24 -13 Q-30 0 -24 13 Z', MUSTARD, 3) + P('M0 0 L24 -13 Q30 0 24 13 Z', MUSTARD, 3) +
    '<rect x="-6" y="-7" width="12" height="14" rx="4" fill="' + MUSTARD + '" stroke="' + INK + '" stroke-width="3"/></g>';
  var CORNERS = star(40, 38, 8, MUSTARD) + spark(160, 40, 6) + spark(40, 242, 6) + star(160, 242, 8, BLUE);
  function backBase(center) {
    return card(BACK_BG, BACK_DOTS + CORNERS + P(BLOB, PAPER, 4) + center);
  }

  var L = 70, R = 130, EY = 128;
  function eyeOpen(cx, cy, dy, cls) {
    dy = dy || 0;
    return '<g' + (cls ? ' class="' + cls + '"' : '') + '>' + E(cx, cy + dy, 8, 11, INK, 0) + C(cx - 2.6, cy + dy - 4, 3, '#fff', 0) + '</g>';
  }
  function eyeBig(cx, cy) {
    return '<g class="cf-eye">' + C(cx, cy, 14, '#fff', 3.5) + C(cx, cy + 1, 5, INK, 0) + C(cx - 1.6, cy - 1, 1.6, '#fff', 0) + '</g>';
  }
  function arcs(y1, y2, sw) { // 左右の目の弧（y1 端、y2 まんなか）
    return P('M58 ' + y1 + ' Q70 ' + y2 + ' 82 ' + y1, 'none', sw) + P('M118 ' + y1 + ' Q130 ' + y2 + ' 142 ' + y1, 'none', sw);
  }
  var BROW = arcs(100, 94, 3.5);
  var MSMILE = P('M86 162 Q100 176 114 162', 'none', 3.5);
  var MGRIN = P('M84 160 Q100 188 116 160 Z', MOUTH, 3.5) + '<path d="M92 172 Q100 182 108 172 Q100 168 92 172 Z" fill="' + PINK + '"/>';
  function hide(cls, inner) { return '<g class="' + cls + '" style="display:none">' + inner + '</g>'; }
  function show(cls, inner) { return '<g class="' + cls + '">' + inner + '</g>'; }
  var FACE =
    '<g class="cf-facegrp">' + cheeks(58, 142, 156, 11) +
      show('x-brow', BROW) +
      hide('x-browup', arcs(92, 84, 3.5)) +
      hide('x-browworry', P('M58 96 Q70 97 82 90', 'none', 3.5) + P('M118 90 Q130 97 142 96', 'none', 3.5)) +
      hide('x-open', eyeOpen(L, EY, 0, 'cf-eye') + eyeOpen(R, EY, 0, 'cf-eye')) +
      hide('x-up', eyeOpen(L, EY, -7, 'cf-eye') + eyeOpen(R, EY, -7, 'cf-eye')) +
      hide('x-big', eyeBig(L, EY - 2) + eyeBig(R, EY - 2)) +
      show('x-closed', arcs(128, 136, 3.5)) +
      hide('x-happy', arcs(132, 118, 4)) +
      hide('x-wink', eyeOpen(L, EY, 0, 'cf-eye') + P('M118 132 Q130 118 142 132', 'none', 4) + star(154, 108, 8, MUSTARD)) +
      hide('x-dizzy', P('M61 119 L79 137 M79 119 L61 137 M121 119 L139 137 M139 119 L121 137', 'none', 3.6)) +
      show('x-msleep', P('M94 166 Q100 170 106 166', 'none', 3)) +
      hide('x-msmile', MSMILE) +
      hide('x-mgrin', MGRIN) +
      hide('x-mo', E(100, 168, 7, 9, MOUTH, 3)) +
      hide('x-mworry', P('M86 170 Q93 162 100 170 Q107 178 114 170', 'none', 3.5)) +
      hide('x-sweat', P('M156 86 Q147 102 156 109 Q165 102 156 86 Z', BLUE, 2.5)) +
      BOW +
    '</g>';
  // 顔なしの裏（山札・とんでいる札）：まんなかに星
  var BACK_PLAIN = backBase(star(100, 134, 28, MUSTARD, 3.5) + spark(66, 102, 5) + spark(136, 176, 5) + heart(100, 192, 0.9, PINK));
  var BACK_FACE = backBase(FACE);
  // タイトルの札：表情（normal / blink / wink / grin）を data-expr で切り替える
  var TITLE_BACK = backBase(
    cheeks(58, 142, 156, 11) + BROW +
    '<g class="expr expr-normal">' + eyeOpen(L, EY) + eyeOpen(R, EY) + MSMILE + '</g>' +
    '<g class="expr expr-blink">' + arcs(128, 136, 3.5) + MSMILE + '</g>' +
    '<g class="expr expr-wink">' + eyeOpen(L, EY) + P('M118 132 Q130 118 142 132', 'none', 4) + star(154, 108, 8, MUSTARD) + MGRIN + '</g>' +
    '<g class="expr expr-grin">' + arcs(132, 118, 4) + MGRIN + '</g>' +
    BOW);

  // ---- 表：ふつうの札 ----
  var GROUND = P('M34 224 Q52 216 70 224 T106 224 T142 224 T166 222', 'none', 3);
  var BACKDROP = 'M100 58 C146 56 172 96 170 138 C172 184 142 214 100 212 C56 214 28 184 30 138 C28 94 56 60 100 58 Z';
  var ART = {
    tori:
      blob(BACKDROP, '#d7e6e8') + GROUND +
      P('M64 146 L40 130 L45 151 L34 162 L64 162', BLUE, 4) +
      P('M60 150 C58 112 88 92 116 100 C146 108 156 140 146 168 C136 196 92 202 72 186 C64 178 60 166 60 150 Z', BLUE, 4.5) +
      P('M76 162 C82 184 118 190 134 170 C120 178 92 178 76 162 Z', PAPER, 3) +
      P('M90 140 C102 126 128 130 132 148 C122 162 100 160 90 140 Z', '#8fb3ba', 3.5) +
      P('M112 101 Q109 88 117 83 M119 101 Q123 90 131 90', 'none', 3) +
      C(124, 122, 4.6, INK, 0) + C(122.6, 120.4, 1.6, '#fff', 0) +
      P('M144 122 L165 129 L144 138 Z', MUSTARD, 3.5) +
      E(134, 140, 6, 3.8, CHEEK, 0) +
      P('M96 196 L94 214 M88 214 L100 214 M116 194 L118 212 M112 212 L124 212', 'none', 3.5) +
      star(152, 60, 8, MUSTARD) + spark(48, 70, 6) + heart(166, 186, 0.7, PINK),
    neko:
      blob(BACKDROP, '#f6e2b5') +
      P('M132 222 C162 222 170 194 152 182', 'none', 13) + P('M132 222 C162 222 170 194 152 182', 'none', 6, '').replace('stroke="' + INK + '"', 'stroke="' + MUSTARD + '"') +
      P('M68 232 C62 190 74 166 100 166 C126 166 138 190 132 232 Z', MUSTARD, 4.5) +
      P('M60 106 L57 64 L90 86 Z', MUSTARD, 4.5) + P('M140 106 L143 64 L110 86 Z', MUSTARD, 4.5) +
      '<path d="M64 96 L63 76 L80 88 Z" fill="' + PINK + '"/><path d="M136 96 L137 76 L120 88 Z" fill="' + PINK + '"/>' +
      P('M54 128 C52 96 74 82 100 82 C126 82 148 96 146 128 C146 158 126 172 100 172 C74 172 54 158 54 128 Z', MUSTARD, 4.5) +
      P('M92 86 L94 98 M100 84 L100 98 M108 86 L106 98', 'none', 3) +
      E(80, 126, 5, 7, INK, 0) + C(78.4, 123.4, 1.7, '#fff', 0) + E(120, 126, 5, 7, INK, 0) + C(118.4, 123.4, 1.7, '#fff', 0) +
      P('M95 139 L105 139 L100 145 Z', PINK, 2.5) +
      P('M100 145 Q100 153 92 152 M100 145 Q100 153 108 152', 'none', 3) +
      P('M70 141 L46 137 M70 148 L46 152 M130 141 L154 137 M130 148 L154 152', 'none', 2.5) +
      cheeks(72, 128, 150, 7) +
      P('M84 232 L84 220 M116 232 L116 220', 'none', 3) +
      heart(42, 58, 0.8, PINK) + star(42, 214, 7, BLUE) + spark(162, 56, 6),
    chou:
      blob(BACKDROP, '#e3eacb') +
      P('M98 128 C80 82 36 72 34 104 C32 130 64 140 98 136 Z', PINK, 4.5) +
      P('M102 128 C120 82 164 72 166 104 C168 130 136 140 102 136 Z', PINK, 4.5) +
      P('M98 140 C70 140 46 160 56 186 C64 204 92 190 98 150 Z', LILAC, 4.5) +
      P('M102 140 C130 140 154 160 144 186 C136 204 108 190 102 150 Z', LILAC, 4.5) +
      C(62, 106, 8, PAPER, 2.6) + C(138, 106, 8, PAPER, 2.6) + C(74, 170, 6, PAPER, 2.6) + C(126, 170, 6, PAPER, 2.6) +
      E(100, 148, 7, 32, INK, 0) + C(100, 110, 9, INK, 0) +
      P('M96 102 Q88 82 80 76 M104 102 Q112 82 120 76', 'none', 3) + C(79, 75, 4, INK, 0) + C(121, 75, 4, INK, 0) +
      P('M150 228 Q172 208 152 196 Q132 186 152 172', 'none', 2.6, ' stroke-dasharray="2 7"') +
      star(44, 216, 8, MUSTARD) + spark(48, 60, 6) + heart(160, 54, 0.7, PINK),
    katatsumuri:
      blob(BACKDROP, '#ebdcec') + GROUND + '<g transform="translate(-12 0)">' +
      P('M40 202 C40 188 60 184 90 186 L150 186 C164 186 168 170 166 152 C166 138 180 134 184 148 C190 172 182 200 160 204 L56 208 C46 208 40 206 40 202 Z', GREEN, 4.5) +
      P('M170 142 L164 114 M180 142 L188 116', 'none', 3.5) +
      C(164, 110, 6.5, '#fff', 3) + C(188, 111, 6.5, '#fff', 3) + C(165, 111, 2.6, INK, 0) + C(189, 112, 2.6, INK, 0) +
      P('M170 162 Q175 167 180 162', 'none', 2.6) + E(184, 170, 4, 2.6, CHEEK, 0) +
      P('M58 150 C52 110 80 90 108 92 C140 94 156 122 150 150 C146 176 120 188 96 186 C74 184 60 170 58 150 Z', LILAC, 4.5) +
      P('M104 142 C104 134 114 134 114 142 C114 154 96 154 94 142 C92 124 120 120 124 142 C128 164 98 172 86 156 C76 140 80 116 104 108', 'none', 3.5) + '</g>' +
      star(46, 64, 8, MUSTARD) + spark(150, 58, 6) + heart(46, 112, 0.6, PINK),
    kinoko:
      blob(BACKDROP, '#f4dadf') + GROUND +
      P('M48 224 L53 211 L58 224 M142 224 L147 209 L152 224', 'none', 3) +
      P('M80 158 C78 190 74 214 82 220 C94 226 108 226 118 220 C126 214 122 190 120 158 Z', '#f6ead8', 4.5) +
      P('M38 160 C34 112 66 78 100 78 C134 78 166 112 162 160 C150 169 50 169 38 160 Z', '#e58c8a', 4.5) +
      C(70, 122, 10, PAPER, 2.6) + C(108, 100, 8, PAPER, 2.6) + C(134, 134, 11, PAPER, 2.6) + C(92, 146, 6, PAPER, 2.6) +
      E(90, 186, 3.6, 4.6, INK, 0) + E(110, 186, 3.6, 4.6, INK, 0) +
      P('M94 198 Q100 203 106 198', 'none', 2.6) + cheeks(84, 116, 196, 5) +
      star(156, 56, 8, MUSTARD) + spark(44, 66, 6) + heart(160, 194, 0.6, PINK)
  };

  // ---- 表：坊主 ----
  var BOUZU =
    blob(BACKDROP, '#ddd7e8') +
    P('M86 50 L83 38 M100 47 L100 34 M114 50 L117 38', 'none', 3) +
    P('M44 252 C46 208 70 188 100 188 C130 188 154 208 156 252 Z', '#a59fbf', 4.5) +
    P('M82 190 L100 216 L118 190 Z', PAPER, 3.5) +
    C(70, 214, 5, '#9a6a48', 2) + C(80, 224, 5, '#9a6a48', 2) + C(92, 230, 5, '#9a6a48', 2) + C(104, 232, 5, '#9a6a48', 2) +
    C(116, 228, 5, '#9a6a48', 2) + C(127, 220, 5, '#9a6a48', 2) +
    E(47, 128, 9, 13, SKIN, 4) + E(153, 128, 9, 13, SKIN, 4) +
    P('M47 124 C45 86 70 66 100 66 C132 66 155 88 153 124 C153 158 130 180 100 180 C70 180 47 160 47 124 Z', SKIN, 4.5) +
    '<path d="M70 86 Q82 76 96 76" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".9"/>' +
    P('M72 114 L85 121 L72 128 M128 114 L115 121 L128 128', 'none', 4) +
    P('M88 152 Q94 146 100 152 Q106 158 112 152', 'none', 3.5) +
    cheeks(70, 130, 144, 8) +
    P('M150 82 Q142 97 150 104 Q158 97 150 82 Z', BLUE, 2.5) +
    P('M36 70 q6 -8 12 0 q6 -8 12 0', 'none', 2.6);

  // ---- 表：お姫さま（a〜d） ----
  var HIME = {
    a: { bg: '#f7dde3', hair: '#efcb72', dress: PINK, sash: MUSTARD, back: 'long', head: 'crown' },
    b: { bg: '#dfece4', hair: '#a8775a', dress: '#b7d3c6', sash: PINK, back: 'bun', head: 'tiara', open: true },
    c: { bg: '#e9def0', hair: '#5a4848', dress: LILAC, sash: MUSTARD, back: 'long', head: 'flower', tiara: true, gem: PINK },
    d: { bg: '#fbe3d6', hair: '#e7a2b4', dress: '#f2c9a6', sash: BLUE, back: 'curly', head: 'ribbon', tiara: true, gem: MUSTARD }
  };
  var FACE_D = 'M58 132 C56 102 76 86 100 86 C124 86 144 102 142 132 C142 162 124 180 100 180 C76 180 58 162 58 132 Z';
  // ふんわりスカートの下からのぞくフリル（すそが波形）
  var FRILL = (function () {
    function yb(x) { var t = (x - 100) / 86; return 318 + 16 * (1 - t * t); }
    var d = 'M14 ' + yb(14).toFixed(1), n = 9, x0 = 14, w = (186 - 14) / n;
    for (var i = 0; i < n; i++) {
      var xa = x0 + i * w, xb = xa + w, xm = (xa + xb) / 2;
      d += ' Q' + xm.toFixed(1) + ' ' + (yb(xm) + 12).toFixed(1) + ' ' + xb.toFixed(1) + ' ' + yb(xb).toFixed(1);
    }
    return d + ' L150 284 L50 284 Z';
  })();
  function hime(v) {
    var o = HIME[v] || HIME.a, h = '';
    h += blob('M100 40 C140 38 162 72 160 108 C162 146 138 170 100 168 C60 170 38 146 40 108 C38 70 60 42 100 40 Z', '#fff7ee');
    // 体ぜんぶ（全身のドレス姿）を 0.8 倍にして札に入れる
    h += '<g transform="translate(20 2) scale(.8)">';
    // うしろ髪
    if (o.back === 'long') h += P('M50 124 C44 80 70 58 100 58 C130 58 156 80 150 124 L158 198 C150 208 136 206 130 198 L70 198 C64 206 50 208 42 198 Z', o.hair, 4.5);
    if (o.back === 'bun') h += C(100, 60, 17, o.hair, 4.5) + P('M52 128 C46 86 70 66 100 66 C130 66 154 86 148 128 Z', o.hair, 4.5);
    if (o.back === 'curly') h += P('M52 120 C40 118 38 140 48 148 C36 156 42 178 58 176 C58 190 76 194 82 184 L118 184 C124 194 142 190 142 176 C158 178 164 156 152 148 C162 140 160 118 148 120 C150 80 128 62 100 62 C72 62 50 80 52 120 Z', o.hair, 4.5);
    // ドレス：フリル → スカート → 胸元 → 身ごろ → リボンの帯 → ふくらんだ袖 → 腕と手
    h += P(FRILL, '#fffaf2', 3.5);
    h += P('M72 246 C58 276 30 298 20 312 Q100 338 180 312 C170 298 142 276 128 246 Z', o.dress, 4.5);
    h += P('M100 254 Q98 290 100 328 M86 254 Q74 290 62 320 M114 254 Q126 290 138 320', 'none', 2.4, ' opacity=".55"');
    h += star(74, 300, 4.5, PAPER, 2) + star(126, 300, 4.5, PAPER, 2) + star(100, 282, 4.5, PAPER, 2) + star(56, 314, 3.5, PAPER, 1.8) + star(144, 314, 3.5, PAPER, 1.8);
    h += '<rect x="91" y="168" width="18" height="30" fill="' + SKIN + '"/>' + P('M91 170 L91 194 M109 170 L109 194', 'none', 4);
    h += P('M78 202 Q100 188 122 202 L126 210 Q113 222 100 210 Q87 222 74 210 Z', SKIN, 3.5);
    h += P('M74 208 Q87 222 100 210 Q113 222 126 208 L131 250 Q100 260 69 250 Z', o.dress, 4.5);
    h += P('M68 246 Q100 258 132 246 L133 257 Q100 269 67 257 Z', o.sash, 3);
    h += '<g transform="translate(100 257)">' + P('M0 0 L-11 -7 Q-14 0 -11 7 Z', o.sash, 2.6) + P('M0 0 L11 -7 Q14 0 11 7 Z', o.sash, 2.6) + C(0, 0, 3.4, o.sash, 2.6) + '</g>';
    h += C(91, 202, 2, '#fff', 1.2) + C(95.5, 205, 2, '#fff', 1.2) + C(100, 206, 2.2, '#fff', 1.2) + C(104.5, 205, 2, '#fff', 1.2) + C(109, 202, 2, '#fff', 1.2);
    h += P('M64 222 C56 242 66 254 86 258', 'none', 13) + P('M136 222 C144 242 134 254 114 258', 'none', 13);
    h += '<path d="M64 222 C56 242 66 254 86 258 M136 222 C144 242 134 254 114 258" fill="none" stroke="' + SKIN + '" stroke-width="6.5" stroke-linecap="round"/>';
    h += E(70, 212, 15, 13, o.dress, 4) + E(130, 212, 15, 13, o.dress, 4);
    h += P('M62 206 Q70 214 78 206 M122 206 Q130 214 138 206', 'none', 2.2, ' opacity=".55"');
    // 手にちいさなお花
    h += '<g transform="translate(100 262)">' + C(-5, -4, 4.4, PINK, 2) + C(5, -4, 4.4, PINK, 2) + C(0, 4, 4.4, PINK, 2) + C(0, 0, 2.6, MUSTARD, 1.6) + '</g>';
    h += C(88, 259, 5.5, SKIN, 3) + C(112, 259, 5.5, SKIN, 3);
    // 顔
    h += P(FACE_D, SKIN, 4.5);
    h += P('M58 128 C56 96 76 82 100 82 C124 82 144 96 142 128 C134 116 126 106 120 98 C110 112 92 116 76 110 C70 116 64 122 58 128 Z', o.hair, 4);
    h += E(84, 138, 5, 7, INK, 0) + C(82.4, 135.4, 1.8, '#fff', 0) + E(116, 138, 5, 7, INK, 0) + C(114.4, 135.4, 1.8, '#fff', 0);
    h += P('M78 124 Q84 120 90 123 M110 123 Q116 120 122 124', 'none', 2.4);
    h += cheeks(75, 125, 154, 8);
    h += o.open ? P('M90 158 Q100 174 110 158 Z', MOUTH, 3) : P('M92 160 Q100 168 108 160', 'none', 3);
    // かざり
    if (o.head === 'crown') h += P('M74 86 L72 58 L86 72 L100 52 L114 72 L128 58 L126 86 Z', MUSTARD, 4) + C(100, 72, 4, PINK, 2.2) + C(86, 78, 2.6, BLUE, 2) + C(114, 78, 2.6, BLUE, 2);
    if (o.head === 'tiara' || o.tiara) h += P('M76 92 L82 74 L91 84 L100 66 L109 84 L118 74 L124 92 Q100 84 76 92 Z', '#e6e3ec', 3.5) + C(100, 80, 3.6, o.gem || BLUE, 2.2);
    if (o.head === 'flower') {
      h += '<g transform="translate(134 94)">' + C(0, -8, 6, PINK, 2.4) + C(7.6, -2.5, 6, PINK, 2.4) + C(4.7, 6.5, 6, PINK, 2.4) +
        C(-4.7, 6.5, 6, PINK, 2.4) + C(-7.6, -2.5, 6, PINK, 2.4) + C(0, 0, 4, MUSTARD, 2.2) + '</g>';
    }
    if (o.head === 'ribbon') h += '<g transform="translate(132 88) rotate(18)">' + P('M0 0 L-18 -11 Q-22 0 -18 11 Z', BLUE, 3) + P('M0 0 L18 -11 Q22 0 18 11 Z', BLUE, 3) + C(0, 0, 4.5, BLUE, 3) + '</g>';
    h += '</g>';
    // きらきら
    h += star(36, 46, 9, MUSTARD) + heart(164, 56, 0.8, PINK) + spark(166, 150, 6) + spark(34, 150, 5) + star(152, 28, 5, PINK, 2.2);
    return card(o.bg, h);
  }

  var FRONT_CACHE = {};
  function front(card0) {
    var key = card0.type === 'hime' ? 'hime-' + (card0.variant || 'a') : card0.type === 'bouzu' ? 'bouzu' : (card0.art || 'tori');
    if (FRONT_CACHE[key]) return FRONT_CACHE[key];
    var svg;
    if (card0.type === 'hime') svg = hime(card0.variant || 'a');
    else if (card0.type === 'bouzu') svg = card('#efeaf3', BOUZU);
    else svg = card(PAPER, ART[card0.art] || ART.tori);
    return (FRONT_CACHE[key] = svg);
  }

  window.DoodleCards = {
    back: function (withFace) { return withFace ? BACK_FACE : BACK_PLAIN; },
    titleBack: function () { return TITLE_BACK; },
    front: front,
    kinds: ['tori', 'neko', 'chou', 'katatsumuri', 'kinoko']
  };
})();
