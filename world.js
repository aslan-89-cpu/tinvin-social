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
        location.href = "room.html";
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

function requestWorldLocation(onDone) {
  if (!navigator.geolocation) {
    if (typeof toast === "function") toast("Location is not supported.");
    return;
  }
  navigator.geolocation.getCurrentPosition(
    pos => {
      wState.mode = "near";
      wState.coords = {
        lat: pos.coords.latitude,
        lon: pos.coords.longitude
      };
      if (typeof toast === "function") toast("Location enabled");
      if (typeof onDone === "function") onDone();
    },
    () => {
      if (typeof toast === "function") toast("Location permission denied.");
    },
    { enableHighAccuracy: false, timeout: 8000 }
  );
}

async function worldPage() {
  $("view").innerHTML = `
    <div class="card" style="padding:12px">
      <div class="row" style="gap:8px;align-items:center;flex-wrap:wrap">
        <button type="button" class="btn sm ${wState.mode === "near" ? "" : "ghost"}" id="wLocBtn" aria-label="Location" title="Location" style="flex:1;min-width:96px">
          <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:middle;margin-right:4px"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/></svg>Location
        </button>
        <button type="button" class="btn sm ghost" id="wRoomBtn" style="flex:1;min-width:96px">Room</button>
        <button type="button" class="btn sm ghost" id="wLiveBtn" style="flex:1;min-width:96px">Live</button>
      </div>
    </div>
    <div id="wfeed" class="pgrid">Loading...</div>
  `;

  renderWorldTopBar("world");

  $("wLocBtn").onclick = () => {
    requestWorldLocation(() => worldPage());
  };

  $("wRoomBtn").onclick = () => {
    location.href = "room.html";
  };

  $("wLiveBtn").onclick = () => {
    location.href = "live.html";
  };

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