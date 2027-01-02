// The room's "more" menu (messages, my earnings, gift effects, eye comfort, invite, report) and the room chest.
// Loaded by room.html after rooms-plus.js.
"use strict";
var RoomMore = (function () {
  var chest = null;
  var TXT = {
    en: { more: "More", msgs: "Messages", earn: "My earnings", fx: "Gift effects", eye: "Eye comfort", inv: "Invite friends", rep: "Report", bg: "Background", on: "On", off: "Off", bal: "My coins now", total: "Received from gifts, all time", room: "Received in this room now", chest: "Room chest", rule: "Every {goal} coins of gifts opens the chest: {prize} coins are shared equally by everyone in the room.", open: "The room chest opened! +{n} coins each", shop: "VIP & Coins", frames: "Frames", people: "Members", manage: "Manage people", music: "Music", lock: "Password", leave: "Leave the group" },
    ckb: { more: "زیاتر", msgs: "نامەکان", earn: "قازانجم", fx: "جوڵەی دیاری", eye: "ئاسوودەیی چاو", inv: "بانگهێشتی هاوڕێ", rep: "ڕیپۆرت", bg: "باکگراوند", on: "کراوەتەوە", off: "کوژاوەتەوە", bal: "کۆینی ئێستام", total: "لە دیاری وەرمگرتووە، هەمووی", room: "لەم ژوورە وەرمگرتووە", chest: "سندوقی ژوور", rule: "هەر {goal} کۆین دیاری سندوقەکە دەکاتەوە: {prize} کۆین بە یەکسانی بەسەر هەموو ئەوانەی لە ژوورەکەن دابەش دەبێت.", open: "سندوقی ژوور کرایەوە! +{n} کۆین بۆ هەر کەسێک", shop: "VIP و کۆین", frames: "چوارچێوە", people: "ئەندامان", manage: "بەڕێوەبردنی کەسەکان", music: "مۆسیقا", lock: "وشەی نهێنی", leave: "بەجێهێشتنی گرووپ" },
    kmr: { more: "Zêdetir", msgs: "Peyam", earn: "Qezenca min", fx: "Efektên diyariyan", eye: "Rehetiya çavan", inv: "Hevalan vexwîne", rep: "Ragihîne", bg: "Paşxane", on: "Vekirî", off: "Girtî", bal: "Coinên min", total: "Ji diyariyan hatiye, hemû", room: "Di vê odeyê de hatiye", chest: "Sindoqa odeyê", rule: "Her {goal} coin diyarî sindoqê vedike: {prize} coin wekhev li hemûyên di odeyê de tê parvekirin.", open: "Sindoqa odeyê vebû! Her kesî +{n} coin", shop: "VIP û coin", frames: "Çarçove", people: "Endam", manage: "Kesan birêve bibe", music: "Muzîk", lock: "Şîfre", leave: "Ji komê derkeve" },
    ar: { more: "المزيد", msgs: "الرسائل", earn: "أرباحي", fx: "مؤثرات الهدايا", eye: "راحة العين", inv: "دعوة الأصدقاء", rep: "إبلاغ", bg: "الخلفية", on: "مفعّل", off: "متوقف", bal: "رصيدي الآن", total: "من الهدايا، الإجمالي", room: "في هذه الغرفة الآن", chest: "صندوق الغرفة", rule: "كل {goal} عملة من الهدايا تفتح الصندوق: تُقسم {prize} عملة بالتساوي على كل من في الغرفة.", open: "انفتح صندوق الغرفة! +{n} عملة لكل شخص", shop: "VIP والعملات", frames: "الإطارات", people: "الأعضاء", manage: "إدارة الأشخاص", music: "الموسيقى", lock: "كلمة السر", leave: "مغادرة المجموعة" },
    fa: { more: "بیشتر", msgs: "پیام‌ها", earn: "درآمد من", fx: "جلوه‌های هدیه", eye: "آسایش چشم", inv: "دعوت دوستان", rep: "گزارش", bg: "پس‌زمینه", on: "روشن", off: "خاموش", bal: "سکه‌های من", total: "از هدیه‌ها، مجموع", room: "در این اتاق", chest: "صندوق اتاق", rule: "هر {goal} سکه هدیه صندوق را باز می‌کند: {prize} سکه به طور مساوی بین همه افراد اتاق تقسیم می‌شود.", open: "صندوق اتاق باز شد! +{n} سکه برای هر نفر", shop: "VIP و سکه", frames: "قاب‌ها", people: "اعضا", manage: "مدیریت افراد", music: "موسیقی", lock: "رمز", leave: "ترک گروه" },
    tr: { more: "Daha fazla", msgs: "Mesajlar", earn: "Kazancım", fx: "Hediye efektleri", eye: "Göz rahatlığı", inv: "Arkadaş davet et", rep: "Bildir", bg: "Arka plan", on: "Açık", off: "Kapalı", bal: "Jetonlarım", total: "Hediyelerden, toplam", room: "Bu odada", chest: "Oda sandığı", rule: "Her {goal} jetonluk hediye sandığı açar: {prize} jeton odadaki herkese eşit paylaştırılır.", open: "Oda sandığı açıldı! Herkese +{n} jeton", shop: "VIP ve jeton", frames: "Çerçeveler", people: "Üyeler", manage: "Kişileri yönet", music: "Müzik", lock: "Şifre", leave: "Gruptan ayrıl" }
  };
  function T(k) { return (TXT[(window.I18N && I18N.lang) || "en"] || TXT.en)[k]; }
  function dir() { return (window.I18N && I18N.rtl && I18N.rtl()) ? "rtl" : "ltr"; }
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function num(n) { return Number(n || 0).toLocaleString("en-US"); }

  var css = document.createElement("style");
  css.textContent =
    ".rmo-list{display:flex;flex-direction:column;padding:2px 0}" +
    ".rmo-it{display:flex;align-items:center;justify-content:space-between;gap:12px;width:100%;min-height:48px;padding:0 6px;border:0;border-bottom:1px solid rgba(212,175,55,.18);background:none;color:inherit;text-align:start;font:inherit;font-size:14.5px;font-weight:800}" +
    ".rmo-it:last-child{border-bottom:0}.rmo-it small{font-size:12.5px;opacity:.6;font-weight:700}" +
    ".rmo-eye{position:fixed!important;inset:0;z-index:200!important;pointer-events:none;background:rgba(255,140,20,.16);mix-blend-mode:multiply}" +
    ".rmo-chest{position:absolute;left:10px;top:38%;z-index:6;display:flex;flex-direction:column;align-items:center;gap:3px;border:0;background:none;color:inherit;padding:2px;font:inherit}" +
    ".rmo-chest img{display:block;width:74px;height:74px;object-fit:contain;animation:rmoFloat 2.4s ease-in-out infinite}" +
    "@keyframes rmoFloat{50%{transform:translateY(-4px) scale(1.04);filter:drop-shadow(0 0 10px rgba(243,215,127,.65))}}" +
    "@media (prefers-reduced-motion:reduce){.rmo-chest img{animation:none}}" +
    ".rmo-chest span{display:block;width:56px;height:6px;border-radius:6px;background:rgba(0,0,0,.6);border:1px solid rgba(212,175,55,.55);overflow:hidden}" +
    ".rmo-chest b{display:block;height:100%;background:linear-gradient(90deg,#8f6a14,#f3d77f)}" +
    ".rmo-win{position:fixed!important;inset:0;z-index:72!important;pointer-events:none;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px}" +
    ".rmo-win i{font-style:normal;font-size:96px;line-height:1;animation:rmoPop .6s cubic-bezier(.2,.9,.2,1.4)}" +
    ".rmo-win b{max-width:86%;text-align:center;padding:10px 20px;border-radius:24px;color:#1a1405;background:linear-gradient(135deg,#f7e4a3,#e2bd57 45%,#b8891f);font-size:15px}" +
    ".rmo-line{font-size:12.5px;font-weight:800;color:#e8c765;padding:3px 10px}" +
    "@keyframes rmoPop{from{transform:scale(.2) rotate(-20deg);opacity:0}}" +
    ".rm-compact #rmMem,.rm-compact #rpMusicBtn,.rm-compact #rpLockBtn,.rm-compact .rm-row2,.rm-compact .rm-grp,.rm-compact #btnJoinGrp.on{display:none!important}" +
    ".rm-compact .rm-top{padding-bottom:6px}.rm-compact .rm-stage{position:relative;margin-top:0}" +
    "#rmSide{position:absolute;right:10px;top:44%;transform:translateY(-50%);z-index:6;display:flex;flex-direction:column;align-items:flex-end;gap:8px}" +
    "#rmSide #rmE3{display:flex;flex-direction:column;align-items:flex-end;gap:8px}";
  document.head.appendChild(css);

  function eye(on) {
    var e = document.querySelector(".rmo-eye");
    if (on && !e) { e = document.createElement("div"); e.className = "rmo-eye"; document.body.appendChild(e); }
    if (!on && e) e.remove();
  }
  function fxOff() { return get("tvs_gift_fx") === "off"; }

  function sheet(title, html) {
    $("rmSheet").innerHTML = '<div class="rm-sh-top" translate="no"><div class="rm-sh-title">' + title + '</div><button class="rm-close" id="rmoX"><svg width="16" height="16"><use href="#ico-close"/></svg></button></div><div class="mm-scroll" translate="no" dir="' + dir() + '">' + html + "</div>";
    $("rmModal").classList.add("open");
    $("rmoX").onclick = closeModal;
  }
  function earnings() {
    var mine = (roomState.members || []).find(function (m) { return me && String(m.uid) === String(me.id); }) || {};
    function row(label, n) { return '<div class="mm-row" style="display:flex;justify-content:space-between;gap:10px"><span>' + label + "</span><b>" + num(n) + " " + COIN + "</b></div>"; }
    sheet(T("earn"), (isPlatformOwner(me) ? "" : row(T("bal"), coinsBalance)) + row(T("total"), mine.ern) + row(T("room"), window.RoomLive && me ? RoomLive.got(me.id) : 0));
  }
  async function report() {
    closeModal();
    try {
      await apiReq("/api/room/" + encodeURIComponent(roomId) + "/report", { method: "POST", body: JSON.stringify({ reason: "Room" }) });
      notify("Thanks. We will review this.");
    } catch (e) { notify(e.message); }
  }
  // On a phone the top of the room is one line. The other buttons live in this menu;
  // the trophy, mic requests and Join float to the right of the host.
  var phone = window.matchMedia("(max-width:699px)").matches;
  function compact() {
    var stage = document.querySelector(".rm-stage");
    var side = document.createElement("div"); side.id = "rmSide";
    side.appendChild($("rmE3")); side.appendChild($("btnJoinGrp")); stage.appendChild(side);
    document.documentElement.classList.add("rm-compact");
  }
  function press(id) { return function () { closeModal(); $(id).click(); }; }
  function shown(id) { var b = $(id); return !!b && b.style.display !== "none"; }
  function headItems() {
    var items = [["shop", "\ud83d\udc51", press("btnShop")]];
    if (shown("btnFrames")) items.push(["frames", "\u2b55", press("btnFrames")]);
    var g = roomState.grp;
    if (g) items.push(["people", "\ud83d\udc65", openGrpSheet, num(g.n)]);
    if (isHostMe() || roomState.mod) items.push(["manage", "\ud83d\udee1\ufe0f", openMembersSheet]);
    if (shown("rpMusicBtn")) items.push(["music", "\ud83c\udfb5", press("rpMusicBtn")]);
    if (shown("rpLockBtn")) items.push(["lock", "\ud83d\udd12", press("rpLockBtn")]);
    if (g && g.mine && !isHostMe()) items.push(["leave", "\ud83d\udeaa", function () { closeModal(); toggleJoinGrp(); }]);
    return items;
  }
  function open() {
    var items = [
      ["msgs", "\u2709\ufe0f", function () { closeModal(); RoomPlus.minimize("chats"); }],
      ["earn", "\ud83d\udc8e", earnings],
      ["fx", "\u2728", function () { set("tvs_gift_fx", fxOff() ? "on" : "off"); open(); }, fxOff() ? T("off") : T("on")],
      ["eye", "\ud83c\udf19", function () { var on = get("tvs_eye") !== "1"; set("tvs_eye", on ? "1" : "0"); eye(on); open(); }, get("tvs_eye") === "1" ? T("on") : T("off")],
      ["inv", "\ud83d\udce4", openShareSheet]
    ];
    if (isHostMe()) items.push(["bg", "\ud83d\uddbc\ufe0f", openBgSheet]);
    else items.push(["rep", "\u26a0\ufe0f", report]);
    if (phone) items = headItems().concat(items);
    sheet(T("more"), '<div class="rmo-list">' + items.map(function (x, i) {
      return '<button type="button" class="rmo-it" data-i="' + i + '"><span>' + T(x[0]) + "</span>" + (x[3] ? "<small>" + x[3] + "</small>" : "") + "</button>";
    }).join("") + "</div>");
    $("rmSheet").querySelectorAll("[data-i]").forEach(function (b) {
      var x = items[+b.dataset.i];
      b.onclick = function () {
        x[2]();                                  // some rows press a button in the room, so remember afterwards
        fromMsgs = x[0] === "msgs";
        fromList = !($("rmSheet").querySelector(".rmo-list") && $("rmModal").classList.contains("open"));   // not when still on the list
      };
    });
  }
  // A screen opened from the list goes back to the list when it is closed (its ✕, or a tap beside it),
  // and so does coming back from Messages. A tap on anything else in the room forgets this.
  var fromList = false, fromMsgs = false;
  document.addEventListener("click", function (e) {
    var t = e.target, modal = $("rmModal");
    if (fromMsgs && t.closest && t.closest(".rp-back")) { fromMsgs = fromList = false; setTimeout(open, 0); return; }
    if (!modal.contains(t)) { fromList = false; return; }
    if (!fromList || !(t === modal || (t.closest && t.closest("#rmSheet .rm-close")))) return;
    e.stopPropagation(); e.preventDefault();
    fromList = false; open();
  }, true);

  function paintChest() {
    var stage = document.querySelector(".rm-stage"), b = stage.querySelector(".rmo-chest");
    if (!chest) { if (b) b.remove(); return; }
    if (!b) {
      stage.style.position = "relative";
      b = document.createElement("button"); b.type = "button"; b.className = "rmo-chest"; b.setAttribute("translate", "no");
      b.innerHTML = '<img src="gift-box.webp?v=1" alt="" width="74" height="74"><span><b></b></span>';
      b.onclick = function () {
        sheet(T("chest"), '<div style="font-size:13px;line-height:1.6">' + T("rule").replace("{goal}", num(chest.goal)).replace("{prize}", num(chest.prize)) + '</div><div style="font-weight:900;margin-top:10px" dir="ltr">' + num(chest.at) + " / " + num(chest.goal) + " " + COIN + "</div>");
      };
      stage.appendChild(b);
    }
    b.setAttribute("aria-label", T("chest"));
    b.querySelector("b").style.width = Math.round(chest.at / chest.goal * 100) + "%";
  }
  function win(share) {
    var d = document.createElement("div");
    d.className = "rmo-win"; d.setAttribute("translate", "no");
    d.innerHTML = "<i>\ud83c\udf81</i><b>" + T("open").replace("{n}", "\u2068" + share + "\u2069") + "</b>";
    document.body.appendChild(d);
    setTimeout(function () { d.remove(); }, 3500);
  }

  // called on every room poll; fresh = the messages that arrived just now
  function sync(data, fresh) {
    chest = data.chest || null;
    paintChest();
    fresh.forEach(function (m) { var c = /^chest:(\d+):\d+$/.exec(String(m.text || "")); if (c) win(+c[1]); });
  }
  // room messages written by the server itself
  function line(m) {
    var c = /^chest:(\d+):\d+$/.exec(String(m.text || ""));
    return c ? '<div class="rm-msg rmo-line" translate="no" dir="' + dir() + '">\ud83c\udf81 ' + T("open").replace("{n}", "\u2068" + c[1] + "\u2069") + "</div>" : "";
  }

  eye(get("tvs_eye") === "1");
  if (phone) compact();
  return { open: open, sync: sync, line: line, fxOff: fxOff, label: function () { return T("more"); } };
})();
