"use strict";

var wState = {
  mode: "all",
  coords: null,
  f: null // World filter: {place:"Erbil"} or {country:"IQ"} or {tag:"travel"}
};

function renderWorldTopBar(activeTab) {
  if (!activeTab) activeTab = "world";
  var host = document.getElementById("feedTopTabs");
  if (host) host.remove();

  var view = document.getElementById("view");
  if (!view) return;

  var bar = document.createElement("div");
  bar.id = "feedTopTabs";
  bar.style.cssText = "display:flex;align-items:center;gap:14px;overflow-x:auto;white-space:nowrap;padding:4px 2px 10px;border-bottom:1px solid var(--line);margin-bottom:10px";
  bar.innerHTML =
    '<button type="button" class="ic ' + (activeTab === "for-you" ? "on" : "") + '" data-ftab="for-you" style="padding:4px 6px;font-weight:600">For You</button>' +
    '<button type="button" class="ic ' + (activeTab === "following" ? "on" : "") + '" data-ftab="following" style="padding:4px 6px;font-weight:600">Following</button>' +
    '<button type="button" class="ic ' + (activeTab === "world" ? "on" : "") + '" data-ftab="world" style="padding:4px 6px;font-weight:600">World</button>' +
    '<button type="button" class="ic ' + (activeTab === "live" ? "on" : "") + '" data-ftab="live" style="padding:4px 6px;font-weight:600">Live</button>' +
    '<button type="button" class="ic ' + (activeTab === "room" ? "on" : "") + '" data-ftab="room" style="padding:4px 6px;font-weight:600">Room</button>' +
    '<button type="button" class="ic ' + (activeTab === "nearby" ? "on" : "") + '" data-ftab="nearby" style="padding:4px 6px;font-weight:600">Nearby</button>';

  view.prepend(bar);

  bar.querySelectorAll("[data-ftab]").forEach(function(btn) {
    btn.onclick = function() {
      var t = btn.dataset.ftab;
      var key = t === "for-you" || t === "following" ? "top:" + t : t;
      var fresh = keepKey === key;   // the tab you are on: load it again from the top
      if (!fresh) keepLeave();
      var seq = window.__tvsActiveNavSeq = ++__navSeq;
      document.documentElement.classList.remove("rf-on", "rf-full");
      document.querySelectorAll("nav button").forEach(function(b) { b.classList.toggle("on", b.dataset.v === "rooms"); });
      keepShow(key, function() {
        if (t === "world") { wState.mode = "all"; wState.coords = null; wState.f = null; }
        return drawScreen(key, seq);
      }, fresh);
    };
  });
}

// Long-press (hold ~0.6s) on your own room card shows "Delete room".
function roomLongPress(el) {
  var t = null, sx = 0, sy = 0;
  function reset() { clearTimeout(t); el._armed = false; el.style.transform = ""; }
  // Touch: after holding 0.6s the card shrinks a little; when the finger is lifted the menu opens.
  el.addEventListener("touchstart", function(e) {
    var p = e.touches[0]; sx = p.clientX; sy = p.clientY; reset();
    t = setTimeout(function() {
      el._armed = true; el.style.transition = "transform .15s"; el.style.transform = "scale(.96)";
      if (navigator.vibrate) { try { navigator.vibrate(30); } catch (x) {} }
    }, 600);
  }, { passive: true });
  el.addEventListener("touchmove", function(e) { var p = e.touches[0]; if (Math.abs(p.clientX - sx) > 10 || Math.abs(p.clientY - sy) > 10) reset(); }, { passive: true });
  el.addEventListener("touchend", function(e) {
    var armed = el._armed; reset();
    if (armed) { e.preventDefault(); roomCardMenu(el.dataset.enterRoom); }
  });
  el.addEventListener("touchcancel", reset);
  // Mouse (laptop): hold the button 0.6s.
  el.addEventListener("mousedown", function(e) {
    if (e.button !== 0) return; clearTimeout(t);
    t = setTimeout(function() { el._lp = true; roomCardMenu(el.dataset.enterRoom); }, 600);
  });
  el.addEventListener("mouseup", function() { clearTimeout(t); });
  el.addEventListener("mouseleave", function() { clearTimeout(t); });
  el.addEventListener("contextmenu", function(e) { e.preventDefault(); if (!("ontouchstart" in window)) { clearTimeout(t); roomCardMenu(el.dataset.enterRoom); } });
}

function roomCardMenu(rid) {
  var s = document.getElementById("sheet");
  if (!s) return;
  s.classList.remove("hidden");
  s.innerHTML = '<div><div style="font-weight:800;padding:4px 4px 10px">Room #' + esc(rid) + '</div>' +
    '<button data-a="ren">Rename room</button><button class="d" data-a="del">Delete room</button><button data-a="x">Cancel</button></div>';
  s.onclick = function(e) { if (e.target === s) s.classList.add("hidden"); };
  s.querySelectorAll("button").forEach(function(b) {
    b.onclick = async function() {
      s.classList.add("hidden");
      if (b.dataset.a === "ren") {
        var card = document.querySelector('[data-enter-room="' + rid + '"]');
        var cur = card && card.dataset.title ? card.dataset.title : "";
        var t = typeof ask === "function" ? await ask("New room name", cur) : window.prompt("New room name", cur);
        t = String(t || "").trim();
        if (!t) return;
        try {
          await api("/api/room/" + encodeURIComponent(rid) + "/rename", { method: "POST", body: JSON.stringify({ title: t }) });
          if (typeof toast === "function") toast("Room renamed");
        } catch (e) {
          if (typeof toast === "function") toast(e.message); else alert(e.message);
        }
        roomsPage();
        return;
      }
      if (b.dataset.a !== "del") return;
      var ok = typeof sure === "function" ? await sure("Delete room #" + rid + "? It will be removed for everyone.", "Delete") : window.confirm("Delete this room?");
      if (!ok) return;
      try {
        await api("/api/room/" + encodeURIComponent(rid) + "/end", { method: "POST" });
        if (typeof toast === "function") toast("Room deleted");
      } catch (e) {
        if (typeof toast === "function") toast(e.message); else alert(e.message);
      }
      roomsPage();
    };
  });
}

// LIVE tab: people who are live now + Go LIVE button
async function livesPage() {
  var view = document.getElementById("view");
  if (!view) return;
  view.innerHTML =
    '<div class="card" style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;margin-bottom:10px">' +
      '<div><b>LIVE</b><div class="mut" style="font-size:12px">Watch who is live now, or go live yourself</div></div>' +
      '<button type="button" id="btnGoLive" style="border:0;border-radius:999px;padding:9px 16px;font-size:13px;font-weight:800;color:#fff;background:linear-gradient(135deg,#ff3b6b,#e11d48);box-shadow:0 6px 16px rgba(225,29,72,.35)">&#9679; Go LIVE</button>' +
    '</div>' +
    '<div id="livesBox" style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><div class="mut">Loading...</div></div>';
  renderWorldTopBar("live");

  var go = document.getElementById("btnGoLive");
  if (go) go.onclick = async function() {
    var t = typeof ask === "function" ? await ask("Title of your LIVE", "") : "Live";
    if (t === null || t === undefined) return;
    if (typeof window.openCreateLiveSheet === "function") window.openCreateLiveSheet(String(t).trim() || "Live");
  };

  var box = document.getElementById("livesBox");
  var lives = [];
  try {
    var res = await api("/api/rooms");
    lives = withGuests(((res && res.rooms) || []).filter(function(r) { return r.kind === "live"; }));
  } catch (e) {
    if (box) box.innerHTML = '<div class="mut">' + esc(e.message) + '</div>';
    return;
  }
  if (!box) return;
  if (!lives.length) {
    if (!document.getElementById("tvLiveEmptyCss")) {
      var st = document.createElement("style");
      st.id = "tvLiveEmptyCss";
      st.textContent =
        ".lv-empty{grid-column:1/-1;position:relative;overflow:hidden;border-radius:24px;padding:30px 18px 24px;text-align:center;" +
          "background:radial-gradient(120% 80% at 50% 0%,rgba(212,175,55,.22),transparent 60%),linear-gradient(160deg,#1b160b,#070605);" +
          "border:1px solid rgba(212,175,55,.45);box-shadow:0 14px 34px rgba(0,0,0,.28);color:#fff}" +
        ".lv-orb{position:relative;width:112px;height:112px;margin:0 auto 16px}" +
        ".lv-orb i{position:absolute;inset:0;border-radius:50%;border:2px solid rgba(232,195,106,.55);animation:lvPulse 2.4s ease-out infinite}" +
        ".lv-orb i:nth-child(2){animation-delay:.8s}.lv-orb i:nth-child(3){animation-delay:1.6s}" +
        ".lv-core{position:absolute;inset:14px;border-radius:50%;display:flex;align-items:center;justify-content:center;" +
          "background:linear-gradient(135deg,#f7e4a3,#e2bd57 45%,#b8891f);box-shadow:0 10px 26px rgba(212,175,55,.45),inset 0 2px 0 rgba(255,255,255,.5)}" +
        ".lv-dot{position:absolute;top:6px;right:6px;display:flex;align-items:center;gap:4px;padding:3px 8px;border-radius:7px;" +
          "background:linear-gradient(135deg,#ff3b6b,#e11d48);font-size:10px;font-weight:900;letter-spacing:.06em;color:#fff;box-shadow:0 4px 10px rgba(225,29,72,.45)}" +
        ".lv-dot b{width:6px;height:6px;border-radius:50%;background:#fff;animation:lvBlink 1.2s infinite}" +
        ".lv-empty h3{margin:0 0 6px;font-size:20px;font-weight:800;color:#fff}" +
        ".lv-empty p{margin:0 auto 18px;max-width:280px;font-size:14px;line-height:1.45;color:rgba(255,255,255,.72)}" +
        ".lv-go{border:0;border-radius:999px;padding:13px 26px;font-size:15px;font-weight:900;color:#1a1405;" +
          "background:linear-gradient(135deg,#f7e4a3,#e2bd57 45%,#b8891f);box-shadow:0 8px 22px rgba(212,175,55,.45)}" +
        ".lv-perks{display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin-top:18px}" +
        ".lv-perks span{font-size:12px;font-weight:700;padding:6px 11px;border-radius:999px;background:rgba(255,255,255,.07);border:1px solid rgba(232,195,106,.35);color:#ffe39a}" +
        "@keyframes lvPulse{0%{transform:scale(.7);opacity:.9}100%{transform:scale(1.35);opacity:0}}" +
        "@keyframes lvBlink{50%{opacity:.25}}";
      document.head.appendChild(st);
    }
    box.innerHTML =
      '<div class="lv-empty">' +
        '<div class="lv-orb"><i></i><i></i><i></i>' +
          '<div class="lv-core"><svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="#1a1405" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="2.5" y="6" width="13" height="12" rx="3"/><path d="M15.5 10.5L21 7.5v9l-5.5-3"/></svg></div>' +
          '<span class="lv-dot"><b></b>LIVE</span>' +
        '</div>' +
        '<h3>No one is LIVE right now</h3>' +
        '<p>Start your own LIVE and be the first one people see here.</p>' +
        '<button type="button" class="lv-go" id="lvGoBig">&#9679; Go LIVE now</button>' +
        '<div class="lv-perks"><span>&#128101; Up to 12 people</span><span>&#127873; Gifts</span><span>&#10024; Filters</span></div>' +
      '</div>';
    var big = document.getElementById("lvGoBig");
    if (big && go) big.onclick = go.onclick;
    return;
  }
  box.innerHTML = lives.map(function(r) {
    var cover = r.av
      ? "background:url(" + API + "/img/" + encodeURIComponent(r.av) + "?w=360) center/cover"
      : "background:radial-gradient(80% 60% at 50% 30%,rgba(212,175,55,.45),transparent 70%),linear-gradient(160deg,#2a2212,#0b0a08)";
    var n = Math.max(0, Number(r.n || 0) - 1);   // the host is not a viewer
    return '<div data-live="' + esc(String(r.id)) + '" data-via="' + (r.via || "") + '" style="position:relative;border-radius:18px;overflow:hidden;height:230px;cursor:pointer;' + cover + ';box-shadow:0 8px 20px rgba(0,0,0,.28)">' +
        '<div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.25),rgba(0,0,0,0) 35%,rgba(0,0,0,.85))"></div>' +
        '<span style="position:absolute;top:8px;left:8px;display:inline-flex;align-items:center;gap:5px;background:linear-gradient(135deg,#ff3b6b,#e11d48);color:#fff;font-size:11px;font-weight:900;padding:3px 9px;border-radius:7px">&#9679; LIVE</span>' +
        '<span style="position:absolute;top:8px;right:8px;display:inline-flex;align-items:center;gap:4px;background:rgba(0,0,0,.55);color:#fff;font-size:11px;font-weight:800;padding:3px 9px;border-radius:999px">' + VIEW_EYE + n + '</span>' +
        '<div style="position:absolute;left:10px;right:10px;bottom:10px;color:#fff">' +
          '<div style="font-weight:800;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + esc(r.title || "LIVE") + '</div>' +
          '<div style="font-size:12px;opacity:.9;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">@' + esc(r.username || "host") + (r.via ? ' &middot; <span translate="no">🎥 @' + esc(r.hostName || "") + '</span>' : ' &middot; &#10084; ' + Number(r.likes || 0)) + '</div>' +
        '</div>' +
      '</div>';
  }).join("");
  box.querySelectorAll("[data-live]").forEach(function(el) {
    el.onclick = function() { openLive(el.dataset.live, el.dataset.via); };
  });
}

async function roomsPage() {
  var view = document.getElementById("view");
  if (!view) return;

  view.innerHTML =
    '<div class="card" style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;margin-bottom:10px">' +
      '<div><b>Rooms</b><div class="mut" style="font-size:12px">Join a live voice room or start your own</div></div>' +
      '<button type="button" class="btn" id="btnNewRoomFromTab" style="padding:8px 14px;font-size:12px">+ Create Room</button>' +
    '</div>' +
    '<input id="roomsSearch" type="search" maxlength="40" placeholder="Search by room name or number" autocomplete="off" style="width:100%;box-sizing:border-box;height:40px;border-radius:999px;border:1px solid rgba(212,175,55,.45);background:transparent;color:inherit;padding:0 16px;font-size:14px;margin-bottom:10px">' +
    '<div id="roomsCountries" style="display:none;gap:8px;overflow-x:auto;white-space:nowrap;margin-bottom:10px"></div>' +
    '<div id="roomsListBox" style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><div class="mut">Loading rooms...</div></div>';

  renderWorldTopBar("room");

  var box = document.getElementById("roomsListBox");
  var rooms = [];
  try {
    var res = await api("/api/rooms");
    rooms = (res && Array.isArray(res.rooms)) ? res.rooms : [];
    rooms = rooms.filter(function(r) { return r.kind !== "live"; });
  } catch (e) {
    if (box) box.innerHTML = '<div class="mut">' + esc(e.message) + '</div>';
    return;
  }
  if (!box) return;

  var search = document.getElementById("roomsSearch"), bar = document.getElementById("roomsCountries");
  var country = "", asked = 0, timer = 0, found = rooms;
  var names = null;
  try { names = new Intl.DisplayNames([(window.I18N && I18N.lang) || "en"], { type: "region" }); } catch (e) {}
  function cName(cc) {
    var flag = String.fromCodePoint(127397 + cc.charCodeAt(0), 127397 + cc.charCodeAt(1)), n = cc;
    try { if (names) n = names.of(cc); } catch (e) {}
    return flag + " " + n;
  }
  function chips() {
    var seen = [];
    rooms.forEach(function(r) { if (/^[A-Z]{2}$/.test(r.cc || "") && seen.indexOf(r.cc) < 0) seen.push(r.cc); });
    if (!seen.length) return;
    bar.style.display = "flex";
    bar.innerHTML = [""].concat(seen).map(function(cc) {
      return '<button type="button" data-cc="' + cc + '" style="flex:none;border-radius:999px;border:1px solid rgba(212,175,55,.45);padding:6px 14px;font-size:12px;font-weight:800;cursor:pointer;' +
        (cc === country ? "background:linear-gradient(180deg,#e6c46e,#d4af37);color:#231903" : "background:transparent;color:inherit") + '">' + (cc ? esc(cName(cc)) : "All") + "</button>";
    }).join("");
    bar.querySelectorAll("[data-cc]").forEach(function(x) { x.onclick = function() { country = x.dataset.cc; chips(); draw(); }; });
  }
  function draw() {
    var list = found.filter(function(r) { return !country || r.cc === country; });
    if (!list.length) {
      box.innerHTML = '<div class="mut" style="grid-column:1/-1;padding:8px 0">' + (search.value.trim() || country ? "No rooms found." : "No active rooms right now. Create one!") + '</div>';
      return;
    }
    box.innerHTML = list.map(function(r) {
      var rid = String(r.id);
      var title = String(r.title || ("Room " + rid));
      var count = Number(r.n != null ? r.n : (r.listeners != null ? r.listeners : 0));
      var cover = r.bg
        ? "background:url(assets/room-bg-" + esc(r.bg) + ".jpg) center/cover"
        : "background:linear-gradient(135deg,#2a2212,#0b0a08)";
      var mine = !!(typeof me !== "undefined" && me && String(r.host) === String(me.id));
      return '<div data-enter-room="' + esc(rid) + '" data-title="' + esc(title) + '"' + (mine ? ' data-mine="1"' : '') + ' style="position:relative;border-radius:16px;overflow:hidden;height:190px;cursor:pointer;-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;' + cover + ';box-shadow:0 6px 18px rgba(0,0,0,.25)">' +
          '<div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.05),rgba(0,0,0,.85))"></div>' +
          '<span style="position:absolute;top:8px;right:8px;background:rgba(0,0,0,.55);color:#fff;font-size:11px;font-weight:800;padding:3px 9px;border-radius:999px">' + count + ' listening</span>' +
          (r.fav && !r.joined ? '<span style="position:absolute;top:8px;left:8px;background:rgba(0,0,0,.6);color:#ff6b8a;font-size:13px;padding:2px 9px;border-radius:999px">\u2665</span>' : '') +
          (r.joined ? '<span style="position:absolute;top:8px;left:8px;background:linear-gradient(135deg,#f7e4a3,#e2bd57 45%,#b8891f);color:#1a1405;font-size:11px;font-weight:900;padding:3px 9px;border-radius:999px">Joined \u2713</span>' : '') +
          '<div style="position:absolute;left:10px;right:10px;bottom:10px;color:#fff">' +
            '<div style="font-weight:800;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">' + (r.locked ? '&#128274; ' : '') + esc(title) + '</div>' +
            '<div style="font-size:11px;opacity:.85">@' + esc(r.username || "host") + ' · #' + rid + '</div>' +
          '</div>' +
        '</div>';
    }).join("");

    box.querySelectorAll("[data-enter-room]").forEach(function(el) {
      el.onclick = function() {
        if (el._lp) { el._lp = false; return; }
        location.href = "room.html?id=" + encodeURIComponent(el.dataset.enterRoom);
      };
      if (el.dataset.mine) roomLongPress(el);
    });
  }
  chips();
  draw();
  search.oninput = function() {
    var q = search.value.trim().replace(/^[#@]/, "").toLowerCase(), n = ++asked;
    function match(r) { return !q || String(r.id) === q || String(r.title || "").toLowerCase().indexOf(q) >= 0 || String(r.username || "").toLowerCase().indexOf(q) >= 0; }
    found = rooms.filter(match); draw();
    clearTimeout(timer);
    if (!q) return;
    timer = setTimeout(function() {
      api("/api/rooms?q=" + encodeURIComponent(q)).then(function(res) {
        if (n !== asked || !search.isConnected) return;
        found = ((res && res.rooms) || []).filter(function(r) { return r.kind !== "live" && match(r); }); draw();
      }).catch(function() {});
    }, 350);
  };

  var createBtn = document.getElementById("btnNewRoomFromTab");
  if (createBtn) createBtn.onclick = createRoomFromTab;
}

async function createRoomFromTab() {
  var BG_CHOICES = [
    { k: "ice", n: "Ice" },
    { k: "silver", n: "Silver" },
    { k: "fire", n: "Fire" },
    { k: "gold", n: "Gold" }
  ];
  var isVip = !!(typeof me !== "undefined" && me && me.room_vip > 0);
  var chosen = isVip ? "ice" : null;

  var old = document.getElementById("newRoomOverlay");
  if (old) old.remove();

  var ov = document.createElement("div");
  ov.id = "newRoomOverlay";
  ov.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:999;display:flex;align-items:flex-end;justify-content:center";
  ov.innerHTML =
    '<div style="width:100%;max-width:520px;background:var(--sheetbg,#fff);color:var(--fg,#141414);border:1px solid var(--gline,#d4af37);border-radius:22px 22px 0 0;padding:18px 16px 24px">' +
      '<div style="font-weight:800;font-size:15px;margin-bottom:10px">Create a room</div>' +
      '<input id="nrTitle" maxlength="60" placeholder="Room name" style="width:100%;height:42px;border-radius:12px;border:1px solid rgba(212,175,55,.5);padding:0 12px;font-size:14px;background:var(--input,#f6f6f6);color:var(--fg,#141414)">' +
      '<div style="font-size:12px;font-weight:800;margin:14px 0 8px;color:#9a7208"><span>BACKGROUND</span>' + (isVip ? '' : ' &#128274; VIP') + '</div>' +
      (isVip ? '' : '<div style="font-size:12px;color:var(--mut,#6d6d6d);margin:-4px 0 8px">Backgrounds are for Room VIP members. Once you are Room VIP, your rooms get a background automatically.</div>') +
      '<div id="nrBgs" style="display:grid;grid-template-columns:repeat(2,1fr);gap:10px">' +
        BG_CHOICES.map(function(b) {
          return '<button type="button" data-bg="' + b.k + '" style="height:72px;border-radius:12px;border:2px solid ' + (b.k === chosen ? "#d4af37" : "transparent") + ';' + (isVip ? "" : "opacity:.45;filter:grayscale(.6);") + 'background:url(assets/room-bg-' + b.k + '.jpg) center/cover;cursor:pointer;display:flex;align-items:flex-end;justify-content:center;padding-bottom:6px">' +
            '<span style="background:rgba(0,0,0,.55);color:#fff;font-size:11px;font-weight:800;padding:2px 9px;border-radius:999px">' + b.n + '</span>' +
          '</button>';
        }).join("") +
      '</div>' +
      '<button type="button" id="nrGo" style="width:100%;height:44px;margin-top:16px;border-radius:999px;border:0;font-weight:800;background:linear-gradient(180deg,#e6c46e,#d4af37);color:#231903;cursor:pointer">Create room</button>' +
      '<button type="button" id="nrCancel" style="width:100%;margin-top:8px;background:none;border:0;color:var(--mut,#6d6d6d);padding:8px;cursor:pointer">Cancel</button>' +
    '</div>';
  document.body.appendChild(ov);

  var inp = document.getElementById("nrTitle");
  setTimeout(function() { inp.focus(); }, 50);

  ov.querySelectorAll("[data-bg]").forEach(function(btn) {
    btn.onclick = function() {
      if (!isVip) { if (typeof toast === "function") toast("Backgrounds are for Room VIP members."); return; }
      chosen = btn.dataset.bg;
      ov.querySelectorAll("[data-bg]").forEach(function(b) {
        b.style.borderColor = b.dataset.bg === chosen ? "#d4af37" : "transparent";
      });
    };
  });

  document.getElementById("nrCancel").onclick = function() { ov.remove(); };
  ov.onclick = function(e) { if (e.target === ov) ov.remove(); };

  document.getElementById("nrGo").onclick = async function() {
    var title = (inp.value || "").trim();
    if (!title) { inp.focus(); return; }
    var btn = document.getElementById("nrGo");
    btn.disabled = true;
    btn.textContent = "Creating...";
    try {
      var r = await api("/api/room", {
        method: "POST",
        body: JSON.stringify({ kind: "room", title: title, bg: chosen })
      });
      location.href = "room.html?id=" + encodeURIComponent(r.id);
    } catch (e) {
      btn.disabled = false;
      btn.textContent = "Create room";
      if (typeof toast === "function") toast(e.message); else alert(e.message);
    }
  };
}

/* A tap on a World post opens them all full screen: swipe up for the next post, down for the one before. */
function worldViewerCss() {
  if (document.getElementById("wvCss")) return;
  var s = document.createElement("style"); s.id = "wvCss";
  s.textContent = ".wv .wv-sc{position:relative;flex:1;min-height:0;overflow-y:auto;scroll-snap-type:y mandatory;overscroll-behavior:contain;scrollbar-width:none;-webkit-overflow-scrolling:touch}" +
    ".wv .wv-sc::-webkit-scrollbar{display:none}" +
    ".wv .wv-s{position:relative;height:100%;scroll-snap-align:start;scroll-snap-stop:always;overflow:hidden;display:flex;flex-direction:column}" +
    ".wv .wv-s>.rf-it{flex:0 0 100%;width:100%;max-width:520px;height:100%;min-height:0;max-height:none;margin:0 auto;border:0;border-radius:0}" +
    /* a text post is a card in the middle of its screen; a very long one scrolls inside it */
    ".wv .wv-s.wv-tx{overflow-y:auto;padding:calc(64px + env(safe-area-inset-top,0px)) 14px calc(24px + env(safe-area-inset-bottom,0px));box-sizing:border-box}" +
    ".wv .wv-s.wv-tx>.rf-it{flex:0 0 auto;height:auto;margin:auto;border:1px solid rgba(232,199,101,.3);border-radius:22px}";
  (document.head || document.documentElement).appendChild(s);
}

// items = what the grid shows, in the same order: {p: post} or {ad: sponsored}
function openWorldViewer(items, start) {
  reelCss();
  worldViewerCss();
  var o = document.createElement("div"); o.className = "sv wv"; o.style.background = "#000";
  o.innerHTML = '<div class="wv-sc"></div><button type="button" class="rf-more" data-x aria-label="Close" style="position:absolute;top:calc(12px + env(safe-area-inset-top,0px));right:12px;z-index:5;font-size:17px">&#10005;</button>';
  var sc = o.querySelector(".wv-sc");
  var close = function() {
    o.remove();
    items.forEach(function(x) {
      var n = x.tile && x.p && x.tile.querySelector(".pbadge span");
      if (n) n.textContent = "\u25B7 " + (x.p.likes || 0);
    });
  };
  // after Delete / Block / Report the grid is read again
  var changed = function() { close(); loadWorldFeed(); };
  items.forEach(function(x) {
    var slide = document.createElement("div"); slide.className = "wv-s";
    var it = x.ad ? adReel(x.ad) : reelCard(x.p, changed);
    if (it.classList.contains("rf-text")) slide.classList.add("wv-tx");
    else if (!x.ad) {
      it.querySelector(".rf-top").style.top = "calc(12px + env(safe-area-inset-top,0px))";
      it.querySelector(".rf-bot").style.bottom = "calc(20px + env(safe-area-inset-bottom,0px))";
    }
    slide.appendChild(it);
    sc.appendChild(slide);
  });
  // the pictures just before and after the one on screen are fetched ahead, so a swipe does not land on black
  var near = function(i) {
    for (var k = i - 1; k <= i + 2; k++) {
      var s = sc.children[k];
      if (s) s.querySelectorAll('img[loading="lazy"]').forEach(function(img) { img.loading = "eager"; });
    }
  };
  sc.addEventListener("scroll", function() {
    if (sc.clientHeight) near(Math.round(sc.scrollTop / sc.clientHeight));
  }, { passive: true });
  o.querySelector("[data-x]").onclick = close;
  document.body.appendChild(o);
  sc.scrollTop = sc.children[start].offsetTop;
  near(start);
}

// one square of the grid; tapping it opens the viewer at this post
function worldTile(p, items) {
  var el = renderWorldItem(p), i = items.length;
  items.push({ p: p, tile: el });
  el.onclick = function() { openWorldViewer(items, i); };
  return el;
}

function renderWorldItem(p) {
  if (typeof gridTile === "function") {
    return gridTile(p, loadWorldFeed, true);
  }
  var d = document.createElement("div");
  d.className = "card";
  d.style.padding = "10px";
  var media = p.img
    ? '<img src="' + API + '/img/' + esc(p.img) + '?w=1080" alt="" loading="lazy" style="width:100%;aspect-ratio:1/1;object-fit:cover;border-radius:12px;margin-bottom:6px">'
    : "";
  d.innerHTML = media + '<div class="mut"><b>@' + esc(p.username || "user") + '</b> · ' + esc(p.text || "") + '</div>';
  return d;
}

function worldCss() {
  if (document.getElementById("worldCss")) return;
  var s = document.createElement("style"); s.id = "worldCss";
  s.textContent = ".wh-hero{position:relative;width:100%;margin:2px 0 12px;cursor:pointer;border-radius:16px;overflow:hidden;box-shadow:0 0 0 1px rgba(212,175,55,.35),0 8px 24px rgba(0,0,0,.45);container-type:inline-size}" +
    ".wh-hero img{display:block;width:100%}.wh-plain,.wh-ov{display:none!important}html:not([lang=en]) .wh-en{display:none}html:not([lang=en]) .wh-plain{display:block!important}" +
    "html:not([lang=en]) .wh-ov{display:flex!important;position:absolute;left:0;right:0;top:51%;bottom:3%;flex-direction:column;align-items:center;justify-content:center;gap:.8cqw;text-align:center;padding:0 14% 2%;color:#f6e7b0;text-shadow:0 1px 6px #000,0 0 3px #000}" +
    ".wh-ov b{font-size:6.6cqw;line-height:1.1;color:#f3d77f}.wh-ov p{unicode-bidi:plaintext;margin:0;font-size:3.1cqw;line-height:1.35}.wh-ov span{margin-top:1cqw;padding:1.4cqw 6cqw;border-radius:99px;font-size:3.4cqw;font-weight:800;color:#1a1405;text-shadow:none;background:linear-gradient(180deg,#fbe7a1,#c9992f)}" +
    ".wh-map{display:flex;align-items:center;justify-content:center;gap:9px;width:100%;margin:0 0 12px;padding:14px;border-radius:99px;border:2px solid #fff3c4;background:linear-gradient(180deg,#fbe7a1,#c9992f);color:#1a1405;font-weight:900;font-size:16px;box-shadow:0 0 22px rgba(255,200,61,.35)}" +
    ".wh-blood{display:flex;align-items:center;justify-content:center;gap:9px;width:100%;margin:0 0 12px;padding:13px;border-radius:99px;border:1px solid rgba(239,68,68,.7);background:linear-gradient(180deg,#dc2626,#7f1d1d);color:#fff;font-weight:900;font-size:15px}" +
    ".wh-map i{width:9px;height:9px;border-radius:50%;background:#e11d48;box-shadow:0 0 8px 2px rgba(225,29,72,.6)}.wh-map em{font-style:normal;background:#1a1405;color:#fbe7a1;border-radius:99px;padding:1px 9px;font-size:13px}" +
    ".wh-sec{border:1px solid rgba(212,175,55,.38);border-radius:16px;padding:12px 10px 12px;margin:0 0 12px;background:linear-gradient(180deg,rgba(212,175,55,.06),rgba(0,0,0,0))}" +
    ".wh-hd{display:flex;align-items:center;gap:8px;margin:0 4px 10px;font-weight:800;font-size:17px;color:#f0d98c}" +
    ".wh-hd svg{flex:none}.wh-row{display:flex;gap:10px;overflow-x:auto;scrollbar-width:none;-webkit-overflow-scrolling:touch;padding:0 2px 2px}.wh-row::-webkit-scrollbar{display:none}" +
    ".wh-pl{flex:0 0 118px;height:158px;border-radius:14px;position:relative;overflow:hidden;border:1px solid rgba(212,175,55,.5);background:linear-gradient(160deg,#3a2a08,#0d0d0d 60%,#6b4e10);cursor:pointer;padding:0;color:#fff;text-align:left}" +
    ".wh-pl img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.wh-pl .wh-pin{position:absolute;top:34%;left:50%;transform:translateX(-50%);opacity:.55}" +
    ".wh-pl:after{content:'';position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,0) 35%,rgba(0,0,0,.82))}" +
    ".wh-pl div{position:absolute;left:9px;right:9px;bottom:8px;z-index:2}.wh-pl b{display:block;font-size:14px;color:#f3d77f;line-height:1.15;overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}.wh-pl span{font-size:11.5px;color:#ddd}" +
    ".wh-tp{flex:0 0 auto;display:flex;align-items:center;gap:6px;padding:9px 14px;border-radius:99px;border:1px solid rgba(212,175,55,.5);background:rgba(0,0,0,.35);color:#f3e3a6;font-weight:700;font-size:14px;cursor:pointer;white-space:nowrap}" +
    ".wh-tp small{color:#a99a62;font-weight:600;font-size:11px}.wh-tp.on,.wh-pl.on{box-shadow:0 0 0 2px #d4af37}" +
    ".wh-co{display:block;width:100%;margin:0 0 10px;padding:12px 14px;border-radius:99px;border:1px solid rgba(212,175,55,.55);background:rgba(0,0,0,.4);color:#f3e3a6;font-weight:800;font-size:16px;text-align:center;text-align-last:center}" +
    ".wh-filt{display:flex;align-items:center;gap:8px;margin:0 2px 10px;font-size:14px}.wh-filt b{color:#f3d77f}.wh-filt button{border:1px solid rgba(212,175,55,.5);background:transparent;color:#f3e3a6;border-radius:99px;padding:5px 12px}" +
    ".wh-hint{margin:0 4px;font-size:13px;color:var(--mut)}";
  (document.head || document.documentElement).appendChild(s);
}
var VIEW_EYE = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
var WH_PIN = '<svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="#d4af37" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>';
function whFlag(c) { return String(c).toUpperCase().replace(/./g, function(x) { return String.fromCodePoint(127397 + x.charCodeAt(0)); }); }
function whCountry(c) {
  try { var lg = (window.I18N && I18N.lang) || localStorage.getItem("tvs_lang") || "en"; return new Intl.DisplayNames([lg === "ckb" ? "ckb" : lg === "kmr" ? "ku" : lg, lg === "ckb" ? "ar" : "en"], { type: "region" }).of(c) || c; } catch (e) { return c; }
}
function whFmt(n) { n = +n || 0; return n >= 1e6 ? (n / 1e6).toFixed(1).replace(/\.0$/, "") + "M" : n >= 1e3 ? (n / 1e3).toFixed(1).replace(/\.0$/, "") + "K" : String(n); }
function whSetFilter(f) { wState.f = f; worldPage(); }

async function worldPage() {
  var view = document.getElementById("view");
  if (!view) return;
  worldCss();
  var seq = window.__tvsActiveNavSeq;
  // the English banner has its words in the picture; other languages get a picture without words, and the words on top
  view.innerHTML = '<div class="wh-hero" id="wHero"><img class="wh-en" src="world-banner.webp" alt="World"><img class="wh-plain" src="world-banner-plain.webp" alt="">' +
      '<div class="wh-ov"><b>World</b><p>Explore posts, people and stories from around the world.</p><span>Explore World</span></div></div>' +
    '<button type="button" class="wh-map" id="whMap"><i></i><span>Live Map</span></button>' +
    '<button type="button" class="wh-blood" id="whBlood"><span>🩸</span> <span>Blood needed</span></button>' +
    '<div id="wInfo"></div><div id="wFilt"></div><div id="wfeed" class="pgrid">Loading...</div>';
  renderWorldTopBar("world");
  var hero = document.getElementById("wHero");
  hero.onclick = function() { var f = document.getElementById("wFilt"); if (f) f.scrollIntoView({ behavior: "smooth", block: "start" }); };
  var mb = document.getElementById("whMap");
  mb.onclick = function() { if (window.LiveMap) LiveMap.open(); };
  if (window.LiveMap) LiveMap.lives().then(function(l) { if (l.length) mb.insertAdjacentHTML("beforeend", '<em translate="no">' + l.length + '</em>'); }).catch(function() {});
  document.getElementById("whBlood").onclick = function() { go("blood"); };
  var f = wState.f;
  var fl = document.getElementById("wFilt");
  if (f) {
    var label = f.place ? f.place : f.country ? whFlag(f.country) + " " + whCountry(f.country) : "#" + f.tag;
    fl.innerHTML = '<div class="wh-filt"><span>Showing:</span><b translate="no">' + esc(label) + '</b><span class="sp"></span><button type="button" id="whClr">Show all</button></div>';
    document.getElementById("whClr").onclick = function() { whSetFilter(null); };
  }
  loadWorldFeed();
  var info = null;
  try { info = await api("/api/world/info"); } catch (e) { info = null; }
  if (seq !== window.__tvsActiveNavSeq) return;
  var box = document.getElementById("wInfo");
  if (!box || !info) return;
  var h = "";
  var places = info.places || [];
  h += '<div class="wh-sec"><div class="wh-hd">' + WH_PIN.replace('width="38" height="38"', 'width="22" height="22"') + '<span>Trending Locations</span></div>';
  h += places.length ? '<div class="wh-row">' + places.map(function(p, i) {
    return '<button type="button" class="wh-pl' + (f && f.place && f.place.toLowerCase() === p.place.toLowerCase() ? " on" : "") + '" data-pl="' + i + '">' +
      (p.img ? '<img loading="lazy" src="' + API + '/img/' + esc(p.img) + '?w=360" alt="">' : '<span class="wh-pin">' + WH_PIN + '</span>') +
      '<div><b translate="no">' + esc(p.place) + '</b><span>' + whFmt(p.n) + (p.n === 1 ? " post" : " posts") + '</span></div></button>';
  }).join("") + '</div>' : '<p class="wh-hint">No places yet. When you post, tap &ldquo;Add location&rdquo; and your place appears here.</p>';
  h += '</div>';
  var topics = info.topics || [];
  h += '<div class="wh-sec"><div class="wh-hd"><span>Popular Topics</span></div>';
  h += topics.length ? '<div class="wh-row">' + topics.map(function(t, i) {
    return '<button type="button" class="wh-tp' + (f && f.tag === t.tag ? " on" : "") + '" data-tp="' + i + '" translate="no">#' + esc(t.tag) + ' <small>' + whFmt(t.n) + '</small></button>';
  }).join("") + '</div>' : '<p class="wh-hint">No topics yet. Add a #hashtag to your post and it appears here.</p>';
  h += '</div>';
  var cs = info.countries || [];
  h += '<select class="wh-co" id="whCo"><option value="">All Countries</option>' + cs.map(function(c) {
    return '<option value="' + esc(c.c) + '"' + (f && f.country === c.c ? " selected" : "") + '>' + whFlag(c.c) + " " + esc(whCountry(c.c)) + " (" + whFmt(c.n) + ")</option>";
  }).join("") + '</select>';
  box.innerHTML = h;
  box.querySelectorAll("[data-pl]").forEach(function(b) { b.onclick = function() { var p = places[+b.dataset.pl]; whSetFilter({ place: p.place }); }; });
  box.querySelectorAll("[data-tp]").forEach(function(b) { b.onclick = function() { whSetFilter({ tag: topics[+b.dataset.tp].tag }); }; });
  var co = document.getElementById("whCo");
  co.onchange = function() { whSetFilter(co.value ? { country: co.value } : null); };
}

async function loadWorldFeed() {
  var box = document.getElementById("wfeed");
  if (!box) return;
  try {
    var url = "/api/feed?f=0";
    var wf = wState.f;
    if (wf) url += wf.place ? "&place=" + encodeURIComponent(wf.place) : wf.country ? "&country=" + encodeURIComponent(wf.country) : "&tag=" + encodeURIComponent(wf.tag);
    var wads = { feed: [], banner: [] };
    if (typeof adsFetch === "function") { try { wads.feed = await adsFetch("feed"); wads.banner = await adsFetch("banner"); } catch (e) {} }
    var res = await api(url);
    var raw = (res && res.posts) || [];
    // with a filter, show only what the server found (no posts saved on this phone)
    var posts = !wf && typeof mergeWorldPosts === "function" ? mergeWorldPosts(raw) : raw;
    if (!document.body.contains(box)) return;
    box.innerHTML = "";
    if (!posts.length) {
      box.innerHTML = '<p class="mut" style="grid-column:1/-1">' + (wf ? "No posts here yet." : "No world posts yet.") + '</p>';
      return;
    }
    if (wads.banner.length && !wf) box.appendChild(adBanner(wads.banner[0]));
    var items = [];
    var addAd = function(ad) { box.appendChild(adTile(ad)); items.push({ ad: ad }); };
    posts.forEach(function(p, i) {
      box.appendChild(worldTile(p, items));
      // a sponsored tile after every 9th post (3 rows)
      if (wads.feed.length && (i + 1) % 9 === 0) addAd(wads.feed[Math.floor(i / 9) % wads.feed.length]);
    });
    if (wads.feed.length && posts.length > 0 && posts.length < 9) addAd(wads.feed[0]);
  } catch (e) {
    var fallback = typeof mergeWorldPosts === "function" ? mergeWorldPosts([]) : [];
    box.innerHTML = "";
    if (!fallback.length) {
      box.innerHTML = '<p class="mut" style="grid-column:1/-1">No world posts yet.</p>';
      return;
    }
    var kept = [];
    fallback.forEach(function(p) { box.appendChild(worldTile(p, kept)); });
  }
}

var sq = "";
function search() {
  var view = document.getElementById("view");
  if (!view) return;
  view.innerHTML = '<div class="card"><input id="sI" placeholder="Search people or posts" maxlength="50" value="' + esc(sq) + '"></div><div id="sR"></div>';
  if (typeof adsFetch === "function") adsFetch("banner").then(function(a) {
    var v = document.getElementById("view"), c = v && v.querySelector(".card");
    if (a.length && c && !v.querySelector(".ads-banner")) { var b = adBanner(a[0]); c.after(b); }
  });
  var hint = '<p class="mut">Type at least 2 characters.</p>';
  var run = async function() {
    var inp = document.getElementById("sI");
    sq = inp ? inp.value.trim() : "";
    var box = document.getElementById("sR");
    if (!box) return;
    if (sq.length < 2) {
      box.innerHTML = hint;
      return;
    }
    box.textContent = "Searching...";
    try {
      var d = await api("/api/search?q=" + encodeURIComponent(sq));
      box.innerHTML = "";
      if (!d.users.length && !d.posts.length) {
        box.innerHTML = '<p class="mut">No results.</p>';
        return;
      }
      if (d.users.length) {
        var c = document.createElement("div");
        c.className = "card";
        c.innerHTML = '<b>People</b>' + d.users.map(function(u) {
          return '<div class="row u" data-n="' + esc(u.username) + '" style="padding:10px 0;border-top:1px solid var(--line)">' +
            av(u.username, u.avatar_key, 38) +
            '<b>' + nm(u.username, u.verified) + '</b>' +
            '<span class="mut">' + esc(u.bio || "") + '</span></div>';
        }).join("");
        c.querySelectorAll("[data-n]").forEach(function(r) {
          r.onclick = function() { go("user", r.dataset.n); };
        });
        box.appendChild(c);
      }
      d.posts.forEach(function(p) { box.appendChild(card(p, run)); });
    } catch (e) {
      box.textContent = e.message;
    }
  };
  var t;
  var sInp = document.getElementById("sI");
  if (sInp) {
    sInp.oninput = function() {
      clearTimeout(t);
      t = setTimeout(run, 400);
    };
  }
  if (sq) run();
  else {
    var sBox = document.getElementById("sR");
    if (sBox) sBox.innerHTML = hint;
  }
}
// (Opening the Live / Room tab after leaving a LIVE or room is done in core.js start())
// ================= LIVE everywhere: strip on the feed, alert banner, LIVE on profiles =================
var LIVE_CACHE = { t: 0, list: [] };
async function fetchLives(force) {
  if (!force && Date.now() - LIVE_CACHE.t < 15000) return LIVE_CACHE.list;
  try {
    var r = await api("/api/rooms");
    LIVE_CACHE.list = withGuests(((r && r.rooms) || []).filter(function(x) { return x.kind === "live"; }));
    LIVE_CACHE.t = Date.now();
  } catch (e) {}
  return LIVE_CACHE.list;
}
function liveCss() {
  if (document.getElementById("tvLiveCss")) return;
  var st = document.createElement("style");
  st.id = "tvLiveCss";
  st.textContent =
    ".lvs-strip{margin:0 0 12px;padding:10px 12px 12px;border-radius:18px;border:1px solid var(--line);background:var(--card)}" +
    ".lvs-h{display:flex;align-items:center;gap:7px;font-weight:800;font-size:14px;margin-bottom:10px}" +
    ".lvs-dot{width:8px;height:8px;border-radius:50%;background:#e11d48;box-shadow:0 0 0 4px rgba(225,29,72,.18);animation:lvBlink2 1.2s infinite}" +
    ".lvs-row{display:flex;gap:14px;overflow-x:auto;padding:2px 2px 4px;scrollbar-width:none}.lvs-row::-webkit-scrollbar{display:none}" +
    ".lvs-it{flex:0 0 auto;display:flex;flex-direction:column;align-items:center;gap:6px;width:72px;border:0;background:none;color:inherit;padding:0;cursor:pointer}" +
    ".lvs-ring{position:relative;display:block;width:66px;height:66px;border-radius:50%;padding:3px}" +
    ".lvs-ring::before,.lvp-ring::before{content:'';position:absolute;inset:0;border-radius:50%;background:conic-gradient(#ff3b6b,#e11d48,#f59e0b,#ff3b6b);animation:lvSpin 3s linear infinite}" +
    ".lvs-ring>span{position:relative;z-index:1;display:flex;width:100%;height:100%;border-radius:50%;overflow:hidden;align-items:center;justify-content:center;background:#1b1710;color:#e8c36a;font-weight:800;font-size:22px;border:2px solid var(--card)}" +
    ".lvs-ring>span img{width:100%;height:100%;object-fit:cover}" +
    ".lvs-pill{z-index:2;font-style:normal;position:absolute;left:50%;bottom:-6px;transform:translateX(-50%);padding:1px 7px;border-radius:6px;background:linear-gradient(135deg,#ff3b6b,#e11d48);color:#fff;font-size:10px;font-weight:900;letter-spacing:.05em;border:2px solid var(--card)}" +
    ".lvs-n{max-width:72px;font-size:12px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
    ".lvb{position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 10px);transform:translate(-50%,-140%);z-index:60;display:flex;align-items:center;gap:10px;width:min(94vw,440px);padding:9px 10px;border-radius:18px;" +
      "background:rgba(14,12,9,.92);color:#fff;border:1px solid rgba(232,195,106,.55);box-shadow:0 14px 34px rgba(0,0,0,.4);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px);transition:transform .45s cubic-bezier(.2,.9,.2,1.2)}" +
    ".lvb.on{transform:translate(-50%,0)}" +
    ".lvb .lvs-ring{width:46px;height:46px;padding:2px}.lvb .lvs-ring>span{font-size:16px;border-width:2px;border-color:#0e0c09}" +
    ".lvb .t{flex:1;min-width:0;line-height:1.25}.lvb .t b{display:block;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.lvb .t span{font-size:12px;color:rgba(255,255,255,.7);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block}" +
    ".lvb .go{border:0;border-radius:999px;padding:8px 14px;font-weight:900;font-size:13px;color:#fff;background:linear-gradient(135deg,#ff3b6b,#e11d48)}" +
    ".lvb .x{border:0;background:none;color:rgba(255,255,255,.6);font-size:18px;padding:4px 6px}" +
    ".lvp-ring{position:relative;display:inline-block;border-radius:50%;padding:3px;cursor:pointer}" +
    ".lvp-ring>.avw{position:relative;z-index:1;display:flex;border:3px solid var(--card)}" +
    ".lvp-pill{z-index:2;font-style:normal;position:absolute;left:50%;bottom:-8px;transform:translateX(-50%);padding:2px 9px;border-radius:7px;background:linear-gradient(135deg,#ff3b6b,#e11d48);color:#fff;font-size:11px;font-weight:900;letter-spacing:.05em;border:2px solid var(--card);white-space:nowrap}" +
    ".lvp-btn{width:100%;border:0;border-radius:14px;padding:11px 14px;margin:0 0 10px;font-weight:900;font-size:15px;color:#fff;background:linear-gradient(135deg,#ff3b6b,#e11d48);box-shadow:0 8px 20px rgba(225,29,72,.3)}" +
    "@keyframes lvSpin{to{transform:rotate(360deg)}}" +
    "@keyframes lvBlink2{50%{opacity:.3}}";
  document.head.appendChild(st);
}
function liveFace(r) {
  return r.av ? '<img src="' + API + "/img/" + encodeURIComponent(r.av) + '?w=160" alt="" draggable="false" class="avimg">' : esc(String(r.username || "?").charAt(0).toUpperCase());
}
// via = the guest the viewer came in through: their gifts and likes go to that guest
function openLive(id, via) { location.href = "live.html?id=" + encodeURIComponent(id) + (+via ? "&via=" + +via : ""); }
// every guest on someone's screen is shown as LIVE too (after the lives themselves)
function withGuests(lives) {
  var out = lives.slice();
  lives.forEach(function(r) {
    (r.guests || []).forEach(function(g) {
      out.push({ id: r.id, kind: "live", via: g.uid, host: g.uid, username: g.username, av: g.av, verified: g.verified, hostName: r.username, title: r.title, n: r.n, likes: r.likes });
    });
  });
  return out;
}

// "LIVE now" row at the top of the feed (Home, For You, Following)
async function addLiveStrip() {
  liveCss();
  var lives = await fetchLives();
  var view = document.getElementById("view");
  if (!view || !document.getElementById("feed")) return;
  var old = document.getElementById("liveStrip");
  if (old) old.remove();
  if (!lives.length) return;
  var el = document.createElement("div");
  el.id = "liveStrip";
  el.className = "lvs-strip";
  el.innerHTML = '<div class="lvs-h"><span class="lvs-dot"></span>LIVE now</div><div class="lvs-row">' +
    lives.map(function(r) {
      return '<button type="button" class="lvs-it" data-lv="' + esc(String(r.id)) + '" data-via="' + (r.via || "") + '"><span class="lvs-ring"><span>' + liveFace(r) + '</span><i class="lvs-pill">LIVE</i></span><span class="lvs-n">' + esc(r.username || "") + '</span></button>';
    }).join("") + '</div>';
  var tabs = document.getElementById("feedTopTabs");
  if (tabs && tabs.parentNode === view) tabs.after(el); else view.prepend(el);
  el.querySelectorAll("[data-lv]").forEach(function(b) { b.onclick = function() { openLive(b.dataset.lv, b.dataset.via); }; });
}
if (typeof window.home === "function" && !window.home.__lv) {
  var __tvHome = window.home;
  window.home = function() {
    var r = __tvHome.apply(this, arguments);
    setTimeout(addLiveStrip, 0);
    return r;
  };
  window.home.__lv = true;
}

// Profile: red LIVE ring on the photo + "Watch LIVE" button while that person is live
async function decorateProfileLive(name) {
  liveCss();
  var lives = await fetchLives(true);
  var lv = lives.find(function(x) { return String(x.username || "").toLowerCase() === String(name || "").toLowerCase(); });
  var card = document.querySelector("#view .card");
  if (!lv || !card || card.querySelector(".lvp-ring")) return;
  var avw = card.querySelector(".avw");
  if (avw) {
    var ring = document.createElement("span");
    ring.className = "lvp-ring";
    avw.parentNode.insertBefore(ring, avw);
    ring.appendChild(avw);
    var pill = document.createElement("i");
    pill.className = "lvp-pill";
    pill.textContent = "LIVE";
    ring.appendChild(pill);
    ring.onclick = function() { openLive(lv.id, lv.via); };
  }
  var btns = card.querySelector(".pbtns");
  if (btns) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "lvp-btn";
    b.innerHTML = "&#9679; Watch LIVE" + (lv.title ? " &middot; " + esc(lv.title) : "");
    b.onclick = function() { openLive(lv.id, lv.via); };
    btns.parentNode.insertBefore(b, btns);
  }
}
// profile.js loads after this file, so hook it once every script has loaded
function wrapProfileLive() {
  if (typeof window.profile !== "function" || window.profile.__lv) return;
  var __tvProfile = window.profile;
  window.profile = async function(name) {
    var r = await __tvProfile.apply(this, arguments);
    try { await decorateProfileLive(name); } catch (e) {}
    return r;
  };
  window.profile.__lv = true;
}
wrapProfileLive();
document.addEventListener("DOMContentLoaded", wrapProfileLive);

// A banner at the top when someone starts a LIVE (once per LIVE)
var LIVE_SEEN = {};
try { LIVE_SEEN = JSON.parse(sessionStorage.getItem("tvs_live_seen") || "{}"); } catch (e) {}
var lvbQueue = [], lvbBusy = false;
function showLiveBanner(r) {
  if (lvbBusy) { if (lvbQueue.length < 3) lvbQueue.push(r); return; }
  lvbBusy = true;
  liveCss();
  var b = document.createElement("div");
  b.className = "lvb";
  b.innerHTML = '<span class="lvs-ring"><span>' + liveFace(r) + '</span></span><div class="t"><b><bdi translate="no">@' + esc(r.username || "") + '</bdi> <span style="display:inline;font-size:inherit;color:inherit">is LIVE now</span></b><span>' + esc(r.title || "Tap to watch") + '</span></div><button type="button" class="go">Watch</button><button type="button" class="x" aria-label="Close">&#10005;</button>';
  document.body.appendChild(b);
  requestAnimationFrame(function() { requestAnimationFrame(function() { b.classList.add("on"); }); });
  var done = function() {
    b.classList.remove("on");
    setTimeout(function() { b.remove(); lvbBusy = false; var n = lvbQueue.shift(); if (n) showLiveBanner(n); }, 450);
  };
  b.querySelector(".go").onclick = function() { openLive(r.id); };
  b.querySelector(".x").onclick = done;
  setTimeout(done, 9000);
}
async function liveWatch() {
  if (document.hidden || typeof me === "undefined" || !me || !me.id) return;
  var lives = await fetchLives(true);
  lives.forEach(function(r) {
    if (r.via || LIVE_SEEN[r.id]) return;   // one banner for each LIVE (a guest's followers get a notification)
    LIVE_SEEN[r.id] = 1;
    if (String(r.host) !== String(me.id)) showLiveBanner(r);
  });
  try { sessionStorage.setItem("tvs_live_seen", JSON.stringify(LIVE_SEEN)); } catch (e) {}
  if (document.getElementById("feed")) addLiveStrip();
  if (document.getElementById("livesBox")) livesPage();
}
setTimeout(liveWatch, 3500);
setInterval(liveWatch, 20000);
