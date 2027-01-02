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
    var h = { "Content-Type": "application/json" }, tk = opt.token || LS.get("tvs_token");
    if (tk) h.Authorization = "Bearer " + tk;
    return fetch(API_URL + path, { method: opt.method || "GET", headers: h, body: opt.body }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (j) { if (!r.ok) { var e = new Error(j.error || "Request failed"); e.status = r.status; throw e; } return j; });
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
    var url = new URL(u, location.origin), acc = url.searchParams.get("acc");
    if (acc && window.TVAcc) {
      var a = TVAcc.find(acc);
      // the notification is for another account: switch to it, then open the link with a fresh page
      if (a && a.token && a.token !== LS.get("tvs_token")) { TVAcc.use(acc); location.href = url.href; return; }
      url.searchParams.delete("acc");
    }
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
    else if ((m = h.match(/^#group=(\d+)/))) whenReady(function () { go("chats"); setTimeout(function () { if (typeof openGroup === "function") openGroup(+m[1]); }, 250); });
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
  // the accounts added on this phone: each of them gets its notifications here
  function accounts() { return window.TVAcc ? TVAcc.list().filter(function (a) { return a.token; }) : []; }
  function subBody(sub, accId) {
    var j = sub.toJSON(), np = accId ? TVAcc.prefs(accId) : typeof getNotifPrefs === "function" ? getNotifPrefs() : {};
    j.keep = accounts().map(function (a) { return a.id; }); // the server forgets this phone for anyone else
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
    }).then(function () { LS.set("tvs_push", "1"); sync(); return "on"; });
  }
  function disable() {
    LS.set("tvs_push", "0");
    if (!canPush) return Promise.resolve("off");
    return getReg().then(function (r) { return r.pushManager.getSubscription(); }).then(function (s) {
      if (!s) return "off";
      var ep = s.endpoint, body = JSON.stringify({ endpoint: ep }), cur = LS.get("tvs_token");
      return s.unsubscribe().then(function () {
        // notifications off is for this phone: every added account
        accounts().forEach(function (a) { if (a.token !== cur) api("/api/push/unsub", { method: "POST", body: body, token: a.token }).catch(function () {}); });
        return api("/api/push/unsub", { method: "POST", body: body });
      }).then(function () { return "off"; });
    });
  }
  // keep this phone linked to every account added on it
  function sync() {
    if (!canPush || Notification.permission !== "granted" || LS.get("tvs_push") !== "1" || !LS.get("tvs_token")) return;
    getReg().then(function (r) { return r.pushManager.getSubscription(); }).then(function (s) {
      if (!s) return;
      var cur = LS.get("tvs_token"), all = accounts();
      var mine = all.filter(function (a) { return a.token === cur; })[0];
      api("/api/push/sub", { method: "POST", body: subBody(s, mine && mine.id), token: cur }).catch(function () {});
      // a brand new sign-in is not in the list yet: the others are linked again once it is (start() calls sync)
      if (!mine) return;
      all.forEach(function (a) {
        if (a.token === cur) return;
        api("/api/push/sub", { method: "POST", body: subBody(s, a.id), token: a.token }).catch(function (e) { if (e.status === 401) TVAcc.expire(a.token); });
      });
    }).catch(function () {});
  }

  // ---------- iPhone / iPad: a picture guide to "Add to Home Screen" (Apple gives websites no install button) ----------
  var UA = navigator.userAgent;
  function iosKind() {
    if (/FBAN|FBAV|FB_IAB|Instagram|Snapchat|musical_ly|BytedanceWebview|TikTok|Twitter|LinkedInApp|Line\/|MicroMessenger|GSA\//.test(UA)) return "app";
    if (/CriOS/.test(UA)) return "chrome";
    if (/FxiOS|EdgiOS|OPiOS|OPT\//.test(UA)) return "other";
    if (!/Safari\//.test(UA)) return "app"; // a web view inside another app
    if (!/iPhone|iPod/.test(UA)) return "ipad";
    var v = /Version\/(\d+)/.exec(UA);
    return v && +v[1] < 26 ? "old" : "new";
  }
  var PLUS = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1a1405" stroke-width="2.2" stroke-linecap="round"><rect x="3" y="3" width="18" height="18" rx="5"/><path d="M12 8v8M8 12h8"/></svg>';
  function copyLink() {
    var inv = LS.get("tvs_inv"), url = location.origin + "/" + (inv ? "?i=" + encodeURIComponent(inv) : "");
    var done = function () { if (typeof toast === "function") toast(t("Link copied")); };
    var old = function () {
      var a = document.createElement("textarea"); a.value = url; a.setAttribute("readonly", ""); a.style.position = "fixed"; a.style.opacity = "0";
      document.body.appendChild(a); a.select(); a.setSelectionRange(0, url.length);
      var ok = false; try { ok = document.execCommand("copy"); } catch (e) {}
      a.remove(); if (ok) done(); else window.prompt(t("Copy link"), url);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, old); else old();
  }
  function guide() {
    if (document.querySelector(".tvig")) return;
    var kind = iosKind(), rtl = /^(ar|ckb|fa|ur|ps|he)$/.test((window.I18N && I18N.lang) || "");
    // the button's name stays as it is written on the phone, in the middle of the translated sentence
    var say = function (s, x) { return t(s).replace("{x}", '<u>' + x + '</u>'); };
    var SHARE_DARK = SHARE.replace("#f3d98b", "#1a1405").replace('class="tvsh" width="18" height="18"', 'width="22" height="22"');
    var steps = [], n = 0;
    var step = function (icon, title, small) {
      steps.push('<div class="st"><i>' + (++n) + '</i><span class="ic">' + icon + '</span><div><b>' + title + '</b>' + (small ? '<small>' + small + '</small>' : '') + '</div></div>');
    };
    var DOTS = '<b class="dt">•••</b>', OK = '<b class="dt">✓</b>';
    if (kind === "app") {
      step(SHARE_DARK.replace(/<path[\s\S]*<\/svg>/, '<rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a1 1 0 0 1 1-1h10"/></svg>'), t("Copy link"));
      step('<b class="sf">Safari</b>', say("Open {x}", "Safari"));
      step(OK, t("Paste the link in the address bar"));
    } else {
      if (kind === "new") step(DOTS, say("Tap {x}", "•••"), t("At the bottom right of Safari"));
      step(SHARE_DARK, say("Tap {x}", "Share"), kind === "old" ? t("At the bottom of Safari, in the middle") : kind === "chrome" || kind === "ipad" ? t("At the top, next to the address") : "");
      step(PLUS, say("Choose {x}", "Add to Home Screen"), kind === "new" ? say("Not there? Tap {x}", "View More") : kind === "old" ? t("Scroll down the list") : "");
      step(OK, say("Tap {x}", "Add"));
    }
    var where = { "new": "br", old: "bc", chrome: "tr", ipad: "tr" }[kind];
    var d = document.createElement("div");
    d.className = "tvig notranslate " + (where || "mid"); d.setAttribute("translate", "no"); d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true");
    d.innerHTML = '<div class="bx" dir="' + (rtl ? "rtl" : "ltr") + '"><button class="x" aria-label="' + t("Close") + '">&times;</button><img src="/icon-192.png" alt="">' +
      '<h3>' + t(kind === "app" ? "First open it in Safari" : "Install TinVin as an app") + '</h3>' +
      '<em>' + t(kind === "app" ? "TinVin cannot be installed from here." : "Faster, full screen, with notifications.") + '</em>' +
      (kind === "app" ? '<button class="cp">' + t("Copy link") + '</button>' : '') + steps.join("") +
      // some apps look exactly like Safari, so the link can always be copied
      (kind === "app" ? '' : '<button class="ln">' + t("Copy link") + '</button>') + '</div>' +
      (where ? '<div class="ar"><span>' + t("Tap here") + '</span><svg width="56" height="80" viewBox="0 0 90 130"><path d="M45 10V90" stroke="#f3d77f" stroke-width="20" stroke-linecap="round"/><path d="M8 78L45 124L82 78Z" fill="#f3d77f" stroke="#f3d77f" stroke-width="6" stroke-linejoin="round"/></svg></div>' : '');
    document.body.appendChild(d);
    d.querySelector(".x").onclick = function () { d.remove(); };
    d.onclick = function (e) { if (e.target === d) d.remove(); };
    Array.prototype.forEach.call(d.querySelectorAll(".cp,.ln"), function (b) { b.onclick = copyLink; });
  }

  // ---------- Android: the TinVin app (APK) ----------
  // hidden inside the app itself: it opens the site as "standalone"
  // switched off while the APK closes on opening; set APK_READY to true once it works on a real phone
  var APK_READY = false;
  var android = APK_READY && /Android/.test(UA) && !standalone;
  var APK = "/tinvin.apk";
  var HOWTO = "When the file is downloaded, open it and tap Install. If your phone asks, allow installing from this browser.";
  function download() {
    var a = document.createElement("a");
    a.href = APK; a.download = "TinVin.apk";
    document.body.appendChild(a); a.click(); a.remove();
    LS.set("tvs_pwaInst", String(Date.now() + 30 * 864e5));
    if (typeof alert === "function") alert(t(HOWTO));
  }
  // ---------- small cards: "Install TinVin" and "Turn on notifications" ----------
  var css = document.createElement("style");
  css.textContent = ".tvpwa{position:fixed;left:12px;right:12px;bottom:calc(92px + env(safe-area-inset-bottom,0px));z-index:9000;display:flex;gap:12px;align-items:center;padding:12px 14px;border-radius:18px;background:linear-gradient(160deg,rgba(30,24,12,.97),rgba(12,10,6,.97));border:1px solid rgba(232,195,106,.55);box-shadow:0 14px 40px rgba(0,0,0,.55);color:#f3e6c4;font:600 13.5px/1.35 -apple-system,system-ui,sans-serif;animation:tvpIn .35s ease-out}" +
    ".tvpwa img{width:42px;height:42px;border-radius:11px;flex:0 0 auto}.tvpwa .tx{flex:1;min-width:0}.tvpwa b{color:#f3d98b;display:block;font-size:14.5px;margin-bottom:2px}" +
    ".tvpwa .go{border:0;border-radius:99px;padding:9px 14px;font-weight:800;background:linear-gradient(180deg,#f3d77f,#d4af37);color:#1a1405;white-space:nowrap}.tvpwa .x{border:0;background:none;color:#bfae86;font-size:20px;padding:4px 2px 4px 6px}" +
    ".tvpwa .tvsh{display:inline-block;vertical-align:-3px;width:18px;height:18px;padding:0}@keyframes tvpIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}" +
    ".tvpwa{max-width:440px;margin:0 auto}@media(min-width:720px){.tvpwa{left:auto;right:24px;bottom:24px;margin:0;width:400px}}" +
    ".tvig{position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,.78);font:600 14px/1.4 -apple-system,system-ui,sans-serif;color:#fff;animation:tvpIn .3s ease-out}" +
    ".tvig .bx{position:absolute;left:12px;right:12px;top:calc(12px + env(safe-area-inset-top,0px));max-width:420px;max-height:calc(100% - 170px);overflow:auto;margin:0 auto;padding:14px 14px 8px;text-align:center;border-radius:24px;background:linear-gradient(160deg,#1e180c,#0c0a06);border:1px solid rgba(232,195,106,.6)}" +
    ".tvig.tr .bx{top:auto;bottom:calc(12px + env(safe-area-inset-bottom,0px))}.tvig.mid .bx{top:50%;transform:translateY(-50%);max-height:calc(100% - 24px)}" +
    ".tvig img{width:54px;height:54px;border-radius:14px}.tvig h3{margin:6px 0 2px;font-size:18px;color:#f3d98b}.tvig em{display:block;font-style:normal;font-weight:400;font-size:13px;color:#cbbd97;margin-bottom:8px}" +
    ".tvig .x{position:absolute;top:6px;right:10px;border:0;background:none;color:#bfae86;font-size:26px;padding:4px}.tvig [dir=rtl] .x{right:auto;left:10px}" +
    ".tvig .st{display:flex;gap:10px;align-items:center;text-align:start;padding:9px 2px;border-top:1px solid rgba(232,195,106,.2)}.tvig i{font-style:normal;color:#d4af37;width:12px}" +
    ".tvig .ic{width:40px;height:40px;flex:0 0 auto;border-radius:12px;display:flex;align-items:center;justify-content:center;background:linear-gradient(180deg,#f3d77f,#d4af37);color:#1a1405}" +
    ".tvig .dt{font-size:17px;color:#1a1405}.tvig .sf{font-size:11px;color:#1a1405}.tvig .st b{display:block}.tvig small{display:block;font-weight:400;font-size:12px;color:#bfae86}.tvig u{text-decoration:none;color:#f3d98b;unicode-bidi:isolate}.tvig small u{color:#f3d98b}" +
    ".tvig .cp{width:100%;border:0;border-radius:99px;padding:12px;margin-bottom:10px;font-weight:800;font-size:15px;background:linear-gradient(180deg,#f3d77f,#d4af37);color:#1a1405}.tvig .ln{border:0;background:none;color:#f3d98b;text-decoration:underline;padding:8px;font-size:13px}" +
    ".tvig .ar{position:absolute;text-align:center;pointer-events:none;animation:tvigB 1s ease-in-out infinite}.tvig .ar span{display:block;width:max-content;margin:0 auto 4px;padding:3px 12px;border-radius:99px;background:#f3d77f;color:#1a1405;font-weight:800}.tvig .ar svg{display:block;margin:0 auto}" +
    ".tvig.br .ar{right:2px;bottom:calc(6px + env(safe-area-inset-bottom,0px))}.tvig.bc .ar{left:0;right:0;margin:0 auto;width:max-content;bottom:calc(6px + env(safe-area-inset-bottom,0px))}" +
    ".tvig.tr .ar{right:4px;top:calc(6px + env(safe-area-inset-top,0px));display:flex;flex-direction:column-reverse}.tvig.tr .ar svg{transform:scaleY(-1);margin-bottom:4px}" +
    "@keyframes tvigB{50%{translate:0 8px}}@media(prefers-reduced-motion:reduce){.tvig .ar{animation:none}}";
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
      if (ios) card("pwaInst", "<b>" + t("Install TinVin as an app") + "</b>" + t("Faster, full screen, with notifications."), t("Install"), function (d) { d.remove(); LS.set("tvs_pwaInst", String(Date.now())); guide(); });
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
    window.logout = function (silent, keep) {
      var tk = LS.get("tvs_token"), self = this;
      if (keep || !(tk && canPush && LS.get("tvs_push") === "1")) return coreLogout.apply(this, arguments);
      if (window.TVAcc && TVAcc.others(tk).length) {
        // other accounts stay: unlink only this one (the page reloads, so wait for the server first)
        var go = function () { coreLogout.call(self, true); };
        if (silent) return go();
        getReg().then(function (r) { return r.pushManager.getSubscription(); }).then(function (s) {
          return api("/api/logout", { method: "POST", token: tk, body: JSON.stringify({ endpoint: (s && s.endpoint) || "" }) });
        }).catch(function () {}).then(go);
        return;
      }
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
  window.TVPWA = { android: android, download: download, guide: guide, state: state, enable: enable, disable: disable, sync: sync, standalone: standalone, ios: ios };
})();
