function getLocalSavedMap() {
  try {
    const arr = JSON.parse(localStorage.getItem("tvs_saved_posts") || "[]");
    const map = new Map();
    if (Array.isArray(arr)) {
      arr.forEach(p => {
        if (p && p.id != null) map.set(String(p.id), p);
      });
    }
    return map;
  } catch {
    return new Map();
  }
}

function syncLocalSavedPost(postObj, isSaved) {
  if (!postObj || postObj.id == null) return;
  const map = getLocalSavedMap();
  const key = String(postObj.id);
  if (isSaved) map.set(key, { ...postObj, saved: true });
  else map.delete(key);
  try {
    localStorage.setItem("tvs_saved_posts", JSON.stringify([...map.values()]));
  } catch {}
}

function makeSaveBtnEl(p) {
  const pid = p && p.id != null ? String(p.id) : "";
  const isSaved = !!(p && (p.saved || getLocalSavedMap().has(pid)));
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "btn ghost sm save-post-btn" + (isSaved ? " on" : "");
  btn.dataset.saveId = pid;
  btn.dataset.saved = isSaved ? "1" : "0";
  btn.style.cssText = "padding:5px 10px;font-size:12px;display:inline-flex;align-items:center;gap:4px";

  const paint = saved => {
    btn.dataset.saved = saved ? "1" : "0";
    btn.classList.toggle("on", saved);
    btn.setAttribute("aria-label", saved ? "Saved" : "Save");
    btn.innerHTML = `<svg viewBox="0 0 24 24" width="15" height="15" fill="${saved ? "currentColor" : "none"}" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg><span>${saved ? "Saved" : "Save"}</span>`;
  };
  paint(isSaved);

  btn.onclick = async e => {
    e.stopPropagation();
    if (!pid) return;
    btn.disabled = true;
    const prev = btn.dataset.saved === "1";
    let next = !prev;
    try {
      const res = await post("/api/post/" + encodeURIComponent(pid) + "/save");
      if (res && typeof res.saved === "boolean") next = res.saved;
    } catch {}
    syncLocalSavedPost(p, next);
    paint(next);
    btn.disabled = false;
    toast(next ? "Saved" : "Removed from Saved");
  };

  return btn;
}

(function attachSaveToCards() {
  if (typeof window.card === "function" && !window.card.__tvsSaveWrapped) {
    const origCard = window.card;
    const wrappedCard = function(p, cb) {
      const el = origCard.apply(this, arguments);
      if (el && p && p.id != null && !el.querySelector(".save-post-btn")) {
        const bar = document.createElement("div");
        bar.className = "row";
        bar.style.cssText = "justify-content:flex-end;margin-top:8px;padding-top:6px;border-top:1px solid var(--line)";
        bar.appendChild(makeSaveBtnEl(p));
        el.appendChild(bar);
      }
      return el;
    };
    wrappedCard.__tvsSaveWrapped = true;
    window.card = wrappedCard;
  }
})();

/* A new Home always starts at the very top. The snap is switched off until the new posts are on screen:
   otherwise the iPhone remembers which post it was resting on and jumps straight back down to it. */
let rfTopSeq=0;
async function home(){
  const seq=++rfTopSeq,root=document.documentElement;
  root.classList.add("rf-nosnap");
  void root.offsetHeight; // the iPhone must see "no snap" before the page moves
  window.scrollTo(0,0);
  try{await homeLoad()}
  finally{
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
      if(seq!==rfTopSeq)return;
      if(document.getElementById("feed"))window.scrollTo(0,0);
      root.classList.remove("rf-nosnap");
    }));
  }
}
async function homeLoad(){
  const v=$("view");
  if(!v)return;
  const oldTabs=document.getElementById("feedTopTabs");
  if(oldTabs)oldTabs.remove();
  const mode=window.__tvsFeedMode||"for-you";
  v.innerHTML=`<div id="storyBar" class="stb"></div><div id="feed" class="rf"><div class="mut" style="padding:30px 0;text-align:center">Loading...</div></div>`;
  reelCss();
  document.documentElement.classList.add("rf-on");
  document.documentElement.classList.remove("rf-full");
  rfFol=null;
  loadStoryBar();
  if(typeof inviteCard==="function")inviteCard();
  try{
    const seed=window.__tvsFeedSeed;window.__tvsFeedSeed=null;
    const [d,fads]=await Promise.all([seed?{posts:seed}:api(mode==="following"?"/api/feed?f=1":"/api/feed"),mode==="following"||typeof adsFetch!=="function"?[]:adsFetch("feed")]);
    const box=$("feed");
    if(!box)return;
    const posts=Array.isArray(d.posts)?d.posts:[];
    if(!posts.length){
      box.innerHTML=`<div class="card" style="text-align:center;padding:26px 16px"><div style="font-weight:800">No posts yet</div><p class="mut" style="margin:6px 0 0">Follow someone or create a new post.</p></div>`;
      return;
    }
    box.innerHTML="";
    box.__posts=posts;
    posts.forEach((p,i)=>{
      box.appendChild(reelCard(p,home));
      // a sponsored card after every 5th post (or at the end when there are fewer than 5)
      if(fads.length&&((i+1)%5===0||(posts.length<5&&i===posts.length-1)))box.appendChild(adReel(fads[Math.floor(i/5)%fads.length]));
    });
    fitFirstReel();
  }catch(e){
    if($("feed"))$("feed").textContent=e.message;
  }
}

async function search(){
  const v=$("view");
  if(!v)return;
  v.innerHTML=`<div class="card">
    <b>Search People & Posts</b>
    <div class="row" style="margin-top:8px;gap:8px">
      <input id="sq" placeholder="Search username or text..." autocomplete="off">
      <button class="btn" id="sb">Search</button>
    </div>
    <div id="sr" style="margin-top:10px"></div>
  </div>`;
  const run=async()=>{
    const q=($("sq")?$("sq").value:"").trim();
    const box=$("sr");
    if(!box)return;
    if(!q){box.innerHTML=`<p class="mut">Type something to search.</p>`;return}
    box.innerHTML=`<p class="mut">Searching...</p>`;
    try{
      const d=await api("/api/search?q="+encodeURIComponent(q));
      const users=Array.isArray(d.users)?d.users:[];
      const posts=Array.isArray(d.posts)?d.posts:[];
      let html="";
      if(users.length){
        html+=`<div class="mut" style="margin:6px 0">People</div>`+users.map(u=>`<div class="row u" data-u="${esc(u.username)}" style="padding:8px 0;gap:10px;cursor:pointer">${av(u.username,u.avatar_key,38)}<div><b>${nm(u.username,u.verified)}</b></div></div>`).join("");
      }
      if(posts.length){
        html+=`<div class="mut" style="margin:10px 0 6px">Posts</div>`;
      }
      box.innerHTML=html||`<p class="mut">No results found.</p>`;
      box.querySelectorAll("[data-u]").forEach(el=>el.onclick=()=>go("user",el.dataset.u));
      if(posts.length){
        posts.forEach(p=>box.appendChild(card(p,run)));
      }
    }catch(e){
      if($("sr"))$("sr").textContent=e.message;
    }
  };
  if($("sb"))$("sb").onclick=run;
  if($("sq"))$("sq").onkeydown=e=>{if(e.key==="Enter")run()};
}

// ---------- photo for a post or a story: Camera (with filters), Gallery, Filters on a chosen photo ----------
function fxLoad(){
  if(window.TVFX)return Promise.resolve();
  if(fxLoad.p)return fxLoad.p;
  fxLoad.p=new Promise((res,rej)=>{const sc=document.createElement("script");sc.src="fx.js?v=4";sc.onload=()=>window.TVFX?res():rej(new Error("fx"));sc.onerror=()=>{fxLoad.p=null;sc.remove();rej(new Error("fx"))};document.head.appendChild(sc)});
  return fxLoad.p;
}
const PP_IC={
  cam:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 8h-3.2l-1.6-2.4H8.8L7.2 8H4a1.5 1.5 0 0 0-1.5 1.5v8A1.5 1.5 0 0 0 4 19h16a1.5 1.5 0 0 0 1.5-1.5v-8A1.5 1.5 0 0 0 20 8z"/><circle cx="12" cy="13" r="3.6"/></svg>',
  gal:'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-8 9"/></svg>',
  fx:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 20L15 9"/><path d="M13.5 7.5l3 3"/><path d="M18 2.5l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8z" fill="currentColor" stroke="none"/><path d="M9 3l.5 1.4L11 5l-1.5.5L9 7l-.5-1.5L7 5l1.5-.6z" fill="currentColor" stroke="none"/></svg>',
  x:'<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  pin:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21.5s-7-6.3-7-11.7a7 7 0 0 1 14 0c0 5.4-7 11.7-7 11.7z"/><circle cx="12" cy="9.6" r="2.6"/></svg>'
};
// ---------- "Add location" on a post: only a place NAME is saved (picked or typed), never the exact spot ----------
function placeCss(){
  if(document.getElementById("plcCss"))return;
  const st=document.createElement("style");st.id="plcCss";
  st.textContent=`.plc{margin-top:10px;width:100%}.plc .hidden{display:none!important}
.sheet .plc-add,.plc-add{display:flex;align-items:center;gap:8px;width:auto;height:42px;padding:0 14px;border-radius:14px;border:1px dashed rgba(232,195,106,.55);background:transparent;color:#e8c36a;font-weight:800;font-size:14px;cursor:pointer}
.plc-in{display:flex;align-items:center;gap:8px;width:100%;box-sizing:border-box;height:44px;padding:0 6px 0 12px;border-radius:14px;border:1px solid rgba(232,195,106,.55);background:rgba(232,195,106,.07);color:#e8c36a}
.plc-in input{flex:1 1 auto;width:100%;min-width:0;border:0!important;background:transparent!important;color:var(--fg,#fff);font-size:15px;outline:none;padding:0!important;margin:0!important;height:40px}
.sheet .plc-x,.plc-x{flex:0 0 32px;width:32px;height:32px;padding:0;border-radius:50%;border:0;background:rgba(255,255,255,.08);color:var(--fg,#fff);display:flex;align-items:center;justify-content:center;cursor:pointer}
.plc-sug{display:flex;flex-wrap:wrap;gap:8px;margin-top:8px}
.sheet .plc-s,.plc-s{display:inline-flex;align-items:center;width:auto;height:32px;padding:0 12px;border-radius:99px;border:1px solid rgba(232,195,106,.4);background:rgba(232,195,106,.08);color:var(--fg,#fff);font-size:13px;font-weight:700;cursor:pointer}
.sheet .plc-s.on,.plc-s.on{background:linear-gradient(135deg,#f7e4a3,#e2bd57 45%,#b8891f);color:#1a1405;border-color:transparent}
.plc-osm{margin-top:6px;font-size:10px;opacity:.55}
.rf-plc{display:inline-flex;align-items:center;gap:3px;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;vertical-align:bottom}
.rf-plc svg{width:12px;height:12px;flex:0 0 auto}`;
  document.head.appendChild(st);
}
function placePicker(id){
  placeCss();
  return `<div class="plc" id="${id}">
    <button type="button" class="plc-add">${PP_IC.pin}<span>Add location</span></button>
    <div class="plc-box hidden"><div class="plc-in">${PP_IC.pin}<input maxlength="60" placeholder="Type a place name" autocomplete="off"><button type="button" class="plc-x" aria-label="Remove">${PP_IC.x}</button></div>
    <div class="plc-sug"></div><div class="plc-osm hidden" translate="no">© OpenStreetMap</div></div>
  </div>`;
}
function bindPlace(id){
  const box=$(id),add=box.querySelector(".plc-add"),panel=box.querySelector(".plc-box"),inp=panel.querySelector("input"),sug=panel.querySelector(".plc-sug"),osm=panel.querySelector(".plc-osm");
  const lg=encodeURIComponent((window.I18N&&I18N.lang)||safeGet("tvs_lang")||"en");
  add.onclick=async()=>{
    add.classList.add("hidden");panel.classList.remove("hidden");inp.focus();
    sug.innerHTML=`<span class="mut" style="font-size:13px">Finding your location…</span>`;
    let q=null;try{q=await getPos()}catch(e){toast(e.message)}
    try{
      const r=await api("/api/place?lang="+lg+(q?"&lat="+q.lat.toFixed(5)+"&lng="+q.lng.toFixed(5):""));
      sug.innerHTML=(r.names||[]).map(n=>`<button type="button" class="plc-s" translate="no">${esc(n)}</button>`).join("");
      osm.classList.toggle("hidden",!r.osm);
    }catch(e){sug.innerHTML=""}
  };
  sug.onclick=e=>{const b=e.target.closest(".plc-s");if(!b)return;inp.value=b.textContent;sug.querySelectorAll(".plc-s").forEach(x=>x.classList.toggle("on",x===b))};
  inp.oninput=()=>sug.querySelectorAll(".plc-s").forEach(x=>x.classList.toggle("on",x.textContent===inp.value));
  panel.querySelector(".plc-x").onclick=()=>{inp.value="";sug.innerHTML="";osm.classList.add("hidden");panel.classList.add("hidden");add.classList.remove("hidden")};
  return {get place(){return panel.classList.contains("hidden")?"":inp.value.trim().slice(0,60)}};
}
function ppCss(){
  if(document.getElementById("ppCss"))return;
  const st=document.createElement("style");st.id="ppCss";
  st.textContent=`.pp{margin-top:10px}.pp-row{display:flex;gap:10px}.pp-row.hidden,.pp-prev.hidden{display:none}
.sheet .pp-b,.pp-b{flex:1;width:auto;display:flex;align-items:center;justify-content:center;gap:8px;height:48px;border-radius:14px;border:1px solid rgba(232,195,106,.45);background:linear-gradient(180deg,rgba(232,195,106,.14),rgba(232,195,106,.04));color:#e8c36a;font-weight:800;font-size:14px;cursor:pointer}
.pp-prev{position:relative;border-radius:16px;overflow:hidden;background:#000;max-height:300px;display:flex;justify-content:center}
.pp-prev img{max-width:100%;max-height:300px;object-fit:contain;display:block}
.sheet .pp-fx,.pp-fx{width:auto;position:absolute;left:10px;bottom:10px;display:flex;align-items:center;gap:6px;height:38px;padding:0 14px;border-radius:99px;border:0;color:#1a1405;font-weight:800;background:linear-gradient(135deg,#f7e4a3,#e2bd57 45%,#b8891f);box-shadow:0 4px 14px rgba(0,0,0,.4);cursor:pointer}
.sheet .pp-x,.pp-x{padding:0;position:absolute;right:8px;top:8px;width:32px;height:32px;border-radius:50%;border:0;background:rgba(0,0,0,.6);color:#fff;display:flex;align-items:center;justify-content:center;cursor:pointer}`;
  document.head.appendChild(st);
}
function photoPicker(id){
  ppCss();
  return `<div class="pp" id="${id}">
    <div class="pp-row"><button type="button" class="pp-b" data-pp="cam">${PP_IC.cam}<span>Camera</span></button><button type="button" class="pp-b" data-pp="gal">${PP_IC.gal}<span>Gallery</span></button></div>
    <div class="pp-prev hidden"><img alt=""><button type="button" class="pp-fx" data-pp="fx">${PP_IC.fx}<span>Filters</span></button><button type="button" class="pp-x" data-pp="rm" aria-label="Remove">${PP_IC.x}</button></div>
    <input type="file" accept="image/*" hidden>
  </div>`;
}
function bindPicker(id){
  const box=$(id),inp=box.querySelector("input"),prev=box.querySelector(".pp-prev"),row=box.querySelector(".pp-row"),img=prev.querySelector("img");
  const st={file:null,url:null};
  const set=f=>{st.file=f||null;if(st.url)URL.revokeObjectURL(st.url);st.url=f?URL.createObjectURL(f):null;img.src=st.url||"";prev.classList.toggle("hidden",!f);row.classList.toggle("hidden",!!f)};
  inp.onchange=()=>{const f=inp.files&&inp.files[0];inp.value="";if(f)set(f)};
  box.onclick=async e=>{
    const b=e.target.closest("[data-pp]");if(!b)return;
    const k=b.dataset.pp;
    if(k==="gal")inp.click();
    else if(k==="rm")set(null);
    else{
      try{await fxLoad()}catch(er){toast("Filters could not load. Check your internet and try again.");if(k==="cam")inp.click();return}
      const f=k==="cam"?await TVFX.camera():await TVFX.edit(st.file);
      if(f)set(f);
    }
  };
  return st;
}

// ---------- several photos and videos for one post (up to 11) ----------
const VIDEO_MB=30;
function mpCss(){
  if(document.getElementById("mpCss"))return;
  const st=document.createElement("style");st.id="mpCss";
  st.textContent=`.pp-prev video{max-width:100%;max-height:300px;display:block}
.mp-head{display:flex;justify-content:space-between;margin:8px 2px 0;font-size:12.5px;opacity:.75}
.mp-strip{display:flex;gap:8px;overflow-x:auto;padding:6px 0 2px;direction:ltr}
.sheet .mp-t,.mp-t{position:relative;flex:0 0 56px;width:56px;height:56px;margin:0;padding:0;border-radius:10px;overflow:hidden;border:2px solid transparent;background:#000;cursor:pointer}
.sheet .mp-t.on,.mp-t.on{border-color:#e8c36a}
.mp-t img,.mp-t video{width:100%;height:100%;object-fit:cover;display:block;pointer-events:none}
.mp-t b{position:absolute;left:3px;bottom:2px;font-size:10px;color:#fff;text-shadow:0 1px 3px #000}`;
  document.head.appendChild(st);
}
function multiPicker(id){
  ppCss();mpCss();
  return `<div class="pp" id="${id}">
    <div class="pp-prev hidden"><img alt=""><video class="hidden" playsinline controls></video><button type="button" class="pp-fx" data-pp="fx">${PP_IC.fx}<span>Filters</span></button><button type="button" class="pp-x" data-pp="rm" aria-label="Remove">${PP_IC.x}</button></div>
    <div class="mp-head hidden"><span>Photos and videos</span><span class="mp-n" translate="no"></span></div>
    <div class="mp-strip"></div>
    <div class="pp-row"><button type="button" class="pp-b" data-pp="cam">${PP_IC.cam}<span>Camera</span></button><button type="button" class="pp-b" data-pp="gal">${PP_IC.gal}<span>Gallery</span></button></div>
    <input type="file" accept="image/*,video/*" multiple hidden>
  </div>`;
}
const isVideoFile=f=>/^video\//.test(f.type)||/\.(mp4|mov|m4v|webm)$/i.test(f.name||"");
function bindMulti(id){
  const box=$(id),inp=box.querySelector("input"),prev=box.querySelector(".pp-prev"),row=box.querySelector(".pp-row"),img=prev.querySelector("img"),vid=prev.querySelector("video"),strip=box.querySelector(".mp-strip"),head=box.querySelector(".mp-head");
  const st={list:[],cur:0,busy:false,clear(){st.list.forEach(x=>URL.revokeObjectURL(x.url));st.list=[];st.cur=0;draw()}};
  const item=f=>({file:f,video:isVideoFile(f),url:URL.createObjectURL(f),key:null,cover:null});
  function draw(){
    const it=st.list[st.cur];
    prev.classList.toggle("hidden",!it);
    img.classList.toggle("hidden",!it||it.video);vid.classList.toggle("hidden",!it||!it.video);
    prev.querySelector(".pp-fx").style.display=it&&!it.video?"":"none";
    if(it&&it.video){if(vid.getAttribute("src")!==it.url)vid.src=it.url}else{vid.pause();vid.removeAttribute("src")}
    img.src=it&&!it.video?it.url:"";
    row.classList.toggle("hidden",st.list.length>=TVM.MAX);
    head.classList.toggle("hidden",!st.list.length);
    head.querySelector(".mp-n").textContent=st.list.length+"/"+TVM.MAX;
    strip.innerHTML=st.list.length>1?st.list.map((x,i)=>`<button type="button" class="mp-t${i===st.cur?" on":""}" data-i="${i}">${x.video?`<video src="${x.url}#t=0.1" muted playsinline preload="metadata"></video>`:`<img src="${x.url}" alt="">`}<b>${x.video?"&#9654; ":""}${i+1}</b></button>`).join(""):"";
    const on=strip.querySelector(".on");if(on)strip.scrollLeft=on.offsetLeft-strip.offsetLeft-strip.clientWidth/2+28;
  }
  function add(files){
    let big=false,over=false;
    const first=st.list.length;
    for(const f of files){
      if(st.list.length>=TVM.MAX){over=true;break}
      if(isVideoFile(f)&&f.size>VIDEO_MB*1048576){big=true;continue}
      st.list.push(item(f));
    }
    if(st.list.length>first)st.cur=first;
    draw();
    if(over)toast("A post takes up to 11 photos and videos.");
    else if(big)toast("Video is too big (max 30MB).");
  }
  inp.onchange=()=>{const f=[...(inp.files||[])];inp.value="";if(!st.busy)add(f)};
  box.onclick=async e=>{
    if(st.busy)return;
    const t=e.target.closest("[data-i]");if(t){st.cur=+t.dataset.i;draw();return}
    const b=e.target.closest("[data-pp]");if(!b)return;
    const k=b.dataset.pp;
    if(k==="gal")inp.click();
    else if(k==="rm"){const [x]=st.list.splice(st.cur,1);if(x)URL.revokeObjectURL(x.url);st.cur=Math.max(0,Math.min(st.cur,st.list.length-1));draw()}
    else{
      try{await fxLoad()}catch(er){toast("Filters could not load. Check your internet and try again.");if(k==="cam")inp.click();return}
      const old=k==="fx"?st.list[st.cur]:null;
      const f=k==="cam"?await TVFX.camera():await TVFX.edit(old.file);
      if(!f)return;
      if(old){const i=st.list.indexOf(old);if(i>=0){URL.revokeObjectURL(old.url);st.list[i]=item(f)}draw()}
      else add([f]);
    }
  };
  return st;
}
// The cover of a video = one frame of it (a plain dark picture if this phone cannot read one)
function videoCover(url){
  return new Promise(res=>{
    const v=document.createElement("video");let done=false;
    const finish=()=>{
      if(done)return;done=true;clearTimeout(tm);
      const w=v.videoWidth||720,h=v.videoHeight||1280,k=Math.min(1,1080/Math.max(w,h)),c=document.createElement("canvas");
      c.width=Math.round(w*k);c.height=Math.round(h*k);
      const g=c.getContext("2d");g.fillStyle="#141414";g.fillRect(0,0,c.width,c.height);
      try{if(v.videoWidth)g.drawImage(v,0,0,c.width,c.height)}catch{}
      v.pause();v.removeAttribute("src");v.load();
      c.toBlob(res,"image/jpeg",.82);
    };
    const tm=setTimeout(finish,6000);
    v.muted=true;v.playsInline=true;v.preload="auto";
    v.onloadeddata=()=>{const at=Math.min(.3,(v.duration||1)/2);v.onseeked=()=>setTimeout(finish,60);try{v.currentTime=at}catch{finish()}};
    v.onerror=finish;
    v.src=url;v.load();
    const r=v.play();if(r&&r.then)r.then(()=>v.pause()).catch(()=>{});
  });
}

function newPost(){
  const s=$("sheet");if(!s)return;
  s.classList.remove("hidden");
  s.innerHTML=`<div>
    <b style="font-size:16px">New Post</b>
    <textarea id="npT" rows="3" placeholder="What's on your mind?" maxlength="600" style="margin-top:8px"></textarea>
    ${multiPicker("npP")}
    ${placePicker("npL")}
    <label style="display:flex;align-items:center;gap:10px;margin-top:12px;font-weight:700;font-size:14px;cursor:pointer"><input type="checkbox" id="npOff" style="width:20px;height:20px;margin:0;flex:none;accent-color:#e8c36a"><span>Turn off comments</span></label>
    <div class="err" id="npE"></div>
    <button class="btn" id="npS" style="margin-top:8px">Publish</button>
    <button id="npC">Cancel</button>
  </div>`;
  s.onclick=e=>{if(e.target===s)s.classList.add("hidden")};
  $("npC").onclick=()=>s.classList.add("hidden");
  const pick=bindMulti("npP"),loc=bindPlace("npL");
  $("npS").onclick=async()=>{
    const text=($("npT")?$("npT").value:"").trim();
    const list=pick.list.slice(),btn=$("npS"),err=$("npE");
    if(!text&&!list.length){if(err)err.textContent="Write something or pick an image.";return}
    btn.disabled=true;pick.busy=true;
    if(err)err.textContent="";
    const several=list.length>1||list.some(x=>x.video);
    // closed or opened again while sending = stop, nothing is published
    const gone=()=>!document.body.contains(btn)||s.classList.contains("hidden");
    const send=async(body,type)=>{
      const up=await api("/api/upload",{method:"POST",raw:true,headers:{"Content-Type":type},body});
      // a server that is not updated yet would keep only the first photo
      if(several&&!up.multi)throw new Error("Several photos and videos are not switched on yet. Please try again later.");
      return up.key;
    };
    try{
      const off=$("npOff").checked;
      // a server that is not updated yet would publish with the comments open
      if(off)await post("/api/post/0/comments",{off}).catch(()=>{throw new Error("Locking comments is not switched on yet. Please try again later.")});
      for(let i=0;i<list.length;i++){
        const x=list[i];
        if(gone())return;
        if(list.length>1)btn.textContent=(i+1)+"/"+list.length;
        if(x.video){
          if(!x.cover)x.cover=await send(await videoCover(x.url),"image/jpeg");
          if(!x.key)x.key=await send(x.file,x.file.type||"video/mp4");
        }else if(!x.key){
          const small=await shrink(x.file,1280);
          x.key=await send(small,small.type||x.file.type||"image/jpeg");
        }
      }
      if(gone())return;
      const body={text,place:loc.place||undefined,no_comments:off||undefined};
      if(several)body.media=list.map(x=>x.video?{k:x.key,p:x.cover}:{k:x.key});
      else body.image=list.length?list[0].key:null;
      const res=await post("/api/post",body);
      s.classList.add("hidden");
      pick.clear();
      toast(res.held?"Sent to the admin for review":"Post published");
      go("home",undefined,"fresh");
    }catch(e){
      if(err)err.textContent=e.message;
      btn.textContent="Publish";btn.disabled=false;pick.busy=false;
    }
  };
}

function newStory(){
  const s=$("sheet");if(!s)return;
  s.classList.remove("hidden");
  s.innerHTML=`<div>
    <b style="font-size:16px">New Story (24h)</b>
    <input id="nsT" placeholder="Story text (optional)" maxlength="200" style="margin-top:8px">
    ${photoPicker("nsP")}
    <div id="nsCF"></div>
    <div class="err" id="nsE"></div>
    <button class="btn" id="nsS" style="margin-top:8px">Share Story</button>
    <button id="nsC">Cancel</button>
  </div>`;
  s.onclick=e=>{if(e.target===s)s.classList.add("hidden")};
  $("nsC").onclick=()=>s.classList.add("hidden");
  const pick=bindPicker("nsP");
  if(typeof closeSwitch==="function")closeSwitch($("nsCF"));
  $("nsS").onclick=async()=>{
    const text=($("nsT")?$("nsT").value:"").trim();
    const file=pick.file;
    if(!text&&!file){if($("nsE"))$("nsE").textContent="Add text or an image.";return}
    $("nsS").disabled=true;
    if($("nsE"))$("nsE").textContent="";
    try{
      let image_key=null;
      if(file){
        const small=await shrink(file,1280);
        const up=await api("/api/upload",{method:"POST",raw:true,headers:{"Content-Type":small.type||file.type||"image/jpeg"},body:small});
        image_key=up.key||null;
      }
      const close=$("nsCF")&&$("nsCF").dataset.on?1:0;
      const res=await post("/api/story",{text,image:image_key,close});
      s.classList.add("hidden");
      toast(res.held?"Sent to the admin for review":res.close?"Story shared with close friends":"Story shared");
      go("home",undefined,"fresh");
    }catch(e){
      if($("nsE"))$("nsE").textContent=e.message;
      $("nsS").disabled=false;
    }
  };
}

/* ================= Full-screen feed (one post fills the screen, buttons on the right) ================= */
function reelCss(){
  const h=document.querySelector(".hdr");
  document.documentElement.style.setProperty("--hdrH",(h?Math.round(h.getBoundingClientRect().height):64)+"px");
  if(document.getElementById("reelCss"))return;
  const st=document.createElement("style");st.id="reelCss";
  st.textContent=`
  html.rf-on .hdr,html.rf-on nav{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
  html.rf-on .hdr{background:rgba(6,6,6,.97)!important}
  html.rf-on nav{background:rgba(10,9,6,.97)!important}
  html.rf-on[data-theme="light"] .hdr,html.rf-on[data-theme="light"] nav{background:rgba(255,255,255,.97)!important}
  .rf{margin:0 -6px}
  .rf-it{position:relative;contain:layout paint;height:calc(100dvh - var(--hdrH,64px) - 26px);min-height:330px;max-height:980px;overflow:hidden;background:#000;color:#fff;margin:0 0 16px;border-radius:22px;border:1px solid rgba(232,199,101,.22);user-select:none;-webkit-user-select:none}
  @media (min-width:600px){.rf-it{margin:0 12px 18px}}
  .rf-bg{position:absolute;inset:0;width:100%;height:100%;opacity:.5;display:block}
  .rf-img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;display:block}
  .rf-txtbg{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:80px 76px 120px 26px;background:radial-gradient(120% 80% at 20% 10%,#3a2c0c 0%,#120d04 55%,#000 100%);font-size:clamp(20px,6vw,30px);font-weight:800;line-height:1.3;text-align:center;white-space:pre-wrap;overflow-wrap:anywhere}
  .rf-rshade{position:absolute;right:0;top:35%;bottom:0;width:120px;background:linear-gradient(270deg,rgba(0,0,0,.42),rgba(0,0,0,0));pointer-events:none}
  .rf-shade{position:absolute;left:0;right:0;bottom:0;height:52%;background:linear-gradient(180deg,rgba(0,0,0,0),rgba(0,0,0,.35) 40%,rgba(0,0,0,.82));pointer-events:none}
  .rf-tshade{position:absolute;left:0;right:0;top:0;height:120px;background:linear-gradient(180deg,rgba(0,0,0,.6),rgba(0,0,0,0));pointer-events:none}
  .rf-top{position:absolute;top:12px;left:12px;right:10px;display:flex;align-items:center;gap:8px;z-index:3}
  .rf-top .sp{flex:1}
  .rf-more{width:36px;height:36px;flex:0 0 36px;border-radius:50%;border:0;background:rgba(0,0,0,.42);color:#fff;font-size:22px;line-height:1}
  .rf-rail{position:absolute;right:6px;bottom:calc(92px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;align-items:center;gap:14px;z-index:3}
  .rf-btn{width:58px;border:0;background:none;color:#fff;display:flex;flex-direction:column;align-items:center;gap:2px;padding:0;font-size:12.5px;font-weight:700;letter-spacing:.2px;line-height:1.2;text-shadow:0 1px 3px rgba(0,0,0,.85),0 0 8px rgba(0,0,0,.5);-webkit-tap-highlight-color:transparent;cursor:pointer}
  .rf-btn svg{width:34px;height:34px;stroke:rgba(0,0,0,.45);stroke-width:.7;paint-order:stroke;transition:transform .15s ease}
  .rf-btn:active svg{transform:scale(.84)}
  .rf-btn.on{color:#ffc93c}
  .rf-btn.on svg{stroke:rgba(90,60,0,.5)}
  .rf-btn.on span{color:#ffd76a}
  .rf-btn.pop svg{animation:rfPop .5s cubic-bezier(.2,1.7,.4,1)}
  @keyframes rfPop{0%{transform:scale(.35)}55%{transform:scale(1.28)}100%{transform:scale(1)}}
  .rf-it.short .rf-rail{gap:9px;bottom:calc(82px + env(safe-area-inset-bottom,0px))}
  .rf-it.short .rf-btn svg{width:29px;height:29px}
  .rf-it.short .rf-btn{font-size:11.5px}
  .rf-it.short .rf-info{bottom:calc(84px + env(safe-area-inset-bottom,0px))}
  .rf-it.short .rf-cap{-webkit-line-clamp:2}
  .rf-info{position:absolute;left:14px;right:78px;bottom:calc(96px + env(safe-area-inset-bottom,0px));z-index:3;text-shadow:0 1px 4px rgba(0,0,0,.7)}
  .rf-who{display:flex;align-items:center;gap:10px;cursor:pointer;min-width:0;text-shadow:0 1px 4px rgba(0,0,0,.7)}
  .rf-who .rf-nm{display:flex;flex-direction:column;min-width:0;line-height:1.2}
  .rf-who .rf-name{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .rf-av{display:inline-flex;border-radius:50%;padding:2px;background:linear-gradient(135deg,#f3d77e,#b8860b)}
  .rf-av .avw{border:2px solid #000}
  .rf-name{font-weight:800;font-size:15px;color:#fff}
  .rf-name .gold{color:#f1d27a}
  .rf-time{color:rgba(255,255,255,.78);font-size:12.5px;font-weight:600}
  .rf-cap{font-size:14.5px;line-height:1.45;white-space:pre-wrap;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;cursor:pointer}
  .rf-cap.open{-webkit-line-clamp:unset;display:block;max-height:30vh;overflow-y:auto}
  .rf-cap .tag{color:#f1d27a;font-weight:700;cursor:pointer}
  .rf-heart{position:absolute;left:50%;top:45%;width:110px;height:110px;margin:-55px 0 0 -55px;color:#ffc93c;z-index:4;pointer-events:none;animation:rfHeart .9s ease-out forwards;filter:drop-shadow(0 0 18px rgba(255,190,50,.55)) drop-shadow(0 6px 18px rgba(0,0,0,.5))}
  @keyframes rfHeart{0%{transform:scale(.3);opacity:0}25%{transform:scale(1.15);opacity:1}55%{transform:scale(.95);opacity:1}100%{transform:scale(1.3) translateY(-40px);opacity:0}}
  .rf-ad{background:rgba(0,0,0,.45);border:1px solid rgba(232,199,101,.6);color:#f1d27a;border-radius:99px;padding:3px 10px;font-size:11px;font-weight:800}
  .rf-it.rf-text{height:auto!important;min-height:0;max-height:none;padding:14px 14px 10px;background:linear-gradient(160deg,#1c160a 0%,#0d0b07 60%,#080706 100%);border-color:rgba(232,199,101,.3)}
  .rft-top{display:flex;align-items:center;gap:8px}
  .rft-top .sp{flex:1}
  .rft-top .rf-who{text-shadow:none}
  .rft-body{margin:12px 2px 6px;font-size:15.5px;line-height:1.55;white-space:pre-wrap;overflow-wrap:anywhere;color:#f4efe2}
  .rft-body.mid{font-size:18px;font-weight:600}
  .rft-body.big{font-size:23px;font-weight:800;line-height:1.35;padding:10px 0}
  .rft-body .tag{color:#f1d27a;font-weight:700;cursor:pointer}
  .rft-acts{display:flex;align-items:center;gap:20px;margin-top:8px;padding-top:10px;border-top:1px solid rgba(232,199,101,.14)}
  .rft-acts .rf-btn{width:auto;flex-direction:row;gap:6px;font-size:14px;text-shadow:none}
  .rft-acts .rf-btn svg{width:25px;height:25px;stroke:none}
  .rft-acts [data-s] span:empty,.rft-acts [data-sv] span{display:none}
  .rft-acts [data-sv]{margin-left:auto}
  /* finger held on a picture: everything drawn over it fades away, and comes back when the finger lifts */
  .rf-it:not(.rf-text){-webkit-touch-callout:none}
  /* iPhone lifts a long-pressed picture and draws it stretched over the whole post: keep the finger off the picture itself */
  .rf-it .rf-img,.rf-it .mc .mc-s>img{pointer-events:none;-webkit-touch-callout:none;-webkit-user-drag:none;-webkit-user-select:none;user-select:none}
  .rf-top,.rf-rail,.rf-info,.rf-tshade,.rf-shade,.rf-rshade,.sv>[data-x]{transition:opacity .18s ease}
  .rf-it.hold .rf-top,.rf-it.hold .rf-rail,.rf-it.hold .rf-info,.rf-it.hold .rf-tshade,.rf-it.hold .rf-shade,.rf-it.hold .rf-rshade,.sv:has(.rf-it.hold)>[data-x]{opacity:0;pointer-events:none}
  .rf-cm{min-height:70px}
  .rf-cm .cm-row.seen{border-radius:10px;animation:cmSeen 3.2s ease-out}
  @keyframes cmSeen{0%,55%{background:rgba(212,175,55,.32)}100%{background:transparent}}
  .rf-btn.seen svg{color:#eeb003}
  .rf-cm .cm-row{padding:9px 2px!important;border-bottom:1px solid rgba(255,255,255,.06);font-size:14.5px}
  .rf-cm #cmMentions{position:static!important;max-height:170px!important;margin:0 0 8px!important}
  .rf-cm .row input{flex:1;min-width:0}
  .rf-cm .row .btn{flex:0 0 auto;width:auto;padding:0 22px}
  .rf-cm-empty{text-align:center;color:var(--mut);font-size:13.5px;padding:14px 0 16px}
  /* picture posts: glass name pill on top, glass action bar at the bottom */
  .rf-glass,.rf-top>.rf-who{background:rgba(120,116,108,.3);border:1px solid rgba(255,255,255,.22);box-shadow:0 6px 20px rgba(0,0,0,.18);-webkit-backdrop-filter:blur(16px) saturate(1.3);backdrop-filter:blur(16px) saturate(1.3)}
  .rf-top{direction:ltr}
  .rf-pill{display:flex;align-items:center;gap:10px;min-width:0;max-width:100%;border-radius:18px;padding:7px 8px}
  .rf-pill .rf-who{gap:9px;padding-right:3px}
  .rf-pill .rf-av,.rf-top>.rf-who .rf-av{padding:0;background:none}
  .rf-pill .rf-av .avw,.rf-top>.rf-who .rf-av .avw{border:0}
  .rf-pill .rf-time{font-size:11.5px}
  .rf-top>.rf-who{border-radius:18px;padding:7px 16px 7px 8px}
  .rf-fol{flex:0 0 auto;border:0;background:rgba(255,255,255,.18);color:#fff;border-radius:99px;padding:9px 14px;font-size:13.5px;font-weight:700;line-height:1.1;cursor:pointer;white-space:nowrap}
  .rf-fol[hidden]{display:none}
  .rf-bot{position:absolute;left:12px;right:12px;bottom:calc(76px + env(safe-area-inset-bottom,0px));z-index:3;display:flex;flex-direction:column;gap:9px;pointer-events:none;transition:opacity .18s ease}
  .rf-bot>*{pointer-events:auto}
  .rf-bot .rf-info{position:static;padding:0 4px}
  .rf-bar{direction:ltr;align-self:center;width:max-content;max-width:100%;display:flex;align-items:center;justify-content:center;gap:clamp(8px,4vw,22px);border-radius:99px;padding:3px 18px}
  .rf-bar .rf-btn{width:auto;min-width:30px;min-height:42px;flex:0 0 auto;flex-direction:row;justify-content:center;gap:7px;padding:0;font-size:15px;font-weight:600;text-shadow:none}
  .rf-bar .rf-btn svg{width:25px;height:25px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}
  .rf-bar .rf-btn.on svg{fill:currentColor;stroke:currentColor}
  .rf-bar [data-s] span:empty,.rf-bar [data-sv] span{display:none}
  .rf-bar [data-m] svg{fill:currentColor;stroke:none}
  .rf-it.short .rf-bot{bottom:calc(68px + env(safe-area-inset-bottom,0px));gap:6px}
  .rf-it.hold .rf-bot{opacity:0}
  .rf-it.hold .rf-bot>*{pointer-events:none}
  /* tall pictures fill the screen; holding a finger on one shows all of it */
  .rf-img.rf-cover,.rf-it .mc .mc-s.rf-cover>img,.rf-it .mc .mc-s.rf-cover>video{object-fit:cover}
  .rf-it.hold .rf-img.rf-cover,.rf-it.hold .mc .mc-s.rf-cover>img,.rf-it.hold .mc .mc-s.rf-cover>video{object-fit:contain}
  .rf-it .mc-dots{bottom:calc(80px + env(safe-area-inset-bottom,0px))!important}
  .rf-it .mc:not(.one)~.rf-bot{bottom:calc(92px + env(safe-area-inset-bottom,0px))}
  .sv .rf-it .mc:not(.one)~.rf-bot{bottom:calc(18px + env(safe-area-inset-bottom,0px))!important}
  .rf-it .mc-n,.rf-it .mc-snd{top:74px!important}
  .sv .rf-it .mc-dots{bottom:calc(6px + env(safe-area-inset-bottom,0px))!important}
  @media (max-width:599px){
    /* like Reels: every post fills the screen and one swipe moves exactly one post.
       :has() = only while posts are really on screen, so other pages are never pulled by the snap */
    html.rf-on:not(.rf-nosnap):has(#feed .rf-it){scroll-snap-type:y mandatory}
    /* the black strip under a post keeps the next one from peeking below Safari's address bar */
    .rf .rf-it{margin:0 -6px 90px;box-shadow:0 90px 0 #000;border:0;border-radius:0;scroll-snap-align:start;scroll-snap-stop:always}
    .rf .rf-it:not(.rf-text){height:100dvh;max-height:none}
    /* a text post gets a screen of its own too, its card in the middle; a very long one scrolls inside */
    .rf .rf-it.rf-text{height:100dvh!important;display:flex;flex-direction:column;overflow-y:auto;padding:calc(64px + env(safe-area-inset-top,0px)) 14px calc(96px + env(safe-area-inset-bottom,0px))}
    .rf .rf-it.rf-text>*{flex:0 0 auto}
    .rf .rf-it.rf-text>:first-child{margin-top:auto}
    .rf .rf-it.rf-text>:last-child{margin-bottom:auto}
    /* the first post sits under the stories: opening Home rests at the very top, not on that post */
    .rf .rf-it:first-child{scroll-snap-align:none;scroll-snap-stop:normal}
    .rf .rf-it.rf-text:first-child{padding-top:14px}
    /* the large margin makes this resting point the top of the page, however tall the rows above the posts are */
    html.rf-on #view::before{content:"";display:block;height:1px;margin-bottom:-1px;scroll-snap-align:start;scroll-margin-top:100vh}
    html.rf-on .hdr{transition:opacity .2s ease}
    html.rf-on.rf-full .hdr{opacity:0;pointer-events:none}
    html.rf-full .rf .rf-top{top:calc(12px + env(safe-area-inset-top,0px))}
    html.rf-full .rf .rf-it .mc-n,html.rf-full .rf .rf-it .mc-snd{top:calc(74px + env(safe-area-inset-top,0px))!important}
  }
  `;
  document.head.appendChild(st);
}
const RF_IC={
  heart:'<path d="M12 21.1c-.3 0-.6-.1-.8-.3C7 17.5 2.4 13.8 2.4 9.1c0-3 2.4-5.3 5.3-5.3 1.8 0 3.3.9 4.3 2.3 1-1.4 2.5-2.3 4.3-2.3 2.9 0 5.3 2.3 5.3 5.3 0 4.7-4.6 8.4-8.8 11.7-.2.2-.5.3-.8.3z"/>',
  chat:'<path d="M12 2.9C6.7 2.9 2.5 6.5 2.5 11c0 2.4 1.2 4.6 3.2 6.1-.2 1.4-.8 2.6-1.9 3.7 2.2-.1 4.1-.8 5.5-1.9.9.2 1.8.3 2.7.3 5.3 0 9.5-3.6 9.5-8.2S17.3 2.9 12 2.9z"/><circle cx="7.9" cy="11" r="1.3" fill="rgba(0,0,0,.5)"/><circle cx="12" cy="11" r="1.3" fill="rgba(0,0,0,.5)"/><circle cx="16.1" cy="11" r="1.3" fill="rgba(0,0,0,.5)"/>',
  share:'<path d="M13.3 4.5c0-.8.9-1.2 1.5-.7l7 6.4c.4.4.4 1.1 0 1.5l-7 6.4c-.6.5-1.5.1-1.5-.7v-3.2c-4.5 0-7.7 1.4-10.2 4.7-.3.4-1 .1-.9-.4 1.2-5.3 4.5-9.4 11.1-10.3z"/>',
  save:'<path d="M6.2 2.7h11.6c.8 0 1.5.7 1.5 1.5v16.5c0 .7-.8 1.1-1.3.7L12 17.6l-6 3.8c-.5.4-1.3 0-1.3-.7V4.2c0-.8.7-1.5 1.5-1.5z"/>'
};
const rfIcon=n=>`<svg viewBox="0 0 24 24" fill="currentColor">${RF_IC[n]}</svg>`;
/* thin outline drawings, for the glass bar on a picture post */
const RF_LINE={
  heart:RF_IC.heart,
  chat:'<path d="M12 3.2c-5.1 0-9 3.5-9 8 0 2.2.9 4.2 2.6 5.7L4.8 21l4.6-1.9c.8.2 1.7.3 2.6.3 5.1 0 9-3.6 9-8.2s-3.9-8-9-8z"/>',
  share:'<path d="M21 3.5L2.8 10.2l7.4 3.4 3.5 7.6z"/><path d="M10.2 13.6L21 3.5"/>',
  save:'<path d="M6.2 3h11.6c.6 0 1 .4 1 1v16.6L12 16.2l-6.8 4.4V4c0-.6.4-1 1-1z"/>',
  more:'<circle cx="5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="19" cy="12" r="1.9"/>'
};
const rfLine=n=>`<svg viewBox="0 0 24 24">${RF_LINE[n]}</svg>`;
function rfCaption(t){
  return esc(t||"").replace(/(^|\s)#([\p{L}\p{N}_]+)/gu,'$1<span class="tag" data-ht="$2">#$2</span>').replace(/(^|\s)@([A-Za-z0-9_]{3,20})/g,'$1<span class="tag" data-mn="$2">@$2</span>');
}
/* Who I follow, for the Follow button on a post. Read again each time Home opens. */
let rfFol=null;
function rfFollowing(){
  if(!rfFol)rfFol=api("/api/following/"+encodeURIComponent(me.id)).then(r=>new Set((r.users||[]).map(u=>+u.id))).catch(()=>{rfFol=null;return null});
  return rfFol;
}
function rfFollowBtn(b,p){
  const uid=+p.uid;
  rfFollowing().then(s=>{if(s&&!s.has(uid))b.hidden=false});
  b.onclick=async e=>{
    e.stopPropagation();b.disabled=true;
    try{
      // the follow address also un-follows, so check first that I do not follow this person already
      const u=await api("/api/user/"+encodeURIComponent(p.username));
      const r=u.is_following?{following:true}:u.requested?{requested:true}:await post("/api/follow/"+uid);
      const s=await rfFollowing();
      if(r.following){
        if(s)s.add(uid);
        document.querySelectorAll('.rf-fol[data-fol="'+uid+'"]').forEach(x=>x.hidden=true);
        toast("You follow @"+p.username);
      }else if(r.requested){b.textContent="Requested";return}
    }catch(err){toast(err.message)}
    b.disabled=false;
  };
}
/* The top bar of the app fades away while a picture post covers the screen */
(function(){
  let waiting=false;
  const check=()=>{
    waiting=false;
    const full=[...document.querySelectorAll("#feed .rf-it")].some(x=>{const r=x.getBoundingClientRect();return r.top<=30&&r.bottom>=window.innerHeight*.6});
    document.documentElement.classList.toggle("rf-full",full);
  };
  window.addEventListener("scroll",()=>{if(!waiting){waiting=true;requestAnimationFrame(check)}},{passive:true});
})();
function reelCard(p,refresh){
  if(p.place)placeCss();
  const d=document.createElement("article");d.className="rf-it";
  if(p.id!=null&&!p.sponsored)d.dataset.pid=p.id;
  const img=p.image_key?`${API}/img/${esc(p.image_key)}?w=1080`:"";
  const fmt=n=>{n=+n||0;return n>=1e6?(n/1e6).toFixed(1).replace(/\.0$/,"")+"M":n>=1e4?Math.round(n/1e3)+"K":n>=1e3?(n/1e3).toFixed(1).replace(/\.0$/,"")+"K":String(n)};
  const whoHTML=`<div class="rf-who" data-u><span class="rf-av">${av(p.username,p.av,p.image_key?34:40)}</span><span class="rf-nm"><span class="rf-name">${nm(p.username,p.verified)}</span><span class="rf-time">${ago(p.created_at)}${p.sponsored?" &middot; Sponsored":""}${p.place?` &middot; <span class="rf-plc">${PP_IC.pin}<span translate="no">${esc(p.place)}</span></span>`:""}</span></span></div>`;
  // on a picture the pill holds the name only (and the place, when there is one), not the time
  const pillWho=img?whoHTML.replace(/<span class="rf-time">.*<\/span><\/span><\/div>$/,(p.sponsored||p.place?`<span class="rf-time">${p.sponsored?"Sponsored":""}${p.sponsored&&p.place?" &middot; ":""}${p.place?`<span class="rf-plc">${PP_IC.pin}<span translate="no">${esc(p.place)}</span></span>`:""}</span>`:"")+"</span></div>"):whoHTML;
  const railHTML=`<button type="button" class="rf-btn like${p.liked?" on":""}" data-l aria-label="Like">${rfIcon("heart")}<span>${fmt(p.likes)}</span></button>
      <button type="button" class="rf-btn" data-c aria-label="Comments">${rfIcon("chat")}<span>${fmt(p.comments)}</span></button>
      <button type="button" class="rf-btn" data-s aria-label="Share">${rfIcon("share")}<span>${p.shares?fmt(p.shares):""}</span></button>
      <button type="button" class="rf-btn save-post-btn${p.saved?" on":""}" data-sv aria-label="Save">${rfIcon("save")}<span>${p.saved?"Saved":"Save"}</span></button>`;
  const barHTML=`<button type="button" class="rf-btn like${p.liked?" on":""}" data-l aria-label="Like">${rfLine("heart")}<span>${fmt(p.likes)}</span></button>
      <button type="button" class="rf-btn" data-c aria-label="Comments">${rfLine("chat")}<span>${fmt(p.comments)}</span></button>
      <button type="button" class="rf-btn save-post-btn${p.saved?" on":""}" data-sv aria-label="Save">${rfLine("save")}<span>${p.saved?"Saved":"Save"}</span></button>
      <button type="button" class="rf-btn" data-s aria-label="Share">${rfLine("share")}<span>${p.shares?fmt(p.shares):""}</span></button>
      <button type="button" class="rf-btn" data-m aria-label="More">${rfLine("more")}</button>`;
  if(!img){
    // A text post is a text card (its height follows the text), not a full-screen picture
    d.classList.add("rf-text");
    const L=String(p.text||"").length;
    d.innerHTML=`<div class="rft-top">${whoHTML}<span class="sp"></span><button type="button" class="rf-more" data-m aria-label="More">&#8943;</button></div>
      <div class="rft-body ${L<70?"big":L<180?"mid":""}" translate="no">${rfCaption(p.text)}</div>
      <div class="rft-acts">${railHTML}</div>`;
  }else
  d.innerHTML=(TVM.rich(p)?"":`<canvas class="rf-bg" width="18" height="24"></canvas><img class="rf-img" src="${img}" alt="" loading="lazy" decoding="async">`)+
    `<div class="rf-tshade"></div><div class="rf-shade"></div>
    <div class="rf-top">
      <div class="rf-pill rf-glass">${pillWho}${me&&p.uid&&+p.uid!==+me.id&&!p.sponsored?`<button type="button" class="rf-fol" data-fol="${+p.uid}" hidden>+ Follow</button>`:""}</div>
    </div>
    <div class="rf-bot">
      <div class="rf-bar rf-glass">${barHTML}</div>
      ${p.text?`<div class="rf-info"><div class="rf-cap">${rfCaption(p.text)}</div></div>`:""}
    </div>`;
  if(img&&TVM.rich(p)){
    const mc=TVM.view(TVM.items(p),API);d.prepend(mc);
    if(mc.seek)d.querySelector(".rf-bot").prepend(mc.seek); // play / pause and the video bar
  }
  // a tall picture or video is shown edge to edge; a square or wide one is shown whole
  const fill=(el,w,h,on)=>{if(w&&h/w>=1.3)on.classList.add("rf-cover")};
  d.querySelectorAll(".rf-img,.mc-s>img,.mc-s>video").forEach(el=>{
    const video=el.tagName==="VIDEO",on=el.classList.contains("rf-img")?el:el.parentElement;
    const check=()=>fill(el,video?el.videoWidth:el.naturalWidth,video?el.videoHeight:el.naturalHeight,on);
    el.addEventListener(video?"loadedmetadata":"load",check);check();
  });
  const fol=d.querySelector("[data-fol]");if(fol)rfFollowBtn(fol,p);
  const $q=sel=>d.querySelector(sel);
  const mainImg=$q(".rf-img"),cv=$q(".rf-bg");
  if(mainImg&&cv){
    const paintBg=()=>{try{cv.getContext("2d").drawImage(mainImg,0,0,cv.width,cv.height)}catch{}};
    if(mainImg.complete&&mainImg.naturalWidth)paintBg();else mainImg.addEventListener("load",paintBg,{once:true});
  }
  $q("[data-u]").onclick=()=>go("user",p.username);
  d.querySelectorAll("[data-mn]").forEach(x=>x.onclick=e=>{e.stopPropagation();go("user",x.dataset.mn)});
  const cap=$q(".rf-cap");if(cap)cap.onclick=()=>cap.classList.toggle("open");
  const pop=b=>{b.classList.remove("pop");void b.offsetWidth;b.classList.add("pop")};
  const paintLike=()=>{const b=$q("[data-l]");b.classList.toggle("on",!!p.liked);b.querySelector("span").textContent=fmt(p.likes);if(p.liked)pop(b)};
  const toggleLike=async()=>{
    p.liked=!p.liked;p.likes=Math.max(0,(p.likes||0)+(p.liked?1:-1));paintLike();
    try{await post("/api/like/"+p.id)}catch{p.liked=!p.liked;p.likes=Math.max(0,(p.likes||0)+(p.liked?1:-1));paintLike()}
  };
  $q("[data-l]").onclick=toggleLike;
  d.showLike=()=>{const b=$q("[data-l]");b.classList.add("seen");pop(b);setTimeout(()=>b.classList.remove("seen"),2600)};
  // hold on the picture = hide the buttons and writing over it, so the picture can be read
  if(img)holdToHide(d,d,"button,.rf-who,.rf-cap,.rf-bar,.tag,.mc-seek");
  // double tap on the picture = like
  let lastTap=0;
  d.addEventListener("click",e=>{
    if(e.target.closest("button,.rf-who,.rf-cap,.rf-bar,.tag,.mc-seek"))return;
    if(d.justHeld&&d.justHeld()){lastTap=0;return}
    const t=Date.now();
    if(t-lastTap<320){
      lastTap=0;
      const h=document.createElement("div");h.className="rf-heart";h.innerHTML=`<svg viewBox="0 0 24 24" width="110" height="110" fill="currentColor">${RF_IC.heart}</svg>`;
      d.appendChild(h);setTimeout(()=>h.remove(),950);
      if(!p.liked)toggleLike();
    }else lastTap=t;
  });
  // at = a comment from the bell: scroll to it and light it up
  const openComments=at=>{
    const s=$("sheet");if(!s)return;
    s.classList.remove("hidden");
    s.innerHTML=`<div><div class="row" style="margin-bottom:6px"><b style="font-size:16px">Comments</b><span class="sp"></span><span role="button" tabindex="0" id="rfCmX" aria-label="Close" style="cursor:pointer;font-size:20px;padding:2px 8px;color:var(--fg)">&#10005;</span></div><div class="rf-cm"></div></div>`;
    const close=()=>s.classList.add("hidden");
    s.onclick=e=>{if(e.target===s)close()};
    $("rfCmX").onclick=close;
    const box=s.querySelector(".rf-cm");
    // Comments list on top, the box to write in at the bottom; "No comments yet" when empty.
    const show=async()=>{
      await comments(p.id,box,again);
      const rows=box.querySelectorAll(".cm-row").length;
      if(!rows&&box.querySelector("input")&&!box.querySelector(".cm-off")){const e=document.createElement("div");e.className="rf-cm-empty";e.textContent="No comments yet. Be the first!";box.prepend(e)}
      p.comments=rows;const b=$q("[data-c] span");if(b)b.textContent=fmt(rows);
      const inp=box.querySelector("input");
      if(inp)inp.onkeydown=e=>{if(e.key==="Enter"){e.preventDefault();const sb=box.querySelector(".btn");if(sb)sb.click()}};
    };
    const again=()=>{show()};
    show().then(()=>{
      if(!at)return;
      const mine=[...box.querySelectorAll(".cm-row")].filter(r=>r.querySelector("[data-cu]").dataset.cu===at.actor);
      const row=mine.find(r=>r.dataset.ct===String(at.created_at));
      if(row){row.classList.add("seen");row.scrollIntoView({block:"center"})}
    });
  };
  d.openComments=openComments;
  $q("[data-c]").onclick=()=>openComments();
  $q("[data-s]").onclick=()=>sharePostToUserSheet(p,()=>{const s=$q("[data-s] span");if(s)s.textContent=p.shares?fmt(p.shares):""});
  $q("[data-m]").onclick=()=>menu(p,refresh);
  $q("[data-sv]").onclick=async()=>{
    const b=$q("[data-sv]");b.disabled=true;
    try{
      const r=await post("/api/post/"+encodeURIComponent(p.id)+"/save");
      p.saved=r&&r.saved?1:0;
      if(typeof syncLocalSavedPost==="function")syncLocalSavedPost(p,!!p.saved);
      toast(p.saved?"Saved":"Removed from Saved");
    }catch(e){toast(e.message||"Could not save")}
    b.classList.toggle("on",!!p.saved);b.querySelector("span").textContent=p.saved?"Saved":"Save";if(p.saved)pop(b);b.disabled=false;
  };
  return d;
}
window.reelCard=reelCard;

/* Adds class "hold" to el while a finger rests on it. A swipe (scrolling the feed) does not count. */
function holdToHide(el,target,skip){
  let t=0,x=0,y=0,upAt=0;
  const end=()=>{clearTimeout(t);if(el.classList.contains("hold")){el.classList.remove("hold");upAt=Date.now()}};
  target.addEventListener("pointerdown",e=>{
    if(!e.isPrimary||e.button>0||e.target.closest(skip))return;
    end();upAt=0;x=e.clientX;y=e.clientY;
    t=setTimeout(()=>el.classList.add("hold"),250);
  });
  target.addEventListener("pointermove",e=>{if(!el.classList.contains("hold")&&Math.hypot(e.clientX-x,e.clientY-y)>10)clearTimeout(t)});
  ["pointerup","pointercancel","pointerleave"].forEach(n=>target.addEventListener(n,end));
  target.addEventListener("contextmenu",e=>{if(!e.target.closest(skip))e.preventDefault()});
  el.justHeld=()=>Date.now()-upAt<400;
}

/* A post opened from a profile grid also opens full screen */
function openPostModal(p,refresh){
  reelCss();
  const o=document.createElement("div");o.className="sv";o.style.background="#000";
  o.innerHTML=`<button type="button" class="rf-more" data-x aria-label="Close" style="position:absolute;top:calc(12px + env(safe-area-inset-top,0px));right:12px;z-index:5;font-size:17px">&#10005;</button>`;
  const it=reelCard(p,()=>{o.remove();if(refresh)refresh()});
  if(it.classList.contains("rf-text")){
    o.style.justifyContent="center";o.style.padding="64px 14px 24px";o.style.overflowY="auto";
    o.appendChild(it);document.body.appendChild(o);
    const xb=o.querySelector("[data-x]");xb.style.right="12px";xb.onclick=()=>{o.remove();if(refresh)refresh()};
    return it;
  }
  it.style.height="100dvh";it.style.maxHeight="none";it.style.margin="0";it.style.borderRadius="0";it.style.border="0";
  it.querySelector(".rf-top").style.top="calc(12px + env(safe-area-inset-top,0px))";
  it.querySelector(".rf-bot").style.bottom="max(8px, calc(env(safe-area-inset-bottom,0px) - 10px))";
  o.appendChild(it);
  document.body.appendChild(o);
  o.querySelector("[data-x]").onclick=()=>{o.remove();if(refresh)refresh()};
  return it;
}
window.openPostModal=openPostModal;

/* The LIVE strip and the For You / Following tabs sit above the first post.
   Make the first post fill only the space left, so its buttons stay above the bottom bar. */
function fitFirstReel(){
  const f=document.getElementById("feed"),hdr=document.querySelector(".hdr");
  if(!f)return;
  const fit=()=>{
    const first=f.querySelector(".rf-it");if(!first||!document.body.contains(f))return;
    // on a computer a text post is only as tall as its text
    const text=first.classList.contains("rf-text");
    if(text&&window.innerWidth>=600){first.style.height="";return}
    const sy=window.scrollY||0;
    const hb=hdr?Math.round(hdr.getBoundingClientRect().height):64;
    document.documentElement.style.setProperty("--hdrH",hb+"px");
    const above=Math.max(0,Math.round(f.getBoundingClientRect().top+sy-hb));
    // on a phone the first picture reaches the bottom edge of the screen
    const gap=window.innerWidth<600?0:16;
    // "important" so that it also beats the full-screen height of a text post
    first.style.setProperty("height",above>12?`max(330px, calc(100dvh - ${hb+above+gap}px))`:"",text?"important":"");
    first.classList.toggle("short",first.offsetHeight<470);
  };
  fit();
  if(fitFirstReel._mo)fitFirstReel._mo.disconnect();
  const v=document.getElementById("view");
  if(!v)return;
  const mo=new MutationObserver(()=>{if(!document.body.contains(f)){mo.disconnect();return}fit()});
  mo.observe(v,{childList:true});
  fitFirstReel._mo=mo;
  setTimeout(fit,600);setTimeout(fit,1800);
}


/* ================= Stories: bar on Home, full-screen viewer, ring on the profile photo ================= */
function storyCss(){
  if(document.getElementById("storyCss"))return;
  const st=document.createElement("style");st.id="storyCss";
  st.textContent=`
  .stb{display:flex;gap:12px;overflow-x:auto;padding:4px 2px 12px;margin:0 0 4px;scrollbar-width:none;-webkit-overflow-scrolling:touch}
  .stb::-webkit-scrollbar{display:none}
  .stb:empty{display:none}
  .stc{flex:0 0 auto;width:70px;display:flex;flex-direction:column;align-items:center;gap:5px;background:none;border:0;padding:0;color:var(--fg);font-size:11.5px;font-weight:600;cursor:pointer}
  .stc .stn{max-width:70px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  .str{position:relative;width:66px;height:66px;border-radius:50%;padding:3px;background:conic-gradient(from 210deg,#fff3c4,#e8c765,#b8860b,#f7df8e,#fff3c4)}
  .str.seen{background:rgba(160,160,160,.45)}
  .str>.in{width:100%;height:100%;border-radius:50%;border:2.5px solid var(--bg,#000);overflow:hidden;display:block}
  .str .avw{width:100%!important;height:100%!important;font-size:24px!important}
  .str.mine{background:rgba(160,160,160,.35)}
  .stc[data-su],.stc[data-su] img{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none}
  .stc.muted{opacity:.4}
  .sheet:has(>.stm){z-index:10000}
  .sheet>div.stm{background:none;border:0;padding:0 10px calc(10px + env(safe-area-inset-bottom,0px));animation:svpUp .22s ease-out}
  .stm>div{background:var(--sheetbg);border:1px solid var(--gline,var(--line));border-radius:18px;overflow:hidden;margin-top:10px}
  .stm .stmh{display:flex;flex-direction:column;align-items:center;gap:8px;padding:18px 12px 14px;font-weight:800;font-size:16px;border-bottom:1px solid var(--line);color:var(--fg)}
  .sheet .stm button{text-align:center;font-size:16px;font-weight:600;padding:16px 8px}
  .sheet .stm button:last-child{border-bottom:0}
  .stc>.str{overflow:visible!important;display:block!important;gap:0!important} /* the row is also called .str in style.css (it scrolls) - the ring must not cut the + */
  .str .plus{position:absolute;right:-3px;bottom:-3px;z-index:2;width:25px;height:25px;border-radius:50%;background:linear-gradient(135deg,#fff1b8,#e8c765 45%,#c9961f);display:flex;align-items:center;justify-content:center;border:2.5px solid var(--bg,#000);box-shadow:0 2px 8px rgba(0,0,0,.55)}
  .str .plus svg{display:block}
  .svw{position:fixed;inset:0;z-index:60;background:#000;color:#fff;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;touch-action:none}
  .svw .sgrad,.svw .sbars,.svw .shd,.svw .stxt.cap,.svw .sseen,.svw .slike{transition:opacity .18s ease}
  .svw.hold .sgrad,.svw.hold .sbars,.svw.hold .shd,.svw.hold .stxt.cap,.svw.hold .sseen,.svw.hold .slike{opacity:0;pointer-events:none}
  .svw .sbg{position:absolute;inset:0;width:100%;height:100%;opacity:.55}
  .svw .simg{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}
  .svw .stxt{position:absolute;left:18px;right:18px;top:50%;transform:translateY(-50%);text-align:center;font-size:24px;font-weight:800;line-height:1.35;white-space:pre-wrap;overflow-wrap:anywhere;text-shadow:0 2px 10px rgba(0,0,0,.7)}
  .svw .stxt.cap{top:auto;bottom:calc(74px + env(safe-area-inset-bottom,0px));transform:none;font-size:17px;font-weight:700;background:rgba(0,0,0,.4);padding:10px 14px;border-radius:16px}
  .svw .stxt.solo{background:none}
  .svw .sgrad{position:absolute;left:0;right:0;top:0;height:140px;background:linear-gradient(180deg,rgba(0,0,0,.6),rgba(0,0,0,0));pointer-events:none}
  .svw .sbars{position:absolute;left:10px;right:10px;top:calc(10px + env(safe-area-inset-top,0px));display:flex;gap:4px;z-index:3}
  .svw .sbars span{flex:1;height:3px;border-radius:3px;background:rgba(255,255,255,.35);overflow:hidden}
  .svw .sbars i{display:block;height:100%;width:0;background:#fff}
  .svw .shd{position:absolute;left:12px;right:8px;top:calc(22px + env(safe-area-inset-top,0px));display:flex;align-items:center;gap:10px;z-index:3}
  .svw .shd .nm{font-weight:800;font-size:15px}
  .svw .shd .tm{color:rgba(255,255,255,.75);font-size:13px;font-weight:600}
  .svw .shd .sp{flex:1}
  .svw .sbtn{background:rgba(0,0,0,.35);border:0;color:#fff;border-radius:999px;height:36px;min-width:36px;padding:0 12px;font-size:14px;font-weight:700}
  .svw .sbtn.del{color:#ff8a8a}
  .svw .stap{position:absolute;top:80px;bottom:0;z-index:2}
  .svw .sseen{position:absolute;left:14px;bottom:calc(16px + env(safe-area-inset-bottom,0px));z-index:4;display:flex;align-items:center;gap:7px;background:rgba(0,0,0,.45);border:1px solid rgba(255,255,255,.18);color:#fff;border-radius:999px;padding:8px 14px;font-size:14px;font-weight:700}
  .svw .sseen svg{width:18px;height:18px}
  .svw .slike{position:absolute;right:14px;bottom:calc(14px + env(safe-area-inset-bottom,0px));z-index:4;display:flex;align-items:center;gap:7px;min-width:48px;height:48px;justify-content:center;background:rgba(0,0,0,.45);border:1px solid rgba(255,255,255,.18);color:#fff;border-radius:999px;padding:0 11px;font-size:14px;font-weight:700;cursor:pointer;-webkit-tap-highlight-color:transparent}
  .svw .slike svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:2}
  .svw .slike span:empty{display:none}
  .svw .slike.on{color:#ffc93c;border-color:rgba(255,201,60,.55)}
  .svw .slike.on svg{fill:currentColor;stroke:none}
  .svw .slike.pop svg{animation:slPop .5s cubic-bezier(.2,1.7,.4,1)}
  @keyframes slPop{0%{transform:scale(.35)}55%{transform:scale(1.28)}100%{transform:scale(1)}}
  .svw .svp{position:absolute;left:0;right:0;bottom:0;max-height:62%;z-index:6;background:#0c0b08;border-top:1px solid rgba(232,199,101,.45);border-radius:22px 22px 0 0;padding:14px 14px calc(14px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;animation:svpUp .22s ease-out}
  @keyframes svpUp{from{transform:translateY(40px);opacity:0}to{transform:none;opacity:1}}
  .svw .svp .svh{display:flex;align-items:center;gap:8px;font-weight:800;font-size:16px;margin-bottom:8px}
  .svw .svp .svh .sp{flex:1}
  .svw .svp .svl{overflow-y:auto;-webkit-overflow-scrolling:touch}
  .svw .svp .svr{display:flex;align-items:center;gap:10px;padding:8px 2px;border-bottom:1px solid rgba(255,255,255,.06);cursor:pointer}
  .svw .svp .svr .t{color:rgba(255,255,255,.6);font-size:12px;margin-left:auto}
  .svw .stap.l{left:0;width:33%}.svw .stap.r{right:0;width:67%}
  `;
  document.head.appendChild(st);
}
function storySeenMap(){try{return JSON.parse(safeGet("tvs_story_seen")||"{}")}catch{return{}}}
/* people whose stories I muted (kept on this phone, per account): dimmed, moved to the end, skipped by auto-play */
function storyMuteKey(){return"tvs_story_mute_"+me.id}
function storyMutes(){try{const l=JSON.parse(safeGet(storyMuteKey())||"[]");return Array.isArray(l)?l.map(String):[]}catch{return[]}}
function toggleStoryMute(uid){const l=storyMutes(),i=l.indexOf(String(uid));if(i<0)l.push(String(uid));else l.splice(i,1);safeSet(storyMuteKey(),JSON.stringify(l))}
/* hold a finger on a story circle: View profile / Mute / Cancel */
function storyMenu(g){
  const s=$("sheet");if(!s)return;
  const muted=storyMutes().includes(String(g.uid));
  s.classList.remove("hidden");
  s.innerHTML=`<div class="stm"><div><div class="stmh">${av(g.username,g.av,64)}<span dir="auto" translate="no">${esc(g.username)}</span></div><button type="button" class="d" data-mu>${muted?"Unmute":"Mute"}</button><button type="button" data-vp>View profile</button></div><div><button type="button" data-cx>Cancel</button></div></div>`;
  const shut=()=>s.classList.add("hidden");
  // the finger that opened the menu is still down: its lifting must not press or close anything
  let armed=false;
  s.onpointerdown=()=>{armed=true};
  const tap=fn=>e=>{if(!armed&&e.detail)return;shut();if(fn)fn()};
  s.onclick=e=>{if(armed&&(e.target===s||e.target.classList.contains("stm")))shut()};
  s.querySelector("[data-cx]").onclick=tap();
  s.querySelector("[data-vp]").onclick=tap(()=>go("user",g.username));
  s.querySelector("[data-mu]").onclick=tap(()=>{toggleStoryMute(g.uid);loadStoryBar()});
}
/* tap = open; hold about a second = menu. Moving the finger (scrolling the row) cancels. */
function storyHold(b,open,menu){
  let t=0,x=0,y=0,held=false;
  const stop=()=>clearTimeout(t);
  const fire=()=>{stop();if(held||!b.isConnected)return;held=true;if(navigator.vibrate)try{navigator.vibrate(15)}catch{}menu()};
  b.onpointerdown=e=>{if(!e.isPrimary||e.button>0)return;held=false;stop();x=e.clientX;y=e.clientY;t=setTimeout(fire,900)};
  b.onpointermove=e=>{if(Math.hypot(e.clientX-x,e.clientY-y)>10)stop()};
  b.onpointerup=b.onpointercancel=b.onpointerleave=stop;
  b.oncontextmenu=e=>{e.preventDefault();fire()};
  b.onclick=e=>{if(held&&e.detail){held=false;return}held=false;open()};
}
function markStorySeen(id){const m=storySeenMap();m[id]=Math.floor(Date.now()/1000);const ks=Object.keys(m);if(ks.length>400)ks.slice(0,ks.length-400).forEach(k=>delete m[k]);safeSet("tvs_story_seen",JSON.stringify(m))}
async function fetchStoryGroups(){
  const all=((await api("/api/stories")).stories)||[];
  const by=new Map();
  all.forEach(x=>{if(!by.has(x.uid))by.set(x.uid,[]);by.get(x.uid).push(x)});
  const seen=storySeenMap();
  const groups=[...by.values()].map(l=>({uid:l[0].uid,username:l[0].username,av:l[0].av,verified:l[0].verified,list:l,seen:l.every(x=>seen[x.id])}));
  // mine first, then not-seen, then newest
  groups.sort((a,b)=>(b.uid===me.id)-(a.uid===me.id)||(a.seen-b.seen)||(b.list[b.list.length-1].id-a.list[a.list.length-1].id));
  window.__storyGroups=groups;
  return groups;
}
async function loadStoryBar(){
  storyCss();
  const bar=document.getElementById("storyBar");if(!bar)return;
  let groups=[],sads=[];
  try{[groups,sads]=await Promise.all([fetchStoryGroups(),typeof adsFetch==="function"?adsFetch("story"):[]])}catch{try{groups=await fetchStoryGroups()}catch{}}
  if(!document.body.contains(bar))return;
  const mine=groups.find(g=>g.uid===me.id);
  let h=`<button type="button" class="stc" data-me><span class="str ${mine?(mine.seen?"seen":""):"mine"}"><span class="in">${av(me.username,me.avatar_key,60)}</span>${mine?"":`<span class="plus"><svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="#1a1405" stroke-width="3.4" stroke-linecap="round" fill="none"/></svg></span>`}</span><span class="stn" dir="auto">${mine?"Your story":"Add story"}</span></button>`;
  sads.forEach((a,i)=>{h+=adStoryBtn(a,i)});
  const mutes=storyMutes(),isMuted=g=>mutes.includes(String(g.uid));
  groups.filter(g=>g.uid!==me.id).sort((a,b)=>isMuted(a)-isMuted(b)).forEach(g=>{
    h+=`<button type="button" class="stc${isMuted(g)?" muted":""}" data-su="${g.uid}"><span class="str ${g.seen?"seen":g.list.some(x=>x.close)?"close":""}"><span class="in">${av(g.username,g.av,60)}</span></span><span class="stn" dir="auto" translate="no">${esc(g.username)}</span></button>`;
  });
  bar.innerHTML=h;
  bar.querySelector("[data-me]").onclick=()=>{mine?openStories(groups,groups.indexOf(mine)):newStory()};
  bar.querySelectorAll("[data-adst]").forEach(b=>b.onclick=()=>adModal(sads[+b.dataset.adst]));
  bar.querySelectorAll("[data-su]").forEach(b=>{
    const g=groups.find(g=>String(g.uid)===b.dataset.su);if(!g)return;
    storyHold(b,()=>{const l=isMuted(g)?[g]:groups.filter(x=>!isMuted(x));openStories(l,l.indexOf(g))},()=>storyMenu(g));
  });
  if(typeof fitFirstReel==="function")fitFirstReel();
}
/* Full-screen story viewer: tap right = next, tap left = back, hold = pause; then the next person's stories */
function openStories(groups,gi,si){
  storyCss();
  si=si||0;
  const o=document.createElement("div");o.className="svw";document.body.appendChild(o);
  const DUR=6000;let timer=null,start=0,left=DUR,paused=false,raf=0;const viewed={};
  const close=()=>{clearTimeout(timer);cancelAnimationFrame(raf);o.remove();const bar=document.getElementById("storyBar");if(bar)loadStoryBar()};
  const next=()=>{const g=groups[gi];if(si<g.list.length-1){si++;show()}else if(gi<groups.length-1){gi++;si=0;show()}else close()};
  const prev=()=>{if(si>0){si--;show()}else if(gi>0){gi--;si=groups[gi].list.length-1;show()}else show()};
  const tick=()=>{if(paused)return;const el=Date.now()-start;const f=o.querySelector(".sbars span.cur i");if(f)f.style.width=Math.min(100,(DUR-left+el)/DUR*100)+"%";raf=requestAnimationFrame(tick)};
  const run=()=>{start=Date.now();clearTimeout(timer);timer=setTimeout(next,left);cancelAnimationFrame(raf);raf=requestAnimationFrame(tick)};
  const pause=()=>{if(paused)return;paused=true;clearTimeout(timer);cancelAnimationFrame(raf);left=Math.max(0,left-(Date.now()-start))};
  const resume=()=>{if(!paused)return;paused=false;run()};
  const show=()=>{
    const g=groups[gi],x=g.list[si];
    markStorySeen(x.id);
    const img=x.image_key?`${API}/img/${esc(x.image_key)}?w=1080`:"";
    const own=me&&x.uid===me.id;
    // Tell the server I watched it (once); the owner sees "Seen by"
    if(!own&&!viewed[x.id]){viewed[x.id]=1;post("/api/story/"+x.id+"/view").catch(()=>{})}
    o.innerHTML=(img?`<canvas class="sbg" width="18" height="32"></canvas><img class="simg" src="${img}" alt="">`:`<div class="sbg" style="background:radial-gradient(120% 80% at 30% 20%,#4a3810,#120d04 60%,#000)"></div>`)+
      `<div class="sgrad"></div>`+
      (x.text?`<div class="stxt ${img?"cap":"solo"}">${esc(x.text)}</div>`:"")+
      `<div class="sbars">${g.list.map((_,k)=>`<span class="${k===si?"cur":""}"><i style="width:${k<si?100:0}%"></i></span>`).join("")}</div>
      <div class="shd"><span data-u style="cursor:pointer">${av(g.username,g.av,36)}</span><span data-u style="cursor:pointer"><div class="nm">${nm(g.username,g.verified)}</div><div class="tm">${ago(x.created_at)}${x.close?`<span class="cfp">★ <span>Close friends</span></span>`:""}</div></span><span class="sp"></span>${own?`<button type="button" class="sbtn del" data-d>Delete</button>`:""}<button type="button" class="sbtn" data-x aria-label="Close">&#10005;</button></div>
      <div class="stap l" data-p></div><div class="stap r" data-n></div>`+
      (own?`<button type="button" class="sseen" data-seen><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1.5 12S5.5 4.5 12 4.5 22.5 12 22.5 12 18.5 19.5 12 19.5 1.5 12 1.5 12z"/><circle cx="12" cy="12" r="3.2"/></svg><span>${+x.views||0}</span><span style="opacity:.8;font-weight:600">&middot; Seen by</span></button>`:"")+
      // others' stories: the like button; my own story: how many likes it has, a tap shows who (no button while the server does not send likes)
      (own?(+x.likes>0?`<button type="button" class="slike on" data-likers aria-label="Likes">${rfIcon("heart")}<span>${+x.likes}</span></button>`:"")
        :x.likes==null?"":`<button type="button" class="slike${x.liked?" on":""}" data-lk aria-label="Like" aria-pressed="${!!x.liked}">${rfIcon("heart")}<span></span></button>`); // others never see how many likes a story has
    const lk=o.querySelector("[data-lk]");
    if(lk)lk.onclick=async e=>{
      e.stopPropagation();
      if(x.liking)return;
      x.liking=true;
      const was=!!x.liked;
      const paint=()=>{lk.classList.toggle("on",!!x.liked);lk.setAttribute("aria-pressed",!!x.liked)};
      x.liked=!was;paint();
      lk.classList.toggle("pop",x.liked);
      try{
        const d=await post("/api/story/"+x.id+"/like",{liked:x.liked});
        if(typeof d.liked==="boolean")x.liked=d.liked;
      }catch(err){x.liked=was;toast(err.message)}
      x.liking=false;paint();
    };
    const im=o.querySelector(".simg"),cv=o.querySelector("canvas.sbg");
    if(im&&cv){const pb=()=>{try{cv.getContext("2d").drawImage(im,0,0,cv.width,cv.height)}catch{}};if(im.complete&&im.naturalWidth)pb();else im.addEventListener("load",pb,{once:true})}
    o.querySelector("[data-x]").onclick=e=>{e.stopPropagation();close()};
    // my own story: who watched it / who liked it
    const whoList=(btn,key,title,none)=>{if(btn)btn.onclick=async e=>{
      e.stopPropagation();pause();
      const pn=document.createElement("div");pn.className="svp";
      pn.innerHTML=`<div class="svh"><span>${title("").trim()}</span><span class="sp"></span><button type="button" class="sbtn" data-cx aria-label="Close">&#10005;</button></div><div class="svl"><div style="opacity:.7;padding:10px 0">Loading...</div></div>`;
      o.appendChild(pn);
      const shut=()=>{pn.remove();resume()};
      pn.querySelector("[data-cx]").onclick=ev=>{ev.stopPropagation();shut()};
      pn.onpointerdown=ev=>ev.stopPropagation();
      try{
        const l=(await api("/api/story/"+x.id+"/"+key))[key]||[];
        x[key]=l.length;const n=btn.querySelector("span");if(n)n.textContent=l.length;
        pn.querySelector(".svh span").textContent=title(l.length);
        const box=pn.querySelector(".svl");
        box.innerHTML=l.length?l.map(u=>`<div class="svr" data-un="${esc(u.username)}">${av(u.username,u.avatar_key,40)}<b>${nm(u.username,u.verified)}</b><span class="t">${ago(u.created_at)}</span></div>`).join(""):`<div style="opacity:.7;padding:14px 0;text-align:center">${none}</div>`;
        box.querySelectorAll("[data-un]").forEach(r=>r.onclick=ev=>{ev.stopPropagation();close();go("user",r.dataset.un)});
      }catch(err){pn.querySelector(".svl").textContent=err.message}
    }};
    whoList(o.querySelector("[data-seen]"),"views",n=>"Seen by "+n,"No one has seen this story yet.");
    whoList(o.querySelector("[data-likers]"),"likes",n=>n===""?"Likes":n+" likes","No likes yet.");
    o.querySelectorAll("[data-u]").forEach(u=>u.onclick=e=>{e.stopPropagation();close();go("user",g.username)});
    const dl=o.querySelector("[data-d]");
    if(dl)dl.onclick=async e=>{
      e.stopPropagation();pause();
      o.style.zIndex="15";  // let the confirm box show above the story
      const yes=await sure("Delete this story?","Delete");
      o.style.zIndex="";
      if(!yes){resume();return}
      try{await api("/api/story/"+x.id,{method:"DELETE"});toast("Story deleted")}catch(err){toast(err.message);resume();return}
      g.list.splice(si,1);
      if(!g.list.length){groups.splice(gi,1);if(gi>=groups.length){close();return}si=0}
      else if(si>=g.list.length)si=g.list.length-1;
      show();
    };
    // tap = next/back, hold = pause and hide what is drawn over the story
    let downAt=0,hideT=0;
    const unhide=()=>{clearTimeout(hideT);o.classList.remove("hold")};
    [["[data-p]",prev],["[data-n]",next]].forEach(([sel,fn])=>{
      const z=o.querySelector(sel);
      z.onpointerdown=()=>{downAt=Date.now();pause();clearTimeout(hideT);hideT=setTimeout(()=>o.classList.add("hold"),250)};
      z.onpointerup=()=>{unhide();const held=Date.now()-downAt>260;if(held)resume();else{paused=false;fn()}};
      z.onpointercancel=()=>{unhide();resume()};
      z.oncontextmenu=e=>e.preventDefault();
    });
    left=DUR;paused=false;run();
  };
  show();
}
window.openStories=openStories;
window.fetchStoryGroups=fetchStoryGroups;
