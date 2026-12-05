"use strict";

let wState = {
  tab: "all",      // "all" | "places" | "topics"
  place: "",
  topic: ""
};

function getPostPlaceText(p) {
  return [p && p.location, p && p.city, p && p.country, p && p.place]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

function getPostTopicText(p) {
  return [p && p.topic, p && p.category, p && p.tag, p && p.text, p && p.caption]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

function filterWorldPosts(list) {
  const arr = Array.isArray(list) ? list : [];
  const pl = (wState.place || "").trim().toLowerCase();
  const tp = (wState.topic || "").trim().toLowerCase();

  return arr.filter(p => {
    if (!p) return false;
    if (pl) {
      const placeHay = getPostPlaceText(p);
      const textHay = String(p.text || p.caption || "").toLowerCase();
      if (!placeHay.includes(pl) && !textHay.includes(pl)) return false;
    }
    if (tp) {
      const topicHay = getPostTopicText(p);
      if (!topicHay.includes(tp)) return false;
    }
    return true;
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

async function worldPage() {
  const quickPlaces = ["All Places", "Erbil", "Sulaimani", "Baghdad", "Istanbul", "Dubai", "London", "New York"];
  const quickTopics = ["All Topics", "Travel", "Photography", "Food", "Fashion", "Tech", "Culture"];

  $("view").innerHTML = `
    <div class="card" style="padding:12px">
      <div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:10px">
        <b style="font-size:17px">${typeof T === "function" ? T("World") : "World"}</b>
        <span class="sp"></span>
        <button type="button" class="btn sm ${wState.tab === "all" ? "" : "ghost"}" id="wTabAll">World</button>
        <button type="button" class="btn sm ${wState.tab === "places" ? "" : "ghost"}" id="wTabPlaces">Places</button>
        <button type="button" class="btn sm ${wState.tab === "topics" ? "" : "ghost"}" id="wTabTopics">Topics</button>
      </div>

      <input id="wPlaceInput" placeholder="Search any city or country (e.g. Erbil, Paris, Tokyo)..." maxlength="50" value="${esc(wState.place)}" style="margin-bottom:8px">

      <div class="row" style="gap:6px;flex-wrap:wrap;margin-bottom:8px">
        ${quickPlaces.map(pl => {
          const val = pl === "All Places" ? "" : pl;
          const active = wState.place.toLowerCase() === val.toLowerCase();
          return `<button type="button" class="btn ghost sm ${active ? "on" : ""}" data-wplace="${esc(val)}">${esc(pl)}</button>`;
        }).join("")}
      </div>

      <div class="row" style="gap:6px;flex-wrap:wrap">
        ${quickTopics.map(tp => {
          const val = tp === "All Topics" ? "" : tp;
          const active = wState.topic.toLowerCase() === val.toLowerCase();
          return `<button type="button" class="btn ghost sm ${active ? "on" : ""}" data-wtopic="${esc(val)}">${esc(tp)}</button>`;
        }).join("")}
      </div>

      <div class="mut" id="wFilterInfo" style="margin-top:8px">
        Showing: <b>${esc(wState.place || "All Countries & Cities")}</b>${wState.topic ? ` · Topic: <b>${esc(wState.topic)}</b>` : ""}
      </div>
    </div>
    <div id="wfeed" class="pgrid">Loading...</div>
  `;

  const applyFilterChange = (next = {}) => {
    wState = {
      tab: next.tab !== undefined ? next.tab : wState.tab,
      place: next.place !== undefined ? next.place : wState.place,
      topic: next.topic !== undefined ? next.topic : wState.topic
    };
    worldPage();
  };

  $("wTabAll").onclick = () => applyFilterChange({ tab: "all", place: "", topic: "" });
  $("wTabPlaces").onclick = () => applyFilterChange({ tab: "places" });
  $("wTabTopics").onclick = () => applyFilterChange({ tab: "topics" });

  const pInp = $("wPlaceInput");
  pInp.onchange = () => applyFilterChange({ tab: "places", place: pInp.value });
  pInp.onkeydown = e => {
    if (e.key === "Enter") applyFilterChange({ tab: "places", place: pInp.value });
  };

  $("view").querySelectorAll("[data-wplace]").forEach(btn => {
    btn.onclick = () => applyFilterChange({ tab: "places", place: btn.dataset.wplace });
  });

  $("view").querySelectorAll("[data-wtopic]").forEach(btn => {
    btn.onclick = () => applyFilterChange({ tab: "topics", topic: btn.dataset.wtopic });
  });

  await loadWorldFeed();
}

async function loadWorldFeed() {
  const box = $("wfeed");
  if (!box) return;
  try {
    const res = await api("/api/feed?f=0");
    const raw = (res && res.posts) || [];
    const merged = typeof mergeWorldPosts === "function" ? mergeWorldPosts(raw) : raw;
    const posts = filterWorldPosts(merged);
    box.innerHTML = "";
    if (!posts.length) {
      box.innerHTML = `<p class="mut" style="grid-column:1/-1">No world posts yet for this filter.</p>`;
      return;
    }
    posts.forEach(p => box.appendChild(renderWorldItem(p)));
  } catch {
    const merged = typeof mergeWorldPosts === "function" ? mergeWorldPosts([]) : [];
    const posts = filterWorldPosts(merged);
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
        c.innerHTML = `<b>People</b>` + d.users.map(u => `<div class="row u" data-n="${esc(u.username)}" style="padding:10px 0;border-top:1px solid var(--line)">${av(u.username, u.avatar_key, 38)}<b>${nm(u.username, u.verified)}</b><span class="mut">${esc(u.bio || "")}</span></div>`).join("");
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