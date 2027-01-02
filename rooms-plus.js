// Voice room extras: password, the host's announcement, top gifters, room music, and keeping the room on while browsing.
// Uses the globals of room.html (apiReq, roomState, roomId, VPUB, $, esc, notify, askText).
"use strict";
var RoomPlus = (function () {
  var on = false;          // the server knows about passwords, announcements and top gifters
  var base = "/api/room/" + encodeURIComponent(roomId);
  var MUSIC = null;        // {ctx, dest, el, gain, name, url}

  function head(title) {
    return '<div class="rm-sh-top"><div class="rm-sh-title">' + title + '</div><button class="rm-close" id="rpX"><svg width="16" height="16"><use href="#ico-close"/></svg></button></div>';
  }
  function sheet(html) {
    $("rmSheet").innerHTML = html;
    $("rmModal").classList.add("open");
    $("rpX").onclick = closeModal;
  }
  function post(path, body) { return apiReq(base + "/" + path, { method: "POST", body: JSON.stringify(body) }); }

  // ---- joining a room that has a password ----
  async function join() {
    var pass = "";
    for (;;) {
      try {
        return await apiReq(base + "/join", { method: "POST", body: JSON.stringify(pass ? { pass: pass } : {}) });
      } catch (e) {
        if (!(e.data && e.data.need_pass)) throw e;
        if (pass) notify(e.message);
        pass = await askText("Room password", "");
        if (!pass) { location.replace("index.html"); return new Promise(function () {}); }
      }
    }
  }

  // ---- announcement ----
  function canEdit() { return on && (isHostMe() || roomState.mod); }
  function paintNotice() {
    var el = $("rmAnn"), own = roomState.notice;
    var html = "<b>&#128226;</b> " + (own ? '<span translate="no" dir="auto">' + esc(own) + "</span>" : "<span>Be kind and keep the chat friendly.</span>") +
      (canEdit() ? ' <b class="rp-pen">&#9998;</b>' : "");
    if (el._html !== html) { el._html = html; el.innerHTML = html; }
    el.style.cursor = canEdit() ? "pointer" : "";
  }
  $("rmAnn").onclick = async function () {
    if (!canEdit()) return;
    var t = await askText("Room announcement", roomState.notice || "", 200);
    if (t === null) return;
    try { await post("notice", { text: t }); roomState.notice = t.trim().slice(0, 200); paintNotice(); }
    catch (e) { notify(e.message); }
  };

  // ---- password (host) ----
  function openLockSheet() {
    var locked = roomState.locked;
    sheet(head("Room password") +
      '<div class="mut" style="margin-bottom:10px">' + (locked ? "This room has a password. Members who joined come in without it." : "Anyone can come in now.") + "</div>" +
      '<div class="mm-acts"><button class="mb ok" id="rpSet">' + (locked ? "Change password" : "Set a password") + "</button>" +
      (locked ? '<button class="mb no" id="rpDel">Remove password</button>' : "") + "</div>");
    async function save(pw) {
      try {
        var r = await post("password", { pass: pw });
        roomState.locked = !!r.locked; closeModal(); paintButtons();
        notify(r.locked ? "Password saved" : "Password removed");
      } catch (e) { notify(e.message); }
    }
    $("rpSet").onclick = async function () {
      closeModal();
      var pw = await askText("New password (4 to 16 characters)", "");
      if (pw) save(pw);
    };
    if ($("rpDel")) $("rpDel").onclick = function () { save(""); };
  }

  // ---- top gifters ----
  function openTopSheet(p) {
    p = p || "day";
    sheet(head("Top gifters") +
      '<div class="mm-acts" style="padding-bottom:8px"><button class="mb' + (p === "day" ? " ok" : "") + '" id="rpDay">24 hours</button><button class="mb' + (p === "week" ? " ok" : "") + '" id="rpWeek">7 days</button></div>' +
      '<div class="mm-scroll" id="rpTop" data-p="' + p + '"><div class="mut">Loading...</div></div>');
    $("rpDay").onclick = function () { openTopSheet("day"); };
    $("rpWeek").onclick = function () { openTopSheet("week"); };
    apiReq(base + "/top?p=" + p).then(function (r) {
      var box = $("rpTop");
      if (!box || box.dataset.p !== p) return;
      box.innerHTML = (r.people || []).length ? r.people.map(function (u, i) {
        var av = u.av ? '<img src="' + API + "/img/" + esc(u.av) + '?w=160" alt="" draggable="false" class="avimg">' : esc((u.username || "?")[0].toUpperCase());
        return '<div class="mm-row" style="display:flex;align-items:center;gap:10px"><b style="min-width:22px">' + (i < 3 ? ["\ud83e\udd47", "\ud83e\udd48", "\ud83e\udd49"][i] : i + 1) + "</b>" +
          '<span class="rm-av" style="flex:none;margin:0">' + av + '</span><b translate="no" style="flex:1">@' + esc(u.username) + "</b><b>" + Number(u.c).toLocaleString("en-US") + " " + COIN + "</b></div>";
      }).join("") : '<div class="mut">No gifts yet.</div>';
    }).catch(function (e) { if ($("rpTop")) $("rpTop").innerHTML = '<div class="mut">' + esc(e.message) + "</div>"; });
  }

  // ---- music: a song from the phone is mixed into my mic (host and admins, while on a mic) ----
  function canMusic() { return (isHostMe() || roomState.mod) && VPUB.on && (window.AudioContext || window.webkitAudioContext); }
  function outTrack() { return (MUSIC ? MUSIC.dest.stream : VPUB.stream).getAudioTracks()[0]; }
  function swapTrack() {
    if (!VPUB.pc || !VPUB.stream) return;
    VPUB.pc.getSenders().forEach(function (s) { if (s.track && s.track.kind === "audio") s.replaceTrack(outTrack()).catch(function () {}); });
  }
  function stopMusic() {
    if (!MUSIC) return;
    var m = MUSIC; MUSIC = null;
    swapTrack();
    m.el.pause(); URL.revokeObjectURL(m.url); m.ctx.close().catch(function () {});
    paintButtons();
  }
  function playFile(file) {
    stopMusic();
    if (!canMusic()) return notify("Take a mic first.");
    var AC = window.AudioContext || window.webkitAudioContext, ctx = new AC();
    var dest = ctx.createMediaStreamDestination(), url = URL.createObjectURL(file);
    var el = new Audio(url), gain = ctx.createGain();
    el.loop = true; gain.gain.value = 0.5;
    ctx.createMediaStreamSource(VPUB.stream).connect(dest);
    ctx.createMediaElementSource(el).connect(gain);
    gain.connect(dest); gain.connect(ctx.destination);
    MUSIC = { ctx: ctx, dest: dest, el: el, gain: gain, url: url, name: file.name };
    ctx.resume(); swapTrack();
    el.play().catch(function () { notify("This file can't be played."); stopMusic(); });
    paintButtons();
  }
  function openMusicSheet() {
    sheet(head("Music") +
      (MUSIC ? '<div style="font-weight:800;margin-bottom:8px;word-break:break-all" translate="no">' + esc(MUSIC.name) + "</div>" +
        '<input type="range" id="rpVol" min="0" max="100" value="' + Math.round(MUSIC.gain.gain.value * 100) + '" style="width:100%" aria-label="Volume">' +
        '<div class="mm-acts" style="padding:10px 0"><button class="mb ok" id="rpPause">' + (MUSIC.el.paused ? "Play" : "Pause") + '</button><button class="mb no" id="rpStop">Stop</button></div>' : "") +
      '<div class="mut" style="margin-bottom:8px">Choose a song from your phone. Everyone in the room hears it.</div>' +
      '<input type="file" id="rpFile" accept="audio/*" style="width:100%">');
    $("rpFile").onchange = function () { if (this.files[0]) { playFile(this.files[0]); if (MUSIC) openMusicSheet(); } };
    if (MUSIC) {
      $("rpVol").oninput = function () { if (MUSIC) MUSIC.gain.gain.value = this.value / 100; };
      $("rpPause").onclick = function () { if (!MUSIC) return; if (MUSIC.el.paused) MUSIC.el.play(); else MUSIC.el.pause(); openMusicSheet(); };
      $("rpStop").onclick = function () { stopMusic(); closeModal(); };
    }
  }

  // ---- keep the room on while looking around the app ----
  var mini = null;
  function restore() {
    if (!mini) return;
    mini.frame.remove(); mini.bar.remove(); mini = null;
    delete window.TVMini;
  }
  function minimize(tab) {
    if (mini) return;
    closeModal();
    var frame = document.createElement("iframe");
    frame.className = "rp-frame"; frame.allow = "microphone; camera; autoplay; geolocation; clipboard-write; web-share; fullscreen";
    var bar = document.createElement("div");
    bar.className = "rp-mini";
    bar.innerHTML = '<button type="button" class="rp-back"><span class="rp-dot"></span><b translate="no" dir="auto">' + esc(roomState.title || "Room") + '</b></button><button type="button" class="rp-leave" aria-label="Leave">&#10005;</button>';
    mini = { frame: frame, bar: bar };
    window.TVMini = {
      // a room or live was opened inside the app: the same room comes back, another one replaces this one
      go: function (url) {
        setTimeout(function () {
          var u = new URL(url);
          if (/\/room(\.html)?$/.test(u.pathname) && u.searchParams.get("id") === String(roomId)) return restore();
          apiReq(base + "/leave", { method: "POST" }).catch(function () {}).then(function () { location.href = url; });
        }, 0);
      }
    };
    bar.querySelector(".rp-back").onclick = restore;
    bar.querySelector(".rp-leave").onclick = function () { restore(); leaveRoomAndBack(); };
    localStorage.setItem("tvs_open_tab", typeof tab === "string" ? tab : "room");
    frame.src = "index.html";
    document.body.appendChild(frame); document.body.appendChild(bar);
  }

  // ---- buttons ----
  function button(box, id, cls, label, show, fn) {
    var b = $(id);
    if (!b) {
      if (!show) return;
      b = document.createElement("button"); b.type = "button"; b.id = id; b.className = cls;
      box.insertBefore(b, box.id === "rmE3" ? box.firstChild : null);
    }
    b.style.display = show ? "" : "none";
    if (b._label !== label) { b._label = label; b.innerHTML = label; }
    b.onclick = fn;
  }
  function paintButtons() {
    if (MUSIC && !VPUB.on) return stopMusic();
    button($("rmE3"), "rpTopBtn", "rm-pill-btn", "&#127942; " + (window.RoomLive && RoomLive.total() ? '<span translate="no">' + RoomLive.total() + "</span>" : "<span>Top</span>"), on, function () { openTopSheet(); });
    button($("rmE3"), "rpMusicBtn", "rm-pill-btn", "&#127925;" + (MUSIC ? " &#9654;" : ""), !!canMusic(), openMusicSheet);
    button($("rmE3"), "rpLockBtn", "rm-pill-btn", roomState.locked ? "&#128274;" : "&#128275;", on && isHostMe(), openLockSheet);
    // no favourite heart on my own room: the top line needs the space
    $("btnLike").style.display = isHostMe() ? "none" : "";
  }

  $("rpMin").onclick = minimize;

  return {
    join: join,
    outTrack: outTrack,
    stopMusic: stopMusic,
    playing: function () { return !!MUSIC; },
    minimize: minimize,
    start: function (serverHasIt) { on = serverHasIt; },
    paint: function () { paintNotice(); paintButtons(); }
  };
})();
