"use strict";

var wState = {
  mode: "all",
  coords: null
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
    '<button type="button" class="ic ' + (activeTab === "room" ? "on" : "") + '" data-ftab="room" style="padding:4px 6px;font-weight:600">Room</button>' +
    '<button type="button" class="ic ' + (activeTab === "live" ? "on" : "") + '" data-ftab="live" style="padding:4px 6px;font-weight:600">Live</button>';

  view.prepend(bar);

  bar.querySelectorAll("[data-ftab]").forEach(function(btn) {
    btn.onclick = function() {
      var t = btn.dataset.ftab;
      if (t === "room") {
        roomsPage();
        return;
      }
      if (t === "live") {
        location.href = "live.html";
        return;
      }
      if (t === "world") {
        wState.mode = "all";
        wState.coords = null;
        worldPage();
        return;
      }
      window.__tvsFeedMode = t;
      if (typeof window.home === "function") window.home();
      else if (typeof window.go === "function") window.go("home");
    };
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
    '<div id="roomsListBox" class="card" style="padding:10px 14px"><div class="mut">Loading rooms...</div></div>';

  renderWorldTopBar("room");

  var box = document.getElementById("roomsListBox");
  var rooms = [];
  try {
    var res = await api("/api/rooms");
    rooms = (res && Array.isArray(res.rooms)) ? res.rooms : [];
  } catch (e) {
    if (box) box.innerHTML = '<div class="mut">' + esc(e.message) + '</div>';
    return;
  }
  if (!box) return;

  if (!rooms.length) {
    box.innerHTML = '<div class="mut" style="padding:8px 0">No active rooms right now. Create one!</div>';
  } else {
    box.innerHTML = rooms.map(function(r, idx) {
      var rid = String(r.id);
      var title = String(r.title || ("Room " + rid));
      var count = Number(r.listeners != null ? r.listeners : (r.n != null ? r.n : 0));
      return '<div class="row" style="justify-content:space-between;padding:10px 0;' + (idx ? "border-top:1px solid var(--line)" : "") + '">' +
          '<div><b>' + esc(title) + '</b><div class="mut" style="font-size:12px">' + count + ' listening</div></div>' +
          '<button type="button" class="btn" data-enter-room="' + esc(rid) + '" style="padding:7px 14px;font-size:12px">Enter</button>' +
        '</div>';
    }).join("");

    box.querySelectorAll("[data-enter-room]").forEach(function(btn) {
      btn.onclick = function() {
        location.href = "room.html?id=" + encodeURIComponent(btn.dataset.enterRoom);
      };
    });
  }

  var createBtn = document.getElementById("btnNewRoomFromTab");
  if (createBtn) createBtn.onclick = createRoomFromTab;
}

async function createRoomFromTab() {
  var title = (window.prompt("Room name") || "").trim();
  if (!title) return;
  try {
    var r = await api("/api/room", {
      method: "POST",
      body: JSON.stringify({ kind: "room", title: title })
    });
    location.href = "room.html?id=" + encodeURIComponent(r.id);
  } catch (e) {
    alert(e.message);
  }
}

  var createBtn = document.getElementById("btnNewRoomFromTab");
  if (createBtn) {
    createBtn.onclick = function() {
      var nextId = rooms.some(function(x) { return String(x.id) === "1"; }) ? String(rooms.length + 1) : "1";
      location.href = "room.html?id=" + encodeURIComponent(nextId);
    };
  }
}

function renderWorldItem(p) {
  if (typeof gridTile === "function") {
    return gridTile(p, loadWorldFeed, true);
  }
  var d = document.createElement("div");
  d.className = "card";
  d.style.padding = "10px";
  var media = p.img
    ? '<img src="' + API + '/img/' + esc(p.img) + '" alt="" loading="lazy" style="width:100%;aspect-ratio:1/1;object-fit:cover;border-radius:12px;margin-bottom:6px">'
    : "";
  d.innerHTML = media + '<div class="mut"><b>@' + esc(p.username || "user") + '</b> · ' + esc(p.text || "") + '</div>';
  return d;
}

async function worldPage() {
  var view = document.getElementById("view");
  if (!view) return;
  view.innerHTML = '<div id="wfeed" class="pgrid">Loading...</div>';

  renderWorldTopBar("world");
  await loadWorldFeed();
}

async function loadWorldFeed() {
  var box = document.getElementById("wfeed");
  if (!box) return;
  try {
    var url = wState.mode === "near" && wState.coords
      ? "/api/feed?f=0&lat=" + encodeURIComponent(wState.coords.lat) + "&lon=" + encodeURIComponent(wState.coords.lon)
      : "/api/feed?f=0";
    var res = await api(url);
    var raw = (res && res.posts) || [];
    var posts = typeof mergeWorldPosts === "function" ? mergeWorldPosts(raw) : raw;
    box.innerHTML = "";
    if (!posts.length) {
      box.innerHTML = '<p class="mut" style="grid-column:1/-1">No world posts yet.</p>';
      return;
    }
    posts.forEach(function(p) { box.appendChild(renderWorldItem(p)); });
  } catch (e) {
    var postsFallback = typeof mergeWorldPosts === "function" ? mergeWorldPosts([]) : [];
    box.innerHTML = "";
    if (!postsFallback.length) {
      box.innerHTML = '<p class="mut" style="grid-column:1/-1">No world posts yet.</p>';
      return;
    }
    postsFallback.forEach(function(p) { box.appendChild(renderWorldItem(p)); });
  }
}

var sq = "";
function search() {
  var view = document.getElementById("view");
  if (!view) return;
  view.innerHTML = '<div class="card"><input id="sI" placeholder="Search people or posts" maxlength="50" value="' + esc(sq) + '"></div><div id="sR"></div>';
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