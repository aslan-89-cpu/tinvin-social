async function chats(){
  $("view").innerHTML=`<div class="glass"><h4>${esc(T("Chats"))}</h4><div id="cl" class="mut">Loading...</div></div>`;
  if(typeof groupsBlock==="function")groupsBlock();
  try{
    const l=(await api("/api/chats")).chats,box=$("cl");
    if(!box)return; // left Messages before the list arrived
    if(!l.length){box.textContent="No chats yet. Open someone's profile and tap Message.";return}
    box.innerHTML="";
    l.forEach(c=>{
      const r=document.createElement("button");r.className="srow";
      const pv=c.once<0?"The photo was viewed and is gone":c.once?"View once photo":c.av?"After view message":c.audio_key?"Voice message":c.image_key?"Photo":LOC_RE.test(c.text||"")?'📍 <span>Location</span>':esc((c.text||"").slice(0,40));
      r.innerHTML=`${av(c.username,c.avatar_key,46)}<span class="sl"><b style="color:var(--fg)">${nm(c.username,c.verified)}</b><br><span class="mut">${c.from_id===me.id?"You: ":""}${pv}</span></span><span class="mut">${ago(c.created_at)}</span>${c.unread?`<span class="pill">${c.unread}</span>`:""}`;
      r.onclick=()=>chat(c.id,c.username,c.avatar_key);box.appendChild(r);
    });
  }catch(e){if($("cl"))$("cl").textContent=e.message}
}

/* AFTER VIEW: messages that are gone once the other person has seen them and left the chat.
   One switch per chat, shared by both people: either of them turns it on or off (the server keeps it). */
const AV_EYE='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const avT=t=>window.I18N&&I18N.t?I18N.t(t):t; // (chat bubbles are not translated by the page)
function avCss(){
  if(document.getElementById("avCss"))return;
  const st=document.createElement("style");st.id="avCss";
  st.textContent=`
  #cAv.on{color:#b8860b;background:rgba(232,199,101,.16);border-radius:50%}
  .avbar{font-size:12px;text-align:center;font-weight:700;color:#b8860b;margin:0 14px 6px}
  .cbar.av .cpill{border:1px dashed rgba(232,199,101,.85)}
  .av-tag{display:flex;align-items:center;gap:4px;font-size:10px;font-weight:700;opacity:.7;margin-top:3px}
  .av-tag svg{width:13px;height:13px;flex:0 0 13px}
  .av-pic{position:relative;display:flex;flex-direction:column;align-items:center;gap:6px;min-width:150px;padding:18px 16px;border-radius:14px;border:1px dashed rgba(232,199,101,.85);background:#14120a;color:#f1d27a;font-weight:800;font-size:14px}
  .av-more{position:absolute;top:2px;right:4px;border:0;background:none;color:#f1d27a;font-size:18px;padding:2px 6px}
  .av-box{position:relative;overflow:hidden;max-width:100%;border-radius:12px;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
  .av-box img{display:block;pointer-events:none}
  .av-wm{position:absolute;inset:-50%;display:flex;flex-wrap:wrap;align-content:space-around;justify-content:space-around;gap:34px 26px;transform:rotate(-28deg);pointer-events:none}
  .av-wm span{font:800 15px system-ui;color:rgba(255,255,255,.42);text-shadow:0 0 3px rgba(0,0,0,.7);white-space:nowrap}
  `;
  document.head.appendChild(st);
}
// an after view photo, full screen, with the viewer's own name written all over it (a screenshot shows who took it)
function avView(src){
  avCss();
  const o=document.createElement("div");o.className="sv";o.setAttribute("translate","no");
  o.innerHTML=`<div class="sh"><span class="sp"></span><button class="ic" style="font-size:22px;color:#fff" aria-label="Close">&#10005;</button></div><div class="sm"><div class="av-box"><img src="${esc(src)}" alt=""><div class="av-wm">${("<span>@"+esc(me.username)+"</span>").repeat(60)}</div></div></div>`;
  o.onclick=()=>o.remove();o.oncontextmenu=e=>e.preventDefault();document.body.appendChild(o);
}

/* VIEW ONCE: a photo that can be opened one time, for 3, 5 or 7 seconds, and is then gone for both people. */
const ONCE_SECS=[3,5,7];
// A web page can't stop screenshots. If TinVin is later wrapped as a phone app, that app only has to give the page
// window.TVNative.secureScreen(true/false) (Android: FLAG_SECURE) and screenshots are blocked while the photo is open.
const secureScreen=on=>{try{window.TVNative&&window.TVNative.secureScreen&&window.TVNative.secureScreen(on)}catch{}};
function onceCss(){
  if(document.getElementById("onceCss"))return;
  const st=document.createElement("style");st.id="onceCss";
  st.textContent=`
  .once-card{display:flex;align-items:center;gap:12px;min-width:170px;padding:14px 16px;border-radius:14px;border:1px dashed rgba(232,199,101,.85);background:#14120a;color:#f1d27a;font-weight:800;font-size:14px}
  .once-card i{flex:0 0 34px;height:34px;border-radius:50%;border:2px dashed #f1d27a;display:grid;place-items:center;font-style:normal;font-weight:900}
  .once-card small{display:block;opacity:.75;font-weight:600;margin-top:3px}
  .once-pick{display:flex;gap:6px;flex-basis:100%;order:5}
  .once-pick button{flex:1;padding:7px 0;border-radius:99px;border:1px solid rgba(184,134,11,.55);background:none;color:inherit;font-size:12px}
  .once-pick button.on{background:linear-gradient(135deg,#f7e4a3,#b8891f);color:#1a1405;border-color:transparent;font-weight:800}
  .once-view{position:fixed;inset:0;z-index:10000;background:#000;display:flex;align-items:center;justify-content:center;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
  .once-view .av-box img{max-width:100vw;max-height:80vh;-webkit-touch-callout:none}
  .once-bar{position:absolute;top:calc(12px + env(safe-area-inset-top));left:14px;right:14px;height:4px;border-radius:9px;background:#444}
  .once-bar u{display:block;height:100%;width:100%;border-radius:9px;background:#f1d27a;transform-origin:left}
  .once-n{position:absolute;top:calc(28px + env(safe-area-inset-top));right:16px;width:38px;height:38px;border-radius:50%;border:2px solid #f1d27a;color:#f1d27a;display:grid;place-items:center;font-weight:900;font-size:18px}
  .once-x{position:absolute;top:calc(26px + env(safe-area-inset-top));left:14px;border:0;background:none;color:#fff;font-size:24px;padding:6px 10px}
  `;
  document.head.appendChild(st);
}
let onceBusy=false;
// fetch the photo (the server deletes it as it hands it over), then show it until the time is up
async function onceView(x,done){
  if(onceBusy)return;onceBusy=true;
  let url="";
  try{
    const r=await fetch(API+"/api/message/"+x.id+"/view",{method:"POST",headers:{Authorization:"Bearer "+token}});
    if(!r.ok)throw new Error((await r.json().catch(()=>({}))).error||"Request failed.");
    url=URL.createObjectURL(await r.blob());
    const o=document.createElement("div");o.className="once-view";o.setAttribute("translate","no");
    o.innerHTML=`<div class="av-box"><img alt="" draggable="false"><div class="av-wm">${("<span>@"+esc(me.username)+"</span>").repeat(60)}</div></div><div class="once-bar"><u></u></div><div class="once-n">${x.once}</div><button type="button" class="once-x" aria-label="Close">&#10005;</button>`;
    let tick=0,closed=false;
    const close=()=>{
      if(closed)return;closed=true;clearInterval(tick);
      document.removeEventListener("visibilitychange",hid);
      o.remove();URL.revokeObjectURL(url);secureScreen(false);onceBusy=false;done(true);
    };
    const hid=()=>{if(document.visibilityState==="hidden")close()};
    o.oncontextmenu=e=>e.preventDefault();
    o.querySelector(".once-x").onclick=close;
    const im=o.querySelector("img");
    // the clock starts only when the photo is really on the screen
    im.onload=()=>{
      const end=Date.now()+x.once*1000,bar=o.querySelector(".once-bar u"),num=o.querySelector(".once-n");
      tick=setInterval(()=>{const left=end-Date.now();if(left<=0)return close();bar.style.transform="scaleX("+left/(x.once*1000)+")";num.textContent=Math.ceil(left/1000)},50);
    };
    im.onerror=close;
    document.addEventListener("visibilitychange",hid);
    secureScreen(true);document.body.appendChild(o);im.src=url;
  }catch(e){if(url)URL.revokeObjectURL(url);onceBusy=false;alert(e.message);done(false)}
}

async function chat(id,name,avk){
  keepLeave(); // remember how far down the list of chats was
  window.__chatArgs=[id,name,avk];
  clearInterval(chatT);$("nav").classList.add("hidden");
  $("view").innerHTML=`<div class="chh"><button class="ic" id="cBk" aria-label="Back">${ic2("back",26)}</button>
    <div class="row u" id="cWho" style="gap:10px;flex:1;min-width:0">${av(name,avk,40)}<b>${esc(name)}</b></div>
    <button class="ic hidden" id="cAv" aria-label="After view">${AV_EYE}</button>
    <button class="ic" id="cCall" aria-label="Voice call">${ic2("phone")}</button>
    <button class="ic" id="cVid" aria-label="Video call">${ic2("video")}</button></div>
    <div class="mut" style="font-size:11px;text-align:center;margin:0 0 6px">Tap a message to delete it</div>
    <div class="avbar hidden" id="avBar">After view is on: new messages disappear after they are seen</div>
    <div class="msgs" id="msgs"></div>
    <div id="imgPrevBar" class="hidden" style="padding:8px 12px;margin:0 10px 6px;border-radius:14px;background:rgba(20,20,24,.92);border:1px solid rgba(245,194,43,.35);display:none;align-items:center;gap:10px">
      <img id="imgPrevThumb" src="" alt="" style="width:52px;height:52px;object-fit:cover;border-radius:10px">
      <div style="flex:1;min-width:0;font-size:12px" class="mut">Ready to send photo</div>
      <button type="button" class="btn" id="imgSendBtn" style="padding:7px 14px">Send</button>
      <button type="button" class="ic" id="imgCancelBtn" aria-label="Cancel photo">&#10005;</button>
      <div class="once-pick hidden" id="oncePick"></div>
    </div>
    <div class="cbar"><div class="cpill"><input id="mI" maxlength="1000" placeholder="Message..." autocomplete="off"><button class="ic" id="mR" aria-label="Voice message">${ic2("mic")}</button><button class="ic" id="mP" aria-label="Photo">${ic2("img")}</button><button class="ic" id="mL" aria-label="Location">${ic2("pin")}</button><button class="ic cs hidden" id="mS" aria-label="Send">${ic2("send")}</button></div></div>
    <input type="file" id="mF" accept="image/*" hidden>`;
  // the chat top bar (back, name, calls) stays under the app bar while the messages scroll
  const stickChh=()=>{const c=document.querySelector(".chh"),h=document.querySelector(".hdr");if(c)c.style.top=(h?h.offsetHeight:0)+"px"};
  stickChh();setTimeout(stickChh,300);window.removeEventListener("resize",window.__stickChh||(()=>{}));window.__stickChh=stickChh;window.addEventListener("resize",stickChh);
  let sig="", pendingPhotoFile=null, pendingPhotoUrl="";
  // "first" tells the server the chat was just opened; "left" tells it when this chat is no longer on screen
  let first=true, hasAv=false, avIsOn=false;
  let onceOk=false, onceSecs=0, onceGone=false;
  avCss();onceCss();
  $("imgPrevBar").style.flexWrap="wrap";
  const paintOnce=()=>{
    const p=$("oncePick");p.classList.toggle("hidden",!onceOk);
    p.innerHTML=[0,...ONCE_SECS].map(n=>`<button type="button" dir="auto" data-s="${n}" class="${n===onceSecs?"on":""}" aria-pressed="${n===onceSecs}">${n?n+" sec":"Normal"}</button>`).join("");
    p.querySelectorAll("button").forEach(b=>b.onclick=()=>{onceSecs=+b.dataset.s;paintOnce()});
  };
  const paintAv=()=>{const on=avIsOn;$("cAv").classList.toggle("on",on);$("cAv").setAttribute("aria-pressed",on);$("avBar").classList.toggle("hidden",!on);document.querySelector(".cbar").classList.toggle("av",on)};
  const myBox=$("msgs");
  const left=()=>{
    if(!myBox||$("view").contains(myBox))return;
    watch.disconnect();window.removeEventListener("pagehide",bye);
    if(hasAv)post("/api/messages/"+id+"/leave").catch(()=>{});
  };
  const bye=()=>{if(hasAv&&$("view").contains(myBox))api("/api/messages/"+id+"/leave",{method:"POST",body:"{}",keepalive:true}).catch(()=>{})};
  const watch=new MutationObserver(left);watch.observe($("view"),{childList:true});
  window.addEventListener("pagehide",bye);
  const clearPhotoPreview=()=>{
    pendingPhotoFile=null;onceSecs=0;
    if(pendingPhotoUrl){try{URL.revokeObjectURL(pendingPhotoUrl)}catch{}pendingPhotoUrl=""}
    const bar=$("imgPrevBar"),th=$("imgPrevThumb");
    if(th)th.src="";
    if(bar){bar.classList.add("hidden");bar.style.display="none"}
    if($("mF"))$("mF").value="";
  };
  const del=x=>{
    const s=$("sheet");s.classList.remove("hidden");
    const mine=x.from_id===me.id;
    const viewBtn=x.image_key&&!x.av&&!x.once?`<button data-m="view">View photo</button>`:"";
    s.innerHTML=`<div>${viewBtn}${mine?`<button class="d" data-m="all">Delete for everyone</button>`:""}<button class="d" data-m="me">Delete for me</button><button data-m="x">Cancel</button></div>`;
    s.onclick=e=>{if(e.target===s)s.classList.add("hidden")};
    s.querySelectorAll("button").forEach(b=>b.onclick=async()=>{
      s.classList.add("hidden");
      if(b.dataset.m==="x")return;
      if(b.dataset.m==="view"){
        if(typeof viewImage==="function")viewImage(API+"/img/"+x.image_key);
        return;
      }
      try{
        await api("/api/message/"+x.id+"?mode="+b.dataset.m,{method:"DELETE"});
        sig="";await draw();
      }catch(e){alert(e.message)}
    });
  };
  const draw=async()=>{
    const box=$("msgs");if(!box)return clearInterval(chatT);
    try{
      const r=await api("/api/messages/"+id+"?after=0"+(first?"&first=1":"")+(document.visibilityState==="hidden"?"&hidden=1":""));
      if(box!==$("msgs"))return; // left the chat while waiting
      first=false;
      onceOk=!!r.once_ok; // (only when the server knows view once)
      if(r.av_ok){avIsOn=!!r.av_on;$("cAv").classList.remove("hidden");paintAv()} // (only when the server knows after view)
      const m=r.messages,g=m.map(x=>x.id+(x.seen?"s":"")).join()+"|";
      hasAv=m.some(x=>x.av);
      if(g===sig)return;
      sig=g;box.innerHTML="";
      let prev=0,lastMine=-1;m.forEach((x,i)=>{if(x.from_id===me.id)lastMine=i});
      m.forEach((x,i)=>{
        if(x.created_at-prev>3600){const t=document.createElement("div");t.className="tsep";t.textContent=new Date(x.created_at*1000).toLocaleString([],{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"});box.appendChild(t)}
        prev=x.created_at;
        const mine=x.from_id===me.id,w=document.createElement("div");w.className="mrow "+(mine?"me":"th");
        const d=document.createElement("div");d.className="bub "+(mine?"me":"th");
        if(x.audio_key){
          const vfn=(typeof voiceEl==="function")?voiceEl:((typeof window.voiceEl==="function")?window.voiceEl:null);
          if(vfn)d.appendChild(vfn(x.audio_key,x,()=>{sig="";draw()},()=>del(x)));
          else{const a=document.createElement("audio");a.controls=true;a.src=API+"/img/"+x.audio_key;d.appendChild(a)}
        }
        else if(x.once){
          d.classList.add("pic");
          d.innerHTML='<div class="once-card"><i>1</i><div>'+esc(avT("View once photo"))+'<small>'+(mine?"":esc(avT("Tap to view"))+" · ")+esc(avT(x.once+" sec"))+'</small></div></div>';
        }
        else if(x.image_key&&x.av){
          // the photo is not in the bubble: it opens full screen on a tap
          d.classList.add("pic");
          d.innerHTML='<div class="av-pic">'+AV_EYE+'<span>'+esc(avT("Tap to view"))+'</span><button type="button" class="av-more" aria-label="Message options">&#8943;</button></div>';
          d.querySelector(".av-more").onclick=e=>{e.stopPropagation();del(x)};
        }
        else if(x.image_key){
          const im=document.createElement("img");
          im.src=API+"/img/"+x.image_key+"?w=1080";
          im.className="mimg";
          d.classList.add("pic");
          d.appendChild(im);
        }
        else{
          // A shared LIVE link becomes a card with a "Watch LIVE" button
          const lm=/https?:\/\/social\.tin-vin\.com\/live\.html\?id=(\d+)(?:&via=(\d+))?/.exec(x.text||"");
          // A shared voice room link becomes a card with a "Join room" button
          const rm=/https?:\/\/social\.tin-vin\.com\/room\.html\?id=(\d+)/.exec(x.text||"");
          // A shared post becomes a card; tapping it opens that same post
          const pm=/^Shared post from @(\w+): ([\s\S]*?)(?:\s*https?:\/\/social\.tin-vin\.com\/#post=(\d+))?\s*$/.exec(x.text||"");
          // A shared location becomes a small map card; "Open in Maps" opens Apple Maps (iPhone) or Google Maps
          const gm=LOC_RE.exec(x.text||"");
          if(gm){
            locCss();
            d.classList.add("locc");
            const LT=t=>window.I18N&&I18N.t?I18N.t(t):t;   // (chat bubbles are not translated by the page, so the card does it)
            d.innerHTML='<div class="loc-map"><i class="loc-ring"></i>'+LOC_PIN+'</div><div class="loc-b"><b>'+esc(LT("Location"))+'</b><button type="button" class="loc-go">'+esc(LT("Open in Maps"))+'</button></div>';
            const om=e=>{e.stopPropagation();openMaps(gm[1],gm[2])};
            d.querySelector(".loc-go").onclick=om;d.querySelector(".loc-map").onclick=om;
          }
          else if(pm&&!lm){
            spostCss();
            d.classList.add("spost");
            d.innerHTML='<div class="sp-img"></div><div class="sp-b"><div class="sp-h">'+av(pm[1],null,22)+'<b>@'+esc(pm[1])+'</b></div>'+
              '<div class="sp-t">'+esc(pm[2]==="[Media post]"||pm[2]==="[Photo]"?"Photo":pm[2])+'</div>'+
              '<button type="button" class="sp-go">'+(pm[3]?"View post":"View profile")+'</button></div>';
            const open=e=>{e.stopPropagation();pm[3]?openPostById(pm[3]):go("user",pm[1])};
            d.querySelector(".sp-go").onclick=open;
            d.querySelector(".sp-img").onclick=open;
            if(pm[3])spostFill(d,pm[3]);
            else d.querySelector(".sp-img").remove();
          }
          else if(rm){
            const msg=String(x.text||"").replace(rm[0],"").replace("\uD83C\uDF99","").trim();
            d.innerHTML='<div style="font-weight:600">&#127897; <span translate="no">'+esc(msg||"Voice room")+'</span></div>'+
              '<button type="button" data-join="'+rm[1]+'" style="display:block;margin-top:8px;width:100%;border:0;border-radius:12px;padding:9px 12px;font-weight:800;color:#1a1405;background:linear-gradient(135deg,#f7e4a3,#e2bd57 45%,#b8891f)">'+esc(window.I18N?I18N.t("Join room"):"Join room")+'</button>';
            const jb=d.querySelector("[data-join]");
            if(jb)jb.onclick=e=>{e.stopPropagation();location.href="room.html?id="+rm[1]};
          }
          else if(lm){
            const msg=String(x.text||"").replace(lm[0],"").trim();
            d.innerHTML='<div style="display:flex;align-items:center;gap:6px;margin-bottom:6px"><span style="background:linear-gradient(135deg,#ff3b6b,#e11d48);color:#fff;font-size:10px;font-weight:900;letter-spacing:.05em;padding:2px 8px;border-radius:6px">&#9679; LIVE</span></div>'+
              '<div style="font-weight:600">'+esc(msg||"LIVE on TinVin")+'</div>'+
              '<button type="button" data-watch="'+lm[1]+'" style="display:block;margin-top:8px;width:100%;border:0;border-radius:12px;padding:9px 12px;font-weight:800;color:#1a1405;background:linear-gradient(135deg,#f7e4a3,#e2bd57 45%,#b8891f)">&#9654; Watch LIVE</button>';
            const wb=d.querySelector("[data-watch]");
            if(wb)wb.onclick=e=>{e.stopPropagation();location.href="live.html?id="+lm[1]+(lm[2]?"&via="+lm[2]:"")};
          }
          else d.textContent=x.text;
        }
        const opened=()=>{if(!mine)post("/api/message/"+x.id+"/open").catch(()=>{})};
        if(x.once&&!mine)d.onclick=()=>onceView(x,seen=>{onceGone=seen;sig="";draw()});
        else if(x.av&&x.image_key)d.onclick=()=>{opened();avView(API+"/img/"+x.image_key)};
        else if(!x.audio_key)d.onclick=()=>del(x);
        if(x.av){
          if(x.audio_key)d.addEventListener("click",e=>{if(e.target.closest(".vc-play,.vc-wave"))opened()},true);
          const tg=document.createElement("div");tg.className="av-tag";tg.innerHTML=AV_EYE+"<span>"+esc(avT("After view"))+"</span>";d.appendChild(tg);
        }
        if(!mine)w.innerHTML=av(name,avk,26);
        w.appendChild(d);box.appendChild(w);
        if(i===lastMine&&x.seen){const sn=document.createElement("div");sn.className="seen";sn.textContent="Seen";box.appendChild(sn)}
      });
      if(onceGone){const n=document.createElement("div");n.className="mut";n.style.cssText="text-align:center;font-size:12px;margin:6px 0";n.textContent=avT("The photo was viewed and is gone");box.appendChild(n)}
      window.scrollTo(0,document.body.scrollHeight);
    }catch{}
  };
  const send=async()=>{const i=$("mI"),t=i.value.trim();if(!t)return;i.value="";i.oninput();try{await post("/api/message/"+id,{text:t});draw()}catch(e){alert(e.message);i.value=t;i.oninput()}};
  $("mI").oninput=()=>{const has=!!$("mI").value.trim();$("mS").classList.toggle("hidden",!has);$("mR").classList.toggle("hidden",has);$("mP").classList.toggle("hidden",has)};
  $("cBk").onclick=()=>{cancelVoice();clearPhotoPreview();go("chats")};
  $("cWho").onclick=()=>{cancelVoice();clearPhotoPreview();go("user",name)};
  // Send my location (asked first; only this person gets it)
  $("mL").onclick=async()=>{
    if(!await sure("Send your location to this person?","Send"))return;
    toast("Finding your location…");
    try{const q=await getPos();await post("/api/message/"+id,{text:"📍 https://maps.google.com/?q="+q.lat.toFixed(5)+","+q.lng.toFixed(5)});draw()}
    catch(e){toast(e.message)}
  };
  $("mS").onclick=send;$("mI").onkeydown=e=>{if(e.key==="Enter")send()};
  $("mR").onclick=()=>{
    const fn=(typeof toggleRec==="function")?toggleRec:((typeof window.toggleRec==="function")?window.toggleRec:null);
    if(fn)fn(id,()=>{sig="";draw()});
    else alert("Voice recorder is not available.");
  };
  $("mP").onclick=()=>$("mF").click();
  $("mF").onchange=()=>{
    const f=$("mF").files[0];if(!f)return;
    clearPhotoPreview();
    pendingPhotoFile=f;paintOnce();
    pendingPhotoUrl=URL.createObjectURL(f);
    const bar=$("imgPrevBar"),th=$("imgPrevThumb");
    if(th)th.src=pendingPhotoUrl;
    if(bar){bar.classList.remove("hidden");bar.style.display="flex"}
  };
  $("imgCancelBtn").onclick=clearPhotoPreview;
  $("imgSendBtn").onclick=async()=>{
    if(!pendingPhotoFile)return;
    const f=pendingPhotoFile;
    const sb=$("imgSendBtn");if(sb)sb.disabled=true;
    try{
      toast("Sending photo...");
      const shrinkFn=(typeof shrink==="function")?shrink:((typeof window.shrink==="function")?window.shrink:null);
      const b=(f.type!=="image/gif"&&shrinkFn)?await shrinkFn(f,1280):f, secs=onceSecs;
      const raw={method:"POST",raw:true,headers:{"Content-Type":b.type||"image/jpeg"},body:b};
      if(secs)await api("/api/message/"+id+"/once?s="+secs,raw);
      else{const key=(await api("/api/upload",raw)).key;await post("/api/message/"+id,{image:key})}
      clearPhotoPreview();
      sig="";draw();
    }catch(e){alert(e.message)}
    finally{if(sb)sb.disabled=false}
  };
  $("cCall").onclick=()=>startCall(id,name,avk,false);
  $("cVid").onclick=()=>startCall(id,name,avk,true);
  $("cAv").onclick=async()=>{
    const on=!avIsOn;
    try{await post("/api/messages/"+id+"/av",{on});avIsOn=on;paintAv();toast(on?"After view is on":"After view is off")}
    catch(e){alert(e.message)}
  };
  await draw();
  if(myBox!==$("msgs"))return;
  clearInterval(chatT);chatT=setInterval(draw,3500);
  if(typeof pollUnread==="function")pollUnread();
}

/* CALLS (VOICE & VIDEO) */
const ICE_FB=[{urls:["stun:stun.cloudflare.com:3478","stun:stun.l.google.com:19302"]}];
const rid=()=>Math.random().toString(36).slice(2,10);
const sendSig=(to,kind,data,cid,v)=>post("/api/signal/"+to,{kind,data:JSON.stringify({c:cid,d:data==null?null:data,v:v?1:0})});
function qSig(c,kind,data){const p=(c.q||Promise.resolve()).then(()=>sendSig(c.peer,kind,data,c.cid,c.video));c.q=p.catch(()=>{});return p}
const fmtT=()=>{const n=Math.floor((Date.now()-call.t0)/1000);return String(Math.floor(n/60)).padStart(2,"0")+":"+String(n%60).padStart(2,"0")};

function callErrText(e,video){
  const n=e&&e.name,what=video?"camera and microphone":"microphone";
  if(n==="NotAllowedError"||n==="SecurityError")return "Access to the "+what+" is blocked. Check browser/phone permissions.";
  if(n==="NotFoundError")return "No "+(video?"camera or ":"")+"microphone was found.";
  if(n==="NotReadableError")return "The camera or microphone is being used by another app.";
  return (e&&e.message)||"Could not use the "+what+".";
}

function callUI(){
  if(!call)return;
  let v=$("clv");
  if(!v){
    v=document.createElement("div");v.id="clv";v.className="cl";
    // the other person's picture plays MUTED (an iPhone always lets a muted video start by itself);
    // their voice plays from a separate <audio>. A tap anywhere on the call screen restarts anything the phone paused.
    v.innerHTML=`<video id="rVid" class="rv hidden" autoplay playsinline muted></video><video id="lVid" class="lv hidden" autoplay playsinline muted></video><div class="ci" id="clI"></div><div class="cbtns row" id="clB" style="gap:14px;margin-top:34px"></div><button type="button" id="clTap" class="hidden" style="position:absolute;left:50%;top:46%;transform:translate(-50%,-50%);z-index:6;padding:12px 20px;border-radius:999px;border:1px solid rgba(241,210,122,.6);background:rgba(0,0,0,.72);color:#f1d27a;font:700 15px system-ui">&#128263; Tap for sound</button>`;
    document.body.appendChild(v);
    v.addEventListener("click",()=>kickMedia(),true);
    $("rVid").muted=true;$("lVid").muted=true;
    pipDrag($("lVid"));
  }
  const c=call;
  v.classList.toggle("vid",!!(c.video&&c.connected));
  $("rVid").classList.toggle("hidden",!c.video);
  const lv=$("lVid");
  if(c.video&&c.stream){lv.classList.remove("hidden");if(lv.srcObject!==c.stream){lv.srcObject=c.stream;lv.play().catch(()=>{})}}
  $("clI").innerHTML=`${av(c.name,c.av,96)}<b style="font-size:22px">@${esc(c.name)}</b><div class="mut" id="clS" style="font-size:16px">${esc(c.status||"")}</div>`;
  $("clB").innerHTML=c.ringing?`<button class="cb ok" id="clA">Accept</button><button class="cb no" id="clD">Decline</button>`:`<button class="cb" id="clM">${c.muted?"Unmute":"Mute"}</button><button class="cb" id="clR">${c.ear?"Speaker":"Earpiece"}</button>${c.video?`<button class="cb" id="clC">${c.camOff?"Camera on":"Camera off"}</button>`:""}<button class="cb no" id="clD">End</button>`;
  $("clD").onclick=()=>endCall(true);
  if(c.ringing)$("clA").onclick=acceptCall;
  else{
    $("clM").onclick=()=>{c.muted=!c.muted;c.stream.getAudioTracks().forEach(t=>t.enabled=!c.muted);callUI()};
    $("clR").onclick=pickRoute;
    const cc=$("clC");if(cc)cc.onclick=()=>{c.camOff=!c.camOff;c.stream.getVideoTracks().forEach(t=>t.enabled=!c.camOff);callUI()};
  }
}

async function makePC(){
  const c=call;let ice=ICE_FB;
  try{const r=await api("/api/turn");ice=r.iceServers||ICE_FB;c.relay=!!r.relay}catch{}
  const pc=new RTCPeerConnection({iceServers:ice});c.pc=pc;
  c.stream.getTracks().forEach(t=>pc.addTrack(t,c.stream));
  pc.onicecandidate=e=>{if(e.candidate)qSig(c,"ice",e.candidate.toJSON()).catch(()=>{})};
  pc.ontrack=e=>{
    let ms=e.streams&&e.streams[0];
    if(!ms){ms=c.rs||(c.rs=new MediaStream());if(!ms.getTracks().includes(e.track))ms.addTrack(e.track)}
    c.remote=ms;attachRemote(c);
  };
  pc.oniceconnectionstatechange=()=>{
    if(call!==c||c.connected)return;
    c.status=(c.role==="caller"?"Calling":"Connecting")+" ("+pc.iceConnectionState+")";
    const el=$("clS");if(el)el.textContent=c.status;
  };
  pc.onconnectionstatechange=()=>{
    if(call!==c)return;
    if(pc.connectionState==="connected"&&!c.connected){
      c.connected=true;c.t0=Date.now();clearTimeout(c.to);c.status="00:00";callUI();
      c.tick=setInterval(()=>{const el=$("clS");if(el&&call===c){c.status=fmtT();el.textContent=c.status}},1000);
    }
    if(pc.connectionState==="failed"){
      alert("Call failed."+(c.relay?"":" No relay server is set up, so some networks cannot connect."));
      endCall(true);
    }
  };
}

// my small camera picture: drag it anywhere; let go and it moves to the nearest corner (remembered for next time)
function pipDrag(el){
  if(!el||el.dataset.drag)return;el.dataset.drag="1";
  el.style.touchAction="none";el.style.cursor="grab";
  const M=14;
  const spot=(corner,anim)=>{
    const w=el.offsetWidth||104,h=el.offsetHeight||140,W=window.innerWidth,H=window.innerHeight;
    const cb=document.getElementById("clB"),bt=cb&&cb.offsetHeight?cb.getBoundingClientRect().top:H-200;
    const topY=70,botY=Math.max(topY,Math.min(H-h-M,bt-h-12)); // bottom corners sit just above the buttons
    const x=/r/.test(corner)?W-w-M:M,y=/b/.test(corner)?botY:topY;
    el.style.transition=anim?"left .22s ease,top .22s ease":"none";
    el.style.right="auto";el.style.left=x+"px";el.style.top=y+"px";
  };
  let saved="tr";try{saved=localStorage.getItem("tvs_pip")||"tr"}catch{}
  requestAnimationFrame(()=>spot(saved,false));
  let st=null;
  el.addEventListener("pointerdown",e=>{
    const r=el.getBoundingClientRect();
    st={id:e.pointerId,dx:e.clientX-r.left,dy:e.clientY-r.top,x0:e.clientX,y0:e.clientY};
    try{el.setPointerCapture(e.pointerId)}catch{}
    el.style.transition="none";e.preventDefault();e.stopPropagation();
  });
  el.addEventListener("pointermove",e=>{
    if(!st||e.pointerId!==st.id)return;
    const W=window.innerWidth,H=window.innerHeight,w=el.offsetWidth,h=el.offsetHeight;
    const x=Math.min(Math.max(4,e.clientX-st.dx),W-w-4),y=Math.min(Math.max(4,e.clientY-st.dy),H-h-4);
    el.style.right="auto";el.style.left=x+"px";el.style.top=y+"px";
  });
  const end=e=>{
    if(!st||e.pointerId!==st.id)return;st=null;
    const r=el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
    const corner=(cy>window.innerHeight/2?"b":"t")+(cx>window.innerWidth/2?"r":"l");
    try{localStorage.setItem("tvs_pip",corner)}catch{}
    spot(corner,true);
  };
  el.addEventListener("pointerup",end);el.addEventListener("pointercancel",end);
  window.addEventListener("resize",()=>{if(document.body.contains(el)){let c="tr";try{c=localStorage.getItem("tvs_pip")||"tr"}catch{}spot(c,false)}});
}

// the other person's voice -> <audio>, their picture -> muted <video>
function attachRemote(c){
  if(call!==c||!c.remote)return;
  let a=$("rAud");
  if(!a){a=document.createElement("audio");a.id="rAud";a.autoplay=true;a.setAttribute("playsinline","");document.body.appendChild(a)}
  if(a.srcObject!==c.remote)a.srcObject=c.remote;
  a.play().catch(()=>{});
  if(c.video){const rv=$("rVid");if(rv){rv.muted=true;if(rv.srcObject!==c.remote)rv.srcObject=c.remote;rv.play().catch(()=>{})}}
  clearTimeout(c.chk);c.chk=setTimeout(()=>checkMedia(c),1500);
}
// if the phone did not let the sound or the picture start, show "Tap for sound" (one tap starts everything)
function checkMedia(c){
  if(call!==c)return;
  const a=$("rAud"),rv=$("rVid"),t=$("clTap");
  const stuck=(a&&a.srcObject&&a.paused)||(c.video&&rv&&rv.srcObject&&rv.paused);
  if(t)t.classList.toggle("hidden",!stuck);
  if(stuck){c.chk=setTimeout(()=>checkMedia(c),2000)}
}
function kickMedia(){
  const c=call;if(!c)return;
  ["rAud","rVid","lVid"].forEach(id=>{const el=$(id);if(el&&el.srcObject)el.play().catch(()=>{})});
  setTimeout(()=>checkMedia(c),400);
}

async function pickRoute(){
  const c=call;if(!c)return;
  const el=$("rAud");
  if(!el||!el.setSinkId){alert("This browser does not support switching earpiece/speaker directly.");return}
  try{
    const devs=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==="audiooutput");
    const want=c.ear?/speaker/i:/ear|receiver|handset/i;
    const d=devs.find(x=>want.test(x.label));
    if(!d){alert("No separate earpiece/speaker option found.");return}
    await el.setSinkId(d.deviceId);c.ear=!c.ear;callUI();
  }catch(e){alert(e.message)}
}

async function startCall(id,name,avk,video){
  if(call||window.rm)return;
  if(!window.isSecureContext||!navigator.mediaDevices||!window.RTCPeerConnection){alert("Calls need a secure (HTTPS) connection.");return}
  let st;try{st=await navigator.mediaDevices.getUserMedia({audio:true,video:video?{facingMode:"user"}:false})}catch(e){alert(callErrText(e,video));return}
  const c=call={peer:id,name,av:avk,video:!!video,stream:st,role:"caller",cid:rid(),pend:[],status:video?"Video calling...":"Calling..."};callUI();
  try{
    await makePC();
    const off=await c.pc.createOffer();
    const sent=qSig(c,"offer",{type:off.type,sdp:off.sdp});
    await c.pc.setLocalDescription(off);
    await sent;
  }catch(e){alert(e.message);endCall(false);return}
  c.to=setTimeout(()=>{if(call===c&&!c.connected){alert("No answer.");endCall(true)}},60000);
}
window.startCall=startCall;

// stop the phone's ringing notification once the call is answered, declined or over
function hushCall(c){
  if(!c||c.role!=="callee"||!navigator.serviceWorker)return;
  navigator.serviceWorker.ready.then(r=>r.getNotifications({tag:"call-"+c.peer})).then(l=>l.forEach(n=>n.close())).catch(()=>{});
}
// "Answer" on the Android app's ringing screen opens #chat=<id>:<name>&answer=1
let answerWanted=null;
function readAnswer(){
  const m=location.hash.match(/^#chat=(\d+):\w+&answer=1$/);if(!m)return;
  answerWanted={peer:+m[1],t:Date.now()};
  history.replaceState(history.state,"",location.pathname+location.search+location.hash.replace("&answer=1",""));
  answerIfWanted();
}
function answerIfWanted(){
  if(!answerWanted||!call||!call.ringing||call.peer!==answerWanted.peer||Date.now()-answerWanted.t>60000)return;
  answerWanted=null;acceptCall();
}
window.addEventListener("hashchange",readAnswer);
// after pwa.js has read the address
setTimeout(readAnswer,0);

async function acceptCall(){
  const c=call;if(!c||!c.ringing)return;
  hushCall(c);
  let st;try{st=await navigator.mediaDevices.getUserMedia({audio:true,video:c.video?{facingMode:"user"}:false})}catch(e){alert(callErrText(e,c.video));endCall(true);return}
  clearTimeout(c.to);c.ringing=false;c.stream=st;c.status="Connecting...";callUI();
  try{
    await makePC();
    await c.pc.setRemoteDescription(c.offer);
    for(const x of c.pend)await c.pc.addIceCandidate(x).catch(()=>{});
    c.pend=[];
    const ans=await c.pc.createAnswer();
    const sent=qSig(c,"answer",{type:ans.type,sdp:ans.sdp});
    await c.pc.setLocalDescription(ans);
    await sent;
  }catch(e){alert(e.message);endCall(true)}
}

function endCall(notify){
  if(!call)return;
  const c=call;call=null;
  hushCall(c);
  clearTimeout(c.to);clearInterval(c.tick);clearTimeout(c.chk);
  if(notify)qSig(c,"end").catch(()=>{});
  try{c.pc&&c.pc.close()}catch{}
  if(c.stream)c.stream.getTracks().forEach(t=>t.stop());
  const a=$("rAud");if(a)a.remove();
  const v=$("clv");if(v)v.remove();
}
window.endCall=endCall;

async function onSignal(x){
  let m={};try{m=x.data?JSON.parse(x.data):{}}catch{}
  const d=m.d;
  if(x.kind==="offer"){
    if(x.age>55)return;
    if(call||window.rm){sendSig(x.from_id,"end",null,m.c).catch(()=>{});return}
    const c=call={peer:x.from_id,name:x.username,av:x.av,video:!!m.v,role:"callee",cid:m.c,pend:[],offer:d,ringing:true,status:m.v?"Incoming video call":"Incoming voice call"};
    callUI();
    c.to=setTimeout(()=>{if(call===c&&c.ringing)endCall(false)},50000);
    answerIfWanted();
    return;
  }
  if(!call||call.peer!==x.from_id||call.cid!==m.c)return;
  if(x.kind==="answer"&&call.pc){
    try{await call.pc.setRemoteDescription(d)}catch(e){alert("Call error: "+e.message);endCall(true);return}
    for(const c of call.pend)await call.pc.addIceCandidate(c).catch(()=>{});
    call.pend=[];
  }else if(x.kind==="ice"){
    if(call.pc&&call.pc.remoteDescription)await call.pc.addIceCandidate(d).catch(()=>{});
    else call.pend.push(d);
  }else if(x.kind==="end"){alert("Call ended");endCall(false)}
}

async function pollSignals(){
  if(document.visibilityState!=="visible"||pollSignals.busy)return;
  pollSignals.busy=true;
  try{
    const r=(await api("/api/signals?after="+sigLast)).signals;
    // a call that already ended before this phone looked (opened late from the notification): don't ring
    const ended=new Set(r.filter(x=>x.kind==="end").map(x=>{try{return x.from_id+":"+JSON.parse(x.data).c}catch{return""}}));
    for(const x of r){
      sigLast=Math.max(sigLast,x.id);
      if(x.kind==="offer"){let c="";try{c=JSON.parse(x.data).c}catch{}if(ended.has(x.from_id+":"+c))continue}
      await onSignal(x);
    }
  }catch{}
  pollSignals.busy=false;
}
if(!sigT)sigT=setInterval(pollSignals,2000);
// coming back to the app (e.g. from a call notification): look for the call right away
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&typeof me!=="undefined"&&me)setTimeout(pollSignals,50)});

/* VOICE MESSAGES (RECORD & PLAY) */
let voiceRec=null, voiceChunks=[], voiceTimerId=null, voiceStartMs=0, voiceWaveRaf=null, voiceAudioCtx=null;

/* Stop a running recording WITHOUT sending it (used by the cancel button and when leaving the chat) */
function cancelVoice(){
  if(voiceRec&&voiceRec.state==="recording"){
    voiceRec.onSendDone=false;
    try{voiceRec.stop()}catch{}
  }
}

function stopVoiceWaveMeter(){
  if(voiceWaveRaf){cancelAnimationFrame(voiceWaveRaf);voiceWaveRaf=null}
  if(voiceAudioCtx){try{voiceAudioCtx.close()}catch{}voiceAudioCtx=null}
}

function startVoiceWaveMeter(stream,barsContainer){
  stopVoiceWaveMeter();
  if(!barsContainer)return;
  const bars=Array.from(barsContainer.querySelectorAll("span"));
  if(!bars.length)return;
  let analyser=null,dataArr=null;
  const Ctx=window.AudioContext||window.webkitAudioContext;
  if(Ctx&&stream){
    try{
      voiceAudioCtx=new Ctx();
      const src=voiceAudioCtx.createMediaStreamSource(stream);
      analyser=voiceAudioCtx.createAnalyser();
      analyser.fftSize=256;
      src.connect(analyser);
      dataArr=new Uint8Array(analyser.fftSize);
      if(voiceAudioCtx.state==="suspended")voiceAudioCtx.resume().catch(()=>{});
    }catch{analyser=null}
  }
  // The newest sound level enters on the right and the old ones move left, like a real voice wave.
  const hist=bars.map(()=>0.12);
  let last=0,silent=0;
  const tick=now=>{
    if(now-last>70){
      last=now;
      let level;
      if(analyser&&dataArr){
        analyser.getByteTimeDomainData(dataArr);
        let peak=0;
        for(let i=0;i<dataArr.length;i++){const v=Math.abs(dataArr[i]-128);if(v>peak)peak=v}
        level=Math.min(1,0.1+peak/45);
        // No sound data at all (some phones block it): show a gentle moving wave instead
        silent=peak<=1?silent+1:0;
        if(silent>14)level=0.25+0.5*Math.abs(Math.sin(now*0.004))*Math.random();
      }else{
        level=0.25+0.55*Math.abs(Math.sin(now*0.004))*Math.random();
      }
      hist.shift();hist.push(level);
      bars.forEach((b,i)=>{b.style.height=Math.max(4,Math.round(hist[i]*26))+"px";b.style.opacity=String(0.45+hist[i]*0.55)});
    }
    voiceWaveRaf=requestAnimationFrame(tick);
  };
  voiceWaveRaf=requestAnimationFrame(tick);
}

/* Styles for the voice recorder bar and the voice message bubble */
function vcCss(){
  if(document.getElementById("vcCss"))return;
  const st=document.createElement("style");st.id="vcCss";
  st.textContent=`
  #voiceRecBox{position:fixed;left:10px;right:10px;bottom:calc(8px + env(safe-area-inset-bottom,0px));max-width:540px;margin:0 auto;z-index:40;align-items:center;gap:10px;padding:7px;border-radius:999px;background:linear-gradient(180deg,#1c180c,#0c0a04);border:1px solid rgba(232,199,101,.75);box-shadow:0 0 22px rgba(232,199,101,.28),inset 0 1px 0 rgba(255,255,255,.06);user-select:none;-webkit-user-select:none}
  #voiceRecBox .vr-x{width:42px;height:42px;flex:0 0 42px;border-radius:50%;border:1px solid rgba(255,255,255,.12);background:#1a1a1a;color:#f05252;display:grid;place-items:center;padding:0}
  #voiceRecBox .vr-wave{flex:1;display:flex;align-items:center;justify-content:center;gap:2px;height:30px;overflow:hidden;min-width:0}
  #voiceRecBox .vr-wave span{flex:0 0 3px;width:3px;height:4px;border-radius:3px;background:linear-gradient(180deg,#ffe08a,#d4a52c);transition:height .07s linear}
  #voiceRecBox .vr-t{color:#f1d27a;font-variant-numeric:tabular-nums;font-size:14px;font-weight:700;flex-shrink:0;min-width:34px;text-align:right}
  #voiceRecBox .vr-rec{width:8px;height:8px;border-radius:50%;background:#f05252;flex-shrink:0;animation:vrBlink 1s ease-in-out infinite}
  @keyframes vrBlink{50%{opacity:.25}}
  #voiceRecBox .vr-send{width:46px;height:46px;flex:0 0 46px;border-radius:50%;border:0;background:linear-gradient(135deg,#f7df8e,#d8ab35 55%,#a87a14);color:#1a1405;display:grid;place-items:center;padding:0;box-shadow:0 6px 16px -4px rgba(232,199,101,.65)}
  .vc{display:flex;align-items:center;gap:10px;min-width:230px;max-width:100%;padding:2px 0}
  .vc-play{width:40px;height:40px;flex:0 0 40px;border-radius:50%;border:0;display:grid;place-items:center;padding:0;cursor:pointer}
  .bub.me .vc-play{background:rgba(40,30,6,.82);color:#f7df8e}
  .bub.th .vc-play{background:linear-gradient(135deg,#f7df8e,#c99a2a);color:#1a1405}
  .vc-wave{flex:1;display:flex;align-items:center;gap:2px;height:30px;min-width:0;cursor:pointer}
  .vc-wave i{flex:1 1 0;min-width:2px;max-width:4px;border-radius:3px;display:block}
  .bub.me .vc-wave i{background:rgba(40,30,6,.32)}
  .bub.me .vc-wave i.on{background:rgba(40,30,6,.88)}
  .bub.th .vc-wave i{background:rgba(232,199,101,.32)}
  .bub.th .vc-wave i.on{background:#e8c765}
  .vc-dur{font-size:13px;font-weight:700;font-variant-numeric:tabular-nums;flex-shrink:0;min-width:32px;text-align:right}
  .vc-more{background:none;border:0;color:inherit;font-size:22px;line-height:1;padding:2px 4px;cursor:pointer;flex-shrink:0;opacity:.85}
  .bub:has(.vc){padding:8px 10px}
  `;
  document.head.appendChild(st);
}

function ensureVoiceRecBox(){
  vcCss();
  let box=$("voiceRecBox");
  if(!box){
    box=document.createElement("div");
    box.id="voiceRecBox";
    box.style.display="none";
    const waveSpans=Array.from({length:34},()=>"<span></span>").join("");
    box.innerHTML=
      `<button type="button" id="voiceCancelBtn" class="vr-x" aria-label="Cancel recording"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg></button>`+
      `<div id="voiceRecWave" class="vr-wave">${waveSpans}</div>`+
      `<span class="vr-rec"></span><span id="voiceRecTime" class="vr-t">0:00</span>`+
      `<button type="button" id="voiceSendBtn" class="vr-send" aria-label="Send voice message"><svg viewBox="0 0 24 24" width="21" height="21" fill="currentColor"><path d="M3.4 20.4l17.4-7.6a.9.9 0 0 0 0-1.6L3.4 3.6a.9.9 0 0 0-1.2 1.1L4.6 12l-2.4 7.3a.9.9 0 0 0 1.2 1.1zM4.6 12h7.9"/></svg></button>`;
    const cbar=document.querySelector(".cbar");
    if(cbar&&cbar.parentNode)cbar.parentNode.insertBefore(box,cbar);
    else document.body.appendChild(box);
  }
  return box;
}

function setVoiceGoldUI(active,stream){
  const micBtn=$("mR");
  const pill=micBtn?micBtn.closest(".cpill"):document.querySelector(".cpill");
  const box=ensureVoiceRecBox();
  const timeEl=$("voiceRecTime");
  const waveEl=$("voiceRecWave");
  if(micBtn){
    micBtn.style.color=active?"#eeb003":"";
    micBtn.style.background=active?"rgba(238,176,3,0.18)":"";
    micBtn.style.borderColor=active?"rgba(245,194,43,0.75)":"";
  }
  if(pill){
    pill.style.borderColor=active?"rgba(245,194,43,0.85)":"";
    pill.style.boxShadow=active?"0 0 14px rgba(245,194,43,0.32)":"";
  }
  if(box){
    box.style.display=active?"flex":"none";
  }
  if(voiceTimerId){clearInterval(voiceTimerId);voiceTimerId=null}
  if(active){
    voiceStartMs=Date.now();
    if(timeEl)timeEl.textContent="0:00";
    voiceTimerId=setInterval(()=>{
      if(!timeEl)return;
      const sec=Math.floor((Date.now()-voiceStartMs)/1000);
      timeEl.textContent=Math.floor(sec/60)+":"+String(sec%60).padStart(2,"0");
    },500);
    startVoiceWaveMeter(stream,waveEl);
  }else{
    stopVoiceWaveMeter();
  }
}

/* A voice message: round play button, voice wave, length and a "..." menu
   (Delete for everyone / Delete for me). onMenu is passed in by chat(). */
function voiceEl(key,msgObj,onDeleteDone,onMenu){
  vcCss();
  const wrap=document.createElement("div");
  wrap.className="vc";
  const N=30;
  // The wave shape comes from the file name, so the same message always looks the same.
  let h=2166136261;for(const ch of String(key))h=Math.imul(h^ch.charCodeAt(0),16777619)>>>0;
  const lv=[];for(let i=0;i<N;i++){h=Math.imul(h^(h>>>13),1274126177)>>>0;const r=(h%1000)/1000;const env=0.55+0.45*Math.sin(Math.PI*(i+.5)/N);lv.push(Math.max(.18,Math.min(1,(0.25+r*0.75)*env)))}
  const PLAY='<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.2-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z"/></svg>';
  const PAUSE='<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><rect x="6.5" y="5" width="4" height="14" rx="1.2"/><rect x="13.5" y="5" width="4" height="14" rx="1.2"/></svg>';
  wrap.innerHTML=`<button type="button" class="vc-play" aria-label="Play voice message">${PLAY}</button>`+
    `<div class="vc-wave">${lv.map(v=>`<i style="height:${Math.round(6+v*22)}px"></i>`).join("")}</div>`+
    `<span class="vc-dur">0:00</span>`+
    `<button type="button" class="vc-more" aria-label="Voice message options">&#8943;</button>`;
  const play=wrap.querySelector(".vc-play"),wave=wrap.querySelector(".vc-wave"),bars=[...wave.children],durEl=wrap.querySelector(".vc-dur"),more=wrap.querySelector(".vc-more");
  const aud=document.createElement("audio");
  aud.preload="metadata";
  aud.src=API+"/img/"+encodeURIComponent(key);
  const mm=t=>{t=Math.max(0,Math.floor(t||0));return Math.floor(t/60)+":"+String(t%60).padStart(2,"0")};
  let total=0,fixing=false;
  const setTotal=()=>{if(isFinite(aud.duration)&&aud.duration>0){total=aud.duration;if(aud.paused)durEl.textContent=mm(total)}};
  aud.addEventListener("loadedmetadata",()=>{
    if(aud.duration===Infinity||isNaN(aud.duration)){fixing=true;try{aud.currentTime=1e101}catch{}}  // Chrome webm: find the real length
    else setTotal();
  });
  aud.addEventListener("durationchange",setTotal);
  const paint=()=>{const r=total?aud.currentTime/total:0;const k=Math.round(r*N);bars.forEach((b,i)=>b.classList.toggle("on",i<k))};
  aud.addEventListener("timeupdate",()=>{
    if(fixing){fixing=false;try{aud.currentTime=0}catch{};setTotal();return}
    if(!aud.paused)durEl.textContent=mm(aud.currentTime);
    paint();
  });
  aud.addEventListener("play",()=>{play.innerHTML=PAUSE;if(window.__vcNow&&window.__vcNow!==aud)window.__vcNow.pause();window.__vcNow=aud});
  aud.addEventListener("pause",()=>{play.innerHTML=PLAY;durEl.textContent=mm(total||aud.currentTime)});
  aud.addEventListener("ended",()=>{play.innerHTML=PLAY;try{aud.currentTime=0}catch{};paint();durEl.textContent=mm(total)});
  play.onclick=e=>{e.stopPropagation();if(aud.paused)aud.play().catch(err=>toast((err&&err.message)||"Can't play this voice message"));else aud.pause()};
  wave.onclick=e=>{
    e.stopPropagation();
    if(!total)return;
    const r=wave.getBoundingClientRect();
    aud.currentTime=Math.max(0,Math.min(1,(e.clientX-r.left)/r.width))*total;
    paint();
    if(aud.paused)aud.play().catch(()=>{});
  };
  more.onclick=async e=>{
    e.stopPropagation();
    if(typeof onMenu==="function"){onMenu();return}
    if(!msgObj||!msgObj.id)return;
    try{
      const ok=(typeof sure==="function")?await sure("Delete this voice message?","Delete"):true;
      if(!ok)return;
      await api("/api/message/"+msgObj.id+"?mode=me",{method:"DELETE"});
      if(typeof onDeleteDone==="function")onDeleteDone();
    }catch(err){
      alert(err.message||"Could not delete voice message.");
    }
  };
  wrap.appendChild(aud);
  return wrap;
}
window.voiceEl=voiceEl;

async function toggleRec(peerId,onSent,deliver){ // deliver: where the recording goes (a group), else to peerId
  if(voiceRec&&voiceRec.state==="recording"){
    voiceRec.onSendDone=onSent||true;
    try{voiceRec.stop()}catch{}
    return;
  }
  if(!window.isSecureContext||!navigator.mediaDevices||!navigator.mediaDevices.getUserMedia||typeof MediaRecorder==="undefined"){
    alert("Voice recording is not supported on this device/browser.");
    return;
  }
  let stream;
  try{
    stream=await navigator.mediaDevices.getUserMedia({audio:true});
  }catch(e){
    alert((e&&e.message)||"Microphone permission denied.");
    return;
  }
  voiceChunks=[];
  let mr;
  try{
    mr=new MediaRecorder(stream);
  }catch{
    try{mr=new MediaRecorder(stream,{mimeType:"audio/webm"})}
    catch(e){
      stream.getTracks().forEach(t=>t.stop());
      alert((e&&e.message)||"Could not start recorder.");
      return;
    }
  }
  voiceRec=mr;
  mr.onSendDone=onSent||true;
  setVoiceGoldUI(true,stream);

  /* X = throw the recording away, arrow = send it */
  const cb=$("voiceCancelBtn"),sb=$("voiceSendBtn");
  if(cb)cb.onclick=e=>{
    e.stopPropagation();
    mr.onSendDone=false;
    try{mr.stop()}catch{}
    toast("Recording cancelled");
  };
  if(sb)sb.onclick=e=>{
    e.stopPropagation();
    mr.onSendDone=onSent||true;
    try{mr.stop()}catch{}
  };

  toast("Recording…");

  mr.ondataavailable=e=>{
    if(e.data&&e.data.size>0)voiceChunks.push(e.data);
  };
  mr.onstop=async()=>{
    setVoiceGoldUI(false,null);
    stream.getTracks().forEach(t=>t.stop());
    const shouldSend=mr.onSendDone!==false;
    const doneCb=typeof mr.onSendDone==="function"?mr.onSendDone:null;
    voiceRec=null;
    const blob=new Blob(voiceChunks,{type:mr.mimeType||"audio/webm"});
    voiceChunks=[];
    if(!shouldSend||!blob.size)return;
    try{
      toast("Sending voice message...");
      const up=await api("/api/upload",{
        method:"POST",
        raw:true,
        headers:{"Content-Type":blob.type||"audio/webm"},
        body:blob
      });
      await (deliver?deliver(up.key):post("/api/message/"+encodeURIComponent(peerId),{audio:up.key}));
      toast("Voice sent");
      if(doneCb)doneCb();
    }catch(e){
      alert(e.message||"Failed to send voice message.");
    }
  };
  mr.start();
}
window.toggleRec=toggleRec;

/* Shared-post card in a chat: show the post's picture and the right name */
const __spCache={};
const LOC_PIN='<svg class="loc-pin" viewBox="0 0 24 24" width="38" height="38"><path d="M12 22.5s-7.5-6.7-7.5-12.4a7.5 7.5 0 0 1 15 0c0 5.7-7.5 12.4-7.5 12.4z" fill="url(#lpg)" stroke="#5a3e06" stroke-width=".8"/><circle cx="12" cy="10" r="2.8" fill="#1a1405"/><defs><linearGradient id="lpg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1b8"/><stop offset=".5" stop-color="#e2bd57"/><stop offset="1" stop-color="#a87912"/></linearGradient></defs></svg>';
function locCss(){
  if(document.getElementById("locCss"))return;
  const st=document.createElement("style");st.id="locCss";
  st.textContent=`.locc{padding:0!important;overflow:hidden;width:230px;max-width:72vw;background:#14110b!important;border:1px solid rgba(232,195,106,.45)!important;color:#fff}
.loc-map{position:relative;height:118px;cursor:pointer;display:flex;align-items:center;justify-content:center;
background:radial-gradient(60% 70% at 50% 55%,rgba(232,195,106,.18),transparent 70%),
linear-gradient(115deg,transparent 46%,rgba(120,170,200,.35) 47%,rgba(120,170,200,.35) 53%,transparent 54%),
repeating-linear-gradient(0deg,transparent 0 22px,rgba(255,255,255,.07) 22px 24px),
repeating-linear-gradient(90deg,transparent 0 30px,rgba(255,255,255,.07) 30px 32px),
linear-gradient(160deg,#2a2519,#16130d)}
.loc-pin{position:relative;z-index:1;filter:drop-shadow(0 4px 6px rgba(0,0,0,.6));transform:translateY(-8px)}
.loc-ring{position:absolute;left:50%;top:50%;width:22px;height:9px;margin:9px 0 0 -11px;border-radius:50%;background:rgba(232,195,106,.45);animation:locP 1.8s ease-out infinite}
@keyframes locP{0%{transform:scale(.6);opacity:.9}100%{transform:scale(2.4);opacity:0}}
.loc-b{display:flex;flex-direction:column;gap:8px;padding:10px 12px 12px}
.loc-b b{font-size:14px;color:#ffe39a}
.loc-go{height:36px;border-radius:12px;border:0;font-weight:800;color:#1a1405;background:linear-gradient(135deg,#f7e4a3,#e2bd57 45%,#b8891f);cursor:pointer}`;
  document.head.appendChild(st);
}
function spostCss(){
  if(document.getElementById("spCss"))return;
  const st=document.createElement("style");st.id="spCss";
  st.textContent=`.bub.spost{padding:0!important;overflow:hidden;width:240px;max-width:78%;white-space:normal}
  .bub.spost .sp-img{height:150px;background:#111 center/cover no-repeat;cursor:pointer}
  .bub.spost .sp-b{padding:9px 11px 11px}
  .bub.spost .sp-h{display:flex;align-items:center;gap:6px;font-size:13px;margin-bottom:4px}
  .bub.spost .sp-t{font-size:13.5px;line-height:1.35;display:-webkit-box;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden;opacity:.92}
  .bub.spost .sp-go{display:block;width:100%;margin-top:8px;border:0;border-radius:12px;padding:8px 10px;font-weight:800;font-size:13px;color:#1a1405;background:linear-gradient(135deg,#f7e4a3,#e2bd57 45%,#b8891f)}
  .bub.th.spost .sp-go{box-shadow:0 4px 12px -6px rgba(226,189,87,.7)}`;
  document.head.appendChild(st);
}
async function spostFill(el,id){
  spostCss();
  try{
    if(!__spCache[id])__spCache[id]=api("/api/post/"+encodeURIComponent(id)).then(r=>r.post).catch(()=>null);
    const p=await __spCache[id];
    const im=el.querySelector(".sp-img");
    if(!p){if(im)im.remove();const t=el.querySelector(".sp-t");if(t)t.textContent="This post is not available.";return}
    if(im){if(p.image_key)im.style.backgroundImage=`url("${API}/img/${p.image_key}?w=360")`;else im.remove()}
    const h=el.querySelector(".sp-h");if(h)h.innerHTML=av(p.username,p.av,22)+"<b>"+nm(p.username,p.verified)+"</b>";
  }catch{}
}
