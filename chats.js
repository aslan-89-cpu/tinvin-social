"use strict";

const VC=new Map();
const ICE_FB=[{urls:["stun:stun.cloudflare.com:3478","stun:stun.l.google.com:19302"]}];
const rid=()=>Math.random().toString(36).slice(2,10);
const sendSig=(to,kind,data,cid,v)=>post("/api/signal/"+to,{kind,data:JSON.stringify({c:cid,d:data==null?null:data,v:v?1:0})});
function qSig(c,kind,data){const p=(c.q||Promise.resolve()).then(()=>sendSig(c.peer,kind,data,c.cid,c.video));c.q=p.catch(()=>{});return p}
const fmtT=()=>{const n=Math.floor((Date.now()-call.t0)/1000);return String(Math.floor(n/60)).padStart(2,"0")+":"+String(n%60).padStart(2,"0")};

async function pollUnread(){
  try{
    const np=getNotifPrefs();
    const n=(await api("/api/unread")).n,b=$("cb");
    const show=np.message&&n>0;
    b.textContent=n>9?"9+":n;b.classList.toggle("hidden",!show);
  }catch{}
}

async function chats(){
  $("view").innerHTML=`<div class="glass"><h4>Chats</h4><div id="cl" class="mut">Loading...</div></div>`;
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
    <div class="msgs" id="msgs"></div>
    <div class="cbar"><div class="cpill"><input id="mI" maxlength="1000" placeholder="Message..." autocomplete="off"><button class="ic" id="mR" aria-label="Voice message">${ic2("mic")}</button><button class="ic" id="mP" aria-label="Photo">${ic2("img")}</button><button class="ic cs hidden" id="mS" aria-label="Send">${ic2("send")}</button></div></div>
    <input type="file" id="mF" accept="image/*" hidden>`;
  let sig="";
  let afterCursor=0;
  let allMsgs=[];

  const renderMessages=()=>{
    const box=$("msgs");if(!box)return;
    const m=allMsgs;
    const g=m.map(x=>x.id+(x.seen?"s":"")).join();
    if(g===sig)return;
    sig=g;box.innerHTML="";
    let prev=0,lastMine=-1;m.forEach((x,i)=>{if(x.from_id===me.id)lastMine=i});
    m.forEach((x,i)=>{
      if(x.created_at-prev>3600){const t=document.createElement("div");t.className="tsep";t.textContent=new Date(x.created_at*1000).toLocaleString([],{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"});box.appendChild(t)}
      prev=x.created_at;
      const mine=x.from_id===me.id,w=document.createElement("div");w.className="mrow "+(mine?"me":"th");
      const d=document.createElement("div");d.className="bub "+(mine?"me":"th");
      if(x.audio_key)d.appendChild(voiceEl(x.audio_key));
      else if(x.image_key){const im=document.createElement("img");im.src=API+"/img/"+x.image_key;im.className="mimg";im.onclick=e=>{e.stopPropagation();viewImage(im.src)};d.classList.add("pic");d.appendChild(im)}
      else d.textContent=x.text;
      d.onclick=e=>{if(!["AUDIO","IMG"].includes(e.target.tagName))del(x)};
      if(!mine)w.innerHTML=av(name,avk,26);
      w.appendChild(d);box.appendChild(w);
      if(i===lastMine&&x.seen){const sn=document.createElement("div");sn.className="seen";sn.textContent="Seen";box.appendChild(sn)}
    });
    window.scrollTo(0,document.body.scrollHeight);
  };

  const del=x=>{
    const s=$("sheet");s.classList.remove("hidden");
    const mine=x.from_id===me.id;
    s.innerHTML=`<div>${mine?`<button class="d" data-m="all">Delete for everyone</button>`:""}<button class="d" data-m="me">Delete for me</button><button class="d" data-m="x">Cancel</button></div>`;
    s.onclick=e=>{if(e.target===s)s.classList.add("hidden")};
    s.querySelectorAll("button").forEach(b=>b.onclick=async()=>{
      s.classList.add("hidden");if(b.dataset.m==="x")return;
      try{
        await api("/api/message/"+x.id+"?mode="+b.dataset.m,{method:"DELETE"});
        allMsgs=allMsgs.filter(m=>m.id!==x.id);
        sig="";
        await draw(true);
      }catch(e){alert(e.message)}
    });
  };

  const draw=async(fullSync=false)=>{
    const box=$("msgs");if(!box)return clearInterval(chatT);
    try{
      if(fullSync){afterCursor=0}
      const res=await api("/api/messages/"+id+"?after="+afterCursor);
      const incoming=Array.isArray(res.messages)?res.messages:[];
      if(fullSync){
        allMsgs=incoming;
      }else if(incoming.length){
        const byId=new Map(allMsgs.map(m=>[String(m.id),m]));
        incoming.forEach(m=>byId.set(String(m.id),m));
        allMsgs=[...byId.values()].sort((a,b)=>(a.id||0)-(b.id||0));
      }
      const nextAfter=typeof res.after==="number"?res.after:(allMsgs.length?Math.max(afterCursor,...allMsgs.map(m=>m.id||0)):afterCursor);
      afterCursor=nextAfter;
      renderMessages();
    }catch{}
  };

  const send=async()=>{const i=$("mI"),t=i.value.trim();if(!t)return;i.value="";i.oninput();try{await post("/api/message/"+id,{text:t});await draw()}catch(e){alert(e.message);i.value=t;i.oninput()}};
  $("mI").oninput=()=>{const has=!!$("mI").value.trim();$("mS").classList.toggle("hidden",!has);$("mR").classList.toggle("hidden",has);$("mP").classList.toggle("hidden",has)};
  $("cBk").onclick=()=>go("chats");
  $("cWho").onclick=()=>go("user",name);
  $("mS").onclick=send;$("mI").onkeydown=e=>{if(e.key==="Enter")send()};
  $("mR").onclick=()=>toggleRec(id,async()=>{await draw()});
  $("mP").onclick=()=>$("mF").click();
  $("mF").onchange=async()=>{
    const f=$("mF").files[0];if(!f)return;
    try{
      alert("Sending photo...");
      const b=f.type==="image/gif"?f:await shrink(f,1280);
      const key=(await api("/api/upload",{method:"POST",raw:true,headers:{"Content-Type":b.type},body:b})).key;
      await post("/api/message/"+id,{image:key});await draw();
    }catch(e){alert(e.message)}
    $("mF").value="";
  };
  $("cCall").onclick=()=>startCall(id,name,avk,false);
  $("cVid").onclick=()=>startCall(id,name,avk,true);
  await draw(true);chatT=setInterval(()=>draw(false),3500);pollUnread();
}

function voiceEl(key){
  const a=document.createElement("audio");a.controls=true;a.preload="auto";
  let u=VC.get(key);
  if(!u){u=fetch(API+"/img/"+key).then(r=>{if(!r.ok)throw 0;return r.blob()}).then(b=>URL.createObjectURL(b));VC.set(key,u)}
  u.then(url=>{a.src=url}).catch(()=>{a.src=API+"/img/"+key});
  return a;
}

async function toggleRec(id,afterSend){
  const b=$("mR");
  if(rec){rec.send=true;rec.mr.stop();return}
  if(!window.isSecureContext||!navigator.mediaDevices||!window.MediaRecorder){alert("Voice needs a secure (HTTPS) connection.");return}
  let st;try{st=await navigator.mediaDevices.getUserMedia({audio:true})}catch{alert("Microphone permission denied.");return}
  const mt=["audio/mp4","audio/webm;codecs=opus","audio/webm"].find(t=>MediaRecorder.isTypeSupported(t))||"";
  let mr;try{mr=new MediaRecorder(st,mt?{mimeType:mt,audioBitsPerSecond:48000}:{})}catch{mr=new MediaRecorder(st)}
  const ch=[],t0=Date.now();
  rec={mr,send:false};b.classList.add("rec");
  const tick=setInterval(()=>{const n=Math.floor((Date.now()-t0)/1000);b.textContent="\u25A0 "+n+"s";if(n>=120&&rec){rec.send=true;mr.stop()}},400);
  mr.ondataavailable=e=>{if(e.data&&e.data.size)ch.push(e.data)};
  mr.onstop=async()=>{
    clearInterval(tick);st.getTracks().forEach(t=>t.stop());
    const bb=$("mR");if(bb){bb.classList.remove("rec");bb.innerHTML=ic2("mic")}
    const send=rec&&rec.send;rec=null;
    if(!send||!ch.length)return;
    const blob=new Blob(ch,{type:mr.mimeType||mt||"audio/webm"});
    if(Date.now()-t0<800||blob.size<800){alert("Too short");return}
    try{
      const key=(await api("/api/upload",{method:"POST",raw:true,headers:{"Content-Type":blob.type},body:blob})).key;
      await post("/api/message/"+id,{audio:key});await afterSend();
    }catch(e){alert(e.message)}
  };
  mr.start(1000);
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
  if(!el||!el.setSinkId){alert("This browser (iPhone Safari) does not let websites switch between earpiece and speaker. Headphones/AirPods switch automatically.");return}
  try{
    const devs=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind==="audiooutput");
    const want=c.ear?/speaker/i:/ear|receiver|handset/i;
    const d=devs.find(x=>want.test(x.label));
    if(!d){alert("This phone has no separate earpiece/speaker option for websites.");return}
    await el.setSinkId(d.deviceId);c.ear=!c.ear;callUI();
  }catch(e){alert(e.message)}
}

async function startCall(id,name,avk,video){
  if(call)return;
  if(!window.isSecureContext||!navigator.mediaDevices||!window.RTCPeerConnection){alert("Calls need a secure (HTTPS) connection.");return}
  let st;try{st=await navigator.mediaDevices.getUserMedia({audio:true,video:video?{facingMode:"user"}:false})}catch{alert(video?"Camera or microphone permission denied.":"Microphone permission denied.");return}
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

async function acceptCall(){
  const c=call;if(!c||!c.ringing)return;
  let st;try{st=await navigator.mediaDevices.getUserMedia({audio:true,video:c.video?{facingMode:"user"}:false})}catch{alert("Camera or microphone permission denied.");endCall(true);return}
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

async function onSignal(x){
  let m={};try{m=x.data?JSON.parse(x.data):{}}catch{}
  const d=m.d;
  if(x.kind==="offer"){
    if(x.age>40)return;
    if(call){sendSig(x.from_id,"end",null,m.c).catch(()=>{});return}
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