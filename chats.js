async function chats(){
  $("view").innerHTML=`<div class="glass"><h4>${esc(T("Chats"))}</h4><div id="cl" class="mut">Loading...</div></div>`;
  try{
    const l=(await api("/api/chats")).chats,box=$("cl");
    if(!l.length){box.textContent="No chats yet. Open someone's profile and tap Message.";return}
    box.innerHTML="";
    l.forEach(c=>{
      const r=document.createElement("button");r.className="srow";
      const pv=c.audio_key?"Voice message":c.image_key?"Photo":esc((c.text||"").slice(0,40));
      r.innerHTML=`${av(c.username,c.avatar_key,46)}<span class="sl"><b style="color:var(--fg)">${nm(c.username,c.verified)}</b><br><span class="mut">${c.from_id===me.id?"You: ":""}${pv}</span></span><span class="mut">${ago(c.created_at)}</span>${c.unread?`<span class="pill">${c.unread}</span>`:""}`;
      r.onclick=()=>chat(c.id,c.username,c.avatar_key);box.appendChild(r);
    });
  }catch(e){$("cl").textContent=e.message}
}

async function chat(id,name,avk){
  clearInterval(chatT);$("nav").classList.add("hidden");
  $("view").innerHTML=`<div class="chh"><button class="ic" id="cBk" aria-label="Back">${ic2("back",26)}</button>
    <div class="row u" id="cWho" style="gap:10px;flex:1;min-width:0">${av(name,avk,40)}<b>${esc(name)}</b></div>
    <button class="ic" id="cCall" aria-label="Voice call">${ic2("phone")}</button>
    <button class="ic" id="cVid" aria-label="Video call">${ic2("video")}</button></div>
    <div class="mut" style="font-size:11px;text-align:center;margin:0 0 6px">Tap a message to delete it</div>
    <div class="msgs" id="msgs"></div>
    <div class="cbar"><div class="cpill"><input id="mI" maxlength="1000" placeholder="Message..." autocomplete="off"><button class="ic" id="mR" aria-label="Voice message">${ic2("mic")}</button><button class="ic" id="mP" aria-label="Photo">${ic2("img")}</button><button class="ic cs hidden" id="mS" aria-label="Send">${ic2("send")}</button></div></div>
    <input type="file" id="mF" accept="image/*" hidden>`;
  let sig="";
  const del=x=>{
    const s=$("sheet");s.classList.remove("hidden");
    const mine=x.from_id===me.id;
    s.innerHTML=`<div>${mine?`<button class="d" data-m="all">Delete for everyone</button>`:""}<button class="d" data-m="me">Delete for me</button><button data-m="x">Cancel</button></div>`;
    s.onclick=e=>{if(e.target===s)s.classList.add("hidden")};
    s.querySelectorAll("button").forEach(b=>b.onclick=async()=>{
      s.classList.add("hidden");if(b.dataset.m==="x")return;
      try{await api("/api/message/"+x.id+"?mode="+b.dataset.m,{method:"DELETE"});sig="";draw()}catch(e){alert(e.message)}
    });
  };
  const draw=async()=>{
    const box=$("msgs");if(!box)return clearInterval(chatT);
    try{
      const m=(await api("/api/messages/"+id+"?after=0")).messages,g=m.map(x=>x.id+(x.seen?"s":"")).join();
      if(g===sig)return;
      sig=g;box.innerHTML="";
      let prev=0,lastMine=-1;m.forEach((x,i)=>{if(x.from_id===me.id)lastMine=i});
      m.forEach((x,i)=>{
        if(x.created_at-prev>3600){const t=document.createElement("div");t.className="tsep";t.textContent=new Date(x.created_at*1000).toLocaleString([],{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"});box.appendChild(t)}
        prev=x.created_at;
        const mine=x.from_id===me.id,w=document.createElement("div");w.className="mrow "+(mine?"me":"th");
        const d=document.createElement("div");d.className="bub "+(mine?"me":"th");
        if(x.audio_key){
          if(typeof window.voiceEl==="function")d.appendChild(window.voiceEl(x.audio_key));
          else{const a=document.createElement("audio");a.controls=true;a.src=API+"/img/"+x.audio_key;d.appendChild(a)}
        }
        else if(x.image_key){const im=document.createElement("img");im.src=API+"/img/"+x.image_key;im.className="mimg";im.onclick=e=>{e.stopPropagation();if(typeof window.viewImage==="function")window.viewImage(im.src)};d.classList.add("pic");d.appendChild(im)}
        else d.textContent=x.text;
        d.onclick=e=>{if(!["AUDIO","IMG"].includes(e.target.tagName))del(x)};
        if(!mine)w.innerHTML=av(name,avk,26);
        w.appendChild(d);box.appendChild(w);
        if(i===lastMine&&x.seen){const sn=document.createElement("div");sn.className="seen";sn.textContent="Seen";box.appendChild(sn)}
      });
      window.scrollTo(0,document.body.scrollHeight);
    }catch{}
  };
  const send=async()=>{const i=$("mI"),t=i.value.trim();if(!t)return;i.value="";i.oninput();try{await post("/api/message/"+id,{text:t});draw()}catch(e){alert(e.message);i.value=t;i.oninput()}};
  $("mI").oninput=()=>{const has=!!$("mI").value.trim();$("mS").classList.toggle("hidden",!has);$("mR").classList.toggle("hidden",has);$("mP").classList.toggle("hidden",has)};
  $("cBk").onclick=()=>go("chats");
  $("cWho").onclick=()=>go("user",name);
  $("mS").onclick=send;$("mI").onkeydown=e=>{if(e.key==="Enter")send()};
  $("mR").onclick=()=>{
    if(typeof window.toggleRec==="function")window.toggleRec(id,()=>{sig="";draw()});
    else alert("Voice recorder is not loaded.");
  };
  $("mP").onclick=()=>$("mF").click();
  $("mF").onchange=async()=>{
    const f=$("mF").files[0];if(!f)return;
    try{
      alert("Sending photo...");
      const b=(f.type!=="image/gif"&&typeof window.shrink==="function")?await window.shrink(f,1280):f;
      const key=(await api("/api/upload",{method:"POST",raw:true,headers:{"Content-Type":b.type||"image/jpeg"},body:b})).key;
      await post("/api/message/"+id,{image:key});sig="";draw();
    }catch(e){alert(e.message)}
    $("mF").value="";
  };
  $("cCall").onclick=()=>{
    if(typeof window.startCall==="function")window.startCall(id,name,avk,false);
    else alert("Call feature is not loaded.");
  };
  $("cVid").onclick=()=>{
    if(typeof window.startCall==="function")window.startCall(id,name,avk,true);
    else alert("Video call feature is not loaded.");
  };
  await draw();chatT=setInterval(draw,3500);
  if(typeof window.pollUnread==="function")window.pollUnread();
}
