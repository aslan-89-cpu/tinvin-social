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
      <div class="row pbtns">${own?`<button class="btn ghost sp" id="eB">Edit bio</button><button class="btn ghost sp" id="eN">Edit name</button>`:`<button class="btn sp" id="fB">${d.is_following?"Following":"Follow"}</button><button class="btn ghost sp" id="mB">Message</button>`}<button class="btn ghost sp" id="shB">Share</button></div></div><div id="pp" class="pgrid"></div>`;
    const re=()=>profile(name);
    $("fW").onclick=()=>usersPage("Followers","followers",d.user.id,name);
    $("fG").onclick=()=>usersPage("Following","following",d.user.id,name);
    if(own){
      $("pAv").onclick=pickAvatar;
      $("eN").onclick=async()=>{const n=await ask("New username (3-20 letters, numbers, _)",d.user.username);if(n===null||n.trim()===d.user.username)return;try{await post("/api/me",{username:n});me.username=n.trim();profile(n.trim())}catch(e){alert(e.message)}};
      $("eB").onclick=async()=>{const b=await ask("Your bio (160 characters)",d.user.bio||"");if(b!==null){await post("/api/me",{bio:b});re()}};
    }else{
      $("fB").onclick=async()=>{await post("/api/follow/"+d.user.id);re()};
      $("mB").onclick=()=>chat(d.user.id,d.user.username,d.user.avatar_key);
    }
    $("shB").onclick=()=>shareIt("@"+d.user.username+" on TinVin Social",SITE_URL()+"#user="+encodeURIComponent(d.user.username));
    const pp=$("pp");
    if(isPriv){
      pp.className="card";
      pp.innerHTML=`<p class="mut" style="margin:0;text-align:center">This profile is private. Follow @${esc(d.user.username)} to see posts and profile details.</p>`;
    }else if(!d.posts.length){
      pp.className="pgrid";
      pp.innerHTML=`<p class="mut" style="grid-column:1/-1">No posts yet.</p>`;
    }else{
      pp.className="pgrid";
      d.posts.forEach(p=>pp.appendChild(gridTile(p,re,false)));
    }
  }catch(e){$("view").textContent=e.message}
}