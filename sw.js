// TinVin Social service worker: phone notifications (push) and opening the right screen when one is tapped.
// No page caching here on purpose: every update on GitHub is seen right away.
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });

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
