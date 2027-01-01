"use strict";
/* TinVin Ads.
   Prices (US dollars) are the same as in the worker: 1 day / 1 week (7 days) / 1 month (30 days).
   Flow: the advertiser sends a request -> the owner gets paid by hand and presses Approve -> the ad runs for its days.
   Places: feed_post = Home + World, story_ad = first circle of the story bar, banner_top = World + Search, live_sponsor = live + voice rooms. */
var ADS_PLANS = [1, 7, 30];
var ADS_PLAN_NAME = { 1: "1 day", 7: "1 week", 30: "1 month" };
var ADS_TYPES = [
  { id: "feed_post", title: "Sponsored Post", desc: "Shown between posts in Home and in the World grid", p: [3, 15, 45] },
  { id: "story_ad", title: "Story Spotlight", desc: "First circle in the story bar, opens full screen", p: [5, 25, 75] },
  { id: "banner_top", title: "Featured Banner", desc: "Big card at the top of World and Search", p: [7, 35, 105] },
  { id: "live_sponsor", title: "Live & Room Sponsor", desc: "Sponsor badge inside live and voice rooms", p: [10, 50, 150] }
];
var adSel = { type: "feed_post", days: 7 };

function adsCss() {
  if (document.getElementById("adsCss")) return;
  var s = document.createElement("style"); s.id = "adsCss";
  s.textContent = ".ads-plans{display:flex;gap:8px;margin:2px 0 10px}" +
    ".ads-plan{flex:1;padding:9px 4px;border-radius:12px;border:1px solid var(--line);background:transparent;color:var(--fg);text-align:center;cursor:pointer}" +
    ".ads-plan.on{border-color:var(--ac);background:rgba(212,175,55,.13)}.ads-plan b{display:block;font-size:17px}.ads-plan span{font-size:11px;color:var(--mut)}" +
    ".ads-tot{display:flex;justify-content:space-between;align-items:center;margin:6px 0 8px;font-weight:800;font-size:16px}" +
    ".ads-note{font-size:12px;color:var(--mut);line-height:1.5;margin:0 0 10px}" +
    ".ads-st{font-size:11px;font-weight:700;padding:2px 8px;border-radius:99px;border:1px solid var(--line);white-space:nowrap}" +
    ".ads-st.live{color:#4ade80;border-color:#4ade80}.ads-st.wait{color:#f3d77f;border-color:#f3d77f}.ads-st.no{color:#f87171;border-color:#f87171}" +
    ".ads-row{padding:12px 0;border-top:1px solid var(--line)}.ads-row:first-child{border-top:0}" +
    ".ads-row img.ads-th{width:100%;max-height:170px;object-fit:cover;border-radius:12px;margin:8px 0;display:block}" +
    ".ads-acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}" +
    ".ads-tabs{display:flex;gap:8px;margin:2px 0 12px}.ads-tabs button{flex:1;padding:8px 4px;border-radius:99px;border:1px solid var(--line);background:transparent;color:var(--fg)}.ads-tabs button.on{border-color:var(--ac);background:rgba(212,175,55,.13)}" +
    ".ads-banner{display:flex;gap:10px;align-items:center;padding:10px;margin:2px 0 10px;border-radius:14px;border:1px solid var(--line);background:linear-gradient(135deg,rgba(212,175,55,.16),rgba(0,0,0,0));cursor:pointer;grid-column:1/-1}" +
    ".ads-banner .ads-bi{width:62px;height:62px;border-radius:12px;object-fit:cover;flex:none;background:#222}.ads-banner .ads-bt{min-width:0;flex:1}" +
    ".ads-banner b{display:block;font-size:15px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.ads-banner p{margin:2px 0 0;font-size:12px;color:var(--mut);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}" +
    ".ptile .ads-rb{position:absolute;left:6px;bottom:6px;z-index:2;background:rgba(0,0,0,.6)}" +
    ".ads-reel .rf-img{object-fit:cover}.ads-reel .rf-info{right:14px}.ads-reel .rf-info b{font-size:21px;display:block;margin-bottom:4px}" +
    ".ads-go{margin-top:10px;padding:10px 20px;border-radius:99px;border:0;background:linear-gradient(135deg,#f3d77f,#d4af37);color:#1a1405;font-weight:800}" +
    ".ads-sv{position:fixed;inset:0;z-index:99998;background:rgba(0,0,0,.94);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:18px;text-align:center;color:#fff}" +
    ".ads-sv img{max-width:100%;max-height:52vh;border-radius:16px;object-fit:contain}.ads-sv h2{margin:14px 0 6px;font-size:22px}.ads-sv p{margin:0;color:#ddd;font-size:14px;line-height:1.5;max-width:420px;white-space:pre-wrap}" +
    ".ads-sv .ads-x{position:absolute;top:calc(14px + env(safe-area-inset-top,0px));right:14px;width:40px;height:40px;border-radius:50%;border:0;background:rgba(255,255,255,.16);color:#fff;font-size:22px}" +
    ".ads-sv .ads-by{position:absolute;top:calc(20px + env(safe-area-inset-top,0px));left:16px;font-size:13px;color:#ccc;display:flex;align-items:center;gap:8px}";
  (document.head || document.documentElement).appendChild(s);
}

function adsPrice(type, days) {
  var t = ADS_TYPES.find(function (x) { return x.id === type; }) || ADS_TYPES[0];
  return t.p[ADS_PLANS.indexOf(days)] || 0;
}
function adsLeft(a) {
  var s = Math.max(0, (a.end_at || 0) - Math.floor(Date.now() / 1000));
  return s >= 86400 ? Math.ceil(s / 86400) + " day(s) left" : s >= 3600 ? Math.ceil(s / 3600) + " hour(s) left" : "ending soon";
}
function adsStatus(a) {
  var n = Math.floor(Date.now() / 1000);
  if (a.status === "active") return a.end_at > n ? ["live", "Live · " + adsLeft(a)] : ["", "Finished"];
  return { pending: ["wait", "Waiting for review"], rejected: ["no", "Not approved"], cancelled: ["", "Cancelled"], stopped: ["", "Stopped"] }[a.status] || ["", a.status];
}
function adsTypeName(id) { var t = ADS_TYPES.find(function (x) { return x.id === id; }); return t ? t.title : id; }

/* ---------- the Ads page: new campaign + my campaigns ---------- */
async function adsPage() {
  adsCss();
  var dir = RTL.includes(lang) ? "rtl" : "ltr";
  var owner = typeof isAppOwner === "function" && isAppOwner();
  var mine = [];
  $("view").innerHTML = '<div dir="' + dir + '"><div class="chh"><button class="ic" id="adBk" aria-label="Back">' + ic2("back", 26) + '</button><b style="font-size:18px">' + T("Ads") + ' &amp; Sponsor</b></div><div class="mut" style="padding:20px 4px">Loading...</div></div>';
  $("adBk").onclick = function () { go("settings"); };
  try { mine = (await api("/api/ads/mine")).ads || []; } catch (e) { mine = []; }
  if (!$("adBk")) return;
  var total = function () { return adsPrice(adSel.type, adSel.days); };
  $("view").innerHTML = '<div dir="' + dir + '">' +
    '<div class="chh"><button class="ic" id="adBk" aria-label="Back">' + ic2("back", 26) + '</button><b style="font-size:18px">' + T("Ads") + ' &amp; Sponsor</b></div>' +
    (owner ? '<button class="btn ghost" id="adRev" style="width:100%;margin-bottom:10px">Review ad requests</button>' : "") +
    '<div class="card"><div class="row" style="margin-bottom:6px"><b>Create TinVin Campaign</b><span class="sp"></span><span class="adtag">Sponsored</span></div>' +
    '<p class="mut" style="margin:0 0 10px">Choose where your ad is shown, then for how long.</p>' +
    '<div class="adgrid">' + ADS_TYPES.map(function (t) {
      return '<button type="button" class="adopt ' + (adSel.type === t.id ? "on" : "") + '" data-adt="' + t.id + '"><div style="font-weight:700;font-size:13px;color:var(--fg)">' + esc(t.title) + '</div><div class="mut" style="font-size:11px;margin:3px 0 6px">' + esc(t.desc) + '</div><span class="pill">from $' + t.p[0] + ' / day</span></button>';
    }).join("") + '</div>' +
    '<div class="ads-plans">' + ADS_PLANS.map(function (d) {
      return '<button type="button" class="ads-plan ' + (adSel.days === d ? "on" : "") + '" data-adp="' + d + '"><b>$' + adsPrice(adSel.type, d) + '</b><span>' + ADS_PLAN_NAME[d] + '</span></button>';
    }).join("") + '</div>' +
    '<input id="adTitle" maxlength="80" placeholder="Brand or Campaign Title">' +
    '<textarea id="adText" maxlength="300" placeholder="Ad description / promotional text..."></textarea>' +
    '<input id="adUrl" type="url" placeholder="Destination link (https://...)">' +
    '<input id="adImg" type="file" accept="image/jpeg,image/png,image/webp,image/gif">' +
    '<div class="ads-tot"><span>Total</span><span>$' + total() + '</span></div>' +
    '<p class="ads-note">After you send the request, the owner of TinVin contacts you in chat to arrange the payment. Your ad starts after he approves it.</p>' +
    '<div class="err" id="adErr"></div><button class="btn" id="adSub" style="width:100%">Send request</button></div>' +
    '<div class="glass"><h4>Your Campaigns</h4><div id="adList">' + (mine.length ? mine.map(function (a) {
      var st = adsStatus(a);
      return '<div class="ads-row" data-ad="' + a.id + '"><div class="row" style="gap:8px"><b translate="no" style="color:var(--fg);flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis">' + esc(a.title) + '</b><span class="ads-st ' + st[0] + '">' + esc(st[1]) + '</span></div>' +
        '<div class="mut" style="font-size:12px;margin-top:3px">' + esc(adsTypeName(a.type)) + ' &middot; ' + esc(ADS_PLAN_NAME[a.days] || a.days + " days") + ' &middot; $' + a.price + (a.status === "active" ? ' &middot; ' + (a.views || 0) + ' views &middot; ' + (a.clicks || 0) + ' clicks' : "") + '</div>' +
        (a.status === "rejected" && a.note ? '<div class="mut" style="font-size:12px;margin-top:3px">' + esc(a.note) + '</div>' : "") +
        (a.status === "pending" ? '<div class="ads-acts"><button class="btn ghost" data-cx="' + a.id + '">Cancel</button></div>' : "") + '</div>';
    }).join("") : '<p class="mut">No campaigns yet.</p>') + '</div></div></div>';
  $("adBk").onclick = function () { go("settings"); };
  if ($("adRev")) $("adRev").onclick = function () { go("adreview"); };
  document.querySelectorAll("[data-adt]").forEach(function (b) { b.onclick = function () { adsKeep(); adSel.type = b.dataset.adt; adsPage(); }; });
  document.querySelectorAll("[data-adp]").forEach(function (b) { b.onclick = function () { adsKeep(); adSel.days = +b.dataset.adp; adsPage(); }; });
  document.querySelectorAll("[data-cx]").forEach(function (b) {
    b.onclick = async function () {
      if (!(await sure("Cancel this ad request?", "Cancel"))) return;
      try { await post("/api/ads/" + b.dataset.cx + "/cancel"); toast("Cancelled"); adsPage(); } catch (e) { toast(e.message); }
    };
  });
  if (window.__adDraft) { ["adTitle", "adText", "adUrl"].forEach(function (k) { if ($(k)) $(k).value = window.__adDraft[k] || ""; }); }
  $("adSub").onclick = async function () {
    var title = $("adTitle").value.trim(), text = $("adText").value.trim(), url = $("adUrl").value.trim();
    $("adErr").textContent = "";
    if (title.length < 2) { $("adErr").textContent = "Please enter a campaign title."; return; }
    if (url && !/^https?:\/\//i.test(url)) { $("adErr").textContent = "The link must start with https://"; return; }
    if (!(await sure("Send this ad request for $" + total() + " (" + ADS_PLAN_NAME[adSel.days] + ")?", "Send"))) return;
    $("adSub").disabled = true;
    try {
      var image = null, f = $("adImg").files[0];
      if (f) {
        var b = f.type === "image/gif" ? f : await shrink(f, 1600);
        image = (await api("/api/upload", { method: "POST", raw: true, headers: { "Content-Type": b.type }, body: b })).key;
      }
      await post("/api/ads", { type: adSel.type, days: adSel.days, title: title, text: text, url: url, image: image });
      window.__adDraft = null;
      toast("Request sent. The owner will contact you.");
      adsPage();
    } catch (e) { if ($("adErr")) $("adErr").textContent = e.message; if ($("adSub")) $("adSub").disabled = false; }
  };
}
function adsKeep() { window.__adDraft = { adTitle: ($("adTitle") || {}).value, adText: ($("adText") || {}).value, adUrl: ($("adUrl") || {}).value }; }

/* ---------- owner: review requests ---------- */
var adRevTab = "pending";
async function adReviewPage() {
  adsCss();
  if (!(typeof isAppOwner === "function" && isAppOwner())) return go("settings");
  var dir = RTL.includes(lang) ? "rtl" : "ltr";
  $("view").innerHTML = '<div dir="' + dir + '"><div class="chh"><button class="ic" id="arBk" aria-label="Back">' + ic2("back", 26) + '</button><b style="font-size:18px">Ad requests</b></div>' +
    '<div class="ads-tabs">' + [["pending", "Waiting"], ["active", "Live"], ["all", "All"]].map(function (t) { return '<button type="button" data-t="' + t[0] + '" class="' + (adRevTab === t[0] ? "on" : "") + '">' + t[1] + '</button>'; }).join("") + '</div>' +
    '<div class="glass" id="arList"><p class="mut">Loading...</p></div></div>';
  $("arBk").onclick = function () { go("ads"); };
  document.querySelectorAll(".ads-tabs [data-t]").forEach(function (b) { b.onclick = function () { adRevTab = b.dataset.t; adReviewPage(); }; });
  var ads = [];
  try { ads = (await api("/api/admin/ads?status=" + adRevTab)).ads || []; } catch (e) { toast(e.message); return; }
  var box = $("arList"); if (!box) return;
  var when = function (t) { return t ? new Date(t * 1000).toLocaleDateString() : ""; };
  box.innerHTML = ads.length ? ads.map(function (a) {
    var st = adsStatus(a);
    return '<div class="ads-row" data-id="' + a.id + '"><div class="row" style="gap:8px"><b data-u="' + esc(a.username) + '" style="cursor:pointer;flex:1" translate="no">@' + esc(a.username) + '</b><span class="ads-st ' + st[0] + '">' + esc(st[1]) + '</span></div>' +
      '<div class="mut" style="font-size:12px;margin-top:3px">' + esc(adsTypeName(a.type)) + ' &middot; ' + esc(ADS_PLAN_NAME[a.days] || a.days + " days") + ' &middot; <b style="color:var(--fg)">$' + a.price + '</b> &middot; ' + when(a.created_at) + '</div>' +
      (a.image_key ? '<img class="ads-th" src="' + API + '/img/' + esc(a.image_key) + '" alt="">' : "") +
      '<div translate="no" style="font-weight:700;margin-top:4px">' + esc(a.title) + '</div>' +
      (a.text ? '<div translate="no" style="font-size:13px;margin-top:2px;white-space:pre-wrap">' + esc(a.text) + '</div>' : "") +
      (a.url ? '<div style="font-size:12px;margin-top:4px;word-break:break-all"><a href="' + esc(a.url) + '" target="_blank" rel="noopener noreferrer" style="color:var(--ac)">' + esc(a.url) + '</a></div>' : "") +
      (a.status === "active" ? '<div class="mut" style="font-size:12px;margin-top:4px">' + (a.views || 0) + ' views &middot; ' + (a.clicks || 0) + ' clicks</div>' : "") +
      (a.note ? '<div class="mut" style="font-size:12px;margin-top:4px">Note: ' + esc(a.note) + '</div>' : "") +
      '<div class="ads-acts">' +
      (a.status === "pending" ? '<button class="btn" data-a="approve">Approve</button><button class="btn ghost" data-a="reject">Reject</button>' : "") +
      '<button class="btn ghost" data-a="msg" data-n="' + esc(a.username) + '" data-uid="' + a.uid + '">Message</button>' +
      (a.status === "active" ? '<button class="btn ghost" data-a="stop">Stop</button>' : "") +
      '<button class="btn ghost" data-a="delete">Delete</button></div></div>';
  }).join("") : '<p class="mut">Nothing here.</p>';
  box.querySelectorAll("[data-u]").forEach(function (el) { el.onclick = function () { go("user", el.dataset.u); }; });
  box.querySelectorAll("[data-a]").forEach(function (b) {
    b.onclick = async function () {
      var id = +b.closest("[data-id]").dataset.id, act = b.dataset.a, note = "";
      if (act === "msg") { if (typeof chat === "function") chat(+b.dataset.uid, b.dataset.n, ""); return; }
      if (act === "approve" && !(await sure("Approve this ad? Only do it after you got the payment.", "Approve"))) return;
      if (act === "reject") { var r = prompt("Why? (the advertiser will see this, you can leave it empty)", ""); if (r === null) return; note = r; }
      if ((act === "stop" || act === "delete") && !(await sure(act === "stop" ? "Stop this ad now?" : "Delete this ad for ever?", act === "stop" ? "Stop" : "Delete"))) return;
      try { await post("/api/admin/ads/" + id, { action: act, note: note }); toast("Done"); adReviewPage(); } catch (e) { toast(e.message); }
    };
  });
}

/* ---------- showing ads ---------- */
function adTrack(ad, what) {
  try {
    var k = "tvs_ad_" + what + "_" + ad.id;
    if (what === "seen") { if (sessionStorage.getItem(k)) return; sessionStorage.setItem(k, "1"); }
  } catch (e) {}
  post("/api/ads/" + ad.id + "/" + what).catch(function () {});
}
function adOpenLink(ad) {
  if (!ad.url) return;
  adTrack(ad, "click");
  window.open(ad.url, "_blank", "noopener,noreferrer");
}
function adSeenWhenVisible(el, ad) {
  if (!("IntersectionObserver" in window)) { adTrack(ad, "seen"); return; }
  var io = new IntersectionObserver(function (en) { if (en[0] && en[0].isIntersecting) { adTrack(ad, "seen"); io.disconnect(); } }, { threshold: 0.55 });
  io.observe(el);
}
/* full-screen view of one ad (story spotlight, banner and grid tile open this) */
function adModal(ad) {
  adsCss(); adTrack(ad, "seen");
  var o = document.createElement("div"); o.className = "ads-sv"; o.setAttribute("translate", "no");
  o.innerHTML = '<div class="ads-by">' + av(ad.username, ad.av, 30) + '<span>@' + esc(ad.username) + ' &middot; <span class="adtag">Sponsored</span></span></div><button class="ads-x" aria-label="Close">&times;</button>' +
    (ad.image_key ? '<img src="' + API + '/img/' + esc(ad.image_key) + '" alt="">' : "") +
    '<h2>' + esc(ad.title) + '</h2>' + (ad.text ? '<p>' + esc(ad.text) + '</p>' : "") +
    (ad.url ? '<button class="ads-go" type="button">Learn more</button>' : "");
  var close = function () { if (o.parentNode) o.parentNode.removeChild(o); };
  o.querySelector(".ads-x").onclick = close;
  o.onclick = function (e) { if (e.target === o) close(); };
  var g = o.querySelector(".ads-go"); if (g) g.onclick = function () { adOpenLink(ad); };
  document.body.appendChild(o);
}
/* Home: a full-screen sponsored card between posts */
function adReel(ad) {
  adsCss();
  var d = document.createElement("article"); d.className = "rf-it ads-reel"; d.setAttribute("translate", "no");
  var img = ad.image_key ? API + "/img/" + esc(ad.image_key) : "";
  d.innerHTML = (img ? '<img class="rf-img" src="' + img + '" alt="" loading="lazy" decoding="async">' : '<div style="position:absolute;inset:0;background:linear-gradient(135deg,#3a2a08,#0d0d0d 58%,#6b4e10)"></div>') +
    '<div class="rf-tshade"></div><div class="rf-shade"></div>' +
    '<div class="rf-top"><div class="rf-who"><span class="rf-av">' + av(ad.username, ad.av, 40) + '</span><span class="rf-nm"><span class="rf-name">' + nm(ad.username, ad.verified) + '</span><span class="rf-time"><span class="adtag">Sponsored</span></span></span></div></div>' +
    '<div class="rf-info"><b>' + esc(ad.title) + '</b>' + (ad.text ? '<div class="rf-cap">' + esc(ad.text) + '</div>' : "") + (ad.url ? '<button type="button" class="ads-go">Learn more</button>' : "") + '</div>';
  var g = d.querySelector(".ads-go"); if (g) g.onclick = function (e) { e.stopPropagation(); adOpenLink(ad); };
  d.querySelector(".rf-who").onclick = function () { go("user", ad.username); };
  adSeenWhenVisible(d, ad);
  return d;
}
/* World grid: a sponsored tile */
function adTile(ad) {
  adsCss();
  var el = document.createElement("div"); el.className = "ptile"; el.setAttribute("translate", "no");
  el.innerHTML = (ad.image_key ? '<img loading="lazy" src="' + API + '/img/' + esc(ad.image_key) + '?w=360" alt="">' : '<div class="ptxt">' + esc((ad.title || "").slice(0, 95)) + '</div>') +
    '<span class="adtag ads-rb">Sponsored</span>' + (ad.image_key ? '<div class="pwho"><span>' + esc(ad.title) + '</span></div>' : "");
  el.onclick = function () { adModal(ad); };
  adSeenWhenVisible(el, ad);
  return el;
}
/* Featured banner: top of World and Search */
function adBanner(ad) {
  adsCss();
  var el = document.createElement("div"); el.className = "ads-banner"; el.setAttribute("translate", "no");
  el.innerHTML = (ad.image_key ? '<img class="ads-bi" src="' + API + '/img/' + esc(ad.image_key) + '" alt="">' : '<span class="ads-bi" style="display:flex;align-items:center;justify-content:center;font-weight:800;font-size:22px;color:#d4af37">' + esc((ad.title || "?").charAt(0).toUpperCase()) + '</span>') +
    '<div class="ads-bt"><span class="adtag">Sponsored</span><b>' + esc(ad.title) + '</b>' + (ad.text ? '<p>' + esc(ad.text) + '</p>' : "") + '</div><span class="mut" style="font-size:20px">&rsaquo;</span>';
  el.onclick = function () { adModal(ad); };
  adSeenWhenVisible(el, ad);
  return el;
}
/* Story bar: a sponsored circle */
function adStoryBtn(ad, i) {
  var inner = ad.image_key ? '<img src="' + API + '/img/' + esc(ad.image_key) + '" alt="" style="width:100%;height:100%;object-fit:cover;display:block">' : av(ad.username, ad.av, 60);
  return '<button type="button" class="stc" data-adst="' + i + '"><span class="str"><span class="in">' + inner + '</span></span><span class="stn" dir="auto" translate="no">' + esc(ad.title) + '</span><span class="adtag" style="font-size:8px;padding:1px 6px;margin-top:-3px">Sponsored</span></button>';
}
async function adsFetch(place) {
  try { return (await api("/api/ads/active?place=" + place)).ads || []; } catch (e) { return []; }
}
