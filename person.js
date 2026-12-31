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
  function check(v) { return BADGE[v] ? '<svg viewBox="0 0 100 100" width="16" height="16" style="flex:none"><path fill="' + BADGE[v] + '" d="M98.0 50.0L98.0 50.9L97.8 51.9L97.6 52.8L97.3 53.7L96.8 54.6L96.3 55.5L95.7 56.3L95.0 57.1L94.1 57.9L92.6 58.5L93.7 59.6L94.3 60.6L94.7 61.7L94.9 62.7L95.0 63.7L95.1 64.6L95.0 65.6L94.9 66.6L94.7 67.5L94.3 68.4L93.9 69.2L93.5 70.0L92.9 70.8L92.2 71.5L91.5 72.2L90.7 72.8L89.8 73.3L88.8 73.8L87.7 74.1L86.1 74.1L86.7 75.6L86.8 76.8L86.8 77.9L86.6 78.9L86.4 79.9L86.0 80.8L85.6 81.7L85.1 82.5L84.6 83.2L83.9 83.9L83.2 84.6L82.5 85.1L81.7 85.6L80.8 86.0L79.9 86.4L78.9 86.6L77.9 86.8L76.8 86.8L75.6 86.7L74.1 86.1L74.1 87.7L73.8 88.8L73.3 89.8L72.8 90.7L72.2 91.5L71.5 92.2L70.8 92.9L70.0 93.5L69.2 93.9L68.4 94.3L67.5 94.7L66.6 94.9L65.6 95.0L64.6 95.1L63.7 95.0L62.7 94.9L61.7 94.7L60.6 94.3L59.6 93.7L58.5 92.6L57.9 94.1L57.1 95.0L56.3 95.7L55.5 96.3L54.6 96.8L53.7 97.3L52.8 97.6L51.9 97.8L50.9 98.0L50.0 98.0L49.1 98.0L48.1 97.8L47.2 97.6L46.3 97.3L45.4 96.8L44.5 96.3L43.7 95.7L42.9 95.0L42.1 94.1L41.5 92.6L40.4 93.7L39.4 94.3L38.3 94.7L37.3 94.9L36.3 95.0L35.4 95.1L34.4 95.0L33.4 94.9L32.5 94.7L31.6 94.3L30.8 93.9L30.0 93.5L29.2 92.9L28.5 92.2L27.8 91.5L27.2 90.7L26.7 89.8L26.2 88.8L25.9 87.7L25.9 86.1L24.4 86.7L23.2 86.8L22.1 86.8L21.1 86.6L20.1 86.4L19.2 86.0L18.3 85.6L17.5 85.1L16.8 84.6L16.1 83.9L15.4 83.2L14.9 82.5L14.4 81.7L14.0 80.8L13.6 79.9L13.4 78.9L13.2 77.9L13.2 76.8L13.3 75.6L13.9 74.1L12.3 74.1L11.2 73.8L10.2 73.3L9.3 72.8L8.5 72.2L7.8 71.5L7.1 70.8L6.5 70.0L6.1 69.2L5.7 68.4L5.3 67.5L5.1 66.6L5.0 65.6L4.9 64.6L5.0 63.7L5.1 62.7L5.3 61.7L5.7 60.6L6.3 59.6L7.4 58.5L5.9 57.9L5.0 57.1L4.3 56.3L3.7 55.5L3.2 54.6L2.7 53.7L2.4 52.8L2.2 51.9L2.0 50.9L2.0 50.0L2.0 49.1L2.2 48.1L2.4 47.2L2.7 46.3L3.2 45.4L3.7 44.5L4.3 43.7L5.0 42.9L5.9 42.1L7.4 41.5L6.3 40.4L5.7 39.4L5.3 38.3L5.1 37.3L5.0 36.3L4.9 35.4L5.0 34.4L5.1 33.4L5.3 32.5L5.7 31.6L6.1 30.8L6.5 30.0L7.1 29.2L7.8 28.5L8.5 27.8L9.3 27.2L10.2 26.7L11.2 26.2L12.3 25.9L13.9 25.9L13.3 24.4L13.2 23.2L13.2 22.1L13.4 21.1L13.6 20.1L14.0 19.2L14.4 18.3L14.9 17.5L15.4 16.8L16.1 16.1L16.8 15.4L17.5 14.9L18.3 14.4L19.2 14.0L20.1 13.6L21.1 13.4L22.1 13.2L23.2 13.2L24.4 13.3L25.9 13.9L25.9 12.3L26.2 11.2L26.7 10.2L27.2 9.3L27.8 8.5L28.5 7.8L29.2 7.1L30.0 6.5L30.8 6.1L31.6 5.7L32.5 5.3L33.4 5.1L34.4 5.0L35.4 4.9L36.3 5.0L37.3 5.1L38.3 5.3L39.4 5.7L40.4 6.3L41.5 7.4L42.1 5.9L42.9 5.0L43.7 4.3L44.5 3.7L45.4 3.2L46.3 2.7L47.2 2.4L48.1 2.2L49.1 2.0L50.0 2.0L50.9 2.0L51.9 2.2L52.8 2.4L53.7 2.7L54.6 3.2L55.5 3.7L56.3 4.3L57.1 5.0L57.9 5.9L58.5 7.4L59.6 6.3L60.6 5.7L61.7 5.3L62.7 5.1L63.7 5.0L64.6 4.9L65.6 5.0L66.6 5.1L67.5 5.3L68.4 5.7L69.2 6.1L70.0 6.5L70.8 7.1L71.5 7.8L72.2 8.5L72.8 9.3L73.3 10.2L73.8 11.2L74.1 12.3L74.1 13.9L75.6 13.3L76.8 13.2L77.9 13.2L78.9 13.4L79.9 13.6L80.8 14.0L81.7 14.4L82.5 14.9L83.2 15.4L83.9 16.1L84.6 16.8L85.1 17.5L85.6 18.3L86.0 19.2L86.4 20.1L86.6 21.1L86.8 22.1L86.8 23.2L86.7 24.4L86.1 25.9L87.7 25.9L88.8 26.2L89.8 26.7L90.7 27.2L91.5 27.8L92.2 28.5L92.9 29.2L93.5 30.0L93.9 30.8L94.3 31.6L94.7 32.5L94.9 33.4L95.0 34.4L95.1 35.4L95.0 36.3L94.9 37.3L94.7 38.3L94.3 39.4L93.7 40.4L92.6 41.5L94.1 42.1L95.0 42.9L95.7 43.7L96.3 44.5L96.8 45.4L97.3 46.3L97.6 47.2L97.8 48.1L98.0 49.1Z"/><path d="M31.3 50.5L43.3 62.5L68.7 36.6" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>' : ""; }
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

  // "Follow back": does this person follow me? Read from my own followers list.
  async function followsMe(d) {
    var my = cfg.me();
    if (!my || d.user.id === my.id || d.is_following || d.requested || !(d.counts || {}).following) return false;
    try {
      var r = await cfg.api("/api/followers/" + encodeURIComponent(my.id));
      return (r.users || []).some(function (x) { return +x.id === +d.user.id; });
    } catch (e) { return false; }
  }

  function draw(box, d) {
    var u = d.user, c = d.counts || {}, my = cfg.me(), own = my && u.id === my.id;
    var on = d.is_following || d.requested;
    var stat = function (n, t) { return '<div><b>' + fmt(n) + '</b><span>' + t + '</span></div>'; };
    var posts = d.posts || [];
    box.innerHTML = '<div class="pp-head"><span class="pp-av">' + (u.avatar_key ? '<img src="' + img(u.avatar_key) + '" alt="">' : esc(String(u.username || "?").charAt(0).toUpperCase())) + '</span>' +
      '<div class="pp-name"><span translate="no">@' + esc(u.username) + '</span>' + check(u.verified) +
      (window.lvBadge ? window.lvBadge(u.xp) : "") + (window.stBadge ? window.stBadge(u.ern) : "") + '</div>' +
      (champs[u.username] || []).map(function (k) { return '<span style="padding:4px 11px;border-radius:999px;font-size:12px;font-weight:800;color:#1a1405;background:linear-gradient(135deg,#fff1b8,#e8c765 45%,#c9961f)">\u{1F3C6} ' + CHAMP[k] + '</span>'; }).join("") +
      (u.bio ? '<p dir="auto" translate="no">' + esc(u.bio) + '</p>' : "") +
      '<div class="pp-nums">' + stat(c.posts, "Posts") + stat(c.followers, "Followers") + stat(c.following, "Following") + '</div>' +
      (own ? "" : '<button type="button" class="pp-fol' + (on ? " on" : "") + '">' + (d.requested ? "Requested" : d.is_following ? "Following" : d.follows_me ? "Follow back" : "Follow") + '</button>') +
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
  // last week's champions, asked once per page; an older server has none
  var champs = Object.create(null), champsAsked = null;
  var CHAMP = { live: "Top LIVE of the week", room: "Top room of the week", gifter: "Top gifter of the week" };
  function loadChamps() {
    return champsAsked || (champsAsked = cfg.api("/api/champions?names=1").then(function (r) {
      Object.keys(CHAMP).forEach(function (k) { var w = r.last && r.last[k]; if (w) (champs[w.username] = champs[w.username] || []).push(k); });
    }).catch(function () {}));
  }
  async function load(box, name) {
    await loadChamps();
    var d = await cfg.api("/api/user/" + encodeURIComponent(name));
    d.follows_me = await followsMe(d);
    draw(box, d);
  }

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
