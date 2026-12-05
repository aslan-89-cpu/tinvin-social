async function home(){
  const v=$("view");
  if(!v)return;
  const oldTabs=document.getElementById("feedTopTabs");
  if(oldTabs)oldTabs.remove();
  const mode=window.__tvsFeedMode||"for-you";
  v.innerHTML=`<div class="card"><b>Home Feed</b><div id="feed" class="mut" style="margin-top:8px">Loading...</div></div>`;
  try{
    const d=await api(mode==="following"?"/api/feed?f=1":"/api/feed");
    const box=$("feed");
    if(!box)return;
    const posts=Array.isArray(d.posts)?d.posts:[];
    if(!posts.length){
      box.innerHTML=`<p class="mut">No posts yet. Follow someone or create a new post.</p>`;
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