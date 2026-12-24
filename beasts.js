/* TinVin beasts: lions, dragons and the ice eagle fly in, move and roar.
   The picture is put on a fine 3D mesh (wings flap, head lunges, jaw drops, mane and tail sway).
   All sounds are made here by code (no recordings, so nobody else owns them). */
(function (root) {
  "use strict";

  // new gifts: shown only when the server says it can sell them (join answer "bz")
  var NEW = [["d01", 60000], ["l01", 55000], ["l02", 45000], ["e01", 30000]];

  // per gift: type, h = head centre (0..1 of the picture), r = head size, m = mouth, w = wing roots [left, right, lowest line], tail
  var B = {};
  function add(ids, o) { ids.split(" ").forEach(function (i) { B[i] = o; }); }
  B.d01 = { t: "dragon", h: [.57, .48], r: .13, m: [.58, .56], w: [.41, .63, .66], th: "ice", full: 1 };
  B.e01 = { t: "eagle", h: [.5, .50], r: .12, m: [.5, .555], w: [.39, .61, .74], th: "ice", full: 1 };
  B.l01 = { t: "lion", h: [.47, .33], r: .24, m: [.48, .41], tail: [.77, .66, .86], th: "galaxy", full: 1 };
  B.l02 = { t: "lion", h: [.45, .33], r: .24, m: [.45, .41], tail: [.78, .62, .82], th: "ice", full: 1 };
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

  function has(id) { return !!B[id]; }
  function duration(id, price) { return B[id].full ? 7000 : price > 3000 ? 5600 : 3600; }
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function ss(a, b, x) { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function outC(k) { return 1 - Math.pow(1 - k, 3); }

  // ---------------- timeline: where the beast is at moment p (0..1) ----------------
  // x,y in half screen heights / widths (0 = middle), s = size, z = depth (negative = far)
  function path(type, p) {
    var o = { x: 0, y: 0, s: 1, z: 0, yaw: 0, pitch: 0, roll: 0, a: 1 };
    var inK = outC(clamp(p / .3, 0, 1)), outK = ss(.84, 1, p), q = 1 - inK;
    var hover = ss(.24, .34, p);
    if (type === "dragon") {            // a wide circle from far away on the right
      o.x = q * q * 1.5 - Math.sin(inK * Math.PI) * .55;
      o.y = -q * .7 + Math.sin(inK * Math.PI) * .12;
      o.z = -q * 5; o.yaw = -q * 1.0; o.roll = Math.sin(inK * Math.PI) * .35;
      o.y += Math.sin(p * 30) * .03 * hover;
      o.z += outK * 1.55; o.y += -outK * .5; o.x -= outK * .2; o.pitch = -outK * .35;
    } else if (type === "eagle") {      // dives from the sky, brakes, then soars over us
      o.y = -q * 1.7; o.z = -q * 3.5; o.pitch = q * .9; o.x = Math.sin(q * 4) * .3;
      o.y += Math.sin(p * 30 + 1) * .035 * hover;
      o.y -= outK * 1.5; o.z += outK * 1.2; o.pitch -= outK * .5;
    } else {                            // lion: flies in on a high leap and lands
      o.x = -q * 1.3; o.y = -Math.sin(inK * Math.PI) * .55 - q * .25; o.z = -q * 4.5;
      o.roll = -q * .3; o.yaw = q * .8; o.pitch = -Math.sin(inK * Math.PI) * .2;
      var land = clamp((p - .29) / .12, 0, 1);
      o.y += Math.sin(land * Math.PI) * .04;
      o.z += outK * 1.7; o.y += outK * .15;
    }
    o.a = ss(0, .07, p) * (1 - ss(.9, 1, p));
    return o;
  }
  function roarAt(p) { return ss(.34, .4, p) * (1 - ss(.66, .76, p)); }

  // ---------------- the mesh: move every point of the picture ----------------
  var N = 44;
  function deform(b, u, v, asp, p, t, out, i) {
    var x = (u - .5) * asp, y = v - .5, z = 0;
    var roar = roarAt(p), flying = 1 - ss(.26, .36, p), shade = 1;
    var hx = b.h[0], hy = b.h[1], dx = (u - hx) * asp, dy = v - hy, d2 = dx * dx + dy * dy;
    var hw = Math.exp(-d2 / (b.r * b.r * .9));
    if (b.w) {                          // wings
      var side = u < b.w[0] ? -1 : u > b.w[1] ? 1 : 0;
      if (side) {
        var piv = side < 0 ? b.w[0] : b.w[1], d = Math.abs(u - piv) * asp;
        var wt = ss(0, .14, d) * (1 - ss(b.w[2], b.w[2] + .16, v));
        var rate = b.t === "eagle" ? 8.6 : 7.4;
        var ph = t * rate - d * 2.6;
        var amp = (.55 + .2 * flying) * wt;
        var ang = Math.sin(ph) * amp;
        x = lerp(x, (piv - .5) * asp + side * d * Math.cos(ang), wt > 0 ? 1 : 0);
        z += d * Math.sin(ang) * 1.1;
        y -= d * Math.sin(ph) * .34 * wt;
        shade += Math.sin(ang) * .28;
      }
      y += Math.sin(t * 7.4 - 1.2) * .012;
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
    // a little volume: the middle stands out
    z += Math.max(0, 1 - (u - .5) * (u - .5) * 5) * .07;
    out[i] = x; out[i + 1] = y; out[i + 2] = z; out[i + 3] = shade;
  }

  // ---------------- drawing ----------------
  function Scene(canvas, fxCanvas, id, img, W, H, dpr) {
    var b = B[id], th = THEMES[b.th];
    canvas.width = fxCanvas.width = Math.round(W * dpr); canvas.height = fxCanvas.height = Math.round(H * dpr);
    var g2 = fxCanvas.getContext("2d");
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
    var parts = [], last = 0, seed = 7;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    var min = Math.min(W, H);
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
      var shake = roar * (1 - ss(.45, .66, p));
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
      // falling snow / stars / embers
      for (var s = 0; s < 46; s++) {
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
      // wind streaks / sparks while flying in
      if (p < .28) for (var m = 0; m < 3; m++) {
        var c = screenOf(o, .2 + rnd() * .6, .2 + rnd() * .6);
        parts.push({ x: c[0], y: c[1], vx: (rnd() - .5) * 50, vy: (rnd() - .5) * 50, l: 0, m: .6, r: 2 + rnd() * 5 * c[2], c: th.p[m] });
      }
      for (var q = parts.length - 1; q >= 0; q--) {
        var e = parts[q]; e.l += dt;
        if (e.l > e.m) { parts.splice(q, 1); continue; }
        e.x += e.vx * dt; e.y += e.vy * dt;
        var kk = e.l / e.m;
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
        for (var y = 0; y <= N; y++) for (var x = 0; x <= N; x++, vi += 4) deform(b, x / N, y / N, asp, p, t, verts, vi);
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
        var trail = p < .26 || p > .86 ? 2 : 0;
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
      // flash when the roar starts
      var fl = 1 - Math.abs(p - .375) / .03;
      if (fl > 0) { g2.fillStyle = "rgba(255,255,255," + fl * .28 + ")"; g2.fillRect(0, 0, W, H); }
    };
    this.stop = function () {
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
    var full = secs > 6, R = secs * .35;      // the roar starts when the mouth opens
    whoosh(0, secs * .32, 180, 1500, .5);
    for (var b = .15; type !== "lion" && b < secs * .93; b += type === "eagle" ? .73 : .85) beat(b, .5);
    if (type === "lion") {
      roar(R, secs * .34, 88, .85, 1);
      roar(R + secs * .36, .45, 72, .5, .6);
      if (full) roar(R + secs * .36 + .55, .4, 66, .35, .5);
      whoosh(secs * .26, .5, 90, 60, .9);     // landing
    } else if (type === "dragon") {
      roar(R, secs * .3, 62, .8, .8);
      screech(R + .1, secs * .2, 1150, .22);
      whoosh(R + secs * .08, secs * .27, 4200, 900, .55);
      roar(secs * .72, .7, 55, .4, .5);
    } else {
      screech(R, Math.min(1.1, secs * .2), 2900, .55);
      screech(R + secs * .21, Math.min(.8, secs * .14), 2700, .4);
    }
    if (full) [1320, 1760, 2217, 2637].forEach(function (f, i) { chime(.2 + i * .11, f, .06); });
    whoosh(secs * .83, secs * .16, 1600, 200, .55);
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
  // box = #giftFx, getSrc() = best picture we have right now, caption = the "who sent it" line
  function play(box, id, price, getSrc, caption, done) {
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
        var W = root.innerWidth, H = root.innerHeight;
        try { scene = new Scene(cs[1], cs[0], id, img, W, H, Math.min(2, root.devicePixelRatio || 1)); } catch (e) { return end(); }
        snd = playSound(b.t, dur / 1000);
        if (navigator.vibrate) setTimeout(function () { try { navigator.vibrate([90, 40, 120, 40, 90]); } catch (e) {} }, dur * .37);
        var frame = function (now) {
          if (over) return;
          if (!t0) t0 = now;
          var t = (now - t0) / 1000;
          if (t * 1000 >= dur) return end();
          scene.draw(t, dur / 1000);
          root.requestAnimationFrame(frame);
        };
        root.requestAnimationFrame(frame);
      };
      img.onerror = end;
      img.src = src;
    }
    load();
  }

  var api = { NEW: NEW, has: has, duration: duration, play: play, synth: synth, unlock: unlock, Scene: Scene, type: function (id) { return B[id].t; } };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (root.document) {
    root.TVBEAST = api;
    ["pointerdown", "touchend", "click"].forEach(function (ev) { root.document.addEventListener(ev, unlock, { capture: true, passive: true }); });
    var st = root.document.createElement("style");
    st.textContent = "#giftFx.beast canvas{position:fixed;left:0;top:0;width:100%;height:100%}" +
      "#giftFx.beast .cb{position:fixed;left:50%;bottom:19%;margin:0;translate:-50% 0;z-index:2}";
    root.document.head.appendChild(st);
  }
})(typeof window !== "undefined" ? window : globalThis);
