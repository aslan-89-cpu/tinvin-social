/* TinVin: posts with several photos and videos (up to 11).
   TVM.items(post)  -> [{k, t:"i"}, {k, t:"v", p: cover}]  (an old one-photo post gives one item)
   TVM.view(...)    -> swipe from one to the next, with dots under it
   TVM.strip(...)   -> all of them side by side, for the owner's review screens */
(function () {
  "use strict";
  var MAX = 11;
  var muted = true, playing = null;
  var KEY = /^[a-f0-9]{32}$/;

  function items(p) {
    var m = p && p.media;
    if (typeof m === "string") { try { m = JSON.parse(m); } catch (e) { m = null; } }
    if (Array.isArray(m)) {
      m = m.filter(function (x) { return x && KEY.test(x.k); }).slice(0, MAX);
      if (m.length) return m;
    }
    return p && p.image_key && KEY.test(p.image_key) ? [{ k: p.image_key, t: "i" }] : [];
  }
  // true when a single <img> is not enough
  function rich(p) { var m = items(p); return m.length > 1 || (m.length === 1 && m[0].t === "v"); }

  function css() {
    if (document.getElementById("tvmCss")) return;
    var st = document.createElement("style"); st.id = "tvmCss";
    st.textContent =
      ".mc{position:relative;direction:ltr}" +
      ".mc-track{display:flex;width:100%;height:100%;overflow-x:auto;overflow-y:hidden;scroll-snap-type:x mandatory;overscroll-behavior-x:contain;scrollbar-width:none;-webkit-overflow-scrolling:touch}" +
      ".mc-track::-webkit-scrollbar{display:none}" +
      ".mc-s{position:relative;flex:0 0 100%;width:100%;height:100%;scroll-snap-align:start;scroll-snap-stop:always;overflow:hidden;background:#000}" +
      ".mc-s>canvas{position:absolute;inset:0;width:100%;height:100%;opacity:.5;display:block}" +
      ".mc .mc-s>img,.mc .mc-s>video{position:absolute;inset:0;width:100%;height:100%;max-height:none;margin:0;border-radius:0;object-fit:contain;display:block;background:transparent}" +
      ".mc-n{position:absolute;right:10px;top:10px;z-index:3;background:rgba(0,0,0,.6);color:#fff;border-radius:99px;padding:4px 10px;font-size:12px;font-weight:800;pointer-events:none}" +
      ".mc-dots{display:flex;align-items:center;justify-content:center;gap:5px;height:14px;pointer-events:none}" +
      ".mc-dots i{width:7px;height:7px;border-radius:50%;background:rgba(160,160,160,.6);transition:transform .2s ease,background .2s ease}" +
      ".mc-dots i.on{background:#e8c765}" +
      ".mc .mc-snd,.mc .mc-arr{position:absolute;z-index:3;width:34px;height:34px;min-width:0;margin:0;padding:0;border:0;border-radius:50%;background:rgba(0,0,0,.6);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer;font-size:18px;line-height:1}" +
      ".mc .mc-snd{right:10px;bottom:10px}" +
      ".mc .mc-arr{top:50%;margin-top:-17px;display:none}.mc .mc-arr.l{left:8px}.mc .mc-arr.r{right:8px}" +
      "@media (hover:hover){.mc .mc-arr:not([disabled]){display:flex}}.rf-it .mc .mc-arr.r{right:72px}" +
      /* in a card: under the text, dots under the pictures */
      ".mc-card{margin:10px 0}.mc-card .mc-track{aspect-ratio:var(--mc-r,1);max-height:78vh;border-radius:18px}" +
      ".mc-card .mc-dots{margin-top:8px}" +
      ".mc-card .mc-snd{bottom:32px}.mc-card.one .mc-snd{bottom:10px}" +
      /* full screen: the pictures fill the post, the dots sit just under the writing */
      ".rf-it .mc{position:absolute;inset:0}" +
      ".rf-it .mc-dots{position:absolute;left:0;right:0;bottom:calc(70px + env(safe-area-inset-bottom,0px));z-index:3;filter:drop-shadow(0 1px 3px rgba(0,0,0,.8))}" +
      ".rf-it.short .mc-dots{bottom:calc(64px + env(safe-area-inset-bottom,0px))}" +
      ".sv .rf-it .mc-dots{bottom:calc(8px + env(safe-area-inset-bottom,0px))}" +
      ".rf-it .mc-n{top:62px;right:12px}.rf-it .mc-snd{right:auto;left:12px;top:62px;bottom:auto}" +
      ".rf-it .mc-n,.rf-it .mc-snd,.rf-it .mc-dots,.rf-it .mc-arr{transition:opacity .18s ease}" +
      ".rf-it.hold .mc-n,.rf-it.hold .mc-snd,.rf-it.hold .mc-dots,.rf-it.hold .mc-arr{opacity:0;pointer-events:none}" +
      /* mark on a small square in a profile */
      ".mc-mark{position:absolute;right:6px;top:6px;z-index:2;background:rgba(0,0,0,.6);color:#fff;border-radius:8px;padding:2px 6px;font-size:11px;font-weight:800;pointer-events:none}" +
      /* one video: a drawn play button (the text arrow turns into a blue emoji on iPhone) */
      ".mc-mark.mc-play{width:26px;height:26px;box-sizing:border-box;padding:0;border-radius:50%;background:rgba(10,10,10,.5);border:1px solid rgba(226,189,87,.75);box-shadow:0 1px 6px rgba(0,0,0,.45);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}" +
      ".mc-play svg{display:block;width:100%;height:100%}" +
      /* owner review: everything side by side */
      ".mc-strip{display:flex;gap:8px;overflow-x:auto;margin:6px 0}" +
      ".mc-strip>*{flex:0 0 78%;height:300px;object-fit:contain;background:#000;border-radius:12px;margin:0}";
    document.head.appendChild(st);
  }

  var SND = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z" fill="currentColor"/>';
  function sndIcon() { return SND + (muted ? '<path d="M17 9l5 6M22 9l-5 6"/>' : '<path d="M17 8.5a5 5 0 0 1 0 7M19.5 6a8.5 8.5 0 0 1 0 12"/>') + "</svg>"; }

  // Instagram-like dots: 5 full ones, then smaller ones when there are more on that side
  function paintDots(dots, i, start) {
    var all = dots.children, n = all.length;
    if (i < start) start = i; else if (i > start + 4) start = i - 4;
    for (var k = 0; k < n; k++) {
      var far = n <= 5 ? 0 : k < start ? start - k : k > start + 4 ? k - start - 4 : 0;
      all[k].style.display = far > 2 ? "none" : "";
      all[k].style.transform = far === 1 ? "scale(.7)" : far === 2 ? "scale(.42)" : "";
      all[k].className = k === i ? "on" : "";
    }
    return start;
  }

  function add(parent, tag, cls) { var el = document.createElement(tag); if (cls) el.className = cls; parent.appendChild(el); return el; }

  // list = items(post), api = the server address. o.card = true inside a feed card, false = full screen
  function view(list, api, o) {
    css();
    o = o || {};
    var url = function (k) { return api + "/img/" + k; };
    var n = list.length, cur = 0, start = 0, seen = false;
    var root = document.createElement("div"); root.className = "mc" + (o.card ? " mc-card" : "") + (n < 2 ? " one" : "");
    var box = add(root, "div"); box.style.position = "relative"; box.style.height = o.card ? "auto" : "100%";
    var track = add(box, "div", "mc-track");
    var vids = [];
    list.forEach(function (it, i) {
      var s = add(track, "div", "mc-s"), bg = o.card ? null : add(s, "canvas");
      if (bg) { bg.width = 18; bg.height = 24; }
      var pic = url(it.t === "v" ? it.p : it.k) + "?w=1080";
      var img = document.createElement("img");
      img.alt = ""; img.loading = "lazy"; img.decoding = "async";
      img.onload = function () {
        if (bg) { try { bg.getContext("2d").drawImage(img, 0, 0, 18, 24); } catch (e) {} }
        // the card takes the shape of the first picture (never very tall or very wide)
        if (!i && o.card && img.naturalHeight) root.style.setProperty("--mc-r", Math.max(0.8, Math.min(1.91, img.naturalWidth / img.naturalHeight)));
      };
      img.src = pic;
      if (it.t === "v") {
        var v = add(s, "video");
        v.muted = true; v.loop = true; v.playsInline = true; v.preload = "none";
        v.setAttribute("playsinline", ""); v.setAttribute("muted", "");
        v.poster = pic; v.dataset.src = url(it.k);
        s.appendChild(img); img.style.display = "none"; // the poster shows it; the <img> only paints the background
        vids[i] = v;
      } else s.appendChild(img);
    });

    var count, dots, snd, left, right;
    if (n > 1) {
      count = add(box, "div", "mc-n"); count.setAttribute("translate", "no");
      left = add(box, "button", "mc-arr l"); left.type = "button"; left.innerHTML = "&#8249;"; left.setAttribute("aria-label", "Previous");
      right = add(box, "button", "mc-arr r"); right.type = "button"; right.innerHTML = "&#8250;"; right.setAttribute("aria-label", "Next");
      left.onclick = function (e) { e.stopPropagation(); track.scrollTo({ left: (cur - 1) * track.clientWidth, behavior: "smooth" }); };
      right.onclick = function (e) { e.stopPropagation(); track.scrollTo({ left: (cur + 1) * track.clientWidth, behavior: "smooth" }); };
      dots = add(root, "div", "mc-dots");
      list.forEach(function () { add(dots, "i"); });
    }
    if (vids.some(Boolean)) {
      snd = add(box, "button", "mc-snd"); snd.type = "button"; snd.setAttribute("aria-label", "Sound");
      snd.onclick = function (e) {
        e.stopPropagation(); muted = !muted; snd.innerHTML = sndIcon();
        var v = vids[cur]; if (v) { v.muted = muted; play(v); }
      };
    }

    function play(v) {
      if (!v.getAttribute("src")) v.src = v.dataset.src;
      if (playing && playing !== v) playing.pause();
      playing = v; v.muted = muted;
      var r = v.play(); if (r && r.catch) r.catch(function () {});
    }
    function update() {
      if (count) count.textContent = (cur + 1) + "/" + n;
      if (dots) start = paintDots(dots, cur, start);
      if (left) { left.disabled = cur === 0; right.disabled = cur === n - 1; }
      if (snd) { snd.style.display = vids[cur] ? "" : "none"; snd.innerHTML = sndIcon(); }
      vids.forEach(function (v, i) { if (v && (i !== cur || !seen)) v.pause(); });
      if (seen && vids[cur]) play(vids[cur]);
    }
    track.addEventListener("scroll", function () {
      var w = track.clientWidth; if (!w) return;
      var i = Math.max(0, Math.min(n - 1, Math.round(track.scrollLeft / w)));
      if (i !== cur) { cur = i; update(); }
    }, { passive: true });
    // a video plays only while at least half of it is on the screen
    if (snd && window.IntersectionObserver) {
      new IntersectionObserver(function (es) {
        seen = es[es.length - 1].intersectionRatio >= 0.5; update();
      }, { threshold: [0, 0.5] }).observe(box);
    }
    update();
    return root;
  }

  function strip(list, api) {
    css();
    var d = document.createElement("div"); d.className = "mc-strip";
    list.forEach(function (it) {
      var el = add(d, it.t === "v" ? "video" : "img");
      if (it.t === "v") { el.controls = true; el.playsInline = true; el.preload = "none"; el.poster = api + "/img/" + it.p; }
      else { el.loading = "lazy"; el.alt = ""; }
      el.src = api + "/img/" + it.k;
    });
    return d;
  }

  var PLAY = '<svg viewBox="0 0 24 24"><path d="M9.5 7.6v8.8L16.6 12z" fill="#fff" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/></svg>';

  // small mark for a profile square: how many, or "video"
  function mark(p) {
    var m = items(p);
    if (!rich(p)) return "";
    css();
    if (m.length > 1) return '<span class="mc-mark" translate="no">&#10064; ' + m.length + "</span>";
    return '<span class="mc-mark mc-play" aria-hidden="true">' + PLAY + "</span>";
  }

  window.TVM = { MAX: MAX, items: items, rich: rich, view: view, strip: strip, mark: mark };
})();
