"use strict";

function pickAvatar(){
  // iPhone: the file box must be inside the page, or the picked photo is sometimes lost (then it needed a 2nd try)
  const open=()=>{document.querySelectorAll("input.avpick").forEach(x=>x.remove());const i=document.createElement("input");i.type="file";i.accept="image/*";i.className="avpick";i.style.cssText="position:fixed;left:-999px;top:0;width:1px;height:1px;opacity:0";document.body.appendChild(i);i.onchange=()=>{const f=i.files&&i.files[0];i.remove();if(f)cropAvatar(f)};i.click()};
  if(!me.avatar_key){open();return}
  const s=$("sheet");s.classList.remove("hidden");
  s.innerHTML=`<div><button id="avN">Choose a new photo</button><button class="d" id="avR">Remove photo</button><button id="avC">Cancel</button></div>`;
  s.onclick=e=>{if(e.target===s)s.classList.add("hidden")};
  $("avC").onclick=()=>s.classList.add("hidden");
  $("avN").onclick=()=>{s.classList.add("hidden");open()};
  $("avR").onclick=async()=>{s.classList.add("hidden");try{await post("/api/me",{avatar:null});me.avatar_key=null;profile(me.username)}catch(e){alert(e.message)}};
}

function cropAvatar(file){
  const url=URL.createObjectURL(file),im=new Image();
  im.onerror=()=>{URL.revokeObjectURL(url);alert("Can't open this photo.")};
  im.onload=()=>{
    const iw=im.naturalWidth,ih=im.naturalHeight,D=Math.min(320,Math.floor(innerWidth*.82));
    let z=1,rot=0,ox=0,oy=0;
    const o=document.createElement("div");o.className="crop";
    o.innerHTML=`<b style="font-size:18px">Move and zoom</b><canvas id="cvA" width="${D}" height="${D}"></canvas>
      <div class="row" style="width:${D}px;gap:10px"><span class="mut">&minus;</span><input id="czm" type="range" min="1" max="4" step="0.01" value="1" style="margin:0"><span class="mut">+</span><button class="btn ghost sm" id="crt">Rotate</button></div>
      <div class="row" style="width:${D}px;gap:12px"><button class="btn ghost sp" id="ccx">Cancel</button><button class="btn sp" id="csv">Save</button></div>`;
    document.body.appendChild(o);
    const cv=$("cvA"),sl=$("czm"),ew=()=>rot%2?ih:iw,eh=()=>rot%2?iw:ih,minS=()=>D/Math.min(ew(),eh());
    const clampZ=v=>Math.max(1,Math.min(4,v));
    const clamp=()=>{const sc=minS()*z,mx=Math.max(0,(ew()*sc-D)/2),my=Math.max(0,(eh()*sc-D)/2);ox=Math.max(-mx,Math.min(mx,ox));oy=Math.max(-my,Math.min(my,oy))};
    const paint=(c,size)=>{const k=size/D,sc=minS()*z*k,g=c.getContext("2d");g.fillStyle="#000";g.fillRect(0,0,size,size);g.save();g.translate(size/2+ox*k,size/2+oy*k);g.rotate(rot*Math.PI/2);g.scale(sc,sc);g.drawImage(im,-iw/2,-ih/2);g.restore()};
    const redraw=()=>{clamp();paint(cv,D)};
    const pts=new Map();let lastD=0;
    cv.onpointerdown=e=>{cv.setPointerCapture(e.pointerId);pts.set(e.pointerId,[e.clientX,e.clientY]);lastD=0};
    cv.onpointermove=e=>{
      if(!pts.has(e.pointerId))return;
      const p=pts.get(e.pointerId);
      if(pts.size===1){ox+=e.clientX-p[0];oy+=e.clientY-p[1]}
      pts.set(e.pointerId,[e.clientX,e.clientY]);
      if(pts.size===2){const [a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(lastD)z=clampZ(z*d/lastD);lastD=d;sl.value=z}
      redraw();
    };
    cv.onpointerup=cv.onpointercancel=e=>{pts.delete(e.pointerId);lastD=0};
    cv.onwheel=e=>{e.preventDefault();z=clampZ(z*(e.deltaY<0?1.08:.92));sl.value=z;redraw()};
    sl.oninput=()=>{z=+sl.value;redraw()};
    $("crt").onclick=()=>{rot=(rot+1)%4;ox=0;oy=0;redraw()};
    const close=()=>{URL.revokeObjectURL(url);o.remove()};
    $("ccx").onclick=close;
    $("csv").onclick=async()=>{
      $("csv").disabled=true;
      try{
        const out=document.createElement("canvas");out.width=out.height=512;paint(out,512);
        const b=await new Promise(r=>out.toBlob(r,"image/jpeg",.9));
        const key=(await api("/api/upload",{method:"POST",raw:true,headers:{"Content-Type":b.type},body:b})).key;
        await post("/api/me",{avatar:key});me.avatar_key=key;close();profile(me.username);
      }catch(e){alert(e.message);$("csv").disabled=false}
    };
    redraw();
  };
  im.src=url;
}

/* Hidden followers / following lists. Own words for these screens (other languages show English). */
const HL_W={
  "Hide my followers list":["شاردنەوەی لیستی فۆڵۆوەرەکانم","Lîsteya şopînerên min veşêre","إخفاء قائمة متابعيّ","پنهان کردن فهرست دنبال‌کنندگانم","Takipçi listemi gizle"],
  "Hide my following list":["شاردنەوەی لیستی فۆڵۆوینگم","Lîsteya yên ez dişopînim veşêre","إخفاء قائمة من أتابعهم","پنهان کردن فهرست دنبال‌شونده‌هایم","Takip ettiklerim listesini gizle"],
  "The numbers stay visible. Only you can open a hidden list.":["ژمارەکان دیار دەمێنن. تەنها خۆت دەتوانیت لیستی شاراوە بکەیتەوە.","Hejmar xuya dimînin. Tenê tu dikarî lîsteya veşartî vekî.","تبقى الأعداد ظاهرة. أنت فقط من يستطيع فتح القائمة المخفية.","تعدادها دیده می‌شوند. فقط خودتان می‌توانید فهرست پنهان را باز کنید.","Sayılar görünür kalır. Gizli listeyi yalnızca sen açabilirsin."],
  "This list is hidden":["ئەم لیستە شاراوەیە","Ev lîste veşartî ye","هذه القائمة مخفية","این فهرست پنهان است","Bu liste gizli"]
};
function hlT(k){
  const l=(window.I18N&&I18N.lang)||"en",i=["ckb","kmr","ar","fa","tr"].indexOf(l);
  return (i>=0&&HL_W[k][i])||k;
}
/* "Follow back": does this person follow me? Read from my own followers list. */
async function followsMe(uid){
  try{return ((await api("/api/followers/"+encodeURIComponent(me.id))).users||[]).some(u=>+u.id===+uid)}catch(e){return false}
}
async function usersPage(title,kind,id,back){
  $("view").innerHTML=`<div class="chh"><button class="ic" id="uBk" aria-label="Back">${ic2("back",26)}</button><b style="font-size:18px">${esc(title)}</b></div><div id="ul" class="mut">Loading...</div>`;
  $("uBk").onclick=()=>navCanBack()?navGoBack():profile(back);
  try{
    const res=await api("/api/"+kind+"/"+id),l=res.users,box=$("ul");
    if(!box)return; // left the page before the list arrived
    if(res.hidden){box.textContent=hlT("This list is hidden");return}
    if(!l.length){box.textContent="No one yet.";return}
    // everyone on my own followers list follows me; on other lists, look each one up
    const mine=+id===+me.id&&kind==="followers";
    let fans=new Set();
    if(!mine&&l.some(u=>!u.fol&&!u.req&&u.id!==me.id)){
      try{fans=new Set(((await api("/api/followers/"+encodeURIComponent(me.id))).users||[]).map(u=>+u.id))}catch(e){}
      if(!box.isConnected)return;
    }
    box.innerHTML="";
    l.forEach(u=>{
      const r=document.createElement("div");r.className="card row";r.style.padding="10px 12px";r.style.marginBottom="8px";
      r.innerHTML=`${av(u.username,u.avatar_key,46)}<div class="sl u" style="min-width:0"><b style="color:var(--fg)">${nm(u.username,u.verified)}</b><div class="mut" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(u.bio||"")}</div></div>${u.id!==me.id?`<button class="btn ${u.fol||u.req?"ghost":""} sm">${u.fol?"Following":u.req?"Requested":mine||fans.has(+u.id)?"Follow back":"Follow"}</button>`:""}`;
      r.querySelector(".sl").onclick=()=>go("user",u.username);
      const b=r.querySelector("button");
      if(b)b.onclick=async()=>{
        if(u.req&&!(await sure("Cancel your follow request to @"+u.username+"?","Cancel request")))return;
        if(u.fol&&!(await sure("Unfollow @"+u.username+"?","Unfollow")))return;
        b.disabled=true;
        try{const r=await post("/api/follow/"+u.id);if(r&&r.requested)toast("Follow request sent to @"+u.username)}catch(e){toast(e.message)}
        const y=window.scrollY;
        usersPage(title,kind,id,back).then(()=>window.scrollTo(0,y));
      };
      box.appendChild(r);
    });
  }catch(e){if($("ul"))$("ul").textContent=e.message}
}

async function fetchSavedPostsList(){
  try{
    const res=await api("/api/saved");
    if(Array.isArray(res.posts))return res.posts;
    if(Array.isArray(res))return res;
  }catch{}
  try{
    const raw=JSON.parse(localStorage.getItem("tvs_saved_posts")||"[]");
    return Array.isArray(raw)?raw:[];
  }catch{return []}
}

async function renderProfileGrid(tabName, posts, re){
  const pp=$("pp");
  if(!pp)return;
  pp.className="pgrid";
  pp.innerHTML="";

  if(tabName==="saved"){
    pp.innerHTML=`<p class="mut" style="grid-column:1/-1">Loading saved...</p>`;
    const saved=await fetchSavedPostsList();
    pp.innerHTML="";
    if(!saved.length){
      pp.innerHTML=`<p class="mut" style="grid-column:1/-1;text-align:center">No saved posts yet.</p>`;
      return;
    }
    saved.forEach(p=>pp.appendChild(gridTile(p,()=>renderProfileGrid("saved",posts,re),true)));
    return;
  }

  if(!posts.length){
    pp.innerHTML=`<p class="mut" style="grid-column:1/-1">No posts yet.</p>`;
    return;
  }
  posts.forEach(p=>pp.appendChild(gridTile(p,re,false)));
}

// Profiles open at once: the last copy is shown right away, then the fresh one replaces it if anything changed.
// (Any change you make - post, follow, photo, name... - empties this memory, see api() in core.js.)
async function profile(name){
  const ck=String(name||"").toLowerCase(),C=window.__profC||(window.__profC={}),c=C[ck];
  if(!c)return profileDraw(name);
  const seq=window.__tvsActiveNavSeq;
  await profileDraw(name,c);
  try{
    const d=await api("/api/user/"+encodeURIComponent(name));
    C[ck]=d;
    if(seq===window.__tvsActiveNavSeq&&JSON.stringify(d)!==JSON.stringify(c))await profileDraw(name,d);
  }catch{}
}
async function profileDraw(name,pre){
  if(!pre)$("view").innerHTML="Loading...";
  const seq=window.__tvsActiveNavSeq;
  try{
    const d=pre||await api("/api/user/"+encodeURIComponent(name)),own=d.user.id===me.id;
    if(!pre)(window.__profC||(window.__profC={}))[String(name||"").toLowerCase()]=d;
    if(seq!==window.__tvsActiveNavSeq)return; // you already went somewhere else
    if(own&&typeof stCelebrate==="function")stCelebrate(d.user.ern,me.id);
    // someone else's profile (or yours, opened from a name) has a Back arrow to the place you came from
    const canBack=typeof navCanBack==="function"&&(navCanBack()||!own);
    // Privacy comes from the server: a private account shows its posts only to the owner and followers.
    const isPriv=!!d.locked;
    const privOn=own?!!(me.is_private||d.user.is_private):!!d.user.is_private;
    const privLabel=privOn?"&#128274; Private":"Public";
    const back=!own&&!d.is_following&&!d.requested&&d.counts.following>0&&await followsMe(d.user.id);
    if(seq!==window.__tvsActiveNavSeq)return;
    const fLabel=d.is_following?"Following":d.requested?"Requested":back?"Follow back":"Follow";
    // lists this person hid from everyone else
    const shut1=!own&&!!d.user.hide_followers,shut2=!own&&!!d.user.hide_following;
    const hidToast=()=>toast(hlT("This list is hidden"));
    $("view").innerHTML=`${canBack?`<div class="chh pbk"><button class="ic" id="pBk" aria-label="Back">${ic2("back",26)}</button><b style="font-size:17px;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap" translate="no">@${esc(d.user.username)}</b>${own?"":`<button class="ic pmore" id="pMore" aria-label="More" style="margin-inline-start:auto">${PM_IC.dots}</button>`}</div>`:""}<div class="card${d.user.verified==2?" goldcard":""}">
      <div class="row phead" style="gap:16px">
        <div style="position:relative" id="pAvWrap"><span id="pAvRing" style="display:inline-block;border-radius:50%;padding:3px;cursor:default">${av(d.user.username,d.user.avatar_key,84)}</span>${own?`<button class="camb" id="pAv" aria-label="Change photo">${ic2("cam",16)}</button>`:""}</div>
        <div class="stats sp" style="margin:0"><div><b>${d.counts.posts}</b>Posts</div><div class="u" id="fW"><b>${d.counts.followers}</b>Followers</div><div class="u" id="fG"><b>${d.counts.following}</b>Following</div></div>
      </div>
      <div class="row" style="gap:8px;margin:12px 0 2px"><h2 style="margin:0;font-size:20px"${own?` id="pSw"`:""}>${nm(d.user.username,d.user.verified)}${own?` <span aria-hidden="true" style="font-size:14px;cursor:pointer">&#9662;</span>`:""}</h2><span class="pill">${privLabel}</span></div>
      ${typeof champPills==="function"?champPills(d.user.username):""}
      <p class="mut" style="margin:0 0 12px" translate="no">${esc(d.user.bio||"")}</p>
      <div class="row pbtns">${own?`<button class="btn ghost sp" id="eB">Edit bio</button><button class="btn ghost sp" id="eN">Edit name</button>`:`<button class="btn ${d.is_following||d.requested?"ghost":""} sp" id="fB">${fLabel}</button><button class="btn ghost sp" id="mB">Message</button>`}<button class="btn ghost sp" id="shB">Share</button></div>
      ${own&&d.requests>0?`<button class="btn sp" id="fReq" style="width:100%;margin-top:10px">Follow requests (${d.requests})</button>`:""}
      ${own&&!isPriv?`<div class="row" style="justify-content:space-around;border-top:1px solid var(--line);margin-top:12px;padding-top:8px">
        <button type="button" class="ic on" id="ptPosts" aria-label="Posts" title="Posts">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
        </button>
        <button type="button" class="ic" id="ptSaved" aria-label="Saved" title="Saved">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
        </button>
      </div>`:""}
    </div><div id="pp" class="pgrid"></div>`;
    const pbk=$("pBk");if(pbk)pbk.onclick=()=>navGoBack();
    const re=()=>profile(name);
    // Gold ring on the photo while this person has a story; tap the photo to watch it
    if(!isPriv&&typeof fetchStoryGroups==="function"){
      fetchStoryGroups().then(groups=>{
        const gi=groups.findIndex(g=>String(g.uid)===String(d.user.id));
        const ring=$("pAvRing");if(!ring||gi<0)return;
        ring.style.background=groups[gi].seen?"rgba(160,160,160,.5)":"conic-gradient(from 210deg,#fff3c4,#e8c765,#b8860b,#f7df8e,#fff3c4)";
        ring.style.cursor="pointer";
        const inner=ring.firstElementChild;if(inner)inner.style.border="3px solid var(--card,#0b0b0b)";
        ring.onclick=()=>openStories(groups,gi);
      }).catch(()=>{});
    }
    // the list opens over the profile, so Back returns to the same place on it
    const openList=(title,kind)=>{navPush();keepKey=null;window.__tvsActiveNavSeq=++__navSeq;window.scrollTo(0,0);usersPage(title,kind,d.user.id,name)};
    const lockedToast=()=>toast("This account is private");
    $("fW").onclick=()=>isPriv?lockedToast():shut1?hidToast():openList("Followers","followers");
    $("fG").onclick=()=>isPriv?lockedToast():shut2?hidToast():openList("Following","following");
    if($("fReq"))$("fReq").onclick=()=>openFollowRequests(re);
    if(own){
      $("pAv").onclick=pickAvatar;
      if($("pSw")&&window.TVAcc){$("pSw").style.cursor="pointer";$("pSw").onclick=()=>{TVAcc.save(me,token);TVAcc.sheet(token)}}
      $("eN").onclick=async()=>{const n=await ask("New username (3-20 letters, numbers, _)",d.user.username);if(n===null||n.trim()===d.user.username)return;try{await post("/api/me",{username:n});me.username=n.trim();profile(n.trim())}catch(e){alert(e.message)}};
      $("eB").onclick=async()=>{const b=await ask("Your bio (160 characters)",d.user.bio||"");if(b!==null){await post("/api/me",{bio:b});re()}};
      const ptPosts=$("ptPosts"),ptSaved=$("ptSaved");
      if(ptPosts&&ptSaved){
        ptPosts.onclick=()=>{
          ptPosts.classList.add("on");
          ptSaved.classList.remove("on");
          renderProfileGrid("posts",d.posts||[],re);
        };
        ptSaved.onclick=()=>{
          ptSaved.classList.add("on");
          ptPosts.classList.remove("on");
          renderProfileGrid("saved",d.posts||[],re);
        };
      }
    }else{
      $("fB").onclick=async()=>{
        if(d.requested&&!(await sure("Cancel your follow request?","Cancel request")))return;
        if(d.is_following&&d.user.is_private&&!(await sure("Unfollow @"+d.user.username+"? You will need to ask again to see their posts.","Unfollow")))return;
        $("fB").disabled=true;
        try{const r=await post("/api/follow/"+d.user.id);if(r&&r.requested)toast("Follow request sent")}catch(e){toast(e.message)}
        re();
      };
      $("mB").onclick=()=>chat(d.user.id,d.user.username,d.user.avatar_key);
    }
    $("shB").onclick=()=>shareProfileSheet(d.user.username,SITE_URL()+"#user="+encodeURIComponent(d.user.username));
    if($("pMore"))$("pMore").onclick=()=>profileMenu(d,re);
    const pp=$("pp");
    if(isPriv){
      pp.className="card";
      pp.innerHTML=`<div style="text-align:center;padding:18px 8px">
        <div style="width:64px;height:64px;margin:0 auto 10px;border-radius:50%;border:2px solid var(--line,#d4af37);display:grid;place-items:center"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg></div>
        <div style="font-size:16px;font-weight:800;margin-bottom:4px">This account is private</div>
        <div class="mut" style="font-size:13px">${d.requested?"Your follow request is waiting for @"+esc(d.user.username)+".":"Follow @"+esc(d.user.username)+" to see their posts and stories."}</div>
      </div>`;
    }else{
      await renderProfileGrid("posts",d.posts||[],re);
    }
  }catch(e){$("view").textContent=e.message}
}

/* Follow requests for a private account: accept or decline */
async function openFollowRequests(after){
  const s=$("sheet");if(!s)return;
  s.classList.remove("hidden");
  s.innerHTML=`<div><b style="font-size:16px">Follow requests</b><div id="frList" class="mut" style="max-height:60vh;overflow-y:auto;margin:8px 0">Loading...</div><button id="frClose">Close</button></div>`;
  const close=()=>{s.classList.add("hidden");if(typeof after==="function")after()};
  s.onclick=e=>{if(e.target===s)close()};
  $("frClose").onclick=close;
  const draw=async()=>{
    const box=$("frList");if(!box)return;
    let l=[];try{l=(await api("/api/requests")).requests||[]}catch(e){box.textContent=e.message;return}
    if(typeof refreshRequestsDot==="function")refreshRequestsDot();
    if(!l.length){box.innerHTML=`<p class="mut">No follow requests.</p>`;return}
    box.innerHTML=l.map(u=>`<div class="row" style="gap:10px;padding:8px 2px;border-bottom:1px solid rgba(255,255,255,.06)">
      <span class="u" data-un="${esc(u.username)}">${av(u.username,u.avatar_key,40)}</span>
      <div class="u" data-un="${esc(u.username)}" style="min-width:0;flex:1"><b>${nm(u.username,u.verified)}</b><div class="mut" style="font-size:11px">${ago(u.created_at)}</div></div>
      <button class="btn sm" data-acc="${u.id}">Accept</button><button class="btn ghost sm" data-dec="${u.id}">Decline</button></div>`).join("");
    box.querySelectorAll("[data-un]").forEach(el=>el.onclick=()=>{s.classList.add("hidden");go("user",el.dataset.un)});
    box.querySelectorAll("[data-acc],[data-dec]").forEach(b=>b.onclick=async()=>{
      const row=b.closest(".row");
      row.querySelectorAll("[data-acc],[data-dec]").forEach(x=>x.disabled=true);
      const uid=b.dataset.acc||b.dataset.dec,u=l.find(x=>String(x.id)===String(uid))||{};
      try{await post("/api/requests/"+uid+"/"+(b.dataset.acc?"accept":"decline"))}catch(e){toast(e.message);draw();return}
      if(typeof refreshRequestsDot==="function")refreshRequestsDot();
      if(!b.dataset.acc){toast("Request declined");row.remove();return}
      toast("@"+u.username+" now follows you");
      // After Accept: offer "Follow back" (like Instagram), unless you already follow them
      row.querySelectorAll("[data-acc],[data-dec]").forEach(x=>x.remove());
      const fb=document.createElement("button");fb.className="btn sm";
      const paint=(f,r)=>{fb.textContent=f?"Following":r?"Requested":"Follow back";fb.classList.toggle("ghost",!!(f||r));fb.disabled=!!(f||r)};
      paint(u.fol,u.req);
      fb.onclick=async()=>{fb.disabled=true;try{const r=await post("/api/follow/"+uid);paint(r&&r.following,r&&r.requested);toast(r&&r.requested?"Follow request sent":"You follow @"+u.username+" too")}catch(e){toast(e.message);fb.disabled=false}};
      row.appendChild(fb);
    });
  };
  draw();
}
window.openFollowRequests=openFollowRequests;

// ---------- ⋯ on someone's profile: About this account, link, share, unfollow, block, report ----------
const PM_IC={
  dots:'<svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6"/><circle cx="12" cy="7.6" r=".6" fill="currentColor"/>',
  link:'<path d="M10 14a5 5 0 0 0 7.1 0l3-3a5 5 0 0 0-7.1-7.1l-1.5 1.5"/><path d="M14 10a5 5 0 0 0-7.1 0l-3 3a5 5 0 0 0 7.1 7.1l1.5-1.5"/>',
  share:'<path d="M12 15V3"/><path d="M7.5 7.5L12 3l4.5 4.5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>',
  unf:'<circle cx="10" cy="8" r="4"/><path d="M2.5 21a7.5 7.5 0 0 1 15 0"/><path d="M16.5 11h6"/>',
  block:'<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>',
  report:'<path d="M12 3a9 9 0 0 1 0 18H4.5l1.6-2.6A9 9 0 0 1 12 3z"/><path d="M12 8v5"/><circle cx="12" cy="16.2" r=".6" fill="currentColor"/>'
};
function pmCss(){
  if(document.getElementById("pmCss"))return;
  const st=document.createElement("style");st.id="pmCss";
  st.textContent=`.pmore{margin-inline-start:auto;color:var(--fg)}
.pm-bg{position:fixed;inset:0;z-index:400;background:rgba(0,0,0,.35)}
.pm{position:fixed;z-index:401;inset-inline-end:12px;width:min(290px,calc(100vw - 24px));padding:6px;border-radius:22px;background:var(--card,#131211);color:var(--fg,#f5f5f5);border:1px solid var(--line,rgba(212,175,55,.36));box-shadow:0 22px 60px rgba(0,0,0,.55);animation:pmIn .16s ease-out;transform-origin:top right}
[dir=rtl] .pm{transform-origin:top left}
@keyframes pmIn{from{opacity:0;transform:scale(.92)}to{opacity:1;transform:none}}
.pm-i{display:flex;align-items:center;gap:14px;width:100%;padding:13px 14px;border:0;border-radius:15px;background:none;color:inherit;font-size:16px;font-weight:600;text-align:start;cursor:pointer}
.pm-i:active{background:rgba(127,127,127,.14)}
.pm-i svg{flex:0 0 24px}
.pm-i.red{color:#ef4444}
.pm-sep{height:1px;margin:4px 12px;background:var(--line,rgba(255,255,255,.1))}
.ab-h{display:flex;flex-direction:column;align-items:center;gap:8px;padding:6px 0 12px}
.ab-r{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:13px 4px;border-bottom:1px solid var(--line)}
.ab-r span:first-child{color:var(--mut)}`;
  document.head.appendChild(st);
}
function profileMenu(d,re){
  pmCss();
  const u=d.user,url=SITE_URL()+"#user="+encodeURIComponent(u.username);
  const close=()=>{bg.remove();m.remove()};
  const items=[
    ["info","About this account",()=>aboutAccount(d)],
    ["link","Copy profile link",async()=>{try{await navigator.clipboard.writeText(url);toast("Link copied")}catch(e){toast(url)}}],
    ["share","Share this profile",()=>shareProfileSheet(u.username,url)],
    d.is_following||d.requested?["unf",d.is_following?"Unfollow":"Cancel request",async()=>{
      if(!(await sure(d.is_following?"Unfollow @"+u.username+"?":"Cancel your follow request?",d.is_following?"Unfollow":"Cancel request")))return;
      try{await post("/api/follow/"+u.id)}catch(e){toast(e.message)}re();
    }]:null,
    "-",
    ["block","Block",async()=>{
      if(!(await sure("Block @"+u.username+"?","Block")))return;
      try{await post("/api/block/"+u.id);KEEP.clear();toast("Blocked");if(typeof navGoBack==="function")navGoBack();else go("home")}catch(e){toast(e.message)}
    },"red"],
    ["report","Report",()=>reportAccount(u),"red"]
  ].filter(Boolean);
  const bg=document.createElement("div");bg.className="pm-bg";bg.onclick=close;
  const m=document.createElement("div");m.className="pm";m.setAttribute("role","menu");
  m.innerHTML=items.map((x,i)=>x==="-"?'<div class="pm-sep"></div>':`<button type="button" class="pm-i ${x[3]||""}" data-i="${i}"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${PM_IC[x[0]]}</svg><span>${x[1]}</span></button>`).join("");
  const b=$("pMore"),r=b?b.getBoundingClientRect():{bottom:60};
  m.style.top=Math.round(r.bottom+6)+"px";
  if(document.documentElement.dir==="rtl"||getComputedStyle(document.body).direction==="rtl")m.setAttribute("dir","rtl");
  m.onclick=e=>{const t=e.target.closest("[data-i]");if(!t)return;close();items[+t.dataset.i][2]()};
  document.body.appendChild(bg);document.body.appendChild(m);
}
// About this account: when they joined (month and year), public or private, verified
function aboutAccount(d){
  pmCss();
  const u=d.user,s=$("sheet");if(!s)return;
  let joined="—";
  try{if(u.created_at)joined=new Date(u.created_at*1000).toLocaleDateString((window.I18N&&I18N.lang)||undefined,{month:"long",year:"numeric"})}catch(e){}
  s.classList.remove("hidden");
  s.innerHTML=`<div><div class="ab-h">${av(u.username,u.avatar_key,84)}<b style="font-size:17px">${nm(u.username,u.verified)}</b><b>About this account</b></div>
    <div class="ab-r"><span>Date joined</span><b translate="no">${esc(joined)}</b></div>
    <div class="ab-r"><span>Account</span><b>${u.is_private?"Private":"Public"}</b></div>
    <div class="ab-r"><span>Verified</span><b>${u.verified?vb(u.verified):"—"}</b></div>
    <button id="abX" style="margin-top:8px">Close</button></div>`;
  s.onclick=e=>{if(e.target===s)s.classList.add("hidden")};
  $("abX").onclick=()=>s.classList.add("hidden");
}
// Report an account: pick a reason (one report per day per account)
function reportAccount(u){
  const s=$("sheet");if(!s)return;
  const R=[["Spam","Report: spam"],["Fake account","Report: fake account"],["Harassment or hate","Report: harassment or hate"],["Nudity or violence","Report: nudity or violence"],["False information","Report: false information"]];
  s.classList.remove("hidden");
  s.innerHTML=`<div><b style="display:block;margin:4px 0 8px" translate="no">@${esc(u.username)}</b>${R.map(r=>`<button data-r="${r[0]}">${r[1]}</button>`).join("")}<button data-x="1">Cancel</button></div>`;
  s.onclick=async e=>{
    if(e.target===s){s.classList.add("hidden");return}
    const b=e.target.closest("button");if(!b)return;
    s.classList.add("hidden");
    if(!b.dataset.r)return;
    try{await post("/api/report/user/"+u.id,{reason:b.dataset.r});toast("Thanks. We will review this account.")}catch(er){toast(er.message)}
  };
}
