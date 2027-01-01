/* TinVin LIVE: a gift plays in the box of the one who gets it (alone on screen: the whole screen),
   behind that person. The person is cut out of their own picture on this phone and drawn over the gift;
   nothing leaves the phone. fx-cut.js says roughly where the person is; the edge itself is worked out here
   from the full picture (hair, fingers, no wall colour left around them). If the phone can't do that (or until
   the files have arrived) the gift leaves the middle of the box clear instead. */
(function () {
"use strict";
if (window.TVSIDE) return;
var BASE = (function () { var s = document.currentScript && document.currentScript.src; return s ? s.replace(/[^\/]*$/, "") : ""; })();
var IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
var SEG = null, FINE = null, LOADING = null, BROKEN = false, job = null;
var N = 256;   // the outline is worked out on a picture of N x N
var st = document.createElement("style");
st.textContent = "#giftFx[data-side]{z-index:1;right:auto;bottom:auto;overflow:hidden;transform-origin:0 0}" +
  "#giftFx[data-side] .cb,#giftFx[data-side] .legt,#giftFx[data-side] .bz-name{display:none}" +   // the small banner already says who sent it
  "#giftFx[data-side].film .bz-film,#giftFx[data-side].film.open .bz-film{top:36%}.banners{z-index:10}" +   // higher up: more of it shows around the head
  "#giftFx[data-side][data-clear]{-webkit-mask-image:radial-gradient(ellipse 46% 40% at 50% 52%,transparent 60%,#000 100%);mask-image:radial-gradient(ellipse 46% 40% at 50% 52%,transparent 60%,#000 100%)}" +
  "#giftFx[data-side]{align-items:flex-start}#giftFx[data-side] .st3{margin-top:3%}" +
  "#personFx{position:fixed;z-index:2;pointer-events:none}body.multi #personFx{border-radius:16px}" +
  ".tile canvas.heldpic{position:absolute;pointer-events:none}.tile.duLose canvas.heldpic{filter:grayscale(.85) brightness(.6)}" +
  ".shade{z-index:3}";   // gift, then the person, then the shading and the buttons and chat
document.head.appendChild(st);

function simd() { try { return typeof WebAssembly === "object" && WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11])); } catch (e) { return false; } }
// fetch the cutter ahead of the first gift (called when a second person comes on screen)
function load() {
  if (SEG || LOADING || BROKEN) return;
  if (!simd()) { BROKEN = true; return; }
  var c = navigator.connection, saver = c && (c.saveData || /2g|3g/.test(c.effectiveType || ""));
  var o = { base: BASE || new URL("./", location.href).href, cpu: /HeadlessChrome/.test(navigator.userAgent) || !!window.TVFX_CPU || IOS };
  LOADING = beside(o).then(function (s) {
    // then the fine one (8 MB, once), except when the internet is slow or saved
    if (!saver) beside({ base: o.base, cpu: o.cpu, fine: true }).then(function (f) { FINE = f; }).catch(function () {});
    return s;
  }, function () { return inPage(o); }).then(function (s) { SEG = s; LOADING = null; }).catch(function () { LOADING = null; BROKEN = true; });
}
function beside(o) {   // as a worker: the page never waits for it
  return new Promise(function (ok, no) {
    if (!window.Worker || !window.OffscreenCanvas) return no();
    var w = new Worker(o.base + "fx-cut.js?v=1"), wait = [];   // answers come in the order asked
    var fail = function (e) { if (wait.length) wait.splice(0).forEach(function (q) { q[1](e); }); else { w.terminate(); no(e); } };
    w.onerror = fail;
    w.onmessage = function (e) {
      var d = e.data;
      if (d.ready) return ok({ stop: function () { w.terminate(); }, cut: function (img) { return new Promise(function (y, n) { wait.push([y, n]); w.postMessage({ img: img }, [img.data.buffer]); }); } });
      if (d.failed) return fail(d.failed);
      var q = wait.shift();
      if (q) d.mask ? q[0](d.mask) : q[1](d.error);
    };
    w.postMessage({ open: o });
  });
}
function inPage(o) {   // older phones: in the page itself, with the quick cutter only
  return new Promise(function (ok, no) {
    var s = document.createElement("script"); s.src = o.base + "fx-cut.js?v=1"; s.onload = ok; s.onerror = no; document.head.appendChild(s);
  }).then(function () { var c = window.TVCUT(o); return c.ready.then(function () { return c; }); });
}

// ---------------- how far things moved since the outline was worked out ----------------
// The outline is a little older than the picture on screen. Small blocks of the new picture are looked up in the
// old one, and the outline is moved along, so it stays on the person while they move.
var G = 128, B = 16;   // pictures of G x G, B x B blocks
function gray(d) { var a = new Uint8Array(G * G); for (var i = 0; i < a.length; i++) a[i] = (d[i * 4] * 77 + d[i * 4 + 1] * 150 + d[i * 4 + 2] * 29) >> 8; return a; }
// out: B x B RGBA, how far to look back (128 = did not move), and in the third place how sure that is
function flow(now, old, out) {
  var S = G / B, R = 16, sad = new Float32Array(B * B), vx = new Int8Array(B * B), vy = new Int8Array(B * B), x, y;
  function cost(px, py, dx, dy, best) {
    var c = (Math.abs(dx) + Math.abs(dy)) * 5;
    for (var j = -2; j < S + 2; j += 2) for (var i = -2; i < S + 2; i += 2) {
      var ax = Math.min(G - 1, Math.max(0, px + i)), ay = Math.min(G - 1, Math.max(0, py + j));
      var bx = Math.min(G - 1, Math.max(0, ax + dx)), by = Math.min(G - 1, Math.max(0, ay + dy));
      c += Math.abs(now[ay * G + ax] - old[by * G + bx]);
      if (c >= best) return best;
    }
    return c;
  }
  for (y = 0; y < B; y++) for (x = 0; x < B; x++) {
    var px = x * S, py = y * S, k = y * B + x, mx = 0, my = 0, best = cost(px, py, 0, 0, 1e9);
    var t = function (dx, dy) { var c = cost(px, py, dx, dy, best); if (c < best) { best = c; mx = dx; my = dy; } };
    if (best > 90) {   // it did move
      if (x) t(vx[k - 1], vy[k - 1]);
      if (y) t(vx[k - B], vy[k - B]);
      for (var dy = -R; dy <= R; dy += 2) for (var dx = -R; dx <= R; dx += 2) t(dx, dy);
      var cx = mx, cy = my;
      for (dy = -1; dy <= 1; dy++) for (dx = -1; dx <= 1; dx++) t(cx + dx, cy + dy);
    }
    vx[k] = mx; vy[k] = my; sad[k] = best;
  }
  // the middle one of each block and its neighbours: a single wrong block does no harm
  for (y = 0; y < B; y++) for (x = 0; x < B; x++) {
    var l = [], m = [];
    for (var j = Math.max(0, y - 1); j <= Math.min(B - 1, y + 1); j++) for (var i = Math.max(0, x - 1); i <= Math.min(B - 1, x + 1); i++) { l.push(vx[j * B + i]); m.push(vy[j * B + i]); }
    var up = function (a, b) { return a - b; }, h = l.length >> 1; l.sort(up); m.sort(up);
    k = (y * B + x) * 4; out[k] = 128 + l[h] * 4; out[k + 1] = 128 + m[h] * 4; out[k + 2] = Math.max(0, 255 - Math.max(0, sad[k >> 2] - 200) * .5);
  }
}

// ---------------- the edge ----------------
// Around the outline each point is a mix of person and wall. The colours of both are known from close by, so how
// much is person follows from the point's own colour (a strand of hair on a light wall), and the wall's share is
// taken out of it, so no light or dark rim stays around the person.
var VS = "attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}";
var HEAD = "precision highp float;varying vec2 u;uniform sampler2D I,M,V;uniform vec4 R;" +
  "vec3 pic(vec2 q){return texture2D(I,R.xy+clamp(q,0.,1.)*R.zw).rgb;}" +
  "vec2 back(vec2 q){return q+(texture2D(V,q).rg*255.-128.)/4./" + G + ".;}" +
  // a smooth enlargement of the small outline (no stairs)
  "float who(vec2 q){vec2 x=back(q)*" + N + ".-.5,f=fract(x);x-=f;vec2 a=(1.-f)*(1.-f)*(1.-f)/6.,b=(4.-6.*f*f+3.*f*f*f)/6.,d=f*f*f/6.,c=1.-a-b-d;" +
  "vec2 s=a+b,t=c+d,g=(x-.5+b/s)/" + N + ".,h=(x+1.5+d/t)/" + N + ".;" +
  "return (texture2D(M,g).a*s.x+texture2D(M,vec2(h.x,g.y)).a*t.x)*s.y+(texture2D(M,vec2(g.x,h.y)).a*s.x+texture2D(M,h).a*t.x)*t.y;}";
// the colours that are surely person (K=1) or surely wall (K=0)
var FS1 = HEAD + "uniform float K;void main(){float lo=1.,hi=0.;for(int i=0;i<9;i++){float m=texture2D(M,back(u+(vec2(mod(float(i),3.),floor(float(i)/3.))-1.)*mix(.012,.024,K))).a;lo=min(lo,m);hi=max(hi,m);}" +
  "float w=K>.5?smoothstep(.9,.99,lo):1.-smoothstep(.01,.08,hi);vec3 c=vec3(0.);for(int i=0;i<4;i++)c+=pic(u+(vec2(mod(float(i),2.),floor(float(i)/2.))-.5)/256.);gl_FragColor=vec4(c*.25*w,w);}";
var FS2 = HEAD + "uniform sampler2D F,W;uniform float A,T;" +
  // T: the wall is patterned (0-1). Then its colour next to a hair is anyone's guess, and the outline alone, drawn in a little, looks cleaner.
  "vec3 near(sampler2D t,vec2 q){vec4 s=vec4(0.);float k=1.;q.y=1.-q.y;for(int i=3;i<11;i++){s+=texture2D(t,q,float(i))*k;k*=.12;}return s.rgb/max(s.a,1e-6);}" +
  // lo, hi: the outline in a small circle around this point. Deep inside is always person, far outside always wall;
  // in between the outline may be a few points off, and the colours decide.
  "void main(){float m=who(u),lo=m,hi=m;vec2 e=vec2(1.,R.z/R.w*A);for(int i=0;i<16;i++){float t=float(i)*.7854,z=i<8?.012:.024;float x=texture2D(M,back(u+vec2(cos(t),sin(t))*z*e)).a;lo=min(lo,x);if(i<8)hi=max(hi,x);}" +
  "if(hi<.02){gl_FragColor=vec4(0.);return;}vec3 c=pic(u);if(lo>.97){gl_FragColor=vec4(c,1.);return;}" +
  "vec3 f=near(F,u),b=near(W,u),d=f-b;float L=dot(d,d),p=clamp(dot(c-b,d)/max(L,1e-4),0.,1.);" +
  "p=smoothstep(.1,.85,max(p,.85*smoothstep(.35,.8,m)*clamp(length(c-b)/max(sqrt(L),.2),0.,1.)));" +
  "float a=mix(smoothstep(mix(.35,.5,T),mix(.75,.92,T),m),clamp(p,max(smoothstep(.75,.97,lo),smoothstep(.7,.95,m)*smoothstep(.07,.17,length(c-b))),smoothstep(.04,.45,max(m,hi*.8))),smoothstep(.008,.06,L)*(1.-T));" +
  "vec3 o=clamp((c-(1.-a)*b)/max(a,.12),0.,1.);o=mix(f,o,smoothstep(.1,.6,a));o=mix(c,o,smoothstep(.004,.03,L));gl_FragColor=vec4(o*a,a);}";
function matte(canvas) {
  var g = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false });
  if (!g) throw new Error("no webgl");
  function prog(fs) {
    var p = g.createProgram();
    [[g.VERTEX_SHADER, VS], [g.FRAGMENT_SHADER, fs]].forEach(function (x) { var s = g.createShader(x[0]); g.shaderSource(s, x[1]); g.compileShader(s); if (!g.getShaderParameter(s, g.COMPILE_STATUS)) throw new Error(g.getShaderInfoLog(s)); g.attachShader(p, s); });
    g.bindAttribLocation(p, 0, "p"); g.linkProgram(p); g.useProgram(p);
    ["I", "M", "V", "F", "W"].forEach(function (n, i) { g.uniform1i(g.getUniformLocation(p, n), i); });
    return { p: p, R: g.getUniformLocation(p, "R"), K: g.getUniformLocation(p, "K"), A: g.getUniformLocation(p, "A"), T: g.getUniformLocation(p, "T") };
  }
  var aspect = 1, one = prog(FS1), two = prog(FS2);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
  g.enableVertexAttribArray(0); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
  var tex = [0, 1, 2, 3, 4].map(function (i) {
    var t = g.createTexture(); g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, t);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, i > 2 ? g.LINEAR_MIPMAP_LINEAR : g.LINEAR);
    if (i > 2) g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, 128, 128, 0, g.RGBA, g.UNSIGNED_BYTE, null);
    return t;
  });
  var fb = [3, 4].map(function (i) { var f = g.createFramebuffer(); g.bindFramebuffer(g.FRAMEBUFFER, f); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, tex[i], 0); return f; });
  return {
    mask: function (a) { a = finish(a); g.activeTexture(g.TEXTURE1); g.pixelStorei(g.UNPACK_ALIGNMENT, 1); g.texImage2D(g.TEXTURE_2D, 0, g.ALPHA, N, N, 0, g.ALPHA, g.UNSIGNED_BYTE, a); },
    picture: function (src) {
      if (g.isContextLost()) throw new Error("webgl lost");
      aspect = src.videoWidth ? src.videoWidth / src.videoHeight : src.width / src.height;
      g.activeTexture(g.TEXTURE0); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, src);
    },
    draw: function (r, mv, rough) {   // r = which part of the picture, 0..1; mv = how far it moved since the outline
      g.activeTexture(g.TEXTURE2); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, B, B, 0, g.RGBA, g.UNSIGNED_BYTE, mv);
      // these two are drawn into, so they must not be read from at the same time
      g.useProgram(one.p); g.uniform4fv(one.R, r); g.viewport(0, 0, 128, 128);
      for (var i = 0; i < 2; i++) { g.bindFramebuffer(g.FRAMEBUFFER, fb[i]); g.uniform1f(one.K, 1 - i); g.drawArrays(g.TRIANGLES, 0, 3); }
      g.bindFramebuffer(g.FRAMEBUFFER, null);
      g.activeTexture(g.TEXTURE3); g.generateMipmap(g.TEXTURE_2D); g.activeTexture(g.TEXTURE4); g.generateMipmap(g.TEXTURE_2D);
      g.useProgram(two.p); g.uniform4fv(two.R, r); g.uniform1f(two.A, aspect); g.uniform1f(two.T, Math.min(1, Math.max(0, (rough - 9) / 12))); g.viewport(0, 0, canvas.width, canvas.height); g.drawArrays(g.TRIANGLES, 0, 3);
    },
    free: function () { var x = g.getExtension("WEBGL_lose_context"); if (x) x.loseContext(); }
  };
}

// How much each point has the person's colours rather than the wall's (0-1), and how patterned the wall is
// (the usual difference between two points close together: plain paint about 5, stone or wallpaper 25 and more).
function colours(a, d) {
  var key = new Uint16Array(N * N), man = new Float32Array(4096), wall = new Float32Array(4096), like = new Float32Array(N * N), m = 1, w = 1, rough = 0, n = 1, i, k;
  for (i = 0; i < a.length; i++) {
    k = key[i] = (d[i * 4] >> 4) << 8 | (d[i * 4 + 1] >> 4) << 4 | d[i * 4 + 2] >> 4;
    if (a[i] > 245) { man[k]++; m++; } else if (a[i] < 12) {
      wall[k]++; w++;
      if (i % N > 2 && a[i - 3] < 12) { n++; rough += Math.abs(d[i * 4] - d[i * 4 - 12]) + Math.abs(d[i * 4 + 1] - d[i * 4 - 11]) + Math.abs(d[i * 4 + 2] - d[i * 4 - 10]); }
    }
  }
  man = spread(man); wall = spread(wall);
  for (i = 0; i < a.length; i++) { var y = man[key[i]] / m + 1e-5; like[i] = y / (y + wall[key[i]] / w + 1e-5); }
  like.rough = rough / n;
  return like;
}
// The fine outline is older than the quick one. f = { mask, quick: the quick outline of the same picture, look: that
// picture in gray }. What the fine one knew better is moved along with the person and put into the new outline.
function correct(a, g, f, mv, like) {
  flow(g, f.look, mv);
  for (var y = 0, i = 0; y < N; y++) for (var x = 0; x < N; x++, i++) {
    // the movement here, between the middles of the four blocks around
    var bx = Math.min(B - 1.001, Math.max(0, (x + .5) * B / N - .5)), by = Math.min(B - 1.001, Math.max(0, (y + .5) * B / N - .5)), ix = bx | 0, iy = by | 0, u = bx - ix, w = by - iy;
    var k = (iy * B + ix) * 4, d = k + B * 4, k0 = (1 - u) * (1 - w), k1 = u * (1 - w), k2 = (1 - u) * w, k3 = u * w;
    var dx = mv[k] * k0 + mv[k + 4] * k1 + mv[d] * k2 + mv[d + 4] * k3 - 128, dy = mv[k + 1] * k0 + mv[k + 5] * k1 + mv[d + 1] * k2 + mv[d + 5] * k3 - 128;
    var sure = (mv[k + 2] * k0 + mv[k + 6] * k1 + mv[d + 2] * k2 + mv[d + 6] * k3) / 255;
    var X = Math.min(N - 1, Math.max(0, Math.round(x + dx * N / G / 4))), Y = Math.min(N - 1, Math.max(0, Math.round(y + dy * N / G / 4))), o = Y * N + X;
    var off = Math.abs(a[i] - f.quick[o]);   // the quick one sees something else here now: then it is right
    var more = (f.mask[o] - f.quick[o]) * sure * Math.max(0, 1 - Math.max(0, off - 40) / 90);
    a[i] += more > 0 && like.rough > 12 ? more * Math.min(1, Math.max(0, like[i] * 2.5 - .9)) : more;   // on a patterned wall never add what looks like it
  }
}
// Holes: a spot with person on three or four sides, in a colour that the person has and the wall around does not
// (a sleeve, trousers), belongs to the person. The wall seen under an arm has the wall's colour and stays open.
function fillHoles(a, d, rough) {
  var side = new Uint8Array(N * N), key = new Uint16Array(N * N), man = new Float32Array(4096), wall = new Float32Array(4096), i, k, x, y;
  var row = new Uint8Array(N), col = new Uint8Array(N);
  for (i = 0; i < a.length; i++) { x = i % N; y = i / N | 0; if (a[i] > 245) row[y] = col[x] = 1; side[i] += row[y] + col[x]; }
  row.fill(0); col.fill(0);
  for (i = a.length - 1; i >= 0; i--) { x = i % N; y = i / N | 0; if (a[i] > 245) row[y] = col[x] = 1; side[i] += row[y] + col[x]; }
  var m = 1, w = 1;
  for (i = 0; i < a.length; i++) {
    k = key[i] = (d[i * 4] >> 4) << 8 | (d[i * 4 + 1] >> 4) << 4 | d[i * 4 + 2] >> 4;
    if (a[i] > 245) { man[k]++; m++; } else if (a[i] < 12 && side[i] < 3) { wall[k]++; w++; }
  }
  man = spread(man); wall = spread(wall);
  // Going from the wall in small steps of colour you get to the wall in the shadow beside an ear or a neck, which can look
  // like skin. Such a spot only counts inside the person. (On a plain wall the colours alone tell them apart.)
  var open = new Uint8Array(N * N), q = new Int32Array(N * N), len = 0;
  if (rough > 12) for (i = 0; i < a.length; i++) if (a[i] < 12 && side[i] < 3) { open[i] = 1; q[len++] = i; }
  for (k = 0; k < len; k++) for (x = 0; x < 4; x++) {
    i = q[k]; y = i + [1, -1, N, -N][x];
    if (y < 0 || y >= a.length || (x < 2 && (y / N | 0) !== (i / N | 0)) || open[y] || a[y] > 130) continue;
    if (Math.abs(d[y * 4] - d[i * 4]) + Math.abs(d[y * 4 + 1] - d[i * 4 + 1]) + Math.abs(d[y * 4 + 2] - d[i * 4 + 2]) < 36) { open[y] = 1; q[len++] = y; }
  }
  for (i = 0; i < a.length; i++) if (a[i] <= 245 && side[i] > 2) {
    var p = man[key[i]] / m + 1e-5, like = p / (p + wall[key[i]] / w + 1e-5);
    if (like > (open[i] ? side[i] > 3 ? .9 : 1 : .8) || (side[i] > 3 && a[i] > 90 && like > .4)) a[i] = 255;
  }
}
// Clothes the cutter only half believes in (a dark coat, a hood): one stretch of even colour that touches the person, has
// the person's colours and not the wall's, and got a fair share of "maybe" belongs to the person as a whole, or it would
// come and go in patches. hint = the most either cutter said for each point lately. A chair or a sofa got no "maybe".
function wholeClothes(a, d, hint) {
  var id = new Uint16Array(N * N), q = new Int32Array(N * N), key = new Uint16Array(N * N), man = new Float32Array(4096), wall = new Float32Array(4096), m = 1, w = 1, n = 0, r0 = 0, r1 = 0, r2 = 0, i, k, h;
  for (i = 0; i < a.length; i++) {
    k = key[i] = (d[i * 4] >> 4) << 8 | (d[i * 4 + 1] >> 4) << 4 | d[i * 4 + 2] >> 4;
    if (a[i] > 245) { man[k]++; m++; } else { wall[k]++; w++; r0 += d[i * 4]; r1 += d[i * 4 + 1]; r2 += d[i * 4 + 2]; }
  }
  man = spread(man);
  for (var s = 0; s < a.length; s++) {
    if (id[s] || a[s] > 245) continue;
    var len = 1, maybe = 0, touch = 0, c0 = d[s * 4], c1 = d[s * 4 + 1], c2 = d[s * 4 + 2]; q[0] = s; id[s] = ++n;
    for (k = 0; k < len; k++) {
      var p = q[k], x = p % N, o = p * 4; maybe += hint[p];
      for (h = 0; h < 4; h++) {
        if (h === 0 && !x || h === 1 && x === N - 1 || h === 2 && p < N || h === 3 && p >= N * N - N) continue;
        var j = p + (h === 0 ? -1 : h === 1 ? 1 : h === 2 ? -N : N), e = j * 4;
        if (a[j] > 245) { touch++; continue; }
        if (id[j] || Math.abs(d[e] - d[o]) + Math.abs(d[e + 1] - d[o + 1]) + Math.abs(d[e + 2] - d[o + 2]) > 30 ||
          Math.abs(d[e] - c0 / (k || 1)) + Math.abs(d[e + 1] - c1 / (k || 1)) + Math.abs(d[e + 2] - c2 / (k || 1)) > 110) continue;
        id[j] = n; q[len++] = j;
      }
      if (k) { c0 += d[o]; c1 += d[o + 1]; c2 += d[o + 2]; }
    }
    if (len < N * N * .006 || len > N * N * .35 || touch < 12 || maybe / len < 36) continue;
    // the wall in the shadow of the head can look like skin: only what clearly stands out from the rest of the room counts
    var far = len * 1.01 + 1 > w ? 0 : Math.abs(c0 / len - (r0 - c0) / (w - len)) + Math.abs(c1 / len - (r1 - c1) / (w - len)) + Math.abs(c2 / len - (r2 - c2) / (w - len));
    if (far < 240) continue;
    var own = new Float32Array(4096), like = 0;
    for (k = 0; k < len; k++) own[key[q[k]]]++;
    var rest = spread(wall.map(function (v, i) { return v - own[i]; }));
    for (k = 0; k < len; k++) { var y = man[key[q[k]]] / m + 1e-5; like += y / (y + rest[key[q[k]]] / w + 1e-5); }
    if (like / len < .7) continue;
    // thin lines that touch the clothes (the edge of a door, a cable) stay out
    var thick = function (p, st) { for (var c = 1, h = 1; h < 7 && id[p + st * h] === n; h++) c++; for (h = 1; h < 7 && id[p - st * h] === n; h++) c++; return c > 6; };
    for (k = 0; k < len; k++) if (thick(q[k], 1) && thick(q[k], N)) a[q[k]] = 255;
  }
}
function spread(h) {   // each colour counts a little for its neighbours too
  [1, 16, 256].forEach(function (st) {
    var o = new Float32Array(4096);
    for (var i = 0; i < 4096; i++) { var c = (i / st | 0) % 16; o[i] = h[i] + (c ? h[i - st] * .5 : 0) + (c < 15 ? h[i + st] * .5 : 0); }
    h = o;
  });
  return h;
}
// Very small holes left over are closed, then the stairs of the small outline are rounded off.
function finish(a) {
  var seen = new Uint8Array(N * N), q = new Int32Array(N * N), out = new Uint8ClampedArray(N * N), i, k, x, y;
  for (var s = 0; s < a.length; s++) {
    if (seen[s] || a[s] > 200) continue;
    var len = 1, edge = false; q[0] = s; seen[s] = 1;
    for (k = 0; k < len; k++) {
      var p = q[k]; x = p % N;
      if (!x || x === N - 1 || p < N || p >= N * N - N) { edge = true; continue; }
      for (i = 0; i < 4; i++) { var j = p + [1, -1, N, -N][i]; if (!seen[j] && a[j] <= 200) { seen[j] = 1; q[len++] = j; } }
    }
    if (!edge && len < 90) for (k = 0; k < len; k++) a[q[k]] = 255;
  }
  for (y = 0, i = 0; y < N; y++) for (x = 0; x < N; x++, i++) {
    var l = x ? 1 : 0, r = x < N - 1 ? 1 : 0, u = y ? N : 0, w = y < N - 1 ? N : 0;
    out[i] = (a[i] * 4 + (a[i - l] + a[i + r] + a[i - u] + a[i + w]) * 2 + a[i - u - l] + a[i - u + r] + a[i + w - l] + a[i + w + r]) / 16;
  }
  return out;
}
// Bits of wall that float on their own, away from the person, go.
function dropBits(a) {
  var id = new Uint16Array(N * N), q = new Int32Array(N * N), big = [false], n = 0, i, k, x, y;
  for (var s = 0; s < a.length; s++) {
    if (id[s] || a[s] < 100) continue;
    var len = 1; q[0] = s; id[s] = ++n;
    for (k = 0; k < len; k++) {
      var p = q[k]; x = p % N;
      if (x && !id[p - 1] && a[p - 1] >= 100) { id[p - 1] = n; q[len++] = p - 1; }
      if (x < N - 1 && !id[p + 1] && a[p + 1] >= 100) { id[p + 1] = n; q[len++] = p + 1; }
      if (p >= N && !id[p - N] && a[p - N] >= 100) { id[p - N] = n; q[len++] = p - N; }
      if (p < N * N - N && !id[p + N] && a[p + N] >= 100) { id[p + N] = n; q[len++] = p + N; }
    }
    big[n] = len > N * N * .02;
  }
  // far = how many points away from a big part (at most 9); its soft rim of 8 stays
  var far = q; for (i = 0; i < a.length; i++) far[i] = big[id[i]] ? 0 : 9;
  for (i = 0; i < a.length; i++) { if (i % N) far[i] = Math.min(far[i], far[i - 1] + 1); if (i >= N) far[i] = Math.min(far[i], far[i - N] + 1); }
  for (i = a.length - 1; i >= 0; i--) { if (i % N < N - 1) far[i] = Math.min(far[i], far[i + 1] + 1); if (i < N * N - N) far[i] = Math.min(far[i], far[i + N] + 1); if (far[i] > 8 || (id[i] && !big[id[i]])) a[i] = 0; }
}

// draws the person of one tile over the gift, until stop()
function cutter(j) {
  var out = document.createElement("canvas"), look = document.createElement("canvas"), small = document.createElement("canvas");
  // Many gifts are see-through. The camera picture itself runs a moment ahead of the cut-out, so behind such a gift the
  // person would be seen twice. Under the gift stands the very picture the person was cut from instead.
  var under = document.createElement("canvas"), held = document.createElement("canvas"), ug = under.getContext("2d"), hg = held.getContext("2d");
  under.className = "heldpic";
  out.id = "personFx"; look.width = look.height = G; small.width = small.height = N;
  var lg = look.getContext("2d", { willReadFrequently: true }), sg = small.getContext("2d", { willReadFrequently: true });
  var edge = null, mask = null, was = null, busy = false, last = 0, seen = 0, gap = 0, n = 0, avg = 0, shape = "", mv = new Uint8Array(B * B * 4), still = new Uint8Array(B * B * 4).fill(128);
  var hint = new Float32Array(N * N), rough = -1, fine = null, fineBusy = false, fineAt = 0, fineN = 0, fineAvg = 0;
  // A slow computer keeps cutting: the picture stays smooth and only the outline is worked out less often.
  // Any other waits for the outline of each picture and shows the two together: nothing lags behind.
  // j.fx.dataset.ready = the person is cut out.
  function off() { out.remove(); under.remove(); delete j.fx.dataset.ready; }
  function giveUp() { j.slow = true; off(); j.fx.dataset.clear = 1; }
  function draw(now) {
    if (j.over) return;
    requestAnimationFrame(draw);
    if (!SEG || j.slow || now - seen < 30 || (busy && exact())) return;
    var tile = j.tile(), v = tile && tile.querySelector("video.main");
    if (!v) return;
    var pv = tile.classList.contains("pv") && tile.querySelector("canvas.ownpv");   // iPhone, my own box
    var src = pv || v, vw = pv ? pv.width : v.videoWidth, vh = pv ? pv.height : v.videoHeight;
    var noPicture = !vw || !vh || !tile.querySelector(".tav.hidden");
    var r = tile.getBoundingClientRect();
    if (noPicture || !r.width || !r.height) { off(); mask = fine = null; delete j.fx.dataset.clear; return; }   // camera off: nobody to stand in front
    if (!pv && v.readyState < 2) return;   // the picture stopped for a moment: so does the cut-out
    seen = now;
    // alone with a wide camera the whole picture is shown, with bars above and below; otherwise it fills the box
    var whole = !pv && tile.classList.contains("wide") && tile.parentNode.classList.contains("n1");
    var k = Math.max(r.width / vw, r.height / vh), sw = r.width / k, sh = r.height / k, sx = (vw - sw) / 2, sy = (vh - sh) / 2;
    var box = { left: r.left, top: r.top, width: r.width, height: r.height };
    if (whole) {
      k = Math.min(r.width / vw, r.height / vh); sx = sy = 0; sw = vw; sh = vh;
      box = { left: r.left + (r.width - vw * k) / 2, top: r.top + (r.height - vh * k) / 2, width: vw * k, height: vh * k };
    }
    r = box;
    var s = [vw, vh, Math.round(sw), Math.round(sh)].join();
    if (s !== shape) { shape = s; mask = fine = null; hint.fill(0); }   // the box or the camera turned: the old outline no longer fits
    var dpr = Math.min(2, window.devicePixelRatio || 1), W = Math.round(r.width * dpr), H = Math.round(r.height * dpr);
    var keep = function (to, from, whole) {   // the part of the picture that is shown, in the size of the box
      if (to.canvas.width !== W || to.canvas.height !== H) { to.canvas.width = W; to.canvas.height = H; }
      if (whole) to.drawImage(from, 0, 0); else to.drawImage(from, sx, sy, sw, sh, 0, 0, W, H);
    };
    var place = function () {
      var t = tile.getBoundingClientRect(), flip = v.classList.contains("mirror") ? ";transform:scaleX(-1)" : "";
      under.style.cssText = "left:" + (r.left - t.left - tile.clientLeft) + "px;top:" + (r.top - t.top - tile.clientTop) + "px;width:" + r.width + "px;height:" + r.height + "px" + flip;
      if (under.parentNode !== tile) (pv || v).after(under);
      out.style.cssText = "left:" + r.left + "px;top:" + r.top + "px;width:" + r.width + "px;height:" + r.height + "px" + flip;
      if (!out.isConnected) document.body.appendChild(out);
      delete j.fx.dataset.clear;
      j.fx.dataset.ready = 1;
    };
    try {
      lg.drawImage(src, sx, sy, sw, sh, 0, 0, G, G);
      var g = gray(lg.getImageData(0, 0, G, G).data), part = [sx / vw, sy / vh, sw / vw, sh / vh];
      if (!edge) edge = matte(out);
      if (out.width !== W || out.height !== H) { out.width = W; out.height = H; }
      edge.picture(src);
      if (!busy && now - last >= gap) {
        keep(hg, src);
        sg.drawImage(src, sx, sy, sw, sh, 0, 0, N, N);
        cut(sg.getImageData(0, 0, N, N), g, s, now, function () { edge.mask(mask); edge.draw(part, still, rough); keep(ug, held, true); place(); });
      }
      if (!mask || exact()) return;
      flow(g, was, mv);
      edge.draw(part, mv, rough); keep(ug, src); place();
    } catch (e) { fail(); }
  }
  function exact() { return n > 2 && avg < 170; }
  function fail() { BROKEN = true; giveUp(); }
  function cut(img, g, s, t0, show) {
    busy = true; last = t0;
    var from = performance.now(), colors = img.data.slice(), other = null;
    if (FINE && !fineBusy && from >= fineAt) other = new ImageData(colors.slice(), N, N);
    if (other) fineBusy = true;
    SEG.cut(img).then(function (a) {
      busy = false;
      if (other) better(other, a.slice(), g, s);
      if (j.over || s !== shape) return;
      // rest a little between two cuts, so the phone stays cool; only one that needs most of a second gives up
      var ms = performance.now() - from; avg = ++n < 3 ? ms : avg * .8 + ms * .2;
      gap = avg < 170 ? 30 : avg * 2.6;
      if (n >= 8 && avg > 900) return giveUp();
      var first = a.slice(); var like = colours(a, colors); if (fine) correct(a, g, fine, mv, like);
      for (var h = 0; h < a.length; h++) hint[h] = Math.max(a[h], first[h], hint[h] * .92);
      wholeClothes(a, colors, hint); fillHoles(a, colors, like.rough); dropBits(a);
      if (mask) for (var i = 0; i < a.length; i++) if (Math.abs(a[i] - mask[i]) < 50) a[i] = (a[i] * 2 + mask[i]) / 3;   // calm where little changed
      mask = a; was = g; rough = rough < 0 ? like.rough : rough * .8 + like.rough * .2;
      try { if (exact()) show(); else edge.mask(mask); } catch (e) { fail(); }
    }).catch(function () { SEG = null; fail(); });
  }
  // the same picture for the fine cutter
  function better(img, quick, g, s) {
    var from = performance.now(), F = FINE;
    F.cut(img).then(function (a) {
      var ms = performance.now() - from; fineBusy = false; fineAt = performance.now() + ms * .5;
      if (++fineN > 2) fineAvg = fineAvg ? fineAvg * .7 + ms * .3 : ms;   // the first ones are slower
      if (!j.over && s === shape) fine = { mask: a, quick: quick, look: g };
      if (fineN > 6 && fineAvg > 900) throw 0;   // too slow here to be of use
    }).catch(function () { fineBusy = false; fine = null; F.stop(); if (FINE === F) FINE = null; });
  }
  requestAnimationFrame(draw);
  return function () { off(); if (edge) edge.free(); };
}

// fx = #giftFx, uid = who gets the gift. Puts the effect into their box, behind them.
function begin(fx, uid) {
  end();
  if (!uid) return false;
  var tile = function () { return document.querySelector('#stage .tile[data-uid="' + uid + '"]'); };
  var el = tile(), r = el && el.getBoundingClientRect();
  if (!r || !r.width || !r.height) return false;
  // the effect still thinks it has a whole screen: a smaller copy of one, in the shape of the box
  var s = Math.min(r.width / innerWidth, r.height / innerHeight);
  fx.dataset.side = 1; fx.dataset.clear = 1;
  fx.style.cssText = "left:" + r.left + "px;top:" + r.top + "px;width:" + r.width / s + "px;height:" + r.height / s + "px;transform:scale(" + s + ");border-radius:" + 16 / s + "px";
  load();
  job = { fx: fx, tile: tile, over: false, slow: false };
  job.stop = cutter(job);
  return true;
}
function end() {
  if (!job) return;
  job.over = true; job.stop();
  delete job.fx.dataset.side; delete job.fx.dataset.clear; job.fx.style.cssText = "";
  job = null;
}
window.TVSIDE = { begin: begin, end: end, load: load };
})();
