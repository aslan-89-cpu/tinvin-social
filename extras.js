"use strict";
/* TinVin: the daily gift, the weekly champions and close friends.
   The server decides everything (who may take the gift, who won, who sees a story); this file only shows it.
   An older server answers "Not found" to all three, and then none of them appear. */
(function () {
  var TITLES = { live: "Top LIVE of the week", room: "Top room of the week", gifter: "Top gifter of the week" };
  var ICON = {
    gift: '<path d="M20 12v9H4v-9M2 7h20v5H2zM12 7v14M12 7S10 2 7.5 4 9 7 12 7zM12 7s2-5 4.5-3S15 7 12 7z"/>',
    cup: '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H3v1a4 4 0 0 0 4 4M17 6h4v1a4 4 0 0 1-4 4M12 14v4M8 21h8M9 18h6"/>',
    star: '<path d="M12 3l2.6 5.6 6 .7-4.5 4.2 1.2 6L12 16.6 6.700 19.5l1.2-6L3.400 9.300l6-.7z"/>'
  };
  function ic(n, s) { return '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[n] + '</svg>'; }
  function css() {
    if (document.getElementById("exCss")) return;
    var st = document.createElement("style"); st.id = "exCss";
    st.textContent = [
      ".ex-chip{width:66px;height:66px;border-radius:50%;display:grid;place-items:center;border:1.5px solid var(--ac);background:var(--card);color:var(--ac);position:relative}",
      ".ex-chip.hot{background:linear-gradient(135deg,#fff1b8,#e8c765 45%,#c9961f);color:#1a1405;box-shadow:0 0 14px 2px rgba(230,196,110,.6)}",
      ".ex-chip.hot:after{content:'';position:absolute;top:1px;right:3px;width:13px;height:13px;border-radius:50%;background:#ef4444;border:2px solid var(--bg,#000)}",
      ".ex-mid{text-align:center}.ex-big{width:88px;height:88px;margin:6px auto 10px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(135deg,#fff1b8,#e8c765 45%,#c9961f);color:#1a1405;box-shadow:0 0 26px 4px rgba(230,196,110,.5)}",
      ".ex-amt{font-size:30px;font-weight:900;color:var(--ac);margin:2px 0}",
      ".ex-days{display:flex;justify-content:center;gap:5px;margin:12px 0}.ex-days span{width:34px;height:42px;border-radius:10px;border:1px solid var(--line);display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:11px;font-weight:800;color:var(--mut)}",
      ".ex-days span.done{background:linear-gradient(135deg,#e8c765,#c9961f);color:#1a1405;border-color:#e8c765}.ex-days span.now{border:2px solid var(--ac);color:var(--ac)}.ex-days b{font-size:10px}",
      ".ex-h{display:flex;align-items:center;gap:8px;margin:14px 2px 8px;font-weight:900;font-size:17px;color:var(--ac)}",
      ".ex-win{display:flex;align-items:center;gap:12px;padding:12px;margin-bottom:8px;border-radius:18px;border:1.5px solid var(--ac);background:var(--card);box-shadow:0 0 16px var(--glow);cursor:pointer}",
      ".ex-win div{flex:1;min-width:0}.ex-win small{display:block;color:var(--ac);font-weight:800;font-size:12px}.ex-win b{overflow-wrap:anywhere}.ex-win em{display:block;font-style:normal;color:var(--mut);font-size:12px}",
      ".ex-tabs{display:flex;gap:6px;margin-bottom:6px}.ex-tabs button{flex:1;padding:8px 4px;font-size:13px}",
      ".ex-row{display:flex;align-items:center;gap:10px;padding:9px 2px;border-bottom:1px solid var(--line);cursor:pointer}.ex-row:last-child{border:0}.ex-row .n{width:20px;font-weight:900;color:var(--ac);text-align:center}.ex-row .t{flex:1;min-width:0;overflow-wrap:anywhere}.ex-row .c{font-size:12px;color:var(--mut);white-space:nowrap}",
      ".ex-pill{display:inline-flex;align-items:center;gap:5px;margin:0 0 10px;margin-inline-end:6px;padding:5px 11px;border-radius:999px;font-size:12px;font-weight:800;color:#1a1405;background:linear-gradient(135deg,#fff1b8,#e8c765 45%,#c9961f)}",
      ".str.close{background:linear-gradient(135deg,#86efac,#22c55e 50%,#15803d)}",
      ".svw .cfp{display:inline-flex;align-items:center;gap:4px;background:#16a34a;color:#fff;border-radius:999px;padding:4px 9px;font-size:11.5px;font-weight:800;margin-inline-start:6px}",
      ".ex-cf{display:flex;align-items:center;gap:10px;margin:10px 0 4px;padding:11px 12px;border:1px solid var(--line);border-radius:14px}.ex-cf.on{border-color:#22c55e}.ex-cf .ex-star{color:#22c55e;display:flex;flex:0 0 auto}.ex-cf button.tgl{width:46px;flex:0 0 46px;margin:0;padding:0;border:1px solid var(--gline);background:var(--input)}.ex-cf button.tgl.on{background:var(--ac);border-color:var(--ac)}.ex-cf a{color:var(--ac);font-weight:800}.ex-cf .t{flex:1;min-width:0;font-weight:800;font-size:14px}.ex-cf small{display:block;font-weight:500;color:var(--mut);font-size:11.5px}",
      ".ex-fr{display:flex;align-items:center;gap:10px;padding:8px 2px;border-bottom:1px solid var(--line)}.ex-fr b{flex:1;min-width:0;overflow-wrap:anywhere}.ex-fr .btn{flex:0 0 auto;width:auto;margin:0;padding:7px 16px;font-size:12px}.ex-fr .btn.on{background:#16a34a;color:#fff}"
    ].join("\n");
    document.head.appendChild(st);
  }
  function sheet(html) {
    css();
    var s = $("sheet");
    s.classList.remove("hidden");
    s.innerHTML = "<div>" + html + "</div>";
    s.onclick = function (e) { if (e.target === s) s.classList.add("hidden"); };
    return s;
  }
  var shut = function () { $("sheet").classList.add("hidden"); };

  // ---------- weekly champions ----------
  // names of last week's winners: nm() in core.js puts a small gold cup after them
  window.tvsChamps = {};
  try { window.tvsChamps = JSON.parse(localStorage.getItem("tvs_champs") || "{}") || {}; } catch (e) {}
  var hasChamps = false;
  function keep(last) {
    var m = {};
    ["live", "room", "gifter"].forEach(function (k) { var w = last && last[k]; if (w) (m[w.username] = m[w.username] || []).push(k); });
    window.tvsChamps = m;
    safeSet("tvs_champs", JSON.stringify(m));
  }
  window.loadChamps = async function () {
    try { keep((await api("/api/champions?names=1")).last); hasChamps = true; } catch (e) {}
  };
  window.champPills = function (name) {
    var l = window.tvsChamps[name];
    if (!l) return "";
    css();
    return "<div>" + l.map(function (k) { return '<span class="ex-pill">' + ic("cup", 14) + "<span>" + TITLES[k] + "</span></span>"; }).join("") + "</div>";
  };
  window.championsPage = async function () {
    var seq = window.__tvsActiveNavSeq, v = $("view"), d;
    css();
    v.innerHTML = '<div class="mut" style="padding:30px 0;text-align:center">Loading...</div>';
    try { d = await api("/api/champions"); } catch (e) { if (seq === window.__tvsActiveNavSeq) v.textContent = e.message; return; }
    if (seq !== window.__tvsActiveNavSeq) return;
    keep(d.last);
    var coins = function (x) { return Number(x.coins) + " coins"; };
    var card = function (k) {
      var w = d.last[k];
      return '<div class="ex-win"' + (w ? ' data-un="' + esc(w.username) + '"' : "") + ">" + (w ? av(w.username, w.avatar_key, 52) : '<span class="ex-chip" style="width:52px;height:52px">' + ic("cup", 24) + "</span>") +
        "<div><small>" + TITLES[k] + "</small>" + (w
          ? "<b>" + nm(w.username, w.verified) + "</b>" + (w.title ? '<em dir="auto" translate="no">' + esc(w.title) + "</em>" : "")
          : '<em>No one yet.</em>') + "</div></div>";
    };
    var tab = "live";
    var rows = function () {
      var l = d.now[tab] || [];
      return l.length ? l.map(function (x, i) {
        return '<div class="ex-row" data-un="' + esc(x.username) + '"><span class="n" translate="no">' + (i + 1) + "</span>" + av(x.username, x.avatar_key, 40) +
          '<span class="t"><b>' + nm(x.username, x.verified) + "</b>" + (x.title ? '<div class="mut" style="font-size:12px" dir="auto" translate="no">' + esc(x.title) + "</div>" : "") + '</span><span class="c">' + coins(x) + "</span></div>";
      }).join("") : '<div class="mut" style="text-align:center;padding:16px 0">No one yet.</div>';
    };
    v.innerHTML = '<div dir="auto"><div class="chh pbk"><button class="ic" id="cBk" aria-label="Back">' + ic2("back", 26) + '</button><b style="font-size:17px">Champions of the week</b></div>' +
      '<div class="ex-h">' + ic("cup", 20) + "<span>Last week</span></div>" + card("live") + card("room") + card("gifter") +
      '<div class="ex-h">' + ic("star", 20) + "<span>This week</span></div>" +
      '<div class="glass"><div class="ex-tabs">' + [["live", "Top LIVE"], ["room", "Top room"], ["gifter", "Top gifter"]].map(function (t) { return '<button type="button" class="btn' + (t[0] === tab ? "" : " ghost") + '" data-t="' + t[0] + '">' + t[1] + "</button>"; }).join("") + '</div><div id="cList">' + rows() + "</div></div>" +
      '<div class="mut" style="font-size:12px;text-align:center;padding:6px 0 14px">Counted by the coins spent on gifts. A new week starts every Saturday.</div></div>';
    var names = function () { v.querySelectorAll("[data-un]").forEach(function (b) { b.onclick = function () { go("user", b.dataset.un); }; }); };
    $("cBk").onclick = function () { go("home"); };
    v.querySelectorAll("[data-t]").forEach(function (b) {
      b.onclick = function () {
        tab = b.dataset.t;
        v.querySelectorAll("[data-t]").forEach(function (x) { x.classList.toggle("ghost", x !== b); });
        $("cList").innerHTML = rows(); names();
      };
    });
    names();
  };

  // ---------- daily gift ----------
  var daily = null;
  var dayKey = function () { return "tvs_daily_shown_" + me.id; };
  async function readDaily() { daily = await api("/api/daily"); return daily; }
  function drawGift() {
    var d = daily, days = "";
    var done = d.claimed ? d.day_no : d.day_no - 1;
    for (var i = 1; i <= 7; i++) days += '<span class="' + (i <= done ? "done" : i === done + 1 && !d.claimed ? "now" : "") + '" translate="no">' + i + "<b>" + (i === 7 ? d.big : d.small) + "</b></span>";
    var why = d.block === "email" ? "Confirm your email to get the daily gift." : d.block === "new" ? "The daily gift starts one day after you sign up." : d.block ? "This email address cannot get the daily gift." : "";
    sheet('<div class="ex-mid"><div class="ex-big">' + ic("gift", 44) + '</div><b style="font-size:19px">Daily gift</b>' +
      '<div class="ex-amt" translate="no">+' + d.amount + " 🪙</div>" +
      '<div class="mut" style="font-size:13px">Open TinVin every day. The 7th day in a row gives more.</div>' +
      '<div class="ex-days" dir="ltr">' + days + "</div>" +
      (why ? '<div class="err" style="margin-bottom:8px">' + why + "</div>" : "") +
      '<div style="margin-bottom:10px"><span>Your coins</span>: <b translate="no">' + Number(d.coins).toLocaleString("en-US") + "</b></div>" +
      (d.claimed ? '<div style="color:#22c55e;font-weight:800;margin-bottom:10px">Taken today. Come back tomorrow!</div>'
        : d.block === "email" ? '<button type="button" class="btn" id="dgMail" style="width:100%">Confirm</button>'
        : why ? "" : '<button type="button" class="btn" id="dgTake" style="width:100%">Take</button>') +
      '<div class="err" id="dgErr"></div><button type="button" id="dgX">Close</button></div>');
    $("dgX").onclick = shut;
    var m = $("dgMail"); if (m) m.onclick = function () { shut(); go("settings"); };
    var t = $("dgTake");
    if (t) t.onclick = async function () {
      t.disabled = true;
      try {
        daily = await post("/api/daily");
        me.coins = daily.coins;
        drawGift();
        var c = document.querySelector("[data-gift] .ex-chip"); if (c) c.classList.remove("hot");
      } catch (e) { $("dgErr").textContent = e.message; t.disabled = false; }
    };
  }
  window.dailyGift = async function () {
    try { await readDaily(); } catch (e) { toast(e.message); return; }
    drawGift();
  };

  // ---------- the two round buttons in the story bar ----------
  window.extraChips = async function (bar) {
    var jobs = [readDaily().catch(function () { daily = null; }), hasChamps ? null : window.loadChamps()];
    await Promise.all(jobs);
    if (!document.body.contains(bar) || bar.querySelector("[data-gift],[data-cups]")) return;
    css();
    var mine = bar.querySelector("[data-me]"), h = "";
    var chip = function (attr, icon, label, hot) { return '<button type="button" class="stc" ' + attr + '><span class="ex-chip' + (hot ? " hot" : "") + '">' + ic(icon, 30) + '</span><span class="stn">' + label + "</span></button>"; };
    if (daily) h += chip("data-gift", "gift", "Daily gift", !daily.claimed && !daily.block);
    if (hasChamps) h += chip("data-cups", "cup", "Champions", false);
    if (!h || !mine) return;
    mine.insertAdjacentHTML("afterend", h);
    var g = bar.querySelector("[data-gift]"); if (g) g.onclick = window.dailyGift;
    var c = bar.querySelector("[data-cups]"); if (c) c.onclick = function () { go("champs"); };
    // opening the app: the gift shows itself once a day
    var today = String(Math.floor((Date.now() / 1000 + 10800) / 86400));
    if (daily && !daily.claimed && !daily.block && safeGet(dayKey()) !== today && $("sheet").classList.contains("hidden") && !document.querySelector(".svw")) {
      safeSet(dayKey(), today);
      drawGift();
    }
  };

  // ---------- close friends ----------
  async function friendsSheet(after) {
    var d;
    try { d = await api("/api/close"); } catch (e) { toast(e.message); return; }
    var done = function () { if (after) after(d.count); else shut(); };
    var s = sheet('<b style="font-size:17px">Close friends</b><div class="mut" style="font-size:12.5px;margin:4px 0 8px">Only people you pick can see your close friends stories. They are not told when you add or remove them.</div>' +
      (d.list.length ? '<input id="cfQ" placeholder="Search" autocomplete="off"><div id="cfL">' + d.list.map(function (u, i) {
        return '<div class="ex-fr" data-n="' + esc(u.username.toLowerCase()) + '">' + av(u.username, u.avatar_key, 40) + "<b>" + nm(u.username, u.verified) + '</b><button type="button" class="btn' + (u.on ? " on" : " ghost") + '" data-i="' + i + '">' + (u.on ? "Added" : "Add") + "</button></div>";
      }).join("") + "</div>" : '<div class="mut" style="text-align:center;padding:18px 0">No followers yet.</div>') +
      '<button type="button" class="btn" id="cfOk" style="width:100%;margin-top:10px">Done</button>');
    s.onclick = function (e) { if (e.target === s) done(); };
    $("cfOk").onclick = done;
    var q = $("cfQ");
    if (q) q.oninput = function () {
      var t = q.value.trim().toLowerCase().replace(/^@/, "");
      s.querySelectorAll("[data-n]").forEach(function (r) { r.style.display = r.dataset.n.indexOf(t) >= 0 ? "" : "none"; });
    };
    s.querySelectorAll("[data-i]").forEach(function (b) {
      b.onclick = async function () {
        var u = d.list[+b.dataset.i];
        b.disabled = true;
        try {
          var r = await post("/api/close/" + u.id, { on: !u.on });
          u.on = r.on; d.count = r.count;
          b.className = "btn" + (u.on ? " on" : " ghost");
          b.textContent = u.on ? "Added" : "Add";
        } catch (e) { toast(e.message); }
        b.disabled = false;
      };
    });
  }
  window.closeFriends = friendsSheet;

  /* The switch in the New Story sheet. It appears only when the server knows about close friends,
     so a story can never be sent as "close friends" to a server that would show it to everyone. */
  window.closeSwitch = async function (box) {
    var d;
    try { d = await api("/api/close"); } catch (e) { return; }
    if (!box || !document.body.contains(box)) return;
    css();
    // the picker takes over the sheet, so the story sheet is kept aside (its photo and text stay as they were)
    var draw = function (count) {
      box.className = "ex-cf" + (box.dataset.on ? " on" : "");
      box.innerHTML = '<span class="ex-star">' + ic("star", 22) + '</span><span class="t"><span>Close friends only</span><small dir="auto"><span>' + count + ' close friends</span> · <a href="#" data-pick>Choose</a></small></span><button type="button" class="tgl' + (box.dataset.on ? " on" : "") + '" aria-label="Close friends only" aria-pressed="' + !!box.dataset.on + '"></button>';
      box.querySelector(".tgl").onclick = function () {
        if (!box.dataset.on && !count) return pick();
        box.dataset.on = box.dataset.on ? "" : "1";
        draw(count);
      };
      box.querySelector("[data-pick]").onclick = function (e) { e.preventDefault(); pick(); };
    };
    var pick = function () {
      var s = $("sheet"), kept = s.firstElementChild, click = s.onclick;
      s.removeChild(kept);
      friendsSheet(function (count) {
        s.innerHTML = ""; s.appendChild(kept); s.onclick = click;
        box.dataset.on = count ? "1" : "";
        draw(count);
      });
    };
    draw(d.count);
  };
})();
