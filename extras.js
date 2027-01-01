"use strict";
/* TinVin close friends: who may see a "close friends" story.
   The server decides it; this file only shows it. An older server answers "Not found", and then nothing appears. */
(function () {
  var ICON = { star: '<path d="M12 3l2.6 5.6 6 .7-4.5 4.2 1.2 6L12 16.6 6.700 19.5l1.2-6L3.400 9.300l6-.7z"/>' };
  function ic(n, s) { return '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICON[n] + '</svg>'; }
  function css() {
    if (document.getElementById("exCss")) return;
    var st = document.createElement("style"); st.id = "exCss";
    st.textContent = [
      ".str.close{background:linear-gradient(135deg,#86efac,#22c55e 50%,#15803d)}",
      ".svw .cfp{display:inline-flex;align-items:center;gap:4px;background:#16a34a;color:#fff;border-radius:999px;padding:4px 9px;font-size:11.5px;font-weight:800;margin-inline-start:6px}",
      ".ex-cf{display:flex;align-items:center;gap:10px;margin:10px 0 4px;padding:11px 12px;border:1px solid var(--line);border-radius:14px}.ex-cf.on{border-color:#22c55e}.ex-cf .ex-star{color:#22c55e;display:flex;flex:0 0 auto}.ex-cf button.tgl{width:46px;flex:0 0 46px;margin:0;padding:0;border:1px solid var(--gline);background:var(--input)}.ex-cf button.tgl.on{background:var(--ac);border-color:var(--ac)}.ex-cf a{color:var(--ac);font-weight:800}.ex-cf .t{flex:1;min-width:0;font-weight:800;font-size:14px}.ex-cf small{display:block;font-weight:500;color:var(--mut);font-size:11.5px}",
      ".ex-fr{display:flex;align-items:center;gap:10px;padding:8px 2px;border-bottom:1px solid var(--line)}.ex-fr b{flex:1;min-width:0;overflow-wrap:anywhere}.ex-fr .btn{flex:0 0 auto;width:auto;margin:0;padding:7px 16px;font-size:12px}.ex-fr .btn.on{background:#16a34a;color:#fff}"
    ].join("\n");
    document.head.appendChild(st);
  }
  css(); // the green ring and the "close friends" label are drawn by home.js, so the styles are needed at once
  function sheet(html) {
    css();
    var s = $("sheet");
    s.classList.remove("hidden");
    s.innerHTML = "<div>" + html + "</div>";
    s.onclick = function (e) { if (e.target === s) s.classList.add("hidden"); };
    return s;
  }
  var shut = function () { $("sheet").classList.add("hidden"); };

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
