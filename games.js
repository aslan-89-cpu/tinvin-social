/* TinVin room games: Ludo (2 to 4 players, everyone else watches).
   The server rolls the dice and picks the winner; this file only draws. Loaded by room.html. */
(function () {
  "use strict";

  var L = {
    ckb: ["یارییەکان", "لودۆ", "٢ تا ٤ کەس یاری دەکەن، ئەوانی تر تەماشا دەکەن", "چەرخی بەخت", "دەسوڕێت و لەسەر کەسێکی ناو ژوورەکە دەوەستێت", "کردنەوەی مێز", "چوونە ناو", "بیسوڕێنە", "چاوەڕێی خاوەن ژوور یان ئەدمین بە", "دانیشە", "هەستە", "دەستپێکردن", "بە لایەنی کەمەوە ٢ یاریزان پێویستە", "نۆرەی تۆیە، زار هەڵبدە", "پارچەیەک هەڵبژێرە", "نۆرەی {n}", "تەماشا دەکەیت", "{n} بردییەوە!", "دووبارە", "داخستنی یاری", "دڵنیایت یارییەکە دابخەیت؟", "{n} ٦ی سێیەمی هێنا، نۆرەکەی ڕۆیشت", "{n} لە یاری دەرچوو", "تۆ!", "مێزی لودۆ کرایەوە 🎲", "بەختەوەر", "داخستن", "بەڵێ", "نەخێر", "شاهانە", "نیۆن", "کریستاڵ"],
    ar: ["الألعاب", "لودو", "من ٢ إلى ٤ لاعبين والبقية يشاهدون", "عجلة الحظ", "تدور وتتوقف على أحد الموجودين في الغرفة", "فتح طاولة", "دخول", "أدرها", "انتظر صاحب الغرفة أو المشرف", "اجلس", "قم", "ابدأ", "يلزم لاعبان على الأقل", "دورك، ارمِ النرد", "اختر قطعة", "دور {n}", "أنت تشاهد", "فاز {n}!", "مرة أخرى", "إغلاق اللعبة", "هل تريد إغلاق اللعبة؟", "{n} رمى ٦ ثلاث مرات، ضاع دوره", "خرج {n} من اللعبة", "أنت!", "فُتحت طاولة لودو 🎲", "المحظوظ", "إغلاق", "نعم", "لا", "ملكي", "نيون", "كريستال"],
    kmr: ["Lîstik", "Ludo", "2 heta 4 kes dilîzin, yên din temaşe dikin", "Çerxa bextê", "Dizivire û li ser kesekî di odeyê de radiweste", "Maseyekê veke", "Têkeve", "Bizivirîne", "Li benda xwediyê odeyê an admîn bimîne", "Rûne", "Rabe", "Dest pê bike", "Herî kêm 2 lîstikvan divên", "Dora te ye, zar bavêje", "Kevirekî hilbijêre", "Dora {n}", "Tu temaşe dikî", "{n} bi ser ket!", "Dîsa", "Lîstikê bigire", "Lîstik were girtin?", "{n} sê caran 6 anî, dora wî çû", "{n} ji lîstikê derket", "Tu!", "Maseya Ludo vebû 🎲", "Bextewar", "Bigire", "Erê", "Na", "Şahane", "Neon", "Krîstal"],
    en: ["Games", "Ludo", "2 to 4 players, everyone else watches", "Lucky wheel", "Spins and lands on someone in the room", "Open a table", "Open", "Spin it", "Waiting for the host or an admin", "Sit", "Stand up", "Start", "At least 2 players are needed", "Your turn, roll the dice", "Pick a piece", "{n}'s turn", "You are watching", "{n} wins!", "Play again", "Close the game", "Close the game for everyone?", "{n} rolled a third 6 and lost the turn", "{n} is out of the game", "You!", "A Ludo table is open 🎲", "The lucky one", "Close", "Yes", "No", "Royal", "Neon", "Crystal"]
  };
  var K = ["games", "ludo", "ludoSub", "wheel", "wheelSub", "open", "enter", "spin", "wait", "sit", "stand", "start", "need2", "yourRoll", "pick", "turnOf", "watch", "wins", "again", "closeGame", "closeAsk", "three", "out", "you", "tableOpen", "lucky", "close", "yes", "no", "royal", "neon", "ice"];
  var ERR = {
    ckb: { "Only the host or an admin can do this.": "تەنها خاوەن ژوور یان ئەدمین دەتوانێت.", "The wheel is still spinning.": "چەرخەکە هێشتا دەسوڕێت.", "The wheel needs at least 2 people in the room.": "چەرخ بە لایەنی کەمەوە ٢ کەسی دەوێت.", "This place is taken.": "ئەم شوێنە گیراوە.", "The game already started.": "یارییەکە دەستی پێکردووە.", "There is no game now.": "ئێستا هیچ یارییەک نییە.", "It is not your turn.": "نۆرەی تۆ نییە.", "That piece can't move.": "ئەو پارچەیە ناجوڵێت.", "Sit down to play first.": "سەرەتا دانیشە بۆ یاریکردن.", "Ludo needs at least 2 players.": "لودۆ بە لایەنی کەمەوە ٢ یاریزانی دەوێت.", "The connection is slow. Trying again…": "هێڵ خاوە، دووبارە هەوڵ دەدرێتەوە…" }
  };
  var lang = (window.I18N && I18N.lang) || "en";
  function T(k, n) {
    var l = L[(window.I18N && I18N.lang) || lang] || L.en;
    var s = l[K.indexOf(k)] || L.en[K.indexOf(k)];
    return n == null ? s : s.replace("{n}", "\u2068" + n + "\u2069");
  }
  function E(m) { var d = ERR[(window.I18N && I18N.lang) || lang]; return (d && d[m]) || m; }

  // three looks of our own; each phone picks the one it likes
  var THEMES = {
    royal: { col: ["#c8102e", "#e3a507", "#1457c4", "#0f8f4f"], bg: "#06201b", cell: "#0c2b25", line: "rgba(214,178,94,.6)", star: "#e9c96f", yard: "#08231e", frame: "#c9a552" },
    neon:  { col: ["#ff2e88", "#22f59b", "#ffe14d", "#27c8ff"], bg: "#070716", cell: "#0e0e26", line: "rgba(130,110,255,.6)", star: "#b9a7ff", yard: "#050510", frame: "#8a6bff" },
    ice:   { col: ["#e8506e", "#1fae8e", "#e9a93a", "#3b7ddd"], bg: "#dff1ff", cell: "#f8fdff", line: "rgba(70,140,200,.4)", star: "#6fb4e8", yard: "#ffffff", frame: "#8fd0ff" }
  };
  var theme = "royal";
  try { if (THEMES[localStorage.getItem("tvs_ludo_theme")]) theme = localStorage.getItem("tvs_ludo_theme"); } catch (e) {}
  var COL = THEMES[theme].col, sprites = [];
  var TRACK = [[1,6],[2,6],[3,6],[4,6],[5,6],[6,5],[6,4],[6,3],[6,2],[6,1],[6,0],[7,0],[8,0],[8,1],[8,2],[8,3],[8,4],[8,5],[9,6],[10,6],[11,6],[12,6],[13,6],[14,6],[14,7],[14,8],[13,8],[12,8],[11,8],[10,8],[9,8],[8,9],[8,10],[8,11],[8,12],[8,13],[8,14],[7,14],[6,14],[6,13],[6,12],[6,11],[6,10],[6,9],[5,8],[4,8],[3,8],[2,8],[1,8],[0,8],[0,7],[0,6]];
  var START = [0, 13, 26, 39], STAR = [8, 21, 34, 47];
  var LANE = [[1, 7, 1, 0], [7, 1, 0, 1], [13, 7, -1, 0], [7, 13, 0, -1]];      // first cell and direction of each home lane
  var BASE = [[0, 0], [9, 0], [9, 9], [0, 9]];
  var HOME = [[6.5, 7.5], [7.5, 6.5], [8.5, 7.5], [7.5, 8.5]];
  var BOUT = [[2, 2], [4, 2], [2, 4], [4, 4]];

  var el = {}, on = false, G = null, view = null, evSeen = 0, tid = 0, busy = false, pending, acting = false, lastAct = 0, poll = 0, size = 0, bg = null, pickD = 0, turnEnd = 0, clock = 0;

  function uid() { return me ? Number(me.id) : 0; }
  function mine() { return G ? G.p.findIndex(function (x) { return x && x.u === uid(); }) : -1; }
  function isMod() { return isHostMe() || !!roomState.mod; }
  function path() { return "/api/room/" + encodeURIComponent(roomId) + "/game"; }
  function mk(tag, cls, html) { var d = document.createElement(tag); if (cls) d.className = cls; if (html != null) d.innerHTML = html; return d; }
  function btn(label, cls, fn) { var b = mk("button", "gm-b " + (cls || ""), label); b.type = "button"; b.onclick = fn; return b; }

  var CSS = "#gmBtn{position:absolute;right:62px;bottom:6px;width:46px;height:46px;border-radius:50%;border:1px solid var(--ring);background:linear-gradient(135deg,#f3d77f,#d4af37 55%,#8f6a14);font-size:23px;line-height:1;z-index:2;display:none;box-shadow:0 8px 18px -8px rgba(212,175,55,.9)}" +
    "#gmBtn.top{position:relative;right:auto;bottom:auto;flex-shrink:0;width:34px;height:34px;font-size:18px}" +
    "#gmBtn.live::after{content:'';position:absolute;right:0;top:0;width:12px;height:12px;border-radius:50%;background:#2fdc6c;border:2px solid #000}" +
    "#gmBtn.mine{animation:gmShake 1s ease-in-out infinite}@keyframes gmShake{0%,100%{transform:rotate(0)}25%{transform:rotate(-14deg) scale(1.1)}75%{transform:rotate(14deg) scale(1.1)}}" +
    ".gm-wrap{position:fixed!important;inset:0;z-index:45!important;display:none;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.55)}.gm-wrap.open{display:flex}" +
    ".gm-sheet{width:100%;max-width:500px;max-height:96dvh;overflow-y:auto;background:linear-gradient(180deg,#17120a,#08070a);color:#f5f5f5;border:1px solid rgba(212,175,55,.55);border-bottom:0;border-radius:26px 26px 0 0;padding:12px 12px calc(14px + env(safe-area-inset-bottom));text-align:center}" +
    ".gm-top{display:flex;align-items:center;gap:8px;margin-bottom:8px}.gm-top b{flex:1;text-align:start;color:#e6c46e;font-size:16px}" +
    ".gm-b{min-height:36px;padding:0 16px;border-radius:99px;border:1px solid rgba(212,175,55,.5);background:rgba(255,255,255,.07);color:#f5f5f5;font-weight:800;font-size:13px}.gm-b.gold{border:0;background:linear-gradient(135deg,#f3d77f,#d4af37 55%,#8f6a14);color:#1a1405}.gm-b.x{width:36px;padding:0}.gm-b:disabled{opacity:.45}" +
    ".gm-card{display:flex;align-items:center;gap:12px;width:100%;margin:8px 0;padding:14px;border-radius:20px;border:1px solid rgba(212,175,55,.45);color:#fff;text-align:start}.gm-card i{font-style:normal;font-size:40px}.gm-card span{flex:1;min-width:0}.gm-card b{display:block;font-size:16px}.gm-card small{display:block;opacity:.8;font-size:11.5px;line-height:1.4}" +
    ".gm-th{display:flex;gap:7px}.gm-th .gm-b.sw{width:26px;min-height:26px;height:26px;padding:0;border-radius:50%;border:2px solid rgba(255,255,255,.35)}.gm-th .royal{background:linear-gradient(135deg,#141007 45%,#d4af37)}.gm-th .neon{background:linear-gradient(135deg,#ff2e88,#27c8ff)}.gm-th .ice{background:linear-gradient(135deg,#fff,#6fb4e8)}.gm-th .gm-b.sw.on{border-color:#fff;box-shadow:0 0 0 2px #f3d77f}" +
    '#gm_ludo{background:#04120f;align-items:stretch}' +
    '#gm_ludo .gm-sheet{display:flex;flex-direction:column;max-width:500px;height:100dvh;max-height:100dvh;border:0;border-radius:0;padding:calc(8px + env(safe-area-inset-top,0px)) 10px calc(8px + env(safe-area-inset-bottom));overflow-y:auto}' +
    '#gm_ludo .gm-sheet::before{display:none}' +
    '#gm_ludo .royal{background:radial-gradient(120% 70% at 50% 40%,#123a30,#071f1a 60%,#04120f)}' +
    '#gm_ludo .neon{background:radial-gradient(130% 70% at 50% 40%,#2b1466,#0d0a2a 55%,#04040e)}' +
    '#gm_ludo .ice{background:radial-gradient(130% 70% at 50% 40%,#2f6f9e,#123455 55%,#081a2e)}' +
    '.gm-head,.gm-bar{flex-shrink:0;border-radius:16px;border:1px solid rgba(214,178,94,.45);background:linear-gradient(180deg,rgba(24,66,55,.75),rgba(8,32,26,.85));box-shadow:0 8px 18px -10px #000,inset 0 1px 0 rgba(255,230,160,.12)}' +
    '.neon .gm-head,.neon .gm-bar{background:rgba(30,24,80,.7);border-color:rgba(138,107,255,.6)}.ice .gm-head,.ice .gm-bar{background:rgba(40,100,145,.55);border-color:rgba(190,230,255,.5)}' +
    '.gm-head{padding:6px 8px}.gm-head .gm-top{margin:0;gap:4px}.gm-head .gm-top b{font-family:Georgia,serif;font-size:17px;color:#f1d584}' +
    '.gm-badge{display:grid;place-items:center;width:32px;height:32px;border-radius:50%;border:1.5px solid #d6b25e;background:#08231e}.gm-badge svg{width:19px;height:19px;fill:#f1d584}' +
    '.gm-b svg,.gm-face svg,.gm-time svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}' +
    '.gm-b.ic{width:34px;min-width:34px;height:34px;min-height:34px;padding:0;border:0;background:none;color:#f1d584;display:inline-grid;place-items:center}.gm-b.ic.off{opacity:.4}' +
    '.gm-th{display:none;gap:6px;justify-content:center;padding:6px 0 0}.gm-th.open{display:flex}.gm-th .gm-b{min-height:30px;display:inline-flex;align-items:center;gap:6px;font-size:12px}.gm-th .gm-b.on{border-color:#f3d77f;box-shadow:0 0 0 1px #f3d77f inset}.gm-th i{width:14px;height:14px;border-radius:50%}.gm-th i.royal{background:linear-gradient(135deg,#0f8f4f 45%,#e2c06a)}.gm-th i.neon{background:linear-gradient(135deg,#ff2e88,#27c8ff)}.gm-th i.ice{background:linear-gradient(135deg,#fff,#6fb4e8)}' +
    '.gm-who{display:flex;gap:7px;overflow-x:auto;padding:7px 2px 6px;margin-top:4px;border-top:1px solid rgba(214,178,94,.25);scrollbar-width:none}.gm-who::-webkit-scrollbar{display:none}' +
    '.gm-face{position:relative;flex:0 0 40px;width:40px;height:40px;border-radius:50%;border:2px solid #d6b25e;background:#0d3128;display:grid;place-items:center;color:#f1d584;font-weight:800;padding:0}' +
    '.gm-face img{width:100%;height:100%;border-radius:50%;object-fit:cover}.gm-face em{font-style:normal}.gm-face.speaking{box-shadow:0 0 0 3px rgba(241,213,132,.45),0 0 14px #f1d584}' +
    '.gm-face b{position:absolute;right:-4px;bottom:-4px;width:17px;height:17px;border-radius:50%;background:#08231e;border:1px solid #d6b25e;display:grid;place-items:center}.gm-face b svg{width:10px;height:10px}.gm-face b.cr{font-size:11px;background:#d6b25e;color:#1a1405}' +
    '.gm-mid{flex:1;display:flex;flex-direction:column;justify-content:center;align-items:center;min-height:0;padding:8px 0 4px}' +
    '.gm-frame{position:relative;display:inline-block;padding:6px;border-radius:18px;line-height:0;box-shadow:0 18px 34px -10px rgba(0,0,0,.85),inset 0 1px 1px rgba(255,255,255,.6),inset 0 -2px 3px rgba(0,0,0,.45)}' +
    '.royal .gm-frame{background:linear-gradient(145deg,#f7e3a1,#8f6c1f 22%,#e2c06a 48%,#6d500f 74%,#d9b65c)}' +
    '.neon .gm-frame{background:linear-gradient(135deg,#ff2e88,#8a6bff 50%,#27c8ff);box-shadow:0 0 30px -4px rgba(138,107,255,.9)}' +
    '.ice .gm-frame{background:linear-gradient(145deg,#fff,#8fd0ff 35%,#eaf8ff 60%,#5aa9e0);box-shadow:0 0 30px -6px rgba(143,208,255,.85)}' +
    '#gmBoard{display:block;border-radius:13px;touch-action:manipulation}' +
    '.gm-tags{position:absolute;inset:6px;pointer-events:none;direction:ltr;line-height:1.2}' +
    '.gm-p{position:absolute;pointer-events:auto;display:flex;align-items:center;gap:4px;max-width:37%;padding:1px 7px 1px 1px;border-radius:99px;border:1.5px solid rgba(226,192,106,.8);background:rgba(4,20,16,.92);color:#fff;font-weight:800;font-size:10.5px;transform:translate(-50%,-50%);white-space:nowrap}' +
    '.gm-p span{overflow:hidden;text-overflow:ellipsis}.gm-p em{font-style:normal;color:#f1d584;font-size:9px}.gm-p.t0{left:20%;top:2.6%}.gm-p.t1{left:80%;top:2.6%}.gm-p.t2{left:80%;top:97.4%}.gm-p.t3{left:20%;top:97.4%}' +
    '.gm-p.turn{border-color:#fff;box-shadow:0 0 12px 2px var(--c)}.gm-p.free{animation:gmGlow 1.4s ease-in-out infinite}@keyframes gmGlow{50%{box-shadow:0 0 12px 3px var(--c)}}' +
    '.gm-av{flex:0 0 20px;width:20px;height:20px;border-radius:50%;background:var(--c);display:grid;place-items:center;overflow:hidden;font-style:normal;font-size:10px;color:#fff}.gm-av img{width:100%;height:100%;object-fit:cover}' +
    '.gm-msg{min-height:20px;margin:8px 0 0;font-weight:800;font-size:13.5px;line-height:1.4;color:#f3d77f;text-shadow:0 1px 3px #000}' +
    '#gmDie{position:absolute;left:50%;top:50%;width:54px;height:54px;margin:-27px 0 0 -27px;border-radius:13px;border:1.5px solid #fff1bd;background:linear-gradient(145deg,rgba(255,245,200,.97),rgba(231,190,86,.94) 45%,rgba(150,108,26,.96));box-shadow:0 0 22px 3px rgba(241,213,132,.55),0 8px 14px rgba(0,0,0,.6),inset 0 -5px 9px rgba(90,60,5,.55),inset 0 3px 5px #fff;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr);padding:7px;gap:2px;z-index:3}' +
    '#gmDie i{border-radius:50%}#gmDie i.on{background:radial-gradient(circle at 40% 35%,#8a6417,#2c1c02 70%);box-shadow:inset 0 1px 2px #000,0 1px 0 rgba(255,255,255,.7)}' +
    '#gmDie::before,#gmDie::after{content:"✦";position:absolute;color:#fff4c8;font-size:13px;line-height:1;text-shadow:0 0 6px #ffe69a;animation:gmTwinkle 1.8s ease-in-out infinite;pointer-events:none}#gmDie::before{left:-11px;top:-9px}#gmDie::after{right:-10px;bottom:-8px;animation-delay:.9s}' +
    '#gmDie.go{animation:gmPulse 1s ease-in-out infinite}#gmDie.roll{animation:gmRoll .5s cubic-bezier(.3,.6,.3,1.2)}' +
    '.gm-bar{display:flex;align-items:center;gap:10px;padding:8px 10px}' +
    '.gm-time{--t:0deg;position:relative;flex:0 0 58px;width:58px;height:58px;border-radius:50%;display:grid;place-items:center;color:#f1d584;background:radial-gradient(circle,#08231e 58%,transparent 60%),conic-gradient(#f1d584 var(--t),rgba(214,178,94,.2) 0)}.gm-time svg{width:24px;height:24px}.gm-time span{position:absolute;bottom:5px;font-size:10px;font-weight:900}' +
    '.gm-act{flex:1;display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap}' +
    '.gm-side{display:flex;flex-direction:column;gap:3px;align-items:stretch;flex:0 0 96px}.gm-b.roll{height:42px;border-radius:13px;border:1px solid #fff1bd;background:linear-gradient(180deg,#f7e3a1,#c9a04a 55%,#8a6417);color:#2c1c02;display:grid;place-items:center;box-shadow:0 5px 12px -4px #000,inset 0 1px 2px #fff}.gm-b.roll svg{width:28px;height:28px}.gm-b.roll:disabled{filter:grayscale(.55) brightness(.7);opacity:1}.gm-b.roll.go{animation:gmPulse 1s ease-in-out infinite}' +
    '.gm-two{display:flex;justify-content:center;gap:8px}.gm-two .gm-b.ic{height:28px;min-height:28px}' +
    '@keyframes gmTwinkle{50%{opacity:.2;transform:scale(.6)}}' +
    '@keyframes gmPulse{50%{scale:1.08}}@keyframes gmRoll{40%{transform:translateY(-22px) rotate(220deg) scale(1.15)}to{transform:rotate(360deg)}}' +
    ".gm-cf{position:fixed;top:-14px;width:8px;height:13px;pointer-events:none;animation:gmFall 2.6s ease-in forwards}@keyframes gmFall{to{transform:translateY(105vh) rotate(700deg)}}";

  function init() {
    if (on) return;
    var host = document.querySelector(".rm-chat-wrap");
    if (!host) return;
    on = true;
    var st = mk("style"); st.textContent = CSS; document.head.appendChild(st);
    el.btn = mk("button", "", "🎲"); el.btn.id = "gmBtn"; el.btn.type = "button"; el.btn.setAttribute("aria-label", "Games"); el.btn.style.display = "block";
    el.btn.onclick = function () { if (G) openLudo(); else openMenu(); };
    // on short phones there is almost no room left for the chat: the button goes next to Share instead
    var row = document.querySelector(".rm-row2");
    if (row && window.innerHeight < 700) { el.btn.className = "top"; row.insertBefore(el.btn, row.querySelector(".rm-sp")); }
    else host.appendChild(el.btn);
    ["menu", "ludo"].forEach(function (k) {
      var w = mk("div", "gm-wrap"); w.setAttribute("translate", "no");
      w.id = "gm_" + k;
      w.onclick = function (e) { if (e.target === w) shut(k); };
      document.body.appendChild(w); el[k] = w;
    });
  }
  function dir() { return (window.I18N && I18N.rtl && I18N.rtl()) ? "rtl" : "ltr"; }
  function shut(k) {
    el[k].classList.remove("open");
    if (k === "ludo") { clearInterval(poll); poll = 0; }
  }

  // ---------- menu ----------
  function openMenu() {
    var s = mk("div", "gm-sheet"); s.dir = dir();
    var top = mk("div", "gm-top", "<b>" + T("games") + "</b>"); top.appendChild(btn("✕", "x", function () { shut("menu"); })); s.appendChild(top);
    function card(icon, name, sub, tint, label, fn) {
      var c = mk("div", "gm-card", "<i>" + icon + "</i><span><b>" + esc(name) + "</b><small>" + esc(sub) + "</small></span>");
      c.style.background = tint;
      if (label) c.appendChild(btn(label, "gold", fn));
      s.appendChild(c);
    }
    card("🎲", T("ludo"), T("ludoSub"), "linear-gradient(135deg,rgba(47,125,225,.45),rgba(229,56,59,.4))", G ? T("enter") : (isMod() ? T("open") : ""), function () {
      shut("menu");
      if (G) openLudo(); else act({ do: "open" }, openLudo);
    });
    if (!isMod()) s.appendChild(mk("div", "gm-msg", T("wait")));
    el.menu.innerHTML = ""; el.menu.appendChild(s); el.menu.classList.add("open");
  }

  async function act(body, then) {
    if (acting) return;
    acting = true;
    try {
      var r = await apiReq(path(), { method: "POST", body: JSON.stringify(body) });
      lastAct = Date.now();
      take(r.game); if (then && G) then();
    } catch (e) { notify(E(e.message)); refresh(); }
    finally { acting = false; paint(); }
  }
  async function refresh() {
    var t0 = Date.now();
    try { var r = await apiReq(path()); sync(r.game, t0); } catch (e) {}
  }

  // ---------- news from the server ----------
  function sync(game, startedAt) {
    if (!on) return;
    if (startedAt && startedAt < lastAct) return;       // an answer to a question asked before my last tap
    take(game || null);
  }
  function take(g) {
    if (g && G && g.tid === G.tid && (g.ev ? g.ev.n : 0) < (G.ev ? G.ev.n : 0)) return;
    var had = !!G, wasMine = G && G.phase === "play" && G.turn === mine();
    G = g;
    if (g) turnEnd = Date.now() + (g.left || 0) * 1000;
    el.btn.classList.toggle("live", !!g);
    var myTurn = !!(g && g.phase === "play" && mine() >= 0 && g.turn === mine());
    el.btn.classList.toggle("mine", myTurn);
    if (g && !had && !el.ludo.classList.contains("open") && mine() < 0) notify(T("tableOpen"));
    if (myTurn && !wasMine && !el.ludo.classList.contains("open")) openLudo();
    if (!g) { shut("ludo"); view = null; tid = 0; return; }
    paint();
  }

  // ---------- Ludo ----------
  var IC = {
    sound: '<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11"/>',
    share: '<circle cx="18" cy="5" r="2.6"/><circle cx="6" cy="12" r="2.6"/><circle cx="18" cy="19" r="2.6"/><path d="M8.3 10.8l7.4-4.3M8.3 13.2l7.4 4.3"/>',
    look: '<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="9" cy="6" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="8" cy="18" r="2"/>',
    power: '<path d="M12 3v9M7 6.5a8 8 0 1010 0"/>', down: '<path d="M6 9l6 6 6-6"/>',
    invite: '<circle cx="10" cy="8" r="3.6"/><path d="M3 20c.8-4 3.600-6 7-6s6.200 2 7 6M19 7v6M16 10h6"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0014 0M12 18v3"/>',
    chat: '<path d="M4 5h16v11H10l-5 4v-4H4z"/><path d="M8 10.5h.1M12 10.5h.1M16 10.5h.1"/>',
    glass: '<path d="M7 3h10M7 21h10M8 3c0 5 8 7 8 9s-8 4-8 9M16 3c0 5-8 7-8 9s8 4 8 9"/>',
    dice: '<path d="M12 3l8 4.500v9L12 21l-8-4.500v-9zM4 7.500l8 4.500 8-4.500M12 12v9"/>',
    star: '<path d="M12 2.500l2.800 6 6.500.8-4.800 4.500 1.300 6.500-5.800-3.300-5.800 3.300 1.300-6.500L2.700 9.300l6.500-.8z"/>',
    smile: '<circle cx="12" cy="12" r="8.500"/><path d="M8.500 14.500a4.500 4.500 0 007 0M9 9.500h.1M15 9.500h.1"/>'
  };
  function ico(k) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + IC[k] + "</svg>"; }
  function round_(label, icon, fn) { var b = btn(ico(icon), "ic", fn); b.title = label; b.setAttribute("aria-label", label); return b; }
  function sizeBoard() {
    var s = Math.floor(Math.min(window.innerWidth - 34, window.innerHeight - 262, 440));
    s = Math.max(236, s);
    if (s === size) return;
    size = s; bg = null;
    var r = Math.min(2, window.devicePixelRatio || 1);
    el.cv.width = el.cv.height = Math.round(s * r); el.cv.style.width = el.cv.style.height = s + "px"; el.cv.getContext("2d").setTransform(r, 0, 0, r, 0, 0);
  }
  function openLudo() {
    if (!G) return;
    el.menu.classList.remove("open");
    if (!el.ludo.firstChild || el.ludo.dataset.lang !== lang + dir()) buildLudo();
    el.ludo.classList.add("open");
    sizeBoard();
    if (!poll) poll = setInterval(function () { if (!acting && !document.hidden) refresh(); }, 1300);
    if (!clock) clock = setInterval(tick, 500);
    paint();
  }
  function tick() {                                // the hourglass ring: time left for this turn
    if (!G || !el.ring) return;
    var left = G.phase === "play" ? Math.max(0, (turnEnd - Date.now()) / 1000) : 0;
    el.ring.style.setProperty("--t", Math.round(left / 25 * 360) + "deg");
    el.ring.lastChild.textContent = G.phase === "play" ? Math.ceil(left) : "";
    el.sound.classList.toggle("off", !spkOn);
  }
  function buildLudo() {
    el.ludo.dataset.lang = lang + dir(); size = 0;
    el.ludo.innerHTML = ""; el.key = "";
    var s = el.sheet = mk("div", "gm-sheet " + theme); s.dir = dir();
    var head = mk("div", "gm-head"), top = mk("div", "gm-top", '<i class="gm-badge">' + ico("star") + "</i><b>" + T("ludo") + "</b>");
    el.sound = round_("Sound", "sound", function () { var b = document.getElementById("btnSpk"); if (b) b.click(); tick(); });
    el.end = round_(T("closeGame"), "power", function () { rmSure(T("closeAsk"), T("yes")).then(function (ok) { if (ok) act({ do: "close" }); }); });
    top.appendChild(el.sound);
    top.appendChild(round_("Share", "share", function () { openShareSheet(); }));
    top.appendChild(round_("Style", "look", function () { el.th.classList.toggle("open"); }));
    top.appendChild(el.end);
    top.appendChild(round_(T("close"), "down", function () { shut("ludo"); }));
    head.appendChild(top);
    el.th = mk("div", "gm-th");
    Object.keys(THEMES).forEach(function (k) {
      var b = btn('<i class="' + k + '"></i>' + T(k), k === theme ? "on" : "", function () {
        theme = k; COL = THEMES[k].col; bg = null; sprites = []; el.sheet.className = "gm-sheet " + k;
        try { localStorage.setItem("tvs_ludo_theme", k); } catch (e) {}
        [].forEach.call(el.th.children, function (c) { c.classList.toggle("on", c === b); });
        el.th.classList.remove("open");
        if (!busy) { draw(); controls(); }
      });
      el.th.appendChild(b);
    });
    head.appendChild(el.th);
    el.who = mk("div", "gm-who"); head.appendChild(el.who);
    s.appendChild(head);
    var mid = mk("div", "gm-mid"), fr = mk("div", "gm-frame");
    el.cv = mk("canvas"); el.cv.id = "gmBoard"; el.cv.onclick = tapBoard; fr.appendChild(el.cv);
    el.tags = mk("div", "gm-tags"); fr.appendChild(el.tags);
    el.die = mk("button"); el.die.id = "gmDie"; el.die.type = "button"; el.die.setAttribute("aria-label", "Dice");
    for (var i = 0; i < 9; i++) el.die.appendChild(mk("i"));
    el.die.onclick = function () {
      if (canDo("roll")) return act({ do: "roll" });
      if (!canDo("move")) return;                    // two numbers in hand: a tap changes which one is played first
      var h = hand().filter(function (d, i, a) { return a.indexOf(d) === i && usable(d); });
      if (h.length > 1) { pickD = h[(h.indexOf(picked()) + 1) % h.length]; draw(); controls(); }
    };
    fr.appendChild(el.die); mid.appendChild(fr);
    el.msg = mk("div", "gm-msg"); mid.appendChild(el.msg);
    s.appendChild(mid);
    var bar = mk("div", "gm-bar");
    el.ring = mk("div", "gm-time", ico("glass") + "<span></span>");
    el.act = mk("div", "gm-act");
    var side = mk("div", "gm-side");
    el.roll = btn(ico("dice"), "roll", function () { el.die.onclick(); }); el.roll.id = "gmRollBtn"; el.roll.setAttribute("aria-label", T("yourRoll"));
    var two = mk("div", "gm-two");
    two.appendChild(round_("Chat", "chat", function () { shut("ludo"); var i = document.getElementById("rmInp"); if (i) i.focus(); }));
    el.emo = round_("Emoji", "smile", function () { openEmojiSheet(); });
    two.appendChild(el.emo);
    side.appendChild(el.roll); side.appendChild(two);
    bar.appendChild(el.ring); bar.appendChild(el.act); bar.appendChild(side);
    s.appendChild(bar);
    el.ludo.appendChild(s);
  }
  // the people of the room along the top: the host, then the mics, then everyone else
  function people() {
    var host = roomState.host ? Number(roomState.host.id) : 0;
    var list = (roomState.members || []).slice().sort(function (a, b) {
      function rank(m) { return Number(m.uid) === host ? 0 : (Number(m.seat) || 50); }
      return rank(a) - rank(b);
    }).slice(0, 14);
    var key = list.map(function (m) { return m.uid + ":" + (m.seat || "") + ":" + (m.av || ""); }).join();
    if (el.who.dataset.k === key) return;
    el.who.dataset.k = key; el.who.innerHTML = "";
    var inv = mk("button", "gm-face add", ico("invite")); inv.type = "button"; inv.setAttribute("aria-label", "Invite"); inv.onclick = function () { openShareSheet(); }; el.who.appendChild(inv);
    list.forEach(function (m) {
      var f = mk("div", "gm-face");
      f.dataset.vu = m.uid;
      f.innerHTML = (m.av ? '<img src="' + API + "/img/" + esc(m.av) + '" alt="">' : "<em>" + esc(String(m.username || "U").slice(0, 1).toUpperCase()) + "</em>") +
        (Number(m.uid) === host ? '<b class="cr">♛</b>' : (Number(m.seat) ? "<b>" + ico("mic") + "</b>" : ""));
      f.title = m.username || "";
      el.who.appendChild(f);
    });
  }
  function pips(d) {
    var P = PIPS[d || 0];
    [].forEach.call(el.die.children, function (c, i) { c.className = P.indexOf(i) >= 0 ? "on" : ""; });
  }
  var PIPS = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
  function face(e, d) {
    var h = "";
    for (var i = 0; i < 9; i++) h += "<i" + (PIPS[d].indexOf(i) >= 0 ? ' class="on"' : "") + "></i>";
    e.innerHTML = h; e.setAttribute("aria-label", String(d));
    return e;
  }
  function canDo(k) { return !busy && !acting && G && G.phase === "play" && G.need === k && G.turn === mine(); }
  function hand() { return G.need === "move" ? (G.dice && G.dice.length ? G.dice : [G.die]) : []; }   // numbers still to play
  function fits(c, p, d) { return p !== 56 && !(p < 0 && d !== 6) && !(p >= 0 && p + d > 56); }
  function usable(d) { return G.tk[G.turn].some(function (p) { return fits(G.turn, p, d); }); }
  function picked() {                              // the number the player is playing now
    var h = hand();
    if (h.indexOf(pickD) < 0 || !usable(pickD)) pickD = h.filter(usable)[0] || 0;
    return pickD;
  }
  function copy(tk) { return tk.map(function (a) { return a.slice(); }); }

  // show what happened since the last picture (dice spins, then the pieces walking), then the new state
  function paint() {
    if (!G || !el.ludo.classList.contains("open") || busy) return;
    var ev = G.ev, fresh = G.tid !== tid;
    if (fresh) { tid = G.tid; view = copy(G.tk); evSeen = ev ? ev.n : 0; }
    else if (ev && ev.n !== evSeen) {
      var one = ev.n === evSeen + 1;
      evSeen = ev.n;
      if (one && (ev.d || ev.moves)) return play(ev);
    }
    view = copy(G.tk);
    draw(); controls();
  }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  async function play(ev) {
    busy = true;
    var me0 = tid;
    // (an older server sends one number and one move)
    var ds = ev.ds || (ev.d && (ev.k !== "move" || ev.rolled) ? [ev.d] : []);
    var moves = ev.moves || (ev.k === "move" ? [ev] : []);
    try {
      controls(ev);
      for (var j = 0; j < ds.length; j++) {          // after a 6 the dice spins again by itself
        el.die.className = ""; void el.die.offsetWidth; el.die.className = "roll";
        for (var i = 0; i < 6; i++) { pips(1 + Math.floor(Math.random() * 6)); await wait(80); }
        el.die.className = ""; pips(ds[j]);
        await wait(j < ds.length - 1 ? 800 : 400);      // long enough to see the 6 before it spins again
      }
      for (var k = 0; k < moves.length && view && me0 === tid; k++) {
        var m = moves[k], p = m.from;
        while (p < m.to) { p = p < 0 ? 0 : p + 1; view[ev.c][m.i] = p; draw(); await wait(120); }
        (m.cap || []).forEach(function (x) { view[x[0]][x[1]] = -1; });
        draw(); await wait(150);
      }
    } finally {
      busy = false;
      paint();
    }
  }
  function controls(ev) {
    if (!G) return;
    var g = G, seat = mine();
    el.end.style.display = isMod() ? "" : "none";
    el.emo.style.display = me && typeof onStage === "function" && onStage(me.id) ? "" : "none";
    people();
    var key = [g.tid, g.phase, g.turn, g.need, g.ev && g.ev.n, (g.dice || []).join(""), pickD, busy, acting, seat, isMod(), theme, lang, g.p.map(function (x) { return x ? x.u : 0; }), g.tk].join("|");
    if (!ev && el.key === key) return tick();
    el.key = ev ? "" : key;
    el.tags.innerHTML = "";
    [0, 1, 3, 2].forEach(function (c) {            // each name sits on its own gem
      var p = g.p[c], d = mk("button", "gm-p t" + c + (g.phase === "play" && g.turn === c ? " turn" : "") + (p ? "" : " free"));
      if (!p && g.phase !== "lobby") return;
      d.type = "button"; d.style.setProperty("--c", COL[c]);
      var av = p && p.av ? '<img src="' + API + "/img/" + esc(p.av) + '" alt="">' : esc(p ? p.n.slice(0, 1).toUpperCase() : "+");
      var home = p ? g.tk[c].filter(function (q) { return q === 56; }).length : 0;
      d.innerHTML = '<i class="gm-av">' + av + "</i><span>" + esc(p ? p.n : T("sit")) + "</span>" + (home ? "<em>" + "★★★★".slice(0, home) + "</em>" : "");
      d.onclick = function () { if (g.phase === "lobby" && !p) act({ do: "sit", c: c }); };
      el.tags.appendChild(d);
    });
    var cur = g.p[g.turn], msg = "", a = el.act;
    a.innerHTML = "";
    var h = busy ? [] : hand();
    el.die.style.setProperty("--c", COL[g.turn]);
    el.die.style.display = g.phase === "play" ? "" : "none";
    if (!busy) pips((h.length && (g.turn === seat ? picked() : h[0])) || g.die || 6);
    el.die.className = canDo("roll") ? "go" : "";
    el.roll.disabled = !canDo("roll");
    el.roll.className = "gm-b roll" + (canDo("roll") ? " go" : "");
    if (g.phase === "lobby") {
      var n = g.p.filter(Boolean).length;
      msg = n < 2 ? T("need2") : "";
      if (seat >= 0 || isMod()) { var b = btn(T("start"), "gold", function () { act({ do: "start" }); }); b.disabled = n < 2; a.appendChild(b); }
      if (seat >= 0) a.appendChild(btn(T("stand"), "", function () { act({ do: "stand" }); }));
    } else if (g.phase === "over") {
      if (el.party !== g.tid) { el.party = g.tid; confetti(el.ludo); }
      msg = g.p[g.win] ? "🏆 " + T("wins", g.p[g.win].n) : "";
      if (seat >= 0 || isMod()) a.appendChild(btn(T("again"), "gold", function () { act({ do: "again" }); }));
    } else {
      if (ev && ev.k === "three" && g.p[ev.c]) msg = T("three", g.p[ev.c].n);
      else if (g.ev && g.ev.k === "out") msg = T("out", g.ev.u);
      else if (g.turn === seat) msg = g.need === "move" ? T("pick") + (h.length > 1 ? " · \u2066" + h.join(" + ") + "\u2069" : "") : T("yourRoll");
      else if (cur) msg = T("turnOf", cur.n) + (seat < 0 ? " · " + T("watch") : "");
      if (seat >= 0) a.appendChild(btn(T("stand"), "", function () { rmSure(T("stand") + "?", T("yes")).then(function (ok) { if (ok) act({ do: "stand" }); }); }));
    }
    el.msg.textContent = msg;
    tick();
  }

  // ---------- board ----------
  function cellOf(c, i, p) {                       // centre of a piece, in cells (the board is 15 x 15)
    if (p < 0) return [BASE[c][0] + BOUT[i][0], BASE[c][1] + BOUT[i][1]];
    if (p === 56) return [HOME[c][0] + (i % 2 - .5) * .45, HOME[c][1] + (i > 1 ? .22 : -.22)];
    if (p > 50) { var l = LANE[c]; return [l[0] + l[2] * (p - 51) + .5, l[1] + l[3] * (p - 51) + .5]; }
    var t = TRACK[(START[c] + p) % 52];
    return [t[0] + .5, t[1] + .5];
  }
  function star(x, cx, cy, r, fill) {
    x.beginPath();
    for (var i = 0; i < 10; i++) { var a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * .45 : r; x[i ? "lineTo" : "moveTo"](cx + Math.cos(a) * q, cy + Math.sin(a) * q); }
    x.closePath(); x.fillStyle = fill; x.fill();
  }
  function canvas(w) {
    var r = Math.min(2, window.devicePixelRatio || 1), c = document.createElement("canvas");
    c.width = c.height = Math.round(w * r);
    c.getContext("2d").scale(r, r);
    return c;
  }
  function round(x, a, b, w, h, r) {
    x.beginPath(); x.moveTo(a + r, b); x.arcTo(a + w, b, a + w, b + h, r); x.arcTo(a + w, b + h, a, b + h, r); x.arcTo(a, b + h, a, b, r); x.arcTo(a, b, a + w, b, r); x.closePath();
  }
  function oct(x, a, b, w, c) {
    x.beginPath(); x.moveTo(a + c, b); x.lineTo(a + w - c, b); x.lineTo(a + w, b + c); x.lineTo(a + w, b + w - c); x.lineTo(a + w - c, b + w); x.lineTo(a + c, b + w); x.lineTo(a, b + w - c); x.lineTo(a, b + c); x.closePath();
  }
  function dot(x, a, b, r) {
    var g = x.createRadialGradient(a - r * .3, b - r * .35, r * .1, a, b, r);
    g.addColorStop(0, "#fff2c4"); g.addColorStop(.55, "#c9a552"); g.addColorStop(1, "#6e5217");
    x.fillStyle = g; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill();
  }
  function royalBoard() {                   // dark green marble, gold lines, four cut gems
    var th = THEMES.royal, c = canvas(size), x = c.getContext("2d"), u = size / 15, m = size / 2;
    var g = x.createRadialGradient(m, m, 0, m, m, size * .75);
    g.addColorStop(0, "#12392f"); g.addColorStop(1, "#061d18"); x.fillStyle = g; x.fillRect(0, 0, size, size);
    var seed = 7; function r() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    for (var v = 0; v < 38; v++) {          // the veins of the marble (the same on every phone)
      var a = r() * size, b = r() * size;
      x.beginPath(); x.moveTo(a, b);
      for (var k = 0; k < 4; k++) { a += (r() - .35) * u * 2; b += (r() - .5) * u * 1.6; x.lineTo(a, b); }
      x.strokeStyle = "rgba(150,210,180," + (.04 + r() * .08) + ")"; x.lineWidth = .5 + r() * 1.3; x.stroke();
    }
    BASE.forEach(function (bs, k) {
      var col = COL[k], a = bs[0] * u + u * .4, b = bs[1] * u + u * .4, w = u * 5.2, cut = u * .9, d = u * .55;
      x.shadowColor = "rgba(0,0,0,.6)"; x.shadowBlur = 10; x.shadowOffsetY = 4;
      oct(x, a, b, w, cut); x.fillStyle = shade(col, -.35); x.fill();
      x.shadowColor = "transparent"; x.shadowBlur = 0; x.shadowOffsetY = 0;
      // eight bevels, lit from the top left
      var O = [[a + cut, b], [a + w - cut, b], [a + w, b + cut], [a + w, b + w - cut], [a + w - cut, b + w], [a + cut, b + w], [a, b + w - cut], [a, b + cut]];
      var ci = cut * .75, I = [[a + d + ci, b + d], [a + w - d - ci, b + d], [a + w - d, b + d + ci], [a + w - d, b + w - d - ci], [a + w - d - ci, b + w - d], [a + d + ci, b + w - d], [a + d, b + w - d - ci], [a + d, b + d + ci]];
      [.5, .18, -.12, -.4, -.55, -.28, .08, .34].forEach(function (f, i) {
        var j = (i + 1) % 8;
        x.beginPath(); x.moveTo(O[i][0], O[i][1]); x.lineTo(O[j][0], O[j][1]); x.lineTo(I[j][0], I[j][1]); x.lineTo(I[i][0], I[i][1]); x.closePath();
        x.fillStyle = shade(col, f); x.fill(); x.strokeStyle = "rgba(255,255,255,.18)"; x.lineWidth = .7; x.stroke();
      });
      var f = x.createLinearGradient(a, b, a + w, b + w); f.addColorStop(0, shade(col, .22)); f.addColorStop(.45, col); f.addColorStop(1, shade(col, -.35));
      x.beginPath(); I.forEach(function (p, i) { x[i ? "lineTo" : "moveTo"](p[0], p[1]); }); x.closePath(); x.fillStyle = f; x.fill();
      x.fillStyle = "rgba(255,255,255,.13)"; x.beginPath(); x.moveTo(a + d + ci, b + d); x.lineTo(a + w * .62, b + d); x.lineTo(a + d, b + w * .62); x.lineTo(a + d, b + d + ci); x.closePath(); x.fill();
      oct(x, a, b, w, cut); x.strokeStyle = "#e2c06a"; x.lineWidth = 2; x.stroke();
      BOUT.forEach(function (o) {           // the gold seats of the four pieces
        var px = (bs[0] + o[0]) * u, py = (bs[1] + o[1]) * u;
        x.beginPath(); x.arc(px, py + u * .2, u * .72, 0, 7); x.fillStyle = shade(col, -.45); x.fill();
        x.strokeStyle = "#e2c06a"; x.lineWidth = Math.max(1.5, u * .11); x.stroke();
        x.beginPath(); x.arc(px, py + u * .2, u * .5, 0, 7); x.strokeStyle = "rgba(255,236,170,.45)"; x.lineWidth = 1; x.stroke();
      });
    });
    function tile(a, b, col) {
      var px = a * u + 1, py = b * u + 1, w = u - 2;
      round(x, px, py, w, w, u * .1);
      if (col) {
        var f = x.createLinearGradient(px, py, px + w, py + w); f.addColorStop(0, shade(col, .2)); f.addColorStop(.5, col); f.addColorStop(.51, shade(col, -.2)); f.addColorStop(1, shade(col, -.4));
        x.fillStyle = f;
      } else x.fillStyle = "rgba(5,26,21,.82)";
      x.fill(); x.strokeStyle = th.line; x.lineWidth = 1; x.stroke();
    }
    TRACK.forEach(function (t, i) {
      var k = START.indexOf(i);
      tile(t[0], t[1], k >= 0 ? COL[k] : null);
      if (k >= 0 || STAR.indexOf(i) >= 0) star(x, (t[0] + .5) * u, (t[1] + .5) * u, u * .34, k >= 0 ? "#ffeeb8" : th.star);
    });
    LANE.forEach(function (l, k) { for (var i = 0; i < 5; i++) tile(l[0] + l[2] * i, l[1] + l[3] * i, COL[k]); });
    // the middle: a gold octagon with rays and our crown
    var A = 6 * u + 1, W = 3 * u - 2;
    oct(x, A, A, W, u * .75); var cg = x.createRadialGradient(m, m, 0, m, m, u * 1.6); cg.addColorStop(0, "#1b4a3d"); cg.addColorStop(1, "#072019"); x.fillStyle = cg; x.fill();
    x.save(); x.clip();
    x.strokeStyle = "rgba(226,192,106,.3)"; x.lineWidth = .7;
    for (var n = 0; n < 40; n++) { var an = n * Math.PI / 20; x.beginPath(); x.moveTo(m, m); x.lineTo(m + Math.cos(an) * u * 2.2, m + Math.sin(an) * u * 2.2); x.stroke(); }
    x.restore();
    oct(x, A, A, W, u * .75); x.strokeStyle = "#e2c06a"; x.lineWidth = 2; x.stroke();
    oct(x, A + u * .35, A + u * .35, W - u * .7, u * .55); x.fillStyle = "#08251e"; x.fill(); x.lineWidth = 1; x.stroke();
    x.beginPath(); x.moveTo(m - u * .7, m + u * .35); x.lineTo(m - u * .85, m - u * .45); x.lineTo(m - u * .35, m - u * .05); x.lineTo(m, m - u * .7); x.lineTo(m + u * .35, m - u * .05); x.lineTo(m + u * .85, m - u * .45); x.lineTo(m + u * .7, m + u * .35); x.closePath();
    x.fillStyle = "#e2c06a"; x.fill(); x.fillRect(m - u * .7, m + u * .46, u * 1.4, u * .16);
    // gold rim and rivets
    round(x, 3, 3, size - 6, size - 6, 10); x.strokeStyle = "rgba(226,192,106,.75)"; x.lineWidth = 1; x.stroke();
    [[.45, .45], [14.55, .45], [.45, 14.55], [14.55, 14.55], [5.65, 5.65], [9.35, 5.65], [5.65, 9.35], [9.35, 9.35], [7.5, .0], [7.5, 15], [0, 7.5], [15, 7.5]].forEach(function (p) {
      dot(x, Math.min(size - 4, Math.max(4, p[0] * u)), Math.min(size - 4, Math.max(4, p[1] * u)), u * .17);
    });
    return c;
  }
  function board() {                        // drawn once for each look, then only copied
    if (theme === "royal") return royalBoard();
    var th = THEMES[theme], c = canvas(size), x = c.getContext("2d"), u = size / 15, neon = theme === "neon", ice = theme === "ice";
    var g = x.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size * .75);
    g.addColorStop(0, ice ? "#ffffff" : th.cell); g.addColorStop(1, th.bg);
    x.fillStyle = g; x.fillRect(0, 0, size, size);
    function glow(col, n) { x.shadowColor = col; x.shadowBlur = neon ? n : 0; }
    BASE.forEach(function (b, k) {
      var a = b[0] * u, t = b[1] * u, w = 6 * u, col = COL[k];
      round(x, a + u * .25, t + u * .25, w - u * .5, w - u * .5, u * 1.1);
      if (neon) { x.fillStyle = th.yard; x.fill(); glow(col, 12); x.strokeStyle = col; x.lineWidth = 2.5; x.stroke(); glow(col, 0); }
      else {
        var f = x.createLinearGradient(a, t, a + w, t + w); f.addColorStop(0, col); f.addColorStop(1, shade(col, ice ? .45 : -.55));
        x.fillStyle = f; x.fill(); x.strokeStyle = ice ? "#fff" : th.frame; x.lineWidth = 2; x.stroke();
      }
      round(x, a + u * 1.05, t + u * 1.05, u * 3.9, u * 3.9, u * (ice ? 1.9 : .8));
      x.fillStyle = th.yard; x.globalAlpha = ice ? .8 : .92; x.fill(); x.globalAlpha = 1;
      BOUT.forEach(function (o) {
        x.beginPath(); x.arc(a + o[0] * u, t + o[1] * u, .66 * u, 0, 7);
        x.strokeStyle = col; x.lineWidth = 1.5; glow(col, 8); x.stroke(); glow(col, 0);
        x.globalAlpha = .2; x.fillStyle = col; x.fill(); x.globalAlpha = 1;
      });
    });
    function sq(a, b, fill, edge) {
      round(x, a * u + 1, b * u + 1, u - 2, u - 2, u * (ice ? .3 : .16));
      x.fillStyle = fill; x.fill(); x.strokeStyle = edge || th.line; x.lineWidth = 1; x.stroke();
      if (!neon) {                            // a little shine on top and shadow below: the cells look raised
        x.fillStyle = "rgba(255,255,255," + (ice ? .55 : .13) + ")"; x.fillRect(a * u + u * .2, b * u + 2, u * .6, 1.5);
        x.fillStyle = "rgba(0,0,0," + (ice ? .12 : .45) + ")"; x.fillRect(a * u + u * .2, (b + 1) * u - 3, u * .6, 1.5);
      }
    }
    TRACK.forEach(function (t, i) {
      var k = START.indexOf(i);
      sq(t[0], t[1], k >= 0 ? COL[k] : th.cell, k >= 0 ? "#fff" : null);
      if (k >= 0 || STAR.indexOf(i) >= 0) { glow(th.star, 8); star(x, (t[0] + .5) * u, (t[1] + .5) * u, u * .36, k >= 0 ? "#fff" : th.star); glow(th.star, 0); }
    });
    LANE.forEach(function (l, k) {
      for (var i = 0; i < 5; i++) {
        x.globalAlpha = .45 + i * .13;
        glow(COL[k], 7); sq(l[0] + l[2] * i, l[1] + l[3] * i, COL[k], neon ? COL[k] : "rgba(255,255,255,.5)"); glow(COL[k], 0);
      }
      x.globalAlpha = 1;
    });
    [[[6, 6], [6, 9]], [[6, 6], [9, 6]], [[9, 6], [9, 9]], [[9, 9], [6, 9]]].forEach(function (s, k) {
      x.beginPath(); x.moveTo(s[0][0] * u, s[0][1] * u); x.lineTo(s[1][0] * u, s[1][1] * u); x.lineTo(7.5 * u, 7.5 * u); x.closePath();
      x.fillStyle = shade(COL[k], neon ? -.35 : 0); x.fill(); x.strokeStyle = ice ? "#fff" : th.frame; x.lineWidth = 1.5; x.stroke();
    });
    // the middle: a medal (royal), a glowing ring (neon), a snow crystal (ice)
    var m = size / 2;
    if (ice) {
      x.strokeStyle = "#fff"; x.lineWidth = 2;
      for (var j = 0; j < 6; j++) { var an = j * Math.PI / 3; x.beginPath(); x.moveTo(m, m); x.lineTo(m + Math.cos(an) * u * .85, m + Math.sin(an) * u * .85); x.stroke(); }
    } else {
      glow(th.frame, 14); x.beginPath(); x.arc(m, m, u * .62, 0, 7); x.fillStyle = th.bg; x.fill(); x.strokeStyle = th.frame; x.lineWidth = 2; x.stroke(); glow(th.frame, 0);
      star(x, m, m, u * .4, th.star);
    }
    return c;
  }
  function shade(hex, f) {                  // f < 0 darker, f > 0 lighter
    var n = parseInt(hex.slice(1), 16), to = f < 0 ? 0 : 255, q = Math.abs(f);
    return "rgb(" + [n >> 16, (n >> 8) & 255, n & 255].map(function (v) { return Math.round(v + (to - v) * q); }).join(",") + ")";
  }
  // a piece, drawn once per colour: a standing pawn with a gold, light or ice finish
  function sprite(k) {
    if (sprites[k]) return sprites[k];
    var u = size / 15, w = u * 2, c = canvas(w), x = c.getContext("2d"), m = w / 2, col = COL[k], neon = theme === "neon", ice = theme === "ice";
    var rim = neon ? "#fff" : ice ? "#ffffff" : "#f6dc87";
    function fill(a, b) { var g = x.createLinearGradient(m - u * .5, 0, m + u * .5, 0); g.addColorStop(0, shade(col, .55)); g.addColorStop(.45, a || col); g.addColorStop(1, shade(col, b || -.5)); return g; }
    x.fillStyle = "rgba(0,0,0,.42)"; x.beginPath(); x.ellipse(m + u * .08, m + u * .5, u * .5, u * .18, 0, 0, 7); x.fill();
    if (neon) { x.shadowColor = col; x.shadowBlur = 12; }
    // base plate, body, neck ring and head
    x.beginPath(); x.ellipse(m, m + u * .4, u * .46, u * .19, 0, 0, 7); x.fillStyle = fill(); x.fill(); x.strokeStyle = rim; x.lineWidth = Math.max(1, u * .06); x.stroke();
    x.shadowBlur = 0;
    x.beginPath(); x.moveTo(m - u * .34, m + u * .36);
    x.quadraticCurveTo(m - u * .1, m + u * .05, m - u * .14, m - u * .28);
    x.lineTo(m + u * .14, m - u * .28);
    x.quadraticCurveTo(m + u * .1, m + u * .05, m + u * .34, m + u * .36);
    x.quadraticCurveTo(m, m + u * .52, m - u * .34, m + u * .36);
    x.closePath(); x.fillStyle = fill(); x.fill(); x.strokeStyle = shade(col, -.55); x.lineWidth = 1; x.stroke();
    x.beginPath(); x.ellipse(m, m - u * .24, u * .25, u * .09, 0, 0, 7); x.fillStyle = rim; x.fill();
    var g = x.createRadialGradient(m - u * .11, m - u * .58, u * .03, m, m - u * .48, u * .3);
    g.addColorStop(0, "#fff"); g.addColorStop(.28, shade(col, .35)); g.addColorStop(1, shade(col, -.4));
    if (neon) { x.shadowColor = col; x.shadowBlur = 10; }
    x.beginPath(); x.arc(m, m - u * .48, u * .29, 0, 7); x.fillStyle = g; x.fill();
    x.shadowBlur = 0; x.strokeStyle = rim; x.lineWidth = Math.max(1, u * .05); x.stroke();
    return (sprites[k] = c);
  }
  function draw() {
    if (!size || !view) return;
    if (!bg) { bg = board(); sprites = []; }
    var x = el.cv.getContext("2d"), u = size / 15;
    x.drawImage(bg, 0, 0, size, size);
    if (G.phase === "play") {
      var b = BASE[G.turn];
      if (theme === "royal") oct(x, b[0] * u + u * .4, b[1] * u + u * .4, u * 5.2, u * .9); else round(x, b[0] * u + u * .25, b[1] * u + u * .25, u * 5.5, u * 5.5, u * 1.1);
      x.strokeStyle = theme === "ice" ? "#0d3a63" : "#fff"; x.lineWidth = 3; x.shadowColor = COL[G.turn]; x.shadowBlur = 14; x.stroke(); x.stroke(); x.shadowBlur = 0;
    }
    var at = {}, list = [];
    for (var c = 0; c < 4; c++) if (G.p[c]) for (var i = 0; i < 4; i++) {
      var p = view[c][i], q = cellOf(c, i, p), key = q[0] + "," + q[1];
      var t = { c: c, i: i, p: p, x: q[0], y: q[1], key: key };
      (at[key] = at[key] || []).push(t); list.push(t);
    }
    list.sort(function (a, b) { return a.y - b.y; });     // nearer pawns are drawn in front
    list.forEach(function (t) {
      var g = at[t.key], k = g.indexOf(t), s = 1;
      if (g.length > 1) { s = .76; t.x += ((k % 2) - .5) * .44; t.y += (Math.floor(k / 2) - (g.length > 2 ? .5 : 0)) * .34; }
      var w = u * 2.25 * s;
      x.drawImage(sprite(t.c), t.x * u - w / 2, (t.y - .14) * u - w / 2, w, w);
    });
    el.pieces = list;
    if (canDo("move")) movable().forEach(function (t) {
      x.strokeStyle = theme === "ice" ? "#123" : "#fff"; x.lineWidth = 2.5; x.setLineDash([4, 3]);
      x.beginPath(); x.ellipse(t.x * u, (t.y + .3) * u, u * .66, u * .36, 0, 0, 7); x.stroke(); x.setLineDash([]);
    });
  }
  function movable() {
    var d = picked();
    return (el.pieces || []).filter(function (t) { return d && t.c === G.turn && fits(t.c, t.p, d); });
  }
  function tapBoard(e) {
    if (!canDo("move")) return;
    var r = el.cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 15, y = (e.clientY - r.top) / r.height * 15, best = null, bd = 1.3;
    movable().forEach(function (t) { var d = Math.hypot(t.x - x, t.y - .1 - y); if (d < bd) { bd = d; best = t; } });
    if (best) act({ do: "move", i: best.i, d: pickD });
  }

  function confetti(box) {
    for (var i = 0; i < 36; i++) {
      var c = mk("i", "gm-cf");
      c.style.left = Math.random() * 100 + "%"; c.style.background = ["#f3d77f", "#ff5d73", "#52d1ff", "#7ee081", "#fff"][i % 5]; c.style.animationDelay = Math.random() * .7 + "s";
      box.appendChild(c);
      (function (c) { setTimeout(function () { c.remove(); }, 3500); })(c);
    }
  }

  window.TVGames = { init: init, sync: sync };
})();
