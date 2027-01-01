// Voice room "what is happening": gift points under each person, who came in, and a counting gift banner.
// Loaded by room.html. Everything comes from the room poll, so the server needs no change.
"use strict";
var RoomLive = (function () {
  var recv = {}, total = 0, here = null, joinQ = [], joining = false, combo = null;
  var T = { en: "came in", ckb: "هاتە ژوورەوە", kmr: "ket hundir", ar: "دخل الغرفة", fa: "وارد شد", tr: "odaya girdi" };
  function word() { return T[(window.I18N && I18N.lang) || "en"] || T.en; }

  var css = document.createElement("style");
  css.textContent =
    ".rl-g{display:inline-flex;align-items:center;gap:2px;height:15px;line-height:15px;padding:0 6px;border-radius:9px;font-size:9.5px;font-weight:800;" +
    "background:rgba(0,0,0,.55);color:#ffe7a3;border:1px solid rgba(212,175,55,.55);white-space:nowrap;direction:ltr;unicode-bidi:isolate}" +
    ".mic-lv .rl-g{margin-left:3px;vertical-align:top}" +
    // the same distance from HOST as the level badge on the other side; after the VIP tag when the host has one
    ".seat-host .rl-host{position:absolute;left:calc(50% + 32px);bottom:1px;z-index:5}" +
    '.seat-host .vip-tag:not([style*="none"]) ~ .rl-host{left:calc(50% + 68px)}' +
    ".mic-lv{white-space:nowrap}" +
    // short phones: tighter buttons, so the room total stays on the screen
    "@media (max-height:699px){.rm-row2{gap:4px!important}.rm-row2 .rm-pill-btn{padding-left:7px!important;padding-right:7px!important;gap:3px!important}}" +
    ".rl-pops{position:fixed!important;left:14px;right:14px;z-index:40!important;display:flex;flex-direction:column;align-items:flex-start;gap:4px;pointer-events:none}" +
    ".rl-pop{max-width:92%;display:flex;align-items:center;gap:6px;padding:4px 12px;border-radius:30px;font-size:12px;font-weight:700;color:#fff3cf;" +
    "white-space:nowrap;animation:rlIn .35s ease-out}" +
    ".rl-pop b{overflow:hidden;text-overflow:ellipsis;max-width:110px}" +
    ".rl-in{background:linear-gradient(90deg,rgba(120,92,20,.95),rgba(60,45,10,.75))}" +
    ".rl-combo{background:linear-gradient(90deg,rgba(35,25,5,.96),rgba(140,104,18,.96));border:1px solid #d4af37}" +
    ".rl-combo .gi img,.rl-combo .gi svg{width:26px;height:26px;vertical-align:middle;object-fit:contain}" +
    ".rl-combo em{font-style:normal;font-weight:900;font-size:19px;color:#ffd95e;direction:ltr;unicode-bidi:isolate;display:inline-block}" +
    ".rl-combo em.bump{animation:rlBump .35s ease-out}" +
    "@keyframes rlIn{from{opacity:0;transform:translateY(8px)}}@keyframes rlBump{50%{transform:scale(1.6)}}";
  document.head.appendChild(css);

  function short(n) {
    if (n < 1000) return String(n);
    var m = n >= 1e6, v = n / (m ? 1e6 : 1e3);
    return (v >= 100 ? Math.floor(v) : Math.floor(v * 10) / 10) + (m ? "M" : "K");
  }
  function chip(uid) {
    var c = recv[uid] || 0;
    return c ? '<span class="rl-g" translate="no">&#127873; ' + short(c) + "</span>" : "";
  }

  function pops() {
    var box = document.querySelector(".rl-pops");
    if (!box) {
      box = document.createElement("div"); box.className = "rl-pops"; box.setAttribute("translate", "no");
      box.dir = (window.I18N && I18N.rtl && I18N.rtl()) ? "rtl" : "ltr";
      box.style.alignItems = box.dir === "rtl" ? "flex-end" : "flex-start";   // the left side: the gift and games buttons are on the right
      document.body.appendChild(box);
    }
    // over the top of the chat; on short phones the chat is tiny, so never lower than just above the bottom bar
    var chat = document.querySelector(".rm-chat-wrap").getBoundingClientRect(), bar = document.querySelector(".rm-bar").getBoundingClientRect();
    box.style.top = Math.min(chat.top, bar.top - 66) + "px";
    return box;
  }
  // one "came in" line at a time, so a busy room is not covered
  function nextJoin() {
    if (joining || !joinQ.length) return;
    joining = true;
    var d = document.createElement("div");
    d.className = "rl-pop rl-in";
    d.innerHTML = "&#10024; <b dir=\"auto\">" + esc(joinQ.shift()) + "</b> " + word();
    pops().appendChild(d);
    setTimeout(function () { d.remove(); joining = false; nextJoin(); }, joinQ.length ? 1500 : 3000);
  }

  function endCombo() { if (combo) { clearTimeout(combo.t); combo.el.remove(); combo = null; } }
  // the same person sending the same gift to the same person again within a few seconds counts up: x1, x2 ...
  function gift(msg) {
    var m = /^gift:([a-z0-9_]+):(\d+)(?::(\d+))?$/.exec(String(msg.text || ""));
    if (!m || !giftById(m[1])) return;
    var to = m[3] ? (giftToName(m[3]) || msg.tn || "") : (roomState.host ? roomState.host.username : "");
    var key = msg.uid + "|" + m[1] + "|" + (m[3] || ""), n = +m[2];
    if (combo && combo.key === key) {
      combo.n += n; clearTimeout(combo.t);
    } else {
      endCombo();
      var box = pops(), d = document.createElement("div");
      d.className = "rl-pop rl-combo";
      d.innerHTML = '<b dir="auto">' + esc(msg.username) + '</b><span class="gi">' + giftIcon(m[1]) + "</span>" +
        (to ? "<span>" + (box.dir === "rtl" ? "&#11013;" : "&#10140;") + '</span><b dir="auto">' + esc(to) + "</b>" : "") + "<em></em>";
      box.insertBefore(d, box.firstChild);
      combo = { key: key, n: n, el: d };
    }
    var e = combo.el.querySelector("em");
    e.textContent = "x" + combo.n;
    e.classList.remove("bump"); void e.offsetWidth; e.classList.add("bump");
    combo.t = setTimeout(endCombo, 6000);
  }

  // called on every room poll, before the room is drawn again
  function sync(data, fresh) {
    recv = {}; total = 0;
    (data.recv || []).forEach(function (r) { recv[r.uid] = +r.c || 0; total += +r.c || 0; });
    var now = {};
    (data.members || []).forEach(function (m) {
      now[m.uid] = 1;
      if (here && !here[m.uid] && !(me && String(me.id) === String(m.uid)) && joinQ.length < 4) joinQ.push(m.username);
    });
    here = now;
    fresh.forEach(gift);
    nextJoin();
    var host = document.getElementById("seatHost"), h = data.room && data.room.host;
    var old = host.querySelector(".rl-host");
    if (old) old.remove();
    if (recv[h]) host.insertAdjacentHTML("beforeend", chip(h).replace('class="rl-g"', 'class="rl-g rl-host"'));
  }

  return { sync: sync, chip: chip, got: function (uid) { return recv[uid] || 0; }, total: function () { return total ? short(total) : ""; } };
})();
