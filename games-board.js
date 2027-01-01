/* TinVin room games, part two: Chess and Backgammon (tawla), 2 players, everyone else watches.
   The server holds the rules: it sends the allowed moves to the player whose turn it is; this file only draws. Loaded by room.html before games.js. */
(function () {
  "use strict";

  var L = {
    en: { chess: "Chess", tawla: "Backgammon", chessSub: "2 players, 2 minutes a move", tawlaSub: "2 players, everyone else watches", white: "White", black: "Black", yours: "Your turn", check: "Check!", mate: "Checkmate, {n} wins!", time: "Time is up, {n} wins!", left: "{n} wins!", stale: "Draw: no move left", draw: "Draw", roll: "Roll the dice", pick: "Pick a stone", none: "{n} has no move", off: "Bear off", offN: "{n}/15 off", promote: "Choose a piece" },
    ckb: { chess: "شەترەنج", tawla: "تاولە", chessSub: "٢ یاریزان، هەر جووڵەیەک ٢ خولەک", tawlaSub: "٢ یاریزان، ئەوانی تر تەماشا دەکەن", white: "سپی", black: "ڕەش", yours: "نۆرەی تۆیە", check: "کش!", mate: "کش و مات، {n} بردییەوە!", time: "کات تەواو بوو، {n} بردییەوە!", left: "{n} بردییەوە!", stale: "یەکسان: جووڵە نەما", draw: "یەکسان", roll: "زار هەڵبدە", pick: "پوولێک هەڵبژێرە", none: "{n} جووڵەی نییە", off: "دەرکردن", offN: "{n}/١٥ دەرچوو", promote: "پارچەیەک هەڵبژێرە" },
    kmr: { chess: "Kişik", tawla: "Tawle", chessSub: "2 lîstikvan, her tevger 2 deqe", tawlaSub: "2 lîstikvan, yên din temaşe dikin", white: "Spî", black: "Reş", yours: "Dora te ye", check: "Kiş!", mate: "Mat, {n} bi ser ket!", time: "Dem qediya, {n} bi ser ket!", left: "{n} bi ser ket!", stale: "Wekhev: tevger nema", draw: "Wekhev", roll: "Zar bavêje", pick: "Kevirekî hilbijêre", none: "Tevgera {n} tune", off: "Derxe", offN: "{n}/15 derket", promote: "Perçeyekê hilbijêre" },
    ar: { chess: "شطرنج", tawla: "طاولة", chessSub: "لاعبان، دقيقتان لكل نقلة", tawlaSub: "لاعبان والبقية يشاهدون", white: "الأبيض", black: "الأسود", yours: "دورك", check: "كش!", mate: "كش مات، فاز {n}!", time: "انتهى الوقت، فاز {n}!", left: "فاز {n}!", stale: "تعادل: لا توجد نقلة", draw: "تعادل", roll: "ارمِ النرد", pick: "اختر حجرًا", none: "لا توجد نقلة لدى {n}", off: "إخراج", offN: "خرج {n}/١٥", promote: "اختر قطعة" },
    fa: { chess: "شطرنج", tawla: "تخته‌نرد", chessSub: "۲ بازیکن، هر حرکت ۲ دقیقه", tawlaSub: "۲ بازیکن، بقیه تماشا می‌کنند", white: "سفید", black: "سیاه", yours: "نوبت شماست", check: "کیش!", mate: "کیش و مات، {n} برد!", time: "وقت تمام شد، {n} برد!", left: "{n} برد!", stale: "مساوی: حرکتی نمانده", draw: "مساوی", roll: "تاس بریز", pick: "یک مهره انتخاب کن", none: "{n} حرکتی ندارد", off: "خارج کردن", offN: "{n}/۱۵ خارج", promote: "یک مهره انتخاب کن" },
    tr: { chess: "Satranç", tawla: "Tavla", chessSub: "2 oyuncu, her hamle 2 dakika", tawlaSub: "2 oyuncu, diğerleri izler", white: "Beyaz", black: "Siyah", yours: "Sıra sende", check: "Şah!", mate: "Şah mat, {n} kazandı!", time: "Süre bitti, {n} kazandı!", left: "{n} kazandı!", stale: "Berabere: hamle kalmadı", draw: "Berabere", roll: "Zar at", pick: "Bir pul seç", none: "{n} için hamle yok", off: "Dışarı al", offN: "{n}/15 çıktı", promote: "Bir taş seç" }
  };
  function T(k, n) {
    var l = L[(window.I18N && I18N.lang) || "en"] || L.en, s = l[k] || L.en[k] || k;
    return n == null ? s : s.replace("{n}", "\u2068" + n + "\u2069");
  }

  var CSS = ".gm-seat{display:flex;align-items:center;gap:8px;width:100%;max-width:460px;min-height:32px;padding:3px 4px;direction:ltr}" +
    ".gm-seat .gm-p{position:static;transform:none;max-width:60%;font-size:12px;padding:2px 9px 2px 2px}" +
    ".gm-got{flex:1;display:flex;flex-wrap:wrap;justify-content:flex-end;align-items:center;font-size:12px;font-weight:800;color:#f1d584;line-height:1}.gm-got canvas{width:17px;height:17px;margin-left:-4px}" +
    ".gm-sheet.board .gm-msg{margin-top:4px}@media (max-height:720px){#gm_ludo .gm-sheet.board .gm-who{display:none}}" +
    ".gm-res .gm-pro{display:flex;justify-content:center;gap:8px}.gm-pro button{padding:4px;border-radius:12px;border:1px solid #e2c06a;background:rgba(255,255,255,.08);line-height:0}.gm-pro canvas{width:44px;height:44px}";

  // our own pieces, drawn in a 45 x 45 box
  var BASE = "M10 39h25v-4H10z";
  var SHAPE = {
    p: "M22.5 9a6 6 0 013.6 10.8L29 22v2h-3c0 5 2 8 5 11H14c3-3 5-6 5-11h-3v-2l2.9-2.2A6 6 0 0122.5 9z",
    r: "M11 9h5v4h4V9h5v4h4V9h5v9l-4 3v10l3 4H12l3-4V21l-4-3z",
    n: "M13 35c0-9 8-11 9-16l-5 4-4 1-3-3 2-5 7-6 1-5 4 4c8 1 11 10 11 18v8z",
    b: "M22.5 5a3 3 0 011.6 5.6C29 14 31 18 31 22c0 3-1.5 5-3 6l2 7H15l2-7c-1.5-1-3-3-3-6 0-4 2-8 6.9-11.4A3 3 0 0122.5 5z",
    q: "M9 13a2.6 2.6 0 113 2.6L16 26l3-14a2.6 2.6 0 113.5-1 2.6 2.6 0 113.5 1l3 14 4-10.4A2.6 2.6 0 1136 13l-4 16 1 6H12l1-6z",
    k: "M20.5 4h4v3h3v4h-3v4c3-4 13-4 13 5 0 6-6 8-7 11l1 4H13l1-4c-1-3-7-5-7-11 0-9 10-9 13-5v-4h-3V7h3z"
  };
  var paths = {};
  function piece(x, p, px, py, s) {
    var low = p.toLowerCase(), white = p !== low;
    if (!paths[low]) paths[low] = new Path2D(SHAPE[low] + BASE);
    x.save(); x.translate(px, py); x.scale(s / 45, s / 45);
    x.shadowColor = "rgba(0,0,0,.55)"; x.shadowBlur = 4; x.shadowOffsetY = 2;
    var g = x.createLinearGradient(10, 5, 35, 40);
    g.addColorStop(0, white ? "#fffdf4" : "#4a4640"); g.addColorStop(1, white ? "#d9c691" : "#0c0b0a");
    x.fillStyle = g; x.fill(paths[low]);
    x.shadowColor = "transparent";
    x.strokeStyle = white ? "#4b3a12" : "#d6b25e"; x.lineWidth = 1.5; x.lineJoin = "round"; x.stroke(paths[low]);
    if (low === "n") { x.fillStyle = white ? "#4b3a12" : "#d6b25e"; x.beginPath(); x.arc(19, 14, 1.6, 0, 7); x.fill(); }
    if (low === "b") { x.beginPath(); x.moveTo(25, 14); x.lineTo(20, 21); x.stroke(); }
    x.restore();
  }
  function icon(p, css) {
    var c = document.createElement("canvas"); c.width = c.height = 90;
    piece(c.getContext("2d"), p, 0, 0, 90);
    return c;
  }

  var BOARD = { royal: ["#e9d9ac", "#1d5a45"], neon: ["#b9a7ff", "#2a1a6a"], ice: ["#f4fbff", "#5aa0cf"] };
  var C = null, sel = null, seenEv = -1, rollTill = 0, styled = false;
  function style() { if (styled) return; styled = true; var s = document.createElement("style"); s.textContent = CSS; document.head.appendChild(s); }
  function ctx2() { return C.el.cv.getContext("2d"); }
  function view() { var s = C.seat(); return s === 1 ? 1 : 0; }       // watchers look from player 0's side
  function mineTurn() { var g = C.g(); return g.phase === "play" && g.turn === C.seat() && !C.acting(); }

  // ---------- chess ----------
  function sqAt(col, row) { return view() ? (7 - row) * 8 + 7 - col : row * 8 + col; }
  function xyOf(sq) { var r = sq >> 3, c = sq & 7; return view() ? [7 - c, 7 - r] : [c, r]; }
  function drawChess() {
    var g = C.g(), x = ctx2(), u = C.w / 8, col = BOARD[C.theme()] || BOARD.royal;
    if (!mineTurn()) sel = null;
    for (var i = 0; i < 64; i++) {
      var cx = i % 8, cy = i >> 3, sq = sqAt(cx, cy);
      x.fillStyle = col[(cx + cy) % 2]; x.fillRect(cx * u, cy * u, u + .5, u + .5);
      if (g.last && g.last.indexOf(sq) >= 0) { x.fillStyle = "rgba(255,214,64,.45)"; x.fillRect(cx * u, cy * u, u, u); }
      if (sel === sq) { x.fillStyle = "rgba(80,230,150,.6)"; x.fillRect(cx * u, cy * u, u, u); }
      if (g.check && g.b[sq] === (g.turn ? "k" : "K")) {
        var rg = x.createRadialGradient((cx + .5) * u, (cy + .5) * u, 2, (cx + .5) * u, (cy + .5) * u, u * .7);
        rg.addColorStop(0, "rgba(255,40,40,.95)"); rg.addColorStop(1, "rgba(255,40,40,0)"); x.fillStyle = rg; x.fillRect(cx * u, cy * u, u, u);
      }
      if (g.b[sq] !== ".") piece(x, g.b[sq], cx * u + u * .04, cy * u + u * .02, u * .92);
    }
    if (sel !== null) (g.moves || []).forEach(function (m) {
      if (m[0] !== sel) return;
      var p = xyOf(m[1]);
      x.beginPath(); x.arc((p[0] + .5) * u, (p[1] + .5) * u, g.b[m[1]] !== "." ? u * .45 : u * .15, 0, 7);
      if (g.b[m[1]] !== ".") { x.strokeStyle = "rgba(255,90,60,.9)"; x.lineWidth = 3; x.stroke(); }
      else { x.fillStyle = "rgba(20,200,120,.75)"; x.fill(); }
    });
  }
  function moveChess(f, t, pr) {
    sel = null; drawChess();
    C.act({ do: "move", f: f, t: t, pr: pr });
  }
  function tapChess(px, py) {
    var g = C.g();
    if (!mineTurn()) return;
    var u = C.w / 8, sq = sqAt(Math.max(0, Math.min(7, Math.floor(px / u))), Math.max(0, Math.min(7, Math.floor(py / u))));
    var moves = g.moves || [];
    if (sel !== null && moves.some(function (m) { return m[0] === sel && m[1] === sq; })) {
      if (g.b[sel].toLowerCase() === "p" && (sq < 8 || sq > 55)) return promote(sel, sq);
      return moveChess(sel, sq);
    }
    sel = moves.some(function (m) { return m[0] === sq; }) ? sq : null;
    C.el.res.style.display = "none";
    drawChess();
  }
  function promote(f, t) {
    var r = C.el.res, row = document.createElement("div");
    r.innerHTML = "<b>" + T("promote") + "</b>"; row.className = "gm-pro";
    "qrbn".split("").forEach(function (k) {
      var b = document.createElement("button"); b.type = "button"; b.dataset.p = k;
      b.appendChild(icon(view() ? k : k.toUpperCase()));
      b.onclick = function () { r.style.display = "none"; moveChess(f, t, k); };
      row.appendChild(b);
    });
    r.appendChild(row); r.style.display = "";
  }
  function taken(b, side) {                          // the pieces this side has lost
    var out = [], full = { q: 1, r: 2, b: 2, n: 2, p: 8 };
    Object.keys(full).forEach(function (k) {
      var l = side ? k : k.toUpperCase(), n = full[k] - (b.split(l).length - 1);
      for (var i = 0; i < n; i++) out.push(l);
    });
    return out;
  }

  // ---------- backgammon ----------
  // positions are counted as the viewer sees them: 0..5 bottom right (home), then leftwards, then along the top
  function idxOf(c, rel) { return c === 0 ? rel : 23 - rel; }
  function colOf(rel) { return rel < 12 ? 11 - rel : rel - 12; }
  function geo() { var u = C.w / 13.4, bar = u * 1.4; return { u: u, bar: bar, left: function (col) { return col * u + (col > 5 ? bar : 0); } }; }
  function stone(x, side, cx, cy, r, glow) {
    x.save(); x.shadowColor = glow ? "#7dffb0" : "rgba(0,0,0,.6)"; x.shadowBlur = glow ? 12 : 4; x.shadowOffsetY = glow ? 0 : 2;
    var g = x.createRadialGradient(cx - r * .35, cy - r * .45, r * .1, cx, cy, r);
    g.addColorStop(0, side ? "#6b655c" : "#fffef8"); g.addColorStop(1, side ? "#0b0a09" : "#c9ad66");
    x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill(); x.shadowColor = "transparent";
    x.strokeStyle = glow ? "#7dffb0" : side ? "#d6b25e" : "#5a4514"; x.lineWidth = glow ? 2.2 : 1.2; x.stroke();
    x.beginPath(); x.arc(cx, cy, r * .55, 0, 7); x.lineWidth = 1; x.stroke(); x.restore();
  }
  function die(x, cx, cy, s, n, dim) {
    var spots = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]][n];
    x.save(); x.globalAlpha = dim ? .38 : 1; x.shadowColor = "rgba(0,0,0,.6)"; x.shadowBlur = 8; x.shadowOffsetY = 3;
    var g = x.createLinearGradient(cx - s / 2, cy - s / 2, cx + s / 2, cy + s / 2); g.addColorStop(0, "#fffdf2"); g.addColorStop(1, "#dcb453");
    x.fillStyle = g; x.beginPath(); if (x.roundRect) x.roundRect(cx - s / 2, cy - s / 2, s, s, s * .22); else x.rect(cx - s / 2, cy - s / 2, s, s); x.fill();
    x.shadowColor = "transparent"; x.fillStyle = "#1c1101";
    spots.forEach(function (i) { x.beginPath(); x.arc(cx + (i % 3 - 1) * s * .27, cy + (Math.floor(i / 3) - 1) * s * .27, s * .085, 0, 7); x.fill(); });
    x.restore();
  }
  function opts() { var g = C.g(); return mineTurn() && g.need === "move" ? g.opts || [] : []; }
  function drawTawla() {
    var g = C.g(), x = ctx2(), G2 = geo(), u = G2.u, h = C.h, w = C.w, v = view(), o = opts();
    var th = C.theme(), ice = th === "ice", neon = th === "neon";
    if (!o.some(function (m) { return m.from === sel; })) sel = null;
    if (sel === null && o.length && o.every(function (m) { return m.from === o[0].from; })) sel = o[0].from;   // only one stone can move
    var bg = x.createLinearGradient(0, 0, w, h); bg.addColorStop(0, ice ? "#2f6f9e" : neon ? "#171246" : "#15443a"); bg.addColorStop(1, ice ? "#123455" : neon ? "#060514" : "#061d18");
    x.fillStyle = bg; x.fillRect(0, 0, w, h);
    x.fillStyle = "rgba(0,0,0,.45)"; x.fillRect(6 * u, 0, G2.bar, h);
    x.strokeStyle = "rgba(214,178,94,.6)"; x.lineWidth = 1; x.strokeRect(6 * u + .5, .5, G2.bar - 1, h - 1);
    var th2 = h * .39, last = g.ev && g.ev.k === "move" ? g.ev : null;
    for (var rel = 0; rel < 24; rel++) {
      var col = colOf(rel), top = rel >= 12, l = G2.left(col), base = top ? 0 : h, tip = top ? th2 : h - th2;
      x.beginPath(); x.moveTo(l + 1, base); x.lineTo(l + u - 1, base); x.lineTo(l + u / 2, tip); x.closePath();
      x.fillStyle = (col + (top ? 1 : 0)) % 2 ? (ice ? "#d8eefc" : neon ? "#8a6bff" : "#c9a552") : (ice ? "#7fbbe4" : neon ? "#ff2e88" : "#8f2f2f");
      x.globalAlpha = .85; x.fill(); x.globalAlpha = 1;
      var i = idxOf(v, rel), n = g.pts[i], side = n > 0 ? 0 : 1; n = Math.abs(n);
      var r = u * .47, step = Math.min(r * 2, (th2 - r * 2) / Math.max(1, n - 1));
      for (var k = 0; k < n; k++) {
        var cy = top ? r + 2 + k * step : h - r - 2 - k * step;
        stone(x, side, l + u / 2, cy, r, k === n - 1 && side === v && sel === rel);
      }
      if (n > 5) { x.fillStyle = side ? "#f1d584" : "#3a2a05"; x.font = "900 " + Math.round(u * .5) + "px sans-serif"; x.textAlign = "center"; x.textBaseline = "middle"; x.fillText(n, l + u / 2, top ? r + 2 + (n - 1) * step : h - r - 2 - (n - 1) * step); }
      if (last && (last.c === v ? last.to : 23 - last.to) === rel && last.to >= 0) { x.fillStyle = "#ffe08a"; x.beginPath(); x.arc(l + u / 2, top ? th2 + 5 : h - th2 - 5, 3, 0, 7); x.fill(); }
      if (sel !== null && o.some(function (m) { return m.from === sel && m.to === rel; })) {
        x.fillStyle = "rgba(60,255,150,.35)"; x.fillRect(l, top ? 0 : h - th2, u, th2);
        x.beginPath(); x.arc(l + u / 2, top ? th2 - 8 : h - th2 + 8, u * .22, 0, 7); x.fillStyle = "#3dff9a"; x.fill();
      }
    }
    [0, 1].forEach(function (c) {                      // stones on the bar
      for (var k = 0; k < g.bar[c]; k++) stone(x, c, 6 * u + G2.bar / 2, c === v ? h * .64 + k * u * .55 : h * .36 - k * u * .55, u * .47, c === v && sel === 24 && k === g.bar[c] - 1);
    });
    o.forEach(function (m) {                           // a small mark under the stones that can move
      if (sel !== null || m.from === 24) return;
      var top = m.from >= 12; x.fillStyle = "#3dff9a"; x.beginPath(); x.arc(G2.left(colOf(m.from)) + u / 2, top ? th2 + 7 : h - th2 - 7, 3.5, 0, 7); x.fill();
    });
    if (g.rolled) {
      var rolling = Date.now() < rollTill, all = g.rolled[0] === g.rolled[1] ? [g.rolled[0], g.rolled[0], g.rolled[0], g.rolled[0]] : g.rolled;
      var left = (g.phase === "play" && g.need === "move" ? g.dice : []).slice(), s = Math.min(u * 1.25, 34), gap = s + 8;
      var start = (all.length > 2 ? w / 2 : w * .75) - (all.length - 1) * gap / 2;
      all.forEach(function (d, k) {
        var at = left.indexOf(d); if (at >= 0) left.splice(at, 1);
        die(x, start + k * gap, h / 2, s, rolling ? 1 + Math.floor(Math.random() * 6) : d, !rolling && at < 0 && g.need === "move");
      });
    }
  }
  function moveTawla(to) {
    var m = opts().filter(function (q) { return q.from === sel && q.to === to; }).sort(function (a, b) { return a.d - b.d; })[0];
    if (!m) return false;
    sel = null;
    C.act({ do: "move", from: m.from, d: m.d });
    return true;
  }
  function tapTawla(px, py) {
    var g = C.g(), G2 = geo(), u = G2.u;
    if (!mineTurn()) return;
    if (g.need === "roll") return C.act({ do: "roll" });
    var o = opts(), rel;
    if (px >= 6 * u && px <= 6 * u + G2.bar) rel = 24;
    else {
      var col = Math.max(0, Math.min(11, Math.floor((px > 6 * u ? px - G2.bar : px) / u)));
      rel = py < C.h / 2 ? col + 12 : 11 - col;
    }
    if (sel !== null && moveTawla(rel)) return;
    sel = o.some(function (m) { return m.from === rel; }) ? rel : null;
    drawTawla(); C.refreshControls();
  }

  // ---------- both ----------
  function seatRow(c, below) {
    var g = C.g(), p = g.p[c], el = C.el, key = below ? "seatB" : "seatT";
    if (!el[key] || !el[key].isConnected) {
      el[key] = document.createElement("div"); el[key].className = "gm-seat";
      var frame = el.cv.parentNode;
      frame.parentNode.insertBefore(el[key], below ? frame.nextSibling : frame);
    }
    var row = el[key]; row.innerHTML = "";
    var name = C.tag(c, "<em>" + T(c ? "black" : "white") + "</em>", g.phase === "play" && g.turn === c);
    name.style.setProperty("--c", c ? "#111" : "#d9c691");
    row.appendChild(name);
    var got = document.createElement("span"); got.className = "gm-got";
    if (g.kind === "chess") taken(g.b, 1 - c).forEach(function (l) { got.appendChild(icon(l)); });
    else got.textContent = g.off[c] ? T("offN", g.off[c]) : "";
    row.appendChild(got);
  }
  function controls(a, msgEl) {                      // names, the text under the board and the buttons
    var g = C.g(), seat = C.seat(), v = view(), msg = "";
    seatRow(1 - v, false); seatRow(v, true);
    var cur = g.p[g.turn], nm = g.p[g.win] ? g.p[g.win].n : "";
    if (g.phase === "over") {
      if (g.kind === "chess" && g.why === "mate") msg = T("mate", nm);
      else if (g.kind === "chess" && g.why === "time") msg = T("time", nm);
      else if (g.win < 0) msg = g.why === "stale" ? T("stale") : T("draw");
      else msg = T("left", nm);
    } else if (g.phase === "play") {
      if (g.kind === "tawla" && g.ev && g.ev.k === "none" && g.p[g.ev.c]) msg = T("none", g.p[g.ev.c].n) + " · ";
      if (g.turn === seat) msg += g.kind === "tawla" ? T(g.need === "roll" ? "roll" : "pick") : T("yours");
      else if (cur) msg += C.common("turnOf", cur.n) + (seat < 0 ? " · " + C.common("watch") : "");
      if (g.check) msg = T("check") + " " + msg;
      if (g.kind === "tawla" && sel !== null && opts().some(function (m) { return m.from === sel && m.to === -1; }))
        a.appendChild(C.btn(T("off"), "gold", function () { moveTawla(-1); }));
    }
    return msg;
  }

  function news() {                                  // something happened since the last picture
    var g = C.g(), n = g.tid + ":" + (g.ev ? g.ev.n : 0);
    if (n === seenEv) return;
    var first = seenEv === -1; seenEv = n;
    C.el.res.style.display = "none";
    if (!first && g.ev && (g.ev.k === "roll" || g.ev.k === "none")) {
      rollTill = Date.now() + 550;
      (function spin() { if (!C || C.g().kind !== "tawla") return; drawTawla(); if (Date.now() < rollTill) setTimeout(spin, 80); })();
    }
  }

  window.TVBoard = {
    has: function (k) { return k === "chess" || k === "tawla"; },
    name: function (k) { return T(k); },
    sub: function (k) { return T(k + "Sub"); },
    use: function (c) { C = c; style(); },
    size: function (kind) {
      var tall = kind === "tawla" ? 1.16 : 1, room = window.innerHeight - (window.innerHeight <= 720 ? 308 : 384);
      var w = Math.max(232, Math.floor(Math.min(window.innerWidth - 34, room / tall, 440)));
      return [w, Math.floor(w * tall)];
    },
    draw: function () { news(); if (C.g().kind === "chess") drawChess(); else drawTawla(); },
    tap: function (px, py) { if (C.g().kind === "chess") tapChess(px, py); else tapTawla(px, py); },
    controls: controls,
    reset: function () { sel = null; seenEv = -1; }
  };
})();
