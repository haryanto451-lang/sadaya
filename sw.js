/* Cache kerangka aplikasi. Jaringan didahulukan agar pembaruan langsung terpakai. */
var CACHE = 'sadaya-v2';
var BERKAS = ['./', 'index.html', 'admin.html', 'assets/css/style.css', 'assets/js/config.js', 'assets/js/common.js',
  'assets/js/portal.js', 'assets/js/admin.js', 'manifest.webmanifest', 'assets/icons/logo-smpn2demak.png', 'assets/icons/icon-192.png'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(BERKAS); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (k) {
    return Promise.all(k.filter(function (n) { return n.indexOf('sadaya-') === 0 && n !== CACHE; }).map(function (n) { return caches.delete(n); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var url = new URL(e.request.url);
  // Data dari Apps Script (beda origin) tidak disentuh.
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(function (r) {
    if (r.ok) { var salinan = r.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, salinan); }); }
    return r;
  }).catch(function () {
    return caches.match(e.request, { ignoreSearch: true }).then(function (r) { return r || Response.error(); });
  }));
});
