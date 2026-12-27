"use strict";
// ================= A LIVE inside the feed: a full-screen card after every 4th post, with the live video =================
// The video plays (without sound) only while the card is on the screen. Looking at it does not join the live
// (/peek on the server); a tap opens the LIVE. Without /peek the card shows the person's picture.
const LIVECARD_EVERY = 4;
let lcNow = null;   // the one card that is playing
function lcCss() {
  if (document.getElementById("tvLcCss")) return;
  const st = document.createElement("style");
  st.id = "tvLcCss";
  st.textContent = `
  .rf .rf-it.rf-live{position:relative;overflow:hidden;background:#050505;color:#fff;cursor:pointer;min-height:70vh}
  .rf-live .lc-face{position:absolute;left:50%;top:42%;width:150px;height:150px;margin:-75px 0 0 -75px;border-radius:50%;padding:5px;background:conic-gradient(#ff3b6b,#e11d48,#f59e0b,#ff3b6b)}
  .rf-live .lc-face span{box-sizing:border-box;display:flex;width:100%;height:100%;border-radius:50%;overflow:hidden;align-items:center;justify-content:center;background:#1b1710;color:#e8c36a;font-size:56px;font-weight:900;border:4px solid #050505}
  .rf-live .lc-face img{width:100%;height:100%;object-fit:cover}
  .rf-live .lc-grid{background:#050505;position:absolute;left:0;right:0;top:0;bottom:0;display:grid;gap:2px}
  .rf-live .lc-grid.n2{top:18%;bottom:30%;grid-template-columns:1fr 1fr}
  .rf-live .lc-grid.n3,.rf-live .lc-grid.n4{top:10%;bottom:24%;grid-template-columns:1fr 1fr;grid-template-rows:1fr 1fr}
  .rf-live .lc-grid video{width:100%;height:100%;min-width:0;min-height:0;object-fit:cover}
  .rf-live .lc-shade{position:absolute;left:0;right:0;bottom:0;height:42%;background:linear-gradient(transparent,rgba(0,0,0,.8))}
  .rf-live .lc-bot{position:absolute;left:16px;right:16px;bottom:calc(108px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;align-items:flex-start;gap:8px}
  .rf-live .lc-pill{padding:5px 11px;border-radius:7px;background:linear-gradient(135deg,#ff3b6b,#e11d48);font-weight:900;font-size:13px}
  .rf-live .lc-name{font-weight:800;font-size:18px;text-shadow:0 1px 4px #000}
  .rf-live .lc-title{font-size:14px;opacity:.85;text-shadow:0 1px 4px #000}
  .rf-live .lc-go{align-self:stretch;margin-top:4px;border:0;border-radius:999px;padding:13px;font-weight:900;font-size:16px;color:#fff;background:rgba(225,29,72,.92)}
  .rf-live.over .lc-go{background:rgba(255,255,255,.18)}`;
  document.head.appendChild(st);
}
function lcStop() {
  const c = lcNow;
  if (!c) return;
  lcNow = null;
  c.dead = true;
  clearInterval(c.timer);
  if (c.pc) try { c.pc.close(); } catch (e) {}
  const g = c.el.querySelector(".lc-grid");
  if (g) g.remove();
}
function lcOver(el) {
  el.classList.add("over");
  el.querySelector(".lc-pill").textContent = "LIVE ended";
  el.querySelector(".lc-go").hidden = true;
}
async function lcPlay(el, live) {
  if (lcNow && lcNow.el === el) return;
  lcStop();
  const c = lcNow = { el: el, pc: null, dead: false, key: "" };
  const stale = () => c.dead || !el.isConnected;
  const look = async () => {
    if (stale()) return lcStop();
    if (document.hidden) return;
    let stage;
    try { stage = (await api("/api/room/" + live.id + "/peek")).stage || []; }
    catch (e) {
      if (e && /has ended/.test(e.message) && !stale()) { lcStop(); lcOver(el); }
      return;   // an older server: the picture stays
    }
    const key = stage.map(m => m.sid).join(",");
    if (stale() || key === c.key) return;
    c.key = key;
    if (c.pc) try { c.pc.close(); } catch (e) {}
    c.pc = null;
    const old = el.querySelector(".lc-grid");
    if (old) old.remove();
    if (stage.length) try { await lcPull(c, stage); } catch (e) { c.key = ""; }   // try again at the next look
  };
  c.timer = setInterval(look, 6000);
  look();
}
async function lcPull(c, stage) {
  const s = await post("/api/sfu/session", {});
  let ices;
  try { ices = (await api("/api/turn")).iceServers; } catch (e) { ices = [{ urls: "stun:stun.cloudflare.com:3478" }]; }
  if (c.dead) return;
  const pc = c.pc = new RTCPeerConnection({ iceServers: ices, bundlePolicy: "max-bundle" });
  const grid = document.createElement("div");
  grid.className = "lc-grid n" + stage.length;
  const videos = stage.map(() => {
    const v = document.createElement("video");
    v.muted = true; v.autoplay = true; v.playsInline = true; v.setAttribute("playsinline", ""); v.setAttribute("muted", "");
    grid.appendChild(v);
    return v;
  });
  const byMid = {}, early = [];
  const show = e => {
    const i = byMid[e.transceiver.mid];
    if (i === undefined) return early.push(e);
    videos[i].srcObject = new MediaStream([e.track]);
    videos[i].play().catch(() => {});
  };
  pc.ontrack = show;
  const r = await post("/api/sfu/" + encodeURIComponent(s.sessionId) + "/tracks", {
    tracks: stage.map(m => ({ location: "remote", sessionId: m.sid, trackName: "video" }))
  });
  if (c.dead || c.pc !== pc) return;
  (r.tracks || []).forEach((t, j) => {
    let i = stage.findIndex(m => m.sid === t.sessionId);
    if (i < 0) i = j;   // the answer keeps the order we asked in
    if (!t.errorCode && t.mid && videos[i]) byMid[t.mid] = i;
  });
  if (!Object.keys(byMid).length) throw new Error("no video");
  c.el.insertBefore(grid, c.el.querySelector(".lc-shade"));
  if (r.requiresImmediateRenegotiation && r.sessionDescription) {
    await pc.setRemoteDescription(r.sessionDescription);
    await pc.setLocalDescription(await pc.createAnswer());
    if (c.dead || c.pc !== pc) return;
    await post("/api/sfu/" + encodeURIComponent(s.sessionId) + "/renegotiate", { sessionDescription: { type: "answer", sdp: pc.localDescription.sdp } });
  }
  early.splice(0).forEach(show);
}
const lcSeen = typeof IntersectionObserver === "function" && new IntersectionObserver(list => {
  list.forEach(x => {
    if (x.intersectionRatio >= 0.6) lcPlay(x.target, x.target.lcLive);
    else if (lcNow && lcNow.el === x.target) lcStop();
  });
}, { threshold: [0, 0.6] });
function liveCard(r) {
  const d = document.createElement("article");
  d.className = "rf-it rf-live";
  d.lcLive = r;
  d.innerHTML = '<div class="lc-face"><span>' + liveFace(r) + '</span></div><div class="lc-shade"></div>' +
    '<div class="lc-bot"><span class="lc-pill">LIVE now</span><span class="lc-name" translate="no">@' + esc(r.username || "") + '</span>' +
    (r.title ? '<span class="lc-title" translate="no">' + esc(r.title) + '</span>' : "") +
    '<button type="button" class="lc-go">Watch LIVE</button></div>';
  d.onclick = () => { if (d.classList.contains("over")) return; lcStop(); openLive(r.id); };
  if (lcSeen) lcSeen.observe(d);
  return d;
}
// Puts the cards between the posts: one for each person who is LIVE (not mine), never the same one twice
async function addLiveCards(box, following) {
  lcStop();
  if (typeof fetchLives !== "function") return;
  let lives = (await fetchLives()).filter(r => !r.via && (!me || String(r.host) !== String(me.id)));
  if (following) {
    const fol = await rfFollowing();
    lives = fol ? lives.filter(r => fol.has(+r.host)) : [];
  }
  if (!lives.length || !box.isConnected) return;
  lcCss();
  const posts = [...box.children].filter(x => x.classList.contains("rf-it") && !x.classList.contains("ads-reel"));
  // fewer than 4 posts: one card at the end
  if (posts.length < LIVECARD_EVERY) { box.appendChild(liveCard(lives[0])); return; }
  lives.forEach((r, i) => {
    const p = posts[(i + 1) * LIVECARD_EVERY - 1];
    if (p) p.after(liveCard(r));
  });
}
// leaving the feed (or the app going to the background) stops the video
window.addEventListener("pagehide", lcStop);
document.addEventListener("visibilitychange", () => { if (document.hidden) lcStop(); else lcAgain(); });
window.addEventListener("pageshow", lcAgain);
// coming back: ask the observer again which card is on the screen
function lcAgain() {
  if (lcSeen) document.querySelectorAll("#feed .rf-live:not(.over)").forEach(d => { lcSeen.unobserve(d); lcSeen.observe(d); });
}
