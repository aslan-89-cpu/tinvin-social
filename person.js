/* A person's profile over a LIVE or a voice room.
   The page is never left, so the LIVE / room (camera, mic, sound, chat) keeps running behind it,
   and Back (the arrow, the phone's back gesture or the browser's back) returns to exactly where you were.
   Use: TVPerson.init({ api, API, me, onFollow }), then put data-person="username" on anything tappable. */
(function () {
  "use strict";
  var cfg = null, stack = [];
  var BADGE = { 1: "#35a6e6", 2: "#eeb003", 3: "#ee5c9b" };

  var st = document.createElement("style");
  st.textContent = "[data-person]{cursor:pointer}" +
    "/* room.html puts position:relative on everything in body, so these two must be forced */.pp{position:fixed!important;inset:0;z-index:2000!important;background:#0b0a08;color:#f5f5f5;display:flex;flex-direction:column;animation:ppIn .2s ease}" +
    "@keyframes ppIn{from{opacity:0;transform:translateY(16px)}}" +
    ".pp button{font:inherit;color:inherit;cursor:pointer}" +
    ".pp-bar{display:flex;align-items:center;gap:8px;padding:calc(env(safe-area-inset-top,0px) + 8px) 12px 8px;border-bottom:1px solid rgba(232,195,106,.25)}" +
    ".pp-bk{width:40px;height:40px;border:0;background:none;padding:0;display:flex;align-items:center;justify-content:center}" +
    ".pp-bar b{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:17px}" +
    ".pp-body{flex:1;overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;padding:16px 12px calc(env(safe-area-inset-bottom,0px) + 24px)}" +
    ".pp-in{max-width:560px;margin:0 auto}" +
    ".pp-head{display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center}" +
    ".pp-av{width:96px;height:96px;border-radius:50%;overflow:hidden;background:#2a2417;color:#e8c36a;display:flex;align-items:center;justify-content:center;font-size:36px;font-weight:800;border:2px solid rgba(232,195,106,.7)}" +
    ".pp-av img{width:100%;height:100%;object-fit:cover}" +
    ".pp-name{display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:6px;font-size:19px;font-weight:800}" +
    ".pp-head p{margin:0;font-size:14px;opacity:.75;white-space:pre-wrap;overflow-wrap:anywhere}" +
    ".pp-nums{display:flex;gap:34px;margin:4px 0}.pp-nums div{display:flex;flex-direction:column}.pp-nums b{font-size:17px}.pp-nums span{font-size:12px;opacity:.65}" +
    ".pp-fol{width:100%;max-width:320px;height:42px;border-radius:12px;border:0;background:linear-gradient(135deg,#f3d77f,#d4af37);font-weight:800}" +
    ".pp .pp-fol{color:#1a1405}.pp .pp-fol.on{background:none;border:1px solid rgba(232,195,106,.55);color:#ffe39a}" +
    ".pp-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:3px;margin-top:16px;border-top:1px solid rgba(232,195,106,.25);padding-top:3px}" +
    ".pp .pp-tile{position:relative;aspect-ratio:1;border:0;padding:0;background:#17150f;overflow:hidden}" +
    ".pp-tile img{width:100%;height:100%;object-fit:cover}" +
    ".pp-tile span{display:block;padding:8px;font-size:12px;line-height:1.35;overflow-wrap:anywhere}" +
    ".pp-note{text-align:center;opacity:.65;font-size:14px;padding:28px 10px}" +
    ".pp-post img{display:block;width:100%;border-radius:14px}.pp-post p{white-space:pre-wrap;overflow-wrap:anywhere;line-height:1.5}.pp-post small{display:block;opacity:.65;margin-top:8px}" +
    ".pp-msg{color:#ff9aa8;font-size:13px;min-height:1px}";
  (document.head || document.documentElement).appendChild(st);

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function check(v) { return BADGE[v] ? '<svg viewBox="0 0 100 100" width="16" height="16" style="flex:none"><circle cx="50" cy="50" r="45" fill="none" stroke="' + BADGE[v] + '" stroke-width="7"/><circle cx="50" cy="50" r="36" fill="' + BADGE[v] + '"/><path d="M32 51L45 64L69 37" fill="none" stroke="#fff" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/></svg>' : ""; }
  function fmt(n) { n = Number(n) || 0; if (n >= 1e6) return (n / 1e6).toFixed(1).replace(/\.0$/, "") + "M"; if (n >= 1e4) return (n / 1e3).toFixed(1).replace(/\.0$/, "") + "K"; return String(n); }
  function img(key) { return cfg.API + "/img/" + encodeURIComponent(key); }

  // one full-screen layer; each has its own history entry, so Back closes only the top one
  function layer(title) {
    var el = document.createElement("div");
    el.className = "pp";
    el.innerHTML = '<div class="pp-bar"><button type="button" class="pp-bk" aria-label="Back"><svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button><b translate="no">' + esc(title) + '</b></div><div class="pp-body"><div class="pp-in"></div></div>';
    el.querySelector(".pp-bk").onclick = back;
    document.body.appendChild(el);
    stack.push(el);
    try { history.pushState({ tvpp: stack.length }, ""); } catch (e) {}
    return el.querySelector(".pp-in");
  }
  function drop() { var el = stack.pop(); if (el) el.remove(); }
  function back() {
    if (history.state && history.state.tvpp === stack.length) history.back();
    else drop();
  }
  window.addEventListener("popstate", function (e) {
    var n = (e.state && e.state.tvpp) || 0;
    while (stack.length > n) drop();
  });

  function openPost(p) {
    var box = layer("@" + p.username);
    var rich = window.TVM && TVM.rich(p);
    box.innerHTML = '<div class="pp-post">' + (p.image_key && !rich ? '<img src="' + img(p.image_key) + '" alt="">' : "") +
      (p.text ? '<p dir="auto" translate="no">' + esc(p.text) + '</p>' : "") +
      '<small>&#9825; ' + fmt(p.likes) + ' &nbsp; &#128172; ' + fmt(p.comments) + '</small></div>';
    if (rich) box.firstChild.insertBefore(TVM.view(TVM.items(p), cfg.API, { card: true }), box.firstChild.firstChild);
  }

  function draw(box, d) {
    var u = d.user, c = d.counts || {}, my = cfg.me(), own = my && u.id === my.id;
    var on = d.is_following || d.requested;
    var stat = function (n, t) { return '<div><b>' + fmt(n) + '</b><span>' + t + '</span></div>'; };
    var posts = d.posts || [];
    box.innerHTML = '<div class="pp-head"><span class="pp-av">' + (u.avatar_key ? '<img src="' + img(u.avatar_key) + '" alt="">' : esc(String(u.username || "?").charAt(0).toUpperCase())) + '</span>' +
      '<div class="pp-name"><span translate="no">@' + esc(u.username) + '</span>' + check(u.verified) +
      (window.lvBadge ? window.lvBadge(u.xp) : "") + (window.stBadge ? window.stBadge(u.ern) : "") + '</div>' +
      (u.bio ? '<p dir="auto" translate="no">' + esc(u.bio) + '</p>' : "") +
      '<div class="pp-nums">' + stat(c.posts, "Posts") + stat(c.followers, "Followers") + stat(c.following, "Following") + '</div>' +
      (own ? "" : '<button type="button" class="pp-fol' + (on ? " on" : "") + '">' + (d.requested ? "Requested" : d.is_following ? "Following" : "Follow") + '</button>') +
      '<div class="pp-msg"></div></div>' +
      (d.locked ? '<div class="pp-note">&#128274; This account is private</div>' : !posts.length ? '<div class="pp-note">No posts yet.</div>' :
        '<div class="pp-grid">' + posts.map(function (p, i) {
          return '<button type="button" class="pp-tile" data-i="' + i + '">' + (p.image_key ? '<img loading="lazy" src="' + img(p.image_key) + '" alt="">' : '<span translate="no">' + esc(String(p.text || "Post").slice(0, 80)) + '</span>') + (window.TVM ? TVM.mark(p) : "") + '</button>';
        }).join("") + '</div>');
    box.querySelectorAll("[data-i]").forEach(function (b) { b.onclick = function () { openPost(posts[+b.dataset.i]); }; });
    var fol = box.querySelector(".pp-fol");
    if (!fol) return;
    fol.onclick = async function () {
      if (d.requested && !confirm("Cancel your follow request?")) return;
      if (d.is_following && u.is_private && !confirm("Unfollow @" + u.username + "? You will need to ask again to see their posts.")) return;
      fol.disabled = true;
      try {
        var r = await cfg.api("/api/follow/" + u.id, { method: "POST", body: "{}" });
        if (cfg.onFollow) cfg.onFollow(u.id, r || {});
        await load(box, u.username);
      } catch (e) {
        fol.disabled = false;
        box.querySelector(".pp-msg").textContent = e.message;
      }
    };
  }
  async function load(box, name) { draw(box, await cfg.api("/api/user/" + encodeURIComponent(name))); }

  async function open(name) {
    if (!cfg || !name) return;
    var box = layer("@" + name);
    box.innerHTML = '<div class="pp-note">Loading…</div>';
    try { await load(box, name); }
    catch (e) { box.innerHTML = '<div class="pp-note">' + esc(e.message || "Try again") + '</div>'; }
  }

  // capture: a tap on a name opens the profile and nothing else under it (row, chat message, sheet)
  document.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target.closest("[data-person]") : null;
    if (!t || !cfg) return;
    e.preventDefault();
    e.stopPropagation();
    open(t.getAttribute("data-person"));
  }, true);

  window.TVPerson = { init: function (c) { cfg = c; }, open: open };
})();
