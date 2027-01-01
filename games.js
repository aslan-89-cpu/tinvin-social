/* TinVin room games: Ludo and Dominoes (2 to 4 players, everyone else watches).
   The server rolls the dice and deals the tiles; this file only draws. Loaded by room.html. */
(function () {
  "use strict";

  var L = {"en": {"games": "Games", "ludo": "Ludo", "domino": "Domino", "ludoSub": "2 to 4 players, everyone else watches", "dominoSub": "Draw, Block and All Fives, 2 to 4 players", "open": "Open a table", "enter": "Open", "busyTable": "Another game is open", "wait": "Waiting for the host or an admin", "sit": "Sit", "stand": "Stand up", "start": "Start", "need2": "At least 2 players are needed", "yourRoll": "Your turn, roll the dice", "pick": "Pick a piece", "turnOf": "{n}'s turn", "watch": "You are watching", "wins": "{n} wins!", "again": "Play again", "closeGame": "Close the game", "closeAsk": "Close the game for everyone?", "three": "{n} rolled a third 6 and lost the turn", "out": "{n} is out of the game", "tableOpen": "A game table is open 🎲", "close": "Close", "yes": "Yes", "royal": "Royal", "neon": "Neon", "ice": "Crystal", "v_draw": "Draw", "v_block": "Block", "v_fives": "All Fives", "v_drawInfo": "No tile fits? Draw from the pile", "v_blockInfo": "No tile fits? Your turn passes", "v_fivesInfo": "Score when the ends add up to 5, 10, 15…", "draw": "Draw", "yourTile": "Your turn, pick a tile", "pickEnd": "Tap the end to play on", "mustDraw": "No tile fits, draw", "passes": "{n} passed", "handWin": "{n} wins the hand", "blocked": "The line is blocked", "next": "Next hand", "prize": "🪙 +{n} coins for the winner", "gift": "Gift", "chat": "Chat"}, "ckb": {"games": "یارییەکان", "ludo": "لودۆ", "domino": "دۆمینە", "ludoSub": "٢ تا ٤ کەس یاری دەکەن، ئەوانی تر تەماشا دەکەن", "dominoSub": "Draw و Block و All Fives، ٢ تا ٤ کەس", "open": "کردنەوەی مێز", "enter": "چوونە ناو", "busyTable": "یارییەکی تر کراوەیە", "wait": "چاوەڕێی خاوەن ژوور یان ئەدمین بە", "sit": "دانیشە", "stand": "هەستە", "start": "دەستپێکردن", "need2": "بە لایەنی کەمەوە ٢ یاریزان پێویستە", "yourRoll": "نۆرەی تۆیە، زار هەڵبدە", "pick": "پارچەیەک هەڵبژێرە", "turnOf": "نۆرەی {n}", "watch": "تەماشا دەکەیت", "wins": "{n} بردییەوە!", "again": "دووبارە", "closeGame": "داخستنی یاری", "closeAsk": "دڵنیایت یارییەکە دابخەیت؟", "three": "{n} ٦ی سێیەمی هێنا، نۆرەکەی ڕۆیشت", "out": "{n} لە یاری دەرچوو", "tableOpen": "مێزی یاری کرایەوە 🎲", "close": "داخستن", "yes": "بەڵێ", "royal": "شاهانە", "neon": "نیۆن", "ice": "کریستاڵ", "v_draw": "Draw", "v_block": "Block", "v_fives": "All Fives", "v_drawInfo": "پارچەت نەگونجا؟ لە کۆگاکە ڕابکێشە", "v_blockInfo": "پارچەت نەگونجا؟ نۆرەکەت دەڕوات", "v_fivesInfo": "کۆی سەرەکان بوو بە ٥، ١٠، ١٥… خاڵ وەردەگریت", "draw": "ڕاکێشان", "yourTile": "نۆرەی تۆیە، پارچەیەک هەڵبژێرە", "pickEnd": "ئەو سەرە دابگرە کە دەتەوێت", "mustDraw": "هیچ پارچەیەک ناگونجێت، ڕابکێشە", "passes": "{n} تێپەڕی", "handWin": "{n} ئەم دەستەی بردەوە", "blocked": "یارییەکە داخرا", "next": "دەستی داهاتوو", "prize": "🪙 +{n} کۆین بۆ براوە", "gift": "دیاری", "chat": "چات"}, "ar": {"games": "الألعاب", "ludo": "لودو", "domino": "دومينو", "ludoSub": "من ٢ إلى ٤ لاعبين والبقية يشاهدون", "dominoSub": "سحب وإغلاق وخمسات، من ٢ إلى ٤", "open": "فتح طاولة", "enter": "دخول", "busyTable": "هناك لعبة أخرى مفتوحة", "wait": "انتظر صاحب الغرفة أو المشرف", "sit": "اجلس", "stand": "قم", "start": "ابدأ", "need2": "يلزم لاعبان على الأقل", "yourRoll": "دورك، ارمِ النرد", "pick": "اختر قطعة", "turnOf": "دور {n}", "watch": "أنت تشاهد", "wins": "فاز {n}!", "again": "مرة أخرى", "closeGame": "إغلاق اللعبة", "closeAsk": "هل تريد إغلاق اللعبة؟", "three": "{n} رمى ٦ ثلاث مرات، ضاع دوره", "out": "خرج {n} من اللعبة", "tableOpen": "فُتحت طاولة لعب 🎲", "close": "إغلاق", "yes": "نعم", "royal": "ملكي", "neon": "نيون", "ice": "كريستال", "v_draw": "سحب", "v_block": "إغلاق", "v_fives": "الخمسات", "v_drawInfo": "لا توجد قطعة مناسبة؟ اسحب", "v_blockInfo": "لا توجد قطعة مناسبة؟ يمر دورك", "v_fivesInfo": "سجّل عندما يكون مجموع الطرفين ٥ أو ١٠ أو ١٥…", "draw": "اسحب", "yourTile": "دورك، اختر قطعة", "pickEnd": "اضغط على الطرف", "mustDraw": "لا توجد قطعة، اسحب", "passes": "{n} مرّر", "handWin": "{n} فاز بالجولة", "blocked": "اللعبة مغلقة", "next": "الجولة التالية", "prize": "🪙 +{n} عملة للفائز", "gift": "هدية", "chat": "دردشة"}, "kmr": {"games": "Lîstik", "ludo": "Ludo", "domino": "Domîno", "ludoSub": "2 heta 4 kes dilîzin, yên din temaşe dikin", "dominoSub": "Draw, Block û All Fives, 2 heta 4 kes", "open": "Maseyekê veke", "enter": "Têkeve", "busyTable": "Lîstikeke din vekirî ye", "wait": "Li benda xwediyê odeyê an admîn bimîne", "sit": "Rûne", "stand": "Rabe", "start": "Dest pê bike", "need2": "Herî kêm 2 lîstikvan divên", "yourRoll": "Dora te ye, zar bavêje", "pick": "Kevirekî hilbijêre", "turnOf": "Dora {n}", "watch": "Tu temaşe dikî", "wins": "{n} bi ser ket!", "again": "Dîsa", "closeGame": "Lîstikê bigire", "closeAsk": "Lîstik were girtin?", "three": "{n} sê caran 6 anî, dora wî çû", "out": "{n} ji lîstikê derket", "tableOpen": "Maseya lîstikê vebû 🎲", "close": "Bigire", "yes": "Erê", "royal": "Şahane", "neon": "Neon", "ice": "Krîstal", "v_draw": "Draw", "v_block": "Block", "v_fives": "All Fives", "v_drawInfo": "Kevir li hev nayê? Ji komê bikişîne", "v_blockInfo": "Kevir li hev nayê? Dora te derbas dibe", "v_fivesInfo": "Dema serî bibin 5, 10, 15… xal distînî", "draw": "Bikişîne", "yourTile": "Dora te ye, kevirekî hilbijêre", "pickEnd": "Serê ku dixwazî bitikîne", "mustDraw": "Kevir li hev nayê, bikişîne", "passes": "{n} derbas kir", "handWin": "{n} ev dest bir", "blocked": "Rê hat girtin", "next": "Destê din", "prize": "🪙 +{n} coin ji bo serketî", "gift": "Diyarî", "chat": "Sohbet"}};
  var ERR = {
    ckb: { "Only the host or an admin can do this.": "تەنها خاوەن ژوور یان ئەدمین دەتوانێت.", "This place is taken.": "ئەم شوێنە گیراوە.", "The game already started.": "یارییەکە دەستی پێکردووە.", "There is no game now.": "ئێستا هیچ یارییەک نییە.", "It is not your turn.": "نۆرەی تۆ نییە.", "That piece can't move.": "ئەو پارچەیە ناجوڵێت.", "Sit down to play first.": "سەرەتا دانیشە بۆ یاریکردن.", "At least 2 players are needed.": "بە لایەنی کەمەوە ٢ یاریزان پێویستە.", "The connection is slow. Trying again…": "هێڵ خاوە، دووبارە هەوڵ دەدرێتەوە…" }
  };
  var lang = (window.I18N && I18N.lang) || "en";
  function T(k, n) {
    var l = L[(window.I18N && I18N.lang) || lang] || L.en;
    var s = l[k] || L.en[k] || k;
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
  try { if (THEMES[localStorage.getItem("tvs_game_look")]) theme = localStorage.getItem("tvs_game_look"); } catch (e) {}
  var COL = THEMES[theme].col, sprites = [];
  var TRACK = [[1,6],[2,6],[3,6],[4,6],[5,6],[6,5],[6,4],[6,3],[6,2],[6,1],[6,0],[7,0],[8,0],[8,1],[8,2],[8,3],[8,4],[8,5],[9,6],[10,6],[11,6],[12,6],[13,6],[14,6],[14,7],[14,8],[13,8],[12,8],[11,8],[10,8],[9,8],[8,9],[8,10],[8,11],[8,12],[8,13],[8,14],[7,14],[6,14],[6,13],[6,12],[6,11],[6,10],[6,9],[5,8],[4,8],[3,8],[2,8],[1,8],[0,8],[0,7],[0,6]];
  var START = [0, 13, 26, 39], STAR = [8, 21, 34, 47];
  var LANE = [[1, 7, 1, 0], [7, 1, 0, 1], [13, 7, -1, 0], [7, 13, 0, -1]];      // first cell and direction of each home lane
  var BASE = [[0, 0], [9, 0], [9, 9], [0, 9]];
  var HOME = [[6.5, 7.5], [7.5, 6.5], [8.5, 7.5], [7.5, 8.5]];
  var BOUT = [[2, 2], [4, 2], [2, 4], [4, 4]];

  var el = {}, on = false, G = null, view = null, evSeen = 0, tid = 0, busy = false, pending, acting = false, lastAct = 0, poll = 0, size = 0, bg = null, server = 1, pickD = 0, turnEnd = 0, clock = 0, sel = null, sizeH = 0, seen = {};

  function uid() { return me ? Number(me.id) : 0; }
  function mine() { return G ? G.p.findIndex(function (x) { return x && x.u === uid(); }) : -1; }
  function isMod() { return isHostMe() || !!roomState.mod; }
  function path() { return "/api/room/" + encodeURIComponent(roomId) + "/game"; }
  function mk(tag, cls, html) { var d = document.createElement(tag); if (cls) d.className = cls; if (html != null) d.innerHTML = html; return d; }
  function btn(label, cls, fn) { var b = mk("button", "gm-b " + (cls || ""), label); b.type = "button"; b.onclick = fn; return b; }

  var BTN_ART = '<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="gmG" x1="0" y1="0" x2=".4" y2="1"><stop offset="0" stop-color="#fffbe0"/><stop offset=".35" stop-color="#f1cf6b"/><stop offset=".65" stop-color="#b8861c"/><stop offset="1" stop-color="#f6dc86"/></linearGradient><radialGradient id="gmR" cx=".4" cy=".2" r=".95"><stop offset="0" stop-color="#ff5c86"/><stop offset=".45" stop-color="#c01646"/><stop offset="1" stop-color="#4d0520"/></radialGradient><radialGradient id="gmH"><stop offset="0" stop-color="#ffe9a0" stop-opacity=".85"/><stop offset="1" stop-color="#ffe9a0" stop-opacity="0"/></radialGradient><clipPath id="gmC"><path d="M20 28C23 26 27 27 30 28.5H34C37 27 41 26 44 28C54 29 58 38 60 48C61.5 56 58 61 53 61C48 61 45.5 54 40 52.5H24C18.5 54 16 61 11 61C6 61 2.5 56 4 48C6 38 10 29 20 28Z"/></clipPath></defs><circle class="halo" cx="32" cy="40" r="25" fill="url(#gmH)" opacity=".5"/><g class="rays" fill="url(#gmH)"><path d="M32 38L57.9 35.7L57.9 40.3z"/><path d="M32 38L55.6 48.9L53.3 53.0z"/><path d="M32 38L47.0 59.3L42.9 61.6z"/><path d="M32 38L34.3 63.9L29.7 63.9z"/><path d="M32 38L21.1 61.6L17.0 59.3z"/><path d="M32 38L10.7 53.0L8.4 48.9z"/><path d="M32 38L6.1 40.3L6.1 35.7z"/><path d="M32 38L8.4 27.1L10.7 23.0z"/><path d="M32 38L17.0 16.7L21.1 14.4z"/><path d="M32 38L29.7 12.1L34.3 12.1z"/><path d="M32 38L42.9 14.4L47.0 16.7z"/><path d="M32 38L53.3 23.0L55.6 27.1z"/></g><g class="d1"><path d="M17.0 5.0L26.5 10.5L17.0 16.0L7.5 10.5z" fill="#fffdf6" stroke="url(#gmG)" stroke-width="1.1" stroke-linejoin="round"/><path d="M7.5 10.5L17.0 16.0L17.0 27.0L7.5 21.5z" fill="#eadfc2" stroke="url(#gmG)" stroke-width="1.1" stroke-linejoin="round"/><path d="M17.0 16.0L26.5 10.5L26.5 21.5L17.0 27.0z" fill="#cdbb8c" stroke="url(#gmG)" stroke-width="1.1" stroke-linejoin="round"/><circle cx="17.0" cy="7.8" r="1.32" fill="#a4133c"/><circle cx="21.8" cy="10.5" r="1.32" fill="#a4133c"/><circle cx="17.0" cy="10.5" r="1.32" fill="#a4133c"/><circle cx="12.2" cy="10.5" r="1.32" fill="#a4133c"/><circle cx="17.0" cy="13.2" r="1.32" fill="#a4133c"/><circle cx="9.9" cy="14.6" r="1.32" fill="#a4133c"/><circle cx="12.2" cy="18.8" r="1.32" fill="#a4133c"/><circle cx="14.6" cy="22.9" r="1.32" fill="#a4133c"/><circle cx="19.6" cy="17.5" r="1.32" fill="#a4133c"/><circle cx="24.0" cy="20.0" r="1.32" fill="#a4133c"/></g><g class="d2"><path d="M47.0 4.0L55.7 9.0L47.0 14.0L38.3 9.0z" fill="#fffdf6" stroke="url(#gmG)" stroke-width="1.1" stroke-linejoin="round"/><path d="M38.3 9.0L47.0 14.0L47.0 24.0L38.3 19.0z" fill="#eadfc2" stroke="url(#gmG)" stroke-width="1.1" stroke-linejoin="round"/><path d="M47.0 14.0L55.7 9.0L55.7 19.0L47.0 24.0z" fill="#cdbb8c" stroke="url(#gmG)" stroke-width="1.1" stroke-linejoin="round"/><circle cx="47.0" cy="6.5" r="1.20" fill="#a4133c"/><circle cx="47.0" cy="9.0" r="1.20" fill="#a4133c"/><circle cx="47.0" cy="11.5" r="1.20" fill="#a4133c"/><circle cx="42.7" cy="16.5" r="1.20" fill="#a4133c"/><circle cx="49.2" cy="15.2" r="1.20" fill="#a4133c"/><circle cx="53.5" cy="12.8" r="1.20" fill="#a4133c"/><circle cx="51.3" cy="16.5" r="1.20" fill="#a4133c"/><circle cx="49.2" cy="20.2" r="1.20" fill="#a4133c"/><circle cx="53.5" cy="17.8" r="1.20" fill="#a4133c"/></g><g class="gp"><path d="M20 28C23 26 27 27 30 28.5H34C37 27 41 26 44 28C54 29 58 38 60 48C61.5 56 58 61 53 61C48 61 45.5 54 40 52.5H24C18.5 54 16 61 11 61C6 61 2.5 56 4 48C6 38 10 29 20 28Z" transform="translate(0 2.6)" fill="#6b4a0c"/><path d="M20 28C23 26 27 27 30 28.5H34C37 27 41 26 44 28C54 29 58 38 60 48C61.5 56 58 61 53 61C48 61 45.5 54 40 52.5H24C18.5 54 16 61 11 61C6 61 2.5 56 4 48C6 38 10 29 20 28Z" fill="url(#gmR)" stroke="url(#gmG)" stroke-width="3.4" stroke-linejoin="round"/><path d="M20 28C23 26 27 27 30 28.5H34C37 27 41 26 44 28C54 29 58 38 60 48C61.5 56 58 61 53 61C48 61 45.5 54 40 52.5H24C18.5 54 16 61 11 61C6 61 2.5 56 4 48C6 38 10 29 20 28Z" fill="none" stroke="#ffe9a0" stroke-opacity=".7" stroke-width=".6" transform="translate(32 44) scale(.86 .8) translate(-32 -44)"/><g clip-path="url(#gmC)"><ellipse cx="32" cy="27" rx="27" ry="8" fill="#fff" opacity=".22"/><rect class="shine" x="-14" y="16" width="9" height="56" fill="#fff" opacity=".5" transform="rotate(20 0 40)"/></g><path d="M14.2 35.5h4.6v4.2H23v4.6h-4.2v4.2h-4.6v-4.2H10v-4.6h4.2z" fill="url(#gmG)" stroke="#6b4a0c" stroke-width=".7" stroke-linejoin="round"/><circle cx="48" cy="35.5" r="4" fill="url(#gmG)"/><circle cx="48" cy="35.5" r="3" fill="#0b5e8a"/><circle class="gem" cx="48" cy="35.5" r="2.16" fill="#5fd0ff"/><circle cx="47.1" cy="34.45" r="0.8400000000000001" fill="#fff" opacity=".95"/><circle cx="54" cy="41.5" r="4" fill="url(#gmG)"/><circle cx="54" cy="41.5" r="3" fill="#0d6b3d"/><circle class="gem" cx="54" cy="41.5" r="2.16" fill="#43e08a"/><circle cx="53.1" cy="40.45" r="0.8400000000000001" fill="#fff" opacity=".95"/><circle cx="48" cy="47.5" r="4" fill="url(#gmG)"/><circle cx="48" cy="47.5" r="3" fill="#9a6a00"/><circle class="gem" cx="48" cy="47.5" r="2.16" fill="#ffd23f"/><circle cx="47.1" cy="46.45" r="0.8400000000000001" fill="#fff" opacity=".95"/><circle cx="42" cy="41.5" r="4" fill="url(#gmG)"/><circle cx="42" cy="41.5" r="3" fill="#8d8d9a"/><circle class="gem" cx="42" cy="41.5" r="2.16" fill="#fff"/><circle cx="41.1" cy="40.45" r="0.8400000000000001" fill="#fff" opacity=".95"/><g class="crown"><path d="M26 44.5l-1.8-9 4.6 3.4 3.2-6 3.2 6 4.6-3.4-1.8 9z" fill="url(#gmG)" stroke="#6b4a0c" stroke-width=".8" stroke-linejoin="round"/><rect x="26" y="44.5" width="12" height="2.6" rx="1" fill="url(#gmG)" stroke="#6b4a0c" stroke-width=".7"/><circle cx="32" cy="32" r="1.5" fill="#5fd0ff"/><circle cx="24.2" cy="35" r="1.2" fill="#fff"/><circle cx="39.8" cy="35" r="1.2" fill="#fff"/><circle cx="32" cy="41" r="1.7" fill="#c01646"/></g></g><path class="sp a" d="M5 19Q5.6 23.4 10 24Q5.6 24.6 5 29Q4.4 24.6 0 24Q4.4 23.4 5 19z" fill="#fffbe6"/><path class="sp b" d="M59 21.0Q59.72 26.28 65.0 27Q59.72 27.72 59 33.0Q58.28 27.72 53.0 27Q58.28 26.28 59 21.0z" fill="#fffbe6"/><path class="sp c" d="M32 3.5Q32.54 7.46 36.5 8Q32.54 8.54 32 12.5Q31.46 8.54 27.5 8Q31.46 7.46 32 3.5z" fill="#fffbe6"/><path class="sp b" d="M55 56.5Q55.42 59.58 58.5 60Q55.42 60.42 55 63.5Q54.58 60.42 51.5 60Q54.58 59.58 55 56.5z" fill="#fffbe6"/></svg>';
  var CSS = "#gmBtn{position:absolute;right:62px;bottom:6px;width:52px;height:52px;padding:0;border:0;background:none;z-index:2;display:none;overflow:visible;animation:gmFloat 2.4s ease-in-out infinite}" +
    "#gmBtn svg{width:100%;height:100%;overflow:visible;filter:drop-shadow(0 2px 4px rgba(212,175,55,.55))}" +
    "#gmBtn.top{position:relative;right:auto;bottom:auto;flex-shrink:0;width:38px;height:38px}" +
    // the royal game pad rocks under two hopping dice, with turning rays, sparks and a passing shine
    "#gmBtn .gp,#gmBtn .d1,#gmBtn .d2,#gmBtn .sp,#gmBtn .gem,#gmBtn .halo,#gmBtn .crown{transform-box:fill-box;transform-origin:center}#gmBtn .gp{animation:gmRock 3.2s ease-in-out infinite}#gmBtn .d1{animation:gmHop 2.4s ease-in-out infinite}#gmBtn .d2{animation:gmHop 2.4s ease-in-out -1.2s infinite}#gmBtn .sp{animation:gmSpark 1.6s ease-in-out infinite}#gmBtn .sp.b{animation-delay:-.6s}#gmBtn .sp.c{animation-delay:-1.1s}#gmBtn .gem{animation:gmGem 1.6s ease-in-out infinite}#gmBtn .halo{animation:gmHalo 2.4s ease-in-out infinite}#gmBtn .rays{transform-box:view-box;transform-origin:32px 38px;animation:gmTurn 9.6s linear infinite;opacity:.55}#gmBtn .shine{animation:gmShine 3.2s ease-in-out infinite}#gmBtn .crown{animation:gmCrown 1.6s ease-in-out infinite}@keyframes gmRock{25%{transform:rotate(-5deg)}75%{transform:rotate(5deg)}}@keyframes gmHop{0%,55%,100%{transform:translateY(0) rotate(0)}28%{transform:translateY(-6px) rotate(120deg)}}@keyframes gmSpark{0%,100%{transform:scale(0);opacity:0}50%{transform:scale(1);opacity:1}}@keyframes gmGem{50%{opacity:.35}}@keyframes gmHalo{50%{transform:scale(1.08);opacity:.75}}@keyframes gmTurn{to{transform:rotate(360deg)}}@keyframes gmShine{0%,35%{transform:translateX(0) rotate(20deg)}75%,100%{transform:translateX(100px) rotate(20deg)}}@keyframes gmCrown{50%{transform:translateY(-1.4px) scale(1.08)}}" +
    "@media (prefers-reduced-motion:reduce){#gmBtn,#gmBtn *{animation:none!important}}" +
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
    '#gmDie{position:absolute;left:50%;top:50%;width:54px;height:54px;margin:-27px 0 0 -27px;border-radius:14px;border:1px solid #fff3c4;background:radial-gradient(circle at 30% 22%,#fffdf2 0,#fbe7a8 28%,#e6bc55 66%,#b98a2e);box-shadow:inset 0 3px 4px #fff,inset 0 -4px 7px rgba(110,74,8,.5),0 5px 0 #80590f,0 10px 12px rgba(0,0,0,.6),0 0 18px 2px rgba(241,213,132,.45);box-sizing:border-box;padding:0;z-index:3}' +
    // dots are placed by hand: some iPhones showed none when the button itself was a grid
    '#gmDie i{position:absolute;display:block;width:10px;height:10px;border-radius:50%}#gmDie i:nth-child(1){left:7px;top:7px}#gmDie i:nth-child(2){left:21px;top:7px}#gmDie i:nth-child(3){left:35px;top:7px}#gmDie i:nth-child(4){left:7px;top:21px}#gmDie i:nth-child(5){left:21px;top:21px}#gmDie i:nth-child(6){left:35px;top:21px}#gmDie i:nth-child(7){left:7px;top:35px}#gmDie i:nth-child(8){left:21px;top:35px}#gmDie i:nth-child(9){left:35px;top:35px}' +
    '#gmDie i.on{background:#1c1101 radial-gradient(circle at 50% 70%,#6a4a12,#1c1101 68%);box-shadow:inset 0 2px 3px #000,0 1px 1px rgba(255,255,255,.85)}' +
    '#gmDie::before,#gmDie::after{content:"✦";position:absolute;color:#fff4c8;font-size:13px;line-height:1;text-shadow:0 0 6px #ffe69a;animation:gmTwinkle 1.8s ease-in-out infinite;pointer-events:none}#gmDie::before{left:-11px;top:-9px}#gmDie::after{right:-10px;bottom:-8px;animation-delay:.9s}' +
    '#gmDie.go{animation:gmPulse 1s ease-in-out infinite}#gmDie.roll{animation:gmRoll .5s cubic-bezier(.3,.6,.3,1.2)}' +
    '.gm-bar{display:flex;align-items:center;gap:10px;padding:8px 10px}' +
    '.gm-time{--t:0deg;position:relative;flex:0 0 58px;width:58px;height:58px;border-radius:50%;display:grid;place-items:center;color:#f1d584;background:radial-gradient(circle,#08231e 58%,transparent 60%),conic-gradient(#f1d584 var(--t),rgba(214,178,94,.2) 0)}.gm-time svg{width:24px;height:24px}.gm-time span{position:absolute;bottom:5px;font-size:10px;font-weight:900}' +
    '.gm-act{flex:1;display:flex;gap:8px;align-items:center;justify-content:center;flex-wrap:wrap}' +
    '.gm-side{display:flex;flex-direction:column;gap:3px;align-items:stretch;flex:0 0 96px}.gm-b.roll{height:42px;border-radius:13px;border:1px solid #fff1bd;background:linear-gradient(180deg,#f7e3a1,#c9a04a 55%,#8a6417);color:#2c1c02;display:grid;place-items:center;box-shadow:0 5px 12px -4px #000,inset 0 1px 2px #fff}.gm-b.roll svg{width:28px;height:28px}.gm-b.roll:disabled{filter:grayscale(.55) brightness(.7);opacity:1}.gm-b.roll.go{animation:gmPulse 1s ease-in-out infinite}' +
    '.gm-two{display:flex;justify-content:center;gap:8px}.gm-b.roll svg{margin:0 auto}.gm-two .gm-b.ic{height:28px;min-height:28px}' +
    '.gm-vars{display:flex;gap:6px;justify-content:center;padding:6px 0 0}.gm-vars:empty{display:none}.gm-vars .gm-b{flex:1;min-height:28px;padding:0 6px;font-size:12px}.gm-vars .gm-b.on{background:linear-gradient(180deg,#f7e3a1,#c9a04a);color:#2c1c02;border-color:#fff1bd;opacity:1}' +
    '.gm-hand{flex-shrink:0;min-height:90px;box-sizing:border-box;display:flex;gap:4px;max-width:100%;overflow-x:auto;padding:8px 6px 4px;margin-top:-12px;position:relative;z-index:4;direction:ltr;scrollbar-width:none}.gm-hand .gm-t:first-child{margin-left:auto}.gm-hand .gm-t:last-child{margin-right:auto}' +
    '.gm-t{flex:0 0 38px;width:38px;height:74px;padding:2px 3px;border-radius:8px;border:1px solid rgba(214,178,94,.65);background:linear-gradient(145deg,#3a4442,#1b2221 45%,#0b100f);box-shadow:0 5px 9px rgba(0,0,0,.55),inset 0 1px 0 rgba(255,255,255,.18);display:flex;flex-direction:column;filter:brightness(.62)}' +
    '.gm-t span{flex:1;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr);place-items:center}.gm-t span+span{border-top:1.5px solid #c9a552}.gm-t i{width:6px;height:6px;border-radius:50%}.gm-t i.on{background:radial-gradient(circle at 35% 30%,#fff3c6,#d9b458 60%,#8a6a1c)}' +
    '.gm-t.can{filter:none;transform:translateY(-5px);border-color:#f1d584}.gm-t.sel{transform:translateY(-10px);box-shadow:0 0 0 2px #7dffb0,0 0 16px #7dffb0}' +
    '.gm-res{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:74%;padding:12px;border-radius:16px;border:1.5px solid #e2c06a;background:rgba(5,24,19,.96);line-height:1.4;text-align:center;z-index:5;box-shadow:0 14px 30px rgba(0,0,0,.6);animation:gmIn .4s cubic-bezier(.2,1.5,.4,1)}.gm-res b{display:block;color:#f1d584;font-size:16px;margin-bottom:6px}.gm-res div{display:flex;justify-content:space-between;gap:10px;padding:2px 6px;border-left:4px solid var(--c);margin-top:4px;font-weight:700;font-size:13px}.gm-res em{font-style:normal}' +
    '.gm-react{display:flex;justify-content:center;gap:12px;flex-shrink:0;padding:2px 0 6px}.gm-react button{width:32px;height:32px;padding:0;border-radius:50%;border:1px solid rgba(214,178,94,.4);background:rgba(255,255,255,.06);font-size:18px;line-height:1}.gm-react button:active{transform:scale(1.3)}' +
    '.gm-fly{position:fixed;z-index:60;font-style:normal;font-size:34px;pointer-events:none;transform:translate(-50%,-50%);animation:gmFly 2.2s ease-out forwards;filter:drop-shadow(0 4px 8px rgba(0,0,0,.6))}@keyframes gmFly{0%{opacity:0;transform:translate(-50%,-50%) scale(.3)}15%{opacity:1;transform:translate(-50%,-90%) scale(1.5)}100%{opacity:0;transform:translate(-50%,-320%) scale(1)}}' +
    '.gm-frame .gm-react{position:absolute;right:9px;top:50%;transform:translateY(-50%);flex-direction:column;gap:5px;padding:0;z-index:3;line-height:1}.gm-frame .gm-react button{width:26px;height:26px;font-size:14px;background:rgba(4,20,16,.75)}@media (max-height:619px){#gm_ludo .gm-who{display:none}}.gm-b.roll small{display:block;font-size:10px;font-weight:900;line-height:1}.gm-b.roll small+small{display:none}' +
    '@keyframes gmTwinkle{50%{opacity:.2;transform:scale(.6)}}' +
    '@keyframes gmPulse{50%{scale:1.08}}@keyframes gmRoll{40%{transform:translateY(-22px) rotate(220deg) scale(1.15)}to{transform:rotate(360deg)}}' +
    ".gm-cf{position:fixed;top:-14px;width:8px;height:13px;pointer-events:none;animation:gmFall 2.6s ease-in forwards}@keyframes gmFall{to{transform:translateY(105vh) rotate(700deg)}}";

  function init(version) {
    if (on) return;
    server = version || 1;
    var host = document.querySelector(".rm-chat-wrap");
    if (!host) return;
    on = true;
    var st = mk("style"); st.textContent = CSS; document.head.appendChild(st);
    el.btn = mk("button", "", BTN_ART); el.btn.id = "gmBtn"; el.btn.type = "button"; el.btn.setAttribute("aria-label", "Games"); el.btn.style.display = "block";
    // the list of games; someone who is sitting at the table goes straight back to it
    el.btn.onclick = function () { if (G && mine() >= 0) openLudo(); else openMenu(); };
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
    [["ludo", "🎲", "linear-gradient(135deg,rgba(47,125,225,.45),rgba(229,56,59,.4))"], ["domino", "🁫", "linear-gradient(135deg,rgba(15,143,79,.55),rgba(201,165,82,.4))"]].slice(0, server >= 2 ? 2 : 1).forEach(function (x) {
      var k = x[0], here = G && (G.kind || "ludo") === k;
      card(x[1], T(k), G && !here ? T("busyTable") : T(k + "Sub"), x[2], here ? T("enter") : (!G && isMod() ? T("open") : ""), function () {
        shut("menu");
        if (here) openLudo(); else act({ do: "open", kind: k }, openLudo);
      });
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
    gift: '<path d="M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7C9 7 7 6 7 4.500S9 3 12 7c3-4 5-4 5-2.500S15 7 12 7"/>',
    smile: '<circle cx="12" cy="12" r="8.500"/><path d="M8.500 14.500a4.500 4.500 0 007 0M9 9.500h.1M15 9.500h.1"/>'
  };
  function ico(k) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + IC[k] + "</svg>"; }
  function round_(label, icon, fn) { var b = btn(ico(icon), "ic", fn); b.title = label; b.setAttribute("aria-label", label); return b; }
  function sizeBoard() {
    var dom = G.kind === "domino", w, h;
    if (dom) {
      w = Math.max(280, Math.floor(Math.min(window.innerWidth - 34, 440)));
      h = Math.max(190, Math.floor(Math.min(window.innerHeight - (window.innerHeight < 620 ? 336 : 394), w * 1.05)));
    } else w = h = Math.max(236, Math.floor(Math.min(window.innerWidth - 34, window.innerHeight - 296, 440)));
    if (w === size && h === sizeH) return;
    size = w; sizeH = h; bg = null; sprites = [];
    var r = Math.min(2, window.devicePixelRatio || 1);
    el.cv.width = Math.round(w * r); el.cv.height = Math.round(h * r); el.cv.style.width = w + "px"; el.cv.style.height = h + "px"; el.cv.getContext("2d").setTransform(r, 0, 0, r, 0, 0);
  }
  function openLudo() {
    if (!G) return;
    el.menu.classList.remove("open");
    if (!el.ludo.firstChild || el.ludo.dataset.lang !== G.kind + lang + dir()) buildLudo();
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
    var dom = G.kind === "domino";
    el.ludo.dataset.lang = G.kind + lang + dir(); size = 0;
    el.ludo.innerHTML = ""; el.key = "";
    var s = el.sheet = mk("div", "gm-sheet " + theme); s.dir = dir();
    var head = mk("div", "gm-head"), top = mk("div", "gm-top", '<i class="gm-badge">' + ico("star") + "</i><b></b>");
    el.title = top.lastChild; el.title.textContent = T(dom ? "domino" : "ludo");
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
        try { localStorage.setItem("tvs_game_look", k); } catch (e) {}
        [].forEach.call(el.th.children, function (c) { c.classList.toggle("on", c === b); });
        el.th.classList.remove("open");
        el.key = ""; paint();
      });
      el.th.appendChild(b);
    });
    head.appendChild(el.th);
    el.vars = mk("div", "gm-vars");
    if (dom) VARIANTS.forEach(function (v) { var b = btn(T("v_" + v), "", function () { act({ do: "variant", v: v }); }); b.dataset.v = v; el.vars.appendChild(b); });
    head.appendChild(el.vars);
    el.who = mk("div", "gm-who"); head.appendChild(el.who);
    s.appendChild(head);
    var mid = mk("div", "gm-mid"), fr = mk("div", "gm-frame");
    el.cv = mk("canvas"); el.cv.id = "gmBoard"; el.cv.onclick = dom ? tapTable : tapBoard; fr.appendChild(el.cv);
    el.tags = mk("div", "gm-tags"); fr.appendChild(el.tags);
    el.die = mk("button"); el.die.id = "gmDie"; el.die.type = "button"; el.die.setAttribute("aria-label", "Dice");
    for (var i = 0; i < 9; i++) el.die.appendChild(mk("i"));
    el.die.onclick = function () {
      if (canDo("roll")) return act({ do: "roll" });
      if (!canDo("move")) return;                    // two numbers in hand: a tap changes which one is played first
      var h = hand().filter(function (d, i, a) { return a.indexOf(d) === i && usable(d); });
      if (h.length > 1) { pickD = h[(h.indexOf(picked()) + 1) % h.length]; draw(); controls(); }
    };
    if (!dom) fr.appendChild(el.die);
    el.res = mk("div", "gm-res"); el.res.style.display = "none"; fr.appendChild(el.res);
    mid.appendChild(fr);
    el.hand = mk("div", "gm-hand"); el.hand.style.display = "none"; if (dom) mid.appendChild(el.hand);
    el.msg = mk("div", "gm-msg"); mid.appendChild(el.msg);
    s.appendChild(mid);
    var rx = mk("div", "gm-react");                 // quick reactions everyone at the table sees
    REACT.forEach(function (n) { var b = mk("button", "", EMOJIS[n][0]); b.type = "button"; b.onclick = function () { sendReact(n); }; rx.appendChild(b); });
    if (dom) fr.appendChild(rx); else s.appendChild(rx);
    var bar = mk("div", "gm-bar");
    el.ring = mk("div", "gm-time", ico("glass") + "<span></span>");
    el.act = mk("div", "gm-act");
    var side = mk("div", "gm-side");
    el.roll = btn(ico("dice"), "roll", function () { if (dom) act({ do: "draw" }); else el.die.onclick(); }); el.roll.id = "gmRollBtn"; el.roll.setAttribute("aria-label", T(dom ? "draw" : "yourRoll"));
    var two = mk("div", "gm-two");
    two.appendChild(round_(T("chat"), "chat", function () { shut("ludo"); var i = document.getElementById("rmInp"); if (i) i.focus(); }));
    two.appendChild(round_(T("gift"), "gift", function () { openGiftSheet(); }));
    side.appendChild(el.roll); side.appendChild(two);
    bar.appendChild(el.ring); bar.appendChild(el.act); bar.appendChild(side);
    s.appendChild(bar);
    el.ludo.appendChild(s);
  }
  function tag(c, info, turn) {                   // a player's name; while playing, a tap on another player sends them a gift
    var p = G.p[c], g = G, d = mk("button", "gm-p t" + c + (turn ? " turn" : "") + (p ? "" : " free"));
    d.type = "button"; d.dataset.c = c; d.style.setProperty("--c", COL[c]);
    var av = p && p.av ? '<img src="' + API + "/img/" + esc(p.av) + '" alt="">' : esc(p ? p.n.slice(0, 1).toUpperCase() : "+");
    d.innerHTML = '<i class="gm-av">' + av + "</i><span>" + esc(p ? p.n : T("sit")) + "</span>" + info;
    d.onclick = function () {
      if (!p) { if (g.phase === "lobby") act({ do: "sit", c: c }); }
      else if (p.u !== uid()) openGiftSheet(p.u);
    };
    return d;
  }
  var REACT = [3, 1, 10, 7, 5], reacted = 0;       // 😂 😍 ❤️ 🤔 😡 (the room's own emoji list)
  function floatEmoji(from, n) {
    if (!on || !el.ludo.classList.contains("open") || !EMOJIS[n]) return;
    var c = G ? G.p.findIndex(function (x) { return x && x.u === Number(from); }) : -1;
    var at = c >= 0 && el.tags.querySelector('[data-c="' + c + '"]'), r = (at || el.cv).getBoundingClientRect();
    var e = mk("i", "gm-fly", EMOJIS[n][0]);
    e.style.left = (at ? r.left + r.width / 2 : r.right - 30 - Math.random() * 60) + "px";
    e.style.top = (at ? r.top + r.height / 2 : r.bottom - 30) + "px";
    el.ludo.appendChild(e);
    setTimeout(function () { e.remove(); }, 2300);
  }
  async function sendReact(n) {
    if (Date.now() - reacted < 1500) return;
    reacted = Date.now();
    floatEmoji(uid(), n);
    try { await apiReq("/api/room/" + encodeURIComponent(roomId) + "/msg", { method: "POST", body: JSON.stringify({ text: "react:" + n }) }); }
    catch (e) { notify(e.message); }
  }
  function isPlayer(u) { return !!(G && G.p.some(function (x) { return x && x.u === Number(u); })); }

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
    if (el.ludo.dataset.lang !== G.kind + lang + dir()) return openLudo();
    if (G.kind === "domino") { controls(); drawDom(); return; }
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
    people();
    var key = [g.tid, g.phase, g.turn, g.need, g.ev && g.ev.n, (g.dice || []).join(""), pickD, busy, acting, seat, isMod(), theme, lang, g.p.map(function (x) { return x ? x.u : 0; }), g.tk, g.v, g.hand, g.counts, g.pile, g.scores, sel].join("|");
    if (!ev && el.key === key) return tick();
    el.key = ev ? "" : key;
    if (g.kind === "domino") { domControls(); return tick(); }
    el.tags.innerHTML = "";
    [0, 1, 3, 2].forEach(function (c) {            // each name sits on its own gem
      var p = g.p[c];
      if (!p && g.phase !== "lobby") return;
      var home = p ? g.tk[c].filter(function (q) { return q === 56; }).length : 0;
      el.tags.appendChild(tag(c, home ? "<em>" + "★★★★".slice(0, home) + "</em>" : "", g.phase === "play" && g.turn === c));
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
      msg = g.p[g.win] ? "🏆 " + T("wins", g.p[g.win].n) + (g.prize ? " · " + T("prize", g.prize) : "") : "";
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

  // ---------- dominoes ----------
  var VARIANTS = ["draw", "block", "fives"];
  function domSides(t) {                           // the ends of the line this tile fits
    if (!G.line.length) return ["R"];
    var a = G.line[0][0], z = G.line[G.line.length - 1][1], out = [];
    if (t[0] === a || t[1] === a) out.push("L");
    if (t[0] === z || t[1] === z) out.push("R");
    return out;
  }
  function myDomTurn() { return !busy && !acting && G && G.phase === "play" && G.turn === mine(); }
  function same(a, b) { return a && b && ((a[0] === b[0] && a[1] === b[1]) || (a[0] === b[1] && a[1] === b[0])); }

  // Where every tile of the line lies (in tile widths). The line starts in the middle, one arm snakes down, the other up.
  function layout(line, first) {
    var LIM = 6.5, out = [], o = line[first];
    if (!o) return out;
    var dbl = o[0] === o[1];
    out.push(dbl ? { x: -.5, y: -1, w: 1, h: 2, a: o[0], b: o[1], i: first } : { x: -1, y: -.5, w: 2, h: 1, a: o[0], b: o[1], i: first });
    function arm(from, step, dir, sdir) {
      var x = dir * (dbl ? .5 : 1), y = 0, turned = false;
      for (var i = from; i >= 0 && i < line.length; i += step) {
        var t = line[i], near = step > 0 ? t[0] : t[1], far = step > 0 ? t[1] : t[0];
        var across = near === far && !turned, len = across ? 1 : 2;
        if (dir * (x + dir * len) <= LIM) {
          var nx = x + dir * len, left = Math.min(x, nx);
          out.push(across ? { x: left, y: y - 1, w: 1, h: 2, a: near, b: far, i: i } : { x: left, y: y - .5, w: 2, h: 1, a: dir > 0 ? near : far, b: dir > 0 ? far : near, i: i });
          x = nx; turned = false;
        } else {                                   // the corner: one tile standing, then the line comes back
          var top = sdir > 0 ? y - .5 : y - 1.5;
          out.push({ x: dir > 0 ? x : x - 1, y: top, w: 1, h: 2, a: sdir > 0 ? near : far, b: sdir > 0 ? far : near, i: i });
          x = x + dir; y += 2 * sdir; dir = -dir; turned = true;
        }
      }
    }
    arm(first + 1, 1, 1, 1);
    arm(first - 1, -1, -1, -1);
    return out;
  }
  var DOTS = [[], [[.5, .5]], [[.27, .27], [.73, .73]], [[.27, .27], [.5, .5], [.73, .73]], [[.27, .27], [.73, .27], [.27, .73], [.73, .73]], [[.27, .27], [.73, .27], [.5, .5], [.27, .73], [.73, .73]], [[.27, .24], [.73, .24], [.27, .5], [.73, .5], [.27, .76], [.73, .76]]];
  function halfDots(x, n, px, py, s, side) {
    DOTS[n].forEach(function (d) {
      var dx = d[0], dy = d[1];
      if (side) { var k = dx; dx = dy; dy = k; }      // a lying tile: the six dots turn with it
      var cx = px + dx * s, cy = py + dy * s, r = s * .095;
      var g = x.createRadialGradient(cx - r * .3, cy - r * .4, r * .1, cx, cy, r);
      g.addColorStop(0, "#fff3c6"); g.addColorStop(.6, "#d9b458"); g.addColorStop(1, "#8a6a1c");
      x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill();
    });
  }
  function tile(x, r, u, glow) {
    var px = r.x * u + 1, py = r.y * u + 1, w = r.w * u - 2, h = r.h * u - 2, side = r.w > r.h;
    x.shadowColor = glow ? "#ffe08a" : "rgba(0,0,0,.6)"; x.shadowBlur = glow ? 14 : 6; x.shadowOffsetY = glow ? 0 : 3;
    var g = x.createLinearGradient(px, py, px + w, py + h);
    g.addColorStop(0, "#3a4442"); g.addColorStop(.45, "#1b2221"); g.addColorStop(1, "#0b100f");
    round(x, px, py, w, h, u * .16); x.fillStyle = g; x.fill();
    x.shadowColor = "transparent"; x.shadowBlur = 0; x.shadowOffsetY = 0;
    x.strokeStyle = glow ? "#ffe08a" : "rgba(214,178,94,.55)"; x.lineWidth = glow ? 2 : 1; x.stroke();
    x.strokeStyle = "rgba(255,255,255,.14)"; x.beginPath(); x.moveTo(px + u * .15, py + 1.5); x.lineTo(px + w - u * .15, py + 1.5); x.stroke();
    x.strokeStyle = "#c9a552"; x.lineWidth = Math.max(1, u * .06); x.beginPath();
    if (side) { x.moveTo(px + w / 2, py + h * .14); x.lineTo(px + w / 2, py + h * .86); } else { x.moveTo(px + w * .14, py + h / 2); x.lineTo(px + w * .86, py + h / 2); }
    x.stroke();
    var s = u - 2;
    halfDots(x, r.a, px, py, s, side);
    halfDots(x, r.b, side ? px + w - s : px, side ? py : py + h - s, s, side);
  }
  function domBoard() {                             // the marble table with its gold lines
    var th = THEMES[theme], c = document.createElement("canvas"), r = Math.min(2, window.devicePixelRatio || 1);
    c.width = Math.round(size * r); c.height = Math.round(sizeH * r);
    var x = c.getContext("2d"); x.scale(r, r);
    var ice = theme === "ice", neon = theme === "neon";
    var g = x.createRadialGradient(size / 2, sizeH / 2, 0, size / 2, sizeH / 2, size * .75);
    g.addColorStop(0, ice ? "#3b83b4" : neon ? "#171246" : "#15443a"); g.addColorStop(1, ice ? "#123455" : neon ? "#060514" : "#061d18");
    x.fillStyle = g; x.fillRect(0, 0, size, sizeH);
    var seed = 11; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    for (var v = 0; v < 40; v++) {
      var a = rnd() * size, b = rnd() * sizeH;
      x.beginPath(); x.moveTo(a, b);
      for (var k = 0; k < 4; k++) { a += (rnd() - .35) * 46; b += (rnd() - .5) * 36; x.lineTo(a, b); }
      x.strokeStyle = "rgba(170,225,200," + (.04 + rnd() * .08) + ")"; x.lineWidth = .5 + rnd() * 1.3; x.stroke();
    }
    x.strokeStyle = th.line; x.lineWidth = 1;
    round(x, 8, 8, size - 16, sizeH - 16, 4); x.stroke(); round(x, 12, 12, size - 24, sizeH - 24, 3); x.stroke();
    [[8, 8, 1, 1], [size - 8, 8, -1, 1], [8, sizeH - 8, 1, -1], [size - 8, sizeH - 8, -1, -1]].forEach(function (p) {
      x.beginPath(); x.moveTo(p[0] + p[2] * 26, p[1] + p[3] * 8); x.lineTo(p[0] + p[2] * 8, p[1] + p[3] * 8); x.lineTo(p[0] + p[2] * 8, p[1] + p[3] * 26);
      x.moveTo(p[0], p[1] + p[3] * 16); x.lineTo(p[0] + p[2] * 16, p[1]); x.stroke();
    });
    [[size / 2, 5], [size / 2, sizeH - 5], [5, sizeH / 2], [size - 5, sizeH / 2]].forEach(function (p) { dot(x, p[0], p[1], 4); });
    return c;
  }
  function drawDom() {
    if (!size) return;
    if (!bg) bg = domBoard();
    var x = el.cv.getContext("2d");
    x.drawImage(bg, 0, 0, size, sizeH);
    var rects = layout(G.line, G.first);
    el.ends = null;
    if (!rects.length) return;
    var x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    rects.forEach(function (r) { x0 = Math.min(x0, r.x); x1 = Math.max(x1, r.x + r.w); y0 = Math.min(y0, r.y); y1 = Math.max(y1, r.y + r.h); });
    var u = Math.min((size - 74) / Math.max(x1 - x0, 11), (sizeH - 60) / Math.max(y1 - y0, 6));
    var ox = (size - 30) / 2 - (x0 + x1) / 2 * u, oy = sizeH / 2 - (y0 + y1) / 2 * u;
    x.save(); x.translate(ox, oy);
    var last = G.ev && G.ev.k === "play" ? G.ev.t : null;
    rects.forEach(function (r) { tile(x, r, u, last && same(last, [r.a, r.b])); });
    var ends = { L: rects.filter(function (r) { return r.i === 0; })[0], R: rects.filter(function (r) { return r.i === G.line.length - 1; })[0] };
    if (sel && myDomTurn()) domSides(sel).forEach(function (s) {
      var r = ends[s];
      x.strokeStyle = "#7dffb0"; x.lineWidth = 3; x.setLineDash([5, 4]);
      round(x, r.x * u - 3, r.y * u - 3, r.w * u + 6, r.h * u + 6, u * .22); x.stroke(); x.setLineDash([]);
    });
    x.restore();
    el.ends = { L: [ox + (ends.L.x + ends.L.w / 2) * u, oy + (ends.L.y + ends.L.h / 2) * u], R: [ox + (ends.R.x + ends.R.w / 2) * u, oy + (ends.R.y + ends.R.h / 2) * u] };
  }
  function play1(t, side) { sel = null; act({ do: "move", t: t, side: side }); }
  function tapTable(e) {                            // choosing which end, when the tile fits both
    if (!sel || !el.ends || !myDomTurn()) return;
    var r = el.cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
    var d = ["L", "R"].map(function (s) { return Math.hypot(el.ends[s][0] - x, el.ends[s][1] - y); });
    play1(sel, d[0] < d[1] ? "L" : "R");
  }
  function tapTile(t) {
    if (!myDomTurn()) return;
    var s = domSides(t);
    if (!s.length) return;
    if (s.length === 1 || G.line[0][0] === G.line[G.line.length - 1][1]) return play1(t, s[0]);
    if (sel && same(sel, t)) return play1(t, s[1]);
    sel = t; el.key = ""; paint();
  }
  function handTile(t, on) {
    var b = mk("button", "gm-t" + (on ? " can" : "") + (sel && same(sel, t) ? " sel" : ""));
    b.type = "button"; b.setAttribute("aria-label", t[0] + " | " + t[1]);
    t.forEach(function (n) {
      var half = mk("span");
      for (var i = 0; i < 9; i++) half.appendChild(mk("i", PIPS6[n].indexOf(i) >= 0 ? "on" : ""));
      b.appendChild(half);
    });
    b.onclick = function () { tapTile(t); };
    return b;
  }
  var PIPS6 = [[], [4], [2, 6], [2, 4, 6], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];

  function domControls() {
    var g = G, seat = mine();
    el.title.textContent = T("domino") + " · " + g.target;
    [].forEach.call(el.vars.children, function (b) {
      b.classList.toggle("on", b.dataset.v === g.v);
      b.disabled = !(g.phase === "lobby" && (seat >= 0 || isMod()));
    });
    el.tags.innerHTML = "";
    [0, 1, 3, 2].forEach(function (c) {
      var p = g.p[c];
      if (!p && g.phase !== "lobby") return;
      var info = p && g.phase !== "lobby" ? "<em>▮" + g.counts[c] + " · " + g.scores[c] + "</em>" : "";
      el.tags.appendChild(tag(c, info, p && g.phase === "play" && g.turn === c));
    });
    var a = el.act, msg = "", cur = g.p[g.turn];
    a.innerHTML = ""; el.res.innerHTML = ""; el.res.style.display = "none";
    el.hand.innerHTML = "";
    var myTurn = myDomTurn(), fit = false;
    if (sel && !(myTurn && (g.hand || []).some(function (t) { return same(t, sel); }))) sel = null;
    (g.hand || []).forEach(function (t) {
      var ok = myTurn && domSides(t).length > 0;
      if (ok) fit = true;
      el.hand.appendChild(handTile(t, ok));
    });
    el.hand.style.display = g.phase === "lobby" || !g.hand ? "none" : "flex";
    var canDraw = myTurn && !fit && g.v !== "block" && g.pile > 0;
    el.roll.disabled = !canDraw;
    el.roll.className = "gm-b roll" + (canDraw ? " go" : "");
    el.roll.innerHTML = ico("dice") + "<small>" + T("draw") + (g.phase === "play" && g.v !== "block" ? " " + g.pile : "") + "</small>";
    if (g.phase === "lobby") {
      var n = g.p.filter(Boolean).length;
      msg = n < 2 ? T("need2") : T("v_" + g.v + "Info");
      if (seat >= 0 || isMod()) { var b = btn(T("start"), "gold", function () { act({ do: "start" }); }); b.disabled = n < 2; a.appendChild(b); }
      if (seat >= 0) a.appendChild(btn(T("stand"), "", function () { act({ do: "stand" }); }));
    } else if (g.phase === "play") {
      var ev = g.ev || {}, passed = (ev.passed || []).filter(function (c) { return g.p[c]; }).map(function (c) { return g.p[c].n; });
      if (ev.k === "out") msg = T("out", ev.u);
      else if (myTurn) msg = sel ? T("pickEnd") : fit ? T("yourTile") : T("mustDraw");
      else if (cur) msg = T("turnOf", cur.n) + (seat < 0 ? " · " + T("watch") : "");
      if (passed.length) msg = T("passes", passed.join(", ")) + " · " + msg;
      if (ev.pts && g.p[ev.c]) msg = "+" + ev.pts + " " + g.p[ev.c].n + " · " + msg;
      if (seat >= 0) a.appendChild(btn(T("stand"), "", function () { rmSure(T("stand") + "?", T("yes")).then(function (ok) { if (ok) act({ do: "stand" }); }); }));
    } else {
      var res = g.res, winner = g.p[g.win];
      var head = winner ? (g.phase === "over" ? "🏆 " + T("wins", winner.n) : T("handWin", winner.n)) : T("blocked");
      msg = g.phase === "over" && g.prize ? T("prize", g.prize) : res && res.blocked && winner ? T("blocked") : "";
      var html = "<b>" + esc(head) + (res && res.pts ? " +" + res.pts : "") + "</b>";
      seatsIn(g).forEach(function (c) { html += '<div style="--c:' + COL[c] + '"><span>' + esc(g.p[c].n) + "</span><em>" + g.scores[c] + "</em></div>"; });
      el.res.innerHTML = html; el.res.style.display = "block";
      if (g.phase === "over") {
        if (el.party !== g.tid) { el.party = g.tid; confetti(el.ludo); }
        if (seat >= 0 || isMod()) a.appendChild(btn(T("again"), "gold", function () { act({ do: "again" }); }));
      } else if (seat >= 0 || isMod()) a.appendChild(btn(T("next"), "gold", function () { act({ do: "next" }); }));
    }
    el.msg.textContent = msg;
  }
  function seatsIn(g) { return [0, 1, 2, 3].filter(function (c) { return g.p[c]; }); }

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

  window.TVGames = { init: init, sync: sync, react: floatEmoji, isPlayer: isPlayer };
})();
