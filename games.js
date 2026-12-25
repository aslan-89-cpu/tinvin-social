/* TinVin room games: Ludo (2 to 4 players, everyone else watches) and the lucky wheel.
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
    royal: { col: ["#d62246", "#14995b", "#e9a800", "#2563d9"], bg: "#141007", cell: "#221b0e", line: "rgba(232,199,101,.55)", star: "#f3d77f", yard: "#0c0904", frame: "#d4af37" },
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

  var el = {}, on = false, G = null, WH = null, view = null, evSeen = 0, tid = 0, busy = false, pending, acting = false, lastAct = 0, wheelSeen = 0, poll = 0, size = 0, bg = null, wheelT = 0;

  function uid() { return me ? Number(me.id) : 0; }
  function mine() { return G ? G.p.findIndex(function (x) { return x && x.u === uid(); }) : -1; }
  function isMod() { return isHostMe() || !!roomState.mod; }
  function path() { return "/api/room/" + encodeURIComponent(roomId) + "/game"; }
  function mk(tag, cls, html) { var d = document.createElement(tag); if (cls) d.className = cls; if (html != null) d.innerHTML = html; return d; }
  function btn(label, cls, fn) { var b = mk("button", "gm-b " + (cls || ""), label); b.type = "button"; b.onclick = fn; return b; }

  var CSS = "#gmBtn{position:absolute;right:62px;bottom:6px;width:46px;height:46px;border-radius:50%;border:1px solid var(--ring);background:linear-gradient(135deg,#f3d77f,#d4af37 55%,#8f6a14);font-size:23px;line-height:1;z-index:2;display:none;box-shadow:0 8px 18px -8px rgba(212,175,55,.9)}" +
    "#gmBtn.live::after{content:'';position:absolute;right:0;top:0;width:12px;height:12px;border-radius:50%;background:#2fdc6c;border:2px solid #000}" +
    "#gmBtn.mine{animation:gmShake 1s ease-in-out infinite}@keyframes gmShake{0%,100%{transform:rotate(0)}25%{transform:rotate(-14deg) scale(1.1)}75%{transform:rotate(14deg) scale(1.1)}}" +
    ".gm-wrap{position:fixed!important;inset:0;z-index:45!important;display:none;align-items:flex-end;justify-content:center;background:rgba(0,0,0,.55)}.gm-wrap.open{display:flex}" +
    ".gm-sheet{width:100%;max-width:500px;max-height:96dvh;overflow-y:auto;background:linear-gradient(180deg,#17120a,#08070a);color:#f5f5f5;border:1px solid rgba(212,175,55,.55);border-bottom:0;border-radius:26px 26px 0 0;padding:12px 12px calc(14px + env(safe-area-inset-bottom));text-align:center}" +
    ".gm-top{display:flex;align-items:center;gap:8px;margin-bottom:8px}.gm-top b{flex:1;text-align:start;color:#e6c46e;font-size:16px}" +
    ".gm-b{min-height:36px;padding:0 16px;border-radius:99px;border:1px solid rgba(212,175,55,.5);background:rgba(255,255,255,.07);color:#f5f5f5;font-weight:800;font-size:13px}.gm-b.gold{border:0;background:linear-gradient(135deg,#f3d77f,#d4af37 55%,#8f6a14);color:#1a1405}.gm-b.x{width:36px;padding:0}.gm-b:disabled{opacity:.45}" +
    ".gm-card{display:flex;align-items:center;gap:12px;width:100%;margin:8px 0;padding:14px;border-radius:20px;border:1px solid rgba(212,175,55,.45);color:#fff;text-align:start}.gm-card i{font-style:normal;font-size:40px}.gm-card span{flex:1;min-width:0}.gm-card b{display:block;font-size:16px}.gm-card small{display:block;opacity:.8;font-size:11.5px;line-height:1.4}" +
    ".gm-th{display:flex;gap:6px;justify-content:center;margin-bottom:8px}.gm-th .gm-b{min-height:28px;padding:0 11px;font-size:11px;display:inline-flex;align-items:center;gap:6px}.gm-th .gm-b.on{border-color:#f3d77f;box-shadow:0 0 0 1px #f3d77f inset}.gm-th i{width:13px;height:13px;border-radius:50%;border:1px solid rgba(255,255,255,.5)}" +
    "#gmBoard{display:block;margin:0 auto;border-radius:14px;touch-action:manipulation}" +
    ".gm-ps{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:8px 0;direction:ltr}.gm-p{display:flex;align-items:center;gap:7px;min-width:0;padding:5px 8px;border-radius:14px;border:2px solid transparent;background:rgba(255,255,255,.06);color:#fff;font-weight:800;font-size:12px;overflow:hidden}.gm-p.turn{border-color:var(--c);box-shadow:0 0 14px -2px var(--c)}" +
    ".gm-av{flex:0 0 28px;width:28px;height:28px;border-radius:50%;border:2px solid var(--c);background:var(--c);display:grid;place-items:center;overflow:hidden;font-style:normal;font-size:12px;color:#fff}.gm-av img{width:100%;height:100%;object-fit:cover}.gm-p span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
    ".gm-msg{min-height:20px;margin:6px 0;font-weight:800;font-size:14px;color:#f3d77f}.gm-act{display:flex;gap:10px;align-items:center;justify-content:center;flex-wrap:wrap;min-height:58px}" +
    "#gmDie{width:56px;height:56px;border-radius:14px;border:3px solid var(--c,#d4af37);background:#fff;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr);padding:6px;gap:2px}#gmDie i{border-radius:50%}#gmDie i.on{background:#17120a}#gmDie.go{animation:gmPulse 1s ease-in-out infinite}#gmDie.roll{animation:gmRoll .55s linear}" +
    "@keyframes gmPulse{50%{transform:scale(1.1);box-shadow:0 0 18px var(--c,#d4af37)}}@keyframes gmRoll{to{transform:rotate(720deg)}}" +
    "#gmWheelW{align-items:center;background:radial-gradient(circle at 50% 45%,rgba(70,45,5,.9),rgba(0,0,0,.93));z-index:47!important}.gm-wh{position:relative;text-align:center;color:#fff}" +
    ".gm-ring{position:relative;margin:0 auto;border-radius:50%;padding:9px;background:conic-gradient(#fff2c0,#b8891f,#fff2c0,#b8891f,#fff2c0,#b8891f,#fff2c0);box-shadow:0 0 50px rgba(232,195,106,.55)}.gm-ring canvas{display:block;border-radius:50%;will-change:transform}" +
    ".gm-pin{position:absolute;left:50%;top:-6px;margin-left:-15px;width:30px;height:38px;background:linear-gradient(180deg,#fff4cf,#d4af37);clip-path:polygon(0 0,100% 0,50% 100%);filter:drop-shadow(0 3px 4px rgba(0,0,0,.6));z-index:2}" +
    ".gm-win{min-height:132px;margin-top:14px;display:flex;flex-direction:column;align-items:center;gap:6px}.gm-win .gm-av{--c:#f3d77f;flex:0 0 72px;width:72px;height:72px;font-size:28px;background:#8f6a14;border-width:3px;animation:gmIn .5s cubic-bezier(.2,1.6,.4,1)}.gm-win b{font-size:20px;color:#f3d77f}@keyframes gmIn{from{transform:scale(.1)}}" +
    ".gm-cf{position:fixed;top:-14px;width:8px;height:13px;pointer-events:none;animation:gmFall 2.6s ease-in forwards}@keyframes gmFall{to{transform:translateY(105vh) rotate(700deg)}}";

  function init() {
    if (on) return;
    var host = document.querySelector(".rm-chat-wrap");
    if (!host) return;
    on = true;
    var st = mk("style"); st.textContent = CSS; document.head.appendChild(st);
    el.btn = mk("button", "", "🎲"); el.btn.id = "gmBtn"; el.btn.type = "button"; el.btn.setAttribute("aria-label", "Games"); el.btn.style.display = "block";
    el.btn.onclick = function () { if (G) openLudo(); else openMenu(); };
    host.appendChild(el.btn);
    ["menu", "ludo", "wheel"].forEach(function (k) {
      var w = mk("div", "gm-wrap"); w.setAttribute("translate", "no");
      w.id = k === "wheel" ? "gmWheelW" : "gm_" + k;
      w.onclick = function (e) { if (e.target === w) shut(k); };
      document.body.appendChild(w); el[k] = w;
    });
  }
  function dir() { return (window.I18N && I18N.rtl && I18N.rtl()) ? "rtl" : "ltr"; }
  function shut(k) {
    el[k].classList.remove("open");
    if (k === "ludo") { clearInterval(poll); poll = 0; }
    if (k === "wheel") clearTimeout(wheelT);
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
    card("🎡", T("wheel"), T("wheelSub"), "linear-gradient(135deg,rgba(143,106,20,.6),rgba(150,40,160,.4))", isMod() ? T("spin") : "", function () { shut("menu"); act({ do: "spin" }); });
    if (!isMod()) s.appendChild(mk("div", "gm-msg", T("wait")));
    el.menu.innerHTML = ""; el.menu.appendChild(s); el.menu.classList.add("open");
  }

  async function act(body, then) {
    if (acting) return;
    acting = true;
    try {
      var r = await apiReq(path(), { method: "POST", body: JSON.stringify(body) });
      lastAct = Date.now();
      if (body.do === "spin") showWheel(r.wheel);
      else { take(r.game); if (then && G) then(); }
    } catch (e) { notify(E(e.message)); refresh(); }
    finally { acting = false; paint(); }
  }
  async function refresh() {
    var t0 = Date.now();
    try { var r = await apiReq(path()); sync(r.game, r.wheel, t0); } catch (e) {}
  }

  // ---------- news from the server ----------
  function sync(game, wheel, startedAt) {
    if (!on) return;
    if (wheel && wheel.id !== wheelSeen) { if (wheel.age < 15) showWheel(wheel); else wheelSeen = wheel.id; }
    if (startedAt && startedAt < lastAct) return;       // an answer to a question asked before my last tap
    take(game || null);
  }
  function take(g) {
    if (g && G && g.tid === G.tid && (g.ev ? g.ev.n : 0) < (G.ev ? G.ev.n : 0)) return;
    var had = !!G, wasMine = G && G.phase === "play" && G.turn === mine();
    G = g;
    el.btn.classList.toggle("live", !!g);
    var myTurn = !!(g && g.phase === "play" && mine() >= 0 && g.turn === mine());
    el.btn.classList.toggle("mine", myTurn);
    if (g && !had && !el.ludo.classList.contains("open") && mine() < 0) notify(T("tableOpen"));
    if (myTurn && !wasMine && !el.ludo.classList.contains("open") && !el.wheel.classList.contains("open")) openLudo();
    if (!g) { shut("ludo"); view = null; tid = 0; return; }
    paint();
  }

  // ---------- Ludo ----------
  function openLudo() {
    if (!G) return;
    el.menu.classList.remove("open");
    if (!el.ludo.firstChild || el.ludo.dataset.lang !== lang + dir()) buildLudo();
    el.ludo.classList.add("open");
    var s = Math.floor(Math.min(window.innerWidth - 26, window.innerHeight - 336, 440));
    s = Math.max(220, s);
    if (s !== size) { size = s; bg = null; var r = Math.min(2, window.devicePixelRatio || 1); el.cv.width = el.cv.height = Math.round(s * r); el.cv.style.width = el.cv.style.height = s + "px"; el.cv.getContext("2d").setTransform(r, 0, 0, r, 0, 0); }
    if (!poll) poll = setInterval(function () { if (!acting && !document.hidden) refresh(); }, 1300);
    paint();
  }
  function buildLudo() {
    el.ludo.dataset.lang = lang + dir(); size = 0;
    el.ludo.innerHTML = "";
    var s = mk("div", "gm-sheet"); s.dir = dir();
    var top = mk("div", "gm-top", "<b>🎲 " + T("ludo") + "</b>");
    el.end = btn(T("closeGame"), "", function () { rmSure(T("closeAsk"), T("yes")).then(function (ok) { if (ok) act({ do: "close" }); }); });
    top.appendChild(el.end); top.appendChild(btn("▾", "x", function () { shut("ludo"); })); s.appendChild(top);
    el.th = mk("div", "gm-th");
    Object.keys(THEMES).forEach(function (k) {
      var b = btn('<i style="background:linear-gradient(135deg,' + THEMES[k].bg + " 45%," + THEMES[k].frame + ')"></i>' + T(k), k === theme ? "on" : "", function () {
        theme = k; COL = THEMES[k].col; bg = null; sprites = [];
        try { localStorage.setItem("tvs_ludo_theme", k); } catch (e) {}
        [].forEach.call(el.th.children, function (c) { c.classList.toggle("on", c === b); });
        if (!busy) { draw(); controls(); }
      });
      el.th.appendChild(b);
    });
    s.appendChild(el.th);
    el.cv = mk("canvas"); el.cv.id = "gmBoard"; el.cv.onclick = tapBoard; s.appendChild(el.cv);
    el.ps = mk("div", "gm-ps"); s.appendChild(el.ps);
    el.msg = mk("div", "gm-msg"); s.appendChild(el.msg);
    el.act = mk("div", "gm-act"); s.appendChild(el.act);
    el.die = mk("button"); el.die.id = "gmDie"; el.die.type = "button"; el.die.setAttribute("aria-label", "Dice");
    for (var i = 0; i < 9; i++) el.die.appendChild(mk("i"));
    el.die.onclick = function () { if (canDo("roll")) act({ do: "roll" }); };
    el.ludo.appendChild(s);
  }
  function pips(d) {
    var P = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]][d || 0];
    [].forEach.call(el.die.children, function (c, i) { c.className = P.indexOf(i) >= 0 ? "on" : ""; });
  }
  function canDo(k) { return !busy && !acting && G && G.phase === "play" && G.need === k && G.turn === mine(); }
  function copy(tk) { return tk.map(function (a) { return a.slice(); }); }

  // show what happened since the last picture (dice spin, then the piece walking), then the new state
  function paint() {
    if (!G || !el.ludo.classList.contains("open") || busy) return;
    var ev = G.ev, fresh = G.tid !== tid;
    if (fresh) { tid = G.tid; view = copy(G.tk); evSeen = ev ? ev.n : 0; }
    else if (ev && ev.n !== evSeen) {
      var one = ev.n === evSeen + 1;
      evSeen = ev.n;
      if (one && ev.d) return play(ev);
    }
    view = copy(G.tk);
    draw(); controls();
  }
  function wait(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  async function play(ev) {
    busy = true;
    var me0 = tid;
    try {
      controls(ev);
      if (ev.k !== "move" || ev.rolled) {
        el.die.className = ""; void el.die.offsetWidth; el.die.className = "roll";
        for (var i = 0; i < 6; i++) { pips(1 + Math.floor(Math.random() * 6)); await wait(85); }
        el.die.className = ""; pips(ev.d);
        await wait(350);
      }
      if (ev.k === "move" && view && me0 === tid) {
        var p = ev.from;
        while (p < ev.to) { p = p < 0 ? 0 : p + 1; view[ev.c][ev.i] = p; draw(); await wait(130); }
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
    el.ps.innerHTML = "";
    [0, 1, 3, 2].forEach(function (c) {          // same places as on the board
      var p = g.p[c], d = mk("button", "gm-p" + (g.phase === "play" && g.turn === c ? " turn" : ""));
      d.type = "button"; d.style.setProperty("--c", COL[c]);
      var av = p && p.av ? '<img src="' + API + "/img/" + esc(p.av) + '" alt="">' : esc(p ? p.n.slice(0, 1).toUpperCase() : "+");
      d.innerHTML = '<i class="gm-av">' + av + "</i><span>" + esc(p ? p.n : (g.phase === "lobby" ? T("sit") : "—")) + "</span>";
      d.onclick = function () { if (g.phase === "lobby" && !p) act({ do: "sit", c: c }); };
      el.ps.appendChild(d);
    });
    var cur = g.p[g.turn], msg = "", a = el.act;
    a.innerHTML = "";
    if (g.phase === "lobby") {
      var n = g.p.filter(Boolean).length;
      msg = n < 2 ? T("need2") : "";
      if (seat >= 0 || isMod()) { var b = btn(T("start"), "gold", function () { act({ do: "start" }); }); b.disabled = n < 2; a.appendChild(b); }
      if (seat >= 0) a.appendChild(btn(T("stand"), "", function () { act({ do: "stand" }); }));
    } else {
      el.die.style.setProperty("--c", COL[g.turn]);
      a.appendChild(el.die);
      if (!busy) pips(g.die || 6);
      el.die.className = canDo("roll") ? "go" : "";
      if (g.phase === "over") {
        msg = g.p[g.win] ? "🏆 " + T("wins", g.p[g.win].n) : "";
        el.die.style.display = "none";
        if (seat >= 0 || isMod()) a.appendChild(btn(T("again"), "gold", function () { act({ do: "again" }); }));
      } else {
        el.die.style.display = "";
        if (ev && ev.k === "three" && g.p[ev.c]) msg = T("three", g.p[ev.c].n);
        else if (g.ev && g.ev.k === "out") msg = T("out", g.ev.u);
        else if (g.turn === seat) msg = g.need === "move" ? T("pick") : T("yourRoll");
        else if (cur) msg = T("turnOf", cur.n) + (seat < 0 ? " · " + T("watch") : "");
        if (seat >= 0) a.appendChild(btn(T("stand"), "", function () { rmSure(T("stand") + "?", T("yes")).then(function (ok) { if (ok) act({ do: "stand" }); }); }));
      }
    }
    el.msg.textContent = msg;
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
  function board() {                        // drawn once for each look, then only copied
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
    round(x, 1.5, 1.5, size - 3, size - 3, 12); glow(th.frame, 10); x.strokeStyle = th.frame; x.lineWidth = 3; x.stroke(); glow(th.frame, 0);
    return c;
  }
  function shade(hex, f) {                  // f < 0 darker, f > 0 lighter
    var n = parseInt(hex.slice(1), 16), to = f < 0 ? 0 : 255, q = Math.abs(f);
    return "rgb(" + [n >> 16, (n >> 8) & 255, n & 255].map(function (v) { return Math.round(v + (to - v) * q); }).join(",") + ")";
  }
  // a piece, drawn once per colour: a jewel with a gold rim, a ring of light, or a cut crystal
  function sprite(k) {
    if (sprites[k]) return sprites[k];
    var u = size / 15, w = u * 1.5, c = canvas(w), x = c.getContext("2d"), m = w / 2, r = u * .42, col = COL[k];
    var g = x.createRadialGradient(m - r * .35, m - r * .45, r * .1, m, m, r);
    g.addColorStop(0, shade(col, .65)); g.addColorStop(.55, col); g.addColorStop(1, shade(col, -.45));
    x.fillStyle = "rgba(0,0,0,.35)"; x.beginPath(); x.ellipse(m, m + r * .75, r, r * .42, 0, 0, 7); x.fill();
    if (theme === "neon") {
      x.shadowColor = col; x.shadowBlur = 10; x.fillStyle = col; x.beginPath(); x.arc(m, m, r, 0, 7); x.fill();
      x.shadowBlur = 0; x.fillStyle = "#0b0b20"; x.beginPath(); x.arc(m, m, r * .62, 0, 7); x.fill();
      x.fillStyle = "#fff"; x.beginPath(); x.arc(m, m, r * .24, 0, 7); x.fill();
    } else if (theme === "ice") {
      x.beginPath(); for (var i = 0; i < 6; i++) { var a = -Math.PI / 2 + i * Math.PI / 3; x[i ? "lineTo" : "moveTo"](m + Math.cos(a) * r * 1.12, m + Math.sin(a) * r * 1.12); }
      x.closePath(); x.fillStyle = g; x.fill(); x.strokeStyle = "#fff"; x.lineWidth = Math.max(1.5, u * .09); x.stroke();
      x.fillStyle = "rgba(255,255,255,.55)"; x.beginPath(); x.moveTo(m, m - r * 1.05); x.lineTo(m - r * .9, m - r * .5); x.lineTo(m, m); x.closePath(); x.fill();
    } else {
      x.fillStyle = "#e8c765"; x.beginPath(); x.arc(m, m, r * 1.1, 0, 7); x.fill();
      x.fillStyle = g; x.beginPath(); x.arc(m, m, r * .86, 0, 7); x.fill();
      star(x, m, m, r * .45, "rgba(255,244,207,.95)");
    }
    return (sprites[k] = c);
  }
  function draw() {
    if (!size || !view) return;
    if (!bg) { bg = board(); sprites = []; }
    var x = el.cv.getContext("2d"), u = size / 15;
    x.drawImage(bg, 0, 0, size, size);
    var at = {}, list = [];
    for (var c = 0; c < 4; c++) if (G.p[c]) for (var i = 0; i < 4; i++) {
      var p = view[c][i], q = cellOf(c, i, p), key = q[0] + "," + q[1];
      var t = { c: c, i: i, p: p, x: q[0], y: q[1], key: key };
      (at[key] = at[key] || []).push(t); list.push(t);
    }
    list.forEach(function (t) {
      var g = at[t.key], k = g.indexOf(t), s = 1;
      if (g.length > 1) { s = .74; t.x += ((k % 2) - .5) * .42; t.y += (Math.floor(k / 2) - (g.length > 2 ? .5 : 0)) * .36; }
      var w = u * 1.5 * s;
      x.drawImage(sprite(t.c), t.x * u - w / 2, (t.y - .08) * u - w / 2, w, w);
    });
    el.pieces = list;
    if (canDo("move")) movable().forEach(function (t) {
      x.strokeStyle = theme === "ice" ? "#123" : "#fff"; x.lineWidth = 2.5; x.setLineDash([4, 3]);
      x.beginPath(); x.arc(t.x * u, (t.y - .08) * u, u * .64, 0, 7); x.stroke(); x.setLineDash([]);
    });
  }
  function movable() {
    var d = G.die;
    return (el.pieces || []).filter(function (t) {
      return t.c === G.turn && t.p !== 56 && !(t.p < 0 && d !== 6) && !(t.p >= 0 && t.p + d > 56);
    });
  }
  function tapBoard(e) {
    if (!canDo("move")) return;
    var r = el.cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * 15, y = (e.clientY - r.top) / r.height * 15, best = null, bd = 1.3;
    movable().forEach(function (t) { var d = Math.hypot(t.x - x, t.y - y); if (d < bd) { bd = d; best = t; } });
    if (best) act({ do: "move", i: best.i });
  }

  // ---------- lucky wheel ----------
  var TINT = ["#c1121f", "#1d3557", "#b8860b", "#1b7f4b", "#7b2cbf", "#d35400"];
  function showWheel(w) {
    if (!w || w.id === wheelSeen) return;
    wheelSeen = w.id;
    clearTimeout(wheelT);
    el.menu.classList.remove("open");
    var box = mk("div", "gm-wh"); box.dir = dir();
    var S = Math.floor(Math.max(240, Math.min(window.innerWidth - 50, window.innerHeight - 290, 380)));
    var ring = mk("div", "gm-ring"); ring.style.width = ring.style.height = S + 18 + "px"; ring.appendChild(mk("i", "gm-pin"));
    var cv = mk("canvas"), r = Math.min(2, window.devicePixelRatio || 1);
    cv.width = cv.height = Math.round(S * r); cv.style.width = cv.style.height = S + "px"; ring.appendChild(cv);
    var win = mk("div", "gm-win");
    var close = btn(T("close"), "", function () { shut("wheel"); });
    box.appendChild(mk("div", "gm-msg", "🎡 " + T("wheel"))); box.appendChild(ring); box.appendChild(win); box.appendChild(close);
    el.wheel.innerHTML = ""; el.wheel.appendChild(box); el.wheel.classList.add("open");

    var x = cv.getContext("2d"), n = w.names.length, a = Math.PI * 2 / n, m = S / 2;
    x.scale(r, r);
    w.names.forEach(function (p, i) {
      var from = -Math.PI / 2 + i * a;
      x.beginPath(); x.moveTo(m, m); x.arc(m, m, m, from, from + a); x.closePath();
      x.fillStyle = TINT[(i === n - 1 && n % TINT.length === 1) ? 2 : i % TINT.length]; x.fill();
      x.strokeStyle = "rgba(255,230,150,.8)"; x.lineWidth = 1.5; x.stroke();
      x.save(); x.translate(m, m); x.rotate(from + a / 2);
      x.fillStyle = "#fff"; x.font = "800 " + (n > 8 ? 12 : 14) + "px system-ui,sans-serif"; x.textAlign = "right"; x.textBaseline = "middle"; x.direction = "ltr";
      var name = p.n.length > 11 ? p.n.slice(0, 10) + "…" : p.n;
      x.fillText(name, m - 12, 0, m * .66);
      x.restore();
    });
    x.fillStyle = "#f3d77f"; x.beginPath(); x.arc(m, m, m * .17, 0, 7); x.fill();
    star(x, m, m, m * .12, "#8f6a14");

    var jitter = ((w.id % 97) / 97 - .5) * .7;
    var end = 360 * 7 - (w.win + .5 + jitter) * (360 / n);
    var left = Math.max(0, 5.6 - (w.age || 0));       // a phone that heard late spins shorter
    cv.style.transform = "rotate(0deg)";
    void cv.offsetWidth;
    cv.style.transition = "transform " + left + "s cubic-bezier(.12,.62,.08,1)";
    cv.style.transform = "rotate(" + end + "deg)";
    wheelT = setTimeout(function () {
      var p = w.names[w.win];
      var av = p.av ? '<img src="' + API + "/img/" + esc(p.av) + '" alt="">' : esc(p.n.slice(0, 1).toUpperCase());
      win.innerHTML = '<i class="gm-av">' + av + "</i><b>@" + esc(p.n) + "</b><span>✨ " + esc(p.u === uid() ? T("you") : T("lucky")) + " ✨</span>";
      for (var i = 0; i < 36; i++) {
        var c = mk("i", "gm-cf");
        c.style.left = Math.random() * 100 + "%"; c.style.background = ["#f3d77f", "#ff5d73", "#52d1ff", "#7ee081", "#fff"][i % 5]; c.style.animationDelay = Math.random() * .7 + "s";
        el.wheel.appendChild(c);
      }
      if (isMod()) box.insertBefore(btn(T("spin"), "gold", function () { act({ do: "spin" }); }), close);
      wheelT = setTimeout(function () { shut("wheel"); if (G && G.phase === "play" && G.turn === mine()) openLudo(); }, isMod() ? 14000 : 7000);
    }, left * 1000 + 150);
  }

  window.TVGames = { init: init, sync: sync };
})();
