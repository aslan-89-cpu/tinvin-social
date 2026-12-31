/* TinVin LIVE: finds the person in a picture (used by giftside.js). Runs beside the page as a worker, so the
   LIVE, the chat and the buttons never wait for it; without worker support giftside.js loads it as a script.
   Two cutters, both MediaPipe (Apache-2.0, fx-license.txt), each in its own worker:
     fx-person.tflite     250 KB, quick: every picture
     fx-person-hd.tflite  8 MB, the fine one (hair, hands, clothes, things worn; selfie multiclass, 16-bit):
                          now and then, to correct the quick one
   Nothing leaves the phone. */
(function () {
"use strict";
var N = 256, WORKER = typeof importScripts === "function";
function bytes(url) {   // kept on the phone, in the same place as the camera filters' files
  function net() { return fetch(url).then(function (r) { if (!r.ok) throw new Error("http " + r.status); return r.arrayBuffer(); }); }
  if (!self.caches) return net();
  return caches.open("tv-fx-1").then(function (c) {
    return c.match(url).then(function (hit) {
      if (hit) return hit.arrayBuffer();
      return net().then(function (b) { c.put(url, new Response(b.slice(0))).catch(function () {}); return b; });
    });
  }).catch(net);
}
// o = { base, cpu: no graphics chip, fine: the fine cutter }
function make(o) {
  var seg = null, cpu = o.cpu, tried = false, stamp = 0, open;
  function run(img) {
    var out = new Uint8ClampedArray(N * N);
    stamp = Math.max(stamp + 1, Math.round(performance.now()));
    seg.segmentForVideo(img, stamp, function (res) {
      var m = res.confidenceMasks[0], a = m.getAsFloat32Array(), w = m.width, h = m.height;
      for (var y = 0, i = 0; y < N; y++) for (var x = 0; x < N; x++, i++) {
        var p = w === N && h === N ? a[i] : a[(y * h / N | 0) * w + (x * w / N | 0)];
        out[i] = 255 * (o.fine ? (.88 - p) / .84 : p);   // the fine one says how sure it is of the wall, and never more than about 90%
      }
    });
    return out;
  }
  var ready = Promise.all([import(o.base + "fx-vision.js?v=1"), bytes(o.base + "fx-wasm.wasm?v=1"), bytes(o.base + (o.fine ? "fx-person-hd" : "fx-person") + ".tflite?v=1")]).then(function (r) {
    var IS = r[0].ImageSegmenter, fs = { wasmLoaderPath: o.base + "fx-wasm.js?v=1", wasmBinaryPath: URL.createObjectURL(new Blob([r[1]], { type: "application/wasm" })) };
    var opt = function (d) { return { baseOptions: { modelAssetBuffer: new Uint8Array(r[2].slice(0)), delegate: d }, runningMode: "VIDEO", outputConfidenceMasks: true, outputCategoryMask: false }; };
    open = function () { return (cpu ? Promise.reject(0) : IS.createFromOptions(fs, opt("GPU"))).catch(function () { return IS.createFromOptions(fs, opt("CPU")); }).then(function (s) { seg = s; }); };
    return open();
  });
  return {
    ready: ready,
    // img: ImageData, 256 x 256. Gives how much person each point is (0-255)
    cut: function (img) {
      try { return Promise.resolve(run(img)); }
      catch (e) {
        if (cpu || tried) return Promise.reject(e);
        cpu = tried = true;   // once more, without the graphics chip
        try { seg.close(); } catch (x) {}
        return open().then(function () { return run(img); });
      }
    }
  };
}
if (!WORKER) { window.TVCUT = make; return; }
var c = null;
self.onmessage = function (e) {
  var d = e.data;
  if (d.open) { c = make(d.open); c.ready.then(function () { postMessage({ ready: 1 }); }, function (x) { postMessage({ failed: String(x) }); }); return; }
  c.cut(d.img).then(function (r) { postMessage({ mask: r }, [r.buffer]); }, function (x) { postMessage({ error: String(x) }); });
};
})();
