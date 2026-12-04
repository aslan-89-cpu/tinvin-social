"use strict";

async function home(){
  $("view").innerHTML=`<div class="str" id="str"></div><div class="lvs" id="lvs"></div><div id="feed">Loading...</div>`;
  loadStories();loadRooms();loadFeed();
}

function newPost(){
  const s=$("sheet");s.classList.remove("hidden");
  s.innerHTML=`<div><b>New post</b><textarea id="npT" maxlength="500" placeholder="What's on your mind?" style="margin-top:8px"></textarea><input id="npF" type="file" accept="image/jpeg,image/png,image/webp,image/gif"><label class="row" style="padding:6px 2px;font-size:13px;cursor:pointer"><input type="checkbox" id="npW" checked style="width:auto;margin:0"><span>Also publish to World feed</span></label><div class="err" id="npM"></div><button class="btn" id="npS">Post</button><button id="npX">Cancel</button></div>`;
  s.onclick=e=>{if(e.target===s)s.classList.add("hidden")};
  $("npX").onclick=()=>s.classList.add("hidden");
  $("npS").onclick=async()=>{
    $("npM").textContent="";$("npS").disabled=true;
    try{
      let image=null;const f=$("npF").files[0];
      if(f){const b=f.type==="image/gif"?f:await shrink(f,1600);image=(await api("/api/upload",{method:"POST",raw:true,headers:{"Content-Type":b.type},body:b})).key}
      const res=await post("/api/post",{text:$("npT").value,image,world:$("npW").checked?1:0});
      if($("npW").checked){
        saveSharedPost({
          id:res.id||Date.now(),
          uid:me.id,
          username:me.username,
          av:me.avatar_key,
          verified:me.verified,
          text:$("npT").value.trim(),
          image_key:image,
          likes:0,
          comments:0,
          liked:false,
          created_at:Math.floor(Date.now()/1000)
        });
      }
      s.classList.add("hidden");
      go($("npW").checked?"rooms":"home");
    }catch(e){$("npM").textContent=e.message;$("npS").disabled=false}
  };
  setTimeout(()=>{const t=$("npT");if(t)t.focus()},60);
}

async function loadFeed(){
  try{
    const posts=(await api("/api/feed?f=1")).posts;
    const box=$("feed");box.innerHTML="";
    if(!posts.length)box.innerHTML=`<p class="mut">No posts from friends yet. Explore <b>World</b> below to discover people!</p>`;
    posts.forEach(p=>box.appendChild(card(p,loadFeed)));
  }catch(e){$("feed").textContent=e.message}
}

async function loadStories(){
  const box=$("str");if(!box)return;
  box.innerHTML=`<div class="sc" id="sAdd"><div class="sr add"><div>+</div></div>Add story</div>`;
  $("sAdd").onclick=newStory;
  try{
    const all=(await api("/api/stories")).stories,by=new Map();
    all.forEach(x=>{if(!by.has(x.uid))by.set(x.uid,[]);by.get(x.uid).push(x)});
    [...by.values()].sort((a,b)=>(b[0].uid===me.id)-(a[0].uid===me.id)||b[b.length-1].id-a[a.length-1].id).forEach(l=>{
      const c=document.createElement("div");c.className="sc";
      c.innerHTML=`<div class="sr">${av(l[0].username,l[0].av,54)}</div>${l[0].uid===me.id?"You":esc(l[0].username.slice(0,9))}`;
      c.onclick=()=>viewStories(l);box.appendChild(c);
    });
  }catch{}
}

function viewStories(list,i=0){
  const o=document.createElement("div");o.className="sv";document.body.appendChild(o);
  let t;const close=()=>{clearTimeout(t);o.remove()};
  const show=()=>{
    clearTimeout(t);
    if(i>=list.length)return close();
    if(i<0)i=0;
    const x=list[i];
    o.innerHTML=`<div class="sb">${list.map((_,k)=>`<span class="${k<=i?"on":""}"></span>`).join("")}</div>
      <div class="sh"><b>${nm(x.username,x.verified)}</b><span class="mut">${ago(x.created_at)}</span><span class="sp"></span>${x.uid===me.id?`<button class="ic" data-d aria-label="Delete" style="color:#f87171;font-weight:700">Delete</button>`:""}<button class="ic" data-x aria-label="Close" style="font-size:20px">&#10005;</button></div>
      <div class="sm">${x.image_key?`<img src="${API}/img/${x.image_key}" alt="">`:""}${x.text?`<p>${esc(x.text)}</p>`:""}</div>
      <div class="st"><i data-p></i><i data-n></i></div>`;
    o.querySelector("[data-x]").onclick=close;
    o.querySelector("[data-p]").onclick=()=>{i--;show()};
    o.querySelector("[data-n]").onclick=()=>{i++;show()};
    const dl=o.querySelector("[data-d]");
    if(dl)dl.onclick=async()=>{clearTimeout(t);if(!await sure("Delete this story?","Delete")){show();return}try{await api("/api/story/"+x.id,{method:"DELETE"});close();go("home")}catch(e){alert(e.message)}};
    t=setTimeout(()=>{i++;show()},7000);
  };
  show();
}

function newStory(){
  const s=$("sheet");s.classList.remove("hidden");
  s.innerHTML=`<div><b>New story</b><p class="mut" style="margin:4px 0">Visible for 24 hours.</p><input id="stT" maxlength="200" placeholder="Text (optional)"><input id="stF" type="file" accept="image/jpeg,image/png,image/webp,image/gif"><div class="err" id="stM"></div><button class="btn" id="stS">Share story</button><button id="stX">Cancel</button></div>`;
  s.onclick=e=>{if(e.target===s)s.classList.add("hidden")};
  $("stX").onclick=()=>s.classList.add("hidden");
  $("stS").onclick=async()=>{
    $("stM").textContent="";$("stS").disabled=true;
    try{
      let image=null;const f=$("stF").files[0];
      if(f)image=(await api("/api/upload",{method:"POST",raw:true,headers:{"Content-Type":f.type},body:f})).key;
      await post("/api/story",{text:$("stT").value,image});
      s.classList.add("hidden");go("home");
    }catch(e){$("stM").textContent=e.message;$("stS").disabled=false}
  };
}

async function loadRooms(){
  const box=$("lvs");if(!box)return;
  try{
    const l=(await api("/api/rooms")).rooms;
    if(!l.length){box.innerHTML="";return}
    box.innerHTML=`<div class="lvh">Live now</div><div class="lvl"></div>`;
    const row=box.querySelector(".lvl");
    l.forEach(r=>{
      const c=document.createElement("div");c.className="lvc";
      c.innerHTML=`<span class="lvb ${r.kind==="live"?"":"rm"}">${r.kind==="live"?"LIVE":"ROOM"}</span><div style="font-weight:700;overflow:hidden;white-space:nowrap;text-overflow:ellipsis">${esc(r.title)}</div><div class="row" style="gap:6px;margin-top:6px">${av(r.username,r.av,22)}<span class="mut" style="font-size:12px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis">@${esc(r.username)}</span></div><div class="mut" style="font-size:11px;margin-top:4px">${r.n} here</div>`;
      c.onclick=()=>openRoomTarget(r);row.appendChild(c);
    });
  }catch{}
}

function newRoom(kind){
  const live=kind==="live",s=$("sheet");s.classList.remove("hidden");
  s.innerHTML=`<div><b>${live?"Go live":"Start a voice room"}</b><input id="nrT" maxlength="60" placeholder="Title" style="margin-top:8px"><p class="mut" style="font-size:12px;margin:2px 0 6px">${live?"Your camera and microphone are shared with everyone watching.":"Anyone can listen. Tap Speak to talk (up to 8 speakers)."}</p><div class="err" id="nrM"></div><button class="btn" id="nrS">${live?"Start live":"Start room"}</button><button id="nrX">Cancel</button></div>`;
  s.onclick=e=>{if(e.target===s)s.classList.add("hidden")};
  $("nrX").onclick=()=>s.classList.add("hidden");
  $("nrS").onclick=async()=>{
    $("nrS").disabled=true;
    try{const r=await post("/api/room",{kind,title:$("nrT").value});s.classList.add("hidden");openRoomTarget({id:r.id,kind})}
    catch(e){$("nrM").textContent=e.message;$("nrS").disabled=false}
  };
}