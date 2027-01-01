// TinVin Social service worker: phone notifications (push), opening the right screen when one is tapped,
// and a TinVin "No internet" screen. Pages are NOT cached: every update on GitHub is seen right away;
// Pictures and the versioned scripts/styles are kept on the phone, so slow internet does not load them again.
// offline.html is shown only when the internet is gone.
var OFF = "tv-offline-1";
var FILES = "tv-files-1", PICS = "tv-pics-1", MAXPICS = 200, MAXFILES = 80;
var API_HOST = "tinvin-social-api.aslan89aslan1.workers.dev";

function trim(name, max) {
  return caches.open(name).then(function (c) {
    return c.keys().then(function (ks) { return Promise.all(ks.slice(0, Math.max(0, ks.length - max)).map(function (k) { return c.delete(k); })); });
  });
}
// A picture never changes (every upload gets a new name): once downloaded it is shown from the phone.
function picture(e) {
  return caches.open(PICS).then(function (c) {
    return c.match(e.request.url).then(function (hit) {
      if (hit) return hit;
      return fetch(e.request.url, { mode: "cors", credentials: "omit" }).then(function (r) {
        // max-age=3600 = the small copy is not ready yet (full photo sent): do not keep that one
        if (r.status === 200 && !/max-age=3600(\D|$)/.test(r.headers.get("Cache-Control") || "")) e.waitUntil(c.put(e.request.url, r.clone()).then(function () { return trim(PICS, MAXPICS); }).catch(function () {}));
        return r;
      });
    });
  });
}
// The app's own scripts and styles (address has ?v=): open at once from the phone, refresh behind for next time.
function appFile(e) {
  return caches.open(FILES).then(function (c) {
    return c.match(e.request).then(function (hit) {
      var net = fetch(e.request).then(function (r) {
        if (r.status !== 200) return r;
        return c.put(e.request, r.clone()).then(function () { return trim(FILES, MAXFILES); }).catch(function () {}).then(function () { return r; });
      });
      if (!hit) return net;
      e.waitUntil(net.catch(function () {}));
      return hit;
    });
  });
}
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(OFF).then(function (c) { return c.addAll(["/offline.html", "/icon-192.png"]); }).catch(function () {}).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf("tv-offline-") === 0 && k !== OFF; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var q = e.request, u = new URL(q.url);
  if (q.method !== "GET" || q.headers.has("range")) return;
  if (u.host === API_HOST && u.pathname.indexOf("/img/") === 0 && q.destination === "image") { e.respondWith(picture(e)); return; }
  if (u.origin === self.location.origin && u.searchParams.has("v") && (q.destination === "script" || q.destination === "style")) { e.respondWith(appFile(e)); return; }
  if (q.mode !== "navigate") return;   // videos, sound and the API go straight to the internet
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
