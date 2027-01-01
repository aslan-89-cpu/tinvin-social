// The room's profile (level, languages, members) and following a room. Opens from the room's name at the top.
// Loaded by room.html; shown only when the server answers join with rp.
"use strict";
var RoomAbout = (function () {
  var on = false, level = 0, followed = false, tab = "p", data = null;
  var base = "/api/room/" + encodeURIComponent(roomId);
  var LANGS = { ckb: "کوردی", kmr: "Kurdî", ar: "العربية", en: "English", tr: "Türkçe", fa: "فارسی" };
  var TXT = {
    en: { profile: "Profile", members: "Members", level: "Room level", up: "Gifts raise the room level", ann: "Announcement", langs: "Languages", pick: "Choose up to 3", followers: "followers", follow: "Follow room", following: "Following", join: "Become a member", joined: "Member ✓", days: "Member for {n} days", today: "Became a member today", host: "HOST", admin: "ADMIN", none: "Not chosen yet", wait: "Loading..." },
    ckb: { profile: "پڕۆفایل", members: "ئەندامان", level: "ئاستی ژوور", up: "بە دیاری ئاستی ژوور بەرز دەبێتەوە", ann: "ڕاگەیاندن", langs: "زمانەکان", pick: "تا ٣ زمان هەڵبژێرە", followers: "فۆڵۆوەر", follow: "فۆڵۆی ژوور", following: "فۆڵۆ کراوە", join: "ببە بە ئەندام", joined: "ئەندامی ✓", days: "{n} ڕۆژە ئەندامە", today: "ئەمڕۆ بووە بە ئەندام", host: "خاوەن", admin: "ئەدمین", none: "هێشتا دیاری نەکراوە", wait: "باردەکرێت..." },
    kmr: { profile: "Profîl", members: "Endam", level: "Asta odeyê", up: "Bi diyariyan asta odeyê bilind dibe", ann: "Ragihandin", langs: "Ziman", pick: "Heta 3 zimanan hilbijêre", followers: "şopîner", follow: "Odeyê bişopîne", following: "Tê şopandin", join: "Bibe endam", joined: "Endam ✓", days: "{n} roj in endam e", today: "Îro bû endam", host: "XWEDÎ", admin: "ADMÎN", none: "Hê nehatiye hilbijartin", wait: "Tê barkirin..." },
    ar: { profile: "الملف", members: "الأعضاء", level: "مستوى الغرفة", up: "الهدايا ترفع مستوى الغرفة", ann: "إعلان", langs: "اللغات", pick: "اختر حتى ٣ لغات", followers: "متابع", follow: "متابعة الغرفة", following: "تتابعها", join: "انضم كعضو", joined: "عضو ✓", days: "عضو منذ {n} يوم", today: "انضم اليوم", host: "المالك", admin: "مشرف", none: "لم تُحدد بعد", wait: "جارٍ التحميل..." },
    fa: { profile: "نمایه", members: "اعضا", level: "سطح اتاق", up: "هدیه‌ها سطح اتاق را بالا می‌برند", ann: "اطلاعیه", langs: "زبان‌ها", pick: "تا ۳ زبان انتخاب کنید", followers: "دنبال‌کننده", follow: "دنبال کردن اتاق", following: "دنبال می‌کنید", join: "عضو شوید", joined: "عضو ✓", days: "{n} روز است عضو است", today: "امروز عضو شد", host: "صاحب", admin: "مدیر", none: "هنوز انتخاب نشده", wait: "در حال بارگذاری..." },
    tr: { profile: "Profil", members: "Üyeler", level: "Oda seviyesi", up: "Hediyeler oda seviyesini yükseltir", ann: "Duyuru", langs: "Diller", pick: "En fazla 3 dil seç", followers: "takipçi", follow: "Odayı takip et", following: "Takip ediliyor", join: "Üye ol", joined: "Üye ✓", days: "{n} gündür üye", today: "Bugün üye oldu", host: "SAHİP", admin: "YÖNETİCİ", none: "Henüz seçilmedi", wait: "Yükleniyor..." }
  };
  function lang() { return (window.I18N && I18N.lang) || "en"; }
  function T(k, n) { var s = (TXT[lang()] || TXT.en)[k]; return n == null ? s : s.replace("{n}", n); }

  var css = document.createElement("style");
  css.textContent =
    ".rm-chip{position:relative}.rab-open .rm-chip{cursor:pointer}" +
    ".rab-lv{display:inline-block;margin-inline-start:4px;padding:0 6px;border-radius:9px;font-size:10px;font-weight:900;line-height:15px;color:#1a1405;background:linear-gradient(135deg,#f7e4a3,#e2bd57 45%,#b8891f);vertical-align:middle;white-space:nowrap}" +
    ".rab-tabs{display:flex;justify-content:center;gap:40px;margin-bottom:10px}.rab-tabs button{border:0;background:none;color:inherit;opacity:.65;font:inherit;font-weight:900;font-size:15px;padding:4px 2px;border-bottom:2px solid transparent}" +
    ".rab-tabs button.on{opacity:1;color:#e8c765;border-color:#e8c765}" +
    ".rab-card{background:rgba(212,175,55,.08);border:1px solid rgba(212,175,55,.22);border-radius:14px;padding:10px 12px;margin-bottom:8px;font-size:13px}" +
    ".rab-k{font-size:11.5px;color:#e8c765;font-weight:800;margin-bottom:5px}" +
    ".rab-head{display:flex;align-items:center;gap:12px}.rab-head .rm-av{width:56px;height:56px;border-radius:16px;flex:none;margin:0;font-size:24px;overflow:hidden}" +
    ".rab-head b{display:block;font-size:16px;word-break:break-word}.rab-head small{display:block;opacity:.7;font-size:11.5px}" +
    ".rab-bar{height:10px;border-radius:10px;background:rgba(0,0,0,.45);overflow:hidden;margin:6px 0 4px}.rab-bar i{display:block;height:100%;background:linear-gradient(90deg,#8f6a14,#f3d77f)}" +
    ".rab-langs{display:flex;flex-wrap:wrap;gap:6px}.rab-langs button,.rab-langs span{border-radius:999px;border:1px solid rgba(212,175,55,.45);background:transparent;color:inherit;font:inherit;font-size:12px;font-weight:700;padding:3px 12px}" +
    ".rab-langs button.on{background:linear-gradient(135deg,#f3d77f,#b58d1f);color:#1a1405}" +
    ".rab-row{display:flex;align-items:center;gap:10px;padding:7px 2px;border-bottom:1px solid rgba(212,175,55,.15)}.rab-row .rm-av{flex:none;margin:0;overflow:hidden}.rab-row div{min-width:0;flex:1}.rab-row small{display:block;opacity:.65;font-size:11px}";
  document.head.appendChild(css);

  function av(key, name) { return '<span class="rm-av">' + (key ? '<img src="' + API + "/img/" + esc(key) + '?w=160" alt="" draggable="false" class="avimg">' : esc(String(name || "?")[0].toUpperCase())) + "</span>"; }
  function num(n) { return Number(n || 0).toLocaleString("en-US"); }

  function paintBadge() {
    var chip = document.querySelector(".rm-chip"), b = chip.querySelector(".rab-lv");
    if (!b) { b = document.createElement("b"); b.className = "rab-lv"; b.setAttribute("translate", "no"); chip.appendChild(b); }
    b.textContent = "⭐ " + level;
  }
  // the heart at the top: follow the room (kept on the server, followed rooms come first in the list)
  function paintHeart() {
    var h = $("btnLike");
    h.style.color = followed ? "#ff2d55" : "#ff6b8a";
    h.style.background = followed ? "rgba(255,45,85,.22)" : "rgba(255,255,255,.06)";
  }
  async function follow() {
    var want = !followed;
    try {
      var r = await apiReq(base + "/follow", { method: "POST", body: JSON.stringify({ on: want ? 1 : 0 }) });
      followed = !!r.followed;
      if (data) { data.followers += followed ? 1 : -1; data.followed = followed; }
      paintHeart(); draw();
    } catch (e) { notify(e.message); }
  }

  function profileHtml() {
    var h = roomState.host || {}, l = data.level, mine = isHostMe();
    var chosen = data.langs || [];
    var langs = mine
      ? Object.keys(LANGS).map(function (k) { return '<button type="button" data-lang="' + k + '" class="' + (chosen.indexOf(k) >= 0 ? "on" : "") + '">' + LANGS[k] + "</button>"; }).join("")
      : (chosen.length ? chosen.map(function (k) { return "<span>" + LANGS[k] + "</span>"; }).join("") : '<span>' + T("none") + "</span>");
    return '<div class="rab-card rab-head">' + av(h.avatar_key, h.username) + '<div><b dir="auto">' + esc(roomState.title || "") + "</b><small>ID: " + esc(String(roomId)) + " · @" + esc(h.username || "") + "</small><small>" + num(data.followers) + " " + T("followers") + " · " + num(data.members) + " " + T("members") + "</small></div></div>" +
      '<div class="rab-card"><div class="rab-k">' + T("level") + " " + l.lv + '</div><div class="rab-bar"><i style="width:' + (l.need ? Math.min(100, Math.round(l.cur / l.need * 100)) : 100) + '%"></i></div><small>' + (l.need ? '<bdi dir="ltr">' + num(l.cur) + " / " + num(l.need) + "</bdi> · " : "") + T("up") + "</small></div>" +
      '<div class="rab-card"><div class="rab-k">' + T("langs") + (mine ? " · " + T("pick") : "") + '</div><div class="rab-langs">' + langs + "</div></div>" +
      (roomState.notice ? '<div class="rab-card"><div class="rab-k">' + T("ann") + '</div><div dir="auto">' + esc(roomState.notice) + "</div></div>" : "") +
      (mine ? "" : '<div class="mm-acts" style="padding:4px 0"><button class="mb' + (followed ? "" : " ok") + '" id="rabFol">&#9829; ' + T(followed ? "following" : "follow") + '</button><button class="mb' + (roomState.grp && roomState.grp.mine ? "" : " ok") + '" id="rabJoin">' + T(roomState.grp && roomState.grp.mine ? "joined" : "join") + "</button></div>");
  }
  function membersHtml() {
    return (data.people || []).map(function (p) {
      var tag = p.rk === 2 ? ' <span class="mm-tag">' + T("host") + "</span>" : p.rk === 1 ? ' <span class="mm-tag">' + T("admin") + "</span>" : "";
      var since = p.days == null ? "" : "<small>" + (p.days ? T("days", p.days) : T("today")) + "</small>";
      return '<div class="rab-row">' + av(p.av, p.username) + '<div data-person="' + esc(p.username) + '"><b translate="no" dir="ltr">@' + esc(p.username) + "</b> " + lvBadge(p.xp) + tag + since + "</div></div>";
    }).join("");
  }
  function draw() {
    var box = $("rabBody");
    if (!box || !data) return;
    box.innerHTML = tab === "p" ? profileHtml() : membersHtml();
    document.querySelectorAll(".rab-tabs button").forEach(function (b) { b.classList.toggle("on", b.dataset.t === tab); });
    if ($("rabFol")) $("rabFol").onclick = follow;
    if ($("rabJoin")) $("rabJoin").onclick = async function () { await toggleJoinGrp(); await load(); };
    box.querySelectorAll("[data-lang]").forEach(function (b) {
      b.onclick = async function () {
        var list = (data.langs || []).slice(), i = list.indexOf(b.dataset.lang);
        if (i >= 0) list.splice(i, 1); else if (list.length < 3) list.push(b.dataset.lang); else return notify(T("pick"));
        try { data.langs = (await apiReq(base + "/langs", { method: "POST", body: JSON.stringify({ langs: list }) })).langs; draw(); } catch (e) { notify(e.message); }
      };
    });
  }
  async function load() {
    try {
      data = await apiReq(base + "/about");
      level = data.level.lv; followed = !!data.followed;
      paintBadge(); paintHeart(); draw();
    } catch (e) { if ($("rabBody")) $("rabBody").innerHTML = '<div class="mut">' + esc(e.message) + "</div>"; }
  }
  function open() {
    tab = "p"; data = null;
    $("rmSheet").innerHTML = '<div class="rm-sh-top" translate="no"><div class="rab-tabs" style="flex:1;margin:0"><button type="button" data-t="p" class="on">' + T("profile") + '</button><button type="button" data-t="m">' + T("members") + '</button></div><button class="rm-close" id="rabX"><svg width="16" height="16"><use href="#ico-close"/></svg></button></div>' +
      '<div class="mm-scroll" id="rabBody" translate="no"><div class="mut">' + T("wait") + "</div></div>";
    $("rmModal").classList.add("open");
    $("rabX").onclick = closeModal;
    document.querySelectorAll(".rab-tabs button").forEach(function (b) { b.onclick = function () { tab = b.dataset.t; draw(); }; });
    $("rabBody").dir = (window.I18N && I18N.rtl && I18N.rtl()) ? "rtl" : "ltr";
    load();
  }

  // join = the server's answer when I came into the room
  function start(join) {
    on = !!(join && join.rp && join.kind === "room");
    if (!on) return;
    level = join.rlv || 1; followed = !!join.rfol;
    document.documentElement.classList.add("rab-open");
    document.querySelector(".rm-chip").onclick = open;
    $("btnLike").onclick = follow;
    paintBadge(); paintHeart();
  }
  return { start: start, paint: function () { if (on) paintHeart(); } };
})();
