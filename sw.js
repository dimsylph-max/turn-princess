// オフライン用：まずネットから取りに行き、だめなら保存しておいたものを出す
// （更新がすぐ届くように「ネット優先」にしている）
var CACHE = 'turn-princess-v25';
var FILES = ['./', 'index.html', 'style.css', 'cards.js', 'game.js', 'draw.js', 'draw.css', 'entries/lib/claude.js', 'entries/lib/hime-variants.js', 'theme.js', 'doodle-cards.js', 'theme.css', 'manifest.webmanifest',
  'assets/sil-usagi.png', 'assets/sil-kuma.png', 'assets/sil-kitsune.png',
  'assets/com-usagi.webp', 'assets/com-kuma.webp', 'assets/com-kitsune.webp',
  'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(function (res) {
    var copy = res.clone();
    caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
    return res;
  }).catch(function () { return caches.match(e.request).then(function (r) { return r || caches.match('index.html'); }); }));
});
