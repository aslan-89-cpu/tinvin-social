// TinVin Social service worker: phone notifications (push), opening the right screen when one is tapped,
// and a TinVin "No internet" screen. Pages are NOT cached: every update on GitHub is seen right away;
// only offline.html is kept, and it is shown only when the internet is gone.
var OFF = "tv-offline-1";
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(OFF).then(function (c) { return c.addAll(["/offline.html", "/icon-192.png"]); }).catch(function () {}).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf("tv-offline-") === 0 && k !== OFF; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  if (e.request.mode !== "navigate") return;   // pictures, scripts and the API go straight to the internet
  e.respondWith(fetch(e.request).catch(function () {
    return caches.match("/offline.html").then(function (r) { return r || new Response("No internet connection", { status: 503, headers: { "Content-Type": "text/plain; charset=utf-8" } }); });
  }));
});

self.addEventListener("push", function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { body: e.data ? e.data.text() : "" }; }
  var opts = {
    body: d.body || "",
    icon: "/icon-192.png",
    badge: "/badge-96.png",
    data: { url: d.url || "/" }
  };
  if (d.tag) { opts.tag = d.tag; opts.renotify = true; }
  // every push must show a notification (Safari and Chrome require it)
  e.waitUntil(self.registration.showNotification(d.title || "TinVin", opts));
});

self.addEventListener("notificationclick", function (e) {
  e.notification.close();
  var url = new URL((e.notification.data && e.notification.data.url) || "/", self.location.origin).href;
  e.waitUntil(self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) {
      var w = list[i];
      if (w.url.indexOf(self.location.origin) !== 0 || !("focus" in w)) continue;
      var path = new URL(w.url).pathname, target = new URL(url).pathname;
      // the main app is open and the target is in the main app: it switches screen by itself
      if ((path === "/" || path === "/index.html") && (target === "/" || target === "/index.html")) {
        w.postMessage({ type: "open", url: url });
        return w.focus();
      }
      // a room / live (or another page) is open: go to the target page
      if ("navigate" in w) {
        return w.navigate(url).then(function (c) { return (c || w).focus(); }).catch(function () { return self.clients.openWindow(url); });
      }
    }
    return self.clients.openWindow(url);
  }));
});
