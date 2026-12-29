// TinVin as an app on the phone (PWA) + phone notifications (Web Push).
// iPhone: Safari > Share > "Add to Home Screen". Android: "Install app". Notifications work in the installed app.
(function () {
  "use strict";
  var API_URL = "https://tinvin-social-api.aslan89aslan1.workers.dev";
  var LS = { get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} } };
  var standalone = (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true;
  var ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var canPush = "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;
  var reg = null, deferred = null;
  var t = function (s) { return (window.I18N && I18N.t) ? I18N.t(s) : s; };

  function api(path, opt) {
    opt = opt || {};
    var h = { "Content-Type": "application/json" }, tk = LS.get("tvs_token");
    if (tk) h.Authorization = "Bearer " + tk;
    return fetch(API_URL + path, { method: opt.method || "GET", headers: h, body: opt.body }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) throw new Error(j.error || "Request failed"); return j; });
    });
  }
  function keyBytes(b64) {
    var s = b64.replace(/-/g, "+").replace(/_/g, "/"); s += "===".slice((s.length + 3) % 4);
    var raw = atob(s), out = new Uint8Array(raw.length);
    for (var i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
    return out;
  }
  function loggedIn() { return !!LS.get("tvs_token") && typeof me !== "undefined" && !!me; }

  // ---------- service worker ----------
  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("/sw.js").then(function (r) { reg = r; sync(); }).catch(function () {});
    navigator.serviceWorker.addEventListener("message", function (e) { var d = e.data || {}; if (d.type === "open" && d.url) openUrl(d.url); });
  }
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); deferred = e; });

  // a tapped notification opens the right screen
  function openUrl(u) {
    var url = new URL(u, location.origin);
    if (url.pathname === "/" || url.pathname === "/index.html") { if (location.hash === url.hash) route(true); else location.hash = url.hash; }
    else location.href = url.href;
  }
  function whenReady(fn, n) {
    n = n || 0;
    if (loggedIn() && typeof go === "function") return fn();
    if (n < 60) setTimeout(function () { whenReady(fn, n + 1); }, 250);
  }
  function route(all) {
    var h = location.hash, m;
    if ((m = h.match(/^#chat=(\d+):(\w+)/))) whenReady(function () { go("chats"); setTimeout(function () { if (typeof chat === "function") chat(+m[1], m[2]); }, 250); });
    else if (!all) return; // #user / #post on first load are opened by core.js
    else if ((m = h.match(/^#user=(\w+)/))) whenReady(function () { go("user", m[1]); });
    else if ((m = h.match(/^#(blood|bloodadmin)$/))) whenReady(function () { go(m[1]); });
    else if ((m = h.match(/^#post=(\d+)/))) whenReady(function () { if (typeof openPostById === "function") openPostById(m[1]); });
  }
  window.addEventListener("hashchange", function () { route(true); });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { route(false); }); else route(false);

  // ---------- notifications ----------
  function state() {
    if (!canPush) return ios && !standalone ? "install" : "unsupported";
    if (Notification.permission === "denied") return "blocked";
    return LS.get("tvs_push") === "1" && Notification.permission === "granted" ? "on" : "off";
  }
  function subBody(sub) {
    var j = sub.toJSON(), np = typeof getNotifPrefs === "function" ? getNotifPrefs() : {};
    j.mute = np.message === false ? ["message"] : [];
    // phone notifications come in the app's language
    j.lang = (window.I18N && I18N.lang) || LS.get("tvs_lang") || "en";
    return JSON.stringify(j);
  }
  function getReg() { return reg ? Promise.resolve(reg) : navigator.serviceWorker.ready; }
  function enable() {
    if (!canPush) return Promise.reject(new Error(ios ? "install" : "unsupported"));
    return Notification.requestPermission().then(function (p) {
      if (p !== "granted") throw new Error("blocked");
      return Promise.all([getReg(), api("/api/push/key")]);
    }).then(function (x) {
      var r = x[0], key = x[1].key;
      return r.pushManager.getSubscription().then(function (s) {
        return s || r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: keyBytes(key) });
      });
    }).then(function (sub) {
      return api("/api/push/sub", { method: "POST", body: subBody(sub) });
    }).then(function () { LS.set("tvs_push", "1"); return "on"; });
  }
  function disable() {
    LS.set("tvs_push", "0");
    if (!canPush) return Promise.resolve("off");
    return getReg().then(function (r) { return r.pushManager.getSubscription(); }).then(function (s) {
      if (!s) return "off";
      var ep = s.endpoint;
      return s.unsubscribe().then(function () { return api("/api/push/unsub", { method: "POST", body: JSON.stringify({ endpoint: ep }) }); }).then(function () { return "off"; });
    });
  }
  // keep this phone linked to the account that is signed in now
  function sync() {
    if (!canPush || Notification.permission !== "granted" || LS.get("tvs_push") !== "1" || !LS.get("tvs_token")) return;
    getReg().then(function (r) { return r.pushManager.getSubscription(); }).then(function (s) {
      if (s) api("/api/push/sub", { method: "POST", body: subBody(s) }).catch(function () {});
    }).catch(function () {});
  }

  // ---------- small cards: "Install TinVin" and "Turn on notifications" ----------
  var css = document.createElement("style");
  css.textContent = ".tvpwa{position:fixed;left:12px;right:12px;bottom:calc(92px + env(safe-area-inset-bottom,0px));z-index:9000;display:flex;gap:12px;align-items:center;padding:12px 14px;border-radius:18px;background:linear-gradient(160deg,rgba(30,24,12,.97),rgba(12,10,6,.97));border:1px solid rgba(232,195,106,.55);box-shadow:0 14px 40px rgba(0,0,0,.55);color:#f3e6c4;font:600 13.5px/1.35 -apple-system,system-ui,sans-serif;animation:tvpIn .35s ease-out}" +
    ".tvpwa img{width:42px;height:42px;border-radius:11px;flex:0 0 auto}.tvpwa .tx{flex:1;min-width:0}.tvpwa b{color:#f3d98b;display:block;font-size:14.5px;margin-bottom:2px}" +
    ".tvpwa .go{border:0;border-radius:99px;padding:9px 14px;font-weight:800;background:linear-gradient(180deg,#f3d77f,#d4af37);color:#1a1405;white-space:nowrap}.tvpwa .x{border:0;background:none;color:#bfae86;font-size:20px;padding:4px 2px 4px 6px}" +
    ".tvpwa .tvsh{display:inline-block;vertical-align:-3px;width:18px;height:18px;padding:0}@keyframes tvpIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}" +
    ".tvpwa{max-width:440px;margin:0 auto}@media(min-width:720px){.tvpwa{left:auto;right:24px;bottom:24px;margin:0;width:400px}}";
  document.head.appendChild(css);
  var SHARE = '<svg class="tvsh" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#f3d98b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v12"/><path d="M8 7l4-4 4 4"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>';
  function card(id, html, btn, onGo) {
    if (document.querySelector(".tvpwa")) return;
    var d = document.createElement("div");
    d.className = "tvpwa"; d.id = id;
    d.innerHTML = '<img src="/icon-192.png" alt=""><div class="tx">' + html + '</div>' + (btn ? '<button class="go">' + btn + '</button>' : '') + '<button class="x" aria-label="Close">&times;</button>';
    document.body.appendChild(d);
    d.querySelector(".x").onclick = function () { LS.set("tvs_" + id, String(Date.now())); d.remove(); };
    if (btn) d.querySelector(".go").onclick = function () { onGo(d); };
  }
  function later(id, days) { var x = +LS.get("tvs_" + id) || 0; return Date.now() - x < days * 864e5; }
  function offer() {
    if (!loggedIn() || /room\.html|live\.html/.test(location.pathname)) return;
    if (!standalone && !later("pwaInst", 7) && (ios || deferred)) {
      if (ios) card("pwaInst", "<b>" + t("Install TinVin as an app") + "</b>" + t("Tap") + " " + SHARE + " " + t("then “Add to Home Screen”."), "", null);
      else card("pwaInst", "<b>" + t("Install TinVin as an app") + "</b>" + t("Faster, full screen, with notifications."), t("Install"), function (d) {
        deferred.prompt(); deferred.userChoice.finally(function () { deferred = null; d.remove(); });
      });
      return;
    }
    if (state() === "off" && Notification.permission === "default" && !later("pwaPush", 7)) {
      card("pwaPush", "<b>" + t("Turn on notifications") + "</b>" + t("Messages, gifts and lives, even when TinVin is closed."), t("Turn on"), function (d) {
        enable().then(function () { d.remove(); if (typeof toast === "function") toast(t("Notifications are on ✅")); })
          .catch(function () { d.remove(); LS.set("tvs_pwaPush", String(Date.now())); });
      });
    }
  }
  setTimeout(function () { try { offer(); } catch (e) {} }, 4000);

  if (typeof window.logout === "function") {
    var coreLogout = window.logout;
    window.logout = function (silent) {
      var tk = LS.get("tvs_token");
      if (!(tk && canPush && LS.get("tvs_push") === "1")) return coreLogout.apply(this, arguments);
      LS.set("tvs_push", "0");
      var out = function (ep) {
        if (silent) return; // "log out of all devices" already removed every phone on the server
        fetch(API_URL + "/api/logout", { method: "POST", headers: { "Content-Type": "application/json", Authorization: "Bearer " + tk }, body: JSON.stringify({ endpoint: ep || "" }) }).catch(function () {});
      };
      // sign out and unlink this phone in the same request, so no notification of this account arrives here any more
      getReg().then(function (r) { return r.pushManager.getSubscription(); }).then(function (s) {
        out(s && s.endpoint);
        if (s) s.unsubscribe().catch(function () {});
      }).catch(function () { out(""); });
      return coreLogout.call(this, true);
    };
  }
  window.TVPWA = { state: state, enable: enable, disable: disable, sync: sync, standalone: standalone, ios: ios };
})();
