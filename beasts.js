/* TinVin beasts: lions, dragons and the ice eagle fly in, move and roar.
   The picture is put on a fine 3D mesh (wings flap, head lunges, jaw drops, mane and tail sway).
   All sounds are made here by code (no recordings, so nobody else owns them). */
(function (root) {
  "use strict";

  // new gifts: shown only when the server says it can sell them (join answer "bz")
  var NEW6 = [["k04", 50000], ["a13", 30000], ["g439", 7000], ["g438", 5000], ["g256", 1500], ["g340", 1000]];
  var NEW = [["d01", 60000], ["l01", 55000], ["l02", 45000], ["e01", 30000]];
  // gifts that are only a film; the server sells these from bz 2
  var NEW2 = [["f01", 70000], ["c01", 65000], ["h01", 50000], ["s01", 35000], ["p01", 25000]];
  // from bz 5
  var NEW4 = [["q01", 50000], ["q02", 50000]];
  // from bz 6 (the eagle and wolf are Luxury price; the second car, c02, is sold in Rooms only: room.html lists it)
  var NEW5 = [["c03", 35000], ["wf01", 2500], ["e02", 1500]];
  // from bz 3: a black car for the LIVE (the white one, n01, is sold in Rooms only: room.html lists it)
  var NEW3 = [["n02", 75000]];

  // from bz 7: love gifts for the LIVE (rose, winged heart, swans, rings, crown)
  var NEW7 = [["j01", 500], ["j02", 2000], ["j03", 3000], ["j04", 5000], ["j05", 10000]];

  // from bz 8: nine more love gifts, animated from the owner's pictures
  var NEW8 = [["j11", 300], ["j17", 1000], ["j14", 1500], ["j19", 2500], ["j13", 4000], ["j16", 6000], ["j18", 7000], ["j12", 8000], ["j15", 15000]];

  // per gift: type, h = head centre (0..1 of the picture), r = head size, m = mouth, w = wing roots [left, right, lowest line], tail
  var B = {};
  function add(ids, o) { ids.split(" ").forEach(function (i) { B[i] = o; }); }
  B.d01 = { video: "gift-d01.mp4?v=1", key: 1, marks: [[.045, .048, .075, .06], [.885, .945, .17, .06]], name: "ICE DRAGON", t: "dragon", h: [.57, .48], r: .13, m: [.58, .56], w: [.41, .63, .66], th: "ice", full: 1 };
  B.e01 = { video: "gift-e01.mp4?v=1", key: 4, open: 1, name: "ROYAL FALCON" };
  B.l01 = { video: "gift-l01.mp4?v=1", key: 0, marks: [[.033, .06, .05, .08], [.895, .945, .13, .085]], name: "GALAXY LION", t: "lion", h: [.47, .33], r: .24, m: [.48, .41], tail: [.77, .66, .86], th: "galaxy", full: 1 };
  B.f01 = { video: "gift-f01.mp4?v=1", key: 0, name: "FIRE DRAGON" };
  B.c01 = { video: "gift-c01.mp4?v=2", key: 0, name: "BLACK SUPERCAR" };
  B.h01 = { video: "gift-h01.mp4?v=1", key: 0, name: "GOLD HELICOPTER" };
  B.s01 = { video: "gift-s01.mp4?v=1", key: 0, name: "STORM SNOW LEOPARD" };
  B.p01 = { video: "gift-p01.mp4?v=1", key: 0, name: "BLACK PANTHER" };
  B.n01 = { video: "gift-n01.mp4?v=1", key: 0, dim: 1, name: "ROYAL PEARL" };
  B.n02 = { video: "gift-n02.mp4?v=1", key: 0, dim: 1, name: "ROYAL BLACK" };
  B.m01 = { video: "gift-m01.mp4?v=1", key: 2, dim: 1, name: "LOVE MOON" };
  B.q01 = { video: "gift-q01.mp4?v=2", key: 3, cut: 1, name: "BLACK HORSE KNIGHT" };
  B.q02 = { video: "gift-q02.mp4?v=2", key: 3, cut: 1, name: "WHITE HORSE KNIGHT" };
  B.e02 = { video: "gift-e02.mp4?v=2", key: 4, open: 1, name: "MOUNTAIN EAGLE" };
  B.wf01 = { video: "gift-wf01.mp4?v=2", key: 4, open: 1, name: "SNOW WOLF" };
  B.c04 = { video: "gift-c04.mp4?v=1", key: 0, dim: 1, name: "GOLD DIAMOND CAR" };
  B.c02 = { video: "gift-c02.mp4?v=1", key: 3, cut: 1, wide: 1, name: "NEON HYPERCAR" };
  B.c03 = { video: "gift-c03.mp4?v=2", key: 4, open: 1, wide: 1, name: "CRIMSON HYPERCAR" };
  B.l02 = { video: "gift-l02.mp4?v=1", key: 4, open: 1, name: "ROYAL LION" };
  add("k01", { t: "lion", h: [.5, .3], r: .22, m: [.5, .36], th: "gold" });
  add("k04", { t: "lion", h: [.5, .3], r: .22, m: [.5, .36], th: "fire" });
  add("k07", { t: "lion", h: [.5, .3], r: .22, m: [.5, .36], th: "ice" });
  add("a01", { t: "lion", h: [.64, .3], r: .25, m: [.68, .38], th: "fire" });
  add("a10 a13 a15", { t: "lion", h: [.6, .28], r: .24, m: [.63, .36], th: "gold" });
  add("a14 g340", { t: "lion", h: [.55, .3], r: .25, m: [.57, .39], th: "fire" });
  add("g165 g256 g438 g439 g523 v16", { t: "lion", h: [.55, .34], r: .28, m: [.56, .43], th: "gold" });
  add("v02", { t: "lion", h: [.66, .36], r: .2, m: [.7, .43], w: [.45, .9, .6], th: "gold" });
  add("v20 g084 g169 g234 g292 g466 g581 x14 a05", { t: "dragon", h: [.62, .34], r: .18, m: [.68, .4], w: [.4, .66, .62], th: "fire" });
  add("g462 g463", { t: "dragon", h: [.35, .32], r: .18, m: [.28, .38], w: [.42, .62, .65], th: "ice" });
  add("a04 x15 g090 g490", { t: "dragon", h: [.55, .22], r: .18, m: [.6, .28], snake: 1, th: "gold" });

  var THEMES = {
    ice: { back: "70,160,255", p: ["#ffffff", "#bfe9ff", "#6fd3ff"] },
    galaxy: { back: "150,70,255", p: ["#ffffff", "#d9a8ff", "#ffd76a"] },
    gold: { back: "255,186,60", p: ["#fff8d6", "#ffd76a", "#ffab2e"] },
    fire: { back: "255,90,30", p: ["#fff1b8", "#ffb02e", "#ff5a1f"] }
  };

  // 3-second gifts (they take over ids the server already prices; set after the old drawn ones so they win): two films, four drawn ones with a see-through background
  B.k04 = { video: "gift-k04.mp4?v=1", key: 4, open: 1, name: "ROYAL KNIGHT" };
  B.a13 = { video: "gift-a13.mp4?v=1", key: 4, open: 1, wide: 1, name: "SKY EAGLE" };
  [["g439", "FIREWORKS"], ["g438", "LOVE HEARTS"], ["g256", "ROSE BOUQUET"], ["g340", "SO FUNNY"]].forEach(function (x) { B[x[0]] = { video: "gift-" + x[0] + ".mp4?v=1", key: 3, cut: 1, name: x[1] }; });
  [["j01", "GOLDEN ROSE"], ["j02", "WINGED HEART"], ["j03", "LOVE SWANS"], ["j04", "FOREVER RINGS"], ["j05", "ROYAL CROWN"]].forEach(function (x) { B[x[0]] = { video: "gift-" + x[0] + ".mp4?v=1", key: 3, cut: 1, silent: 1, name: x[1] }; });
  [["j11", "CRYSTAL ROSE"], ["j12", "DIAMOND LOCKET"], ["j13", "ROSE WREATH"], ["j14", "LOVE BOUQUET"], ["j15", "HEART FOUNTAIN"], ["j16", "GOLDEN LOTUS"], ["j17", "VINE HEART"], ["j18", "MOSAIC HEART"], ["j19", "BLACK ROSE"]].forEach(function (x) { B[x[0]] = { video: "gift-" + x[0] + ".mp4?v=1", key: 3, cut: 1, silent: 1, name: x[1] }; });
  function has(id) { return !!B[id]; }
  function duration(id, price) { return B[id].full ? 8500 : price > 3000 ? 6400 : 4200; }
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function ss(a, b, x) { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function outC(k) { return 1 - Math.pow(1 - k, 3); }

  // ---------------- timeline: where the beast is at moment p (0..1) ----------------
  // flight plans: [p, x, y, z]  x,y in half screens (0 = middle), z = depth (negative = far)
  var FLY = {
    dragon: [[0, -.75, -1.25, -5], [.13, -.38, -.72, -3], [.25, .12, -.28, -1.3], [.36, .02, .04, -.1], [.45, 0, -.01, 0],
      [.72, 0, 0, .06], [.8, 0, .1, -.3], [.9, .06, -.4, .65], [1, .18, -1.6, 1.3]],
    eagle: [[0, .7, -1.35, -5], [.13, .34, -.82, -3], [.25, -.1, -.36, -1.3], [.36, -.02, .05, -.1], [.45, 0, -.01, 0],
      [.72, 0, 0, .05], [.8, 0, .12, -.3], [.9, -.04, -.45, .6], [1, -.1, -1.7, 1.2]]
  };
  var LAND = .36;      // the lion arrives
  function spline(k, p, c) {          // smooth curve through the points
    var i = 0; while (i < k.length - 2 && p > k[i + 1][0]) i++;
    var a = k[Math.max(0, i - 1)], b = k[i], d = k[i + 1], e = k[Math.min(k.length - 1, i + 2)];
    var h = d[0] - b[0], u = clamp((p - b[0]) / h, 0, 1), u2 = u * u, u3 = u2 * u;
    var m1 = (d[c] - a[c]) / (d[0] - a[0] || 1) * h, m2 = (e[c] - b[c]) / (e[0] - b[0] || 1) * h;
    return (2 * u3 - 3 * u2 + 1) * b[c] + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * d[c] + (u3 - u2) * m2;
  }
  function path(type, p) {
    var o = { x: 0, y: 0, s: 1, z: 0, yaw: 0, pitch: 0, roll: 0, a: 1, sq: 0, run: 0, air: 0 };
    if (FLY[type]) {
      var k = FLY[type], rate = type === "eagle" ? 8.6 : 7.4;
      o.x = spline(k, p, 1); o.y = spline(k, p, 2); o.z = spline(k, p, 3);
      var vx = (spline(k, p + .012, 1) - spline(k, p - .012, 1)) / .024;
      var vy = (spline(k, p + .012, 2) - spline(k, p - .012, 2)) / .024;
      o.roll = clamp(vx * .045, -.14, .14);       // a soft lean into the turn
      o.yaw = clamp(-vx * .05, -.2, .2);
      o.pitch = clamp(-vy * .035, -.18, .22);
      o.y += Math.sin(p * 8.5 * rate + .9) * .022;  // the body rises with every wing beat
    } else {
      var r = clamp(p / LAND, 0, 1), go = r * r * (3 - 2 * r) * .5 + r * .5;
      var step = Math.sin(r * Math.PI * 7), still = 1 - ss(.82, 1, r);
      o.z = lerp(-4.6, 0, outC(go)); o.x = Math.sin(r * Math.PI) * -.08;
      o.y = .04 - Math.abs(step) * .022 * still; o.roll = step * .022 * still;
      o.sq = (1 - Math.abs(step)) * .018 * still; o.run = still;
      var m = clamp((p - LAND) / .09, 0, 1);
      o.sq += Math.sin(m * Math.PI) * .06;      // weight settles, then the head goes up
      // jumps over our heads at the end
      var crouch = ss(.79, .84, p) * (1 - ss(.84, .87, p)), j = clamp((p - .85) / .15, 0, 1);
      o.sq += crouch * .12;
      o.z += j * j * 1.9; o.y -= Math.sin(j * Math.PI * .65) * .55; o.pitch -= j * .4; o.sq -= j * .08; o.air += j;
    }
    o.a = ss(0, type === "lion" ? .2 : .1, p) * (1 - ss(.93, 1, p));
    return o;
  }
  function roarAt(p) { return ss(.37, .43, p) * (1 - ss(.66, .76, p)); }

  // ---------------- the mesh: move every point of the picture ----------------
  var N = 44;
  function deform(b, u, v, asp, p, t, out, i, o) {
    var x = (u - .5) * asp, y = v - .5, z = 0;
    var roar = roarAt(p), flying = 1 - ss(.3, .4, p) + ss(.76, .84, p), shade = 1;
    var hx = b.h[0], hy = b.h[1], dx = (u - hx) * asp, dy = v - hy, d2 = dx * dx + dy * dy;
    var hw = Math.exp(-d2 / (b.r * b.r * .9));
    if (b.w) {                          // wings
      var side = u < b.w[0] ? -1 : u > b.w[1] ? 1 : 0;
      if (side) {
        var piv = side < 0 ? b.w[0] : b.w[1], d = Math.abs(u - piv) * asp;
        var wt = ss(0, .14, d) * (1 - ss(b.w[2], b.w[2] + .16, v));
        var rate = b.t === "eagle" ? 6.2 : 5.2;
        // the far half of the wing follows later; the stroke down is faster than up
        var ph = t * rate - d * 2.4 - ss(.16, .5, d) * .8; ph += Math.sin(ph) * .45;
        var amp = (.52 + .3 * flying) * wt;
        var ang = Math.sin(ph) * amp;
        x = lerp(x, (piv - .5) * asp + side * d * Math.cos(ang), wt > 0 ? 1 : 0);
        z += d * Math.sin(ang) * 1.1;
        y -= d * Math.sin(ph) * .34 * wt;
        shade += Math.sin(ang) * .28;
      }
      y += Math.sin(t * 5.2 - 1.2) * .012;
    }
    if (b.snake) {
      var w = ss(0, .5, Math.abs(v - hy));
      x += Math.sin(t * 6 - v * 9) * .04 * w; z += Math.cos(t * 6 - v * 9) * .08 * w;
    }
    // breathing
    x *= 1 + Math.sin(t * 3.2) * .012 * Math.exp(-((v - .6) * (v - .6)) * 12);
    // head comes out at us while roaring
    x += dx * hw * roar * .13; y += dy * hw * roar * .11; z += hw * roar * .2;
    y -= hw * roar * .018;
    if (b.t !== "eagle" || roar > 0) {  // jaw drops
      var mx = (u - b.m[0]) * asp, my = v - b.m[1];
      var jw = Math.exp(-(mx * mx / (b.r * b.r * .16) + (my - .035) * (my - .035) / (b.r * b.r * .14)));
      y += jw * roar * (b.t === "eagle" ? .012 : .03) * (1 + .25 * Math.sin(t * 38));
    }
    if (b.t === "lion") {               // mane in the wind
      var rr = Math.sqrt(d2), ring = Math.exp(-Math.pow((rr - b.r * .95) / (b.r * .38), 2));
      var an = Math.atan2(dy, dx), k = (.007 + roar * .011) * ring;
      x += Math.sin(t * 9 + an * 7) * k; y += Math.cos(t * 8 + an * 5) * k;
    }
    if (b.tail) {
      var tw = ss(b.tail[0] - .06, 1, u) * ss(b.tail[1] - .08, b.tail[1], v) * (1 - ss(b.tail[2], b.tail[2] + .08, v));
      y += Math.sin(t * 5.5) * .07 * tw; x += Math.cos(t * 5.5) * .02 * tw;
    }
    if (b.t === "lion" && (o.run || o.air)) {   // legs gallop
      var leg = ss(.66, .9, v), sgn = u < b.h[0] ? 1 : -1;
      y -= leg * (o.run * Math.max(0, Math.sin(p / LAND * Math.PI * 7 + (sgn > 0 ? 0 : Math.PI))) * .03 + o.air * .025);
    }
    // squash when landing, stretch when jumping (feet stay on the ground)
    y = (y - .5) * (1 - o.sq) + .5; x *= 1 + o.sq * .6;
    // a little volume: the middle stands out
    z += Math.max(0, 1 - (u - .5) * (u - .5) * 5) * .07;
    out[i] = x; out[i + 1] = y; out[i + 2] = z; out[i + 3] = shade;
  }

  // ---------------- drawing ----------------
  function Scene(canvas, fxCanvas, id, img, W, H, dpr) {
    var b = B[id], th = THEMES[b.th];
    canvas.width = fxCanvas.width = Math.round(W * dpr); canvas.height = fxCanvas.height = Math.round(H * dpr);
    var g2 = fxCanvas.getContext("2d");
    var top = null, g3 = null;                 // the name goes in front of the wings
    if (b.full || snowy) {
      top = canvas.ownerDocument.createElement("canvas");
      top.width = canvas.width; top.height = canvas.height;
      top.style.cssText = "position:fixed;left:0;top:0;width:" + W + "px;height:" + H + "px;z-index:1";
      canvas.parentNode.appendChild(top); g3 = top.getContext("2d");
    }
    var gl = canvas.getContext("webgl", { premultipliedAlpha: true, antialias: true });
    var asp = (img.naturalWidth || img.width) / (img.naturalHeight || img.height);
    var verts = new Float32Array((N + 1) * (N + 1) * 4), uvs = [], idx = [], i, j;
    for (j = 0; j <= N; j++) for (i = 0; i <= N; i++) uvs.push(i / N, j / N);
    for (j = 0; j < N; j++) for (i = 0; i < N; i++) {
      var a = j * (N + 1) + i; idx.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1);
    }
    var prog, loc = {}, vbuf, ubuf, ibuf;
    if (gl) {
      var sh = function (type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
      prog = gl.createProgram();
      gl.attachShader(prog, sh(gl.VERTEX_SHADER,
        "attribute vec4 p;attribute vec2 uv;uniform mat3 R;uniform vec3 T;uniform vec2 S;varying vec2 t;varying float l;" +
        "void main(){vec3 q=R*p.xyz*S.x+T;float w=max(.2,(3.0-q.z)/3.0);t=uv;l=p.w;gl_Position=vec4(q.x*S.y,-q.y,0.0,w);}"));
      gl.attachShader(prog, sh(gl.FRAGMENT_SHADER,
        "precision mediump float;uniform sampler2D s;uniform float A;uniform float F;uniform vec3 G;uniform vec2 px;varying vec2 t;varying float l;" +
        "void main(){vec4 c=texture2D(s,t);float e=texture2D(s,t+px).a*texture2D(s,t-px).a;" +
        "float rim=clamp(c.a-e,0.0,1.0);vec3 col=c.rgb*l+G*rim*.55+G*c.a*F;gl_FragColor=vec4(col,c.a)*A;}"));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) gl = null;
    }
    if (gl) {
      gl.useProgram(prog);
      ["p", "uv"].forEach(function (n) { loc[n] = gl.getAttribLocation(prog, n); gl.enableVertexAttribArray(loc[n]); });
      ["R", "T", "S", "A", "F", "G", "px", "s"].forEach(function (n) { loc[n] = gl.getUniformLocation(prog, n); });
      vbuf = gl.createBuffer(); ubuf = gl.createBuffer(); ibuf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, ubuf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(uvs), gl.STATIC_DRAW);
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibuf); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
      var tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
      // shader blends premultiplied colour
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); });
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    }

    // particles
    var parts = [], last = 0, seed = 7, landed = false, hops = 0;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    var min = Math.min(W, H);
    var snowy = b.th === "ice", flakes = [], puffs = [];
    var soft = canvas.ownerDocument.createElement("canvas"); soft.width = soft.height = 64;
    var sg = soft.getContext("2d"), so = sg.createRadialGradient(32, 32, 0, 32, 32, 32);
    so.addColorStop(0, "rgba(255,255,255,1)"); so.addColorStop(.45, "rgba(235,245,255,.6)"); so.addColorStop(1, "rgba(220,240,255,0)");
    sg.fillStyle = so; sg.fillRect(0, 0, 64, 64);
    var mistC = b.th === "ice" ? "200,230,255" : b.th === "galaxy" ? "170,120,255" : b.th === "fire" ? "255,130,70" : "255,205,120";
    var fog = canvas.ownerDocument.createElement("canvas"); fog.width = fog.height = 64;
    var fg = fog.getContext("2d"), fo = fg.createRadialGradient(32, 32, 0, 32, 32, 32);
    fo.addColorStop(0, "rgba(" + mistC + ",.75)"); fo.addColorStop(1, "rgba(" + mistC + ",0)");
    fg.fillStyle = fo; fg.fillRect(0, 0, 64, 64);
    // k = how near: far flakes are tiny and slow, near ones big, soft and fast
    function snow(g, t, from, to, alpha) {
      for (var i = from; i < to; i++) {
        var k = i < 150 ? .2 + (i % 50) / 110 : i < 215 ? .65 + (i % 13) / 26 : 1.4 + (i % 7) / 4;
        var sx = (i * .61803) % 1, sy = (i * .75488) % 1;
        var yy = ((sy + t * (.07 + .2 * k)) % 1) * (H + 60) - 30;
        var xx = (((sx + t * .045 * k + Math.sin(t * 1.3 + i) * .012) % 1) + 1) % 1 * (W + 60) - 30;
        var r = 1.1 + 4.6 * k * k;
        g.globalAlpha = alpha * (k > 1.3 ? .5 : .4 + .5 * k); g.drawImage(soft, xx - r, yy - r, r * 2, r * 2);
      }
      g.globalAlpha = 1;
    }
    // picture height on screen
    var base = Math.min(H * .62, W * (b.full ? 1.06 : .86) / asp) * (b.full ? 1 : .92);

    function screenOf(o, u, v) {   // where a point of the picture is on screen right now
      var w = Math.max(.2, (3 - o.z) / 3);
      var px = (u - .5) * asp * base * o.s, py = (v - .5) * base * o.s;
      return [W / 2 + (o.x * W / 2 + px) / w, H * .46 + (o.y * H / 2 + py) / w, 1 / w];
    }

    function dot(x, y, r, color, alpha) {
      g2.globalAlpha = alpha; g2.fillStyle = color; g2.beginPath(); g2.arc(x, y, r, 0, 7); g2.fill();
    }

    this.draw = function (t, dur) {
      var p = clamp(t / dur, 0, 1), dt = clamp(t - last, 0, .05); last = t;
      var o = path(b.t, p), roar = roarAt(p);
      var shake = roar * (1 - ss(.48, .66, p));
      if (b.t === "lion" && p > LAND) shake = Math.max(shake, (1 - ss(LAND, LAND + .06, p)) * 1.8);
      var jx = Math.sin(t * 71) * shake * min * .012, jy = Math.cos(t * 63) * shake * min * .012;

      g2.setTransform(dpr, 0, 0, dpr, 0, 0);
      g2.clearRect(0, 0, W, H);
      // dark sky in the colour of the beast, with light rays
      var bg = ss(0, .1, p) * (1 - ss(.86, 1, p)) * (b.full || dur > 4 ? 1 : .45);
      var cx = W / 2, cy = H * .46;
      var gr = g2.createRadialGradient(cx, cy, 0, cx, cy, H * .7);
      gr.addColorStop(0, "rgba(" + th.back + "," + (.42 * bg) + ")");
      gr.addColorStop(.45, "rgba(10,8,28," + (.66 * bg) + ")");
      gr.addColorStop(1, "rgba(0,0,0," + (.86 * bg) + ")");
      g2.fillStyle = gr; g2.fillRect(0, 0, W, H);
      g2.globalCompositeOperation = "lighter";
      g2.save(); g2.translate(cx, cy); g2.rotate(t * .25);
      for (var i = 0; i < 9; i++) {
        g2.rotate(Math.PI * 2 / 9);
        var rg = g2.createLinearGradient(0, 0, H * .6, 0);
        rg.addColorStop(0, "rgba(" + th.back + "," + (.2 * bg) + ")"); rg.addColorStop(1, "rgba(" + th.back + ",0)");
        g2.fillStyle = rg; g2.beginPath(); g2.moveTo(0, 0); g2.lineTo(H * .6, -H * .045); g2.lineTo(H * .6, H * .045); g2.fill();
      }
      g2.restore();
      // roar waves
      var mouth = screenOf(o, b.m[0], b.m[1]);
      for (var w = 0; w < 4; w++) {
        var k = (p - .37 - w * .06) / .16;
        if (k > 0 && k < 1) {
          g2.globalAlpha = (1 - k) * .5; g2.lineWidth = min * .022 * (1 - k) + 1; g2.strokeStyle = th.p[1];
          g2.beginPath(); g2.arc(mouth[0], mouth[1], k * min * .95 + 8, 0, 7); g2.stroke();
        }
      }
      // the ground under a lion: shadow, shock ring and glowing cracks where it lands
      if (b.t === "lion") {
        var feet = screenOf(o, .5, .99), gy = screenOf({ x: o.x, y: .02, z: o.z, s: 1 }, .5, .99);
        var sw = base * asp * .46 * feet[2] * (1 - o.air * .4);
        g2.globalCompositeOperation = "source-over";
        g2.globalAlpha = .5 * o.a * (1 - o.air * .5); g2.fillStyle = "#000"; g2.beginPath(); g2.ellipse(feet[0], gy[1], sw, sw * .16, 0, 0, 7); g2.fill();
        g2.globalCompositeOperation = "lighter";
        var hit = (p - LAND) / .2;
        if (hit > 0 && hit < 1) {
          g2.globalAlpha = (1 - hit) * .9; g2.strokeStyle = th.p[1];
          g2.lineWidth = min * .02 * (1 - hit) + 1; g2.beginPath(); g2.ellipse(feet[0], gy[1], sw * (.6 + hit * 2.6), sw * (.12 + hit * .5), 0, 0, 7); g2.stroke();
          g2.lineWidth = 2.5;
          for (var cr1 = 0; cr1 < 11; cr1++) {
            var ca = cr1 / 11 * 6.283 + .3, len = sw * (1 + (cr1 % 3) * .45) * Math.min(1, hit * 5);
            g2.beginPath(); g2.moveTo(feet[0], gy[1]);
            g2.lineTo(feet[0] + Math.cos(ca + .18) * len * .5, gy[1] + Math.sin(ca + .18) * len * .11);
            g2.lineTo(feet[0] + Math.cos(ca) * len, gy[1] + Math.sin(ca) * len * .22); g2.stroke();
          }
        }
        // dust at every bound, a big cloud on landing
        var hopN = p < LAND ? Math.floor(p / LAND * 7) : 6, big = p >= LAND && !landed;
        if (hopN > hops || big) {
          hops = hopN; if (big) landed = true;
          for (var du = 0; du < (big ? 46 : 5); du++) {
            var dir = rnd() < .5 ? -1 : 1, v0 = min * (.12 + rnd() * (big ? .8 : .25)) * feet[2];
            parts.push({ x: feet[0] + dir * rnd() * sw * .7, y: gy[1], vx: dir * v0, vy: -rnd() * v0 * .35, l: 0, m: .5 + rnd() * .6, r: (5 + rnd() * (big ? 16 : 8)) * feet[2], c: th.p[1 + du % 2] });
          }
        }
        g2.globalAlpha = 1;
      }
      // mist and clouds drifting behind
      for (var mi = 0; mi < 7; mi++) {
        var mr = min * (.42 + (mi % 3) * .14), mxx = ((mi * .37 + t * (.025 + mi % 2 * .02)) % 1.4 - .2) * W;
        g2.globalAlpha = bg * .2; g2.drawImage(fog, mxx - mr, H * (.5 + (mi % 4) * .07) - mr * .55, mr * 2, mr * 1.1);
      }
      if (snowy) snow(g2, t, 0, 170, bg);
      // falling snow / stars / embers
      for (var s = 0; s < (snowy ? 0 : 46); s++) {
        var sx = ((s * 137.5) % 101) / 101, sy = ((s * 61.8) % 89) / 89;
        var up = b.th === "fire" || b.th === "gold" ? -1 : 1;
        var yy = ((sy + up * t * (.06 + sx * .09)) % 1 + 1) % 1;
        dot(sx * W + Math.sin(t * 2 + s) * 9, yy * H, 1 + (s % 4) * .7, th.p[s % 3], bg * (.35 + .35 * Math.sin(t * 5 + s)));
      }
      // ice / fire / galaxy breath from the mouth
      var breathing = p > .4 && p < .7 && (b.t === "dragon" || (b.full && b.t === "lion"));
      if (breathing) for (var n = 0; n < 5; n++) {
        var side = b.t === "dragon" ? (b.m[0] < .45 ? -1 : 1) : 0;
        var ang = side ? (side > 0 ? .75 : 2.4) + (rnd() - .5) * .6 : Math.PI / 2 + (rnd() - .5) * 2.2;
        var sp = min * (.5 + rnd() * .9);
        parts.push({ x: mouth[0], y: mouth[1], vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, l: 0, m: .5 + rnd() * .5, r: 3 + rnd() * 9, c: th.p[n % 3] });
      }
      // speed lines and sparks behind a fast flight
      var prev = path(b.t, clamp(p - .014, 0, 1)), here = screenOf(o, .5, .5), was = screenOf(prev, .5, .5);
      var vxs = here[0] - was[0], vys = here[1] - was[1], fast = Math.sqrt(vxs * vxs + vys * vys);
      if (fast > min * .018) {
        g2.strokeStyle = th.p[1];
        for (var sl = 0; sl < 7; sl++) {
          var c = screenOf(o, .12 + ((sl * .37) % 1) * .76, .12 + ((sl * .61) % 1) * .7);
          g2.globalAlpha = .34 * o.a; g2.lineWidth = 1 + (sl % 3);
          g2.beginPath(); g2.moveTo(c[0], c[1]); g2.lineTo(c[0] - vxs * (3 + sl % 3), c[1] - vys * (3 + sl % 3)); g2.stroke();
        }
        for (var m2 = 0; m2 < 3; m2++) {
          var c3 = screenOf(o, .2 + rnd() * .6, .2 + rnd() * .6);
          parts.push({ x: c3[0], y: c3[1], vx: (rnd() - .5) * 50, vy: (rnd() - .5) * 50, l: 0, m: .7, r: 2 + rnd() * 5 * c3[2], c: th.p[m2] });
        }
      }
      // feathers / ice flakes shaken from the wings
      if (b.w && p < .9 && rnd() < .35) {
        var f0 = screenOf(o, rnd() < .5 ? rnd() * .3 : .7 + rnd() * .3, .2 + rnd() * .4);
        parts.push({ x: f0[0], y: f0[1], vx: (rnd() - .5) * 70, vy: 40 + rnd() * 70, l: 0, m: 1.3, r: (3 + rnd() * 4) * f0[2], c: th.p[0], f: rnd() * 6 });
      }
      for (var q = parts.length - 1; q >= 0; q--) {
        var e = parts[q]; e.l += dt;
        if (e.l > e.m) { parts.splice(q, 1); continue; }
        e.x += e.vx * dt; e.y += e.vy * dt;
        var kk = e.l / e.m;
        if (e.f !== undefined) {
          g2.globalAlpha = (1 - kk) * .75; g2.fillStyle = e.c; g2.beginPath();
          g2.ellipse(e.x + Math.sin(e.l * 7 + e.f) * 9, e.y, e.r * 1.9, e.r * .45, Math.sin(e.l * 5 + e.f), 0, 7); g2.fill();
          continue;
        }
        dot(e.x, e.y, e.r * (.6 + kk), e.c, (1 - kk) * .25);
        dot(e.x, e.y, e.r * .4, "#fff", (1 - kk) * .8);
      }
      g2.globalAlpha = 1; g2.globalCompositeOperation = "source-over";

      // the beast itself
      var cyaw = Math.cos(o.yaw + Math.sin(t * 1.7) * .12), syaw = Math.sin(o.yaw + Math.sin(t * 1.7) * .12);
      var cp = Math.cos(o.pitch), sp2 = Math.sin(o.pitch), cr = Math.cos(o.roll), sr = Math.sin(o.roll);
      var R = [cyaw * cr, cyaw * sr, -syaw,
        syaw * sp2 * cr - cp * sr, syaw * sp2 * sr + cp * cr, cyaw * sp2,
        syaw * cp * cr + sp2 * sr, syaw * cp * sr - sp2 * cr, cyaw * cp];
      var scale = base * o.s / H * 2;       // picture height in clip units
      if (gl) {
        var vi = 0;
        for (var y = 0; y <= N; y++) for (var x = 0; x <= N; x++, vi += 4) deform(b, x / N, y / N, asp, p, t, verts, vi, o);
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
        gl.bindBuffer(gl.ARRAY_BUFFER, vbuf); gl.bufferData(gl.ARRAY_BUFFER, verts, gl.DYNAMIC_DRAW);
        gl.vertexAttribPointer(loc.p, 4, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ARRAY_BUFFER, ubuf); gl.vertexAttribPointer(loc.uv, 2, gl.FLOAT, false, 0, 0);
        gl.uniformMatrix3fv(loc.R, false, new Float32Array(R));
        gl.uniform1f(loc.F, roar * .08 * (1 + Math.sin(t * 24)));
        var col = th.p[2];
        gl.uniform3f(loc.G, parseInt(col.substr(1, 2), 16) / 255, parseInt(col.substr(3, 2), 16) / 255, parseInt(col.substr(5, 2), 16) / 255);
        gl.uniform2f(loc.px, .008 / asp, .008);
        gl.uniform1i(loc.s, 0);
        var tx = o.x + jx / W * 2, ty = o.y + (jy - H * .04) / H * 2;
        // two faint copies behind while moving fast, then the real one
        var trail = p < .34 || p > .84 ? 2 : 0;
        for (var gh = trail; gh >= 0; gh--) {
          var og = gh ? path(b.t, clamp(p - gh * .012, 0, 1)) : o;
          // x is divided by the screen shape, so T.x is in height units
          gl.uniform3f(loc.T, (gh ? og.x : tx) * W / H, gh ? og.y - .08 : ty, gh ? og.z : o.z);
          gl.uniform2f(loc.S, scale, H / W);
          gl.uniform1f(loc.A, o.a * (gh ? .22 / gh : 1));
          gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
        }
      } else {                               // very old phone: flat picture, same flight
        var c2 = screenOf(o, .5, .5), hh = base * o.s * c2[2];
        g2.globalAlpha = o.a; g2.drawImage(img, c2[0] - hh * asp / 2 + jx, c2[1] - hh / 2 + jy, hh * asp, hh); g2.globalAlpha = 1;
      }
      if (g3) {
        g3.setTransform(dpr, 0, 0, dpr, 0, 0); g3.clearRect(0, 0, W, H);
        // low mist that the beast comes out of
        var thick = bg * (b.t === "lion" ? 1 - ss(.1, LAND, p) * .6 : .45);
        for (var fm = 0; fm < 6; fm++) {
          var fr = min * (.36 + (fm % 3) * .1), fx = ((fm * .29 + t * (.04 + (fm % 2) * .03)) % 1.5 - .25) * W;
          var fy = b.t === "lion" ? H * (.66 - (1 - ss(.05, LAND, p)) * .16 + (fm % 2) * .05) : H * (.74 + (fm % 2) * .05);
          g3.globalAlpha = thick * .4; g3.drawImage(fog, fx - fr, fy - fr * .45, fr * 2, fr * .9);
        }
        if (snowy) {
          snow(g3, t, 170, 232, bg);
          var fz = ss(.38, .5, p) * bg;                 // frost creeps in from the edges
          var vg = g3.createRadialGradient(W / 2, H / 2, min * .55, W / 2, H / 2, H * .66);
          vg.addColorStop(0, "rgba(220,240,255,0)"); vg.addColorStop(1, "rgba(220,240,255," + (.34 * fz) + ")");
          g3.globalAlpha = 1; g3.fillStyle = vg; g3.fillRect(0, 0, W, H);
          // snow piling up at the bottom
          g3.globalAlpha = bg * ss(.15, .7, p); g3.fillStyle = "rgba(232,244,255,.82)";
          g3.beginPath(); g3.moveTo(0, H);
          for (var px = 0; px <= W + 6; px += 6) g3.lineTo(px, H - (10 + 26 * ss(.1, .9, p)) * (1 + .45 * Math.sin(px * .031) + .25 * Math.sin(px * .083)));
          g3.lineTo(W, H); g3.fill(); g3.globalAlpha = 1;
        }
        g3.globalAlpha = 1;
      }
      // lightning strikes with the roar, and the name of the great gift
      if (b.full) {
        g2.globalCompositeOperation = "lighter"; g2.strokeStyle = th.p[1];
        if ((p > .405 && p < .445) || (p > .52 && p < .545) || (p > .6 && p < .62)) for (var bl = 0; bl < 2; bl++) {
          var lx = bl ? W * (.72 + rnd() * .25) : W * (.03 + rnd() * .25), ly = 0;
          g2.beginPath(); g2.moveTo(lx, 0);
          while (ly < H * .68) { ly += H * (.04 + rnd() * .06); lx += (rnd() - .5) * W * .14; g2.lineTo(lx, ly); }
          g2.globalAlpha = .28; g2.lineWidth = 9; g2.stroke(); g2.globalAlpha = .95; g2.lineWidth = 2; g2.stroke();
        }
        g2.globalCompositeOperation = "source-over";
        var tk = ss(.42, .48, p), ta = tk * (1 - ss(.8, .86, p));
        if (ta > 0) {
          g3.save(); g3.globalAlpha = ta; g3.translate(W / 2, H * .115);
                    g3.font = "900 " + Math.round(Math.min(W * .088, 38)) + "px system-ui, sans-serif"; g3.textAlign = "center"; g3.textBaseline = "middle"; g3.direction = "ltr";
          var fit = Math.min(1, W * .84 / g3.measureText(b.name).width) * (1 + (1 - tk) * .18); g3.scale(fit, fit);
          var tg = g3.createLinearGradient(-W * .4, 0, W * .4, 0), sh1 = (t * .7) % 1;
          tg.addColorStop(0, th.p[2]); tg.addColorStop(Math.max(.01, sh1 - .12), th.p[1]); tg.addColorStop(clamp(sh1, .02, .98), "#ffffff"); tg.addColorStop(Math.min(.99, sh1 + .12), th.p[1]); tg.addColorStop(1, th.p[2]);
          g3.shadowColor = th.p[2]; g3.shadowBlur = 18; g3.lineWidth = 5; g3.strokeStyle = "rgba(5,5,20,.85)";
          g3.strokeText(b.name, 0, 0); g3.fillStyle = tg; g3.fillText(b.name, 0, 0);
          g3.restore();
        }
        g2.globalAlpha = 1;
      }
      // flash when the roar starts
      var fl = Math.max(1 - Math.abs(p - .405) / .03, b.t === "lion" ? 1 - Math.abs(p - LAND - .005) / .022 : 0);
      if (fl > 0) { g2.fillStyle = "rgba(255,255,255," + fl * .28 + ")"; g2.fillRect(0, 0, W, H); }
    };
    this.stop = function () {
      if (top) top.remove();
      if (gl) { var x = gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); }
    };
  }

  // ---------------- sound, made from nothing ----------------
  function synth(type, secs, sr) {
    var n = Math.floor(secs * sr), out = new Float32Array(n), seed = 12345;
    function noise() { seed = (seed * 16807) % 2147483647; return seed / 1073741823.5 - 1; }
    function band(f, q) {                    // band filter, f can change
      var x1 = 0, x2 = 0, y1 = 0, y2 = 0, b0, a1, a2, a0;
      function set(fr) { var w = 2 * Math.PI * Math.min(fr, sr * .45) / sr, al = Math.sin(w) / (2 * q); a0 = 1 + al; b0 = al / a0; a1 = -2 * Math.cos(w) / a0; a2 = (1 - al) / a0; }
      set(f);
      var fn = function (x) { var y = b0 * x - b0 * x2 - a1 * y1 - a2 * y2; x2 = x1; x1 = x; y2 = y1; y1 = y; return y; };
      fn.set = set; return fn;
    }
    function env(t, len, att, rel) { return t < 0 || t > len ? 0 : Math.min(1, t / att, (len - t) / rel); }
    function each(at, len, fn) {
      var s = Math.floor(at * sr), e = Math.min(n, Math.floor((at + len) * sr));
      for (var i = Math.max(0, s); i < e; i++) out[i] += fn((i - s) / sr, i);
    }
    // the voice of a big animal: a rough low throat, noise, and the shape of an open mouth
    function roar(at, len, f0, vol, open) {
      var f1 = band(380, 3), f2 = band(820, 4), f3 = band(2100, 5), low = band(150, 1.4), ph = 0, rough = 0, target = 0, hold = 0;
      each(at, len, function (t, i) {
        var k = t / len;
        if (!(hold--)) { target = noise(); hold = Math.floor(sr / 45); }
        rough += (target - rough) * .02;
        var f = f0 * (.75 + .7 * Math.sin(Math.PI * Math.pow(k, .6))) * (1 + rough * .13);
        ph += f / sr; var saw = 2 * (ph % 1) - 1;
        var am = .62 + .38 * Math.sin(2 * Math.PI * (ph * .5) + rough * 3);
        var src = (saw * .75 + noise() * (.55 + .5 * k)) * am;
        if (!(i & 63)) { var m = Math.sin(Math.PI * Math.min(1, k * 1.25)) * open; f1.set(280 + 340 * m); f2.set(650 + 500 * m); }
        var y = f1(src) * 2.6 + f2(src) * 1.9 + f3(src) * .7 + low(src) * 1.8;
        return Math.tanh(y * 2.4) * vol * env(t, len, .16, len * .45);
      });
    }
    function whoosh(at, len, from, to, vol) {
      var f = band(from, 1.6);
      each(at, len, function (t, i) {
        if (!(i & 63)) f.set(from * Math.pow(to / from, t / len));
        return f(noise()) * vol * Math.pow(Math.sin(Math.PI * t / len), 2) * 2.2;
      });
    }
    function beat(at, vol) {                  // one wing beat
      var f = band(130, .9);
      each(at, .26, function (t) { return f(noise()) * vol * 3 * env(t, .26, .07, .19); });
    }
    function screech(at, len, hi, vol) {
      var ph = 0, f2 = band(3200, 2);
      each(at, len, function (t) {
        var k = t / len;
        var f = hi * (k < .12 ? .72 + k * 2.3 : 1 - (k - .12) * .42) * (1 + .035 * Math.sin(t * 2 * Math.PI * 62));
        ph += f / sr;
        var y = Math.sin(2 * Math.PI * ph) + .5 * Math.sin(4 * Math.PI * ph) + .25 * Math.sin(6 * Math.PI * ph) + f2(noise()) * 1.6;
        return Math.tanh(y * 1.3) * vol * env(t, len, .03, len * .5);
      });
    }
    function chime(at, f, vol) {
      each(at, 1.1, function (t) { return (Math.sin(6.2832 * f * t) + .4 * Math.sin(6.2832 * f * 2.76 * t)) * vol * Math.exp(-t * 4) * Math.min(1, t * 200); });
    }
    function thud(at, vol) {                  // paws / landing
      var ph = 0;
      each(at, .5, function (t) {
        ph += (95 * Math.exp(-t * 7) + 38) / sr;
        return (Math.sin(6.2832 * ph) + noise() * .25 * Math.exp(-t * 30)) * vol * Math.exp(-t * 9) * Math.min(1, t * 300);
      });
    }
    var full = secs > 7, R = secs * .39;      // the roar starts when the mouth opens
    var beats = type === "eagle" ? 6.2 : 5.2, every = 6.2832 / beats;
    if (type === "lion") {
      whoosh(0, secs * .2, 200, 700, .2);
      for (var h = 1; h <= 6; h++) thud(secs * LAND * Math.pow(h / 7, .85), .14 + h * .055);
      roar(secs * .14, .7, 68, .24, .4);       // a growl while coming
      whoosh(secs * .2, secs * .2, 250, 900, .3);
      thud(secs * LAND, 1); whoosh(secs * LAND, .7, 900, 90, .55);
      roar(R, secs * .31, 88, .95, 1);
      roar(R + secs * .33, .45, 72, .5, .6);
      if (full) roar(R + secs * .33 + .55, .4, 66, .35, .5);
      whoosh(secs * .84, secs * .15, 250, 2200, .65);
      roar(secs * .84, secs * .13, 100, .4, .8);
    } else if (type === "dragon") {
      roar(secs * .08, secs * .13, 75, .22, .7);   // far away
      whoosh(0, secs * .18, 250, 1300, .4); whoosh(secs * .13, secs * .14, 1400, 300, .5); whoosh(secs * .25, secs * .12, 200, 1800, .5);
      for (var b1 = every * .45; b1 < secs * .95; b1 += every) beat(b1, b1 < secs * .2 ? .22 : .55);
      roar(R, secs * .29, 62, .9, .8);
      screech(R + .1, secs * .18, 1150, .22);
      whoosh(R + secs * .08, secs * .25, 4200, 900, .55);
      roar(secs * .72, .7, 55, .4, .5);
      whoosh(secs * .84, secs * .16, 1800, 200, .7);
    } else {
      // only high, bird-like sounds: no growl anywhere
      screech(.12, .55, 2500, .2);                   // far away
      whoosh(secs * .06, secs * .15, 900, 3200, .35);
      screech(secs * .19, .6, 3000, .38);
      whoosh(secs * .24, secs * .13, 3000, 900, .35);
      for (var b2 = every * .45; b2 < secs * .95; b2 += every) whoosh(b2, .22, 1500, 700, .16);
      screech(R, Math.min(1.15, secs * .18), 2950, .65);
      screech(R + secs * .2, Math.min(.8, secs * .12), 2750, .48);
      screech(secs * .82, Math.min(.7, secs * .12), 3200, .36);
      whoosh(secs * .83, secs * .16, 800, 3600, .5);
      var py = 0, px = 0;                             // cut the low rumble
      for (var z = 0; z < n; z++) { py = .86 * (py + out[z] - px); px = out[z]; out[z] = py; }
    }
    if (full) [1320, 1760, 2217, 2637].forEach(function (f, i) { chime(.2 + i * .11, f, .06); });
    // a short echo, then even the loudness
    var d1 = Math.floor(sr * .089), d2 = Math.floor(sr * .151), peak = 0, i;
    for (i = d1; i < n; i++) out[i] += out[i - d1] * .24 + (i > d2 ? out[i - d2] * .16 : 0);
    for (i = 0; i < n; i++) peak = Math.max(peak, Math.abs(out[i]));
    for (i = 0; i < n; i++) out[i] *= .9 / (peak || 1) * Math.min(1, (n - i) / (sr * .15));
    return out;
  }

  var AC = null;
  function unlock() {
    var C = root.AudioContext || root.webkitAudioContext;
    if (!C) return;
    if (!AC) { try { AC = new C(); } catch (e) { return; } }
    if (AC.state !== "running") AC.resume().catch(function () {});
  }
  function playSound(type, secs) {
    if (!AC || AC.state !== "running") return null;
    var sr = 22050, data = synth(type, secs, sr), buf = AC.createBuffer(1, data.length, sr);
    buf.getChannelData(0).set(data);
    var src = AC.createBufferSource(), gain = AC.createGain();
    gain.gain.value = .9; src.buffer = buf; src.connect(gain); gain.connect(AC.destination); src.start();
    return src;
  }

  // ---------------- on the LIVE page ----------------
  var NOMARK = [[-9, -9, .01, .01], [-9, -9, .01, .01]];   // a film with no maker's mark
  // paints the film with soft edges, so it sits in the LIVE and is not a box. The marks of the maker stay as they are.
  function softFilm(canvas, video, b) {
    var gl = canvas.getContext("webgl", { premultipliedAlpha: true });
    if (!gl) return null;
    var sh = function (type, src) { var x = gl.createShader(type); gl.shaderSource(x, src); gl.compileShader(x); return x; };
    var pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, "attribute vec2 p;varying vec2 t;void main(){t=vec2(p.x+1.0,1.0-p.y)*.5;gl_Position=vec4(p,0.0,1.0);}"));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER,
      "precision mediump float;uniform sampler2D s;uniform float K;uniform vec4 A;uniform vec4 B;varying vec2 t;" +
      "float mark(vec4 m){return 1.0-smoothstep(.85,1.9,length((t-m.xy)/m.zw));}" +
      "void main(){" +
      "if(K>3.5){float o=smoothstep(0.0,.2,t.y)*smoothstep(0.0,.2,1.0-t.y)*smoothstep(0.0,.14,t.x)*smoothstep(0.0,.14,1.0-t.x);gl_FragColor=vec4(texture2D(s,t).rgb*o,o);return;}" +   // the whole scene, melting into the LIVE
      "if(K>2.5){float q=texture2D(s,vec2(t.x,.5+t.y*.5)).r;q=clamp((q-.04)*1.09,0.0,1.0);gl_FragColor=vec4(texture2D(s,vec2(t.x,t.y*.5)).rgb*q,q);return;}" +
      "vec3 c=texture2D(s,t).rgb;float l=dot(c,vec3(.3,.55,.15));" +
      "float x=smoothstep(0.0,.2,t.x)*smoothstep(0.0,.2,1.0-t.x)*smoothstep(0.0,.2,t.y)*smoothstep(0.0,.2,1.0-t.y);" +
      "float e=1.0-smoothstep(.62,1.04,length((t-.5)*vec2(1.85,1.95)));" +
      "float a=max(x*mix(.55,1.0,e),e*x);" +
      "if(K>.5&&K<1.5){a=max(x,0.0)*smoothstep(.2,.46,l);a=max(a,e*.92*smoothstep(.12,.3,l));}" +
      "if(K>1.5){a=smoothstep(0.0,.11,t.x)*smoothstep(0.0,.11,1.0-t.x)*smoothstep(0.0,.11,t.y)*smoothstep(0.0,.11,1.0-t.y);}" +   // shot on black: keep the whole picture
      "float m=max(mark(A),mark(B));a=max(a,m);" +
      "gl_FragColor=vec4(c*a,a);}"));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
    gl.useProgram(pr);
    var buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    var at = gl.getAttribLocation(pr, "p"); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    gl.uniform1f(gl.getUniformLocation(pr, "K"), b.key);
    gl.uniform4fv(gl.getUniformLocation(pr, "A"), (b.marks || NOMARK)[0]); gl.uniform4fv(gl.getUniformLocation(pr, "B"), (b.marks || NOMARK)[1]);
    var tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
    [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(function (k) { gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE); });
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    return {
      draw: function () {
        if (video.readyState < 2) return;
        if (canvas.width !== video.videoWidth) { canvas.width = video.videoWidth; canvas.height = video.videoHeight / (b.cut ? 2 : 1); }
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, video);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      },
      stop: function () { var x = gl.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); }
    };
  }

  // One video player, kept for all the films. An iPhone in Low Power Mode (yellow battery) refuses to start a video
  // by itself, but it allows a player that the person has touched once, so we wake this one up at a tap on the page.
  var VID = null, woke = false;
  function player() {
    if (!VID) {
      VID = root.document.createElement("video");
      VID.muted = true; VID.playsInline = true; VID.preload = "auto";
      VID.setAttribute("muted", ""); VID.setAttribute("playsinline", "");
    }
    return VID;
  }
  function wakeVideo() {
    if (woke) return;
    var v = player(); if (v.parentNode) return;   // a film is on screen now
    woke = true; v.load();
  }

  // a gift that has its own film: show it with its own sound. If the phone can't play it, use the drawn one.
  function playVideo(box, b, caption, done, fallback) {
    box.className = "beast film" + (b.dim ? " dim" : "") + (b.cut ? " cut" : "") + (b.open ? " open" : "");   // dim: a film shot on black gets a dark stage
    box.innerHTML = '<div class="bz-film"><div class="bz-name"></div><canvas></canvas></div>' + caption;
    var v = player(), over = false, started = false, snd = null, buf = null, soft = null, blob = "";
    v.removeAttribute("style"); box.firstChild.appendChild(v);
    v.onloadedmetadata = function () {
      var cv = box.querySelector("canvas"), w = "min(100%," + Math.floor((b.open ? 72 : b.cut ? 68 : 66) * v.videoWidth / (v.videoHeight / (b.cut ? 2 : 1))) + "vh)";
      if (cv) cv.style.width = w;
      if (cv && b.wide) { cv.style.width = "112%"; cv.style.marginLeft = "-6%"; }   // a wide film: the car sits in the middle of it
      if (cv && box.dataset.side && !b.wide) cv.style.width = "min(100%," + Math.floor(box.clientHeight * .92 * v.videoWidth / (v.videoHeight / (b.cut ? 2 : 1))) + "px)";
      if (!soft) v.style.width = w;
    };
    try { soft = softFilm(box.querySelector("canvas"), v, b); } catch (e) {}
    box.firstChild.classList.add(soft ? "soft" : "plain");
    if (b.cut && !soft) return setTimeout(function () { over = true; fallback(); }, 0);   // without WebGL the two halves would show
    var shown = -1, drawn = 0;
    function frame(now) {   // at most 30 a second, and only when the film has moved: lighter for the phone
      if (over || !soft) return;
      if (now === undefined || (now - drawn > 30 && v.currentTime !== shown)) {
        drawn = now || 0; shown = v.currentTime;
        try { soft.draw(); } catch (e) { soft = null; box.firstChild.classList.replace("soft", "plain"); return; }
      }
      root.requestAnimationFrame(frame);
    }
    box.querySelector(".bz-name").textContent = b.name;
    function stopSound() { if (snd) { try { snd.stop(); } catch (e) {} snd = null; } }
    function close() {
      over = true; clearTimeout(wait); clearTimeout(guard); stopSound(); if (soft) soft.stop();
      v.onloadedmetadata = v.onloadeddata = v.onplaying = v.onended = v.onerror = null;
      v.pause(); v.removeAttribute("src"); v.load(); if (v.parentNode) v.parentNode.removeChild(v);
      if (blob) root.URL.revokeObjectURL(blob);
    }
    function end() { if (over) return; close(); done(); }
    function fail() { if (over) return; if (started) return end(); close(); fallback(); }
    function sound() {   // join the picture where it is now
      if (over || !started || !buf || snd || !AC || AC.state !== "running" || v.currentTime >= buf.duration) return;
      snd = AC.createBufferSource(); snd.buffer = buf; snd.connect(AC.destination); snd.start(0, v.currentTime);
    }
    var wait = setTimeout(fail, 6000), guard = setTimeout(end, 16000);
    function begin() { if (over || started) return; started = true; clearTimeout(wait); box.firstChild.classList.add("on"); sound(); frame(); }
    // the phone will not start the video: we move through the film ourselves, picture by picture, so it looks the same
    function byHand() {
      if (over || started || blob) return;
      if (!soft || !root.fetch) return fail();
      root.fetch(b.video).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (d) {
        if (over || started) return;
        blob = root.URL.createObjectURL(d);
        v.onloadeddata = function () {
          begin();
          var t0 = 0, sought = 0;
          root.requestAnimationFrame(function step(now) {
            if (over) return;
            if (!t0) t0 = now;
            var t = (now - t0) / 1000;
            if (t >= v.duration) return end();
            if (!v.seeking && now - sought > 60) { sought = now; v.currentTime = t; }
            root.requestAnimationFrame(step);
          });
        };
        v.src = blob; v.load();
      }).catch(fail);
    }
    v.muted = true;
    v.onplaying = begin;
    v.onended = end; v.onerror = fail;
    if (!b.silent && AC && AC.state === "running" && root.fetch) root.fetch(b.video).then(function (r) { return r.arrayBuffer(); })
      .then(function (a) { AC.decodeAudioData(a, function (d) { buf = d; sound(); }, function () {}); }).catch(function () {});
    v.src = b.video;
    var p = v.play(); if (p && p.catch) p.catch(function (e) { if (e && e.name === "NotAllowedError") byHand(); else fail(); });
  }

  // box = #giftFx, getSrc() = best picture we have right now, caption = the "who sent it" line
  function play(box, id, price, getSrc, caption, done, noFilm) {
    if (B[id].video && !noFilm) return playVideo(box, B[id], caption, done, function () { play(box, id, price, getSrc, caption, done, true); });
    if (!B[id].t) {   // only a film, and this phone can't play it: show its picture
      box.className = "beast film";
      box.innerHTML = '<div class="bz-film on"><div class="bz-name"></div><img alt="" style="display:block;margin:0 auto;width:min(100%,62vh)"></div>' + caption;
      box.querySelector("img").src = getSrc(); box.querySelector(".bz-name").textContent = B[id].name;
      return setTimeout(done, 4000);
    }
    var dur = duration(id, price), b = B[id];
    box.className = "beast";
    box.innerHTML = '<canvas class="bz-back"></canvas><canvas class="bz-gl"></canvas>' + caption;
    var cs = box.querySelectorAll("canvas"), scene = null, snd = null, t0 = 0, over = false, asked = Date.now();
    function end() {
      if (over) return; over = true;
      clearTimeout(guard);
      if (scene) scene.stop();
      if (snd) { try { snd.stop(); } catch (e) {} }
      done();
    }
    var guard = setTimeout(end, dur + 5000);   // never block the next gift
    function load() {
      var src = getSrc();
      // wait a moment for the big picture before taking the small one
      if (/^data:image\/svg/.test(src) && Date.now() - asked < 4000) return setTimeout(load, 200);
      var img = new Image();
      img.onload = function () {
        if (over) return;
        var W = box.clientWidth || root.innerWidth, H = box.clientHeight || root.innerHeight;   // the box is smaller than the screen when the gift plays behind one person
        try { scene = new Scene(cs[1], cs[0], id, img, W, H, Math.min(1.5, root.devicePixelRatio || 1)); } catch (e) { return end(); }
        snd = playSound(b.t, dur / 1000);
        if (navigator.vibrate) setTimeout(function () { try { navigator.vibrate(b.t === "lion" ? [120, 60, 90, 40, 120] : [90, 40, 120, 40, 90]); } catch (e) {} }, dur * (b.t === "lion" ? LAND : .39));
        var drawn = 0, frame = function (now) {
          if (over) return;
          if (!t0) t0 = now;
          var t = (now - t0) / 1000;
          if (t * 1000 >= dur) return end();
          if (now - drawn > 30) { drawn = now; scene.draw(t, dur / 1000); }   // 30 a second is enough
          root.requestAnimationFrame(frame);
        };
        root.requestAnimationFrame(frame);
      };
      img.onerror = end;
      img.src = src;
    }
    load();
  }

  var api = { NEW6: NEW6, NEW: NEW, NEW2: NEW2, NEW3: NEW3, NEW4: NEW4, NEW5: NEW5, NEW7: NEW7, NEW8: NEW8, has: has, film: function (id) { return !!(B[id] && B[id].video); }, duration: duration, play: play, synth: synth, unlock: unlock, Scene: Scene, type: function (id) { return B[id].t; } };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (root.document) {
    root.TVBEAST = api;
    ["pointerdown", "touchend", "click"].forEach(function (ev) { root.document.addEventListener(ev, unlock, { capture: true, passive: true }); });
    ["touchend", "click"].forEach(function (ev) { root.document.addEventListener(ev, wakeVideo, { capture: true, passive: true }); });
    var st = root.document.createElement("style");
    st.textContent = "#giftFx.beast canvas{position:fixed;left:0;top:0;width:100%;height:100%}" +
      "#giftFx.beast .cb{position:fixed;left:50%;bottom:19%;margin:0;translate:-50% 0;z-index:2}" +
      "#giftFx.film{background:radial-gradient(75% 45% at 50% 46%,rgba(20,10,60,.55),rgba(0,0,0,.18) 80%,transparent)}" +
      "#giftFx.film.dim{background:rgba(2,1,4,.9)}#giftFx.film.cut,#giftFx.film.open{background:none}#giftFx.film.open .bz-film{top:50%}" +
      "#giftFx .bz-film{position:fixed;left:0;right:0;top:46%;transform:translateY(-50%);text-align:center;opacity:0;transition:opacity .5s}" +
      "#giftFx .bz-film.on{opacity:1}" +
      "#giftFx.film .bz-film canvas,#giftFx.film .bz-film video{display:block;position:static;margin:0 auto;width:min(100%,62vh);height:auto}" +
      "#giftFx .bz-film.soft video{position:absolute;left:0;bottom:0;width:2px;opacity:.01}#giftFx .bz-film.plain canvas{display:none}" +
      "#giftFx .bz-name{font-weight:900;font-size:30px;color:#fff;text-shadow:0 0 18px #8fd8ff,0 2px 8px #000;direction:ltr}";
    root.document.head.appendChild(st);
  }
})(typeof window !== "undefined" ? window : globalThis);
