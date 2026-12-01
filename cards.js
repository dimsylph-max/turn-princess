// カードの絵（SVG）
// 方針：クリーム地＋細い金枠＋墨色のシルエット。原色は「要所」だけ（姫の王冠とリボン）。
// 画風はまだ検討中なので、絵を差し替えるときはこのファイルだけ直せばよい。
'use strict';

window.CardArt = (function () {
  var INK = '#2a2320';
  var CREAM = '#fff8e6';

  // 表面の枠（全カード共通）
  function frame(inner) {
    return '<svg viewBox="0 0 280 392" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<rect x="0" y="0" width="280" height="392" rx="20" fill="' + CREAM + '"/>' +
      '<rect x="11" y="11" width="258" height="370" rx="14" fill="none" stroke="#c9a94f" stroke-width="2.5"/>' +
      '<rect x="19" y="19" width="242" height="354" rx="10" fill="none" stroke="#c9a94f" stroke-width="1" opacity=".55"/>' +
      '<use href="#tp-corner"/><use href="#tp-corner" transform="translate(280,0) scale(-1,1)"/>' +
      '<use href="#tp-corner" transform="translate(0,392) scale(1,-1)"/><use href="#tp-corner" transform="translate(280,392) scale(-1,-1)"/>' +
      '<ellipse cx="140" cy="334" rx="86" ry="9" fill="#efe2bf"/>' +
      inner + '</svg>';
  }

  var ART = {
    // おひめさま：王冠（金）と腰のリボン（赤）だけ色がつく
    hime:
      '<g fill="' + INK + '">' +
        '<path d="M106 112 C100 150 96 188 104 214 C112 222 126 218 132 210 L148 210 C154 218 168 222 176 214 C184 188 180 150 174 112 C170 86 110 86 106 112 Z"/>' +
        '<circle cx="140" cy="114" r="30"/>' +
        '<path d="M133 140 h14 v20 h-14 z"/>' +
        '<path d="M114 166 C122 155 158 155 166 166 L156 214 L124 214 Z"/>' +
        '<circle cx="114" cy="171" r="15"/><circle cx="166" cy="171" r="15"/>' +
        '<path d="M104 178 C97 202 103 224 116 238 L123 232 C114 216 112 198 117 182 Z"/>' +
        '<path d="M176 178 C183 202 177 224 164 238 L157 232 C166 216 168 198 163 182 Z"/>' +
        '<path d="M124 210 C108 238 84 282 66 318 Q78 327 90 318 Q102 331 115 320 Q127 333 140 322 Q153 333 165 320 Q178 331 190 318 Q202 327 214 318 C196 282 172 238 156 210 Z"/>' +
        '<ellipse cx="126" cy="330" rx="10" ry="5"/><ellipse cx="154" cy="330" rx="10" ry="5"/>' +
      '</g>' +
      '<path d="M116 88 L120 60 L130 75 L140 52 L150 75 L160 60 L164 88 Z" fill="#d9a81c" stroke="#b48712" stroke-width="1.5" stroke-linejoin="round"/>' +
      '<circle cx="140" cy="52" r="4" fill="#e23b2e"/><circle cx="120" cy="60" r="3" fill="#2b6fd6"/><circle cx="160" cy="60" r="3" fill="#2b6fd6"/>' +
      '<g fill="#e23b2e"><path d="M140 213 L122 202 L123 225 Z"/><path d="M140 213 L158 202 L157 225 Z"/>' +
        '<path d="M137 216 L128 246 L135 243 L140 220 Z"/><path d="M143 216 L152 246 L145 243 L140 220 Z"/>' +
        '<circle cx="140" cy="213" r="6"/></g>',

    // 坊主さん：まんまるの頭＋おでこのテカリ＋合掌
    bouzu:
      '<g fill="' + INK + '">' +
        '<circle cx="140" cy="128" r="44"/>' +
        '<circle cx="96" cy="134" r="10"/><circle cx="184" cy="134" r="10"/>' +
        '<path d="M98 180 C112 166 168 166 182 180 C202 216 214 262 228 302 C200 322 80 322 52 302 C66 262 78 216 98 180 Z"/>' +
      '</g>' +
      '<path d="M112 104 Q124 90 142 88" fill="none" stroke="' + CREAM + '" stroke-width="7" stroke-linecap="round" opacity=".85"/>' +
      '<g fill="none" stroke="' + CREAM + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity=".9">' +
        '<path d="M140 196 L131 238 Q140 246 149 238 Z"/>' +
        '<path d="M106 196 Q126 216 132 238"/><path d="M174 196 Q154 216 148 238"/>' +
        '<path d="M80 296 Q140 276 200 296"/>' +
      '</g>',

    // ふつうの札（おともだち）
    tori:
      '<path d="M48 276 Q140 254 234 272" fill="none" stroke="' + INK + '" stroke-width="9" stroke-linecap="round"/>' +
      '<path d="M200 268 q14 -18 30 -14 q-10 16 -30 14 z" fill="' + INK + '"/>' +
      '<g fill="' + INK + '">' +
        '<ellipse cx="140" cy="204" rx="58" ry="48"/>' +
        '<circle cx="172" cy="150" r="31"/>' +
        '<path d="M198 144 L224 153 L199 163 Z"/>' +
        '<path d="M90 208 L44 184 L56 214 L42 236 L94 226 Z"/>' +
      '</g>' +
      '<g stroke="' + INK + '" stroke-width="6" stroke-linecap="round"><path d="M126 246 L122 266"/><path d="M152 246 L156 266"/></g>' +
      '<circle cx="181" cy="145" r="4.5" fill="' + CREAM + '"/>' +
      '<path d="M110 196 Q138 228 170 204" fill="none" stroke="' + CREAM + '" stroke-width="3.5" stroke-linecap="round" opacity=".85"/>',

    neko:
      '<g fill="' + INK + '">' +
        '<path d="M98 312 C84 246 102 192 140 188 C178 192 196 246 182 312 Z"/>' +
        '<circle cx="140" cy="160" r="42"/>' +
        '<path d="M104 140 L100 92 L134 122 Z"/><path d="M176 140 L180 92 L146 122 Z"/>' +
      '</g>' +
      '<path d="M178 302 C228 304 242 248 214 214" fill="none" stroke="' + INK + '" stroke-width="15" stroke-linecap="round"/>' +
      '<g fill="none" stroke="' + CREAM + '" stroke-width="3" stroke-linecap="round" opacity=".85"><path d="M124 300 L124 278"/><path d="M156 300 L156 278"/></g>',

    chou:
      '<g fill="' + INK + '">' +
        '<ellipse cx="98" cy="166" rx="54" ry="42" transform="rotate(-28 98 166)"/>' +
        '<ellipse cx="182" cy="166" rx="54" ry="42" transform="rotate(28 182 166)"/>' +
        '<ellipse cx="106" cy="240" rx="38" ry="31" transform="rotate(24 106 240)"/>' +
        '<ellipse cx="174" cy="240" rx="38" ry="31" transform="rotate(-24 174 240)"/>' +
        '<ellipse cx="140" cy="204" rx="9" ry="60"/>' +
        '<circle cx="116" cy="114" r="6"/><circle cx="164" cy="114" r="6"/>' +
      '</g>' +
      '<g fill="none" stroke="' + INK + '" stroke-width="4" stroke-linecap="round"><path d="M136 148 Q128 128 116 114"/><path d="M144 148 Q152 128 164 114"/></g>' +
      '<g fill="' + CREAM + '" opacity=".9"><circle cx="88" cy="162" r="10"/><circle cx="192" cy="162" r="10"/><circle cx="104" cy="244" r="6.5"/><circle cx="176" cy="244" r="6.5"/></g>',

    katatsumuri:
      '<g fill="' + INK + '">' +
        '<path d="M56 304 C56 282 100 278 150 282 L212 284 C234 286 240 302 224 307 L68 309 C60 309 56 307 56 304 Z"/>' +
        '<path d="M186 288 C192 262 198 242 212 234 C224 230 230 240 228 254 L224 288 Z"/>' +
        '<circle cx="128" cy="226" r="64"/>' +
        '<circle cx="204" cy="198" r="7"/><circle cx="236" cy="204" r="7"/>' +
      '</g>' +
      '<g fill="none" stroke="' + INK + '" stroke-width="5" stroke-linecap="round"><path d="M214 238 L205 202"/><path d="M222 238 L234 208"/></g>' +
      '<path d="M128 226 m0 -7 a7 7 0 1 1 -7 7 a16 16 0 1 1 16 16 a28 28 0 1 1 -28 -28 a42 42 0 1 1 42 42" fill="none" stroke="' + CREAM + '" stroke-width="4.5" stroke-linecap="round" opacity=".9"/>',

    kinoko:
      '<g fill="' + INK + '">' +
        '<path d="M64 212 C64 132 216 132 216 212 Q140 230 64 212 Z"/>' +
        '<path d="M116 216 C112 252 110 282 106 304 Q140 316 174 304 C170 282 168 252 164 216 Z"/>' +
      '</g>' +
      '<g fill="' + CREAM + '" opacity=".92"><circle cx="112" cy="170" r="12"/><circle cx="166" cy="160" r="15"/><circle cx="196" cy="196" r="8"/><circle cx="86" cy="198" r="7"/><circle cx="140" cy="198" r="8"/></g>'
  };

  var NORMAL_KINDS = ['tori', 'neko', 'chou', 'katatsumuri', 'kinoko'];

  // 裏面：魔法で命が吹き込まれた、お城の召使いのような顔（Museの試作をもとに表情を追加）
  function eyeOpen(cx, py, px) {
    px = px || 0; py = py || 0;
    return '<ellipse cx="' + cx + '" cy="176" rx="17" ry="13.5" fill="#fff"/>' +
      '<circle cx="' + (cx + px) + '" cy="' + (178 + py) + '" r="9.2" fill="#67798b"/>' +
      '<circle cx="' + (cx + px) + '" cy="' + (178 + py) + '" r="4.8" fill="#383d44"/>' +
      '<circle cx="' + (cx + px - 3.5) + '" cy="' + (174 + py) + '" r="2.7" fill="#fff"/>';
  }
  function lid(cx, side) {
    return '<path d="M' + (cx - 17) + ' 172 Q' + cx + ' 158 ' + (cx + 17) + ' 172" fill="none" stroke="#5b4a2f" stroke-width="3.2" stroke-linecap="round"/>' +
      '<path d="M' + (side < 0 ? (cx - 16) + ' 169 l-5 -4' : (cx + 16) + ' 169 l5 -4') + '" stroke="#5b4a2f" stroke-width="2.4" stroke-linecap="round"/>';
  }
  function brows(y, tiltL, tiltR) {
    return '<path d="M86 ' + (y + (tiltL || 0)) + ' Q104 ' + (y - 8) + ' 122 ' + (y - (tiltL || 0)) + '" fill="none" stroke="#8a6f4d" stroke-width="3.2" stroke-linecap="round"/>' +
      '<path d="M158 ' + (y - (tiltR || 0)) + ' Q176 ' + (y - 8) + ' 194 ' + (y + (tiltR || 0)) + '" fill="none" stroke="#8a6f4d" stroke-width="3.2" stroke-linecap="round"/>';
  }
  var smile = '<path d="M123 219 Q140 231 157 219" fill="none" stroke="#6d4a2f" stroke-width="3.2" stroke-linecap="round"/>';
  var closedL = '<path d="M88 176 Q104 185 120 176" fill="none" stroke="#5b4a2f" stroke-width="3.2" stroke-linecap="round"/>';
  var closedR = '<path d="M160 176 Q176 185 192 176" fill="none" stroke="#5b4a2f" stroke-width="3.2" stroke-linecap="round"/>';

  var EXPR = {
    normal: brows(146) + eyeOpen(104) + lid(104, -1) + eyeOpen(176) + lid(176, 1) + smile,
    blink: brows(146) + closedL + closedR + smile,
    lookup: brows(138) + eyeOpen(104, -5, 1) + lid(104, -1) + eyeOpen(176, -5, -1) + lid(176, 1) +
      '<ellipse cx="140" cy="222" rx="6" ry="5" fill="#7c3f21"/>',
    surprised: brows(136) +
      '<ellipse cx="104" cy="177" rx="18" ry="15.5" fill="#fff"/><circle cx="104" cy="179" r="10.5" fill="#67798b"/><circle cx="104" cy="179" r="5.6" fill="#383d44"/><circle cx="100" cy="174.5" r="3" fill="#fff"/>' +
      '<ellipse cx="176" cy="177" rx="18" ry="15.5" fill="#fff"/><circle cx="176" cy="179" r="10.5" fill="#67798b"/><circle cx="176" cy="179" r="5.6" fill="#383d44"/><circle cx="172" cy="174.5" r="3" fill="#fff"/>' +
      '<ellipse cx="140" cy="224" rx="7" ry="10" fill="#7c3f21"/>',
    grin: brows(144) +
      '<path d="M87 180 Q104 164 121 180" fill="none" stroke="#5b4a2f" stroke-width="3.4" stroke-linecap="round"/>' +
      '<path d="M159 180 Q176 164 193 180" fill="none" stroke="#5b4a2f" stroke-width="3.4" stroke-linecap="round"/>' +
      '<path d="M117 214 Q140 242 163 214 Q140 225 117 214 Z" fill="#7c3f21"/><ellipse cx="140" cy="226" rx="8" ry="3.2" fill="#e58a7d"/>',
    wink: '<path d="M86 138 Q104 130 122 139" fill="none" stroke="#8a6f4d" stroke-width="3.2" stroke-linecap="round"/>' +
      '<path d="M158 146 Q176 138 194 146" fill="none" stroke="#8a6f4d" stroke-width="3.2" stroke-linecap="round"/>' +
      '<path d="M88 174 Q104 183 120 174" fill="none" stroke="#5b4a2f" stroke-width="3.2" stroke-linecap="round"/>' +
      eyeOpen(176) + lid(176, 1) +
      '<path d="M120 222 Q140 229 158 212" fill="none" stroke="#6d4a2f" stroke-width="3.2" stroke-linecap="round"/>' +
      '<use href="#tp-star" transform="translate(64,150)"/>',
    nervous: brows(146, -6, -6) + eyeOpen(104, 0, 6) + lid(104, -1) + eyeOpen(176, 0, 6) + lid(176, 1) +
      '<path d="M120 222 q5 -5 10 0 q5 5 10 0 q5 -5 10 0 q5 5 10 0" fill="none" stroke="#6d4a2f" stroke-width="3" stroke-linecap="round"/>' +
      '<path d="M214 134 q-9 14 0 19 q9 -5 0 -19 z" fill="#8ec5ee" stroke="#5d9bd0" stroke-width="1.2"/>'
  };

  function back() {
    var exprs = '';
    for (var k in EXPR) exprs += '<g class="expr expr-' + k + '">' + EXPR[k] + '</g>';
    return '<svg viewBox="0 0 280 392" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<rect x="0" y="0" width="280" height="392" rx="20" fill="url(#tp-backbg)"/>' +
      '<rect x="9" y="9" width="262" height="374" rx="16" fill="none" stroke="#c9a94f" stroke-width="2.2"/>' +
      '<rect x="16" y="16" width="248" height="360" rx="12" fill="none" stroke="#c9a94f" stroke-width="1" opacity=".65"/>' +
      '<use href="#tp-corner"/><use href="#tp-corner" transform="translate(280,0) scale(-1,1)"/>' +
      '<use href="#tp-corner" transform="translate(0,392) scale(1,-1)"/><use href="#tp-corner" transform="translate(280,392) scale(-1,-1)"/>' +
      '<path d="M140 8 l4.5 6 -4.5 6 -4.5 -6 Z" fill="#c9a94f"/><path d="M140 372 l4.5 6 -4.5 6 -4.5 -6 Z" fill="#c9a94f"/>' +
      '<g transform="translate(232,54)"><path d="M-4 13 Q-15 16 -19 6 Q-10 1 -3 8 Z" fill="#7da05f"/><path d="M4 13 Q14 17 19 7 Q10 1 3 8 Z" fill="#8fae6b"/>' +
        '<circle r="11.5" fill="#e0705c"/><path d="M-8 -3 a9 9 0 0 1 16 3 a6.5 6.5 0 0 0 -13 1 a4 4 0 0 1 8 -1" fill="none" stroke="#b8432f" stroke-width="1.5"/></g>' +
      '<use href="#tp-star" transform="translate(52,128) scale(.8)"/><use href="#tp-star" transform="translate(238,150) scale(.65)"/>' +
      '<use href="#tp-star" transform="translate(44,238) scale(.55)"/><use href="#tp-star" transform="translate(240,300) scale(.8)"/>' +
      '<ellipse cx="74" cy="202" rx="11" ry="6.5" fill="#f2b49b" opacity=".7"/><ellipse cx="206" cy="202" rx="11" ry="6.5" fill="#f2b49b" opacity=".7"/>' +
      '<path d="M136.5 200 Q140 204.5 143.5 200" fill="none" stroke="#c9a184" stroke-width="2.2" stroke-linecap="round"/>' +
      exprs +
      '<g><path d="M139 268 L104 249 Q97 268 104 287 Z" fill="#3f74c9"/><path d="M141 268 L176 249 Q183 268 176 287 Z" fill="#3f74c9"/>' +
        '<rect x="130" y="256" width="20" height="24" rx="7" fill="#2f5ea8"/><path d="M135 262 Q140 260 145 262" fill="none" stroke="#7fa8e0" stroke-width="2" stroke-linecap="round"/></g>' +
      '</svg>';
  }

  // 山札の下のほうの札（顔なし）
  function plainBack() {
    return '<svg viewBox="0 0 280 392" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<rect x="0" y="0" width="280" height="392" rx="20" fill="url(#tp-backbg)"/>' +
      '<rect x="9" y="9" width="262" height="374" rx="16" fill="none" stroke="#c9a94f" stroke-width="3"/></svg>';
  }

  // お世話アイテム
  var ITEMS = {
    milk: { name: 'ミルク', svg:
      '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M17 4 q3 -3 6 0 l1 5 h-8 z" fill="#f2b49b"/>' +
      '<rect x="13" y="9" width="14" height="5" rx="2" fill="#2b6fd6"/>' +
      '<path d="M13.5 14 h13 l1 20 q0 3 -3 3 h-9 q-3 0 -3 -3 z" fill="#fff" stroke="#9fb6cf" stroke-width="1.5"/>' +
      '<path d="M13.2 22 h13.6 l.6 12 q0 2 -2 2 h-10.8 q-2 0 -2 -2 z" fill="#f6efe0"/>' +
      '<g stroke="#9fb6cf" stroke-width="1.2"><path d="M14 19 h4"/><path d="M14 25 h4"/><path d="M14 31 h4"/></g></svg>' },
    omutsu: { name: 'おむつ', svg:
      '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M4 11 h32 v5 q-4 1 -6 6 q-2 9 -10 11 q-8 -2 -10 -11 q-2 -5 -6 -6 z" fill="#fff" stroke="#c9b48a" stroke-width="1.5" stroke-linejoin="round"/>' +
      '<rect x="5" y="12" width="6" height="4" rx="1.5" fill="#f2c200"/><rect x="29" y="12" width="6" height="4" rx="1.5" fill="#f2c200"/>' +
      '<circle cx="20" cy="22" r="2.6" fill="#f6c9c4"/><circle cx="15" cy="19" r="1.6" fill="#cfe1f5"/><circle cx="25" cy="19" r="1.6" fill="#cfe1f5"/></svg>' },
    fuku: { name: 'おようふく', svg:
      '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M14 5 q6 5 12 0 l8 6 l-4 6 l-3 -2 l4 20 h-22 l4 -20 l-3 2 l-4 -6 z" fill="#f6c9c4" stroke="#d98f86" stroke-width="1.5" stroke-linejoin="round"/>' +
      '<path d="M11 33 q4.5 3 9 0 q4.5 3 9 0" fill="none" stroke="#d98f86" stroke-width="1.5"/><circle cx="20" cy="13" r="2.5" fill="#e23b2e"/></svg>' }
  };
  var ITEM_KINDS = ['milk', 'omutsu', 'fuku'];

  // ゆりかごの赤ちゃん
  function baby() {
    var face = {
      sleep: '<path d="M106 62 q5 4 10 0" fill="none" stroke="#6d4a2f" stroke-width="2.4" stroke-linecap="round"/><path d="M126 62 q5 4 10 0" fill="none" stroke="#6d4a2f" stroke-width="2.4" stroke-linecap="round"/>' +
        '<ellipse cx="121" cy="74" rx="3" ry="2.2" fill="#c97f6c"/>' +
        '<g class="zzz" fill="#9a8a6a" font-size="13" font-weight="700" font-family="sans-serif"><text x="150" y="40">z</text><text x="160" y="28" font-size="10">z</text></g>',
      happy: '<circle cx="111" cy="62" r="3.4" fill="#4a3a2a"/><circle cx="131" cy="62" r="3.4" fill="#4a3a2a"/>' +
        '<path d="M112 71 Q121 82 130 71 Z" fill="#c4574a"/>',
      cry: '<path d="M105 59 l8 4 l-8 4" fill="none" stroke="#4a3a2a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<path d="M137 59 l-8 4 l8 4" fill="none" stroke="#4a3a2a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' +
        '<ellipse cx="121" cy="76" rx="7" ry="6" fill="#c4574a"/>' +
        '<path class="tear" d="M101 68 q-4 8 0 11 q4 -3 0 -11 z" fill="#8ec5ee"/><path class="tear t2" d="M141 68 q-4 8 0 11 q4 -3 0 -11 z" fill="#8ec5ee"/>'
    };
    var faces = '';
    for (var k in face) faces += '<g class="bface bface-' + k + '">' + face[k] + '</g>';
    return '<svg viewBox="0 0 220 150" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<ellipse cx="110" cy="142" rx="88" ry="6" fill="#e9dcb8"/>' +
      '<path d="M18 74 Q22 18 82 12 L90 74 Z" fill="#f3b7b0"/>' +
      '<path d="M30 70 Q34 32 76 24" fill="none" stroke="#fff" stroke-width="3" opacity=".6" stroke-linecap="round"/>' +
      '<g transform="translate(0,-14)"><circle cx="121" cy="64" r="26" fill="#fde6d2"/>' +
      '<path d="M114 40 q4 -8 10 -2 q-2 -7 6 -6" fill="none" stroke="#b07a52" stroke-width="2.6" stroke-linecap="round"/>' +
      '<ellipse cx="103" cy="72" rx="5" ry="3.5" fill="#f2b49b" opacity=".75"/><ellipse cx="139" cy="72" rx="5" ry="3.5" fill="#f2b49b" opacity=".75"/>' +
      faces + '</g>' +
      '<path d="M18 74 Q18 140 110 140 Q202 140 202 74 Z" fill="#f6c9c4"/>' +
      '<path d="M78 82 Q120 70 196 80 L194 96 Q130 108 80 98 Z" fill="#cfe1f5"/>' +
      '<g fill="none" stroke="#e7a9a1" stroke-width="2"><path d="M40 92 Q110 118 182 92"/><path d="M50 112 Q110 132 170 112"/></g>' +
      '<rect x="12" y="68" width="196" height="12" rx="6" fill="#efb2aa"/>' +
      '</svg>';
  }

  // 1デッキ分の札を作る（人数に応じて枚数を変える）
  function buildDeck(players) {
    var total = 8 + 8 * players;
    var hime = Math.round(total * 0.15);
    var bouzu = Math.round(total * 0.125);
    var deck = [], i;
    for (i = 0; i < hime; i++) deck.push({ type: 'hime', art: 'hime' });
    for (i = 0; i < bouzu; i++) deck.push({ type: 'bouzu', art: 'bouzu' });
    for (i = 0; deck.length < total; i++) deck.push({ type: 'normal', art: NORMAL_KINDS[i % NORMAL_KINDS.length] });
    // シャッフル（フィッシャー–イェーツ）。手加減はしない：完全に運で勝負
    for (i = deck.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = deck[i]; deck[i] = deck[j]; deck[j] = t;
    }
    return deck;
  }

  return {
    front: function (card) { return frame(ART[card.art]); },
    back: back,
    plainBack: plainBack,
    baby: baby,
    ITEMS: ITEMS,
    ITEM_KINDS: ITEM_KINDS,
    buildDeck: buildDeck
  };
})();
