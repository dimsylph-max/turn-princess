// 背景とカードのエフェクトの「テーマ」（見本ページ entries/themes.html とゲームで共通）
//   a：よぞらのおしろ（夜空・お月さま・お城のかげ・流れ星）
//   b：おはなばたけ（パステルの空・ふわふわ雲・花びらが舞う）
//   c：ゆめのそら（ラベンダーの空・にじ・しゃぼん玉）
//   d：てがきのおへや（試し中。手描きの太い線がゆらゆら動く、くすみパステルの落書き風）
// ゲームの標準は d（てがきのおへや）。?theme=a / b / c で他の案（c＝ゆめのそら）、?theme=none で元のクリーム地
(function () {
  'use strict';
  function rand(a, b) { return a + Math.random() * (b - a); }
  function el(tag, cls, css) { var e = document.createElement(tag); if (cls) e.className = cls; if (css) e.style.cssText = css; return e; }
  function anim(e, kf, opt) { try { return e.animate(kf, opt); } catch (x) { return null; } }
  function after(a, e) { if (a) a.onfinish = function () { e.remove(); }; else setTimeout(function () { e.remove(); }, 1500); }

  var NAMES = { a: 'よぞらのおしろ', b: 'おはなばたけ', c: 'ゆめのそら', d: 'てがきのおへや' };

  // ===== d：手描き風の部品 =====
  var INK = '#2b2422', PAL = ['#e7a2b4', '#a9c6cc', '#bfd19a', '#efcb72', '#c8a7cb'];
  var DOODLE = {
    star: 'M20 3 L24.5 14.5 L37 15.5 L27.5 23.5 L30.5 36 L20 29 L9.5 36 L12.5 23.5 L3 15.5 L15.5 14.5 Z',
    heart: 'M20 34 C6 24 3 15 9 9 C14 4 19 8 20 12 C21 8 26 4 31 9 C37 15 34 24 20 34 Z',
    spark: 'M20 4 Q22 18 36 20 Q22 22 20 36 Q18 22 4 20 Q18 18 20 4 Z',
    squig: 'M3 24 q6 -12 12 0 t12 0 t12 0',
    dot: 'M20 12 a8 8 0 1 0 0.1 0 Z',
    puff: 'M10 30 Q2 30 4 22 Q6 15 14 17 Q16 7 26 10 Q36 9 35 19 Q40 24 35 30 Z'
  };
  function doodle(kind, fill, sw) {
    var open = kind === 'squig';
    return '<svg viewBox="0 0 40 40" width="100%" height="100%" overflow="visible"><path d="' + DOODLE[kind] + '" fill="' + (open ? 'none' : fill) +
      '" stroke="' + INK + '" stroke-width="' + (sw || 2.6) + '" stroke-linejoin="round" stroke-linecap="round"/></svg>';
  }
  // 線をゆがませるフィルタを3枚用意して、0.18秒ごとに切り替える（パラパラ漫画の「線のゆれ」）
  function ensureWob() {
    if (document.getElementById('tp-wob1')) return;
    var f = '';
    [3, 11, 23].forEach(function (seed, i) {
      f += '<filter id="tp-wob' + (i + 1) + '" x="-6%" y="-6%" width="112%" height="112%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="' + seed + '" result="n"/>' +
        '<feDisplacementMap in="SourceGraphic" in2="n" scale="4.5" xChannelSelector="R" yChannelSelector="G"/></filter>';
    });
    var svg = el('div', null, 'position:absolute;width:0;height:0;overflow:hidden');
    svg.innerHTML = '<svg width="0" height="0" aria-hidden="true"><defs>' + f + '</defs></svg>';
    document.body.appendChild(svg);
    var root = document.documentElement, k = 1;
    root.classList.add('wob-1');
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setInterval(function () {
      if (document.hidden) return;
      root.classList.remove('wob-' + k); k = k % 3 + 1; root.classList.add('wob-' + k);
    }, 180);
  }
  function loadFont() {
    if (document.getElementById('tp-font-d')) return;
    var l = document.createElement('link'); l.id = 'tp-font-d'; l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Yusei+Magic&display=swap';
    document.head.appendChild(l);
  }
  // タイトルの「カードめくり」を1文字ずつ色ちがいに
  function colorLogo() {
    var big = document.querySelector('.logo .big');
    if (!big || big._colored) return;
    big._colored = true;
    var t = big.textContent; big.textContent = ''; big.setAttribute('aria-label', t);
    for (var i = 0; i < t.length; i++) { var sp = el('span', 'lt', 'color:' + PAL[i % PAL.length] + ';transform:rotate(' + rand(-6, 6) + 'deg) translateY(' + rand(-2, 2) + 'px)'); sp.textContent = t[i]; big.appendChild(sp); }
  }
  var RUG = '<svg viewBox="0 0 400 120" preserveAspectRatio="none"><ellipse cx="200" cy="60" rx="194" ry="54" fill="#f6e9c4" stroke="' + INK + '" stroke-width="3" vector-effect="non-scaling-stroke"/>' +
    '<ellipse cx="200" cy="60" rx="170" ry="42" fill="none" stroke="#e7a2b4" stroke-width="2" stroke-dasharray="10 9" vector-effect="non-scaling-stroke"/></svg>';

  var CASTLE = '<svg viewBox="0 0 400 140" preserveAspectRatio="xMidYMax meet"><g fill="#1b1640">' +
    '<path d="M0 140 L0 118 Q60 100 120 112 Q200 96 280 110 Q340 100 400 116 L400 140 Z"/>' +
    '<rect x="150" y="62" width="100" height="60"/><rect x="138" y="40" width="22" height="82"/><rect x="240" y="40" width="22" height="82"/>' +
    '<rect x="186" y="30" width="28" height="92"/><path d="M134 42 L149 14 L164 42 Z M236 42 L251 14 L266 42 Z M182 32 L200 0 L218 32 Z"/>' +
    '<path d="M150 62 h10 v-8 h10 v8 h10 v-8 h10 v8 h10 v-8 h10 v8 h10 v-8 h10 v8 h10 v-8 h10 v8"/></g>' +
    '<g fill="#ffd877" opacity=".85"><rect x="196" y="50" width="8" height="12" rx="4"/><rect x="145" y="64" width="7" height="10" rx="3.5"/><rect x="247" y="64" width="7" height="10" rx="3.5"/><path d="M190 122 v-18 a10 10 0 0 1 20 0 v18 Z" opacity=".6"/></g></svg>';
  var MEADOW = '<svg viewBox="0 0 400 120" preserveAspectRatio="xMidYMax slice"><path d="M0 120 L0 70 Q80 40 170 66 Q260 92 400 56 L400 120 Z" fill="#bfe6b4"/>' +
    '<path d="M0 120 L0 92 Q120 70 230 92 Q320 108 400 86 L400 120 Z" fill="#a3d99a"/>' +
    (function () { var s = ''; for (var i = 0; i < 26; i++) { var x = 8 + i * 15.3 + (i % 3) * 3, y = 84 + (i % 4) * 7, c = ['#ff9cc0', '#fff2a8', '#ffffff', '#ffb38a'][i % 4]; s += '<g transform="translate(' + x + ' ' + y + ')"><circle r="3.2" cx="0" cy="-3" fill="' + c + '"/><circle r="3.2" cx="3" cy="0" fill="' + c + '"/><circle r="3.2" cx="0" cy="3" fill="' + c + '"/><circle r="3.2" cx="-3" cy="0" fill="' + c + '"/><circle r="2" fill="#f4c430"/></g>'; } return s; })() +
    '</svg>';
  var RAINBOW = '<svg viewBox="0 0 400 200" preserveAspectRatio="xMidYMax meet"><g fill="none" stroke-width="12" opacity=".55">' +
    '<path d="M20 200 A180 180 0 0 1 380 200" stroke="#ffb3c7"/><path d="M32 200 A168 168 0 0 1 368 200" stroke="#ffd6a3"/>' +
    '<path d="M44 200 A156 156 0 0 1 356 200" stroke="#fff2a8"/><path d="M56 200 A144 144 0 0 1 344 200" stroke="#c4f0c6"/>' +
    '<path d="M68 200 A132 132 0 0 1 332 200" stroke="#bfe0ff"/><path d="M80 200 A120 120 0 0 1 320 200" stroke="#d9c6ff"/></g></svg>';
  var CLOUD = '<svg viewBox="0 0 120 50"><path d="M20 44 Q4 44 6 32 Q8 22 22 24 Q24 8 44 10 Q56 0 70 10 Q90 6 94 22 Q114 20 114 34 Q114 44 100 44 Z" fill="#fff"/></svg>';

  // ===== 背景（container の中にかざりを作る） =====
  function mount(container, key) {
    if (!NAMES[key]) return null;
    var d = el('div', 'tdeco tdeco-' + key);
    var i, s;
    if (key === 'a') {
      d.appendChild(el('div', 'tmoon'));
      for (i = 0; i < 38; i++) {
        s = el('i', 'tstar', 'left:' + rand(2, 98) + '%;top:' + rand(2, 70) + '%;width:' + (s = rand(1.5, 3.4)) + 'px;height:' + s + 'px;animation-delay:' + rand(0, 3) + 's;animation-duration:' + rand(2, 4) + 's');
        d.appendChild(s);
      }
      var c = el('div', 'tcastle'); c.innerHTML = CASTLE; d.appendChild(c);
      (function shoot() {   // ときどき流れ星
        if (d._on && !d.isConnected) return;
        var st = el('i', 'tshoot', 'left:' + rand(10, 70) + '%;top:' + rand(4, 30) + '%');
        d.appendChild(st);
        after(anim(st, [{ opacity: 0, transform: 'rotate(20deg) translateX(0)' }, { opacity: 1, offset: .2 }, { opacity: 0, transform: 'rotate(20deg) translateX(160px)' }], { duration: 1100, easing: 'ease-out' }), st);
        d._t = setTimeout(shoot, rand(3500, 7000));
      })();
    } else if (key === 'b') {
      for (i = 0; i < 3; i++) { s = el('div', 'tcloud', 'top:' + (6 + i * 13) + '%;width:' + (90 + i * 30) + 'px;animation-duration:' + (40 + i * 18) + 's;animation-delay:' + (-i * 15) + 's;opacity:' + (.9 - i * .15)); s.innerHTML = CLOUD; d.appendChild(s); }
      var m = el('div', 'tmeadow'); m.innerHTML = MEADOW; d.appendChild(m);
      for (i = 0; i < 14; i++) d.appendChild(el('i', 'tpetal', 'left:' + rand(0, 100) + '%;animation-duration:' + rand(9, 16) + 's;animation-delay:' + (-rand(0, 16)) + 's;--sx:' + rand(-60, 60) + 'px;background:' + ['#ffc2d6', '#ffd9e6', '#ffe0c2'][i % 3]));
    } else if (key === 'd') {
      ensureWob(); loadFont();
      d.appendChild(el('div', 'tglow'));
      var w = el('div', 'twob');
      var rug = el('div', 'trug'); rug.innerHTML = RUG; w.appendChild(rug);
      var kinds = ['star', 'heart', 'spark', 'squig', 'dot', 'star', 'spark', 'heart'];
      for (i = 0; i < 16; i++) {
        var kk = kinds[i % kinds.length], sz = kk === 'squig' ? rand(34, 48) : rand(18, 32);
        // 画面のふちに寄せて、まんなか（札が出るところ）はあける
        var lx = i % 2 ? rand(2, 22) : rand(76, 94), ty = rand(3, 92);
        if (i % 5 === 0) { lx = rand(30, 66); ty = rand(2, 12); }
        s = el('i', 'tdoodle', 'left:' + lx + '%;top:' + ty + '%;width:' + sz + 'px;height:' + sz + 'px;transform:rotate(' + rand(-25, 25) + 'deg)');
        s.innerHTML = doodle(kk, PAL[i % PAL.length], kk === 'squig' ? 3 : 2.6);
        w.appendChild(s);
      }
      d.appendChild(w);
      if (container === document.body) { if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', colorLogo); else colorLogo(); }
    } else {
      var r = el('div', 'trainbow'); r.innerHTML = RAINBOW; d.appendChild(r);
      for (i = 0; i < 2; i++) { s = el('div', 'tcloud', 'top:' + (10 + i * 22) + '%;width:' + (110 - i * 20) + 'px;animation-duration:' + (50 + i * 20) + 's;animation-delay:' + (-i * 25) + 's;opacity:.85'); s.innerHTML = CLOUD; d.appendChild(s); }
      for (i = 0; i < 10; i++) d.appendChild(el('i', 'tspark', 'left:' + rand(3, 95) + '%;top:' + rand(4, 60) + '%;font-size:' + rand(9, 16) + 'px;animation-delay:' + rand(0, 3) + 's;animation-duration:' + rand(2, 4) + 's'));
      for (i = 0; i < 12; i++) { s = rand(14, 38); d.appendChild(el('i', 'tbubble', 'left:' + rand(2, 94) + '%;width:' + s + 'px;height:' + s + 'px;animation-duration:' + rand(10, 18) + 's;animation-delay:' + (-rand(0, 18)) + 's;--sx:' + rand(-30, 30) + 'px')); }
    }
    container.insertBefore(d, container.firstChild);
    d._on = true;
    return d;
  }

  // ===== カードがめくれた瞬間のエフェクト =====
  // layer：エフェクトを出す箱（position があるもの）。x,y：札の中心（layer の左上から）。w,h：札の大きさ。type：hime / bouzu / normal
  function reveal(layer, key, x, y, w, h, type) {
    if (!NAMES[key] || !layer) return;
    var big = type === 'hime', n, i;
    function spawn(cls, css, kf, dur, delay) {
      var p = el('i', 'tp ' + cls, 'left:' + x + 'px;top:' + y + 'px;' + (css || ''));
      layer.appendChild(p);
      after(anim(p, kf, { duration: dur, delay: delay || 0, easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'both' }), p);
    }
    if (key === 'a') {
      // 星の輪がひろがる。お姫さまは流れ星が3本
      n = big ? 16 : 10;
      for (i = 0; i < n; i++) {
        var a = Math.PI * 2 * i / n, d = (big ? 1.1 : .8) * w;
        spawn('tp-star', 'font-size:' + rand(10, big ? 22 : 16) + 'px;color:' + (type === 'bouzu' ? '#c9c4e0' : '#fff3b0'),
          [{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 0 }, { offset: .25, opacity: 1 }, { transform: 'translate(calc(-50% + ' + Math.cos(a) * d + 'px), calc(-50% + ' + Math.sin(a) * d * 1.2 + 'px)) scale(1)', opacity: 0 }], rand(900, 1300));
      }
      if (big) for (i = 0; i < 3; i++) spawn('tp-shoot', 'left:' + (x - w * 1.2) + 'px;top:' + (y - h * (0.7 - i * 0.25)) + 'px',
        [{ transform: 'rotate(18deg) translateX(0)', opacity: 0 }, { offset: .2, opacity: 1 }, { transform: 'rotate(18deg) translateX(' + w * 2.6 + 'px)', opacity: 0 }], 900, i * 160);
      if (type === 'bouzu') spawn('tp-puff', '', [{ transform: 'translate(-50%,-30%) scale(.4)', opacity: 0 }, { offset: .3, opacity: .9 }, { transform: 'translate(-50%,-120%) scale(1.2)', opacity: 0 }], 1200);
    } else if (key === 'b') {
      // 花びらがふわっと散って落ちる。お姫さまはたくさん＋ハート
      n = big ? 26 : 12;
      for (i = 0; i < n; i++) {
        var dx = rand(-1.2, 1.2) * w, up = rand(.3, .9) * h, fall = rand(.4, .9) * h;
        spawn(type === 'bouzu' ? 'tp-leaf' : 'tp-petal', 'background:' + (type === 'bouzu' ? '#9ccf8a' : ['#ffb3cf', '#ffd1e0', '#ffc9a8', '#fff'][i % 4]),
          [{ transform: 'translate(-50%,-50%) rotate(0deg) scale(.5)', opacity: 0 },
           { offset: .3, transform: 'translate(calc(-50% + ' + dx * .6 + 'px), calc(-50% - ' + up + 'px)) rotate(' + rand(90, 200) + 'deg) scale(1)', opacity: 1 },
           { transform: 'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + fall + 'px)) rotate(' + rand(300, 520) + 'deg) scale(.9)', opacity: 0 }], rand(1400, 2000), rand(0, 120));
      }
      if (big) for (i = 0; i < 6; i++) spawn('tp-heart', 'font-size:' + rand(14, 22) + 'px',
        [{ transform: 'translate(-50%,-50%) scale(.3)', opacity: 0 }, { offset: .3, opacity: 1 }, { transform: 'translate(calc(-50% + ' + rand(-.8, .8) * w + 'px), calc(-50% - ' + rand(.7, 1.1) * h + 'px)) scale(1)', opacity: 0 }], 1500, i * 90);
    } else if (key === 'd') {
      // 手描きの星・ハート・キラッがはじける。坊主はもくもく雲がぽふっ
      var kinds = type === 'bouzu' ? ['puff', 'squig', 'dot'] : big ? ['heart', 'star', 'spark', 'heart', 'dot'] : ['star', 'spark', 'dot'];
      n = type === 'bouzu' ? 6 : big ? 18 : 9;
      for (i = 0; i < n; i++) {
        var kd = kinds[i % kinds.length], sz = rand(big ? 18 : 14, big ? 36 : 26), ang = Math.PI * 2 * i / n + rand(-.3, .3), dist = rand(.7, 1.25) * w;
        var p = el('i', 'tp tp-doodle', 'left:' + x + 'px;top:' + y + 'px;width:' + sz + 'px;height:' + sz + 'px');
        p.innerHTML = doodle(kd, type === 'bouzu' ? '#d6d0e4' : PAL[i % PAL.length]);
        layer.appendChild(p);
        var rot = rand(-90, 90);
        after(anim(p, [{ transform: 'translate(-50%,-50%) scale(.2) rotate(0deg)', opacity: 0 },
          { offset: .25, opacity: 1, transform: 'translate(calc(-50% + ' + Math.cos(ang) * dist * .7 + 'px), calc(-50% + ' + Math.sin(ang) * dist * .8 + 'px)) scale(1.15) rotate(' + rot * .5 + 'deg)' },
          { offset: .8, opacity: 1 },
          { transform: 'translate(calc(-50% + ' + Math.cos(ang) * dist + 'px), calc(-50% + ' + (Math.sin(ang) * dist + (type === 'bouzu' ? -h * .3 : h * .15)) + 'px)) scale(.9) rotate(' + rot + 'deg)', opacity: 0 }],
          { duration: rand(1100, 1600), delay: rand(0, 120), easing: 'cubic-bezier(.2,.7,.3,1)', fill: 'both' }), p);
      }
    } else {
      // しゃぼん玉がぽこぽこ。お姫さまは札のうしろに、にじが光る
      n = big ? 16 : 9;
      for (i = 0; i < n; i++) {
        var s = rand(10, big ? 30 : 22);
        spawn('tp-bubble', 'width:' + s + 'px;height:' + s + 'px',
          [{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 0 }, { offset: .2, opacity: 1 },
           { offset: .85, opacity: type === 'bouzu' ? 0 : .9 },
           { transform: 'translate(calc(-50% + ' + rand(-1, 1) * w + 'px), calc(-50% - ' + rand(.5, 1.3) * h + 'px)) scale(1)', opacity: 0 }], rand(1300, 2000), rand(0, 200));
      }
      if (big) {
        var rb = el('div', 'tp tp-rainbow', 'left:' + x + 'px;top:' + (y + h * .1) + 'px;width:' + w * 2.6 + 'px;height:' + w * 1.3 + 'px');
        rb.innerHTML = RAINBOW; layer.insertBefore(rb, layer.firstChild);
        after(anim(rb, [{ transform: 'translate(-50%,-100%) scale(.6)', opacity: 0 }, { offset: .3, opacity: 1, transform: 'translate(-50%,-100%) scale(1)' }, { offset: .8, opacity: 1 }, { opacity: 0, transform: 'translate(-50%,-100%) scale(1.05)' }], { duration: 1800, easing: 'ease-out', fill: 'both' }), rb);
      }
    }
  }

  // ===== ゲームでの使い方：標準は d、?theme=a / b / c / none で切替 =====
  var m = location.search.match(/[?&]theme=([abcd]|none)\b/);
  var key = m ? (m[1] === 'none' ? null : m[1]) : 'd';
  window.Theme = { names: NAMES, mount: mount, reveal: reveal, key: key };
  if (key && !/\/entries\//.test(location.pathname)) {
    document.documentElement.classList.add('theme-' + key);
    var go = function () { var d = mount(document.body, key); if (d) d.classList.add('tdeco-page'); };
    if (document.body) go(); else document.addEventListener('DOMContentLoaded', go);
  }
})();
