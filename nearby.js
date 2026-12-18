"use strict";
// People nearby (v1): only how far away someone is (a range like "1–5 km"), never where.
// Nobody is listed unless they switch on "Show me in People nearby". Switching it off deletes their place at once.
var NB_LABEL = { lt1: "Less than 1 km", "1-5": "1–5 km", "5-20": "5–20 km", "20-100": "20–100 km" };
var NB_PIN = '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21.5s-7-6.3-7-11.7a7 7 0 0 1 14 0c0 5.4-7 11.7-7 11.7z"/><circle cx="12" cy="9.6" r="2.6"/></svg>';
function nbCss() {
  if (document.getElementById("nbCss")) return;
  var st = document.createElement("style"); st.id = "nbCss";
  st.textContent = [
    ".nb-hero{position:relative;overflow:hidden;border-radius:22px;padding:22px 16px 16px;text-align:center;border:1px solid rgba(232,195,106,.35);background:radial-gradient(90% 70% at 50% 0%,rgba(232,195,106,.22),transparent 70%),linear-gradient(170deg,#1b160b,#070605);color:#fff}",
    ".nb-hero h2{margin:10px 0 4px;font-size:20px;color:#ffe39a}",
    ".nb-hero p{margin:0 auto 14px;max-width:300px;font-size:13px;color:rgba(255,255,255,.75)}",
    ".nb-radar{position:relative;width:84px;height:84px;margin:0 auto;display:flex;align-items:center;justify-content:center;color:#e8c36a}",
    ".nb-radar i{position:absolute;inset:0;border-radius:50%;border:2px solid rgba(232,195,106,.6);animation:nbR 2.4s ease-out infinite;opacity:0}",
    ".nb-radar i:nth-child(2){animation-delay:.8s}.nb-radar i:nth-child(3){animation-delay:1.6s}",
    ".nb-radar svg{width:38px;height:38px;filter:drop-shadow(0 4px 10px rgba(232,195,106,.6))}",
    "@keyframes nbR{0%{transform:scale(.3);opacity:.9}100%{transform:scale(1.15);opacity:0}}",
    ".nb-sw{display:flex;align-items:center;gap:12px;text-align:start;padding:12px 14px;border-radius:16px;background:rgba(255,255,255,.06);border:1px solid rgba(232,195,106,.3);cursor:pointer}",
    ".nb-sw>span{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}",
    ".nb-sw b{font-size:14px}.nb-sw small{font-size:12px;color:rgba(255,255,255,.7)}",
    ".nb-sw input{position:absolute;opacity:0;pointer-events:none}",
    ".nb-sw>i{position:relative;flex:0 0 52px;height:30px;border-radius:99px;background:rgba(255,255,255,.18);transition:background .2s}",
    ".nb-sw>i:after{content:'';position:absolute;top:3px;left:3px;width:24px;height:24px;border-radius:50%;background:#fff;transition:transform .2s;box-shadow:0 2px 6px rgba(0,0,0,.4)}",
    ".nb-sw input:checked+i{background:linear-gradient(135deg,#f7e4a3,#e2bd57 45%,#b8891f)}",
    ".nb-sw input:checked+i:after{transform:translateX(22px)}",
    "[dir=rtl] .nb-sw input:checked+i:after{transform:translateX(-22px)}[dir=rtl] .nb-sw>i:after{left:auto;right:3px}",
    ".nb-list{display:flex;flex-direction:column;gap:8px;margin-top:12px}",
    ".nb-p{display:flex;align-items:center;gap:12px;width:100%;padding:10px 12px;border-radius:16px;border:1px solid var(--line,#2a2a2a);background:var(--card,#0d0d0d);color:var(--fg,#fff);text-align:start;cursor:pointer}",
    ".nb-p .nb-n{flex:1;min-width:0;font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}",
    ".nb-d{display:inline-flex;align-items:center;gap:4px;flex:0 0 auto;padding:4px 10px;border-radius:99px;font-size:12px;font-weight:800;color:#1a1405;background:linear-gradient(135deg,#f7e4a3,#e2bd57 45%,#b8891f)}",
    ".nb-msg{padding:22px 10px;text-align:center;color:var(--mut,#999);font-size:14px}",
    ".nb-msg .btn{margin-top:12px}"
  ].join("\n");
  document.head.appendChild(st);
}
var NB = { vis: false, busy: false, again: 0, seq: 0 };
function nbStatus() {
  var s = document.getElementById("nbSt"), c = document.getElementById("nbVis");
  if (c) c.checked = NB.vis;
  if (s) s.textContent = NB.vis ? "You are visible to people nearby." : "You are hidden. Nobody nearby can see you.";
}
function nbPeople(list) {
  var box = document.getElementById("nbList"); if (!box) return;
  if (!list.length) { box.innerHTML = '<div class="nb-msg">No one nearby yet.</div>'; return; }
  box.innerHTML = list.map(function(p) {
    return '<button type="button" class="nb-p" data-un="' + esc(p.username) + '">' + av(p.username, p.av, 46) +
      '<span class="nb-n">' + nm(p.username, p.verified) + '</span><span class="nb-d">' + NB_PIN + '<span>' + esc(NB_LABEL[p.d] || "") + '</span></span></button>';
  }).join("");
}
function nbError(msg) {
  var box = document.getElementById("nbList"); if (!box) return;
  box.innerHTML = '<div class="nb-msg"><div>' + esc(msg) + '</div><button type="button" class="btn" id="nbRetry">Try again</button></div>';
  document.getElementById("nbRetry").onclick = function() { nbLoad(); };
}
// show: 1 = make me visible, 0 = hide me, undefined = keep as it is
async function nbLoad(show) {
  var box = document.getElementById("nbList"); if (!box) return;
  if (NB.busy) { if (show === 1) NB.again = 1; return; }
  NB.busy = true;
  var seq = NB.seq;
  box.innerHTML = '<div class="nb-msg">Finding your location…</div>';
  try {
    var q = await getPos();
    var body = { lat: +q.lat.toFixed(5), lng: +q.lng.toFixed(5) };
    if (show === 0 || show === 1) body.show = show;
    var r = await post("/api/nearby", body);
    if (seq === NB.seq) NB.vis = !!r.visible;   // (a "hide" tapped meanwhile wins)
    nbStatus(); nbPeople(r.people || []);
  } catch (e) { nbStatus(); nbError(e.message || "Could not get your location."); }
  NB.busy = false;
  if (NB.again) { NB.again = 0; nbLoad(1); }
}
async function nearbyPage() {
  var view = document.getElementById("view"); if (!view) return;
  nbCss();
  view.innerHTML = '<div class="nbw"><div class="nb-hero"><div class="nb-radar"><i></i><i></i><i></i>' + NB_PIN + '</div>' +
    '<h2>People nearby</h2><p>Only how far away you are is shown, never where you are.</p>' +
    '<label class="nb-sw"><span><b>Show me in People nearby</b><small id="nbSt"></small></span><input type="checkbox" id="nbVis"><i></i></label></div>' +
    '<div id="nbList" class="nb-list"></div></div>';
  if (typeof renderWorldTopBar === "function") renderWorldTopBar("nearby");
  try { NB.vis = !!(await api("/api/nearby")).visible; } catch (e) {}
  nbStatus();
  document.getElementById("nbVis").onchange = async function() {
    var on = this.checked;
    if (!on) {
      NB.seq++; NB.again = 0;
      try { await post("/api/nearby/hide"); NB.vis = false; nbStatus(); } catch (e) { toast(e.message); this.checked = NB.vis; }
      return;
    }
    await nbLoad(1);
  };
  document.getElementById("nbList").onclick = function(e) {
    var b = e.target.closest(".nb-p"); if (b && typeof go === "function") go("user", b.dataset.un);
  };
  nbLoad();
}
