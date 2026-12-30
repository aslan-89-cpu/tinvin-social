"use strict";
/* TinVin blood requests. Free: asking for money is forbidden. A request is shown, and people are notified,
   only after the owner of TinVin checked the photo of the hospital paper. */
(function () {
  var TYPES = ["O-", "O+", "A-", "A+", "B-", "B+", "AB-", "AB+"];
  var geo = null, names = {}, S = null;

  function T(s) { return window.I18N && I18N.t ? I18N.t(s) : s; }
  function lg() { return (window.I18N && I18N.lang) || "en"; }
  function dir() { return RTL.indexOf(lg()) >= 0 ? "rtl" : "ltr"; }
  function seq() { return window.__tvsActiveNavSeq; }

  function css() {
    if (document.getElementById("bdCss")) return;
    var st = document.createElement("style"); st.id = "bdCss";
    st.textContent = [
      ".bd-free{display:flex;gap:10px;align-items:flex-start;padding:11px 13px;margin-bottom:12px;border-radius:14px;border:1px solid rgba(239,68,68,.55);background:rgba(239,68,68,.1);font-size:13px;line-height:1.6}",
      ".bd-type{flex:0 0 auto;min-width:54px;height:54px;padding:0 6px;border-radius:16px;display:grid;place-items:center;font-weight:900;font-size:19px;color:#fff;background:linear-gradient(160deg,#ef4444,#991b1b);direction:ltr}",
      ".bd-head{display:flex;gap:12px;align-items:center}.bd-head>div{min-width:0;flex:1}.bd-head b{display:block;overflow-wrap:anywhere}",
      ".bd-sub{font-size:12px;color:var(--mut)}",
      ".bd-acts{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}.bd-acts .btn{flex:1 1 40%}",
      ".bd-chips{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin:8px 0}",
      ".bd-chips button{padding:11px 0;border-radius:12px;border:1px solid var(--line);background:none;color:var(--fg);font-weight:800;direction:ltr}",
      ".bd-chips button.on{background:#dc2626;border-color:#dc2626;color:#fff}",
      ".bd-check{display:flex;gap:10px;align-items:flex-start;margin:10px 0;font-size:13px;line-height:1.6}.bd-check input{width:20px;height:20px;margin:2px 0;flex:0 0 auto}",
      ".bd-phone{display:block;margin-top:10px;text-align:center;font-size:19px;font-weight:800;color:var(--ac);direction:ltr;text-decoration:none}",
      ".bd-people{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}.bd-people button{display:flex;align-items:center;gap:6px;border:1px solid var(--line);border-radius:99px;background:none;color:var(--fg);padding:4px 10px 4px 4px}",
      ".bd-slip{width:100%;max-height:420px;object-fit:contain;background:#000;border-radius:12px;margin:8px 0}"
    ].join("\n");
    document.head.appendChild(st);
  }

  // ---------- cities (the same list as the Live Map) ----------
  function json(u) { return fetch(u).then(function (r) { if (!r.ok) throw new Error("load"); return r.json(); }); }
  async function loadCities() {
    var l = lg();
    if (!geo) geo = await json("livemap/data.json?v=1");
    if (!names[l]) names[l] = await json("livemap/names/" + l + ".json?v=1").catch(function () { return json("livemap/names/en.json?v=1"); });
  }
  function nm2() { return names[lg()] || { c: {}, t: {} }; }
  function country(cc) { return (nm2().c || {})[cc] || cc; }
  function cityOnly(c) { return (nm2().t || {})[c[0]] || c[4]; }
  function cityName(id) {
    var cc = String(id || "").slice(0, 2), c = geo && geo.t.find(function (x) { return x[0] === id; });
    return (c ? cityOnly(c) + " · " : "") + country(cc);
  }
  // two boxes: the country, then the city. value = "IQ:erbil", or "IQ:" for a town that is not in the list
  function cityPicker(box, value) {
    var codes = {};
    geo.t.forEach(function (c) { codes[c[0].slice(0, 2)] = 1; });
    var list = Object.keys(codes).sort(function (a, b) { return country(a).localeCompare(country(b), lg()); });
    var co = document.createElement("select"), ci = document.createElement("select");
    co.setAttribute("translate", "no"); ci.setAttribute("translate", "no");
    co.setAttribute("aria-label", "Country"); ci.setAttribute("aria-label", "City");
    function opt(sel, v, text) { var o = document.createElement("option"); o.value = v; o.textContent = text; sel.appendChild(o); }
    opt(co, "", T("Choose a country"));
    list.forEach(function (cc) { opt(co, cc, country(cc)); });
    function fill(v) {
      ci.textContent = "";
      ci.style.display = co.value ? "" : "none";
      if (!co.value) return;
      geo.t.filter(function (c) { return c[0].slice(0, 2) === co.value; }).forEach(function (c) { opt(ci, c[0], cityOnly(c)); });
      opt(ci, co.value + ":", T("Another town"));
      if (v) ci.value = v;
    }
    co.value = String(value || "").slice(0, 2);
    fill(value);
    co.onchange = function () { fill(""); };
    box.appendChild(co); box.appendChild(ci);
    return { get: function () { return co.value ? ci.value : ""; } };
  }

  function head(title, back) {
    return '<div class="chh"><button class="ic" id="bdBk" aria-label="Back">' + ic2("back", 26) + '</button><b style="font-size:18px">' + title + '</b></div>';
  }
  function freeRule() {
    return '<div class="bd-free"><span>🚫</span><span><b>Free for everyone.</b> <span>Asking for money for blood is forbidden. Report anyone who does.</span></span></div>';
  }

  // ---------- the main page ----------
  async function page() {
    var view = $("view"); if (!view) return;
    css();
    var card0 = document.getElementById("bdNudge"); if (card0) card0.remove();
    window.__tvsBloodAsked = 1;
    var mySeq = seq();
    view.innerHTML = '<div dir="' + dir() + '">' + head("🩸 <span>Blood needed</span>") + '<div class="mut" style="padding:20px">Loading...</div></div>';
    $("bdBk").onclick = function () { go("world"); };
    try { var r = await Promise.all([api("/api/blood"), loadCities()]); S = r[0]; }
    catch (e) { if (mySeq === seq()) { toast(e.message); } return; }
    if (mySeq !== seq()) return;
    paint();
  }

  function who(r) { return '<b data-u="' + esc(r.username) + '" translate="no" style="cursor:pointer;display:inline">@' + esc(r.username) + '</b>'; }
  function card(r) {
    var own = r.user_id === S.me;
    return '<div class="card" data-r="' + r.id + '"><div class="bd-head"><span class="bd-type">' + esc(r.btype) + '</span><div><b translate="no">' + esc(r.hospital) + '</b>' +
      '<div class="bd-sub"><span translate="no">' + esc(cityName(r.city)) + '</span> · <span translate="no">' + ago(r.created_at) + '</span></div>' +
      '<div class="bd-sub">' + who(r) + '</div></div></div>' +
      (r.note ? '<p translate="no" style="margin:8px 0 0;white-space:pre-wrap;overflow-wrap:anywhere">' + esc(r.note) + '</p>' : "") +
      (r.coming ? '<div class="bd-sub" style="margin-top:8px">' + r.coming + ' coming</div>' : "") +
      (r.contact && !own ? '<a class="bd-phone" href="tel:' + esc(r.contact.replace(/[^+0-9]/g, "")) + '" translate="no">' + esc(r.contact) + '</a>' : "") +
      (own ? "" : '<div class="bd-acts">' +
        (r.me_coming ? '<button class="btn ghost" data-a="undo">I can\'t come</button>' : '<button class="btn" data-a="come">I\'m coming</button>') +
        '<button class="btn ghost" data-a="report">Report</button></div>') +
      (S.admin && !own ? '<div class="bd-acts"><button class="btn ghost" data-a="remove">Remove</button></div>' : "") + '</div>';
  }
  var STATUS = { pending: "Waiting for approval", open: "Published", rejected: "Not approved", filled: "Filled", cancelled: "Cancelled", expired: "Closed" };
  function mineCard(r) {
    var live = r.status === "pending" || r.status === "open";
    return '<div class="card" data-r="' + r.id + '"><div class="bd-head"><span class="bd-type">' + esc(r.btype) + '</span><div><b translate="no">' + esc(r.hospital) + '</b>' +
      '<div class="bd-sub">' + esc(STATUS[r.status] || r.status) + '</div>' +
      (r.status === "rejected" && r.reason ? '<div class="bd-sub" translate="no">' + esc(r.reason) + '</div>' : "") + '</div></div>' +
      (r.comers.length ? '<div class="bd-sub" style="margin-top:8px">Coming to help:</div><div class="bd-people">' + r.comers.map(function (c) {
        return '<button type="button" data-u="' + esc(c.username) + '">' + av(c.username, c.av, 30) + '<span translate="no">@' + esc(c.username) + '</span></button>';
      }).join("") + '</div>' : "") +
      (live ? '<div class="bd-acts"><button class="btn" data-a="filled">Blood found, close it</button><button class="btn ghost" data-a="cancel">Cancel request</button></div>' : "") + '</div>';
  }

  function paint() {
    var view = $("view"); if (!view) return;
    var mine = S.mine.filter(function (r) { return r.status !== "cancelled"; });
    var busy = mine.some(function (r) { return r.status === "pending" || r.status === "open"; });
    var d = S.donor;
    view.innerHTML = '<div dir="' + dir() + '">' + head("🩸 <span>Blood needed</span>") + freeRule() +
      (S.admin ? '<button class="btn" id="bdAdm" style="width:100%;margin-bottom:12px"><span>Check requests</span>' + (S.pending ? ' (' + S.pending + ')' : "") + '</button>' : "") +
      (busy ? "" : '<button class="btn" id="bdNew" style="width:100%;margin-bottom:12px">Ask for blood</button>') +
      (mine.length ? '<div class="bd-sub" style="margin:0 2px 6px">My requests</div>' + mine.map(mineCard).join("") : "") +
      '<div class="card"><b>Tell me when blood is needed in my city</b><div class="bd-sub" style="margin:4px 0">' +
        (d ? '<span>On</span> · <span translate="no">' + esc(cityName(d.city)) + '</span>' + (d.btype ? ' · <span translate="no" dir="ltr">' + esc(d.btype) + '</span>' : "") : "Off") + '</div>' +
      '<div id="bdCity"></div><select id="bdMine" aria-label="My blood type"><option value="">I don\'t know my blood type</option>' +
        TYPES.map(function (t) { return '<option value="' + t + '"' + (d && d.btype === t ? " selected" : "") + '>' + t + '</option>'; }).join("") + '</select>' +
      '<div class="bd-acts"><button class="btn" id="bdOn">' + (d ? "Save" : "Turn on") + '</button>' + (d ? '<button class="btn ghost" id="bdOff">Turn off</button>' : "") + '</div></div>' +
      '<div class="bd-sub" style="margin:0 2px 6px">Open requests</div>' +
      (S.open.length ? S.open.map(card).join("") : '<div class="card mut" style="text-align:center">No one needs blood right now.</div>') + '</div>';
    $("bdBk").onclick = function () { go("world"); };
    if ($("bdAdm")) $("bdAdm").onclick = function () { go("bloodadmin"); };
    if ($("bdNew")) $("bdNew").onclick = form;
    var pick = cityPicker($("bdCity"), (d && d.city) || S.here);
    $("bdOn").onclick = function () {
      var city = pick.get(), btype = $("bdMine").value;
      if (!city) { toast("Choose your city."); return; }
      // the phone only allows asking for notifications straight from a tap
      var st = window.TVPWA ? TVPWA.state() : "unsupported", ask2 = st === "off" ? TVPWA.enable().then(function () { return "on"; }, function () { return "blocked"; }) : Promise.resolve(st);
      Promise.all([post("/api/blood/donor", { on: 1, city: city, btype: btype }), ask2]).then(function (x) {
        toast(x[1] === "on" ? "Saved. We will notify you." : x[1] === "install" ? "Saved. To get notifications, add TinVin to your Home Screen." : "Saved. Allow notifications for TinVin to be told.");
        page();
      }).catch(function (e) { toast(e.message); });
    };
    if ($("bdOff")) $("bdOff").onclick = async function () {
      try { await post("/api/blood/donor", { on: 0 }); page(); } catch (e) { toast(e.message); }
    };
    wire(view);
  }

  function wire(view) {
    view.querySelectorAll("[data-u]").forEach(function (b) { b.onclick = function () { go("user", b.dataset.u); }; });
    view.querySelectorAll("[data-r] [data-a]").forEach(function (b) {
      b.onclick = async function () {
        var id = b.closest("[data-r]").dataset.r, a = b.dataset.a;
        try {
          if (a === "come") {
            if (!(await sure("Say you are coming? The writer is told, and you see the phone number.", "I'm coming"))) return;
            await post("/api/blood/" + id + "/coming", { on: true });
          } else if (a === "undo") await post("/api/blood/" + id + "/coming", { on: false });
          else if (a === "report") {
            var why = await reason(); if (!why) return;
            await post("/api/blood/" + id + "/report", { reason: why });
            toast("Thank you. We will check it."); return;
          } else if (a === "remove" || a === "cancel" || a === "filled") {
            if (!(await sure(a === "filled" ? "Close the request because blood was found?" : "Cancel this blood request?", "Yes"))) return;
            await post("/api/blood/" + id + "/close", { filled: a === "filled" });
          }
          page();
        } catch (e) { toast(e.message); }
      };
    });
  }

  function reason() {
    return new Promise(function (res) {
      var s = $("sheet"), list = ["Asking for money", "Fake request", "Already found", "Other"];
      s.classList.remove("hidden");
      s.innerHTML = '<div dir="' + dir() + '">' + list.map(function (x, i) { return '<button data-w="' + i + '">' + x + '</button>'; }).join("") + '<button data-w="-1">Cancel</button></div>';
      var done = function (v) { s.classList.add("hidden"); res(v); };
      s.onclick = function (e) { if (e.target === s) done(null); };
      s.querySelectorAll("[data-w]").forEach(function (b) { b.onclick = function () { done(list[+b.dataset.w] || null); }; });
    });
  }

  // ---------- ask for blood ----------
  function form() {
    var view = $("view"), type = "";
    view.innerHTML = '<div dir="' + dir() + '">' + head("Ask for blood") + freeRule() +
      '<div class="card"><b>Blood type</b><div class="bd-chips">' + TYPES.map(function (t) { return '<button type="button" data-t="' + t + '">' + t + '</button>'; }).join("") + '</div>' +
      '<b>City</b><div id="bdCity"></div>' +
      '<input id="bdH" maxlength="80" placeholder="Hospital name">' +
      '<input id="bdP" type="tel" inputmode="tel" maxlength="24" placeholder="Phone number">' +
      '<textarea id="bdN" maxlength="200" rows="3" placeholder="Short note (how many units, until when)"></textarea>' +
      '<b style="display:block;margin-top:8px">Photo of the hospital paper</b><div class="bd-sub">Only the TinVin admin sees it. It is deleted when the request closes.</div>' +
      '<input id="bdF" type="file" accept="image/*">' +
      '<label class="bd-check"><input type="checkbox" id="bdOk"><span>I will not ask anyone for money. I know a fake request closes my account.</span></label>' +
      '<div class="err" id="bdE"></div><button class="btn" id="bdSend" style="width:100%">Send</button>' +
      '<p class="bd-sub">One request a day. It is shown after the admin approves it, for 3 days at most.</p>' +
      '<p class="bd-sub">Your name, city, hospital and note are seen by everyone. Your phone number only by people who tap "I\'m coming".</p></div></div>';
    $("bdBk").onclick = page;
    var pick = cityPicker($("bdCity"), (S.donor && S.donor.city) || S.here);
    view.querySelectorAll("[data-t]").forEach(function (b) {
      b.onclick = function () { type = b.dataset.t; view.querySelectorAll("[data-t]").forEach(function (x) { x.classList.toggle("on", x === b); }); };
    });
    $("bdSend").onclick = async function () {
      var err = $("bdE"), file = $("bdF").files[0], city = pick.get(), hos = $("bdH").value.trim(), tel = $("bdP").value.trim();
      var miss = !type ? "Choose the blood type." : !city ? "Choose your city." : hos.length < 3 ? "Write the name of the hospital." : tel.length < 6 ? "Write a phone number." : !file ? "Attach a photo of the hospital paper." : !$("bdOk").checked ? "Tick the box about money first." : "";
      err.textContent = miss;
      if (miss) return;
      $("bdSend").disabled = true;
      try {
        var fd = new FormData();
        fd.append("btype", type); fd.append("city", city); fd.append("hospital", hos); fd.append("contact", tel); fd.append("note", $("bdN").value);
        fd.append("slip", await shrink(file, 1600), "paper.jpg");
        await api("/api/blood", { method: "POST", body: fd, raw: true });
        toast("Sent. The admin will check it.");
        page();
      } catch (e) { err.textContent = e.message; $("bdSend").disabled = false; }
    };
  }

  // ---------- admin (the owner) ----------
  async function admin() {
    var view = $("view"); if (!view) return;
    css();
    var mySeq = seq(), list;
    view.innerHTML = '<div dir="' + dir() + '">' + head("Blood requests") + '<div class="mut" style="padding:20px">Loading...</div></div>';
    $("bdBk").onclick = function () { go("blood"); };
    try { var r = await Promise.all([api("/api/blood/admin"), loadCities()]); list = r[0].list; }
    catch (e) { if (mySeq === seq()) toast(e.message); return; }
    if (mySeq !== seq()) return;
    view.innerHTML = '<div dir="' + dir() + '">' + head("Blood requests") + (list.length ? list.map(function (r) {
      return '<div class="card" data-r="' + r.id + '"><div class="bd-head"><span class="bd-type">' + esc(r.btype) + '</span><div><b translate="no">' + esc(r.hospital) + '</b>' +
        '<div class="bd-sub" translate="no">' + esc(cityName(r.city)) + '</div><div class="bd-sub">' + who(r) + ' · <span translate="no" dir="ltr">' + esc(r.contact) + '</span></div></div></div>' +
        (r.note ? '<p translate="no" style="white-space:pre-wrap;overflow-wrap:anywhere">' + esc(r.note) + '</p>' : "") +
        (r.reports ? '<div class="bd-free"><span>⚠️</span><span><b>' + r.reports + ' reports</b> <span translate="no">' + esc(r.why || "") + '</span></span></div>' : "") +
        '<img class="bd-slip" data-slip="' + r.id + '" alt="">' +
        '<div class="bd-acts">' + (r.status === "pending" ? '<button class="btn" data-a="approve">Approve</button><button class="btn ghost" data-a="reject">Reject</button>'
          : '<button class="btn" data-a="dismiss">Dismiss</button><button class="btn ghost" data-a="reject">Remove</button>') +
        '<button class="btn ghost" data-a="ban">Suspend for ever</button></div></div>';
    }).join("") : '<div class="card mut" style="text-align:center">Nothing here.</div>') + '</div>';
    $("bdBk").onclick = function () { go("blood"); };
    view.querySelectorAll("[data-u]").forEach(function (b) { b.onclick = function () { go("user", b.dataset.u); }; });
    // the hospital paper is only given to the signed-in owner, so it can't be a plain picture address
    view.querySelectorAll("[data-slip]").forEach(function (img) {
      fetch(API + "/api/blood/admin/" + img.dataset.slip + "/slip", { headers: { Authorization: "Bearer " + token } })
        .then(function (x) { if (!x.ok) throw 0; return x.blob(); })
        .then(function (b) { img.src = URL.createObjectURL(b); img.onclick = function () { viewImage(img.src); }; })
        .catch(function () { img.remove(); });
    });
    view.querySelectorAll("[data-r] [data-a]").forEach(function (b) {
      b.onclick = async function () {
        var id = b.closest("[data-r]").dataset.r, a = b.dataset.a, body = { action: a };
        if (a === "ban" && !(await sure("Suspend this account for ever? They are signed out at once.", "Suspend"))) return;
        if (a === "reject") { var why = await ask("Why? (the writer sees it)", ""); if (why === null) return; body.reason = why; }
        b.disabled = true;
        try {
          var res = await post("/api/blood/admin/" + id, body), told = res.told || 0;
          // phones are told a few at a time
          for (var i = 0; res.next && i < 400; i++) { res = await post("/api/blood/admin/" + id + "/tell", { after: res.next }); told += res.told || 0; }
          toast(a === "approve" ? "Published. Phones notified: " + told : "Done");
          admin();
        } catch (e) { toast(e.message); b.disabled = false; }
      };
    });
  }

  // ---------- a small card when someone in my city needs blood ----------
  async function nudge() {
    if (!localStorage.getItem("tvs_token") || document.querySelector(".tvpwa") || typeof me === "undefined" || !me || window.__tvsBloodAsked) return;
    window.__tvsBloodAsked = 1;
    var d; try { d = await api("/api/blood"); } catch (e) { return; }
    var seen = +localStorage.getItem("tvs_bloodSeen") || 0;
    var r = d.open.find(function (x) { return x.city === d.city && x.id > seen && x.user_id !== d.me; });
    if (!r || document.querySelector(".tvpwa")) return;
    var el = document.createElement("div");
    el.className = "tvpwa"; el.id = "bdNudge"; el.setAttribute("dir", dir());
    el.innerHTML = '<span style="font-size:30px">🩸</span><div class="tx"><b>Blood needed</b><span translate="no" dir="ltr">' + esc(r.btype) + '</span> · <span translate="no">' + esc(r.hospital) + '</span></div><button class="go">Open</button><button class="x" aria-label="Close">&times;</button>';
    document.body.appendChild(el);
    var close = function () { localStorage.setItem("tvs_bloodSeen", r.id); el.remove(); };
    el.querySelector(".x").onclick = close;
    el.querySelector(".go").onclick = function () { close(); go("blood"); };
  }

  window.bloodPage = page;
  window.bloodAdminPage = admin;
  window.bloodNudge = nudge;
})();
