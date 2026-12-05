"use strict";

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

(function ensureHomeRoyalStyle(){
  if(document.getElementById("tvsHomeRoyalStyle"))return;
  const st=document.createElement("style");
  st.id="tvsHomeRoyalStyle";
  st.textContent=`
    #view .tv-home-wrap{
      --h-bg:#f4efe4;
      --h-card:#fbf9f3;
      --h-ink:#1c1710;
      --h-mut:#6b5f4a;
      --h-g1:#f5da88;
      --h-g2:#c8952c;
      --h-g3:#8b5f10;
      --h-line:rgba(184,136,42,.38);
      --h-border:rgba(200,149,44,.75);
      --h-btn-ink:#221604;
      background:var(--h-bg);
      color:var(--h-ink);
      border-radius:18px;
      padding:12px 12px 24px;
    }
    :root[data-theme="dark"] #view .tv-home-wrap{
      --h-bg:#09090b;
      --h-card:#13120f;
      --h-ink:#f6efe0;
      --h-mut:#a89c84;
      --h-g1:#f7de91;
      --h-g2:#cf9b31;
      --h-g3:#8f6212;
      --h-line:rgba(214,164,60,.32);
      --h-border:rgba(232,184,75,.72);
      --h-btn-ink:#1b1203;
    }
    #view .tv-home-stories{
      display:flex;
      gap:14px;
      overflow-x:auto;
      padding:4px 2px 12px;
      scrollbar-width:none;
    }
    #view .tv-home-stories::-webkit-scrollbar{display:none}
    #view .tv-hs-item{
      display:flex;
      flex-direction:column;
      align-items:center;
      gap:5px;
      min-width:64px;
      cursor:pointer;
    }
    #view .tv-hs-ring{
      width:60px;
      height:60px;
      border-radius:50%;
      padding:3px;
      border:1.5px solid var(--h-g2);
      display:flex;
      align-items:center;
      justify-content:center;
    }
    #view .tv-hs-inner{
      width:100%;
      height:100%;
      border-radius:50%;
      overflow:hidden;
      background:var(--h-card);
      display:flex;
      align-items:center;
      justify-content:center;
      font-size:24px;
      color:var(--h-g2);
    }
    #view .tv-hs-inner img{width:100%;height:100%;object-fit:cover}
    #view .tv-hs-lbl{
      font-size:12px;
      max-width:70px;
      white-space:nowrap;
      overflow:hidden;
      text-overflow:ellipsis;
      color:var(--h-ink);
    }
    #view .tv-home-tabs{
      display:flex;
      gap:6px;
      overflow-x:auto;
      padding:6px 0 12px;
      margin-bottom:12px;
      border-bottom:1px solid var(--h-line);
      scrollbar-width:none;
    }
    #view .tv-home-tabs::-webkit-scrollbar{display:none}
    #view .tv-htab{
      background:none;
      border:none;
      padding:6px 14px;
      border-radius:999px;
      font-size:14px;
      color:var(--h-ink);
      cursor:pointer;
      white-space:nowrap;
    }
    #view .tv-htab.on{
      background:linear-gradient(180deg,var(--h-g1) 0%,var(--h-g2) 68%,var(--h-g3) 100%);
      color:var(--h-btn-ink);
      font-weight:600;
    }
    #view .tv-home-wrap .card,
    #view .tv-home-wrap .post{
      position:relative;
      background:var(--h-card);
      color:var(--h-ink);
      border:1.5px solid var(--h-border);
      border-radius:16px;
      box-shadow:0 8px 22px rgba(0,0,0,.12);
    }
    #view .tv-home-wrap .card::before,
    #view .tv-home-wrap .post::before{
      content:"";
      position:absolute;
      inset:5px;
      border-radius:12px;
      border:1px solid var(--h-line);
      pointer-events:none;
    }
  `;
  document.head.appendChild(st);
})();

async function home(){
  const v=$("view");
  if(!v)return;
  const oldTabs=document.getElementById("feedTopTabs");
  if(oldTabs)oldTabs.remove();
  const mode=window.__tvsFeedMode||"for-you";

  v.innerHTML=`<div class="tv-home-wrap">
    <div id="homeStories" class="tv-home-stories"></div>
    <div class="tv-home-tabs" id="homeFeedTabs">
      <button type="button" class="tv-htab ${mode==="for-you"?"on":""}" data-fm="for-you">For You</button>
      <button type="button" class="tv-htab ${mode==="following"?"on":""}" data-fm="following">Following</button>
    </div>
    <div id="feed" class="mut">Loading...</div>
  </div>`;

  v.querySelectorAll("[data-fm]").forEach(b=>{
    b.onclick=()=>{
      window.__tvsFeedMode=b.dataset.fm;
      home();
    };
  });

  api("/api/stories").then(sd=>{
    const sBox=$("homeStories");
    if(!sBox)return;
    const list=Array.isArray(sd.stories)?sd.stories:[];
    const addHtml=`<div class="tv-hs-item" id="hsAdd"><div class="tv-hs-ring"><div class="tv-hs-inner">+</div></div><span class="tv-hs-lbl">Your Story</span></div>`;
    const itemsHtml=list.slice(0,12).map(s=>`<div class="tv-hs-item" data-hsu="${esc(s.username||"")}"><div class="tv-hs-ring"><div class="tv-hs-inner">${s.image_key?`<img src="${API}/img/${esc(s.image_key)}" alt="" loading="lazy">`:`<span>${esc((s.username||"?")[0].toUpperCase())}</span>`}</div></div><span class="tv-hs-lbl">${esc(s.username||"User")}</span></div>`).join("");
    sBox.innerHTML=addHtml+itemsHtml;
    const addEl=$("hsAdd");
    if(addEl&&typeof newStory==="function")addEl.onclick=()=>newStory();
    sBox.querySelectorAll("[data-hsu]").forEach(el=>{
      el.onclick=()=>{if(el.dataset.hsu&&typeof go==="function")go("user",el.dataset.hsu)};
    });
  }).catch(()=>{});

  try{
    const d=await api(mode==="following"?"/api/feed?f=1":"/api/feed");
    const box=$("feed");
    if(!box)return;
    const posts=Array.isArray(d.posts)?d.posts:[];
    if(!posts.length){
      box.innerHTML=`<div class="card"><p class="mut">No posts yet. Follow someone or create a new post.</p></div>`;
      return;
    }
    box.innerHTML="";
    posts.forEach(p=>box.appendChild(card(p,home)));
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

function newPost(){
  const s=$("sheet");if(!s)return;
  s.classList.remove("hidden");
  s.innerHTML=`<div>
    <b style="font-size:16px">New Post</b>
    <textarea id="pt" rows="3" placeholder="What's on your mind?" maxlength="600" style="margin-top:8px"></textarea>
    <input id="pf" type="file" accept="image/*" style="margin-top:8px">
    <div class="err" id="pe"></div>
    <button class="btn" id="ps" style="margin-top:8px">Publish</button>
    <button id="pc">Cancel</button>
  </div>`;
  s.onclick=e=>{if(e.target===s)s.classList.add("hidden")};
  $("pc").onclick=()=>s.classList.add("hidden");
  $("ps").onclick=async()=>{
    const text=($("pt")?$("pt").value:"").trim();
    const file=$("pf")&&$("pf").files&&$("pf").files[0];
    if(!text&&!file){if($("pe"))$("pe").textContent="Write something or pick an image.";return}
    $("ps").disabled=true;
    if($("pe"))$("pe").textContent="";
    try{
      let image_key=null;
      if(file){
        const small=await shrink(file,1280);
        const fd=new FormData();
        fd.append("file",small,"post.jpg");
        const up=await api("/api/upload",{method:"POST",body:fd,raw:true});
        image_key=up.key||up.image_key||null;
      }
      await post("/api/posts",{text,image_key});
      s.classList.add("hidden");
      toast("Post published");
      go("home");
    }catch(e){
      if($("pe"))$("pe").textContent=e.message;
      $("ps").disabled=false;
    }
  };
}

function newStory(){
  const s=$("sheet");if(!s)return;
  s.classList.remove("hidden");
  s.innerHTML=`<div>
    <b style="font-size:16px">New Story (24h)</b>
    <input id="st" placeholder="Story text (optional)" maxlength="200" style="margin-top:8px">
    <input id="sf" type="file" accept="image/*" style="margin-top:8px">
    <div class="err" id="se"></div>
    <button class="btn" id="ss" style="margin-top:8px">Share Story</button>
    <button id="sc">Cancel</button>
  </div>`;
  s.onclick=e=>{if(e.target===s)s.classList.add("hidden")};
  $("sc").onclick=()=>s.classList.add("hidden");
  $("ss").onclick=async()=>{
    const text=($("st")?$("st").value:"").trim();
    const file=$("sf")&&$("sf").files&&$("sf").files[0];
    if(!text&&!file){if($("se"))$("se").textContent="Add text or an image.";return}
    $("ss").disabled=true;
    if($("se"))$("se").textContent="";
    try{
      let image_key=null;
      if(file){
        const small=await shrink(file,1280);
        const fd=new FormData();
        fd.append("file",small,"story.jpg");
        const up=await api("/api/upload",{method:"POST",body:fd,raw:true});
        image_key=up.key||up.image_key||null;
      }
      await post("/api/stories",{text,image_key});
      s.classList.add("hidden");
      toast("Story shared");
      go("home");
    }catch(e){
      if($("se"))$("se").textContent=e.message;
      $("ss").disabled=false;
    }
  };
}