// Several accounts on one phone: switch with one tap, no signing in again.
// The account in use is still "tvs_token" (every page reads that). This file keeps the list of added accounts
// and, when the account changes, puts each account's own saved things (seen stories, saved posts...) back.
// It must be loaded before any script that reads tvs_token.
(function () {
  "use strict";
  var MAX = 5;
  var API = "https://tinvin-social-api.aslan89aslan1.workers.dev";
  // things kept on the phone that belong to one account (keys that already carry the account's number are not needed here)
  var OWN = /^(tvs_saved_posts|tvs_wposts|tvs_hidden_cm|tvs_story_seen|tvs_priv|tvs_notif|tvs_coins_cache|tvs_bloodSeen|tvs_room_owned|tvs_room_theme_.+|tvs_fav_room_.+)$/;

  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function del(k) { try { localStorage.removeItem(k); } catch (e) {} }
  function json(k, d) { try { return JSON.parse(get(k)) || d; } catch (e) { return d; } }
  function list() { var l = json("tvs_accounts", []); return Array.isArray(l) ? l.filter(function (a) { return a && a.id; }) : []; }
  function write(l) { set("tvs_accounts", JSON.stringify(l)); }
  function find(id) { return list().filter(function (a) { return String(a.id) === String(id); })[0] || null; }
  function byToken(tk) { return (tk && list().filter(function (a) { return a.token === tk; })[0]) || null; }
  function ownKeys() { var out = []; try { for (var i = 0; i < localStorage.length; i++) { var k = localStorage.key(i); if (OWN.test(k)) out.push(k); } } catch (e) {} return out; }

  // The phone's saved things now belong to account "id": put the old account's away and bring this one's back.
  function putAway(id) {
    var box = {};
    ownKeys().forEach(function (k) { box[k] = get(k); del(k); });
    set("tvs_stash_" + id, JSON.stringify(box));
    del("tvs_owner");
  }
  function claim(id) {
    var was = get("tvs_owner");
    if (was === String(id)) return;
    if (was) putAway(was);
    var mine = json("tvs_stash_" + id, {});
    for (var k in mine) set(k, mine[k]);
    del("tvs_stash_" + id);
    set("tvs_owner", String(id));
  }
  // the person who is signed in right now (called after /api/me)
  function save(me, token) {
    if (!me || !me.id || !token) return;
    claim(me.id);
    var l = list(), a = { id: me.id, username: me.username, avatar_key: me.avatar_key || null, verified: me.verified || 0, token: token };
    var i = l.map(function (x) { return String(x.id); }).indexOf(String(me.id));
    if (i >= 0) l[i] = a; else if (l.length < MAX) l.push(a); else return;
    write(l);
  }
  // the server no longer accepts this sign-in: the account stays in the list, marked "Sign in again"
  function expire(token) {
    write(list().map(function (a) { if (token && a.token === token) a.token = ""; return a; }));
  }
  // sign out of one account: it leaves the list (its saved things wait for the next time it signs in)
  function drop(token) {
    var a = byToken(token);
    if (!a) return;
    write(list().filter(function (x) { return x.id !== a.id; }));
    if (get("tvs_owner") === String(a.id)) putAway(a.id);
  }
  function others(token) { return list().filter(function (a) { return a.token && a.token !== token; }); }
  function use(id) {
    var a = find(id);
    if (!a || !a.token) return false;
    claim(a.id);
    set("tvs_token", a.token);
    return true;
  }
  function open(id) { if (use(id)) location.replace("/index.html"); }
  function add() { location.href = "tinvin-auth.html?add=1"; }
  // an account's own notification choices (used to link this phone to every account)
  function prefs(id) {
    var raw = get("tvs_owner") === String(id) ? get("tvs_notif") : json("tvs_stash_" + id, {}).tvs_notif;
    try { return JSON.parse(raw) || {}; } catch (e) { return {}; }
  }

  // ---------- the "Switch account" sheet ----------
  var WORDS = {
    "Switch account": ["گۆڕینی ئەکاونت", "Hesab biguherîne", "تبديل الحساب", "تغییر حساب", "Hesap değiştir"],
    "Add account": ["زیادکردنی ئەکاونت", "Hesabekî zêde bike", "إضافة حساب", "افزودن حساب", "Hesap ekle"],
    "Sign in again": ["دووبارە بچۆ ژوورەوە", "Dîsa têkeve", "سجّل الدخول مجدداً", "دوباره وارد شوید", "Tekrar giriş yap"]
  };
  function lang() { return (window.I18N && window.I18N.lang) || get("tvs_lang") || "en"; }
  function t(k) { var i = ["ckb", "kmr", "ar", "fa", "tr"].indexOf(lang()); return (i >= 0 && WORDS[k][i]) || k; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function sheet(curToken) {
    if (document.querySelector(".tvacc")) return;
    var l = list(), d = document.createElement("div");
    d.className = "tvacc notranslate"; d.setAttribute("translate", "no"); d.setAttribute("role", "dialog"); d.setAttribute("aria-modal", "true");
    var face = function (a) {
      return '<span class="f">' + (a.avatar_key ? '<img src="' + API + "/img/" + esc(a.avatar_key) + '?w=160" alt="">' : esc(String(a.username || "?").charAt(0).toUpperCase())) + "</span>";
    };
    var rows = l.map(function (a) {
      return '<button type="button" class="r" data-id="' + esc(a.id) + '">' + face(a) + '<span class="n"><b dir="ltr">' + esc(a.username) + "</b>" +
        (a.token ? "" : "<small>" + t("Sign in again") + "</small>") + "</span>" + (a.token && a.token === curToken ? '<span class="ok">&#10003;</span>' : "") + "</button>";
    }).join("");
    d.innerHTML = '<style>.tvacc{position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.6);display:flex;align-items:flex-end;justify-content:center}' +
      '.tvacc .bx{width:100%;max-width:520px;max-height:80%;overflow:auto;background:var(--card,#16181d);color:var(--fg,#f5f5f5);border-radius:18px 18px 0 0;padding:6px 0 calc(14px + env(safe-area-inset-bottom,0px))}' +
      '.tvacc .h{position:relative;text-align:center;font-weight:800;font-size:17px;padding:12px}.tvacc .x{position:absolute;inset-inline-end:10px;top:6px;border:0;background:none;color:inherit;font-size:28px}' +
      '.tvacc .r{display:flex;align-items:center;gap:14px;width:100%;border:0;background:none;color:inherit;padding:10px 18px;font-size:16px;text-align:start}' +
      '.tvacc .f{width:52px;height:52px;flex:0 0 auto;border-radius:50%;overflow:hidden;display:flex;align-items:center;justify-content:center;background:rgba(128,128,128,.25);font-weight:700;font-size:22px}' +
      '.tvacc .f img{width:100%;height:100%;object-fit:cover}.tvacc .n{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis}.tvacc .n b{unicode-bidi:isolate}.tvacc small{display:block;color:#e0a82e;font-size:12px}' +
      '.tvacc .ok{color:#d4af37;font-size:24px;font-weight:800}</style>' +
      '<div class="bx"><div class="h">' + t("Switch account") + '<button type="button" class="x" aria-label="Close">&times;</button></div>' + rows +
      (l.length < MAX ? '<button type="button" class="r add"><span class="f">+</span><span class="n"><b>' + t("Add account") + "</b></span></button>" : "") + "</div>";
    document.body.appendChild(d);
    d.onclick = function (e) {
      if (e.target === d || e.target.closest(".x")) return d.remove();
      var r = e.target.closest(".r");
      if (!r) return;
      if (r.classList.contains("add")) return add();
      var a = find(r.getAttribute("data-id"));
      if (!a) return;
      if (!a.token) return add();
      if (a.token === curToken) return d.remove();
      open(a.id);
    };
  }

  window.TVAcc = { MAX: MAX, list: list, find: find, byToken: byToken, save: save, expire: expire, drop: drop, others: others, use: use, open: open, add: add, prefs: prefs, sheet: sheet, t: t };

  // a notification for another account on this phone: its link says which one, so switch to it first
  try {
    var u = new URL(location.href), acc = u.searchParams.get("acc");
    if (acc) {
      use(acc);
      u.searchParams.delete("acc");
      history.replaceState(history.state, "", u.pathname + u.search + u.hash);
    }
  } catch (e) {}
  // nobody is in use but an added account is still signed in: use it
  if (!get("tvs_token") && location.hash.indexOf("#reset=") !== 0 && !/tinvin-auth/.test(location.pathname)) {
    var first = others("")[0];
    if (first) use(first.id);
  }
})();
