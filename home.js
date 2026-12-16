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

async function home(){
  const v=$("view");
  if(!v)return;
  const oldTabs=document.getElementById("feedTopTabs");
  if(oldTabs)oldTabs.remove();
  const mode=window.__tvsFeedMode||"for-you";
  v.innerHTML=`<div id="feed" class="rf"><div class="mut" style="padding:30px 0;text-align:center">Loading...</div></div>`;
  reelCss();
  try{
    const d=await api(mode==="following"?"/api/feed?f=1":"/api/feed");
    const box=$("feed");
    if(!box)return;
    const posts=Array.isArray(d.posts)?d.posts:[];
    if(!posts.length){
      box.innerHTML=`<div class="card" style="text-align:center;padding:26px 16px"><div style="font-weight:800">No posts yet</div><p class="mut" style="margin:6px 0 0">Follow someone or create a new post.</p></div>`;
      return;
    }
    box.innerHTML="";
    posts.forEach(p=>box.appendChild(reelCard(p,home)));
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

function newPost(){
  const s=$("sheet");if(!s)return;
  s.classList.remove("hidden");
  s.innerHTML=`<div>
    <b style="font-size:16px">New Post</b>
    <textarea id="npT" rows="3" placeholder="What's on your mind?" maxlength="600" style="margin-top:8px"></textarea>
    <input id="npF" type="file" accept="image/*" style="margin-top:8px">
    <div class="err" id="npE"></div>
    <button class="btn" id="npS" style="margin-top:8px">Publish</button>
    <button id="npC">Cancel</button>
  </div>`;
  s.onclick=e=>{if(e.target===s)s.classList.add("hidden")};
  $("npC").onclick=()=>s.classList.add("hidden");
  $("npS").onclick=async()=>{
    const text=($("npT")?$("npT").value:"").trim();
    const file=$("npF")&&$("npF").files&&$("npF").files[0];
    if(!text&&!file){if($("npE"))$("npE").textContent="Write something or pick an image.";return}
    $("npS").disabled=true;
    if($("npE"))$("npE").textContent="";
    try{
      let image_key=null;
      if(file){
        const small=await shrink(file,1440);
        const up=await api("/api/upload",{method:"POST",raw:true,headers:{"Content-Type":small.type||file.type||"image/jpeg"},body:small});
        image_key=up.key||null;
      }
      await post("/api/post",{text,image:image_key});
      s.classList.add("hidden");
      toast("Post published");
      go("home");
    }catch(e){
      if($("npE"))$("npE").textContent=e.message;
      $("npS").disabled=false;
    }
  };
}

function newStory(){
  const s=$("sheet");if(!s)return;
  s.classList.remove("hidden");
  s.innerHTML=`<div>
    <b style="font-size:16px">New Story (24h)</b>
    <input id="nsT" placeholder="Story text (optional)" maxlength="200" style="margin-top:8px">
    <input id="nsF" type="file" accept="image/*" style="margin-top:8px">
    <div class="err" id="nsE"></div>
    <button class="btn" id="nsS" style="margin-top:8px">Share Story</button>
    <button id="nsC">Cancel</button>
  </div>`;
  s.onclick=e=>{if(e.target===s)s.classList.add("hidden")};
  $("nsC").onclick=()=>s.classList.add("hidden");
  $("nsS").onclick=async()=>{
    const text=($("nsT")?$("nsT").value:"").trim();
    const file=$("nsF")&&$("nsF").files&&$("nsF").files[0];
    if(!text&&!file){if($("nsE"))$("nsE").textContent="Add text or an image.";return}
    $("nsS").disabled=true;
    if($("nsE"))$("nsE").textContent="";
    try{
      let image_key=null;
      if(file){
        const small=await shrink(file,1440);
        const up=await api("/api/upload",{method:"POST",raw:true,headers:{"Content-Type":small.type||file.type||"image/jpeg"},body:small});
        image_key=up.key||null;
      }
      await post("/api/story",{text,image:image_key});
      s.classList.add("hidden");
      toast("Story shared");
      go("home");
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
  .rf{margin:0 -12px}
  .rf-it{content-visibility:auto;contain-intrinsic-size:auto 640px;position:relative;height:calc(100dvh - var(--hdrH,64px));min-height:330px;max-height:980px;overflow:hidden;background:#000;color:#fff;margin-bottom:4px;user-select:none;-webkit-user-select:none}
  @media (min-width:600px){.rf-it{border-radius:22px;margin:0 12px 14px;height:calc(100dvh - var(--hdrH,64px) - 26px)}}
  .rf-bg{position:absolute;inset:-30px;width:calc(100% + 60px);height:calc(100% + 60px);object-fit:cover;filter:blur(26px) brightness(.5) saturate(1.2);transform:scale(1.08)}
  .rf-img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;display:block}
  .rf-txtbg{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:40px 70px 150px 26px;background:radial-gradient(120% 80% at 20% 10%,#3a2c0c 0%,#120d04 55%,#000 100%);font-size:clamp(20px,6vw,30px);font-weight:800;line-height:1.3;text-align:center;white-space:pre-wrap;overflow-wrap:anywhere}
  .rf-shade{position:absolute;left:0;right:0;bottom:0;height:52%;background:linear-gradient(180deg,rgba(0,0,0,0),rgba(0,0,0,.35) 40%,rgba(0,0,0,.82));pointer-events:none}
  .rf-top{position:absolute;top:10px;left:12px;right:10px;display:flex;align-items:center;gap:8px;z-index:3}
  .rf-top .sp{flex:1}
  .rf-more{width:38px;height:38px;border-radius:50%;border:0;background:rgba(0,0,0,.35);color:#fff;font-size:22px;line-height:1;-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}
  .rf-rail{position:absolute;right:10px;bottom:calc(96px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column;gap:12px;z-index:3}
  .rf-btn{width:52px;height:52px;border-radius:50%;border:1.5px solid rgba(232,199,101,.75);background:rgba(10,8,2,.45);color:#f1d27a;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1px;-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 18px rgba(0,0,0,.35);padding:0;font-size:11px;font-weight:800}
  .rf-btn svg{width:22px;height:22px}
  .rf-btn.on{color:#ffd45e;border-color:#ffd45e;background:rgba(80,60,10,.55)}
  .rf-btn.like.on{color:#ff4d6d;border-color:#ff8aa0}
  .rf-btn:active{transform:scale(.92)}
  .rf-it.short .rf-rail{gap:7px;bottom:calc(84px + env(safe-area-inset-bottom,0px))}
  .rf-it.short .rf-btn{width:44px;height:44px}
  .rf-it.short .rf-btn svg{width:19px;height:19px}
  .rf-it.short .rf-info{bottom:calc(84px + env(safe-area-inset-bottom,0px))}
  .rf-it.short .rf-cap{-webkit-line-clamp:2}
  .rf-info{position:absolute;left:14px;right:78px;bottom:calc(96px + env(safe-area-inset-bottom,0px));z-index:3;text-shadow:0 1px 4px rgba(0,0,0,.7)}
  .rf-who{display:flex;align-items:center;gap:10px;margin-bottom:8px;cursor:pointer}
  .rf-av{display:inline-flex;border-radius:50%;padding:2px;background:linear-gradient(135deg,#f3d77e,#b8860b)}
  .rf-av .avw{border:2px solid #000}
  .rf-name{font-weight:800;font-size:15px;color:#fff}
  .rf-name .gold{color:#f1d27a}
  .rf-time{color:rgba(255,255,255,.75);font-size:13px;font-weight:600}
  .rf-cap{font-size:14.5px;line-height:1.45;white-space:pre-wrap;overflow-wrap:anywhere;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;cursor:pointer}
  .rf-cap.open{-webkit-line-clamp:unset;display:block;max-height:30vh;overflow-y:auto}
  .rf-cap .tag{color:#f1d27a;font-weight:700}
  .rf-heart{position:absolute;left:50%;top:45%;width:110px;height:110px;margin:-55px 0 0 -55px;color:#ff4d6d;z-index:4;pointer-events:none;animation:rfHeart .9s ease-out forwards;filter:drop-shadow(0 6px 18px rgba(0,0,0,.5))}
  @keyframes rfHeart{0%{transform:scale(.3);opacity:0}25%{transform:scale(1.15);opacity:1}55%{transform:scale(.95);opacity:1}100%{transform:scale(1.3) translateY(-40px);opacity:0}}
  .rf-ad{background:rgba(0,0,0,.45);border:1px solid rgba(232,199,101,.6);color:#f1d27a;border-radius:99px;padding:3px 10px;font-size:11px;font-weight:800}
  .rf-cm{max-height:58vh;overflow-y:auto}
  `;
  document.head.appendChild(st);
}
const RF_IC={
  heart:'<path d="M12 20.5s-7.5-4.6-7.5-10.3A4.2 4.2 0 0 1 12 7.6a4.2 4.2 0 0 1 7.5 2.6c0 5.7-7.5 10.3-7.5 10.3z"/>',
  chat:'<path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4A8 8 0 1 1 20 12z"/>',
  share:'<path d="M14 5l7 7-7 7M21 12H10a6 6 0 0 0-6 6v1"/>',
  save:'<path d="M18 21l-6-4.5L6 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2z"/>'
};
const rfIcon=(n,fill)=>`<svg viewBox="0 0 24 24" fill="${fill?"currentColor":"none"}" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${RF_IC[n]}</svg>`;
function rfCaption(t){
  return esc(t||"").replace(/(^|\s)(#[\p{L}\p{N}_]+)/gu,'$1<span class="tag">$2</span>').replace(/(^|\s)@([A-Za-z0-9_]{3,20})/g,'$1<span class="tag" data-mn="$2">@$2</span>');
}
function reelCard(p,refresh){
  const d=document.createElement("article");d.className="rf-it";
  const img=p.image_key?`${API}/img/${esc(p.image_key)}`:"";
  const fmt=n=>{n=+n||0;return n>=1e6?(n/1e6).toFixed(1).replace(/\.0$/,"")+"M":n>=1e4?Math.round(n/1e3)+"K":n>=1e3?(n/1e3).toFixed(1).replace(/\.0$/,"")+"K":String(n)};
  d.innerHTML=(img?`<img class="rf-bg" src="${img}" alt="" loading="lazy" decoding="async"><img class="rf-img" src="${img}" alt="" loading="lazy" decoding="async">`:`<div class="rf-txtbg">${rfCaption(p.text)}</div>`)+
    `<div class="rf-shade"></div>
    <div class="rf-top">${p.sponsored?`<span class="rf-ad">Sponsored</span>`:""}<span class="sp"></span><button type="button" class="rf-more" data-m aria-label="More">&#8943;</button></div>
    <div class="rf-rail">
      <button type="button" class="rf-btn like${p.liked?" on":""}" data-l aria-label="Like">${rfIcon("heart",p.liked)}<span>${fmt(p.likes)}</span></button>
      <button type="button" class="rf-btn" data-c aria-label="Comments">${rfIcon("chat")}<span>${fmt(p.comments)}</span></button>
      <button type="button" class="rf-btn" data-s aria-label="Share">${rfIcon("share")}</button>
      <button type="button" class="rf-btn save-post-btn${p.saved?" on":""}" data-sv aria-label="Save">${rfIcon("save",p.saved)}</button>
    </div>
    <div class="rf-info">
      <div class="rf-who" data-u><span class="rf-av">${av(p.username,p.av,42)}</span><span class="rf-name">${nm(p.username,p.verified)}</span><span class="rf-time">&middot; ${ago(p.created_at)}</span></div>
      ${img&&p.text?`<div class="rf-cap">${rfCaption(p.text)}</div>`:""}
    </div>`;
  const $q=sel=>d.querySelector(sel);
  $q("[data-u]").onclick=()=>go("user",p.username);
  d.querySelectorAll("[data-mn]").forEach(x=>x.onclick=e=>{e.stopPropagation();go("user",x.dataset.mn)});
  const cap=$q(".rf-cap");if(cap)cap.onclick=()=>cap.classList.toggle("open");
  const paintLike=()=>{const b=$q("[data-l]");b.classList.toggle("on",!!p.liked);b.innerHTML=`${rfIcon("heart",p.liked)}<span>${fmt(p.likes)}</span>`};
  const toggleLike=async()=>{
    p.liked=!p.liked;p.likes=Math.max(0,(p.likes||0)+(p.liked?1:-1));paintLike();
    try{await post("/api/like/"+p.id)}catch{p.liked=!p.liked;p.likes=Math.max(0,(p.likes||0)+(p.liked?1:-1));paintLike()}
  };
  $q("[data-l]").onclick=toggleLike;
  // double tap on the picture = like
  let lastTap=0;
  d.addEventListener("click",e=>{
    if(e.target.closest("button,.rf-who,.rf-cap,.tag"))return;
    const t=Date.now();
    if(t-lastTap<320){
      lastTap=0;
      const h=document.createElement("div");h.className="rf-heart";h.innerHTML=`<svg viewBox="0 0 24 24" width="110" height="110" fill="currentColor">${RF_IC.heart}</svg>`;
      d.appendChild(h);setTimeout(()=>h.remove(),950);
      if(!p.liked)toggleLike();
    }else lastTap=t;
  });
  $q("[data-c]").onclick=()=>{
    const s=$("sheet");if(!s)return;
    s.classList.remove("hidden");
    s.innerHTML=`<div><div class="row" style="margin-bottom:6px"><b style="font-size:16px">Comments</b><span class="sp"></span><span role="button" tabindex="0" id="rfCmX" aria-label="Close" style="cursor:pointer;font-size:20px;padding:2px 8px;color:var(--fg)">&#10005;</span></div><div class="rf-cm"></div></div>`;
    const close=()=>s.classList.add("hidden");
    s.onclick=e=>{if(e.target===s)close()};
    $("rfCmX").onclick=close;
    const box=s.querySelector(".rf-cm");
    const again=()=>{
      comments(p.id,box,again);
      api("/api/comments/"+p.id).then(r=>{p.comments=(r.comments||[]).length;const b=$q("[data-c] span");if(b)b.textContent=fmt(p.comments)}).catch(()=>{});
    };
    comments(p.id,box,again);
  };
  $q("[data-s]").onclick=()=>sharePostToUserSheet(p);
  $q("[data-m]").onclick=()=>menu(p,refresh);
  $q("[data-sv]").onclick=async()=>{
    const b=$q("[data-sv]");b.disabled=true;
    try{
      const r=await post("/api/post/"+encodeURIComponent(p.id)+"/save");
      p.saved=r&&r.saved?1:0;
      if(typeof syncLocalSavedPost==="function")syncLocalSavedPost(p,!!p.saved);
      toast(p.saved?"Saved":"Removed from Saved");
    }catch(e){toast(e.message||"Could not save")}
    b.classList.toggle("on",!!p.saved);b.innerHTML=rfIcon("save",p.saved);b.disabled=false;
  };
  return d;
}
window.reelCard=reelCard;

/* A post opened from a profile grid also opens full screen */
function openPostModal(p,refresh){
  reelCss();
  const o=document.createElement("div");o.className="sv";o.style.background="#000";
  o.innerHTML=`<button type="button" class="rf-more" data-x aria-label="Close" style="position:absolute;top:calc(10px + env(safe-area-inset-top,0px));left:12px;z-index:5;font-size:18px">&#10005;</button>`;
  const it=reelCard(p,()=>{o.remove();if(refresh)refresh()});
  it.style.height="100dvh";it.style.maxHeight="none";it.style.margin="0";it.style.borderRadius="0";
  it.querySelector(".rf-rail").style.bottom="calc(28px + env(safe-area-inset-bottom,0px))";
  it.querySelector(".rf-info").style.bottom="calc(28px + env(safe-area-inset-bottom,0px))";
  o.appendChild(it);
  document.body.appendChild(o);
  o.querySelector("[data-x]").onclick=()=>{o.remove();if(refresh)refresh()};
}
window.openPostModal=openPostModal;

/* The LIVE strip and the For You / Following tabs sit above the first post.
   Make the first post fill only the space left, so its buttons stay above the bottom bar. */
function fitFirstReel(){
  const f=document.getElementById("feed"),hdr=document.querySelector(".hdr");
  if(!f)return;
  const fit=()=>{
    const first=f.querySelector(".rf-it");if(!first||!document.body.contains(f))return;
    const sy=window.scrollY||0;
    const hb=hdr?Math.round(hdr.getBoundingClientRect().height):64;
    document.documentElement.style.setProperty("--hdrH",hb+"px");
    const above=Math.max(0,Math.round(f.getBoundingClientRect().top+sy-hb));
    first.style.height=above>12?`max(330px, calc(100dvh - ${hb+above}px))`:"";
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
