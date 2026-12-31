/* TinVin LIVE: a gift plays in the box of the one who gets it (alone on screen: the whole screen),
   behind that person. The person is cut out of their own picture on this phone (MediaPipe selfie segmenter,
   fx-person.tflite) and drawn over the gift; nothing leaves the phone. If the phone can't do that (or until
   the files have arrived) the gift leaves the middle of the box clear instead. */
(function () {
"use strict";
if (window.TVSIDE) return;
var BASE = (function () { var s = document.currentScript && document.currentScript.src; return s ? s.replace(/[^\/]*$/, "") : ""; })();
var IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
var Q = "?v=1", SEG = null, LOADING = null, BROKEN = false, job = null;
// the graphics chip failed once: cut on the processor instead
var FORCE_CPU = false;
var st = document.createElement("style");
st.textContent = "#giftFx[data-side]{z-index:1;right:auto;bottom:auto;overflow:hidden;transform-origin:0 0}" +
  "#giftFx[data-side] .cb,#giftFx[data-side] .legt,#giftFx[data-side] .bz-name{display:none}" +   // the small banner already says who sent it
  "#giftFx[data-side].film .bz-film,#giftFx[data-side].film.open .bz-film{top:36%}.banners{z-index:10}" +   // higher up: more of it shows around the head
  "#giftFx[data-side][data-clear]{-webkit-mask-image:radial-gradient(ellipse 46% 40% at 50% 52%,transparent 60%,#000 100%);mask-image:radial-gradient(ellipse 46% 40% at 50% 52%,transparent 60%,#000 100%)}" +
  "#giftFx[data-side]{align-items:flex-start}#giftFx[data-side] .st3{margin-top:3%}" +
  "#personFx{position:fixed;z-index:2;pointer-events:none}body.multi #personFx{border-radius:16px}" +
  ".shade{z-index:3}";   // gift, then the person, then the shading and the buttons and chat
document.head.appendChild(st);

function simd() { try { return typeof WebAssembly === "object" && WebAssembly.validate(new Uint8Array([0, 97, 115, 109, 1, 0, 0, 0, 1, 5, 1, 96, 0, 1, 123, 3, 2, 1, 0, 10, 10, 1, 8, 0, 65, 0, 253, 15, 253, 98, 11])); } catch (e) { return false; } }
function bytes(url) {   // kept on the phone, in the same place as the camera filters' files
  function net() { return fetch(url).then(function (r) { if (!r.ok) throw new Error("http " + r.status); return r.arrayBuffer(); }); }
  if (!window.caches) return net();
  return caches.open("tv-fx-1").then(function (c) {
    return c.match(url).then(function (hit) {
      if (hit) return hit.arrayBuffer();
      return net().then(function (b) { c.put(url, new Response(b.slice(0))).catch(function () {}); return b; });
    });
  }).catch(net);
}
// fetch the cutter ahead of the first gift (called when a second person comes on screen)
function load() {
  if (SEG || LOADING || BROKEN) return;
  if (!simd()) { BROKEN = true; return; }
  LOADING = Promise.all([import(BASE + "fx-vision.js?v=1"), bytes(BASE + "fx-wasm.wasm?v=1"), bytes(BASE + "fx-person.tflite" + Q)]).then(function (r) {
    var IS = r[0].ImageSegmenter;
    var fs = { wasmLoaderPath: BASE + "fx-wasm.js?v=1", wasmBinaryPath: URL.createObjectURL(new Blob([r[1]], { type: "application/wasm" })) };
    var opt = function (d) { return { baseOptions: { modelAssetBuffer: new Uint8Array(r[2].slice(0)), delegate: d }, runningMode: "VIDEO", outputConfidenceMasks: true, outputCategoryMask: false }; };
    var cpu = /HeadlessChrome/.test(navigator.userAgent) || window.TVFX_CPU || IOS || FORCE_CPU;
    return (cpu ? Promise.reject(0) : IS.createFromOptions(fs, opt("GPU"))).catch(function () { return IS.createFromOptions(fs, opt("CPU")); });
  }).then(function (s) { SEG = s; LOADING = null; }).catch(function () { LOADING = null; BROKEN = true; });
}

// draws the person of one tile over the gift, until stop()
function cutter(j) {
  var out = document.createElement("canvas"), small = document.createElement("canvas"), mask = document.createElement("canvas");
  out.id = "personFx";
  var og = out.getContext("2d"), sg = small.getContext("2d"), mg = mask.getContext("2d"), img = null, last = 0, seen = 0, n = 0, spent = 0, gap = 48;
  // A slow computer keeps cutting: the picture stays smooth and only the outline is worked out less often.
  // j.fx.dataset.ready = the person is cut out.
  function off() { out.remove(); delete j.fx.dataset.ready; }
  function draw(now) {
    if (j.over) return;
    requestAnimationFrame(draw);
    if (!SEG || j.slow) return;
    var cut = now - last >= gap;   // time to work out the outline again
    if (!cut && !(img && now - seen >= 33)) return;
    var tile = j.tile(), v = tile && tile.querySelector("video.main");
    if (!v) return;
    var pv = tile.classList.contains("pv") && tile.querySelector("canvas.ownpv");   // iPhone, my own box
    var src = pv || v, vw = pv ? pv.width : v.videoWidth, vh = pv ? pv.height : v.videoHeight;
    var noPicture = !vw || !vh || (!pv && v.readyState < 2) || !tile.querySelector(".tav.hidden");
    var r = tile.getBoundingClientRect();
    if (noPicture || !r.width || !r.height) { off(); delete j.fx.dataset.clear; return; }   // camera off: nobody to stand in front
    seen = now; if (cut) last = now;
    // alone with a wide camera the whole picture is shown, with bars above and below; otherwise it fills the box
    var whole = !pv && tile.classList.contains("wide") && tile.parentNode.classList.contains("n1");
    var k = Math.max(r.width / vw, r.height / vh), sw = r.width / k, sh = r.height / k, sx = (vw - sw) / 2, sy = (vh - sh) / 2;
    var box = { left: r.left, top: r.top, width: r.width, height: r.height };
    if (whole) {
      k = Math.min(r.width / vw, r.height / vh); sx = sy = 0; sw = vw; sh = vh;
      box = { left: r.left + (r.width - vw * k) / 2, top: r.top + (r.height - vh * k) / 2, width: vw * k, height: vh * k };
    }
    r = box;
    var dpr = Math.min(1.5, window.devicePixelRatio || 1), W = Math.round(r.width * dpr), H = Math.round(r.height * dpr);
    var mw = r.width > r.height ? 256 : Math.round(256 * r.width / r.height), mh = r.width > r.height ? Math.round(256 * r.height / r.width) : 256;
    var t0 = performance.now();
    try {
      if (cut) {
      if (small.width !== mw || small.height !== mh) { small.width = mw; small.height = mh; }
      sg.drawImage(src, sx, sy, sw, sh, 0, 0, mw, mh);
      SEG.segmentForVideo(small, t0, function (res) {
        var m = res.confidenceMasks[0], a = m.getAsFloat32Array();
        if (!img || mask.width !== m.width || mask.height !== m.height) { mask.width = m.width; mask.height = m.height; img = mg.createImageData(m.width, m.height); }
        for (var i = 0; i < a.length; i++) { var x = (a[i] - .3) * 2.5; x = x < 0 ? 0 : x > 1 ? 1 : x; img.data[i * 4 + 3] = 255 * x * x * (3 - 2 * x); }
        mg.putImageData(img, 0, 0);
      });
      }
      if (out.width !== W || out.height !== H) { out.width = W; out.height = H; } else og.clearRect(0, 0, W, H);
      og.globalCompositeOperation = "source-over";
      og.drawImage(src, sx, sy, sw, sh, 0, 0, W, H);
      og.globalCompositeOperation = "destination-in";
      og.drawImage(mask, 0, 0, W, H);
    } catch (e) {
      off(); j.fx.dataset.clear = 1; img = null;
      if (!FORCE_CPU) { FORCE_CPU = true; try { SEG.close(); } catch (x) {} SEG = null; load(); return; }   // once more, without the graphics chip
      j.slow = true; BROKEN = true; return;
    }
    out.style.cssText = "left:" + r.left + "px;top:" + r.top + "px;width:" + r.width + "px;height:" + r.height + "px" + (v.classList.contains("mirror") ? ";transform:scaleX(-1)" : "");
    if (!out.isConnected) document.body.appendChild(out);
    delete j.fx.dataset.clear;
    j.fx.dataset.ready = 1;
    // never more than about a third of the phone's time; only a phone that needs most of a second a picture gives up
    if (cut && ++n > 3) {
      var avg = (spent += performance.now() - t0) / (n - 3); gap = Math.max(48, avg * 3);
      if (n >= 8 && avg > 700) { j.slow = true; off(); j.fx.dataset.clear = 1; }
    }
  }
  requestAnimationFrame(draw);
  return off;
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
