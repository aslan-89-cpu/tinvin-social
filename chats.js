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
    <div id="imgPrevBar" class="hidden" style="padding:8px 12px;margin:0 10px 6px;border-radius:14px;background:rgba(20,20,24,.92);border:1px solid rgba(245,194,43,.35);display:none;align-items:center;gap:10px">
      <img id="imgPrevThumb" src="" alt="" style="width:52px;height:52px;object-fit:cover;border-radius:10px">
      <div style="flex:1;min-width:0;font-size:12px" class="mut">Ready to send photo</div>
      <button type="button" class="btn" id="imgSendBtn" style="padding:7px 14px">Send</button>
      <button type="button" class="ic" id="imgCancelBtn" aria-label="Cancel photo">&#10005;</button>
    </div>
    <div class="cbar"><div class="cpill"><input id="mI" maxlength="1000" placeholder="Message..." autocomplete="off"><button class="ic" id="mR" aria-label="Voice message">${ic2("mic")}</button><button class="ic" id="mP" aria-label="Photo">${ic2("img")}</button><button class="ic cs hidden" id="mS" aria-label="Send">${ic2("send")}</button></div></div>
    <input type="file" id="mF" accept="image/*" hidden>`;
  let sig="", pendingPhotoFile=null, pendingPhotoUrl="";
  const clearPhotoPreview=()=>{
    pendingPhotoFile=null;
    if(pendingPhotoUrl){try{URL.revokeObjectURL(pendingPhotoUrl)}catch{}pendingPhotoUrl=""}
    const bar=$("imgPrevBar"),th=$("imgPrevThumb");
    if(th)th.src="";
    if(bar){bar.classList.add("hidden");bar.style.display="none"}
    if($("mF"))$("mF").value="";
  };
  const del=x=>{
    const s=$("sheet");s.classList.remove("hidden");
    const mine=x.from_id===me.id;
    const viewBtn=x.image_key?`<button data-m="view">View photo</button>`:"";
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
          const vfn=(typeof voiceEl==="function")?voiceEl:((typeof window.voiceEl==="function")?window.voiceEl:null);
          if(vfn)d.appendChild(vfn(x.audio_key,x,()=>{sig="";draw()},()=>del(x)));
          else{const a=document.createElement("audio");a.controls=true;a.src=API+"/img/"+x.audio_key;d.appendChild(a)}
        }
        else if(x.image_key){
          const im=document.createElement("img");
          im.src=API+"/img/"+x.image_key;
          im.className="mimg";
          d.classList.add("pic");
          d.appendChild(im);
        }
        else{
          // A shared LIVE link becomes a card with a "Watch LIVE" button
          const lm=/https?:\/\/social\.tin-vin\.com\/live\.html\?id=(\d+)/.exec(x.text||"");
          if(lm){
            const msg=String(x.text||"").replace(lm[0],"").trim();
            d.innerHTML='<div style="display:flex;align-items:center;gap:6px;margin-bottom:6px"><span style="background:linear-gradient(135deg,#ff3b6b,#e11d48);color:#fff;font-size:10px;font-weight:900;letter-spacing:.05em;padding:2px 8px;border-radius:6px">&#9679; LIVE</span></div>'+
              '<div style="font-weight:600">'+esc(msg||"LIVE on TinVin")+'</div>'+
              '<button type="button" data-watch="'+lm[1]+'" style="display:block;margin-top:8px;width:100%;border:0;border-radius:12px;padding:9px 12px;font-weight:800;color:#1a1405;background:linear-gradient(135deg,#f7e4a3,#e2bd57 45%,#b8891f)">&#9654; Watch LIVE</button>';
            const wb=d.querySelector("[data-watch]");
            if(wb)wb.onclick=e=>{e.stopPropagation();location.href="live.html?id="+lm[1]};
          }
          else d.textContent=x.text;
        }
        if(!x.audio_key)d.onclick=()=>del(x);
        if(!mine)w.innerHTML=av(name,avk,26);
        w.appendChild(d);box.appendChild(w);
        if(i===lastMine&&x.seen){const sn=document.createElement("div");sn.className="seen";sn.textContent="Seen";box.appendChild(sn)}
      });
      window.scrollTo(0,document.body.scrollHeight);
    }catch{}
  };
  const send=async()=>{const i=$("mI"),t=i.value.trim();if(!t)return;i.value="";i.oninput();try{await post("/api/message/"+id,{text:t});draw()}catch(e){alert(e.message);i.value=t;i.oninput()}};
  $("mI").oninput=()=>{const has=!!$("mI").value.trim();$("mS").classList.toggle("hidden",!has);$("mR").classList.toggle("hidden",has);$("mP").classList.toggle("hidden",has)};
  $("cBk").onclick=()=>{cancelVoice();clearPhotoPreview();go("chats")};
  $("cWho").onclick=()=>{cancelVoice();clearPhotoPreview();go("user",name)};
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
    pendingPhotoFile=f;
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
      const b=(f.type!=="image/gif"&&shrinkFn)?await shrinkFn(f,1280):f;
      const key=(await api("/api/upload",{method:"POST",raw:true,headers:{"Content-Type":b.type||"image/jpeg"},body:b})).key;
      await post("/api/message/"+id,{image:key});
      clearPhotoPreview();
      sig="";draw();
    }catch(e){alert(e.message)}
    finally{if(sb)sb.disabled=false}
  };
  $("cCall").onclick=()=>startCall(id,name,avk,false);
  $("cVid").onclick=()=>startCall(id,name,avk,true);
  await draw();chatT=setInterval(draw,3500);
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
    v.innerHTML=`<video id="rVid" class="rv hidden" autoplay playsinline></video><video id="lVid" class="lv hidden" autoplay playsinline muted></video><div class="ci" id="clI"></div><div class="cbtns row" id="clB" style="gap:14px;margin-top:34px"></div>`;
    document.body.appendChild(v);
  }
  const c=call;
  v.classList.toggle("vid",!!(c.video&&c.connected));
  $("rVid").classList.toggle("hidden",!c.video);
  const lv=$("lVid");
  if(c.video&&c.stream){lv.classList.remove("hidden");if(lv.srcObject!==c.stream)lv.srcObject=c.stream}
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
    if(c.video){const rv=$("rVid");if(rv){rv.srcObject=e.streams[0];rv.play().catch(()=>{})}}
    else{let a=$("rAud");if(!a){a=document.createElement("audio");a.id="rAud";a.autoplay=true;a.setAttribute("playsinline","");document.body.appendChild(a)}a.srcObject=e.streams[0];a.play().catch(()=>{})}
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

async function pickRoute(){
  const c=call;if(!c)return;
  const el=c.video?$("rVid"):$("rAud");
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
  c.to=setTimeout(()=>{if(call===c&&!c.connected){alert("No answer.");endCall(true)}},45000);
}
window.startCall=startCall;

async function acceptCall(){
  const c=call;if(!c||!c.ringing)return;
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
  clearTimeout(c.to);clearInterval(c.tick);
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
    if(x.age>40)return;
    if(call||window.rm){sendSig(x.from_id,"end",null,m.c).catch(()=>{});return}
    const c=call={peer:x.from_id,name:x.username,av:x.av,video:!!m.v,role:"callee",cid:m.c,pend:[],offer:d,ringing:true,status:m.v?"Incoming video call":"Incoming voice call"};
    callUI();
    c.to=setTimeout(()=>{if(call===c&&c.ringing)endCall(false)},50000);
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
    for(const x of r){sigLast=Math.max(sigLast,x.id);await onSignal(x)}
  }catch{}
  pollSignals.busy=false;
}
if(!sigT)sigT=setInterval(pollSignals,2000);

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
  const weights=[0.35,0.6,0.85,1,0.75,0.5,0.9,0.7,0.45,0.8,1,0.65,0.4,0.75,0.55];
  let analyser=null,dataArr=null;
  const Ctx=window.AudioContext||window.webkitAudioContext;
  if(Ctx&&stream){
    try{
      voiceAudioCtx=new Ctx();
      const src=voiceAudioCtx.createMediaStreamSource(stream);
      analyser=voiceAudioCtx.createAnalyser();
      analyser.fftSize=64;
      src.connect(analyser);
      dataArr=new Uint8Array(analyser.frequencyBinCount);
    }catch{analyser=null}
  }
  const tick=()=>{
    let level=0.22;
    if(analyser&&dataArr){
      analyser.getByteFrequencyData(dataArr);
      let sum=0;
      for(let i=0;i<dataArr.length;i++)sum+=dataArr[i];
      level=Math.max(0.18,Math.min(1,(sum/(dataArr.length*255))*2.2));
    }else{
      const t=performance.now()*0.006;
      level=0.35+0.35*Math.sin(t);
    }
    bars.forEach((b,idx)=>{
      const w=weights[idx%weights.length];
      const h=Math.max(5,Math.min(24,Math.round(6+18*level*w)));
      b.style.height=h+"px";
    });
    voiceWaveRaf=requestAnimationFrame(tick);
  };
  voiceWaveRaf=requestAnimationFrame(tick);
}

function ensureVoiceRecBox(){
  let box=$("voiceRecBox");
  if(!box){
    box=document.createElement("div");
    box.id="voiceRecBox";
    box.style.cssText=
      "display:none;align-items:center;justify-content:space-between;gap:10px;"+
      "margin:0 10px 8px;padding:6px 8px 6px 8px;border-radius:999px;"+
      "background:rgba(34,27,10,0.92);border:1px solid rgba(238,176,3,0.85);"+
      "box-shadow:0 0 16px rgba(238,176,3,0.28);color:#eeb003;font-size:13px;"+
      "user-select:none;-webkit-user-select:none;";
    const btnCss="background:none;border:0;padding:6px 8px;cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:20px;line-height:1;flex-shrink:0;";
    const waveSpans=Array.from({length:15},()=>`<span style="width:3px;height:8px;border-radius:999px;background:#eeb003;display:inline-block;transition:height 0.08s ease;"></span>`).join("");
    const sendIcon=(typeof ic2==="function")?ic2("send",20):"&#10148;";
    box.innerHTML=
      `<button type="button" id="voiceCancelBtn" aria-label="Cancel recording" style="${btnCss}color:#f87171;">&#10005;</button>`+
      `<div id="voiceRecWave" style="display:flex;align-items:center;justify-content:center;gap:3px;flex:1;height:26px;overflow:hidden;">${waveSpans}</div>`+
      `<span id="voiceRecTime" style="color:#eeb003;font-variant-numeric:tabular-nums;font-size:13px;font-weight:600;flex-shrink:0;">0:00</span>`+
      `<button type="button" id="voiceSendBtn" aria-label="Send voice message" style="${btnCss}color:#eeb003;">${sendIcon}</button>`;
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

/* A sent voice message: player + a "..." button that opens the same menu as text/photo
   messages (Delete for everyone / Delete for me). onMenu is passed in by chat(). */
function voiceEl(key,msgObj,onDeleteDone,onMenu){
  const wrap=document.createElement("div");
  wrap.className="row";
  wrap.style.cssText="gap:6px;align-items:center;flex-wrap:nowrap;position:relative;";

  const aud=document.createElement("audio");
  aud.controls=true;
  aud.preload="metadata";
  aud.src=API+"/img/"+encodeURIComponent(key);
  aud.style.maxWidth="190px";

  const more=document.createElement("button");
  more.type="button";
  more.setAttribute("aria-label","Voice message options");
  more.innerHTML="&#8943;";
  more.style.cssText="background:none;border:0;color:inherit;font-size:24px;line-height:1;padding:2px 6px;cursor:pointer;flex-shrink:0;";
  more.onclick=async e=>{
    e.stopPropagation();
    if(typeof onMenu==="function"){onMenu();return}
    /* fallback if no menu was given: delete only for me */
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
  wrap.appendChild(more);
  return wrap;
}
window.voiceEl=voiceEl;

async function toggleRec(peerId,onSent){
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

  toast("Recording... tap the arrow to send or X to cancel");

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
      await post("/api/message/"+encodeURIComponent(peerId),{audio:up.key});
      toast("Voice sent");
      if(doneCb)doneCb();
    }catch(e){
      alert(e.message||"Failed to send voice message.");
    }
  };
  mr.start();
}
window.toggleRec=toggleRec;
