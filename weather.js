/* TinVin LIVE weather in 3D: snow, rain, stars, aurora, sea waves, fireworks and rose petals drawn over the video.
   The host picks one; the server tells every phone. This file is only downloaded when a LIVE uses weather.
   Real 3D (WebGL, no library): everything has a place in space, near things are big and soft, far things small,
   and the camera sways a little. Light on phones: one canvas, at most 30 pictures a second, and it draws less
   by itself when a phone is slow. */
(function () {
  "use strict";
  var LIST = [["", "🚫", "Off"], ["snow", "❄️", "Snow"], ["rain", "🌧️", "Rain"], ["stars", "🌠", "Stars"], ["aurora", "🌌", "Aurora"],
    ["waves", "🌊", "Sea waves"], ["fireworks", "🎆", "Fireworks"], ["petals", "🌹", "Rose petals"]];
  var TAU = Math.PI * 2, STEP = 1000 / 30, F = 1.732;        // F = how wide the camera sees (60 degrees high)
  var cv = null, gl = null, W = 0, H = 0, A = .5;             // A = width / height
  var id = "", scene = null, next = null;                     // next = what comes after the fade out
  var alpha = 0, raf = 0, last = 0, clock = 0, intro = 0;   // intro: 1 -> 0 while a scene makes its entrance
  var quality = 1, slow = 0, drawn = 0;
  var calm = window.matchMedia ? matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  var P = null, atlas = null, buf = null, extra = [];         // GPU things
  var V = new Float32Array(9 * 6 * 4200), n = 0;               // the triangles of one picture
  var cam = new Float32Array(16), flat = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]);

  function rnd(a, b) { return a + Math.random() * (b - a); }
  function many(k) { return Math.max(4, Math.round(k * quality * Math.max(1, Math.min(1.5, A / .55)))); }
  function fill(k, make) { var a = []; for (var i = 0; i < k; i++) a.push(make(i)); return a; }
  // half the width / height that the camera sees at distance d
  function hh(d) { return d / F; }
  function hw(d) { return d / F * A; }

  /* ---------------- the little pictures (painted once on one sheet of 4 x 4) ---------------- */
  var DOT = 0, FLAKE = 1, BOKEH = 2, GLOW = 3, FLARE = 4, PETAL = 5, STREAK = 6, RING = 7, WHITE = 8, BUBBLE = 9, CLOUD = 10, DROP = 11, DOLPHIN = 12, WING = 13, RAY = 14, MOON = 15;
  function paintAtlas() {
    var c = document.createElement("canvas"); c.width = c.height = 512;
    var g = c.getContext("2d");
    function cell(i, paint) { g.save(); g.translate((i % 4) * 128, Math.floor(i / 4) * 128); g.beginPath(); g.rect(1, 1, 126, 126); g.clip(); paint(); g.restore(); }
    function radial(stops) {
      var k = g.createRadialGradient(64, 64, 0, 64, 64, 62);
      stops.forEach(function (s) { k.addColorStop(s[0], "rgba(255,255,255," + s[1] + ")"); });
      g.fillStyle = k; g.fillRect(0, 0, 128, 128);
    }
    cell(DOT, function () { radial([[0, 1], [.35, .85], [.7, .25], [1, 0]]); });
    cell(FLAKE, function () {
      radial([[0, .55], [.5, .12], [1, 0]]);
      g.translate(64, 64); g.strokeStyle = "#fff"; g.lineCap = "round";
      for (var i = 0; i < 6; i++) {
        g.rotate(TAU / 6); g.lineWidth = 5; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -56); g.stroke();
        g.lineWidth = 3.5; g.beginPath();
        [[-22, 16], [-37, 13], [-49, 8]].forEach(function (b) { g.moveTo(0, b[0]); g.lineTo(b[1], b[0] - b[1]); g.moveTo(0, b[0]); g.lineTo(-b[1], b[0] - b[1]); });
        g.stroke();
      }
      g.fillStyle = "#fff"; g.beginPath(); for (i = 0; i < 6; i++) g.lineTo(13 * Math.cos(i * TAU / 6), 13 * Math.sin(i * TAU / 6)); g.fill();
    });
    cell(BOKEH, function () { radial([[0, .5], [.55, .55], [.78, .7], [1, 0]]); });
    cell(GLOW, function () { radial([[0, 1], [.1, 1], [.22, .45], [.5, .12], [1, 0]]); });
    cell(FLARE, function () {
      radial([[0, 1], [.08, .9], [.2, .25], [.6, .04], [1, 0]]);
      [0, 1].forEach(function (turn) {
        g.save(); g.translate(64, 64); g.rotate(turn * Math.PI / 2);
        var k = g.createLinearGradient(-62, 0, 62, 0);
        k.addColorStop(0, "rgba(255,255,255,0)"); k.addColorStop(.5, "rgba(255,255,255,.95)"); k.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = k; g.beginPath(); g.moveTo(-62, 0); g.lineTo(0, -2.6); g.lineTo(62, 0); g.lineTo(0, 2.6); g.fill(); g.restore();
      });
    });
    cell(PETAL, function () {
      var k = g.createRadialGradient(64, 122, 6, 64, 66, 76);
      k.addColorStop(0, "#fff"); k.addColorStop(.18, "#b4b4b4"); k.addColorStop(.6, "#e8e8e8"); k.addColorStop(1, "#fff");
      g.fillStyle = k; g.beginPath(); g.moveTo(64, 124); g.bezierCurveTo(-6, 88, -4, 14, 42, 6); g.quadraticCurveTo(56, 4, 64, 18);
      g.quadraticCurveTo(72, 4, 86, 6); g.bezierCurveTo(132, 14, 134, 88, 64, 124); g.fill();
      g.strokeStyle = "rgba(90,90,90,.28)"; g.lineWidth = 2;
      [[34, 30], [50, 24], [64, 30], [78, 24], [94, 30]].forEach(function (e) { g.beginPath(); g.moveTo(64, 120); g.quadraticCurveTo(64 + (e[0] - 64) * .5, 80, e[0], e[1]); g.stroke(); });
    });
    cell(STREAK, function () {
      for (var x = 0; x < 128; x++) {
        var side = Math.pow(Math.max(0, 1 - Math.abs(x - 64) / 62), 2.2);
        var k = g.createLinearGradient(0, 0, 0, 128);
        k.addColorStop(0, "rgba(255,255,255,0)"); k.addColorStop(.82, "rgba(255,255,255," + side + ")"); k.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = k; g.fillRect(x, 0, 1, 128);
      }
    });
    cell(RING, function () { radial([[0, 0], [.66, 0], [.82, 1], [.97, 0], [1, 0]]); });
    cell(WHITE, function () { g.fillStyle = "#fff"; g.fillRect(0, 0, 128, 128); });
    cell(BUBBLE, function () {
      radial([[0, .05], [.6, .1], [.84, .75], [.95, 0], [1, 0]]);
      g.fillStyle = "rgba(255,255,255,.95)"; g.beginPath(); g.ellipse(44, 42, 13, 8, -.7, 0, TAU); g.fill();
    });
    cell(CLOUD, function () { radial([[0, .9], [.3, .55], [.65, .16], [1, 0]]); });
    cell(DROP, function () { radial([[0, 1], [.5, .9], [.75, 0], [1, 0]]); });
    cell(DOLPHIN, function () {           // swimming to the right
      g.fillStyle = "#fff"; g.beginPath(); g.moveTo(124, 68); g.quadraticCurveTo(108, 62, 100, 54); g.bezierCurveTo(88, 42, 74, 40, 66, 42);
      g.quadraticCurveTo(58, 24, 40, 20); g.quadraticCurveTo(50, 36, 46, 48); g.bezierCurveTo(32, 56, 22, 68, 18, 80);
      g.quadraticCurveTo(6, 82, 2, 96); g.quadraticCurveTo(14, 90, 20, 94); g.quadraticCurveTo(18, 106, 24, 114); g.quadraticCurveTo(30, 98, 30, 86);
      g.bezierCurveTo(42, 74, 54, 70, 66, 72); g.quadraticCurveTo(62, 88, 52, 96); g.quadraticCurveTo(74, 90, 82, 72); g.quadraticCurveTo(104, 76, 124, 68); g.fill();
    });
    cell(WING, function () {              // one butterfly wing, the body is on the left edge
      var k = g.createRadialGradient(2, 64, 4, 40, 60, 92);
      k.addColorStop(0, "#666"); k.addColorStop(.35, "#fff"); k.addColorStop(.72, "#ddd"); k.addColorStop(1, "#777");
      g.fillStyle = k; g.beginPath(); g.moveTo(2, 62); g.bezierCurveTo(30, 4, 110, -6, 122, 26); g.bezierCurveTo(128, 54, 80, 66, 2, 66); g.fill();
      g.beginPath(); g.moveTo(2, 66); g.bezierCurveTo(70, 64, 108, 90, 88, 112); g.bezierCurveTo(62, 134, 18, 104, 2, 70); g.fill();
      g.fillStyle = "rgba(255,255,255,.95)"; [[108, 24], [112, 40], [98, 14], [82, 106]].forEach(function (d) { g.beginPath(); g.arc(d[0], d[1], 4, 0, TAU); g.fill(); });
    });
    cell(RAY, function () {               // a soft beam of light, narrow at the top
      for (var y = 0; y < 128; y++) {
        var half = 6 + y * .42, k = g.createLinearGradient(64 - half, 0, 64 + half, 0), a = Math.sin(Math.min(1, y / 30) * Math.PI / 2) * (1 - y / 128);
        k.addColorStop(0, "rgba(255,255,255,0)"); k.addColorStop(.5, "rgba(255,255,255," + a + ")"); k.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = k; g.fillRect(64 - half, y, half * 2, 1);
      }
    });
    cell(MOON, function () {
      radial([[0, 0], [1, 0]]);
      g.fillStyle = "#fff"; g.beginPath(); g.arc(64, 64, 50, 0, TAU); g.fill();
      g.fillStyle = "rgba(150,165,195,.4)"; [[46, 46, 12], [78, 74, 16], [50, 86, 8], [82, 40, 7]].forEach(function (d) { g.beginPath(); g.arc(d[0], d[1], d[2], 0, TAU); g.fill(); });
    });
    return c;
  }

  /* ---------------- GPU ---------------- */
  function program(vs, fs, attrs) {
    function sh(type, src) { var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
    var p = gl.createProgram();
    gl.attachShader(p, sh(gl.VERTEX_SHADER, vs));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, "precision mediump float;\n" + fs));
    attrs.forEach(function (a, i) { gl.bindAttribLocation(p, i, a); });
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || "shader");
    var u = {};
    return { p: p, n: attrs.length, u: function (k) { return u[k] !== undefined ? u[k] : (u[k] = gl.getUniformLocation(p, k)); } };
  }
  function use(pr) {
    gl.useProgram(pr.p);
    for (var i = 0; i < 3; i++) if (i < pr.n) gl.enableVertexAttribArray(i); else gl.disableVertexAttribArray(i);
  }
  function setup() {
    // one blend for everything: a picture can cover (add = 0) or only add light (add = 1)
    P = program(
      "attribute vec3 p;attribute vec2 t;attribute vec4 c;uniform mat4 m;varying vec2 vt;varying vec4 vc;varying float va;" +
      "void main(){gl_Position=m*vec4(p,1.0);vt=t;float k=floor(c.a);vc=vec4(c.rgb,fract(c.a)/0.99);va=k;}",
      "uniform sampler2D s;uniform float fade;varying vec2 vt;varying vec4 vc;varying float va;" +
      "void main(){vec4 x=texture2D(s,vt);float a=x.a*vc.a*fade;gl_FragColor=vec4(x.rgb*vc.rgb*a,a*(1.0-va*0.5));}",
      ["p", "t", "c"]);
    buf = gl.createBuffer();
    atlas = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, atlas);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, paintAtlas());
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }

  /* ---------------- drawing helpers ---------------- */
  // glowing = how much the picture is light (0 = a solid thing, 2 = pure light)
  function vert(x, y, z, u, v, r, g, b, a, glowing) {
    V[n++] = x; V[n++] = y; V[n++] = z; V[n++] = u; V[n++] = v;
    V[n++] = r; V[n++] = g; V[n++] = b; V[n++] = glowing + Math.max(0, Math.min(1, a)) * .99;
  }
  function uvs(cell) { var u = (cell % 4) / 4, v = Math.floor(cell / 4) / 4, e = 3 / 512; return [u + e, v + e, u + .25 - e, v + .25 - e]; }
  var UV = []; for (var q = 0; q < 16; q++) UV.push(uvs(q));
  // plain colour reads one spot in the middle of its cell (no dark edges from the neighbour pictures)
  UV[WHITE] = [(WHITE % 4) / 4 + .125, Math.floor(WHITE / 4) / 4 + .125, (WHITE % 4) / 4 + .125, Math.floor(WHITE / 4) / 4 + .125];
  // four corners in space -> two triangles. c = [r,g,b,a] (same) or a list of four
  function quad4(p0, p1, p2, p3, cell, c, glowing) {
    if (n + 54 > V.length) return;
    var u = UV[cell], C = typeof c[0] === "number" ? [c, c, c, c] : c;
    var Q = [p0, p1, p2, p3], T = [[u[0], u[1]], [u[2], u[1]], [u[2], u[3]], [u[0], u[3]]], o = [0, 1, 2, 0, 2, 3];
    for (var i = 0; i < 6; i++) { var k = o[i], p = Q[k], t = T[k], col = C[k]; vert(p[0], p[1], p[2], t[0], t[1], col[0], col[1], col[2], col[3], glowing); }
  }
  // a picture facing the camera, turned by ang
  function sprite(x, y, z, s, ang, cell, r, g, b, a, glowing) {
    var cs = Math.cos(ang) * s, sn = Math.sin(ang) * s;
    quad4([x - cs - sn, y - sn + cs, z], [x + cs - sn, y + sn + cs, z], [x + cs + sn, y + sn - cs, z], [x - cs + sn, y - sn - cs, z], cell, [r, g, b, a], glowing || 0);
  }
  // a line of light from (x0,y0,z0) = tail to (x1,y1,z1) = head
  function streak(x0, y0, z0, x1, y1, z1, w, r, g, b, a, glowing) {
    var dx = x1 - x0, dy = y1 - y0, l = Math.sqrt(dx * dx + dy * dy) || 1, px = -dy / l * w, py = dx / l * w;
    quad4([x0 - px, y0 - py, z0], [x0 + px, y0 + py, z0], [x1 + px, y1 + py, z1], [x1 - px, y1 - py, z1], STREAK, [r, g, b, a], glowing || 0);
  }
  // a picture lying flat on the floor (true perspective)
  function floor(x, y, z, s, cell, r, g, b, a, glowing) {
    quad4([x - s, y, z - s], [x + s, y, z - s], [x + s, y, z + s], [x - s, y, z + s], cell, [r, g, b, a], glowing || 0);
  }
  function flush(m) {
    if (!n) return;
    use(P);
    gl.uniformMatrix4fv(P.u("m"), false, m); gl.uniform1f(P.u("fade"), alpha);
    gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, V.subarray(0, n), gl.DYNAMIC_DRAW);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 36, 0);
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 36, 12);
    gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 36, 20);
    gl.drawArrays(gl.TRIANGLES, 0, n / 9);
    n = 0;
  }
  // colour wash over the whole picture: stops = [height 0 (top) .. 1 (bottom), r, g, b, a]
  function wash(stops, glowing) {
    for (var i = 0; i + 1 < stops.length; i++) {
      var s = stops[i], e = stops[i + 1], y0 = 1 - s[0] * 2, y1 = 1 - e[0] * 2;
      var c0 = [s[1], s[2], s[3], s[4]], c1 = [e[1], e[2], e[3], e[4]];
      quad4([-1, y0, 0], [1, y0, 0], [1, y1, 0], [-1, y1, 0], WHITE, [c0, c0, c1, c1], glowing || 0);
    }
    flush(flat);
  }
  // a picture stuck to the screen itself: x, y from -1 to 1, size in half screen widths
  function lens(x, y, sx, sy, cell, r, g, b, a, glowing, turn) {
    var c = Math.cos(turn || 0), sn = Math.sin(turn || 0);
    function pt(u, v) { var px = u * sx, py = v * sy; return [x + px * c - py * sn, y + (px * sn + py * c) * A, 0]; }
    quad4(pt(-1, 1), pt(1, 1), pt(1, -1), pt(-1, -1), cell, [r, g, b, a], glowing || 0);
  }
  // sun or moon beams falling from a point above the screen
  function beams(t, x, y, col, power) {
    for (var i = 0; i < 6; i++) {
      var turn = (i - 2.5) * .24 + Math.sin(t * .35 + i * 2.1) * .07, len = 2.4;
      var cx = x + Math.sin(turn) * len * .5 / A * .9, cy = y - Math.cos(turn) * len * .5;
      lens(cx, cy, .3 + .12 * (i % 3), len * .5 / A, RAY, col[0], col[1], col[2], power * (.55 + .45 * Math.sin(t * .8 + i * 1.7)), 2, turn);
    }
    flush(flat);
  }
  // a band of light that crosses the screen once when the weather arrives
  function sweep(col) {
    if (intro <= 0) return;
    var u = 1 - intro;
    lens(-2 + u * 4, 0, .5, 3, STREAK, col[0], col[1], col[2], Math.sin(u * Math.PI) * .42, 2, 1.95);
    flush(flat);
  }

  // the camera: it sways a little, so near and far things move differently (that is what the eye reads as 3D)
  // shift = where the horizon is (0 = middle, .4 = lower part of the screen)
  function camera(t, shift, sway) {
    var k = sway === undefined ? 1 : sway;
    var ez = intro * intro * 7;
    var ex = Math.sin(t * .31) * .35 * k, ey = Math.sin(t * .23 + 1) * .18 * k, roll = Math.sin(t * .19) * .012 * k + intro * intro * .14;
    var fx = F / A, c = Math.cos(roll), s = Math.sin(roll), near = .5, far = 120;
    var zz = -(far + near) / (far - near), zw = -2 * far * near / (far - near);
    cam.set([fx * c, F * s, 0, 0, -fx * s, F * c, 0, 0, 0, shift, zz, -1,
      -fx * (c * ex - s * ey), -F * (s * ex + c * ey) - ez * shift, zw - ez * zz, ez]);
    return cam;
  }

  /* ---------------- scenes: each prepares its things and gives back draw(dt, t) ---------------- */
  var SCENES = {
    snow: function () {
      function born(p, top) {
        p.d = 3 + Math.pow(Math.random(), .7) * 23; p.x = rnd(-1.25, 1.25) * hw(p.d);
        p.y = top ? hh(p.d) * 1.15 : rnd(-1.1, 1.1) * hh(p.d); return p;
      }
      var S = fill(many(520), function () { return born({ v: rnd(.55, 1.15), p: rnd(0, TAU), s: rnd(.035, .075), a: rnd(0, TAU), va: rnd(-.9, .9), f: rnd(.6, 2) }, false); });
      var near = fill(many(9), function () { return { d: rnd(1.6, 2.6), x: rnd(-1.2, 1.2), y: rnd(-1, 1), v: rnd(.45, .8), p: rnd(0, TAU), s: rnd(.07, .14) }; });
      return function (dt, t) {
        wash([[0, .55, .68, .95, .2], [.4, .6, .72, .95, .02], [.78, .8, .88, 1, .02], [1, .93, .96, 1, .5]]);
        var wind = Math.sin(t * .21) * .55 + Math.sin(t * .57) * .2;
        var gust = Math.pow(Math.max(0, Math.sin(t * .55 + .6)), 3);     // every few seconds the wind whirls the snow round
        lens(.56, .66, .34, .34, CLOUD, .7, .8, 1, .5, 2); lens(.56, .66, .13, .13, MOON, .97, .98, 1, .95, 1); flush(flat);
        beams(t, .56, .72, [.7, .8, 1], .17);
        // soft drifts of snow lying at the bottom, far to near
        for (var k = 0; k < 9; k++) { var d = 14 - k * 1.1, x = Math.sin(k * 7.3) * hw(d); sprite(x, -hh(d) * 1.04, -d, d * .17, 0, CLOUD, .95, .97, 1, .5, 0); }
        S.sort(function (a, b) { return b.d - a.d; });
        for (var i = 0; i < S.length; i++) {
          var p = S[i];
          p.y -= p.v * dt; p.x += (wind + Math.sin(t * p.f + p.p) * .28) * dt; p.a += p.va * dt;
          if (p.y < -hh(p.d) * 1.15) born(p, true);
          if (gust > 0) { var spin = gust * dt * 1.5, dz = p.d - 9, cs = Math.cos(spin), sn = Math.sin(spin), px = p.x; p.x = px * cs - dz * sn; p.d = Math.max(2.6, 9 + px * sn + dz * cs); p.y += gust * dt * .35; }
          if (p.x > hw(p.d) * 1.3) p.x = -hw(p.d) * 1.25; else if (p.x < -hw(p.d) * 1.3) p.x = hw(p.d) * 1.25;
          var fog = Math.max(.28, 1 - (p.d - 3) / 30);
          if (p.d < 10) {   // near flakes are real crystals that tumble in the air
            var s = p.s * 1.55, c = Math.cos(p.a), sn = Math.sin(p.a), turn = Math.cos(t * p.f + p.p);
            var ux = c * s, uy = sn * s, vx = -sn * s * turn, vy = c * s * turn, vz = Math.sin(t * p.f + p.p) * s;
            quad4([p.x - ux + vx, p.y - uy + vy, -p.d + vz], [p.x + ux + vx, p.y + uy + vy, -p.d + vz], [p.x + ux - vx, p.y + uy - vy, -p.d - vz], [p.x - ux - vx, p.y - uy - vy, -p.d - vz],
              FLAKE, [.97, .98, 1, .95 * fog], 0);
          } else sprite(p.x, p.y, -p.d, p.s, 0, DOT, .93, .96, 1, fog, 0);
          if (i % 23 === 0) { var gl1 = Math.pow(Math.max(0, Math.sin(t * p.f * 2 + p.p)), 8); if (gl1 > .05) sprite(p.x, p.y, -p.d, .22 * gl1, t, FLARE, .85, .92, 1, gl1, 2); }
        }
        // a few flakes right in front of the lens, out of focus
        for (var j = 0; j < near.length; j++) {
          var f = near[j]; f.y -= f.v * dt / f.d * 1.4; f.x += (wind * .25 + Math.sin(t * .8 + f.p) * .1) * dt;
          if (f.y < -1.2) { f.y = 1.2; f.x = rnd(-1.2, 1.2); }
          sprite(f.x * hw(f.d), f.y * hh(f.d), -f.d, f.s, 0, BOKEH, .96, .98, 1, .34, 0);
        }
        flush(camera(t, 0, 2));
        sweep([.8, .9, 1]);
      };
    },

    rain: function () {
      var GROUND = -3.2;
      function born(p, top) {
        p.d = 3.5 + Math.pow(Math.random(), .8) * 24; p.x = rnd(-1.35, 1.35) * hw(p.d);
        p.y = top ? hh(p.d) * rnd(1.05, 1.5) : rnd(-1, 1.4) * hh(p.d); return p;
      }
      var S = fill(many(340), function () { return born({ v: rnd(11, 15) }, false); });
      var rings = [], clouds = fill(9, function (i) { return { x: rnd(-1.2, 1.2), y: rnd(.82, 1.12), d: 26 + i, s: rnd(5, 9) }; });
      var flash = 0, nextFlash = rnd(1.6, 3), where = 0, bolt = [];
      var glass = fill(14, function () { return { x: rnd(-.95, .95), y: rnd(-.8, 1.1), s: rnd(.018, .045), v: 0, wait: rnd(0, 4), trail: 0 }; });
      function fork(x, y, step, len, w) {
        for (var i = 0; i < len; i++) {
          var nx = x + rnd(-1.4, 1.4), ny = y - step * rnd(.6, 1.4);
          bolt.push([x, y, nx, ny, w]);
          if (w > .07 && Math.random() < .22) fork(nx, ny, step * .7, 4, w * .45);
          x = nx; y = ny;
        }
      }
      return function (dt, t) {
        wash([[0, .08, .12, .22, .55], [.35, .12, .18, .3, .24], [.75, .14, .2, .32, .14], [1, .2, .28, .42, .4]]);
        // far lightning: one soft glow inside the clouds, never a hard or repeated flash
        if (t > nextFlash) { flash = 1; where = rnd(-.7, .7); nextFlash = t + rnd(7, 12); bolt = []; fork(where * hw(30), hh(30) * .9, hh(30) * .13, 9, .16); }
        var light = flash > 0 ? Math.sin(flash * Math.PI) : 0; flash -= dt * 1.1;
        for (var k = 0; k < clouds.length; k++) {
          var c = clouds[k]; c.x += dt * .006 * (1 + k % 3); if (c.x > 1.4) c.x = -1.4;
          var lit = light * Math.max(0, 1 - Math.abs(c.x - where));
          sprite(c.x * hw(c.d), c.y * hh(c.d), -c.d, c.s, 0, CLOUD, .2 + lit * .7, .24 + lit * .7, .34 + lit * .66, .8, 0);
        }
        if (light > 0) {
          sprite(where * hw(30), hh(30) * .75, -30, 14, 0, CLOUD, .8, .86, 1, light * .5, 2);
          bolt.forEach(function (b) {
            streak(b[0], b[1], -30, b[2], b[3], -30, b[4] * 3.2, .55, .65, 1, light * .5, 2);
            quad4([b[0] - b[4] * .4, b[1], -30], [b[0] + b[4] * .4, b[1], -30], [b[2] + b[4] * .4, b[3], -30], [b[2] - b[4] * .4, b[3], -30], WHITE, [.95, .97, 1, light * .9], 2);
          });
        }
        for (var mk = 0; mk < 6; mk++) { var md = 9 + mk * 2; sprite((((mk * .37 + t * .035) % 1) * 3 - 1.5) * hw(md), GROUND + .4, -md, md * .2, 0, CLOUD, .5, .6, .78, .22, 0); }
        for (var i = 0; i < S.length; i++) {
          var p = S[i];
          p.y -= p.v * dt; p.x -= p.v * .12 * dt;
          if (p.y < Math.max(GROUND, -hh(p.d) * 1.2)) {
            if (p.y < GROUND + .5 && p.d < 17 && rings.length < 60) rings.push({ x: p.x, z: -p.d, a: 0 });
            born(p, true); continue;
          }
          var len = .7, fog = Math.max(.25, 1 - p.d / 32);
          streak(p.x + len * .12, p.y + len, -p.d, p.x, p.y, -p.d, .016, .78, .87, 1, .85 * fog + .1, 1);
        }
        // every drop that lands makes a ring on the wet floor, and small drops jump up
        for (var j = rings.length - 1; j >= 0; j--) {
          var r = rings[j]; r.a += dt * 1.9;
          if (r.a >= 1) { rings.splice(j, 1); continue; }
          floor(r.x, GROUND, r.z, .08 + r.a * .42, RING, .82, .9, 1, .75 * (1 - r.a), 1);
          if (r.a < .5) for (var m = -1; m <= 1; m += 2) sprite(r.x + m * r.a * .3, GROUND + Math.sin(r.a * 2 * Math.PI) * .22, r.z, .028, 0, DROP, .9, .95, 1, .8, 1);
        }
        flush(camera(t, 0, 1.6));
        // drops on the glass of the camera: they swell, then run down and leave a wet line
        glass.forEach(function (d) {
          if (d.wait > 0) d.wait -= dt; else { d.v = Math.min(1.1, d.v + dt * (.35 + Math.sin(t * 7 + d.x * 9) * .9)); d.v = Math.max(.02, d.v); d.y -= d.v * dt; d.trail = Math.min(.3, d.trail + d.v * dt); }
          if (d.y < -1.1) { d.y = rnd(-.2, 1.1); d.x = rnd(-.95, .95); d.v = 0; d.trail = 0; d.wait = rnd(.5, 4); d.s = rnd(.018, .045); }
          if (d.trail > .02) lens(d.x, d.y + d.trail / 2, d.s * .8, d.trail / 2 / A, STREAK, .7, .82, 1, .28, 1, Math.PI);
          lens(d.x, d.y, d.s, d.s * 1.25, BUBBLE, .9, .95, 1, .95, 1);
        });
        flush(flat);
        sweep([.6, .75, 1]);
      };
    },

    stars: function () {
      var TINT = [[1, 1, 1], [1, .87, .6], [.66, .8, 1], [1, .72, .85]];
      function born(p, far) {
        p.d = far ? 40 : rnd(2, 40);
        p.x = rnd(-1, 1) * hw(40) * .8; p.y = rnd(-1, 1) * hh(40) * .8; return p;
      }
      var S = fill(many(330), function (i) { return born({ p: rnd(0, TAU), v: rnd(.8, 3), s: i % 19 === 0 ? rnd(.22, .34) : rnd(.045, .11), big: i % 19 === 0, c: TINT[i % 4] }, false); });
      var NEB = [[.45, .2, .85], [.1, .35, .9], [.85, .2, .55], [.15, .6, .75], [.35, .15, .7]];
      var neb = NEB.map(function (c, i) { return { x: Math.sin(i * 2.4) * .8, y: .75 - i * .33, d: 34 + i, s: rnd(8, 13), c: c, p: rnd(0, TAU) }; });
      var shots = [], nextShot = .7;
      var gal = fill(many(520), function (i) {
        var u = Math.pow(Math.random(), .8), arm = i % 3;
        return { r: u, a: arm * TAU / 3 + u * 5.2 + rnd(-.42, .42) * (1.1 - u * .6), h: rnd(-.06, .06) * (1 - u), s: rnd(.055, .12), p: rnd(0, TAU),
          c: u < .28 ? [1, .86, .62] : i % 7 === 0 ? [1, .55, .82] : [.6, .76, 1] };
      });
      return function (dt, t) {
        wash([[0, .02, .02, .11, .72], [.5, .07, .03, .18, .42], [1, .02, .04, .13, .5]]);
        var rush = intro * intro * 34;
        var gd = 20, R = hw(gd) * 1.05, gy = hh(gd) * .5, ct = Math.cos(1.02), st = Math.sin(1.02);
        sprite(0, gy, -gd, R * .42, 0, CLOUD, 1, .8, .6, .6 + .08 * Math.sin(t * 2), 2);
        gal.forEach(function (q) {
          var a = q.a + t * (.32 - q.r * .14), x = Math.cos(a) * q.r * R, z = Math.sin(a) * q.r * R, y = q.h * R;
          var y1 = y * ct - z * st * .72, z1 = y * st + z * ct * .72;
          sprite(x * .97 - y1 * .22, gy + x * .22 + y1 * .97, -gd + z1, q.s * 1.5, 0, GLOW, q.c[0], q.c[1], q.c[2], (.75 + .25 * Math.sin(t * 2.2 + q.p)) * (1 - q.r * .3), 2);
        });
        neb.forEach(function (o) { sprite(o.x * hw(o.d), o.y * hh(o.d), -o.d, o.s * (1 + .08 * Math.sin(t * .4 + o.p)), 0, CLOUD, o.c[0], o.c[1], o.c[2], .3, 2); });
        // we fly slowly through the stars
        for (var i = 0; i < S.length; i++) {
          var p = S[i]; p.d -= dt * (2.6 + rush);
          if (p.d < 2) born(p, true);
          var k = .5 + .5 * Math.sin(t * p.v + p.p), a = (.35 + .65 * k) * Math.min(1, (40 - p.d) / 8) * Math.min(1, (p.d - 2) / 2.5);
          sprite(p.x, p.y, -p.d, p.s * (p.big ? .8 + .35 * k : 1.3), 0, p.big ? FLARE : GLOW, p.c[0], p.c[1], p.c[2], a, 2);
          if (intro > .02) streak(p.x, p.y, -p.d - intro * intro * 9, p.x, p.y, -p.d, p.s * .7, p.c[0], p.c[1], p.c[2], a * intro, 2);
        }
        if (t > nextShot && shots.length < 3) {
          var side = Math.random() < .5 ? -1 : 1;
          shots.push({ x: side * rnd(.6, 1.3), y: rnd(.35, .95), d: rnd(9, 16), vx: -side * rnd(1.1, 1.7), vy: -rnd(.35, .7), vd: rnd(-2.5, 1), a: 0 });
          nextShot = t + rnd(.4, 1.5);
        }
        for (var j = shots.length - 1; j >= 0; j--) {
          var s = shots[j]; s.a += dt * .85;
          if (s.a >= 1) { shots.splice(j, 1); continue; }
          var at = function (u) { var d = s.d + s.vd * u; return [(s.x + s.vx * u) * hw(s.d), (s.y + s.vy * u * A) * hh(s.d), -d]; };
          var h = at(s.a), tail = at(Math.max(0, s.a - .22)), f = Math.sin(s.a * Math.PI);
          streak(tail[0], tail[1], tail[2], h[0], h[1], h[2], .06, .75, .85, 1, f, 2);
          sprite(h[0], h[1], h[2], .3, 0, FLARE, 1, 1, 1, f, 2);
        }
        flush(camera(t, 0, 1.8));
        sweep([.75, .65, 1]);
      };
    },

    aurora: function () {
      // the curtains are real folded sheets hanging in space
      var pr = program(
        "attribute vec3 p;attribute vec2 t;uniform mat4 m;uniform mediump float time,seed;uniform float wide;varying vec2 v;" +
        "void main(){vec3 q=p;float x=t.x;" +
        "q.x*=wide;q.z+=sin(x*7.0+time*.35+seed)*2.6+sin(x*17.0-time*.55+seed*2.0)*.9;" +
        "q.y+=sin(x*5.0+time*.22+seed*1.7)*.3+sin(x*11.0-time*.3+seed)*.13+sin(x*23.0+time*.4)*.04;v=t;gl_Position=m*vec4(q,1.0);}",
        "uniform float time,seed,fade,power;uniform vec3 low,high;varying vec2 v;" +
        "void main(){float x=v.x,h=v.y;" +
        "float ray=.66+.2*sin(x*47.0+time*.9+seed+sin(x*19.0-time*.5)*3.0+h*3.0)+.14*sin(x*113.0-time*1.4+seed*3.0+sin(x*31.0)*4.0);" +
        "float body=smoothstep(0.0,.07,h)*pow(1.0-h,1.6)*1.5;" +
        "float edge=smoothstep(0.0,.16,x)*smoothstep(1.0,.84,x);" +
        "float pulse=.62+.38*sin(x*9.0-time*.7+seed+sin(x*4.0+time*.3)*2.0);" +
        "float run=(x-fract(time*.16+seed*.29)*1.8+.4)*5.0;pulse+=1.1*exp(-run*run);" +
        "vec3 c=mix(low,high,smoothstep(.08,.75,h));c+=vec3(.5)*smoothstep(.16,.02,h)*ray;" +
        "float a=clamp(body*edge*pulse*ray*power*fade,0.0,1.0);gl_FragColor=vec4(c*a,a*.35);}",
        ["p", "t"]);
      var cols = quality > .6 ? 90 : 56, grid = [];
      for (var i = 0; i < cols; i++) {
        var u0 = i / cols, u1 = (i + 1) / cols;
        [[u0, 0], [u1, 0], [u1, 1], [u0, 0], [u1, 1], [u0, 1]].forEach(function (c) { grid.push((c[0] - .5) * 2, c[1], 0, c[0], c[1]); });
      }
      var gb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, gb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(grid), gl.STATIC_DRAW);
      extra.push(gb);
      var CUR = [
        { d: 30, y: .12, h: .9, low: [.55, .2, 1], high: [.95, .2, .6], seed: 4.1, power: .8, x: .2 },
        { d: 23, y: .24, h: .78, low: [.1, 1, .62], high: [.2, .35, 1], seed: 1.3, power: 1, x: -.15 },
        { d: 17, y: .02, h: .66, low: [.15, .95, .85], high: [.6, .25, .95], seed: 7.7, power: .72, x: .1 }];
      var S = fill(many(130), function (i) { var d = rnd(34, 50); return { x: rnd(-1.1, 1.1) * hw(d), y: rnd(-.15, 1) * hh(d), d: d, s: i % 17 === 0 ? .5 : rnd(.08, .17), p: rnd(0, TAU), v: rnd(.8, 2.6) }; });
      function ridge(base, amp, k) {
        var pts = [];
        // a few high peaks of different heights with rough slopes between them
        for (var i = 0; i <= 56; i++) {
          var x = i / 28 - 1, hi = 0;
          for (var j = 0; j < 5; j++) { var cx = -1 + j * .52 + Math.sin(k * 7 + j * 4.3) * .17, tall = .45 + .55 * Math.abs(Math.sin(k * 3 + j * 2.9)); hi = Math.max(hi, tall * (1 - Math.abs(x - cx) / .46)); }
          pts.push([x, base + amp * (hi + Math.sin(i * 1.3 + k) * .012 + Math.sin(i * .5 + k * 5) * .02)]);
        }
        return pts;
      }
      var HILL = [{ p: ridge(-.82, .26, 1.2), c: [.04, .11, .2], top: [.25, .75, .68] }, { p: ridge(-.95, .18, 4.4), c: [.01, .035, .08], top: [.16, .36, .55] }];
      var dust = fill(many(60), function () { return { x: rnd(-1, 1), y: rnd(-1, 1), s: rnd(.008, .018), p: rnd(0, TAU), v: rnd(.04, .1) }; });
      return function (dt, t) {
        wash([[0, .01, .05, .14, .68], [.45, .02, .1, .17, .3], [1, .01, .05, .1, .28]]);
        var m = camera(t, 0, 2.2);
        S.forEach(function (s) { sprite(s.x, s.y, -s.d, s.s, 0, s.s > .4 ? FLARE : GLOW, .9, .95, 1, .4 + .6 * Math.abs(Math.sin(t * s.v * .5 + s.p)), 2); });
        flush(m);
        use(pr);
        gl.uniformMatrix4fv(pr.u("m"), false, m); gl.uniform1f(pr.u("time"), t); gl.uniform1f(pr.u("fade"), alpha);
        gl.bindBuffer(gl.ARRAY_BUFFER, gb);
        gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 20, 0); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 20, 12);
        CUR.forEach(function (c) {
          // place this sheet: its foot at c.y of the half height, c.h half-heights tall
          var tall = c.h * hh(c.d), foot = c.y * hh(c.d), mm = new Float32Array(m);
          for (var r = 0; r < 4; r++) {
            mm[12 + r] = m[12 + r] + m[r] * c.x * hw(c.d) + m[4 + r] * foot + m[8 + r] * -c.d;
            mm[4 + r] = m[4 + r] * tall;
          }
          gl.uniformMatrix4fv(pr.u("m"), false, mm);
          gl.uniform1f(pr.u("wide"), hw(c.d) * 1.7); gl.uniform1f(pr.u("seed"), c.seed); gl.uniform1f(pr.u("power"), c.power);
          gl.uniform3fv(pr.u("low"), c.low); gl.uniform3fv(pr.u("high"), c.high);
          gl.drawArrays(gl.TRIANGLES, 0, grid.length / 5);
        });
        // mountains in front, their snow lit by the colours of the sky
        HILL.forEach(function (h, k) {
          var glow1 = .5 + .3 * Math.sin(t * .7 + k * 2), rise = -intro * intro * .5;
          var top = [h.c[0] + (h.top[0] - h.c[0]) * glow1, h.c[1] + (h.top[1] - h.c[1]) * glow1, h.c[2] + (h.top[2] - h.c[2]) * glow1, .93], low = [h.c[0], h.c[1], h.c[2], .93];
          for (var i = 0; i + 1 < h.p.length; i++) {
            var a = h.p[i], b = h.p[i + 1];
            quad4([a[0], a[1] + rise, 0], [b[0], b[1] + rise, 0], [b[0], b[1] + rise - .12, 0], [a[0], a[1] + rise - .12, 0], WHITE, [top, top, low, low], 0);
            quad4([a[0], a[1] + rise - .12, 0], [b[0], b[1] + rise - .12, 0], [b[0], -1.1, 0], [a[0], -1.1, 0], WHITE, low, 0);
          }
        });
        dust.forEach(function (d) {
          d.y -= d.v * dt; if (d.y < -1) { d.y = 1; d.x = rnd(-1, 1); }
          lens(d.x + Math.sin(t * .6 + d.p) * .04, d.y, d.s, d.s, GLOW, .6, 1, .85, Math.abs(Math.sin(t * 1.7 + d.p)), 2);
        });
        flush(flat);
        sweep([.3, 1, .75]);
      };
    },

    waves: function () {
      // a real sea: a net of points lifted by waves, lit by a low sun, with foam on the tops
      var pr = program(
        "attribute vec2 g;uniform mat4 m;uniform mediump float time;uniform float A;varying vec3 pos,nor;varying float top;" +
        "void w(vec2 p,vec2 d,float len,float amp,float sp,inout float h,inout vec2 s){float k=6.2832/len;float f=dot(d,p)*k+time*sp;" +
        "h+=amp*(sin(f)+.28*sin(2.0*f+1.3));s+=d*amp*k*(cos(f)+.56*cos(2.0*f+1.3));}" +
        "void main(){float d=2.0+g.y*g.y*58.0;vec2 p=vec2(g.x*(d/1.732*A*1.5+2.0),-d);float h=0.0;vec2 s=vec2(0.0);" +
        "w(p,vec2(.20,.98),9.0,.24,1.5,h,s);w(p,vec2(-.55,.83),4.6,.12,1.9,h,s);w(p,vec2(.83,.55),2.7,.065,2.6,h,s);w(p,vec2(-.9,.43),1.5,.03,3.4,h,s);" +
        "top=h;pos=vec3(p.x,h-2.3,p.y);nor=normalize(vec3(-s.x,1.0,-s.y));gl_Position=m*vec4(pos,1.0);}",
        "uniform float fade,time;varying vec3 pos,nor;varying float top;" +
        "void main(){vec3 N=normalize(nor+vec3(sin(pos.x*7.0+time*2.0)*sin(pos.z*5.0-time),0.0,sin(pos.z*6.0+time*2.3)*sin(pos.x*4.0))*.09);" +
        "vec3 E=normalize(-pos),L=normalize(vec3(-.18,.3,-.94));" +
        "float fr=pow(1.0-max(dot(N,E),0.0),3.0);" +
        "vec3 c=mix(vec3(.0,.13,.26),vec3(.02,.46,.55),clamp(top*1.6+.5,0.0,1.0));c=mix(c,vec3(.5,.74,.95),fr*.8);" +
        "float sun=pow(max(dot(reflect(-L,N),E),0.0),60.0);c+=vec3(1.0,.82,.52)*sun*1.3;" +
        "float foam=smoothstep(.24,.43,top+sin(pos.x*9.0+time)*sin(pos.z*11.0)*.06);c=mix(c,vec3(.95,.98,1.0),foam*.85);" +
        "float far=smoothstep(12.0,56.0,-pos.z);c=mix(c,vec3(.55,.62,.82),far);" +
        "float a=(.74+.2*fr+.2*foam)*(1.0-smoothstep(42.0,60.0,-pos.z))*fade;a=clamp(a+sun*.3*fade,0.0,1.0);gl_FragColor=vec4(c*a,a);}",
        ["g"]);
      var cols = quality > .6 ? 70 : 44, rows = quality > .6 ? 100 : 62, net = [];
      // far rows first, so near waves cover far ones
      for (var j = rows - 1; j >= 0; j--) for (var i = 0; i < cols; i++) {
        var x0 = i / cols * 2 - 1, x1 = (i + 1) / cols * 2 - 1, y0 = j / rows, y1 = (j + 1) / rows;
        net.push(x0, y0, x1, y0, x1, y1, x0, y0, x1, y1, x0, y1);
      }
      var nb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, nb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(net), gl.STATIC_DRAW);
      extra.push(nb);
      var spray = fill(many(55), function () { var d = rnd(3, 12); return { d: d, x: rnd(-1.2, 1.2), p: Math.random(), v: rnd(.25, .6), h: rnd(.25, 1.1), s: rnd(.02, .06) }; });
      var SHIFT = .46;                              // the horizon sits low, so faces stay clear
      var SEA = -2.3, jumps = [], nextJump = .9, drops = [], side = 1;
      var gulls = fill(5, function (i) { return { x: rnd(-1, 1), y: rnd(.1, .42), d: rnd(16, 26), v: rnd(.05, .09), p: rnd(0, TAU) }; });
      function splash(x, d) { for (var i = 0; i < 26; i++) drops.push({ x: x + rnd(-.3, .3), y: SEA + .1, d: d + rnd(-.3, .3), vx: rnd(-1.3, 1.3), vy: rnd(1.2, 3.6), a: 0 }); }
      // the dolphin leaps in an arc and always points where it is going
      function dolphin(j) {
        var u = j.a / 1.7, x = j.from + j.dir * j.len * u, y = SEA - .25 + Math.sin(u * Math.PI) * j.h;
        var ang = Math.atan2(Math.cos(u * Math.PI) * Math.PI * j.h, j.len), cs = Math.cos(ang), sn = Math.sin(ang), S1 = 1.2;
        var fx = cs * j.dir * S1, fy = sn * S1, ux = -sn * j.dir * S1, uy = cs * S1;
        var top = [.55, .78, .95, 1], belly = [.06, .2, .36, 1];
        quad4([x - fx + ux, y - fy + uy, -j.d], [x + fx + ux, y + fy + uy, -j.d], [x + fx - ux, y + fy - uy, -j.d], [x - fx - ux, y - fy - uy, -j.d], DOLPHIN, [top, top, belly, belly], 0);
      }
      return function (dt, t) {
        wash([[0, .1, .16, .4, .22], [.45, .5, .32, .6, .08], [.66, 1, .62, .42, .3], [.74, 1, .72, .45, .34], [1, .0, .1, .22, .3]]);
        var m = camera(t * 1.3, SHIFT + intro * intro * .5, 1.3);   // the sea rises into view
        sprite(-.18 / .94 * 55, 3.4, -55, 8, 0, CLOUD, 1, .7, .4, .75, 2);      // the low sun
        sprite(-.18 / .94 * 55, 3.4, -55, 2.2, 0, DROP, 1, .9, .68, .95, 0);
        gulls.forEach(function (b) {
          b.x += b.v * dt; if (b.x > 1.3) b.x = -1.3;
          var x = b.x * hw(b.d), y = b.y * hh(b.d) - 1 + Math.sin(t * .9 + b.p) * .25, flap = Math.sin(t * 5 + b.p) * .28;
          for (var s = -1; s <= 1; s += 2)
            quad4([x, y + .07, -b.d], [x + s * .3, y + .12 + flap, -b.d], [x + s * .62, y + flap * 1.5, -b.d], [x, y - .06, -b.d], WHITE, [.12, .08, .16, .85], 0);
        });
        flush(m);
        beams(t, -.55, .15, [1, .75, .45], .12);
        use(pr);
        gl.uniformMatrix4fv(pr.u("m"), false, m); gl.uniform1f(pr.u("time"), t); gl.uniform1f(pr.u("fade"), alpha); gl.uniform1f(pr.u("A"), A);
        gl.bindBuffer(gl.ARRAY_BUFFER, nb); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 8, 0);
        gl.drawArrays(gl.TRIANGLES, 0, net.length / 2);
        if (t > nextJump) {
          var jd = rnd(7, 10.5), len = hw(jd) * 1.2; side = -side;
          jumps.push({ d: jd, dir: side, len: len, from: -side * len / 2 + rnd(-.4, .4), h: rnd(2.3, 3), a: 0, down: false });
          if (Math.random() < .5) jumps.push({ d: jd + 1.6, dir: side, len: len, from: -side * len / 2 - side * .9, h: rnd(1.7, 2.3), a: -.35, down: false });
          nextJump = t + rnd(2.6, 4.5);
        }
        for (var j = jumps.length - 1; j >= 0; j--) {
          var q = jumps[j], before = q.a; q.a += dt;
          if (before <= 0 && q.a > 0) splash(q.from + q.dir * .25, q.d);
          if (q.a <= 0) continue;
          if (!q.down && q.a > 1.56) { q.down = true; splash(q.from + q.dir * q.len * .94, q.d); }
          if (q.a >= 1.7) { jumps.splice(j, 1); continue; }
          dolphin(q);
        }
        for (var m2 = drops.length - 1; m2 >= 0; m2--) {
          var w = drops[m2]; w.a += dt; w.vy -= 7 * dt; w.x += w.vx * dt; w.y += w.vy * dt;
          if (w.a > 1 || w.y < SEA - .1) { drops.splice(m2, 1); continue; }
          sprite(w.x, w.y, -w.d, .055, 0, DOT, .93, .98, 1, 1 - w.a, 1);
        }
        spray.forEach(function (b) {
          b.p += b.v * dt; if (b.p > 1) { b.p = 0; b.x = rnd(-1.2, 1.2); b.d = rnd(3, 12); }
          var f = Math.sin(b.p * Math.PI);
          sprite(b.x * hw(b.d), -2.15 + f * b.h, -b.d, b.s, 0, DOT, .92, .98, 1, f * .85, 1);
        });
        for (var k = 0; k < 9; k++) { var u = (t * .09 + k / 9) % 1; sprite(Math.sin(k * 5.1) * hw(3), -hh(3) + u * hh(3) * .75, -3, .04 + (k % 3) * .02, 0, BUBBLE, .85, .96, 1, Math.sin(u * Math.PI) * .75, 1); }
        flush(m);
        sweep([.6, .9, 1]);
        wash([[.78, .0, .05, .12, 0], [.9, .0, .05, .12, .34], [1, .0, .04, .1, .55]]);   // calmer at the very bottom: comments stay easy to read
      };
    },

    fireworks: function () {
      var COL = [[1, .76, .28], [1, .32, .48], [.4, .78, 1], [.76, .52, 1], [.45, 1, .62], [1, .55, .24], [1, .93, .8]];
      var B = [], nextUp = .1, made = 0, KINDS = ["ball", "heart", "willow", "ring", "ball", "willow", "heart"];
      return function (dt, t) {
        wash([[0, .02, .02, .1, .7], [.55, .05, .03, .14, .36], [1, .03, .02, .08, .22]]);
        if (t > nextUp && B.length < 5) {
          var kind = KINDS[made++ % KINDS.length], ring = kind === "ring", heart = kind === "heart", willow = kind === "willow";
          var d = rnd(13, 24), c = heart ? 1 : willow ? 0 : Math.floor(rnd(0, COL.length)), count = many(ring ? 56 : heart ? 80 : willow ? 80 : 130);
          var R = rnd(.62, .9) * hw(d) + hh(d) * .12, parts = [];
          for (var i = 0; i < count; i++) {
            // points spread evenly over a ball (or a tilted ring): the burst has a front and a back
            var y = 1 - 2 * (i + .5) / count, r = Math.sqrt(1 - y * y), th = i * 2.39996;
            var x = Math.cos(th) * r, z = Math.sin(th) * r, sp = rnd(.9, 1.05);
            if (ring) { x = Math.cos(i / count * TAU); y = Math.sin(i / count * TAU) * .45; z = Math.sin(i / count * TAU) * .89; }
            if (heart) {
              var h = i / count * TAU; x = Math.pow(Math.sin(h), 3); y = (13 * Math.cos(h) - 5 * Math.cos(2 * h) - 2 * Math.cos(3 * h) - Math.cos(4 * h)) / 16 + .1;
              z = (i % 2 ? 1 : -1) * .14; sp = i % 2 ? .92 : 1;
            }
            var inner = kind === "ball" && i % 4 === 0; if (inner) sp *= .5;
            parts.push({ x: x * sp * R, y: y * sp * R, z: z * sp * R, c: inner ? (c + 2) % COL.length : c, p: rnd(0, TAU) });
          }
          B.push({ x: rnd(-.6, .6) * hw(d), y: rnd(.18, .66) * hh(d), d: d, a: -.8, P: parts, c: c, life: willow ? 3 : 2.2, tail: willow ? .75 : .22, fall: willow ? .95 : heart ? .22 : .42 });
          nextUp = made < 3 ? t + .22 : t + rnd(.35, 1);
        }
        B.sort(function (a, b) { return b.d - a.d; });
        for (var j = B.length - 1; j >= 0; j--) {
          var b = B[j]; b.a += dt;
          if (b.a < 0) {                                 // the rocket goes up
            var u = 1 + b.a / .8, e = 1 - (1 - u) * (1 - u), from = -hh(b.d) * .85, ry = from + (b.y - from) * e;
            streak(b.x, ry - (1.6 * (1 - u) + .3), -b.d, b.x, ry, -b.d, .07, 1, .82, .5, .9, 2);
            sprite(b.x, ry, -b.d, .22, 0, GLOW, 1, .9, .7, 1, 2);
            continue;
          }
          var k = b.a / b.life;
          if (k >= 1) { B.splice(j, 1); continue; }
          var f = k < .5 ? 1 : (1 - k) / .5, col = COL[b.c];
          if (b.a < .5) sprite(b.x, b.y, -b.d, hw(b.d) * (.4 + b.a * 1.6), 0, CLOUD, col[0], col[1], col[2], (1 - b.a * 2) * .65, 2);
          var spread = function (age) { return (1 - Math.exp(-3.1 * age)) * 1.04; }, sink = function (age) { return b.fall * age * age; };
          var now = spread(b.a), was = spread(Math.max(0, b.a - b.tail)), dy = sink(b.a), dy0 = sink(Math.max(0, b.a - b.tail));
          for (var m = 0; m < b.P.length; m++) {
            var q = b.P[m], cc = COL[q.c];
            var hx = b.x + q.x * now, hy = b.y + q.y * now - dy, hz = -b.d + q.z * now;
            streak(b.x + q.x * was, b.y + q.y * was - dy0, -b.d + q.z * was, hx, hy, hz, .045, cc[0], cc[1], cc[2], f * .9, 2);
            var tw = k > .55 ? Math.abs(Math.sin(t * 11 + q.p)) : 1;
            sprite(hx, hy, hz, .17, 0, GLOW, cc[0] * .5 + .5, cc[1] * .5 + .5, cc[2] * .5 + .5, f * tw, 2);
            if (k > .45 && (m + Math.floor(t * 14)) % 9 === 0) sprite(hx + Math.sin(q.p * 7 + t * 9) * .2, hy - .15, hz, .26, q.p, FLARE, 1, .95, .8, f, 2);   // crackle
          }
        }
        flush(camera(t, 0, 2.2));
        // each burst lights the sky in its colour for a moment
        B.forEach(function (b) { if (b.a >= 0 && b.a < .9) { var col = COL[b.c]; lens(b.x / hw(b.d), b.y / hh(b.d), 1.5, 1.1, CLOUD, col[0], col[1], col[2], (1 - b.a / .9) * .2, 2); } });
        flush(flat);
        sweep([1, .8, .5]);
      };
    },

    petals: function () {
      var COL = [[.93, .1, .28], [.78, .03, .2], [1, .42, .58], [1, .68, .76]];
      function born(p, top) {
        p.d = 3.2 + Math.pow(Math.random(), .8) * 13; p.x = rnd(-1.2, 1.2) * hw(p.d);
        p.y = top ? hh(p.d) * 1.2 : rnd(-1.1, 1.2) * hh(p.d); return p;
      }
      var S = fill(many(85), function (i) { return born({ v: rnd(.45, .9), p: rnd(0, TAU), s: rnd(.14, .21), a: rnd(0, TAU), b: rnd(0, TAU), va: rnd(.5, 1.6), vb: rnd(-.9, .9), f: rnd(.5, 1.3), c: COL[i % 4] }, false); });
      var near = fill(many(5), function () { return { d: rnd(1.8, 2.5), x: rnd(-1, 1), y: rnd(-1, 1), a: rnd(0, TAU), v: rnd(.14, .24), c: COL[Math.floor(rnd(0, 3))] }; });
      var motes = fill(many(40), function () { var d = rnd(4, 16); return { d: d, x: rnd(-1, 1) * hw(d), y: rnd(-1, 1) * hh(d), p: rnd(0, TAU) }; });
      var flies = [[1, .72, .2], [.3, .7, 1], [1, .45, .75], [.72, .5, 1]].map(function (c, i) { return { c: c, p: i * 1.9, d: 5 + i * 1.3, s: .34 }; });
      // a butterfly: two wings hinged on the body, beating, flying a looping path in space
      function butterfly(f, t) {
        function at(u) { return [Math.sin(u * .53 + f.p) * hw(f.d) * .82, Math.sin(u * .91 + f.p * 2) * hh(f.d) * .62 + .2 + Math.sin(u * 5) * .08, -f.d - Math.sin(u * .4 + f.p) * 1.6]; }
        var p = at(t), q = at(t + .12), hd = Math.atan2(q[1] - p[1], q[0] - p[0]);
        var ang = Math.max(-.9, Math.min(.9, Math.cos(hd) * .6)) * -1;          // leans into its turns
        var fx = Math.sin(ang), fy = Math.cos(ang), rx = Math.cos(ang), ry = -Math.sin(ang);
        var beat = .25 + Math.abs(Math.sin(t * 9 + f.p)) * 1.05, c = [f.c[0], f.c[1], f.c[2], 1];
        for (var s = -1; s <= 1; s += 2) {
          var wx = rx * s * Math.cos(beat) * f.s * 2, wy = ry * s * Math.cos(beat) * f.s * 2, wz = Math.sin(beat) * f.s * 2, ux = fx * f.s, uy = fy * f.s;
          quad4([p[0] + ux, p[1] + uy, p[2]], [p[0] + wx + ux, p[1] + wy + uy, p[2] + wz], [p[0] + wx - ux, p[1] + wy - uy, p[2] + wz], [p[0] - ux, p[1] - uy, p[2]], WING, c, 0);
        }
        streak(p[0] - fx * f.s, p[1] - fy * f.s, p[2], p[0] + fx * f.s, p[1] + fy * f.s, p[2], f.s * .22, .15, .08, .05, 1, 0);
        for (var k = 1; k <= 7; k++) { var tr = at(t - k * .11); sprite(tr[0], tr[1] - f.s * .3, tr[2], .13 * (1 - k / 9), 0, GLOW, f.c[0], f.c[1], f.c[2], .8 * (1 - k / 8), 2); }   // magic dust
      }
      // one petal = a curved sheet in space, turned three ways and lit from the upper left
      function petal(p, fog) {
        var ca = Math.cos(p.a), sa = Math.sin(p.a), cb = Math.cos(p.b), sb = Math.sin(p.b), cz = Math.cos(p.p + p.a * .3), sz = Math.sin(p.p + p.a * .3);
        function turn(x, y, z) {
          var y1 = y * ca - z * sa, z1 = y * sa + z * ca, x2 = x * cb + z1 * sb, z2 = -x * sb + z1 * cb;
          return [x2 * cz - y1 * sz, x2 * sz + y1 * cz, z2];
        }
        var G = [];
        for (var j = 0; j <= 2; j++) for (var i = 0; i <= 2; i++) {
          var u = i - 1, v = 1 - j;
          var bend = .5 * u * u - .28 * v * v;                              // the cup of the petal
          var pt = turn(u * p.s, v * p.s * 1.15, bend * p.s);
          var no = turn(-u, v * .56, 1), l = Math.sqrt(u * u + v * v * .31 + 1);
          var lit = Math.abs((-.4 * no[0] + .6 * no[1] + .7 * no[2]) / l);
          var sh = .5 + .62 * lit, gloss = Math.pow(lit, 8) * .25;
          G.push({ p: [p.x + pt[0], p.y + pt[1], -p.d + pt[2]], c: [p.c[0] * sh + gloss, p.c[1] * sh + gloss, p.c[2] * sh + gloss, .97 * fog], uv: [i / 2, j / 2] });
        }
        var uv = UV[PETAL];
        for (var y = 0; y < 2; y++) for (var x = 0; x < 2; x++) {
          var a = y * 3 + x, o = [a, a + 1, a + 4, a, a + 4, a + 3];
          if (n + 54 > V.length) return;
          for (var k = 0; k < 6; k++) { var g = G[o[k]]; vert(g.p[0], g.p[1], g.p[2], uv[0] + (uv[2] - uv[0]) * g.uv[0], uv[1] + (uv[3] - uv[1]) * g.uv[1], g.c[0], g.c[1], g.c[2], g.c[3], 0); }
        }
      }
      return function (dt, t) {
        wash([[0, 1, .55, .68, .2], [.45, 1, .6, .7, .02], [1, .7, .05, .25, .26]]);
        var wind = .35 + Math.sin(t * .25) * .4;
        var whirl = Math.pow(Math.max(0, Math.sin(t * .6 - .4)), 2);      // a little whirlwind lifts the petals and spins them
        beams(t, -.5, 1.15, [1, .72, .55], .2);
        S.sort(function (a, b) { return b.d - a.d; });
        S.forEach(function (p) {
          p.y -= p.v * dt; p.x += (wind + Math.sin(t * p.f + p.p) * .55) * dt; p.a += p.va * dt; p.b += p.vb * dt;
          if (p.y < -hh(p.d) * 1.2) born(p, true);
          if (whirl > 0) { var spin = whirl * dt * 2.1, dz = p.d - 9, cs = Math.cos(spin), sn = Math.sin(spin), px = p.x; p.x = px * cs - dz * sn; p.d = Math.max(3, 9 + px * sn + dz * cs); p.y += whirl * dt * .9; p.a += whirl * dt * 3; }
          if (p.x > hw(p.d) * 1.3) p.x = -hw(p.d) * 1.25;
          petal(p, Math.max(.45, 1 - (p.d - 4) / 18));
        });
        motes.forEach(function (o) { sprite(o.x + Math.sin(t * .3 + o.p) * .4, o.y + Math.cos(t * .22 + o.p) * .3, -o.d, .09, 0, GLOW, 1, .8, .55, .25 + .45 * Math.abs(Math.sin(t * .9 + o.p)), 2); });
        near.forEach(function (o) {          // big soft petals close to the lens
          o.y -= o.v * dt; o.a += dt * .5; o.x += Math.sin(t * .5 + o.a) * dt * .08;
          if (o.y < -1.35) { o.y = 1.35; o.x = rnd(-1, 1); }
          sprite(o.x * hw(o.d), o.y * hh(o.d), -o.d, .2, o.a, BOKEH, o.c[0], o.c[1], o.c[2], .4, 0);
        });
        flies.forEach(function (f) { butterfly(f, t); });
        flush(camera(t, 0, 1.8));
        sweep([1, .7, .75]);
      };
    }
  };

  /* ---------------- running ---------------- */
  function size() {
    var d = Math.min(quality < .8 ? 1 : 1.5, window.devicePixelRatio || 1);
    W = window.innerWidth; H = window.innerHeight; A = W / H;
    cv.width = Math.round(W * d); cv.height = Math.round(H * d);
    gl.viewport(0, 0, cv.width, cv.height);
  }
  function build() {
    size(); extra.forEach(function (b) { gl.deleteBuffer(b); }); extra = [];
    n = 0; clock = 0; scene = id ? SCENES[id]() : null;
  }
  function paint(dt) {
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    clock += dt; intro = Math.max(0, 1 - clock / 2.4); scene(dt, clock);
  }
  function drop() {
    cancelAnimationFrame(raf); raf = 0;
    if (cv) { var lose = gl && gl.getExtension("WEBGL_lose_context"); cv.remove(); if (lose) lose.loseContext(); }
    cv = null; gl = null; scene = null; id = ""; next = null; alpha = 0; extra = [];
  }
  function frame(now) {
    raf = requestAnimationFrame(frame);
    var ms = now - last;
    if (ms < STEP - 4 || !gl || gl.isContextLost()) return;
    last = now;
    var dt = Math.min(.1, ms / 1000);
    if (next !== null) {
      alpha -= dt * 2.5;
      if (alpha <= 0) { id = next; next = null; alpha = 0; if (!id) { drop(); return; } if (!safeBuild()) return; }
    } else alpha = Math.min(1, alpha + dt * 1.6);
    paint(dt);
    // a phone that cannot keep up gets fewer things and a smaller picture (the video comes first)
    if (ms < 400) { drawn++; if (ms > 58) slow++; }
    if (drawn >= 60) {
      if (slow > 24 && quality > .35) { quality *= .65; var c = clock; if (!safeBuild()) return; clock = c; }
      drawn = slow = 0;
    }
  }
  // a phone without 3D graphics simply shows the video as before
  function safeBuild() { try { build(); return true; } catch (e) { drop(); return false; } }
  // people who asked their phone for less motion get a still picture
  function still() { alpha = 1; clock = 6; intro = 0; for (var i = 0; i < 3; i++) paint(1); }
  function open() {
    cv = document.createElement("canvas"); cv.id = "wxCv"; cv.setAttribute("aria-hidden", "true");
    gl = cv.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, powerPreference: "low-power" });
    if (!gl) { cv = null; return false; }
    var at = document.querySelector(".top"); document.body.insertBefore(cv, at);   // above the video, under the buttons and comments
    cv.addEventListener("webglcontextlost", function (e) { e.preventDefault(); });
    cv.addEventListener("webglcontextrestored", function () { try { setup(); safeBuild(); } catch (x) { drop(); } });
    try { setup(); } catch (e) { drop(); return false; }
    return true;
  }

  function set(w) {
    w = SCENES[w] ? w : "";
    if ((next !== null ? next : id) === w) return;
    if (!cv) {
      if (!w || !open()) return;
      id = w; next = null; alpha = 0;
      if (!safeBuild()) return;
      if (calm.matches) { still(); return; }
      last = performance.now(); drawn = slow = 0; raf = requestAnimationFrame(frame);
      return;
    }
    if (!raf) { drop(); set(w); return; }
    next = w === id ? null : w;
  }
  var rt = 0;
  window.addEventListener("resize", function () {
    clearTimeout(rt);
    // the keyboard opening changes the height for a moment: wait until it settles
    rt = setTimeout(function () { if (cv && (W !== innerWidth || H !== innerHeight)) { var c = clock; if (safeBuild()) { clock = c; if (!raf) still(); } } }, 250);
  });

  window.TVWX = { list: LIST, set: set, get: function () { return next !== null ? next : id; }, has: function (w) { return !!SCENES[w]; } };
})();
