// お姫さまの顔違い（見本ページ用）。選ばれた案を claude.js の FRONTS.hime に入れる
// 座標は claude.js の札と同じ 200×280
(function () {
  'use strict';
  var DEFS =
    '<linearGradient id="hvPaper" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fffbf1"/><stop offset=".6" stop-color="#fbefd2"/><stop offset="1" stop-color="#f1dcaa"/></linearGradient>' +
    '<linearGradient id="hvGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbe7a1"/><stop offset=".45" stop-color="#d7a63a"/><stop offset=".7" stop-color="#f5d882"/><stop offset="1" stop-color="#b8862a"/></linearGradient>' +
    '<radialGradient id="hvSkin" cx=".42" cy=".38" r=".7"><stop offset="0" stop-color="#fff3e8"/><stop offset=".7" stop-color="#fcd8bf"/><stop offset="1" stop-color="#f0b996"/></radialGradient>' +
    '<radialGradient id="hvPinkBg" cx=".5" cy=".42" r=".7"><stop offset="0" stop-color="#fff6fa"/><stop offset="1" stop-color="#ffc7dc"/></radialGradient>' +
    '<radialGradient id="hvLilacBg" cx=".5" cy=".42" r=".7"><stop offset="0" stop-color="#fbf7ff"/><stop offset="1" stop-color="#dccbf5"/></radialGradient>' +
    '<radialGradient id="hvMintBg" cx=".5" cy=".42" r=".7"><stop offset="0" stop-color="#f7fffb"/><stop offset="1" stop-color="#c3ead8"/></radialGradient>' +
    '<radialGradient id="hvPeachBg" cx=".5" cy=".42" r=".7"><stop offset="0" stop-color="#fffaf3"/><stop offset="1" stop-color="#ffd6c2"/></radialGradient>' +
    '<linearGradient id="hvBlonde" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd877"/><stop offset="1" stop-color="#d08a2a"/></linearGradient>' +
    '<linearGradient id="hvBrown" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9a5a35"/><stop offset="1" stop-color="#5e3119"/></linearGradient>' +
    '<linearGradient id="hvPinkHair" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffb3cf"/><stop offset="1" stop-color="#e06a98"/></linearGradient>' +
    '<linearGradient id="hvBlack" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a3a5a"/><stop offset="1" stop-color="#231a30"/></linearGradient>' +
    '<linearGradient id="hvDressPink" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffa6c8"/><stop offset="1" stop-color="#dc5586"/></linearGradient>' +
    '<linearGradient id="hvDressLilac" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#cdb0f5"/><stop offset="1" stop-color="#8a62cf"/></linearGradient>' +
    '<linearGradient id="hvDressMint" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a8e8c9"/><stop offset="1" stop-color="#3fae86"/></linearGradient>' +
    '<linearGradient id="hvDressRose" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffc2a8"/><stop offset="1" stop-color="#e2704f"/></linearGradient>' +
    '<radialGradient id="hvIrisBlue" cx=".4" cy=".3" r=".75"><stop offset="0" stop-color="#bcd4ff"/><stop offset=".5" stop-color="#4f73d9"/><stop offset="1" stop-color="#1f2c72"/></radialGradient>' +
    '<radialGradient id="hvIrisViolet" cx=".4" cy=".3" r=".75"><stop offset="0" stop-color="#e2cdff"/><stop offset=".5" stop-color="#8a5ad6"/><stop offset="1" stop-color="#3a1f6e"/></radialGradient>' +
    '<radialGradient id="hvIrisBrown" cx=".4" cy=".3" r=".75"><stop offset="0" stop-color="#f3cf9a"/><stop offset=".5" stop-color="#a0602e"/><stop offset="1" stop-color="#4a2410"/></radialGradient>' +
    '<radialGradient id="hvIrisGreen" cx=".4" cy=".3" r=".75"><stop offset="0" stop-color="#d4f5c8"/><stop offset=".5" stop-color="#4aa36a"/><stop offset="1" stop-color="#1c4a2e"/></radialGradient>' +
    '<radialGradient id="hvGem" cx=".35" cy=".3" r=".7"><stop offset="0" stop-color="#ffd0d6"/><stop offset=".5" stop-color="#e8304a"/><stop offset="1" stop-color="#8a0f22"/></radialGradient>' +
    '<radialGradient id="hvGemB" cx=".35" cy=".3" r=".7"><stop offset="0" stop-color="#d6ecff"/><stop offset=".5" stop-color="#3b84e8"/><stop offset="1" stop-color="#173f8a"/></radialGradient>';

  var CORNER = '<path d="M20 70 C20 40 40 20 70 20" fill="none" stroke="#c99a3a" stroke-width="2" stroke-linecap="round"/>' +
    '<path d="M30 52 C30 38 38 30 52 30" fill="none" stroke="#c99a3a" stroke-width="1.2" opacity=".6"/>' +
    '<circle cx="78" cy="20" r="2.2" fill="#c99a3a"/><circle cx="20" cy="78" r="2.2" fill="#c99a3a"/>';
  function frame(inner, bg) {
    return '<svg viewBox="0 0 200 280" xmlns="http://www.w3.org/2000/svg">' +
      '<rect x="3" y="3" width="194" height="274" rx="18" fill="url(#hvPaper)"/>' +
      '<rect x="14" y="14" width="172" height="252" rx="12" fill="url(#' + bg + ')"/>' + inner +
      '<rect x="3" y="3" width="194" height="274" rx="18" fill="none" stroke="url(#hvGold)" stroke-width="5"/>' +
      '<rect x="12" y="12" width="176" height="256" rx="12" fill="none" stroke="#d7b35a" stroke-width="1.4" opacity=".8"/>' +
      '<g>' + CORNER + '</g><g transform="translate(200,0) scale(-1,1)">' + CORNER + '</g>' +
      '<g transform="translate(0,280) scale(1,-1)">' + CORNER + '</g><g transform="translate(200,280) scale(-1,-1)">' + CORNER + '</g></svg>';
  }
  function star(x, y, r, c, o) {
    var t = r * 0.3;
    return '<path d="M' + x + ' ' + (y - r) + ' L' + (x + t) + ' ' + (y - t) + ' L' + (x + r) + ' ' + y + ' L' + (x + t) + ' ' + (y + t) + ' L' + x + ' ' + (y + r) + ' L' + (x - t) + ' ' + (y + t) + ' L' + (x - r) + ' ' + y + ' L' + (x - t) + ' ' + (y - t) + ' Z" fill="' + c + '" opacity="' + (o || 1) + '"/>';
  }
  // 大きな目：まつげ・二つのハイライトつき
  function eye(cx, cy, iris, flip) {
    var s = flip ? -1 : 1, o = -s;   // o：目じりの向き（外側）
    return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="9" ry="11" fill="#fff"/>' +
      '<ellipse cx="' + cx + '" cy="' + (cy + 1) + '" rx="7.6" ry="9.6" fill="url(#' + iris + ')"/>' +
      '<ellipse cx="' + cx + '" cy="' + (cy + 2) + '" rx="3.6" ry="4.8" fill="#1a1230"/>' +
      '<circle cx="' + (cx - 3 * s) + '" cy="' + (cy - 3.5) + '" r="3.1" fill="#fff"/>' +
      '<circle cx="' + (cx + 3 * s) + '" cy="' + (cy + 5) + '" r="1.5" fill="#fff" opacity=".9"/>' +
      '<path d="M' + (cx - 10) + ' ' + (cy - 5) + ' Q' + cx + ' ' + (cy - 15) + ' ' + (cx + 10) + ' ' + (cy - 5) + '" fill="none" stroke="#2a1a2a" stroke-width="2.6" stroke-linecap="round"/>' +
      '<path d="M' + (cx + 9 * o) + ' ' + (cy - 6) + ' l' + (4 * o) + ' -3 M' + (cx + 10 * o) + ' ' + (cy - 3) + ' l' + (4 * o) + ' -1" stroke="#2a1a2a" stroke-width="1.7" stroke-linecap="round"/>';
  }
  function brows(color, lift) {
    var y = 131 - (lift || 0);   // やさしいハの字ぎみ：内側を少し下げない
    return '<path d="M74 ' + (y + 2) + ' Q82 ' + (y - 3) + ' 90 ' + y + '" fill="none" stroke="' + color + '" stroke-width="2" stroke-linecap="round" opacity=".9"/>' +
      '<path d="M110 ' + y + ' Q118 ' + (y - 3) + ' 126 ' + (y + 2) + '" fill="none" stroke="' + color + '" stroke-width="2" stroke-linecap="round" opacity=".9"/>';
  }
  var BLUSH = '<ellipse cx="72" cy="169" rx="8" ry="4.6" fill="#ff8fa6" opacity=".5"/><ellipse cx="128" cy="169" rx="8" ry="4.6" fill="#ff8fa6" opacity=".5"/>';
  var NOSE = '<path d="M99 164 q1.5 1.5 3 0" fill="none" stroke="#e0a080" stroke-width="1.6" stroke-linecap="round"/>';
  var SMILE = '<path d="M92 174 Q100 181 108 174" fill="none" stroke="#c84a5e" stroke-width="2.6" stroke-linecap="round"/>';
  var OPEN = '<path d="M91 172 Q100 185 109 172 Q100 175 91 172 Z" fill="#c8455c"/><path d="M95 178 Q100 182 105 178 Q100 176 95 178 Z" fill="#ff9aa8"/>';
  var FACE = '<rect x="92" y="186" width="16" height="22" rx="6" fill="#f8c9a8"/><circle cx="100" cy="146" r="44" fill="url(#hvSkin)"/>';
  function crown(y) {
    return '<path d="M70 ' + (y + 26) + ' L75 ' + y + ' L87 ' + (y + 17) + ' L100 ' + (y - 6) + ' L113 ' + (y + 17) + ' L125 ' + y + ' L130 ' + (y + 26) + ' Q100 ' + (y + 19) + ' 70 ' + (y + 26) + ' Z" fill="url(#hvGold)" stroke="#a8781c" stroke-width="1.4" stroke-linejoin="round"/>' +
      '<circle cx="100" cy="' + (y + 13) + '" r="5" fill="url(#hvGem)"/><circle cx="82" cy="' + (y + 19) + '" r="3" fill="url(#hvGemB)"/><circle cx="118" cy="' + (y + 19) + '" r="3" fill="url(#hvGemB)"/>' +
      '<circle cx="75" cy="' + y + '" r="2.6" fill="#fff6c8"/><circle cx="100" cy="' + (y - 6) + '" r="3" fill="#fff6c8"/><circle cx="125" cy="' + y + '" r="2.6" fill="#fff6c8"/>';
  }
  function tiara(y) {
    return '<path d="M74 ' + (y + 12) + ' Q100 ' + (y - 4) + ' 126 ' + (y + 12) + '" fill="none" stroke="url(#hvGold)" stroke-width="4" stroke-linecap="round"/>' +
      '<path d="M100 ' + (y - 12) + ' l5 9 -5 7 -5 -7 Z" fill="url(#hvGold)" stroke="#a8781c" stroke-width="1"/>' +
      '<circle cx="100" cy="' + (y - 4) + '" r="3" fill="url(#hvGemB)"/>' +
      '<circle cx="86" cy="' + (y + 3) + '" r="2.2" fill="#fff6c8"/><circle cx="114" cy="' + (y + 3) + '" r="2.2" fill="#fff6c8"/>';
  }
  function dress(fill, trim) {
    return '<path d="M54 266 Q56 214 100 205 Q144 214 146 266 Z" fill="url(#' + fill + ')"/>' +
      '<path d="M78 213 Q100 230 122 213 Q112 207 100 207 Q88 207 78 213 Z" fill="' + (trim || '#fff') + '" opacity=".92"/>' +
      '<path d="M66 230 Q72 222 80 226 M134 230 Q128 222 120 226" fill="none" stroke="#fff" stroke-width="2" opacity=".5" stroke-linecap="round"/>';
  }

  var V = {};
  // A：やさしい（金髪ロング＋王冠、ピンクのドレス）。いまの絵をかわいく直した案
  V.a = { name: 'A やさしい', note: '金髪ロング・王冠・ピンク。いまの絵を直した案',
    svg: frame(
      star(36, 52, 7, '#f4c430', .8) + star(164, 70, 5, '#f4c430', .8) + star(156, 230, 6, '#f4c430', .7) + star(42, 214, 4, '#f4c430', .7) +
      '<path d="M50 162 Q42 98 100 90 Q158 98 150 162 Q158 214 136 222 Q128 206 130 190 L70 190 Q72 206 64 222 Q42 214 50 162 Z" fill="url(#hvBlonde)"/>' +
      dress('hvDressPink') + FACE +
      '<path d="M56 146 Q58 102 100 100 Q142 102 144 146 Q134 122 116 118 Q112 128 100 124 Q86 130 78 118 Q62 126 56 146 Z" fill="url(#hvBlonde)"/>' +
      '<path d="M66 112 Q74 104 84 106" stroke="#fff" stroke-width="2.4" opacity=".55" fill="none" stroke-linecap="round"/>' +
      crown(78) + brows('#a0662a') + eye(83, 154, 'hvIrisBlue') + eye(117, 154, 'hvIrisBlue', true) + NOSE + BLUSH + SMILE,
      'hvPinkBg') };
  // B：げんき（茶色のおだんご2つ＋ティアラ、口を開けてニコッ、ミントのドレス）
  V.b = { name: 'B げんき', note: '茶色のおだんご・ティアラ・ミント。口を開けてニコッ',
    svg: frame(
      star(40, 60, 6, '#7fcf9a', .9) + star(162, 62, 6, '#f4c430', .8) + star(158, 226, 5, '#7fcf9a', .8) + star(40, 220, 5, '#f4c430', .7) +
      '<circle cx="60" cy="104" r="20" fill="url(#hvBrown)"/><circle cx="140" cy="104" r="20" fill="url(#hvBrown)"/>' +
      '<path d="M48 150 Q46 100 100 94 Q154 100 152 150 Q150 178 140 186 L60 186 Q50 178 48 150 Z" fill="url(#hvBrown)"/>' +
      dress('hvDressMint') + FACE +
      '<path d="M57 146 Q60 104 100 102 Q140 104 143 146 Q130 126 120 124 L116 132 L108 122 L100 132 L92 122 L84 132 L80 124 Q68 128 57 146 Z" fill="url(#hvBrown)"/>' +
      '<circle cx="60" cy="104" r="20" fill="none" stroke="#b57a50" stroke-width="1.4" opacity=".5"/><circle cx="140" cy="104" r="20" fill="none" stroke="#b57a50" stroke-width="1.4" opacity=".5"/>' +
      '<path d="M50 98 l8 -6 M142 92 l8 6" stroke="#ffd877" stroke-width="3" stroke-linecap="round"/>' +
      tiara(102) + brows('#5e3119', 3) + eye(83, 154, 'hvIrisBrown') + eye(117, 154, 'hvIrisBrown', true) + NOSE + BLUSH + OPEN,
      'hvMintBg') };
  // C：おしとやか（黒髪ロング＋横に花、むらさきのドレス）
  V.c = { name: 'C おしとやか', note: '黒髪ロング・お花かざり・むらさき',
    svg: frame(
      star(38, 56, 6, '#c6a8f0', .9) + star(162, 74, 5, '#f4c430', .8) + star(158, 222, 6, '#c6a8f0', .8) + star(42, 210, 4, '#f4c430', .7) +
      '<path d="M48 160 Q40 96 100 90 Q160 96 152 160 Q160 230 140 240 Q132 218 134 196 L66 196 Q68 218 60 240 Q40 230 48 160 Z" fill="url(#hvBlack)"/>' +
      dress('hvDressLilac') + FACE +
      '<path d="M56 150 Q56 102 100 100 Q144 102 144 150 Q140 128 126 120 Q118 124 104 120 Q100 132 88 130 Q72 128 56 150 Z" fill="url(#hvBlack)"/>' +
      '<path d="M68 110 Q78 102 90 104" stroke="#9a86c8" stroke-width="2.4" opacity=".6" fill="none" stroke-linecap="round"/>' +
      '<g transform="translate(136 112)">' +
        '<circle cx="0" cy="-8" r="6" fill="#ffb3cf"/><circle cx="7.6" cy="-2.5" r="6" fill="#ffb3cf"/><circle cx="4.7" cy="6.5" r="6" fill="#ffb3cf"/><circle cx="-4.7" cy="6.5" r="6" fill="#ffb3cf"/><circle cx="-7.6" cy="-2.5" r="6" fill="#ffb3cf"/>' +
        '<circle r="4" fill="#ffd877"/></g>' +
      '<path d="M84 100 L88 88 L94 96 L100 84 L106 96 L112 88 L116 100 Q100 96 84 100 Z" fill="url(#hvGold)" stroke="#a8781c" stroke-width="1.1" stroke-linejoin="round"/>' +
      '<circle cx="100" cy="94" r="2.6" fill="url(#hvGem)"/>' +
      brows('#2a1f38') + eye(83, 154, 'hvIrisViolet') + eye(117, 154, 'hvIrisViolet', true) + NOSE + BLUSH + SMILE,
      'hvLilacBg') };
  // D：ふわふわ（ピンクのウェーブ髪＋大きなリボン＋王冠、ローズのドレス）
  V.d = { name: 'D ふわふわ', note: 'ピンクのくるくる髪・リボン・王冠',
    svg: frame(
      star(40, 52, 7, '#ff9cc0', .8) + star(162, 66, 5, '#f4c430', .8) + star(156, 228, 6, '#ff9cc0', .7) + star(42, 214, 5, '#f4c430', .7) +
      '<path d="M48 156 Q36 100 100 90 Q164 100 152 156 Q166 176 150 190 Q160 206 140 214 Q132 200 132 190 L68 190 Q68 200 60 214 Q40 206 50 190 Q34 176 48 156 Z" fill="url(#hvPinkHair)"/>' +
      '<circle cx="46" cy="176" r="10" fill="url(#hvPinkHair)"/><circle cx="154" cy="176" r="10" fill="url(#hvPinkHair)"/>' +
      dress('hvDressRose') + FACE +
      '<path d="M56 146 Q56 104 100 101 Q144 104 144 146 Q138 126 124 120 Q122 132 108 126 Q100 134 92 126 Q78 132 76 120 Q62 126 56 146 Z" fill="url(#hvPinkHair)"/>' +
      '<path d="M66 112 Q74 104 84 106" stroke="#fff" stroke-width="2.4" opacity=".55" fill="none" stroke-linecap="round"/>' +
      crown(78) +
      '<g transform="translate(100 210)"><path d="M0 0 L-16 -8 Q-20 0 -16 8 Z M0 0 L16 -8 Q20 0 16 8 Z" fill="#fff"/><circle r="4" fill="#ffd877"/></g>' +
      brows('#c25a84') + eye(83, 154, 'hvIrisGreen') + eye(117, 154, 'hvIrisGreen', true) + NOSE + BLUSH + SMILE,
      'hvPeachBg') };

  window.HIME_VARIANTS = { defs: '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' + DEFS + '</defs></svg>', list: V };
})();
