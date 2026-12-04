"use strict";

async function worldPage(){
  $("view").innerHTML=`<div class="card" style="padding:12px"><div class="row" style="margin-bottom:8px"><b style="font-size:17px">${T("World")}</b><span class="sp"></span><button class="btn sm" id="rsV">Voice room</button><button class="btn ghost sm" id="rsL">Go live</button></div><div id="rsl" class="mut" style="font-size:13px"></div></div><div id="wfeed" class="pgrid">Loading...</div>`;
  $("rsV").onclick=()=>newRoom("room");$("rsL").onclick=()=>newRoom("live");
  loadWorldRooms();
  loadWorldFeed();
}

async function loadWorldRooms(){
  const box=$("rsl");if(!box)return;
  try{
    const l=(await api("/api/rooms")).rooms;
    if(!l.length){box.textContent="No live rooms right now.";return}
    box.innerHTML=`<div class="lvl"></div>`;
    const row=box.querySelector(".lvl");
    l.forEach(r=>{
      const c=document.createElement("div");c.className="lvc";
      c.innerHTML=`<span class="lvb ${r.kind==="live"?"":"rm"}">${r.kind==="live"?"LIVE":"ROOM"}</span><div style="font-weight:700;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;color:var(--fg)">${esc(r.title)}</div><div class="row" style="gap:6px;margin-top:6px">${av(r.username,r.av,22)}<span class="mut" style="font-size:12px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis">@${esc(r.username)}</span></div><div class="mut" style="font-size:11px;margin-top:4px">${r.n} here</div>`;
      c.onclick=()=>openRoomTarget(r);row.appendChild(c);
    });
  }catch{box.textContent=""}
}

async function loadWorldFeed(){
  const box=$("wfeed");if(!box)return;
  try{
    const raw=(await api("/api/feed?f=0")).posts;
    const posts=mergeWorldPosts(raw);
    box.innerHTML="";
    if(!posts.length){box.innerHTML=`<p class="mut" style="grid-column:1/-1">No world posts yet.</p>`;return}
    posts.forEach(p=>box.appendChild(gridTile(p,loadWorldFeed,true)));
  }catch{
    const posts=mergeWorldPosts([]);
    box.innerHTML="";
    if(!posts.length){box.innerHTML=`<p class="mut" style="grid-column:1/-1">No world posts yet.</p>`;return}
    posts.forEach(p=>box.appendChild(gridTile(p,loadWorldFeed,true)));
  }
}

let sq="";
function search(){
  $("view").innerHTML=`<div class="card"><input id="sI" placeholder="Search people or posts" maxlength="50" value="${esc(sq)}"></div><div id="sR"></div>`;
  const hint=`<p class="mut">Type at least 2 characters.</p>`;
  const run=async()=>{
    sq=$("sI").value.trim();const box=$("sR");
    if(sq.length<2){box.innerHTML=hint;return}
    box.textContent="Searching...";
    try{
      const d=await api("/api/search?q="+encodeURIComponent(sq));
      box.innerHTML="";
      if(!d.users.length&&!d.posts.length){box.innerHTML=`<p class="mut">No results.</p>`;return}
      if(d.users.length){
        const c=document.createElement("div");c.className="card";
        c.innerHTML=`<b>People</b>`+d.users.map(u=>`<div class="row u" data-n="${esc(u.username)}" style="padding:10px 0;border-top:1px solid var(--line)">${av(u.username,u.avatar_key,38)}<b>${nm(u.username,u.verified)}</b><span class="mut">${esc(u.bio||"")}</span></div>`).join("");
        c.querySelectorAll("[data-n]").forEach(r=>r.onclick=()=>go("user",r.dataset.n));
        box.appendChild(c);
      }
      d.posts.forEach(p=>box.appendChild(card(p,run)));
    }catch(e){box.textContent=e.message}
  };
  let t;$("sI").oninput=()=>{clearTimeout(t);t=setTimeout(run,400)};
  if(sq)run();else $("sR").innerHTML=hint;
}