"use strict";

let wState = {
  mode: "all", // "all" | "near"
  coords: null // { lat, lon }
};

function renderWorldTopBar(activeTab = "world") {
  const host = document.getElementById("feedTopTabs");
  if (host) host.remove();

  const view = $("view");
  if (!view) return;

  const bar = document.createElement("div");
  bar.id = "feedTopTabs";
  bar.style.cssText = "display:flex;align-items:center;gap:14px;overflow-x:auto;white-space:nowrap;padding:4px 2px 10px;border-bottom:1px solid var(--line);margin-bottom:10px";
  bar.innerHTML = `
    <button type="button" class="ic ${activeTab === "for-you" ? "on" : ""}" data-ftab="for-you" style="padding:4px 6px;font-weight:600">For You</button>
    <button type="button" class="ic ${activeTab === "following" ? "on" : ""}" data-ftab="following" style="padding:4px 6px;font-weight:600">Following</button>
    <button type="button" class="ic ${activeTab === "world" ? "on" : ""}" data-ftab="world" style="padding:4px 6px;font-weight:600">World</button>
    <button type="button" class="ic ${activeTab === "room" ? "on" : ""}" data-ftab="room" style="padding:4px 6px;font-weight:600">Room</button>
    <button type="button" class="ic ${activeTab === "live" ? "on" : ""}" data-ftab="live" style="padding:4px 6px;font-weight:600">Live</button>
  `;

  view.prepend(bar);

  bar.querySelectorAll("[data-ftab]").forEach(btn => {
    btn.onclick = () => {
      const t = btn.dataset.ftab;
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
  const view = $("view");
  if (!view) return;

  view.innerHTML = `
    <div id="roomsLobby">
      <div class="card" style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding:12px 14px;margin-bottom:10px">
        <div>
          <div style="font-weight:700;font-size:15px">Rooms</div>
          <div class="mut" style="font-size:12px">Select a room or create Room 1</div>
        </div>
        <button type="button" class="btn" id="btnNewRoomFromTab" style="padding:8px 14px;font-size:12px">+ Create Room</button>
      </div>
      <div id="roomsListBox" class="card" style="padding:10px 14px">
        <div class="mut">Loading rooms...</div>
      </div>
    </div>
  `;

  renderWorldTopBar("room");

  const listBox = document.getElementById("roomsListBox");
  let rooms = [];
  try {
    const res = await api("/api/rooms");
    if (res && Array.isArray(res.rooms)) rooms = res.rooms;
  } catch {}

  if (!rooms.length) {
    rooms = [{ id: "1", title: "Room 1", listeners: 1 }];
  }

  if (listBox) {
    listBox.innerHTML = rooms.map((r, idx) => {
      const rid = String(r.id || (idx === 0 ? "1" : idx + 1));
      const title = String(r.title || ("Room " + rid));
      const count = Number(r.listeners ?? r.count ?? 1);
      return `
        <div class="row" style="justify-content:space-between;padding:10px 0;${idx ? "border-top:1px solid var(--line)" : ""}">
          <div>
            <b>${esc(title)}</b>
            <div class="mut" style="font-size:12px">${count} listening</div>
          </div>
          <button type="button" class="btn" data-enter-room="${esc(rid)}" style="padding:7px 14px;font-size:12px">Enter</button>
        </div>
      `;
    }).join("");

    listBox.querySelectorAll("[data-enter-room]").forEach(btn => {
      btn.onclick = () => {
        location.href = "room.html?id=" + encodeURIComponent(btn.dataset.enterRoom);
      };
    });
  }

  const createBtn = document.getElementById("btnNewRoomFromTab");
  if (createBtn) {
    createBtn.onclick = () => {
      const nextId = rooms.some(x => String(x.id) === "1") ? String(rooms.length + 1) : "1";
      location.href = "room.html?id=" + encodeURIComponent(nextId);
    };
  }
}

function renderWorldItem(p) {
  if (typeof gridTile === "function") {
    return gridTile(p, loadWorldFeed, true);
  }
  const d = document.createElement("div");
  d.className = "card";
  d.style.padding = "10px";
  const media = p.img
    ? `<img src="${API}/img/${esc(p.img)}" alt="" loading="lazy" style="width:100%;aspect-ratio:1/1;object-fit:cover;border-radius:12px;margin-bottom:6px">`
    : "";
  d.innerHTML = `${media}<div class="mut"><b>@${esc(p.username || "user")}</b> · ${esc(p.text || "")}</div>`;
  return d;
}

async function worldPage() {
  $("view").innerHTML = `
    <div id="wfeed" class="pgrid">Loading...</div>
  `;

  renderWorldTopBar("world");
  await loadWorldFeed();
}

async function loadWorldFeed() {
  const box = $("wfeed");
  if (!box) return;
  try {
    const url = wState.mode === "near" && wState.coords
      ? `/api/feed?f=0&lat=${encodeURIComponent(wState.coords.lat)}&lon=${encodeURIComponent(wState.coords.lon)}`
      : "/api/feed?f=0";
    const res = await api(url);
    const raw = (res && res.posts) || [];
    const posts = typeof mergeWorldPosts === "function" ? mergeWorldPosts(raw) : raw;
    box.innerHTML = "";
    if (!posts.length) {
      box.innerHTML = `<p class="mut" style="grid-column:1/-1">No world posts yet.</p>`;
      return;
    }
    posts.forEach(p => box.appendChild(renderWorldItem(p)));
  } catch {
    const posts = typeof mergeWorldPosts === "function" ? mergeWorldPosts([]) : [];
    box.innerHTML = "";
    if (!posts.length) {
      box.innerHTML = `<p class="mut" style="grid-column:1/-1">No world posts yet.</p>`;
      return;
    }
    posts.forEach(p => box.appendChild(renderWorldItem(p)));
  }
}

let sq = "";
function search() {
  $("view").innerHTML = `<div class="card"><input id="sI" placeholder="Search people or posts" maxlength="50" value="${esc(sq)}"></div><div id="sR"></div>`;
  const hint = `<p class="mut">Type at least 2 characters.</p>`;
  const run = async () => {
    sq = $("sI").value.trim();
    const box = $("sR");
    if (sq.length < 2) {
      box.innerHTML = hint;
      return;
    }
    box.textContent = "Searching...";
    try {
      const d = await api("/api/search?q=" + encodeURIComponent(sq));
      box.innerHTML = "";
      if (!d.users.length && !d.posts.length) {
        box.innerHTML = `<p class="mut">No results.</p>`;
        return;
      }
      if (d.users.length) {
        const c = document.createElement("div");
        c.className = "card";
        c.innerHTML = `<b>People</b>` + d.users.map(u => `<div class="row u" data-n="${esc(u.username)}" style="padding:10px 0;border-top:1px solid var(--line)">${av(u.username,u.avatar_key,38)}<b>${nm(u.username,u.verified)}</b><span class="mut">${esc(u.bio||"")}</span></div>`).join("");
        c.querySelectorAll("[data-n]").forEach(r => r.onclick = () => go("user", r.dataset.n));
        box.appendChild(c);
      }
      d.posts.forEach(p => box.appendChild(card(p, run)));
    } catch (e) {
      box.textContent = e.message;
    }
  };
  let t;
  $("sI").oninput = () => {
    clearTimeout(t);
    t = setTimeout(run, 400);
  };
  if (sq) run();
  else $("sR").innerHTML = hint;
}