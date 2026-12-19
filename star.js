/* TinVin star levels: from the coins a person RECEIVED from gifts.
   Bronze 5,000 | Silver 50,000 | Gold 250,000 | Diamond 1,000,000 | Crown 5,000,000
   Pictures: star-1..5.webp (round medals).
   Use: stBadge(earned, size), stCard(earned, own). */
(function () {
  var T = [[5000, "Bronze"], [50000, "Silver"], [250000, "Gold"], [1000000, "Diamond"], [5000000, "Crown"]];
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  window.stInfo = function (e) {
    e = Math.max(0, +e || 0);
    var t = 0;
    for (var i = 0; i < T.length; i++) if (e >= T[i][0]) t = i + 1;
    return { tier: t, name: t ? T[t - 1][1] : "", earned: e, base: t ? T[t - 1][0] : 0, next: T[t] ? T[t][0] : 0, nextName: T[t] ? T[t][1] : "" };
  };
  var st = document.createElement("style");
  st.textContent = ".tst{display:inline-flex;align-items:center;vertical-align:middle;margin-left:4px;line-height:0}.tst img{display:block;border-radius:50%;box-shadow:0 0 0 1px rgba(0,0,0,.35)}" +
    ".stcard{display:flex;align-items:center;gap:10px;margin:6px 0 2px;padding:6px 10px;border-radius:12px;border:1px solid var(--line,rgba(212,175,55,.36));background:var(--card,#131211)}" +
    ".stcard>img{width:40px;height:40px;flex:none;display:block;border-radius:50%;filter:drop-shadow(0 2px 6px rgba(0,0,0,.5))}" +
    ".stcard .stc-n{font-weight:800;font-size:14px;color:var(--fg,#f5f5f5)}.stcard .stc-t{font-size:11px;color:var(--mut,#9c9c9c)}" +
    ".stcard .stc-b{height:4px;border-radius:99px;background:rgba(150,150,150,.25);margin-top:5px;overflow:hidden}.stcard .stc-b i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#f3d77f,#d4af37)}" +
    ".stcard.off>img{filter:grayscale(1);opacity:.4}";
  (document.head || document.documentElement).appendChild(st);
  // small round medal (chat, member lists, live name tag)
  window.stBadge = function (earned, size) {
    var i = window.stInfo(earned);
    if (!i.tier) return "";
    var s = size || 18;
    return '<span class="tst" title="' + esc(i.name) + ' star" translate="no"><img src="star-' + i.tier + '.webp" width="' + s + '" height="' + s + '" alt="' + esc(i.name) + '" decoding="async"></span>';
  };
  // Congratulation screen when a new star level is reached (shown once per level, per person, per phone).
  var CSS2 = "@keyframes stPop{0%{transform:scale(.2) rotate(-12deg);opacity:0}60%{transform:scale(1.12) rotate(3deg);opacity:1}100%{transform:scale(1) rotate(0)}}" +
    "@keyframes stGlow{0%,100%{box-shadow:0 0 30px 6px rgba(212,175,55,.35)}50%{box-shadow:0 0 60px 18px rgba(212,175,55,.65)}}" +
    "@keyframes stSpark{0%{transform:translate(0,0) scale(.3);opacity:1}100%{transform:translate(var(--x),var(--y)) scale(1);opacity:0}}" +
    "@keyframes stFade{from{opacity:0}to{opacity:1}}" +
    ".stcl{position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.82);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:24px;text-align:center;animation:stFade .3s}" +
    ".stcl .stcb{position:relative;width:min(62vw,260px);height:min(62vw,260px);display:flex;align-items:center;justify-content:center}" +
    ".stcl .stcb img{width:100%;height:100%;border-radius:50%;animation:stPop .8s cubic-bezier(.2,1.2,.3,1) both,stGlow 2s 1s infinite}" +
    ".stcl .stcb i{position:absolute;left:50%;top:50%;width:9px;height:9px;margin:-4px;border-radius:50%;background:#f3d77f;animation:stSpark 1.4s ease-out infinite}" +
    ".stcl h2{margin:0;color:#f5d56b;font-size:24px}.stcl p{margin:0;color:#ddd;font-size:14px}.stcl small{color:#999;font-size:12px;margin-top:6px}";
  var st2 = document.createElement("style"); st2.textContent = CSS2; (document.head || document.documentElement).appendChild(st2);
  window.stCelebrate = function (earned, uid) {
    try {
      var i = window.stInfo(earned), k = "tv_star_" + uid, prev = localStorage.getItem(k);
      if (prev === null) { localStorage.setItem(k, String(i.tier)); return; } // first time on this phone: just remember
      prev = +prev || 0;
      if (i.tier <= prev) { if (i.tier < prev) localStorage.setItem(k, String(i.tier)); return; }
      localStorage.setItem(k, String(i.tier));
      if (document.getElementById("stcl")) return;
      var sp = "";
      for (var n = 0; n < 14; n++) { var a = n / 14 * 6.283, d = 110 + (n % 3) * 30; sp += '<i style="--x:' + Math.round(Math.cos(a) * d) + "px;--y:" + Math.round(Math.sin(a) * d) + "px;animation-delay:" + (0.6 + (n % 5) * 0.12).toFixed(2) + 's"></i>'; }
      var o = document.createElement("div"); o.id = "stcl"; o.className = "stcl"; o.setAttribute("translate", "no");
      o.innerHTML = '<div class="stcb"><img src="star-' + i.tier + '.webp" alt="">' + sp + "</div><h2>" + esc(i.name) + " star!</h2><p>You reached " + esc(i.name) + " star level</p><small>Tap to close</small>";
      var c = function () { if (o.parentNode) o.parentNode.removeChild(o); };
      o.onclick = c; setTimeout(c, 9000);
      document.body.appendChild(o);
      if (navigator.vibrate) try { navigator.vibrate([60, 40, 90]); } catch (e) {}
    } catch (e) {}
  };
  // card for a profile. Own profile also shows the way to the next star.
  window.stCard = function (earned, own) {
    var i = window.stInfo(earned);
    if (!i.tier && !own) return "";
    var tier = i.tier || 1, head = i.tier ? i.name + " star" : "Star level";
    var txt = "", pct = 0;
    if (own) {
      if (i.next) {
        pct = Math.max(3, Math.round((i.earned - i.base) / (i.next - i.base) * 100));
        txt = Math.round(i.earned).toLocaleString("en-US") + " / " + i.next.toLocaleString("en-US") + " to " + i.nextName;
      } else { pct = 100; txt = "Top star level"; }
    }
    return '<div class="stcard' + (i.tier ? "" : " off") + '" translate="no"><img src="star-' + tier + '.webp" alt="" decoding="async"><div style="flex:1;min-width:0"><div class="stc-n">' + esc(head) + (own ? ' <span class="stc-t" style="font-weight:500;margin-left:4px">' + esc(txt) + "</span>" : "") + '</div>' +
      (own ? '<div class="stc-b"><i style="width:' + pct + '%"></i></div>' : "") + '</div></div>';
  };
})();
