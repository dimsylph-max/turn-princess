// おひめさま カードめくり — ゲーム本体
// ルールの調整はいちばん上の RULES と COMS を触れば変えられる。
'use strict';

(function () {
  // ===== ルール（ここを変えると遊び方が変わる） =====
  var RULES = {
    itemSaves: true,      // 坊主のとき、お世話アイテムを1つ使えば手札を守れる（false で本家どおり全部ゆりかごへ）
    sootheTaps: 3,        // 赤ちゃんが泣いたとき、何回トントンすると泣きやむか
    sootheAuto: 7000      // トントンしなくても、この時間（ミリ秒）で泣きやむ
  };

  // ===== どうぶつCOM：性格は「間」と「うごき」で見せる =====
  var COMS = {
    usagi:   { name: 'うさぎさん', think: [250, 550],  speed: 0.78, power: [0.9, 1.2],  peek: false,
               react: { normal: 'hop',  hime: 'jump', bouzu: 'shake', safe: 'hop' },  say: { hime: '♪', bouzu: '！' } },
    kuma:    { name: 'くまさん',   think: [900, 1500], speed: 1.25, power: [0.45, 0.6], peek: false,
               react: { normal: null,   hime: 'sway', bouzu: 'droop', safe: 'sway' }, say: { hime: '♪', bouzu: '…' } },
    kitsune: { name: 'きつねさん', think: [550, 1000], speed: 1.0,  power: [0.6, 1.0],  peek: true,
               react: { normal: 'hop',  hime: 'spin', bouzu: 'stomp', safe: 'spin' }, say: { hime: '♪♪', bouzu: '！！' } }
  };
  var COM_ORDER = ['usagi', 'kuma', 'kitsune'];

  // ===== 小道具 =====
  function $(s) { return document.querySelector(s); }
  function rand(a, b) { return a + Math.random() * (b - a); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function rect(el) { return el.getBoundingClientRect(); }
  function centerOf(el) { var r = rect(el); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height }; }
  function T(x, y, r, s) { return 'translate(' + x + 'px,' + y + 'px) rotate(' + r + 'deg) scale(' + s + ')'; }
  function R(rx, ry) { return 'rotateX(' + rx + 'deg) rotateY(' + ry + 'deg)'; }
  function play(el, kf, opt) {
    if (!el.animate) return Promise.resolve();
    var a = el.animate(kf, opt);
    return new Promise(function (res) { a.onfinish = res; a.oncancel = res; });
  }

  var fx = $('#fx');
  var deckEl = $('#deck');
  var babyEl = $('#baby');
  babyEl.innerHTML = CardArt.baby();
  var BACK = CardArt.back();
  var PLAIN = CardArt.plainBack();
  var STAR_SVG = '<svg viewBox="0 0 24 24"><path d="M12 2.5 L14.8 8.6 L21.5 9.3 L16.5 13.8 L17.9 20.5 L12 17.1 L6.1 20.5 L7.5 13.8 L2.5 9.3 L9.2 8.6 Z" fill="#f2c200" stroke="#c99a00" stroke-width="1.2" stroke-linejoin="round"/></svg>';
  var CROWN_SVG = '<svg viewBox="0 0 34 24"><path d="M3 21 L5 6 L11 13 L17 3 L23 13 L29 6 L31 21 Z" fill="#d9a81c" stroke="#b48712" stroke-width="1.5" stroke-linejoin="round"/><circle cx="17" cy="3" r="2.6" fill="#e23b2e"/></svg>';
  var HAND_SVG = '<svg viewBox="0 0 48 48"><path d="M19 9 a4 4 0 0 1 8 0 v13 l6.5 1.2 a5 5 0 0 1 4 5.8 l-2 9.5 a6 6 0 0 1 -6 5 h-10 a6 6 0 0 1 -5 -3 l-6 -10 a3.5 3.5 0 0 1 5.4 -4.2 l5.1 4.4 z" fill="#fff" stroke="#5b4a2f" stroke-width="2.5" stroke-linejoin="round"/></svg>';

  // ===== 音（ファイルなし。WebAudioでその場で鳴らす） =====
  var Sound = (function () {
    var ctx = null, master = null, on = true;
    try { on = localStorage.getItem('tp-sound') !== 'off'; } catch (e) {}
    function unlock() {
      try {
        if (!ctx) {
          var AC = window.AudioContext || window.webkitAudioContext;
          if (!AC) return;
          ctx = new AC();
          master = ctx.createGain(); master.gain.value = 0.55; master.connect(ctx.destination);
        }
        if (ctx.state === 'suspended') ctx.resume();
        // iPhoneは最初のタップで無音を1回鳴らすと、その後の音が出るようになる
        var b = ctx.createBuffer(1, 1, 22050), s = ctx.createBufferSource();
        s.buffer = b; s.connect(ctx.destination); s.start(0);
      } catch (e) {}
    }
    function tone(freq, t0, dur, type, vol, slideTo) {
      if (!ctx || !on) return;
      var t = ctx.currentTime + t0, o = ctx.createOscillator(), g = ctx.createGain();
      o.type = type || 'sine';
      o.frequency.setValueAtTime(freq, t);
      if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(vol || 0.2, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
    }
    function noise(t0, dur, vol, f0, f1) {
      if (!ctx || !on) return;
      var t = ctx.currentTime + t0, len = Math.floor(ctx.sampleRate * dur);
      var buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
      for (var i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      var src = ctx.createBufferSource(), bp = ctx.createBiquadFilter(), g = ctx.createGain();
      src.buffer = buf; bp.type = 'bandpass'; bp.Q.value = 1.2;
      bp.frequency.setValueAtTime(f0, t); bp.frequency.exponentialRampToValueAtTime(f1, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.3); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(bp); bp.connect(g); g.connect(master); src.start(t); src.stop(t + dur);
    }
    return {
      unlock: unlock,
      isOn: function () { return on; },
      toggle: function () { on = !on; try { localStorage.setItem('tp-sound', on ? 'on' : 'off'); } catch (e) {} if (on) unlock(); return on; },
      lift: function () { tone(520, 0, 0.12, 'sine', 0.12, 700); },
      whoosh: function () { noise(0, 0.55, 0.22, 500, 2600); },
      twinkle: function () { [1568, 2093, 2637].forEach(function (f, i) { tone(f, i * 0.06, 0.28, 'triangle', 0.1); }); },
      land: function () { tone(587, 0, 0.16, 'triangle', 0.18, 440); },
      fly: function () { tone(440, 0, 0.18, 'sine', 0.08, 880); },
      fanfare: function () { [523, 659, 784, 1047].forEach(function (f, i) { tone(f, i * 0.1, 0.55, 'triangle', 0.2); }); tone(1568, 0.45, 0.8, 'sine', 0.1); tone(2093, 0.55, 0.7, 'sine', 0.07); },
      gong: function () { tone(110, 0, 2.4, 'sine', 0.42); tone(222, 0, 1.6, 'sine', 0.16); tone(336, 0, 1.0, 'sine', 0.08); noise(0, 0.08, 0.15, 1800, 900); },
      cry: function () { tone(660, 0, 0.32, 'triangle', 0.09, 560); tone(700, 0.38, 0.42, 'triangle', 0.09, 520); },
      pat: function () { tone(988, 0, 0.09, 'sine', 0.14); },
      safe: function () { [784, 988, 1175, 1568].forEach(function (f, i) { tone(f, i * 0.08, 0.32, 'sine', 0.15); }); },
      gather: function () { tone(330, 0, 0.4, 'sine', 0.12, 660); },
      win: function () { [523, 659, 784, 659, 784, 1047].forEach(function (f, i) { tone(f, i * 0.13, 0.4, 'triangle', 0.2); }); }
    };
  })();

  // ===== 画面切り替え =====
  function show(id) {
    var ss = document.querySelectorAll('.screen');
    for (var i = 0; i < ss.length; i++) ss[i].classList.toggle('on', ss[i].id === id);
  }

  // ===== キラキラ・紙吹雪 =====
  function particle(kind, x, y, dx, dy, dur, extra) {
    var p = document.createElement('div');
    p.className = 'p-' + kind;
    if (kind === 'dust') { var s = (extra && extra.size) || rand(3, 8); p.style.width = s + 'px'; p.style.height = s + 'px'; p.style.left = (x - s / 2) + 'px'; p.style.top = (y - s / 2) + 'px'; }
    else { p.style.left = x + 'px'; p.style.top = y + 'px'; }
    if (kind === 'star') { p.textContent = '✦'; p.style.fontSize = ((extra && extra.size) || rand(10, 20)) + 'px'; }
    if (kind === 'heart') p.textContent = '♥';
    if (kind === 'confetti') { p.style.background = extra.color; p.style.left = (x - 5) + 'px'; p.style.top = (y - 7) + 'px'; }
    fx.appendChild(p);
    var rot = rand(-180, 180);
    play(p, [
      { transform: 'translate(0,0) rotate(0deg) scale(1)', opacity: 1 },
      { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(' + rot + 'deg) scale(' + (kind === 'confetti' ? 1 : 0.35) + ')', opacity: 0 }
    ], { duration: dur, easing: 'cubic-bezier(.2,.7,.3,1)' }).then(function () { p.remove(); });
  }
  function dustAt(x, y, n, spread) {
    spread = spread || 120;
    for (var i = 0; i < n; i++) {
      particle(i % 4 === 0 ? 'star' : 'dust', x + rand(-spread / 2, spread / 2), y + rand(-spread / 4, spread / 4), rand(-28, 28), rand(24, 70), rand(650, 1150));
    }
  }
  function goldBurst(x, y, n, dist) {
    n = n || 18; dist = dist || 90;
    for (var i = 0; i < n; i++) {
      var a = Math.PI * 2 * i / n, d = dist + rand(0, dist);
      var star = i % 3 !== 2;
      particle(star ? 'star' : 'dust', x, y, Math.cos(a) * d, Math.sin(a) * d + 40, rand(850, 1300), star ? { size: rand(12, 22) } : null);
    }
  }
  function confetti(x, y, n) {
    var colors = ['#e23b2e', '#2b6fd6', '#f2c200'];
    for (var i = 0; i < n; i++) {
      var a = Math.PI * 2 * i / n + rand(-0.2, 0.2), d = rand(110, 210);
      particle('confetti', x, y, Math.cos(a) * d, Math.sin(a) * d + rand(80, 160), rand(1100, 1700), { color: colors[i % 3] });
    }
  }
  function hearts(x, y, n) {
    for (var i = 0; i < n; i++) particle('heart', x + rand(-30, 30), y + rand(-10, 10), rand(-20, 20), rand(-70, -40), rand(800, 1200));
  }

  // ===== 状態 =====
  var runToken = 0;
  var ABORT = { abort: true };
  var state = null;
  var selected = { usagi: true, kuma: true, kitsune: true };

  function wait(ms) { var id = runToken; return sleep(ms).then(function () { if (id !== runToken) throw ABORT; }); }
  function alive(id) { if (id !== runToken) throw ABORT; }

  // ===== 席（どうぶつ・あなた） =====
  function renderSeats() {
    var seats = $('#seats');
    seats.innerHTML = '';
    state.players.forEach(function (p) {
      if (p.kind === 'me') {
        var me = $('#meSeat');
        me.innerHTML = '<div class="badge">' + STAR_SVG + '<span>あなた</span></div>' +
          '<div class="seat-info"><div class="stack"></div><span class="count">0</span></div><div class="items"></div>';
        p.seatEl = me;
      } else {
        var d = document.createElement('div');
        d.className = 'seat';
        d.innerHTML = '<div class="who"><img src="assets/sil-' + p.id + '.png" alt="' + COMS[p.id].name + '"></div>' +
          '<div class="seat-info"><div class="stack"></div><span class="count">0</span></div><div class="items"></div>';
        seats.appendChild(d);
        p.seatEl = d;
        p.imgEl = d.querySelector('img');
      }
      p.stackEl = p.seatEl.querySelector('.stack');
      p.countEl = p.seatEl.querySelector('.count');
      p.itemsEl = p.seatEl.querySelector('.items');
      renderPlayer(p);
    });
  }
  function renderPlayer(p, bump) {
    var layers = Math.min(5, Math.ceil(p.cards / 4));
    var h = '';
    for (var i = 0; i < layers; i++) h += '<i style="top:' + (-i * 2.2) + 'px"></i>';
    p.stackEl.innerHTML = h;
    p.stackEl.style.visibility = p.cards ? 'visible' : 'hidden';
    p.countEl.textContent = p.cards;
    if (bump) { p.countEl.classList.remove('bump'); void p.countEl.offsetWidth; p.countEl.classList.add('bump'); }
    var ih = '', max = p.kind === 'me' ? 5 : 3;
    p.items.slice(0, max).forEach(function (k) { ih += '<span class="item">' + CardArt.ITEMS[k].svg + '</span>'; });
    if (p.items.length > max) ih += '<span class="more">+' + (p.items.length - max) + '</span>';
    p.itemsEl.innerHTML = ih;
  }
  function renderPool() {
    $('#poolNum').textContent = state.pool;
    $('#pool').classList.toggle('has', state.pool > 0);
  }
  function setTurn(p) {
    state.players.forEach(function (q) { q.seatEl.classList.toggle('turn', q === p); });
    deckEl.classList.toggle('myturn', p.kind === 'me');
  }
  function react(p, kind) {
    if (p.kind === 'me') return;
    var cfg = COMS[p.id], cls = cfg.react[kind], say = cfg.say[kind];
    if (cls) { p.imgEl.classList.remove(cls); void p.imgEl.offsetWidth; p.imgEl.classList.add(cls); setTimeout(function () { p.imgEl.classList.remove(cls); }, 1600); }
    if (say) { var b = document.createElement('span'); b.className = 'bubble'; b.textContent = say; p.seatEl.appendChild(b); setTimeout(function () { b.remove(); }, 1200); }
  }

  // ===== 山札とレイアウト =====
  function layout() {
    var table = $('#table');
    var tr = rect(table);
    if (!tr.height) return;
    var cw = clamp(Math.min(window.innerWidth * 0.27, (tr.height - 100) / (1.4 * 2.25)), 70, 120);
    document.documentElement.style.setProperty('--cw', cw + 'px');
    var ch = cw * 1.4;
    var cradleBottom = rect($('#cradle')).bottom - tr.top;
    var deckTop = tr.height - 6 - ch;
    var spanTop = cradleBottom + 6, spanBottom = deckTop + ch * 0.45;
    state.showScale = clamp((spanBottom - spanTop) / ch, 1.05, 1.6);
    var spot = $('#showspot');
    spot.style.top = ((spanTop + spanBottom) / 2) + 'px';
    renderDeck();
    if (state.active && !state.active._flying) placeOnDeck(state.active);
  }
  function deckLayers() { return state.deck.length ? Math.min(5, Math.ceil(state.deck.length / 6)) : 0; }
  function renderDeck() {
    var n = deckLayers(), h = '';
    for (var i = 0; i < n; i++) h += '<div class="layer" style="transform:translateY(' + (-i * 2.2) + 'px)">' + PLAIN + '</div>';
    deckEl.innerHTML = h;
  }
  function placeOnDeck(el) {
    var r = rect(deckEl), off = deckLayers() * 2.2;
    el.style.left = r.left + 'px'; el.style.top = (r.top - off) + 'px';
    el.style.width = r.width + 'px'; el.style.height = r.height + 'px';
  }

  // ===== 1枚のカード（裏に顔がある「生きてる札」） =====
  function spawnCard(card) {
    var el = document.createElement('div');
    el.className = 'flycard';
    el.dataset.expr = 'normal';
    el.innerHTML = '<div class="mover"><div class="spinner">' +
      '<div class="face back">' + BACK + '</div>' +
      '<div class="face front veiled"><div class="art">' + CardArt.front(card) + '</div><div class="shine"></div></div>' +
      '</div></div>';
    el._card = card;
    el._mover = el.querySelector('.mover');
    el._spinner = el.querySelector('.spinner');
    el._front = el.querySelector('.front');
    fx.appendChild(el);
    placeOnDeck(el);
    state.active = el;
    // 山札から「よいしょ」と顔を出す
    play(el._mover, [{ transform: T(0, 6, 0, 0.96), opacity: 0.4 }, { transform: T(0, 0, 0, 1), opacity: 1 }], { duration: 260, easing: 'ease-out' });
    startIdleFace(el);
    return el;
  }
  function setExpr(el, e) { el.dataset.expr = e; }
  // 待っている間のまばたき。姫のときは、ときどきこっそりウインク（予兆）
  function startIdleFace(el) {
    var n = 0;
    el._idle = setInterval(function () {
      if (el._busy) return;
      n++;
      var e = (el._card.type === 'hime' && n % 3 === 0) ? 'wink' : 'blink';
      setExpr(el, e);
      setTimeout(function () { if (!el._busy) setExpr(el, 'normal'); }, e === 'wink' ? 420 : 160);
    }, 2400 + Math.random() * 800);
  }
  function stopIdleFace(el) { clearInterval(el._idle); el._busy = true; }

  function showTarget(el) {
    var spot = centerOf($('#showspot'));
    var r = rect(el);
    return { tx: spot.x - (r.left + r.width / 2), ty: spot.y - (r.top + r.height / 2), S: state.showScale };
  }

  // ===== めくり演出の本体：お辞儀 → 浮いて空中でくるくる → 着地で絵が浮かぶ =====
  function floatAndFlip(el, s, from, speed) {
    var card = el._card, id = runToken;
    from = from || { x: 0, y: 0, r: 0, sc: 1 };
    speed = speed || 1;
    stopIdleFace(el);
    el._flying = true;
    el.classList.add('airborne');
    // 表情：姫はウインクのまま、坊主はときどき焦り顔、ふつうはニヤッ
    if (card.type === 'hime') setExpr(el, 'wink');
    else if (card.type === 'bouzu' && Math.random() < 0.6) setExpr(el, 'nervous');
    else setExpr(el, 'grin');
    Sound.whoosh();

    var t = showTarget(el);
    var turns = s > 0.78 ? 900 : 540;          // 強くはじくと2回転半、やさしくだと1回転半
    var peak = 46 + 80 * s;
    var dur = (1150 + 500 * s) * speed;
    var wob = (Math.random() < 0.5 ? -1 : 1) * rand(12, 26);
    var ease = 'cubic-bezier(.35,.05,.35,1)';
    var mover = el._mover, spinner = el._spinner;
    var endM = T(t.tx, t.ty, 0, t.S), endS = R(0, turns);
    mover.style.transform = endM;
    spinner.style.transform = endS;
    var pm = play(mover, [
      { offset: 0,    transform: T(from.x, from.y, from.r, from.sc), easing: ease },
      { offset: 0.1,  transform: T(from.x * 0.6, from.y + 6, 0, from.sc * 0.97), easing: ease },
      { offset: 0.2,  transform: T(from.x * 0.3, from.y - 8, 0, from.sc * 1.02), easing: 'cubic-bezier(.2,.6,.4,1)' },
      { offset: 0.52, transform: T(t.tx * 0.7 + wob, t.ty - peak, -6, t.S * 0.9), easing: 'ease-in-out' },
      { offset: 0.8,  transform: T(t.tx - wob * 0.3, t.ty - peak * 0.22, 4, t.S * 1.05), easing: 'ease-out' },
      { offset: 1,    transform: endM }
    ], { duration: dur });
    var ps = play(spinner, [
      { offset: 0,    transform: R(0, 0), easing: ease },
      { offset: 0.1,  transform: R(-24, 0), easing: ease },
      { offset: 0.2,  transform: R(0, 0), easing: 'ease-in' },
      { offset: 0.52, transform: R(0, turns * 0.5), easing: 'linear' },
      { offset: 0.8,  transform: R(0, turns * 0.9), easing: 'ease-out' },
      { offset: 1,    transform: endS }
    ], { duration: dur });

    // 足元から金の粉、空中では軌跡に金の粉
    var c0 = centerOf(el);
    dustAt(c0.x, c0.y + c0.h * 0.45, 6, 90);
    var flying = true, last = 0;
    (function trail(ts) {
      if (!flying) return;
      if (ts - last > 55) {
        last = ts;
        var c = centerOf(spinner);
        particle(Math.random() < 0.3 ? 'star' : 'dust', c.x + rand(-c.w * 0.5, c.w * 0.5), c.y + rand(-c.h * 0.3, c.h * 0.4), rand(-20, 20), rand(30, 70), rand(600, 1000));
      }
      requestAnimationFrame(trail);
    })(0);

    return Promise.all([pm, ps]).then(function () {
      flying = false;
      alive(id);
      // 着地：金の札が、ふわっと絵に変わる
      el._front.classList.remove('veiled');
      var c = centerOf(spinner);
      goldBurst(c.x, c.y, 16, c.w * 0.6);
      Sound.land();
      return play(mover, [
        { transform: T(t.tx, t.ty + 4, 0, t.S * 1.06) },
        { transform: endM }
      ], { duration: 260, easing: 'cubic-bezier(.3,1.6,.5,1)' });
    }).then(function () { alive(id); el._shown = t; });
  }

  // 表向きの札を、だれかの手札（またはゆりかご）へ飛ばす
  function flyCardTo(el, targetEl) {
    var t = el._shown, mover = el._mover;
    var r = rect(el), tc = centerOf(targetEl);
    var dx = tc.x - (r.left + r.width / 2), dy = tc.y - (r.top + r.height / 2);
    var sc = Math.max(0.16, tc.w / r.width * 1.1);
    var end = T(dx, dy, 0, sc);
    mover.style.transform = end;
    Sound.fly();
    return play(mover, [
      { transform: T(t.tx, t.ty, 0, t.S), easing: 'ease-in' },
      { offset: 0.45, transform: T((t.tx + dx) / 2, Math.min(t.ty, dy) - 30, 8, (t.S + sc) / 2), easing: 'ease-in' },
      { transform: end }
    ], { duration: 520 }).then(function () { el.remove(); if (state.active === el) state.active = null; });
  }
  // 小さな札の束を A から B へ（ゆりかご ⇄ 手札）
  function flyMinis(fromEl, toEl, n) {
    n = Math.min(n, 8);
    if (n <= 0) return Promise.resolve();
    var a = centerOf(fromEl), b = centerOf(toEl), ps = [];
    Sound.gather();
    for (var i = 0; i < n; i++) {
      (function (i) {
        var m = document.createElement('div');
        m.className = 'minicard';
        m.style.left = (a.x - 11) + 'px'; m.style.top = (a.y - 15) + 'px';
        m.style.opacity = '0';
        fx.appendChild(m);
        var dx = b.x - a.x, dy = b.y - a.y;
        ps.push(play(m, [
          { transform: 'translate(0,0) rotate(0deg)', opacity: 1 },
          { offset: 0.5, transform: 'translate(' + (dx / 2 + rand(-30, 30)) + 'px,' + (Math.min(0, dy) / 2 - 40) + 'px) rotate(' + rand(-40, 40) + 'deg)', opacity: 1 },
          { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(0deg)', opacity: 1 }
        ], { duration: 560, delay: i * 70, easing: 'ease-in-out', fill: 'backwards' }).then(function () { m.remove(); }));
      })(i);
    }
    return Promise.all(ps);
  }
  function flyItem(kind, fromPt, toEl) {
    var b = centerOf(toEl), d = document.createElement('div');
    d.className = 'flyitem';
    d.innerHTML = CardArt.ITEMS[kind].svg;
    d.style.left = (fromPt.x - 17) + 'px'; d.style.top = (fromPt.y - 17) + 'px';
    fx.appendChild(d);
    var dx = b.x - fromPt.x, dy = b.y - fromPt.y;
    return play(d, [
      { transform: 'translate(0,0) scale(.4)' },
      { offset: 0.25, transform: 'translate(' + (dx * 0.1) + 'px,' + (-50) + 'px) scale(1.6)' },
      { offset: 0.5, transform: 'translate(' + (dx * 0.2) + 'px,' + (-56) + 'px) scale(1.6)' },
      { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.8)' }
    ], { duration: 1100, easing: 'ease-in-out' }).then(function () { d.remove(); });
  }

  // ===== 赤ちゃん =====
  function setBaby(face) { babyEl.dataset.face = face; }
  function soothe(p) {
    var id = runToken;
    return new Promise(function (resolve) {
      var c = centerOf(babyEl);
      if (p.kind === 'me') {
        var taps = 0, hand = null, done = false;
        babyEl.classList.add('soothe-me');
        var handT = setTimeout(function () {
          hand = document.createElement('div'); hand.className = 'hand tap'; hand.innerHTML = HAND_SVG;
          hand.style.left = (c.x - 10) + 'px'; hand.style.top = (c.y - 6) + 'px';
          fx.appendChild(hand);
        }, 1200);
        var autoT = setTimeout(finish, RULES.sootheAuto);
        var onTap = function (e) {
          e.preventDefault();
          taps++;
          Sound.pat();
          hearts(c.x, c.y - 10, 2);
          play(babyEl, [{ transform: 'scale(1)' }, { transform: 'scale(.94) rotate(2deg)' }, { transform: 'scale(1)' }], { duration: 220 });
          if (taps >= RULES.sootheTaps) finish();
        };
        $('#cradle').addEventListener('pointerdown', onTap);
        function finish() {
          if (done) return; done = true;
          clearTimeout(handT); clearTimeout(autoT);
          $('#cradle').removeEventListener('pointerdown', onTap);
          babyEl.classList.remove('soothe-me');
          if (hand) hand.remove();
          if (id !== runToken) return resolve();
          calm(c).then(resolve);
        }
      } else {
        var img = p.imgEl;
        setTimeout(function () { img.classList.add('pat'); }, 300);
        var k = 0, iv = setInterval(function () { Sound.pat(); hearts(c.x, c.y - 10, 1); if (++k >= 3) clearInterval(iv); }, 420);
        setTimeout(function () { img.classList.remove('pat'); calm(c).then(resolve); }, 1700 * COMS[p.id].speed);
      }
    });
  }
  function calm(c) {
    setBaby('happy');
    Sound.safe();
    hearts(c.x, c.y - 10, 5);
    return sleep(900).then(function () { setBaby('sleep'); });
  }

  // ===== ターンの結果 =====
  function chooseItem(p) {
    var counts = {};
    CardArt.ITEM_KINDS.forEach(function (k) { counts[k] = 0; });
    p.items.forEach(function (k) { counts[k]++; });
    var min = Math.min.apply(null, CardArt.ITEM_KINDS.map(function (k) { return counts[k]; }));
    var cands = CardArt.ITEM_KINDS.filter(function (k) { return counts[k] === min; });
    return cands[Math.floor(Math.random() * cands.length)];
  }

  function resolveTurn(el, p) {
    var card = el._card, id = runToken;
    var c = centerOf(el._spinner);
    if (card.type === 'normal') {
      react(p, 'normal');
      return wait(600).then(function () { return flyCardTo(el, p.stackEl); })
        .then(function () { alive(id); p.cards += 1; renderPlayer(p, true); });
    }

    if (card.type === 'hime') {
      // 大当たり：やさしい光＋原色の紙吹雪
      var size = c.h * 2.1;
      var glow = document.createElement('div'); glow.className = 'glow';
      var rays = document.createElement('div'); rays.className = 'rays';
      [glow, rays].forEach(function (g) { g.style.width = g.style.height = size + 'px'; g.style.left = (c.x - size / 2) + 'px'; g.style.top = (c.y - size / 2) + 'px'; fx.insertBefore(g, fx.firstChild); });
      play(glow, [{ opacity: 0, transform: 'scale(.5)' }, { opacity: 1, transform: 'scale(1)' }], { duration: 500, easing: 'ease-out' });
      Sound.fanfare();
      confetti(c.x, c.y, 28);
      react(p, 'hime');
      var sparkle = setInterval(function () { particle('star', c.x + rand(-c.w * 0.6, c.w * 0.6), c.y + rand(-c.h * 0.55, c.h * 0.5), 0, rand(-10, 10), 900, { size: rand(10, 18) }); }, 120);
      var item = chooseItem(p);
      var cleanup = function () { clearInterval(sparkle); glow.remove(); rays.remove(); };
      return wait(1300).then(function () {
        // お世話アイテムがもらえる
        return flyItem(item, { x: c.x, y: c.y - c.h * 0.2 }, p.itemsEl);
      }).then(function () {
        alive(id);
        p.items.push(item); renderPlayer(p);
        Sound.twinkle();
        // ゆりかごの札をぜんぶもらう（赤ちゃんはにっこり）
        var got = state.pool;
        if (got > 0) setBaby('happy');
        state.pool = 0; renderPool();
        return flyMinis($('#pool'), p.stackEl, got).then(function () { return got; });
      }).then(function (got) {
        alive(id);
        p.cards += got; renderPlayer(p, true);
        cleanup();
        return flyCardTo(el, p.stackEl);
      }).then(function () {
        alive(id);
        p.cards += 1; renderPlayer(p, true);
        setTimeout(function () { if (babyEl.dataset.face === 'happy') setBaby('sleep'); }, 600);
      }, function (e) { cleanup(); throw e; });
    }

    // 坊主：ゴーンと鐘が鳴って、赤ちゃんが起きて泣いちゃう
    Sound.gong();
    $('#app').classList.add('shake-screen');
    setTimeout(function () { $('#app').classList.remove('shake-screen'); }, 500);
    play(el._mover, [
      { transform: T(el._shown.tx, el._shown.ty, 0, el._shown.S) },
      { transform: T(el._shown.tx, el._shown.ty, -4, el._shown.S * 1.04) },
      { transform: T(el._shown.tx, el._shown.ty, 4, el._shown.S * 1.04) },
      { transform: T(el._shown.tx, el._shown.ty, 0, el._shown.S) }
    ], { duration: 420 });
    react(p, 'bouzu');
    return wait(650).then(function () {
      setBaby('cry'); Sound.cry();
      return wait(700);
    }).then(function () {
      if (RULES.itemSaves && p.items.length) {
        // おたすけ：アイテムで赤ちゃんがにっこり → 手札は守れる
        var used = p.items.shift(); renderPlayer(p);
        return flyItem(used, centerOf(p.itemsEl), babyEl).then(function () {
          alive(id);
          react(p, 'safe');
          return calm(centerOf(babyEl));
        }).then(function () {
          alive(id);
          return flyCardTo(el, $('#pool'));
        }).then(function () { alive(id); state.pool += 1; renderPool(); });
      }
      // 手札はぜんぶゆりかごへ
      var lost = p.cards;
      p.cards = 0; renderPlayer(p);
      return flyMinis(p.stackEl, $('#pool'), lost).then(function () {
        alive(id);
        state.pool += lost; renderPool();
        return flyCardTo(el, $('#pool'));
      }).then(function () {
        alive(id);
        state.pool += 1; renderPool();
        Sound.cry();
        return soothe(p);
      }).then(function () { alive(id); });
    });
  }

  // ===== あなたの番：上にフリック（タップでもOK） =====
  function playerTurn(el) {
    var id = runToken;
    return new Promise(function (resolve, reject) {
      var mover = el._mover, start = null, samples = [], cur = { x: 0, y: 0, r: 0, sc: 1 }, done = false, hand = null;
      var hintT = setTimeout(showHand, state.firstTurn ? 700 : 4000);
      function showHand() {
        if (done || id !== runToken) return;
        var c = centerOf(el);
        hand = document.createElement('div'); hand.className = 'hand'; hand.innerHTML = HAND_SVG;
        hand.style.left = (c.x - 14) + 'px'; hand.style.top = (c.y) + 'px';
        fx.appendChild(hand);
      }
      function hideHand() { clearTimeout(hintT); if (hand) { hand.remove(); hand = null; } }
      function down(e) {
        if (done) return;
        e.preventDefault();
        try { el.setPointerCapture(e.pointerId); } catch (_) {}
        start = { x: e.clientX, y: e.clientY, t: performance.now() };
        samples = [start];
        hideHand();
        el._busy = true;
        setExpr(el, el._card.type === 'hime' ? 'wink' : 'lookup');
        if (el._card.type === 'hime') { var c = centerOf(el); particle('star', c.x - c.w * 0.25, c.y - c.h * 0.12, -6, -14, 700, { size: 16 }); Sound.twinkle(); }
        else Sound.lift();
      }
      function move(e) {
        if (!start || done) return;
        e.preventDefault();
        var s = { x: e.clientX, y: e.clientY, t: performance.now() };
        samples.push(s); if (samples.length > 6) samples.shift();
        var dy = Math.max(0, start.y - s.y), dx = s.x - start.x;
        var lift = Math.min(dy * 0.5, 70);
        cur = { x: clamp(dx * 0.2, -30, 30), y: -lift, r: clamp(dx * 0.05, -8, 8) - lift * 0.04, sc: 1 + lift / 700 };
        mover.style.transform = T(cur.x, cur.y, cur.r, cur.sc);
        if (dy > 12 && Math.random() < 0.3) { var c = centerOf(el); dustAt(c.x, c.y + c.h * 0.5, 1, 60); }
      }
      function up(e) {
        if (!start || done) return;
        var s = { x: e.clientX, y: e.clientY, t: performance.now() };
        var first = samples[0];
        var v = (first.y - s.y) / Math.max(16, s.t - first.t);   // 上向きの速さ（px/ms）
        var dy = start.y - s.y, moved = Math.hypot(s.x - start.x, dy);
        start = null;
        var power = null;
        if (dy > 45 || v > 0.55) power = clamp(v / 1.6 + dy / 450, 0.45, 1.2);
        else if (moved < 12) power = 0.5;   // タップ
        if (power === null) {
          // 届かなかったら、ぽよんと戻る
          play(mover, [{ transform: T(cur.x, cur.y, cur.r, cur.sc) }, { transform: T(0, 0, 0, 1) }], { duration: 300, easing: 'cubic-bezier(.3,1.6,.5,1)' });
          mover.style.transform = '';
          cur = { x: 0, y: 0, r: 0, sc: 1 };
          el._busy = false; setExpr(el, 'normal');
          return;
        }
        done = true;
        cleanup();
        floatAndFlip(el, power, cur, 1).then(resolve, reject);
      }
      function cancel() {
        if (!start || done) return;
        start = null; mover.style.transform = ''; cur = { x: 0, y: 0, r: 0, sc: 1 };
        el._busy = false; setExpr(el, 'normal');
      }
      function cleanup() {
        hideHand();
        el.removeEventListener('pointerdown', down);
        window.removeEventListener('pointermove', move);
        window.removeEventListener('pointerup', up);
        window.removeEventListener('pointercancel', cancel);
      }
      el._cleanup = cleanup;
      el.addEventListener('pointerdown', down);
      window.addEventListener('pointermove', move, { passive: false });
      window.addEventListener('pointerup', up);
      window.addEventListener('pointercancel', cancel);
    });
  }

  // ===== どうぶつの番 =====
  function comTurn(el, p) {
    var cfg = COMS[p.id], id = runToken;
    p.imgEl.classList.add('think');
    return wait(rand(cfg.think[0], cfg.think[1])).then(function () {
      el._busy = true;
      if (el._card.type === 'hime') {
        // めくる前に、札がこっそりウインク（みんなに見える予兆）
        setExpr(el, 'wink');
        var c = centerOf(el);
        particle('star', c.x - c.w * 0.25, c.y - c.h * 0.12, -6, -14, 700, { size: 16 });
        Sound.twinkle();
        return wait(750);
      }
      setExpr(el, 'lookup');
      return wait(260);
    }).then(function () {
      if (!cfg.peek) return;
      // きつねは端をちょっとめくって、のぞいてから
      return play(el._mover, [{ transform: T(0, 0, 0, 1) }, { transform: T(4, -12, -6, 1.02) }, { transform: T(4, -12, -6, 1.02) }, { transform: T(0, 0, 0, 1) }], { duration: 700, easing: 'ease-in-out' })
        .then(function () { alive(id); });
    }).then(function () {
      p.imgEl.classList.remove('think');
      p.imgEl.classList.add('hop'); setTimeout(function () { p.imgEl.classList.remove('hop'); }, 500);
      return floatAndFlip(el, rand(cfg.power[0], cfg.power[1]), null, cfg.speed);
    });
  }

  // ===== ゲームの流れ =====
  function startGame() {
    Sound.unlock();
    runToken++;
    fx.innerHTML = '';
    var players = [{ id: 'me', kind: 'me', cards: 0, items: [] }];
    COM_ORDER.forEach(function (k) { if (selected[k]) players.push({ id: k, kind: 'com', cards: 0, items: [] }); });
    state = { players: players, deck: CardArt.buildDeck(players.length), pool: 0, turn: 0, firstTurn: true, active: null, showScale: 1.4 };
    show('game');
    renderSeats();
    renderPool();
    setBaby('sleep');
    layout();
    loop(runToken);
  }

  function loop(id) {
    (function next() {
      if (id !== runToken) return;
      if (!state.deck.length) { setTurn({}); return wait(500).then(showResult).catch(onAbort); }
      var p = state.players[state.turn];
      setTurn(p);
      var card = state.deck.pop();
      renderDeck();
      var el = spawnCard(card);
      var turn = p.kind === 'me' ? playerTurn(el) : comTurn(el, p);
      turn.then(function () { return resolveTurn(el, p); })
        .then(function () {
          if (p.kind === 'me') state.firstTurn = false;
          state.turn = (state.turn + 1) % state.players.length;
          return wait(250);
        })
        .then(next)
        .catch(onAbort);
    })();
  }
  function onAbort(e) { if (e !== ABORT) console.error(e); }

  function quitToTitle() {
    runToken++;
    if (state && state.active && state.active._cleanup) state.active._cleanup();
    fx.innerHTML = '';
    babyEl.classList.remove('soothe-me');
    show('title');
  }

  // ===== 結果 =====
  function showResult() {
    var ps = state.players.slice().sort(function (a, b) { return b.cards - a.cards; });
    var top = ps[0].cards;
    var winners = ps.filter(function (p) { return p.cards === top; });
    var meWin = winners.some(function (p) { return p.kind === 'me'; });
    var title;
    if (meWin && winners.length === 1) title = 'やったね！<br>いちばん！';
    else if (meWin) title = 'いっしょに<br>いちばん！';
    else title = winners.map(function (p) { return COMS[p.id].name; }).join('と ') + 'の<br>かち！';
    $('#resultTitle').innerHTML = title;
    var ol = $('#ranking'); ol.innerHTML = '';
    ps.forEach(function (p, i) {
      var li = document.createElement('li');
      var win = p.cards === top;
      if (win) li.className = 'win';
      li.style.animationDelay = (i * 0.15) + 's';
      var pic = p.kind === 'me' ? STAR_SVG : '<img class="sil" src="assets/com-' + p.id + '.webp" alt="">';
      li.innerHTML = (win ? '<span class="crown">' + CROWN_SVG + '</span>' : '') +
        '<span class="pic">' + pic + '</span>' +
        '<span class="name">' + (p.kind === 'me' ? 'あなた' : COMS[p.id].name) + '</span>' +
        '<span class="num">' + p.cards + '</span>';
      ol.appendChild(li);
    });
    show('result');
    // 影絵 → 色：どうぶつたちの本当の姿が見える
    var imgs = ol.querySelectorAll('img.sil');
    for (var i = 0; i < imgs.length; i++) (function (img, i) { setTimeout(function () { img.classList.remove('sil'); }, 500 + i * 350); })(imgs[i], i);
    var c = centerOf($('#resultTitle'));
    if (meWin) { Sound.win(); confetti(c.x, c.y, 34); setTimeout(function () { confetti(c.x, c.y, 24); }, 600); }
    else { Sound.fanfare(); goldBurst(c.x, c.y, 18, 80); }
  }

  // ===== タイトル画面 =====
  (function setupTitle() {
    var tc = $('#titleCard');
    tc.innerHTML = BACK;
    tc.dataset.expr = 'normal';
    var n = 0;
    setInterval(function () {
      if (!$('#title').classList.contains('on')) return;
      n++;
      var e = n % 4 === 0 ? 'wink' : 'blink';
      tc.dataset.expr = e;
      setTimeout(function () { tc.dataset.expr = 'normal'; }, e === 'wink' ? 500 : 160);
    }, 2200);
    var pick = $('#pick');
    pick.addEventListener('click', function (e) {
      var b = e.target.closest('.pick-com'); if (!b) return;
      var k = b.dataset.com;
      var count = COM_ORDER.filter(function (x) { return selected[x]; }).length;
      if (selected[k] && count === 1) { play(b, [{ transform: 'translateX(0)' }, { transform: 'translateX(-5px)' }, { transform: 'translateX(5px)' }, { transform: 'translateX(0)' }], { duration: 260 }); return; }
      selected[k] = !selected[k];
      b.classList.toggle('on', selected[k]);
    });
  })();

  // ===== ボタン =====
  $('#startBtn').addEventListener('click', startGame);
  $('#againBtn').addEventListener('click', startGame);
  $('#toTitleBtn').addEventListener('click', function () { show('title'); });
  $('#homeBtn').addEventListener('click', function () { $('#confirm').hidden = false; });
  $('#quitNo').addEventListener('click', function () { $('#confirm').hidden = true; });
  $('#quitYes').addEventListener('click', function () { $('#confirm').hidden = true; quitToTitle(); });
  var soundBtn = $('#soundBtn');
  soundBtn.classList.toggle('off', !Sound.isOn());
  soundBtn.addEventListener('click', function () { soundBtn.classList.toggle('off', !Sound.toggle()); });
  window.addEventListener('resize', function () { if (state && $('#game').classList.contains('on')) layout(); });
  // ダブルタップでの拡大を止める（iPhone）
  document.addEventListener('dblclick', function (e) { e.preventDefault(); }, { passive: false });

  // ===== オフラインでも開けるように（ホーム画面に追加したとき用） =====
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }

  // 動作確認用（ブラウザのコンソールから触れる）
  window.__tp = { RULES: RULES, state: function () { return state; } };
})();
