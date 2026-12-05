"use strict";

function pickAvatar(){
  const open=()=>{const i=document.createElement("input");i.type="file";i.accept="image/*";i.onchange=()=>{const f=i.files[0];if(f)cropAvatar(f)};i.click()};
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

async function usersPage(title,kind,id,back){
  $("view").innerHTML=`<div class="chh"><button class="ic" id="uBk" aria-label="Back">${ic2("back",26)}</button><b style="font-size:18px">${esc(title)}</b></div><div id="ul" class="mut">Loading...</div>`;
  $("uBk").onclick=()=>profile(back);
  try{
    const l=(await api("/api/"+kind+"/"+id)).users,box=$("ul");
    if(!l.length){box.textContent="No one yet.";return}
    box.innerHTML="";
    l.forEach(u=>{
      const r=document.createElement("div");r.className="card row";r.style.padding="10px 12px";r.style.marginBottom="8px";
      r.innerHTML=`${av(u.username,u.avatar_key,46)}<div class="sl u" style="min-width:0"><b style="color:var(--fg)">${nm(u.username,u.verified)}</b><div class="mut" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(u.bio||"")}</div></div>${u.id!==me.id?`<button class="btn ${u.fol?"ghost":""} sm">${u.fol?"Following":"Follow"}</button>`:""}`;
      r.querySelector(".sl").onclick=()=>go("user",u.username);
      const b=r.querySelector("button");
      if(b)b.onclick=async()=>{try{await post("/api/follow/"+u.id);usersPage(title,kind,id,back)}catch(e){alert(e.message)}};
      box.appendChild(r);
    });
  }catch(e){$("ul").textContent=e.message}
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

async function profile(name){
  $("view").innerHTML="Loading...";
  try{
    const d=await api("/api/user/"+encodeURIComponent(name)),own=d.user.id===me.id;
    const isPriv=(d.user.is_private||d.user.private||getProfilePrivacy(d.user.id)==="private")&&!own&&!d.is_following;
    const privLabel=own?(getProfilePrivacy(d.user.id)==="private"?"Private":"Public"):(isPriv?"Private":"Public");
    $("view").innerHTML=`<div class="card${d.user.verified==2?" goldcard":""}">
      <div class="row" style="gap:16px">
        <div style="position:relative">${av(d.user.username,d.user.avatar_key,84)}${own?`<button class="camb" id="pAv" aria-label="Change photo">${ic2("cam",16)}</button>`:""}</div>
        <div class="stats sp" style="margin:0"><div><b>${d.counts.posts}</b>Posts</div><div class="u" id="fW"><b>${d.counts.followers}</b>Followers</div><div class="u" id="fG"><b>${d.counts.following}</b>Following</div></div>
      </div>
      <div class="row" style="gap:8px;margin:12px 0 2px"><h2 style="margin:0;font-size:20px">${nm(d.user.username,d.user.verified)}</h2><span class="pill">${privLabel}</span></div>
      <p class="mut" style="margin:0 0 12px">${esc(d.user.bio||"")}</p>
      <div class="row pbtns">${own?`<button class="btn ghost sp" id="eB">Edit bio</button><button class="btn ghost sp" id="eN">Edit name</button>`:`<button class="btn sp" id="fB">${d.is_following?"Following":"Follow"}</button><button class="btn ghost sp" id="mB">Message</button>`}<button class="btn ghost sp" id="shB">Share</button></div>
      ${own&&!isPriv?`<div class="row" style="justify-content:space-around;border-top:1px solid var(--line);margin-top:12px;padding-top:8px">
        <button type="button" class="ic on" id="ptPosts" aria-label="Posts" title="Posts">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
        </button>
        <button type="button" class="ic" id="ptSaved" aria-label="Saved" title="Saved">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/></svg>
        </button>
      </div>`:""}
    </div><div id="pp" class="pgrid"></div>`;
    const re=()=>profile(name);
    $("fW").onclick=()=>usersPage("Followers","followers",d.user.id,name);
    $("fG").onclick=()=>usersPage("Following","following",d.user.id,name);
    if(own){
      $("pAv").onclick=pickAvatar;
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
      $("fB").onclick=async()=>{await post("/api/follow/"+d.user.id);re()};
      $("mB").onclick=()=>chat(d.user.id,d.user.username,d.user.avatar_key);
    }
    $("shB").onclick=()=>shareIt("@"+d.user.username+" on TinVin Social",SITE_URL()+"#user="+encodeURIComponent(d.user.username));
    const pp=$("pp");
    if(isPriv){
      pp.className="card";
      pp.innerHTML=`<p class="mut" style="margin:0;text-align:center">This profile is private. Follow @${esc(d.user.username)} to see posts and profile details.</p>`;
    }else{
      await renderProfileGrid("posts",d.posts||[],re);
    }
  }catch(e){$("view").textContent=e.message}
}
/* TinVin Social — Real Private Lock Enforcement */
(function enforceRealPrivateLock(){
  if(window.__tvsRealPrivateLock) return;
  window.__tvsRealPrivateLock = true;

  function normState(v){
    if(v === 1 || v === true) return "private";
    if(v === 0 || v === false) return "public";
    if(typeof v === "string"){
      const s = v.trim().toLowerCase();
      if(s === "private" || s === "1" || s === "true") return "private";
      if(s === "public" || s === "0" || s === "false") return "public";
    }
    return null;
  }

  function saveLockState(modeVal){
    const m = normState(modeVal) || "public";
    try{
      if(typeof safeSet === "function") safeSet("tvs_profile_privacy", m);
      if(typeof me === "object" && me){
        me.privacy = m;
        me.private = m === "private" ? 1 : 0;
        me.is_private = m === "private" ? 1 : 0;
        if(me.id != null && typeof safeGet === "function"){
          const map = JSON.parse(safeGet("tvs_priv") || "{}");
          map[String(me.id)] = m;
          safeSet("tvs_priv", JSON.stringify(map));
        }
      }
    }catch{}
    return m;
  }

  function readLockStateForUser(u, fallbackId){
    const uid = (u && (u.id || u.uid || u.user_id)) || fallbackId || null;
    const isSelf = !!(typeof me === "object" && me && (
      (uid != null && String(uid) === String(me.id)) ||
      (u && u.username && me.username && String(u.username).toLowerCase() === String(me.username).toLowerCase())
    ));

    if(isSelf){
      if(typeof me === "object" && me){
        const fromMe = normState(me.privacy ?? me.is_private ?? me.private);
        if(fromMe) return fromMe;
      }
      try{
        if(typeof safeGet === "function"){
          const localTop = normState(safeGet("tvs_profile_privacy"));
          if(localTop) return localTop;
        }
      }catch{}
    }

    const fromObj = u ? (normState(u.privacy) || normState(u.is_private) || normState(u.private)) : null;
    if(fromObj) return fromObj;

    try{
      if(uid != null && typeof safeGet === "function"){
        const map = JSON.parse(safeGet("tvs_priv") || "{}");
        const fromMap = normState(map[String(uid)]);
        if(fromMap) return fromMap;
      }
    }catch{}

    return "public";
  }

  async function applyLockToBackend(modeVal){
    const m = saveLockState(modeVal);
    if(typeof post === "function"){
      const payload = { privacy: m, private: m === "private" ? 1 : 0, is_private: m === "private" ? 1 : 0 };
      try{ await post("/api/me", payload); }catch{}
      try{ await post("/api/privacy", payload); }catch{}
    }
    if(typeof toast === "function"){
      toast(m === "private" ? "Account locked (Private)" : "Account unlocked (Public)");
    }
    return m;
  }

  function lockProfileView(viewEl, targetUsername, isPrivateLocked){
    if(!viewEl) return;
    const existingLock = viewEl.querySelector("#tvsPrivateLockCard");
    if(!isPrivateLocked){
      if(existingLock) existingLock.remove();
      return;
    }

    const targets = viewEl.querySelectorAll("#posts, #pPosts, .pgrid, .posts, .profile-posts, [data-posts]");
    targets.forEach(box => {
      box.innerHTML = "";
      box.style.display = "none";
    });

    if(!existingLock){
      const cardEl = document.createElement("div");
      cardEl.id = "tvsPrivateLockCard";
      cardEl.className = "card";
      cardEl.style.cssText = "text-align:center;padding:24px 16px;margin-top:12px";
      cardEl.innerHTML = `
        <div style="font-size:16px;font-weight:700;margin-bottom:6px">This account is private</div>
        <div class="mut" style="font-size:13px">Follow @${esc(targetUsername || "user")} to see their posts.</div>
      `;
      viewEl.appendChild(cardEl);
    }
  }

  document.addEventListener("change", e => {
    const el = e.target;
    if(!el) return;
    if(el.tagName === "SELECT"){
      const chosen = normState(el.value) || normState((el.options[el.selectedIndex] || {}).textContent);
      if(chosen){
        e.stopPropagation();
        applyLockToBackend(chosen);
      }
    }else if(el.type === "checkbox"){
      const ctx = ((el.closest("label, .row, div, li") || el.parentElement || {}).textContent || "");
      if(/private|privacy/i.test(ctx)){
        e.stopPropagation();
        applyLockToBackend(el.checked ? "private" : "public");
      }
    }
  }, true);

  document.addEventListener("click", e => {
    const btn = e.target && e.target.closest ? e.target.closest("button") : null;
    if(!btn) return;
    const txt = (btn.textContent || "").trim().toLowerCase();
    const ctx = ((btn.closest(".row, div, li") || btn.parentElement || {}).textContent || "");
    if((txt === "public" || txt === "private") && (/privacy|profile|account/i.test(ctx) || btn.id === "tvsPrivacyBtn")){
      e.preventDefault();
      e.stopPropagation();
      const cur = readLockStateForUser(typeof me === "object" ? me : null, typeof me === "object" && me ? me.id : null);
      const next = cur === "private" ? "public" : "private";
      applyLockToBackend(next);
    }
  }, true);

  const origProfile = typeof window.profile === "function" ? window.profile : null;
  if(origProfile){
    window.profile = async function(username){
      await origProfile.apply(this, arguments);
      const v = typeof $ === "function" ? $("view") : document.getElementById("view");
      if(!v) return;

      const uname = username || (typeof me === "object" && me ? me.username : "") || "";
      const isSelf = !!(typeof me === "object" && me && uname && String(uname).toLowerCase() === String(me.username || "").toLowerCase());

      let uObj = isSelf ? me : { username: uname };
      if(!isSelf && uname && typeof api === "function"){
        try{
          const res = await api("/api/user/" + encodeURIComponent(uname));
          if(res && res.user) uObj = res.user;
        }catch{}
      }

      const state = readLockStateForUser(uObj, uObj && (uObj.id || uObj.uid));
      let following = !!(uObj && (uObj.following || uObj.is_following || uObj.followed_by_me));
      if(!isSelf && !following && typeof me === "object" && me && me.id && typeof api === "function"){
        try{
          const fRes = await api("/api/following/" + encodeURIComponent(me.id));
          const list = Array.isArray(fRes.users) ? fRes.users : [];
          following = list.some(x =>
            (x.username && String(x.username).toLowerCase() === String(uname).toLowerCase()) ||
            (uObj && uObj.id && (x.id || x.uid) && String(x.id || x.uid) === String(uObj.id))
          );
        }catch{}
      }

      const shouldLock = !isSelf && state === "private" && !following;
      lockProfileView(v, uname, shouldLock);
    };
  }
})();