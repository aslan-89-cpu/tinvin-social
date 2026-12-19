/* Sponsor chip for live.html and room.html (Live & Room Sponsor ads). Self-contained: asks the worker for one running ad. */
(function () {
  var API = "https://tinvin-social-api.aslan89aslan1.workers.dev";
  var t = ""; try { t = localStorage.getItem("tvs_token") || ""; } catch (e) {}
  if (!t) return;
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function call(path, post) { return fetch(API + path, { method: post ? "POST" : "GET", headers: { Authorization: "Bearer " + t, "Content-Type": "application/json" }, body: post ? "{}" : undefined }).then(function (r) { return r.json(); }); }
  function show() {
    call("/api/ads/active?place=live").then(function (d) {
      var ad = d && d.ads && d.ads[0]; if (!ad || document.getElementById("adChip")) return;
      var st = document.createElement("style");
      st.textContent = "#adChip{position:fixed!important;right:8px;top:calc(env(safe-area-inset-top,0px) + 150px);z-index:40!important;max-width:140px;display:flex;align-items:center;gap:7px;padding:4px 10px 4px 4px;border-radius:99px;background:rgba(0,0,0,.62);border:1px solid rgba(212,175,55,.55);color:#fff;font:600 12px Arial,sans-serif;cursor:pointer;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}" +
        "#adChip img,#adChip i{width:26px;height:26px;border-radius:50%;object-fit:cover;flex:none;background:#3a2a08;display:flex;align-items:center;justify-content:center;font-style:normal;color:#d4af37}" +
        "#adChip small{display:block;font-size:8.5px;letter-spacing:.06em;text-transform:uppercase;color:#d4af37;line-height:1}#adChip span{min-width:0}#adChip b{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:84px}" +
        "#adBox{position:fixed!important;inset:0;z-index:99997!important;background:rgba(0,0,0,.8);display:flex;align-items:center;justify-content:center;padding:20px}#adBox>div{background:#141414;border:1px solid rgba(212,175,55,.5);border-radius:18px;max-width:340px;width:100%;padding:16px;text-align:center;color:#fff;font-family:Arial,sans-serif}" +
        "#adBox img{max-width:100%;max-height:200px;border-radius:12px;object-fit:contain}#adBox h3{margin:10px 0 4px}#adBox p{margin:0 0 12px;color:#ccc;font-size:13px;white-space:pre-wrap}#adBox button{padding:9px 18px;border-radius:99px;border:0;font-weight:800;margin:0 4px}";
      document.head.appendChild(st);
      var c = document.createElement("div"); c.id = "adChip"; c.setAttribute("translate", "no");
      c.innerHTML = (ad.image_key ? '<img src="' + API + '/img/' + esc(ad.image_key) + '" alt="">' : "<i>" + esc((ad.title || "?").charAt(0).toUpperCase()) + "</i>") + "<span><small>Sponsored</small><b>" + esc(ad.title) + "</b></span>";
      c.onclick = function () {
        var o = document.createElement("div"); o.id = "adBox"; o.setAttribute("translate", "no");
        o.innerHTML = "<div>" + (ad.image_key ? '<img src="' + API + '/img/' + esc(ad.image_key) + '" alt="">' : "") + "<h3>" + esc(ad.title) + "</h3>" + (ad.text ? "<p>" + esc(ad.text) + "</p>" : "<p></p>") +
          (ad.url ? '<button id="adGo" style="background:linear-gradient(135deg,#f3d77f,#d4af37);color:#1a1405">Learn more</button>' : "") + '<button id="adX" style="background:#2a2a2a;color:#fff">Close</button></div>';
        o.onclick = function (e) { if (e.target === o) o.remove(); };
        document.body.appendChild(o);
        o.querySelector("#adX").onclick = function () { o.remove(); };
        var g = o.querySelector("#adGo"); if (g) g.onclick = function () { call("/api/ads/" + ad.id + "/click", 1).catch(function () {}); window.open(ad.url, "_blank", "noopener,noreferrer"); };
      };
      document.body.appendChild(c);
      var k = "tvs_ad_seen_" + ad.id; try { if (!sessionStorage.getItem(k)) { sessionStorage.setItem(k, "1"); call("/api/ads/" + ad.id + "/seen", 1).catch(function () {}); } } catch (e) {}
    }).catch(function () {});
  }
  setTimeout(show, 2500);
})();
