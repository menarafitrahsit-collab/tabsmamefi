/* Naikkan angka VERSI setiap kali index.html diubah, agar pengguna mendapat pembaruan. */
var VERSI = "portal-v11";
var FILES = ["./", "index.html", "manifest.webmanifest", "manifest-mobile.webmanifest", "icon-192.png", "icon-512.png", "icon-maskable-512.png"];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(VERSI).then(function (c) { return Promise.all(FILES.map(function (f) { return c.add(f).catch(function () {}); })); }));
  self.skipWaiting();
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== VERSI; }).map(function (k) { return caches.delete(k); }));
  }));
  self.clients.claim();
});
/* Halaman: coba jaringan dulu, cadangan dari cache. File lain: cache dulu. */
self.addEventListener("fetch", function (e) {
  var r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;
  if (r.mode === "navigate") {
    e.respondWith(fetch(r).then(function (res) {
      var cp = res.clone(); caches.open(VERSI).then(function (c) { c.put("index.html", cp); }); return res;
    }).catch(function () { return caches.match("index.html"); }));
    return;
  }
  e.respondWith(caches.match(r).then(function (hit) { return hit || fetch(r); }));
});
