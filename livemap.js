/* TinVin Live Map: a gold globe with every country and its cities, and who is LIVE where.
   A live is on the map only if its host chose that, in the city their internet connection comes from (never GPS). Map files are loaded only when the map is opened. */
(function () {
  "use strict";
  var VER = 1, BASE = "livemap/";
  var D2R = Math.PI / 180;
  var data = null, land50 = null, land110 = null, names = {}, byId = {}, libP = null;

  function T(s) { return window.I18N && I18N.t ? I18N.t(s) : s; }
  function lang() { return (window.I18N && I18N.lang) || "en"; }
  function rtl() { return !!(window.I18N && I18N.rtl && I18N.rtl()); }
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function num(n) { try { return new Intl.NumberFormat(lang() === "ckb" ? "ar-IQ" : lang()).format(n); } catch (e) { return String(n); } }
  // a sentence with numbers in it, translated, then the numbers written the language's way
  function TN(s, nums) {
    var i = 0, filled = s.replace(/\{n\}/g, function () { return String(nums[i++]); });
    var out = T(filled), j = 0;
    return out.replace(/\d+/g, function (m) { j++; return num(+m); });
  }

  // ---------- files ----------
  function script(src) {
    return new Promise(function (ok, no) { var s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = function () { s.remove(); no(new Error("load")); }; document.head.appendChild(s); });
  }
  function json(src) { return fetch(src).then(function (r) { if (!r.ok) throw new Error("load"); return r.json(); }); }
  function loadNames() {
    var l = lang();
    if (names[l]) return Promise.resolve(names[l]);
    return json(BASE + "names/" + l + ".json?v=" + VER).catch(function () { return json(BASE + "names/en.json?v=" + VER); }).then(function (j) { names[l] = j; return j; });
  }
  function loadData() {
    if (data) return loadNames();
    return Promise.all([json(BASE + "data.json?v=" + VER), loadNames()]).then(function (r) {
      data = r[0];
      data.t.forEach(function (c) { byId[c[0]] = { id: c[0], cc: c[0].slice(0, 2), lon: c[1], lat: c[2], krd: !!c[3], en: c[4] }; });
    });
  }
  function loadLand() {
    if (!libP) libP = (window.d3 && window.topojson ? Promise.resolve() : script(BASE + "geo.js?v=" + VER)).then(function () {
      return Promise.all([json(BASE + "land-110.json?v=" + VER), json(BASE + "land-50.json?v=" + VER)]);
    }).then(function (r) { land110 = prepare(r[0]); land50 = prepare(r[1]); }).catch(function (e) { libP = null; throw e; });
    return libP;
  }
  function prepare(w) {
    var f = topojson.feature(w, w.objects.countries);
    f.features.forEach(function (x) { x.cc = data.n[String(x.id)] || (x.properties.name === "Kosovo" ? "XK" : ""); });
    return { all: f, list: f.features, borders: topojson.mesh(w, w.objects.countries, function (a, b) { return a !== b; }) };
  }
  function cName(cc) { var n = names[lang()] || {}; return (n.c && n.c[cc]) || cc; }
  function tName(c) { var n = names[lang()] || {}; return (n.t && n.t[c.id]) || c.en; }

  // ---------- lives ----------
  function fetchLives() {
    return api("/api/rooms?map=1").then(function (r) { return ((r && r.rooms) || []).filter(function (x) { return x.kind === "live"; }); });
  }
  // "IQ:erbil" (a city) or "IQ:" (a country only); Kurdish cities count for Kurdistan
  function place(live) {
    var v = String(live.city || ""), m = /^([A-Z]{2}):([a-z0-9-]*)$/.exec(v);
    if (!m) return null;
    var c = m[2] ? byId[v] : null;
    if (c && c.krd) return { g: "KRD", city: c };
    if (!data.c[m[1]]) return null;
    return { g: m[1], city: c };
  }
  function tally(lives) {
    var t = { total: lives.length, g: {}, city: {}, none: [] };
    lives.forEach(function (l) {
      var p = place(l);
      if (!p) { t.none.push(l); return; }
      (t.g[p.g] = t.g[p.g] || []).push(l);
      if (p.city) (t.city[p.city.id] = t.city[p.city.id] || []).push(l);
    });
    return t;
  }

  // ---------- look ----------
  function css() {
    if (document.getElementById("tvMapCss")) return;
    var s = el("style"); s.id = "tvMapCss";
    s.textContent =
      ".lm{position:fixed;inset:0;z-index:9500;background:#050402;color:#f3e3b0;display:flex;flex-direction:column;font-family:inherit}" +
      ".lm canvas{position:absolute;inset:0;width:100%;height:100%;touch-action:none;display:block}" +
      ".lm-h{display:flex;align-items:center;gap:10px;padding:calc(env(safe-area-inset-top,0px) + 10px) 14px 10px;text-align:center;border-bottom:1px solid #3a2f12}" +
      ".lm-h div{flex:1;min-width:0}.lm-h b{display:block;font-size:19px;color:#f0d482}.lm-h small{font-size:12px;color:#c9b47a}" +
      ".lm-dot{display:inline-block;width:8px;height:8px;border-radius:50%;background:#ff3060;box-shadow:0 0 8px 2px #ff3060aa;margin-inline-end:6px}" +
      ".lm button.lm-b{width:40px;height:40px;flex:none;border-radius:12px;border:1px solid #8a6f2e;background:#0d0a03;color:#f0d482;font-size:18px;padding:0}" +
      ".lm-h .lm-sp{width:40px;flex:none}" +
      ".lm-w{position:relative;flex:1;min-height:0;overflow:hidden}" +
      ".lm-z{position:absolute;right:12px;bottom:calc(env(safe-area-inset-bottom,0px) + 70px);display:flex;flex-direction:column;gap:8px}" +
      ".lm-f{position:absolute;left:14px;right:14px;bottom:calc(env(safe-area-inset-bottom,0px) + 14px);display:flex;flex-direction:column;align-items:center;gap:8px;pointer-events:none}" +
      ".lm-f>*{pointer-events:auto;font-size:12.5px;font-weight:700;text-align:center;background:#0d0a03ee;border:1px solid #8a6f2e;color:#f0d482;border-radius:99px;padding:9px 16px;margin:0;font-family:inherit}" +
      ".lm-f .lm-tip{pointer-events:none}" +
      ".lm-sh{position:absolute;inset:0;background:#000a;display:flex;align-items:flex-end;justify-content:center;z-index:2}" +
      ".lm-pn{width:100%;max-width:560px;max-height:75%;display:flex;flex-direction:column;background:#0d0a03;border:1px solid #8a6f2e;border-bottom:0;border-radius:24px 24px 0 0;padding:14px 14px calc(env(safe-area-inset-bottom,0px) + 14px)}" +
      ".lm-pn h3{margin:0 0 4px;font-size:18px;color:#f0d482}.lm-pn p{margin:0 0 10px;font-size:13px;color:#c9b47a}" +
      ".lm-ls{overflow-y:auto;-webkit-overflow-scrolling:touch;min-height:0}" +
      ".lm-row{display:flex;align-items:center;gap:12px;width:100%;text-align:start;background:none;border:0;border-bottom:1px solid #2b230e;color:#f8e9b8;padding:13px 4px;font-size:15px;font-family:inherit}" +
      ".lm-row span.t{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.lm-row small{color:#a99a62}" +
      ".lm-av{width:46px;height:46px;flex:none;border-radius:50%;border:2px solid #d9b45a;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:18px;overflow:hidden;background:#171208}.lm-av img{width:100%;height:100%;object-fit:cover}" +
      ".lm-go{border:0;border-radius:99px;padding:10px 18px;font-weight:900;font-size:13px;color:#1a1405;background:linear-gradient(180deg,#fbe7a1,#c9992f);font-family:inherit}" +
      ".lm-x{margin-top:10px;width:100%;background:none;border:1px solid #6b5524;color:#f0d482;border-radius:99px;padding:11px;font-family:inherit}";
    document.head.appendChild(s);
  }

  // a bottom sheet inside `host`; returns the list box and a close function
  function sheet(host, title, sub) {
    var back = el("div", "lm-sh"), pn = el("div", "lm-pn"), ls = el("div", "lm-ls");
    pn.appendChild(el("h3", "", title));
    if (sub) pn.appendChild(el("p", "", sub));
    pn.appendChild(ls);
    var x = el("button", "lm-x", T("Close"));
    pn.appendChild(x);
    back.appendChild(pn); host.appendChild(back);
    function close() { back.remove(); }
    x.onclick = close;
    back.onclick = function (e) { if (e.target === back) close(); };
    return { pn: pn, ls: ls, close: close };
  }
  function liveRow(l) {
    var d = el("div", "lm-row"), av = el("span", "lm-av");
    if (l.av) { var i = el("img"); i.src = API + "/img/" + encodeURIComponent(l.av) + "?w=160"; i.alt = ""; av.appendChild(i); }
    else av.textContent = String(l.username || "?").charAt(0).toUpperCase();
    var t = el("span", "t");
    var who = el("b", "", "@" + (l.username || "")); who.dir = "ltr"; t.appendChild(who);
    t.appendChild(el("br"));
    var sm = el("small", "", (l.title || "") + "  "), ey = el("span");
    ey.innerHTML = '<svg style="vertical-align:-2px;margin-inline-end:3px" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
    sm.appendChild(ey.firstChild); sm.appendChild(document.createTextNode(num(Math.max(0, (+l.n || 0) - 1)))); t.appendChild(sm);
    var go = el("button", "lm-go", T("Watch")); go.type = "button";
    go.onclick = function () { location.href = "live.html?id=" + encodeURIComponent(l.id); };
    d.appendChild(av); d.appendChild(t); d.appendChild(go);
    return d;
  }

  // ---------- the map ----------
  var M = null; // the open map

  function open() {
    if (M) return;
    css();
    var root = el("div", "lm");
    root.setAttribute("translate", "no");
    root.setAttribute("role", "dialog");
    root.setAttribute("aria-label", T("Live Map"));
    root.dir = rtl() ? "rtl" : "ltr";
    var head = el("div", "lm-h"), back = el("button", "lm-b"), titles = el("div"), title = el("b", "", T("Live Map")), sub = el("small", "", "…");
    back.type = "button";
    titles.appendChild(title); titles.appendChild(sub);
    head.appendChild(back); head.appendChild(titles); head.appendChild(el("span", "lm-sp"));
    var wrap = el("div", "lm-w"), cv = el("canvas"), zoom = el("div", "lm-z"), foot = el("div", "lm-f");
    var zin = el("button", "lm-b", "+"), zout = el("button", "lm-b", "−");
    zin.type = zout.type = "button";
    zin.setAttribute("aria-label", T("Zoom in")); zout.setAttribute("aria-label", T("Zoom out"));
    zoom.appendChild(zin); zoom.appendChild(zout);
    wrap.appendChild(cv); wrap.appendChild(zoom); wrap.appendChild(foot);
    root.appendChild(head); root.appendChild(wrap);
    document.body.appendChild(root);

    var m = M = {
      root: root, wrap: wrap, cv: cv, ctx: cv.getContext("2d"), title: title, sub: sub, back: back, foot: foot,
      lon: 20, lat: 30, k: 1, focus: null, hits: [], moving: false, ready: false, t: tally([]), raf: 0, anim: 0
    };
    history.pushState(Object.assign({}, history.state || {}, { tvlm: 1 }), "");
    m.pop = function (e) { if (!(e.state && e.state.tvlm)) destroy(); };
    window.addEventListener("popstate", m.pop);
    m.size = function () { resize(); draw(); };
    window.addEventListener("resize", m.size);
    header();
    zin.onclick = function () { fly(m.lon, m.lat, m.k * 1.8, m.focus); };
    zout.onclick = function () { var k = m.k / 1.8; fly(m.lon, m.lat, k, k < 1.8 ? null : m.focus); };
    gestures(cv);

    loadData().then(loadLand).then(function () {
      if (M !== m) return;
      m.ready = true; resize(); header(); draw(); refresh();
      m.timer = setInterval(refresh, 20000);
    }).catch(function () { if (M === m) sub.textContent = T("Could not load the map."); });

    function refresh() {
      fetchLives().then(function (lives) {
        if (M !== m) return;
        m.t = tally(lives); header(); draw();
      }).catch(function () {});
    }
  }

  function destroy() {
    var m = M; if (!m) return;
    M = null;
    clearInterval(m.timer); cancelAnimationFrame(m.raf); cancelAnimationFrame(m.anim);
    window.removeEventListener("popstate", m.pop);
    window.removeEventListener("resize", m.size);
    m.root.remove();
  }
  function close() { if (history.state && history.state.tvlm) history.back(); else destroy(); }

  function header() {
    var m = M, f = m.focus;
    m.back.textContent = f ? (rtl() ? "›" : "‹") : "✕";
    m.back.setAttribute("aria-label", T(f ? "Back" : "Close"));
    m.back.onclick = f ? function () { fly(m.lon, m.lat, 1, null); } : close;
    m.title.textContent = f ? cName(f) : T("Live Map");
    m.sub.textContent = "";
    if (!m.ready) { m.sub.textContent = "…"; return; }
    var n = f ? (m.t.g[f] || []).length : m.t.total;
    if (n) m.sub.appendChild(el("span", "lm-dot"));
    var countries = Object.keys(m.t.g).length;
    m.sub.appendChild(document.createTextNode(!n ? T("No one is LIVE right now") : f || !countries ? TN("{n} lives now", [n]) : TN("{n} lives in {n} countries", [n, countries])));
    footer();
  }
  function footer() {
    var m = M;
    m.foot.textContent = "";
    if (!m.focus && m.t.none.length) {
      var b = el("button", "", TN("{n} lives without a city", [m.t.none.length])); b.type = "button";
      b.onclick = function () { var s = sheet(m.wrap, b.textContent); m.t.none.forEach(function (l) { s.ls.appendChild(liveRow(l)); }); };
      m.foot.appendChild(b);
    }
    m.foot.appendChild(el("div", "lm-tip", T(m.focus ? "Tap a city to see who is LIVE" : m.k < 2 ? "Drag to turn, pinch to zoom" : "Tap a country to see its cities")));
  }

  function resize() {
    var m = M, r = m.wrap.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    m.w = r.width; m.h = r.height; m.dpr = dpr;
    m.cv.width = Math.round(r.width * dpr); m.cv.height = Math.round(r.height * dpr);
    m.R = Math.min(r.width, r.height) * 0.47;
    var p = document.createElement("canvas"), s = Math.round(4.6 * dpr);
    p.width = p.height = s;
    var c = p.getContext("2d");
    c.fillStyle = "#1d1607"; c.fillRect(0, 0, s, s);
    c.fillStyle = "#b88f35"; c.beginPath(); c.arc(s / 2, s / 2, s * 0.28, 0, 7); c.fill();
    m.dots = m.ctx.createPattern(p, "repeat");
  }

  function projection() {
    var m = M;
    return d3.geoOrthographic().rotate([-m.lon, -m.lat]).translate([m.w / 2, m.h / 2]).scale(m.R * m.k).clipAngle(90).clipExtent([[-20, -20], [m.w + 20, m.h + 20]]).precision(0.5);
  }
  function draw() {
    var m = M;
    if (!m || !m.ready || m.raf) return;
    m.raf = requestAnimationFrame(function () { m.raf = 0; if (M === m) paint(); });
  }
  function paint() {
    var m = M, c = m.ctx, p = m.p = projection(), w = m.w, h = m.h, r = m.R * m.k, cx = w / 2, cy = h / 2;
    var land = m.moving && m.k < 6 ? land110 : land50, path = d3.geoPath(p, c);
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = "#050402"; c.fillRect(0, 0, m.cv.width, m.cv.height);
    c.setTransform(m.dpr, 0, 0, m.dpr, 0, 0);
    if (r < Math.hypot(cx, cy) * 1.3) {
      var halo = c.createRadialGradient(cx, cy, r * 0.96, cx, cy, r * 1.18);
      halo.addColorStop(0, "rgba(201,153,47,.55)"); halo.addColorStop(1, "rgba(201,153,47,0)");
      c.fillStyle = halo; c.beginPath(); c.arc(cx, cy, r * 1.18, 0, 7); c.fill();
    }
    var sea = c.createRadialGradient(cx - r * 0.3, cy - r * 0.35, 0, cx, cy, r);
    sea.addColorStop(0, "#2a2008"); sea.addColorStop(0.65, "#120e04"); sea.addColorStop(1, "#070502");
    c.fillStyle = sea; c.beginPath(); path({ type: "Sphere" }); c.fill();
    c.beginPath(); path(d3.geoGraticule10()); c.strokeStyle = "rgba(217,180,90,.10)"; c.lineWidth = 1; c.stroke();
    // the dot pattern keeps the same dot size on every screen
    c.save(); c.beginPath(); path(land.all); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = m.dots; c.fill(); c.restore();
    c.setTransform(m.dpr, 0, 0, m.dpr, 0, 0);
    if (m.focus && m.focus !== "KRD") {
      var f = land.list.filter(function (x) { return x.cc === m.focus; });
      c.beginPath(); f.forEach(path); c.fillStyle = "rgba(251,231,161,.16)"; c.fill(); c.strokeStyle = "#fbe7a1"; c.lineWidth = 1.6; c.stroke();
    }
    c.beginPath(); path(land.borders); c.strokeStyle = "rgba(217,180,90,.55)"; c.lineWidth = 0.8; c.stroke();
    c.beginPath(); path({ type: "Sphere" }); c.strokeStyle = "rgba(251,231,161,.55)"; c.lineWidth = 1; c.stroke();

    var center = [m.lon, m.lat];
    function seen(ll) { if (d3.geoDistance(ll, center) > 1.45) return null; var q = p(ll); return q && q[0] > -10 && q[0] < w + 10 && q[1] > -10 && q[1] < h + 10 ? q : null; }

    labels(c, seen);
  }

  function labels(c, seen) {
    var m = M, taken = [], font = getComputedStyle(m.root).fontFamily || "sans-serif";
    m.hits = [];
    c.textAlign = "center"; c.textBaseline = "middle";
    c.direction = rtl() ? "rtl" : "ltr";
    function box(x, y, bw, bh) {
      var b = [x - bw / 2 - 2, y - bh / 2 - 2, x + bw / 2 + 2, y + bh / 2 + 2];
      for (var i = 0; i < taken.length; i++) { var t = taken[i]; if (b[0] < t[2] && b[2] > t[0] && b[1] < t[3] && b[3] > t[1]) return null; }
      taken.push(b); return b;
    }
    function pill(x, y, text, size, gold, hit, force) {
      c.font = "700 " + size + "px " + font;
      var bw = c.measureText(text).width + 16, bh = size + 10;
      var b = box(x, y, bw, bh);
      if (!b && force) {
        var x0 = x, y0 = y, d = bh + 5;
        [[0, d], [0, -d], [-bw * 0.8, 0], [bw * 0.8, 0], [-bw * 0.7, d], [bw * 0.7, d], [-bw * 0.7, -d], [bw * 0.7, -d], [0, 2 * d], [0, -2 * d]].some(function (o) {
          b = box(x0 + o[0], y0 + o[1], bw, bh);
          if (b) { x = x0 + o[0]; y = y0 + o[1]; }
          return !!b;
        });
        if (b) { c.beginPath(); c.moveTo(x0, y0); c.lineTo(x, y); c.strokeStyle = "rgba(255,226,154,.7)"; c.lineWidth = 1; c.stroke(); }
      }
      if (!b) return false;
      c.beginPath();
      if (c.roundRect) c.roundRect(x - bw / 2, y - bh / 2, bw, bh, bh / 2); else c.rect(x - bw / 2, y - bh / 2, bw, bh);
      if (gold) { var g = c.createLinearGradient(0, y - bh / 2, 0, y + bh / 2); g.addColorStop(0, "#fbe7a1"); g.addColorStop(1, "#c9992f"); c.fillStyle = g; }
      else c.fillStyle = "rgba(13,10,3,.93)";
      c.fill(); c.strokeStyle = gold ? "#fff3c4" : "#b8933f"; c.lineWidth = 1; c.stroke();
      c.fillStyle = gold ? "#1a1405" : "#f8e9b8"; c.fillText(text, x, y + 0.5);
      m.hits.push({ b: b, fn: hit });
      return true;
    }
    function glow(x, y, rad) {
      c.beginPath(); c.arc(x, y, rad * 2.4, 0, 7); c.fillStyle = "rgba(255,184,0,.28)"; c.fill();
      c.beginPath(); c.arc(x, y, rad, 0, 7); c.fillStyle = "#ffd56b"; c.fill(); c.strokeStyle = "#fff"; c.lineWidth = 1.2; c.stroke();
    }
    var near = m.k >= 3.5;

    // cities
    if (near) {
      // (rank = the city's place in its own country's list, so no country's names win over the others')
      var ranks = {};
      var list = data.t.map(function (t) { var city = byId[t[0]], g = city.krd ? "KRD" : city.cc; ranks[g] = (ranks[g] || 0) + 1; return { city: city, rank: ranks[g], n: (m.t.city[t[0]] || []).length, mine: m.focus === (city.krd ? "KRD" : city.cc) }; })
        .filter(function (x) { return x.n || x.mine || m.k >= 6; })
        .sort(function (a, b) { return (b.n - a.n) || (b.mine - a.mine) || (a.rank - b.rank) || (a.city.krd - b.city.krd); });
      var drawn = 0;
      list.forEach(function (x) {
        if (drawn > 60) return;
        var q = seen([x.city.lon, x.city.lat]); if (!q) return;
        var text = tName(x.city) + (x.n ? "  " + num(x.n) : "");
        var tap = function () { citySheet(x.city); };
        // the name goes under the city, or above or beside it where there is no room
        c.font = "700 12px " + font;
        var side = c.measureText(text).width / 2 + 16;
        var spots = x.n ? [[0, 17]] : [[0, 17], [0, -17], [side, 0], [-side, 0]];
        if (spots.some(function (o) { return pill(q[0] + o[0], q[1] + o[1], text, 12, x.n > 0, tap, x.n > 0); })) { glow(q[0], q[1], x.n ? 5.5 : 3); m.hits.push({ b: [q[0] - 12, q[1] - 12, q[0] + 12, q[1] + 12], fn: tap }); drawn++; }
      });
    }

    // countries: those with lives first, then the big ones; more names appear as you zoom in
    var cs = Object.keys(data.c).concat("KRD").map(function (cc) { return { cc: cc, v: place2(cc), n: (m.t.g[cc] || []).length }; })
      .sort(function (a, b) { return (b.n - a.n) || (b.v[2] - a.v[2]); });
    cs.forEach(function (x) {
      if (x.cc === m.focus) return;
      var q = seen([x.v[0], x.v[1]]); if (!q) return;
      var tap = function () { focus(x.cc); };
      if (x.n) { pill(q[0], q[1], cName(x.cc) + "  " + num(x.n), 12, false, tap, !near); return; }
      // how wide the country is on the screen
      if (Math.sqrt(x.v[2]) * D2R * m.R * m.k < 13) return;
      var size = 11, name = cName(x.cc);
      c.font = "600 " + size + "px " + font;
      var b = box(q[0], q[1], c.measureText(name).width, size + 2);
      if (!b) return;
      c.lineWidth = 3; c.strokeStyle = "rgba(0,0,0,.85)"; c.strokeText(name, q[0], q[1]);
      c.fillStyle = "#f0e2b4"; c.fillText(name, q[0], q[1]);
      m.hits.push({ b: b, fn: tap });
    });
  }

  // label point and size of a country; Kurdistan has no outline on the map, so it is given the size of a mid-sized one
  function place2(cc) { return cc === "KRD" ? [43.8, 36.7, data.c.SY[2]] : data.c[cc]; }

  // ---------- moving ----------
  function clamp(k) { return Math.max(0.8, Math.min(40, k)); }
  function fly(lon, lat, k, f) {
    var m = M;
    cancelAnimationFrame(m.anim);
    var a = { lon: m.lon, lat: m.lat, k: m.k }, dl = ((lon - a.lon + 540) % 360) - 180, t0 = performance.now();
    k = clamp(k);
    m.focus = f; header();
    (function step(now) {
      if (M !== m) return;
      var t = Math.max(0, Math.min(1, (now - t0) / 650)), e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      m.lon = a.lon + dl * e; m.lat = a.lat + (lat - a.lat) * e; m.k = a.k * Math.pow(k / a.k, e);
      m.moving = t < 1; draw();
      if (t < 1) m.anim = requestAnimationFrame(step); else footer();
    })(t0);
  }
  function focus(cc) {
    var m = M, pts, lon, lat;
    if (cc === "KRD") { fly(43.6, 36.4, Math.max(9, 0.9 * m.w / (m.R * 8 * D2R)), "KRD"); return; }
    var f = land50.list.filter(function (x) { return x.cc === cc; })[0];
    lon = data.c[cc][0]; lat = data.c[cc][1];
    var span = Math.sqrt(data.c[cc][2]) || 1;
    if (f) {
      // the biggest piece of the country (so far-away islands do not shrink it)
      var g = f.geometry, polys = g.type === "MultiPolygon" ? g.coordinates : [g.coordinates];
      var big = polys.map(function (q) { return { type: "Polygon", coordinates: q }; }).sort(function (a, b) { return d3.geoArea(b) - d3.geoArea(a); })[0];
      var b = d3.geoBounds(big), dLon = ((b[1][0] - b[0][0] + 360) % 360), dLat = b[1][1] - b[0][1];
      lon = b[0][0] + dLon / 2; lat = (b[0][1] + b[1][1]) / 2;
      span = Math.max(dLon * Math.cos(lat * D2R), dLat * m.w / m.h);
    }
    fly(lon, lat, Math.max(3.6, 0.82 * m.w / (m.R * Math.max(0.5, span) * D2R)), cc);
  }
  function tap(x, y) {
    var m = M;
    for (var i = 0; i < m.hits.length; i++) { var h = m.hits[i].b; if (x >= h[0] - 4 && x <= h[2] + 4 && y >= h[1] - 4 && y <= h[3] + 4) { m.hits[i].fn(); return; } }
    if (!m.p) return;
    if (Math.hypot(x - m.w / 2, y - m.h / 2) > m.R * m.k) return;
    var ll = m.p.invert([x, y]); if (!ll) return;
    var f = land50.list.filter(function (q) { return q.cc && data.c[q.cc] && d3.geoContains(q, ll); })[0];
    if (f) focus(f.cc);
  }
  function gestures(cv) {
    var pts = new Map(), moved = 0, pinch = 0;
    function pos(e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    function spread() { var a = Array.from(pts.values()); return Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]); }
    cv.addEventListener("pointerdown", function (e) {
      if (!M || !M.ready) return;
      try { cv.setPointerCapture(e.pointerId); } catch (x) {}
      cancelAnimationFrame(M.anim);
      pts.set(e.pointerId, pos(e));
      if (pts.size === 1) moved = 0; else { moved = 99; pinch = spread(); }
    });
    cv.addEventListener("pointermove", function (e) {
      var m = M, was = pts.get(e.pointerId); if (!m || !was) return;
      var q = pos(e); pts.set(e.pointerId, q);
      if (pts.size === 1) {
        var dx = q[0] - was[0], dy = q[1] - was[1];
        moved += Math.abs(dx) + Math.abs(dy);
        if (moved < 8) return;
        var deg = 1 / (m.R * m.k * D2R);
        m.lon = ((m.lon - dx * deg + 540) % 360) - 180;
        m.lat = Math.max(-80, Math.min(80, m.lat + dy * deg));
      } else if (pts.size === 2) {
        var s = spread(); if (pinch) m.k = clamp(m.k * s / pinch); pinch = s;
      }
      m.moving = true; draw();
    });
    function up(e) {
      var m = M, q = pts.get(e.pointerId); if (!m || !q) return;
      pts.delete(e.pointerId);
      if (pts.size) { pinch = 0; return; }
      m.moving = false;
      if (e.type === "pointerup" && moved < 8) tap(q[0], q[1]);
      else { if (m.focus && m.k < 1.8) { m.focus = null; header(); } footer(); draw(); }
    }
    cv.addEventListener("pointerup", up);
    cv.addEventListener("pointercancel", up);
    cv.addEventListener("wheel", function (e) { if (!M || !M.ready) return; e.preventDefault(); M.k = clamp(M.k * Math.exp(-e.deltaY * 0.0015)); draw(); }, { passive: false });
  }

  function citySheet(city) {
    var m = M, list = m.t.city[city.id] || [], g = city.krd ? "KRD" : city.cc;
    var s = sheet(m.wrap, tName(city), list.length ? TN("{n} lives now", [list.length]) + " · " + cName(g) : cName(g));
    list.forEach(function (l) { s.ls.appendChild(liveRow(l)); });
    if (!list.length) s.ls.appendChild(el("p", "", T("No one is LIVE here")));
  }

  // before going LIVE: only the host decides to be on the map. true, false, or null (cancelled)
  function askShow() {
    var s = document.getElementById("sheet");
    if (!s) return Promise.resolve(false);
    return new Promise(function (done) {
      s.classList.remove("hidden");
      s.innerHTML = '<div dir="auto"><p style="margin:6px 0 4px;font-weight:800;font-size:17px">Show your LIVE on the map?</p>' +
        '<p class="mut" style="margin:0 0 10px">People will see your country and city, taken from your internet connection (never GPS).</p>' +
        '<button type="button" data-v="1">Show me on the map</button><button type="button" data-v="0">Don\'t show me on the map</button><button type="button" data-v="">Cancel</button></div>';
      function finish(v) { s.classList.add("hidden"); done(v); }
      s.onclick = function (e) { if (e.target === s) finish(null); };
      s.querySelectorAll("button").forEach(function (b) {
        b.onclick = function () { finish(b.getAttribute("data-v") === "" ? null : b.getAttribute("data-v") === "1"); };
      });
    });
  }

  window.LiveMap = { open: open, lives: fetchLives, askShow: askShow };
})();
