
/* Missing Mic preview service worker: caches the app shell so it opens offline. */
var CACHE = "missing-mic-v1";
var ASSETS = ["./index.html", "./app.js", "./manifest.json", "./privacy.html", "./icon-192.png", "./icon-512.png",
  "../../fonts/UnifrakturMaguntia-Regular.woff", "../../fonts/Monoton-Regular.woff", "../../fonts/SpecialElite-Regular.woff", "../../fonts/PirataOne-Regular.woff"];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf("missing-mic-") === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(function (r) {
    var copy = r.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copy); }); return r;
  }).catch(function () { return caches.match(e.request).then(function (m) { return m || caches.match("./index.html"); }); }));
});
