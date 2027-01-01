"use strict";
/* TinVin: the weekly champions and close friends.
   The server decides everything (who won, who sees a story); this file only shows it.
   An older server answers "Not found" to both, and then neither appears. */
(function () {
  var TITLES = { live: "Top LIVE of the week", room: "Top room of the week", gifter: "Top gifter of the week" };
  var ICON = {
    cup: '<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H3v1a4 4 0 0 0 4 4M17 6h4v1a4 4 0 0 1-4 4M12 14v4M8 21h8M9 18h6"/>',
    star: '<path d="M12 3l2.6 5.6 6 .7-4.5 4.2 1.2 6L12 16.6 6.700 19.5l1.2-6L3.400 9.300l6-.7z"/>'
  };
  function ic(n, s) { return '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[n] + '</svg>'; }
  function css() {
    if (document.getElementById("exCss")) return;
    var st = document.createElement("style"); st.id = "exCss";
    st.textContent = [
      ".ex-chip{width:66px;height:66px;border-radius:50%;display:grid;place-items:center;border:1.5px solid var(--ac);background:var(--card);color:var(--ac);position:relative}",
      ".ex-h{display:flex;align-items:center;gap:8px;margin:14px 2px 8px;font-weight:900;font-size:17px;color:var(--ac)}",
      ".ex-win{display:flex;align-items:center;gap:12px;padding:12px;margin-bottom:8px;border-radius:18px;border:1.5px solid var(--ac);background:var(--card);box-shadow:0 0 16px var(--glow);cursor:pointer}",
      ".ex-win div{flex:1;min-width:0}.ex-win small{display:block;color:var(--ac);font-weight:800;font-size:12px}.ex-win b{overflow-wrap:anywhere}.ex-win em{display:block;font-style:normal;color:var(--mut);font-size:12px}",
      ".ex-tabs{display:flex;gap:6px;margin-bottom:6px}.ex-tabs button{flex:1;padding:8px 4px;font-size:13px}",
      ".ex-row{display:flex;align-items:center;gap:10px;padding:9px 2px;border-bottom:1px solid var(--line);cursor:pointer}.ex-row:last-child{border:0}.ex-row .n{width:20px;font-weight:900;color:var(--ac);text-align:center}.ex-row .t{flex:1;min-width:0;overflow-wrap:anywhere}.ex-row .c{font-size:12px;color:var(--mut);white-space:nowrap}",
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
  var hasChamps = false;
  async function loadChamps() {
    try { await api("/api/champions?names=1"); hasChamps = true; } catch (e) {}
  }
  window.championsPage = async function () {
    var seq = window.__tvsActiveNavSeq, v = $("view"), d;
    css();
    v.innerHTML = '<div class="mut" style="padding:30px 0;text-align:center">Loading...</div>';
    try { d = await api("/api/champions"); } catch (e) { if (seq === window.__tvsActiveNavSeq) v.textContent = e.message; return; }
    if (seq !== window.__tvsActiveNavSeq) return;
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

  // ---------- the champions button in the story bar ----------
  window.extraChips = async function (bar) {
    if (!hasChamps) await loadChamps();
    if (!hasChamps || !document.body.contains(bar) || bar.querySelector("[data-cups]")) return;
    css();
    var mine = bar.querySelector("[data-me]");
    if (!mine) return;
    mine.insertAdjacentHTML("afterend", '<button type="button" class="stc" data-cups><span class="ex-chip">' + ic("cup", 30) + '</span><span class="stn">Champions</span></button>');
    bar.querySelector("[data-cups]").onclick = function () { go("champs"); };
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
