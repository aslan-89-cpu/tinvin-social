"use strict";
/* TinVin "invite a friend": the person's own link, how many friends came, and the gold frame (3 friends).
   The server decides who counts; this file only shows it. */
(function () {
  var NEED = 3;
  var GIFT = '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12v9H4v-9M2 7h20v5H2zM12 7v14M12 7S10 2 7.5 4 9 7 12 7zm0 0s2-5 4.5-3S15 7 12 7z"/></svg>';
  function rtl() { return RTL.indexOf((window.I18N && I18N.lang) || "en") >= 0 ? "rtl" : "ltr"; }
  function css() {
    if (document.getElementById("ivCss")) return;
    var st = document.createElement("style"); st.id = "ivCss";
    st.textContent = [
      ".iv-card{position:relative;display:flex;align-items:center;gap:10px;margin:8px 0;padding:26px 12px 12px;border-radius:20px;border:1.5px solid var(--ac);background:var(--card);box-shadow:0 0 18px var(--glow)}",
      ".iv-card .iv-x{position:absolute;top:2px;inset-inline-end:6px;width:28px;height:24px;padding:0;border:0;background:none;color:var(--mut);font-size:15px}",
      ".iv-box{flex:0 0 46px;height:46px;border-radius:14px;display:grid;place-items:center;background:linear-gradient(135deg,#e6c46e,#a67c1a);color:#1a1405}",
      ".iv-txt{flex:1;min-width:0;font-size:13px;line-height:1.6}.iv-txt b{display:block;color:var(--ac)}.iv-txt span{color:var(--mut);font-size:12px}",
      ".iv-card .btn{flex:0 0 auto;padding:8px 13px;font-size:12px}",
      ".iv-hero{text-align:center}.iv-hero .avw{margin:8px 0 14px}.iv-hero{padding-bottom:16px}.iv-hero b{display:block;font-size:17px;color:var(--ac)}",
      ".iv-bar{height:10px;border-radius:9px;background:var(--stripe);overflow:hidden;margin:12px 0 8px}.iv-bar i{display:block;height:100%;background:linear-gradient(90deg,#a67c1a,#f0d68a)}",
      ".iv-link{direction:ltr;overflow-wrap:anywhere;font-size:13px;padding:10px;border:1px dashed var(--ac);border-radius:14px;margin-bottom:10px;-webkit-user-select:all;user-select:all}",
      ".iv-acts{display:flex;gap:8px}.iv-acts .btn{flex:1}",
      ".iv-row{display:flex;align-items:center;gap:10px;padding:9px 0;border-bottom:1px solid var(--line)}.iv-row:last-child{border:0}.iv-row b{flex:1;min-width:0;overflow-wrap:anywhere}",
      ".iv-row span.iv-s{font-size:12px;color:var(--mut)}.iv-row span.iv-s.yes{color:var(--ac)}"
    ].join("\n");
    document.head.appendChild(st);
  }
  // my own gold frame can arrive while the app is open
  function mine(d) { if (d.gold && me && window.tvsGold) window.tvsGold.add(me.username); }
  function xKey() { return "tvs_invx_" + me.id; }

  // the small card above the home feed: closed with ✕, and gone once the frame is won
  window.inviteCard = async function () {
    var seq = window.__tvsActiveNavSeq, d;
    try { d = await api("/api/invite"); } catch (e) { return; }   // an older server: show nothing
    mine(d);
    var feed = document.getElementById("feed");
    if (!feed || seq !== window.__tvsActiveNavSeq || document.getElementById("ivCard")) return;
    var confirm = d.confirm && !me.email_ok;
    if (!confirm && (d.gold || safeGet(xKey()))) return;
    css();
    var box = document.createElement("div");
    box.id = "ivCard"; box.className = "iv-card"; box.dir = rtl();
    box.innerHTML = (confirm ? "" : '<button type="button" class="iv-x" aria-label="Close">✕</button>') +
      '<span class="iv-box">' + GIFT + '</span><div class="iv-txt">' + (confirm
        ? "<b>Confirm your email</b><span>Then your friend gets their gift.</span>"
        : "<b>Invite a friend, get a gift</b><span>A gold frame for your photo</span>") +
      '</div><button type="button" class="btn iv-go">' + (confirm ? "Confirm" : "Invite") + "</button>";
    feed.parentNode.insertBefore(box, feed);
    box.querySelector(".iv-go").onclick = function () { go(confirm ? "settings" : "invite"); };
    var x = box.querySelector(".iv-x");
    if (x) x.onclick = function () { safeSet(xKey(), "1"); box.remove(); if (typeof fitFirstReel === "function") fitFirstReel(); };
    if (typeof fitFirstReel === "function") fitFirstReel();
  };

  window.invitePage = async function () {
    var seq = window.__tvsActiveNavSeq, v = document.getElementById("view"), d;
    css();
    v.innerHTML = '<div class="mut" style="padding:30px 0;text-align:center">Loading...</div>';
    try { d = await api("/api/invite"); } catch (e) { if (seq === window.__tvsActiveNavSeq) v.textContent = e.message; return; }
    mine(d);
    if (seq !== window.__tvsActiveNavSeq) return;
    var link = location.origin + "/?i=" + encodeURIComponent(me.username);
    var state = { yes: "Joined", email: "Waiting to confirm email", no: "Does not count" };
    v.innerHTML = '<div dir="' + rtl() + '">' +
      '<div class="glass iv-hero">' + av(me.username, me.avatar_key, 92) +
      "<b>" + (d.gold ? "The gold frame is yours!" : "Your gift: a gold frame") + "</b>" +
      (d.gold ? "" : '<p class="mut">When ' + d.need + " friends join with your link and confirm their email, it is yours.</p>" +
        '<div class="iv-bar"><i style="width:' + Math.round(d.count / d.need * 100) + '%"></i></div><div><span>Friends joined</span> <b dir="ltr" style="display:inline">' + d.count + " / " + d.need + "</b></div>") +
      "</div>" +
      '<div class="glass"><h4>Your own link</h4><div class="iv-link" translate="no">' + esc(link) + "</div>" +
      '<div class="iv-acts"><button type="button" class="btn" id="ivShare">Send the link</button><button type="button" class="btn ghost" id="ivCopy">Copy</button></div></div>' +
      (d.friends.length ? '<div class="glass"><h4>Friends who came</h4>' + d.friends.map(function (f) {
        return '<div class="iv-row" data-u="' + esc(f.username) + '">' + av(f.username, f.avatar_key, 36) + '<b translate="no">' + esc(f.username) + '</b><span class="iv-s ' + f.state + '">' + state[f.state] + "</span></div>";
      }).join("") + "</div>" : "") + "</div>";
    async function copy() {
      var b = document.getElementById("ivCopy");
      try { await navigator.clipboard.writeText(link); b.textContent = "Copied"; } catch (e) {}
    }
    document.getElementById("ivCopy").onclick = copy;
    document.getElementById("ivShare").onclick = function () {
      if (navigator.share) navigator.share({ title: "TinVin", url: link }).catch(function () {});
      else copy();
    };
    v.querySelectorAll("[data-u]").forEach(function (el) { el.onclick = function () { go("user", el.dataset.u); }; });
    window.scrollTo(0, 0);
  };
})();
