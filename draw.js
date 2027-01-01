// じぶんで かいた おひめさま — お絵かき画面と、描いた絵を姫の札にするしくみ
// 絵はこの端末の中（localStorage）だけに保存する。どこにも送らない。
(function () {
  'use strict';
  var KEY = 'tp-drawn-hime', DRAFT = 'tp-draw-draft';
  var MAX = 12;                 // しまえる枚数（端末の保存場所は約5MBまで）
  var W = 172, H = 252, K = 4;  // 札の内側の大きさ（札ぜんぶは 200×280）と、描くときの細かさ
  var OUT_K = 3;                // 保存する絵の細かさ（516×756）
  var PEN = 7, ERASER = 20;     // 線の太さ（札の座標）
  var COLORS = [
    ['くろ', '#2b2422'], ['ちゃいろ', '#9a5f3c'], ['あか', '#e0453c'], ['ピンク', '#f48fb1'], ['オレンジ', '#f59a3c'], ['きいろ', '#f7cf3d'],
    ['はだいろ', '#f8d3b8'], ['みどり', '#5fae5b'], ['みずいろ', '#7cc4e8'], ['あお', '#3b6fd0'], ['むらさき', '#9b6fc4']
  ];

  // ===== しまってある絵 =====
  var list = [];
  try { list = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) {}
  if (!Array.isArray(list)) list = [];
  list = list.filter(function (d) { return d && d.id && /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(d.png || ''); });
  list.forEach(function (d) { new Image().src = d.png; });   // めくる瞬間に絵が遅れないよう先に読む
  function save() { try { localStorage.setItem(KEY, JSON.stringify(list)); return true; } catch (e) { return false; } }

  // ===== 札の絵 =====
  var INK = '#2b2422';
  var OUT = 'M20 5 C70 3 130 7 180 4.5 Q196 5 195.5 21 C197 90 192.5 190 196 258 Q195.5 275.5 179 275 C130 277 70 272.5 21 275.5 Q4.5 275 5 258 C3 190 7.5 90 4 22 Q4.5 5.5 20 5 Z';
  var CROWN = '<path d="M84 21 L82 5 L91 12 L100 2 L109 12 L118 5 L116 21 Z" fill="#efcb72" stroke="' + INK + '" stroke-width="2.6" stroke-linejoin="round"/><circle cx="100" cy="15" r="2.4" fill="#e7a2b4" stroke="' + INK + '" stroke-width="1.4"/>';
  function frame(inner) {
    return '<svg viewBox="0 0 200 280" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<path d="' + OUT + '" fill="#fffaf2"/>' + inner +
      '<rect x="9" y="9.5" width="182" height="261" rx="13" fill="none" stroke="#f0b9c6" stroke-width="8"/><path d="' + OUT + '" fill="none" stroke="' + INK + '" stroke-width="5"/>' + CROWN + '</svg>';
  }
  function front(d) { return frame('<image href="' + d.png + '" x="14" y="14" width="' + W + '" height="' + H + '"/>'); }

  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  // 山札の姫の札に、描いた絵を割り当てる（1人1枚。いちばん新しい絵はかならず入る）
  function assign(deck) {
    if (!list.length) return deck;
    // 出る順番がかたよらないように、姫の札も絵もまぜてから組み合わせる
    var himes = shuffle(deck.filter(function (c) { return c.type === 'hime'; }));
    [list[list.length - 1]].concat(shuffle(list.slice(0, -1))).slice(0, himes.length).forEach(function (d, n) { himes[n].drawn = d; });
    return deck;
  }

  // ===== お絵かき画面 =====
  function init(G) {   // G：game.js から借りるもの（show / startGame / Sound / confetti / play）
    function $(s) { return document.querySelector(s); }
    var cv = $('#drawCanvas'), ctx = cv.getContext('2d', { willReadFrequently: true });
    cv.width = W * K; cv.height = H * K;
    $('#drawFrame').innerHTML = frame('');

    var ops = [], live = {}, color = COLORS[0][1], erasing = false;
    try { var dr = JSON.parse(localStorage.getItem(DRAFT) || '[]'); if (Array.isArray(dr)) ops = dr; } catch (e) {}

    // 1つの線：{ c:色（消しゴムは0）, p:[x,y,x,y…] }。「ぜんぶけす」も1つの操作として覚え、もどせるようにする
    function pen(op) {
      ctx.globalCompositeOperation = op.c ? 'source-over' : 'destination-out';
      ctx.strokeStyle = ctx.fillStyle = op.c || '#000';
      ctx.lineWidth = (op.c ? PEN : ERASER) * K; ctx.lineCap = ctx.lineJoin = 'round';
    }
    function seg(op, i) {   // i 番目の点までの、なめらかな線
      var p = op.p, x = p[i * 2], y = p[i * 2 + 1];
      ctx.beginPath();
      if (i === 0) { ctx.arc(x, y, ctx.lineWidth / 2, 0, Math.PI * 2); ctx.fill(); return; }
      var x1 = p[i * 2 - 2], y1 = p[i * 2 - 1];
      if (i === 1) { ctx.moveTo(x1, y1); ctx.lineTo((x1 + x) / 2, (y1 + y) / 2); }
      else { ctx.moveTo((p[i * 2 - 4] + x1) / 2, (p[i * 2 - 3] + y1) / 2); ctx.quadraticCurveTo(x1, y1, (x1 + x) / 2, (y1 + y) / 2); }
      ctx.stroke();
    }
    function tail(op) {     // 指をはなした所まで線をとどかせる
      var n = op.p.length / 2; if (n < 2) return;
      var p = op.p, i = n - 1;
      ctx.beginPath(); ctx.moveTo((p[i * 2 - 2] + p[i * 2]) / 2, (p[i * 2 - 1] + p[i * 2 + 1]) / 2); ctx.lineTo(p[i * 2], p[i * 2 + 1]); ctx.stroke();
    }
    function redraw() {
      ctx.globalCompositeOperation = 'source-over'; ctx.clearRect(0, 0, cv.width, cv.height);
      ops.forEach(function (op) {
        if (op.clear) { ctx.clearRect(0, 0, cv.width, cv.height); return; }
        pen(op); for (var i = 0; i < op.p.length / 2; i++) seg(op, i); tail(op);
      });
      refresh();
    }
    // 途中の絵も端末に残す（まちがって閉じても続きから描ける）
    function keep() {
      try { if (ops.length) localStorage.setItem(DRAFT, JSON.stringify(ops)); else localStorage.removeItem(DRAFT); } catch (e) {}
    }
    function refresh() {
      $('#undoBtn').disabled = !ops.length;
      $('#clearBtn').disabled = !ops.length || !!ops[ops.length - 1].clear;
      $('#doneBtn').disabled = !ops.length || !!ops[ops.length - 1].clear;
      var b = $('#albumBtn'); b.hidden = !list.length; b.querySelector('b').textContent = list.length;
    }
    function at(e, r) { return [Math.round((e.clientX - r.left) / r.width * cv.width), Math.round((e.clientY - r.top) / r.height * cv.height)]; }
    cv.addEventListener('pointerdown', function (e) {
      if (e.pointerType === 'mouse' && e.button) return;
      e.preventDefault();
      try { cv.setPointerCapture(e.pointerId); } catch (_) {}
      var op = { c: erasing ? 0 : color, p: at(e, cv.getBoundingClientRect()) };
      live[e.pointerId] = op; ops.push(op);
      pen(op); seg(op, 0);
      G.Sound.unlock();
    });
    cv.addEventListener('pointermove', function (e) {
      var op = live[e.pointerId]; if (!op) return;
      e.preventDefault();
      var r = cv.getBoundingClientRect(), es = e.getCoalescedEvents ? e.getCoalescedEvents() : [];
      if (!es.length) es = [e];
      pen(op);
      es.forEach(function (q) {
        var a = at(q, r), n = op.p.length;
        if (Math.abs(a[0] - op.p[n - 2]) + Math.abs(a[1] - op.p[n - 1]) < 5) return;
        op.p.push(a[0], a[1]); seg(op, n / 2);
      });
    });
    function end(e) {
      var op = live[e.pointerId]; if (!op) return;
      delete live[e.pointerId];
      pen(op); tail(op); refresh(); keep();
    }
    cv.addEventListener('pointerup', end);
    cv.addEventListener('pointercancel', end);
    // 描いている間に、画面が動いたり大きくなったりしないようにする（iPhone）
    $('#draw').addEventListener('touchstart', function (e) { if (!e.target.closest('button')) e.preventDefault(); }, { passive: false });
    $('#draw').addEventListener('touchmove', function (e) { e.preventDefault(); }, { passive: false });
    document.addEventListener('gesturestart', function (e) { e.preventDefault(); }, { passive: false });

    // ----- 色と消しゴム -----
    var pal = $('#palette');
    pal.innerHTML = COLORS.map(function (c) { return '<button class="ink" data-c="' + c[1] + '" aria-label="' + c[0] + '" style="--c:' + c[1] + '"></button>'; }).join('') +
      '<button class="ink eraser" data-c="" aria-label="けしゴム"><svg viewBox="0 0 40 40"><g transform="rotate(-35 20 20)" stroke="' + INK + '" stroke-width="2.4" stroke-linejoin="round"><rect x="6" y="12" width="28" height="16" rx="4" fill="#fff"/><path d="M18 12 H30 a4 4 0 0 1 4 4 V24 a4 4 0 0 1 -4 4 H18 Z" fill="#7cc4e8"/></g></svg></button>';
    function choose(b) {
      erasing = !b.dataset.c; if (!erasing) color = b.dataset.c;
      [].forEach.call(pal.children, function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b); });
    }
    pal.addEventListener('click', function (e) { var b = e.target.closest('.ink'); if (b) choose(b); });
    choose(pal.firstElementChild);

    $('#undoBtn').addEventListener('click', function () { live = {}; ops.pop(); redraw(); keep(); });
    $('#clearBtn').addEventListener('click', function () { live = {}; ops.push({ clear: 1 }); redraw(); keep(); });

    // ----- できた！ → 札になる -----
    function isBlank() {
      var d = ctx.getImageData(0, 0, cv.width, cv.height).data;
      for (var i = 3; i < d.length; i += 4 * 7) if (d[i] > 40) return false;
      return true;
    }
    function toPng() {      // 札の角からはみ出さないように丸く切って、小さめの絵にする
      var o = document.createElement('canvas'), w = o.width = W * OUT_K, h = o.height = H * OUT_K, g = o.getContext('2d'), r = 10 * OUT_K;
      g.beginPath(); g.moveTo(r, 0); g.arcTo(w, 0, w, h, r); g.arcTo(w, h, 0, h, r); g.arcTo(0, h, 0, 0, r); g.arcTo(0, 0, w, 0, r); g.closePath(); g.clip();
      g.imageSmoothingQuality = 'high'; g.drawImage(cv, 0, 0, w, h);
      return o.toDataURL('image/png');
    }
    var full = false;
    $('#doneBtn').addEventListener('click', function () {
      if (isBlank()) { G.play($('#drawCard'), [{ transform: 'rotate(0)' }, { transform: 'rotate(-2deg)' }, { transform: 'rotate(2deg)' }, { transform: 'rotate(0)' }], { duration: 300 }); return; }
      if (list.length >= MAX) return openAlbum(true);
      var d = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), png: toPng() };
      list.push(d);
      if (!save()) { list.pop(); save(); return openAlbum(true); }
      try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(function () {}); } catch (e) {}
      ops = []; live = {}; keep(); redraw();
      $('#drawnCard').innerHTML = front(d);
      G.show('drawn');
      var c = $('#drawnCard'), r = c.getBoundingClientRect();
      G.play(c, [{ transform: 'rotateY(180deg) scale(.5)', opacity: 0 }, { transform: 'rotateY(0) scale(1.08)', opacity: 1, offset: 0.75 }, { transform: 'rotateY(0) scale(1)' }], { duration: 700, easing: 'ease-out' });
      G.Sound.fanfare(); G.confetti(r.left + r.width / 2, r.top + r.height / 2, 30);
    });

    // ----- しまってある絵（見る・けす） -----
    function openAlbum(isFull) {
      full = !!isFull;
      $('#albumTitle').innerHTML = full ? 'おひめさまが いっぱい！<small>だれかを けすと、しまえるよ</small>' : 'かいた おひめさま';
      $('#albumList').innerHTML = list.slice().reverse().map(function (d) { return '<button class="album-card" data-id="' + d.id + '" aria-label="かいた おひめさま">' + front(d) + '</button>'; }).join('');
      G.show('album');
    }
    var looking = null;
    function look(d) {
      looking = d;
      $('#lookCard').innerHTML = front(d);
      $('#lookBtns').hidden = false; $('#lookAsk').hidden = true;
      $('#look').hidden = false;
    }
    $('#albumBtn').addEventListener('click', function () { openAlbum(false); });
    $('#albumBack').addEventListener('click', openDraw);
    $('#albumList').addEventListener('click', function (e) {
      var b = e.target.closest('.album-card'); if (!b) return;
      var d = list.filter(function (x) { return x.id === b.dataset.id; })[0]; if (d) look(d);
    });
    $('#lookClose').addEventListener('click', function () { $('#look').hidden = true; });
    $('#lookDel').addEventListener('click', function () { $('#lookBtns').hidden = true; $('#lookAsk').hidden = false; });
    $('#delNo').addEventListener('click', function () { $('#lookBtns').hidden = false; $('#lookAsk').hidden = true; });
    $('#delYes').addEventListener('click', function () {
      list = list.filter(function (x) { return x !== looking; }); save();
      $('#look').hidden = true;
      if (list.length && !full) openAlbum(false); else openDraw();
    });

    // ----- 画面の行き来 -----
    function openDraw() { G.show('draw'); refresh(); }
    $('#toDrawBtn').addEventListener('click', openDraw);
    $('#drawHome').addEventListener('click', function () { G.show('title'); });
    $('#drawnPlay').addEventListener('click', G.startGame);
    $('#drawnMore').addEventListener('click', openDraw);
    $('#drawnHome').addEventListener('click', function () { G.show('title'); });
    redraw();
  }

  window.DrawnHime = { init: init, front: front, assign: assign, list: function () { return list; } };
})();
