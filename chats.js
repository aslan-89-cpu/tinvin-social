"use strict";

function getMsgModes(){
  try{return JSON.parse(safeGet("tvs_msg_modes")||"{}")}catch{return{}}
}
function getMsgMode(peerId){
  const m=getMsgModes()[String(peerId||"")];
  return (m==="view"||m==="24h"||m==="forever")?m:"forever";
}
function setMsgMode(peerId,mode){
  if(!peerId)return;
  const all=getMsgModes();
  all[String(peerId)]=(mode==="view"||mode==="24h"||mode==="forever")?mode:"forever";
  safeSet("tvs_msg_modes",JSON.stringify(all));
}

function getDeletedMsgIds(peerId){
  try{
    const all=JSON.parse(safeGet("tvs_del_msgs")||"{}");
    return Array.isArray(all[String(peerId||"")])?all[String(peerId||"")]:[];
  }catch{return[]}
}
function markMsgDeleted(peerId,msgId){
  if(!peerId||!msgId)return;
  try{
    const all=JSON.parse(safeGet("tvs_del_msgs")||"{}");
    const key=String(peerId);
    const list=Array.isArray(all[key])?all[key]:[];
    if(!list.includes(String(msgId)))list.push(String(msgId));
    all[key]=list.slice(-300);
    safeSet("tvs_del_msgs",JSON.stringify(all));
  }catch{}
}

function getMsgMetaMap(){
  try{return JSON.parse(safeGet("tvs_msg_meta")||"{}")}catch{return{}}
}
function saveMsgMeta(msgId,mode,peerId){
  if(!msgId)return;
  try{
    const meta=getMsgMetaMap();
    const now=Math.floor(Date.now()/1000);
    meta[String(msgId)]={
      mode:mode||"forever",
      peerId:String(peerId||""),
      sentAt:now,
      viewed:false
    };
    safeSet("tvs_msg_meta",JSON.stringify(meta));
  }catch{}
}
function markViewedMsgs(peerId,msgs){
  if(!Array.isArray(msgs)||!msgs.length)return;
  try{
    const meta=getMsgMetaMap();
    const myId=String((me&&me.id)||"");
    let changed=false;
    msgs.forEach(m=>{
      const id=String(m.id||"");
      if(!id||!meta[id])return;
      const fromOther=String(m.sender_id||m.uid||"")!==myId;
      if(meta[id].mode==="view"&&fromOther&&!meta[id].viewed){
        meta[id].viewed=true;
        meta[id].viewedAt=Math.floor(Date.now()/1000);
        changed=true;
      }
    });
    if(changed)safeSet("tvs_msg_meta",JSON.stringify(meta));
  }catch{}
}
function filterActiveMessages(peerId,msgs){
  if(!Array.isArray(msgs))return[];
  const deleted=new Set(getDeletedMsgIds(peerId).map(String));
  const meta=getMsgMetaMap();
  const now=Math.floor(Date.now()/1000);
  const myId=String((me&&me.id)||"");

  return msgs.filter(m=>{
    const id=String(m.id||"");
    if(id&&deleted.has(id))return false;

    const localMeta=id?meta[id]:null;
    const exp=m.expires_at||m.expire_at||(localMeta&&localMeta.mode==="24h"?localMeta.sentAt+86400:0);
    if(exp&&now>=Number(exp))return false;

    const isViewOnce=!!(m.view_once||m.after_view||(localMeta&&localMeta.mode==="view"));
    if(isViewOnce){
      const fromOther=String(m.sender_id||m.uid||"")!==myId;
      if(fromOther&&(m.seen||m.viewed||(localMeta&&localMeta.viewed)))return false;
    }
    return true;
  });
}

async function deleteSingleMessage(peerId,msgId,reloadFn){
  if(!msgId)return;
  markMsgDeleted(peerId,msgId);
  const rowEl=document.querySelector(`[data-msgid="${CSS.escape(String(msgId))}"]`);
  if(rowEl)rowEl.remove();
  toast("Message deleted");

  const endpoints=[
    {path:"/api/message/"+encodeURIComponent(msgId),method:"DELETE"},
    {path:"/api/messages/"+encodeURIComponent(msgId),method:"DELETE"},
    {path:"/api/chat/delete",method:"POST",body:{id:msgId,message_id:msgId,peer_id:peerId}}
  ];
  for(const ep of endpoints){
    try{
      await api(ep.path,{
        method:ep.method,
        ...(ep.body?{body:JSON.stringify(ep.body)}:{})
      });
      break;
    }catch{}
  }
  if(typeof reloadFn==="function")reloadFn();
}

async function chats(peerId=null,peerName=""){
  clearInterval(chatT);
  const v=$("view");
  if(!v)return;

  if(!peerId){
    v.innerHTML=`<div class="card"><b>${esc(T("Messages"))}</b><div id="chatList" class="mut" style="margin-top:8px">Loading chats...</div></div>`;
    try{
      const d=await api("/api/chats");
      const box=$("chatList");
      if(!box)return;
      const list=Array.isArray(d.chats)?d.chats:(Array.isArray(d.users)?d.users:[]);
      if(!list.length){
        box.innerHTML=`<p class="mut">No conversations yet.</p>`;
        return;
      }
      box.innerHTML=list.map(u=>{
        const uid=u.id||u.uid||u.user_id;
        const uname=u.username||"user";
        const last=u.last_message||u.last_text||"";
        return `<div class="row" data-pid="${esc(uid)}" data-pname="${esc(uname)}" style="padding:10px 4px;gap:10px;cursor:pointer;border-bottom:1px solid rgba(255,255,255,.06)">
          ${av(uname,u.avatar_key||u.av,42)}
          <div style="min-width:0;flex:1">
            <b>${nm(uname,u.verified)}</b>
            ${last?`<div class="mut" style="font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(last)}</div>`:""}
          </div>
          <span class="mut" style="font-size:12px">${u.created_at?ago(u.created_at):""}</span>
        </div>`;
      }).join("");
      box.querySelectorAll("[data-pid]").forEach(el=>{
        el.onclick=()=>chats(el.dataset.pid,el.dataset.pname);
      });
    }catch(e){
      if($("chatList"))$("chatList").textContent=e.message;
    }
    return;
  }

  let curMode=getMsgMode(peerId);
  v.innerHTML=`<div class="card" style="display:flex;flex-direction:column;gap:10px">
    <div class="row" style="gap:8px;padding-bottom:8px;border-bottom:1px solid rgba(255,255,255,.08)">
      <button class="ic" id="backChats" aria-label="Back">${ic2("back",20)}</button>
      <b style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis">${peerName?esc("@"+peerName):"Chat"}</b>
    </div>

    <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;font-size:12px">
      <span class="mut">Mode:</span>
      <button type="button" class="pill" data-mm="forever" style="opacity:${curMode==="forever"?"1":".55"}">Forever</button>
      <button type="button" class="pill" data-mm="view" style="opacity:${curMode==="view"?"1":".55"}">After view</button>
      <button type="button" class="pill" data-mm="24h" style="opacity:${curMode==="24h"?"1":".55"}">After 24h</button>
    </div>

    <div id="msgBox" style="display:flex;flex-direction:column;gap:8px;max-height:55vh;overflow-y:auto;padding:4px 0">
      <div class="mut">Loading messages...</div>
    </div>

    <div class="row" style="gap:8px;margin-top:4px">
      <input id="msgInp" placeholder="Write a message..." maxlength="1000" autocomplete="off" style="flex:1">
      <button class="btn" id="msgSend">${ic2("send",18)}</button>
    </div>
  </div>`;

  $("backChats").onclick=()=>{
    clearInterval(chatT);
    chats(null);
  };

  const syncModeButtons=()=>{
    curMode=getMsgMode(peerId);
    v.querySelectorAll("[data-mm]").forEach(b=>{
      b.style.opacity=b.dataset.mm===curMode?"1":".55";
    });
  };
  v.querySelectorAll("[data-mm]").forEach(b=>{
    b.onclick=()=>{
      setMsgMode(peerId,b.dataset.mm);
      syncModeButtons();
      toast(
        b.dataset.mm==="view"?"Disappears after view":
        b.dataset.mm==="24h"?"Disappears after 24h":
        "Stays forever"
      );
    };
  });

  const loadMsgs=async()=>{
    const box=$("msgBox");
    if(!box)return;
    try{
      const d=await api("/api/messages/"+encodeURIComponent(peerId));
      const raw=Array.isArray(d.messages)?d.messages:(Array.isArray(d.items)?d.items:[]);
      markViewedMsgs(peerId,raw);
      const list=filterActiveMessages(peerId,raw);

      if(!list.length){
        box.innerHTML=`<div class="mut" style="text-align:center;padding:16px">No messages yet.</div>`;
        return;
      }

      const myId=String((me&&me.id)||"");
      const metaMap=getMsgMetaMap();

      box.innerHTML=list.map((m,idx)=>{
        const mid=String(m.id||("tmp_"+idx));
        const mine=myId&&String(m.sender_id||m.uid||"")===myId;
        const mMeta=metaMap[mid];
        const tag=m.view_once||m.after_view||(mMeta&&mMeta.mode==="view")?"After view":
                  (m.expires_at||m.expire_at||(mMeta&&mMeta.mode==="24h"))?"24h":"";
        return `<div data-msgid="${esc(mid)}" style="display:flex;align-items:center;justify-content:${mine?"flex-end":"flex-start"};gap:6px">
          ${mine?`<button type="button" data-delmsg="${esc(mid)}" style="background:rgba(248,113,113,.14);color:#f87171;border:1px solid rgba(248,113,113,.3);border-radius:8px;padding:4px 8px;font-size:11px;font-weight:600;cursor:pointer">Delete</button>`:""}
          <div style="max-width:76%;background:${mine?"rgba(212,175,55,.18)":"rgba(255,255,255,.07)"};border:1px solid ${mine?"rgba(212,175,55,.35)":"rgba(255,255,255,.1)"};padding:8px 12px;border-radius:12px">
            <div style="white-space:pre-wrap;word-break:break-word">${esc(m.text||m.body||"")}</div>
            <div class="mut" style="font-size:10px;margin-top:3px;display:flex;gap:6px;justify-content:flex-end">
              ${tag?`<span>${esc(tag)}</span>`:""}
              ${m.created_at?`<span>${ago(m.created_at)}</span>`:""}
            </div>
          </div>
          ${!mine?`<button type="button" data-delmsg="${esc(mid)}" style="background:rgba(248,113,113,.14);color:#f87171;border:1px solid rgba(248,113,113,.3);border-radius:8px;padding:4px 8px;font-size:11px;font-weight:600;cursor:pointer">Delete</button>`:""}
        </div>`;
      }).join("");

      box.querySelectorAll("[data-delmsg]").forEach(btn=>{
        btn.onclick=e=>{
          e.stopPropagation();
          deleteSingleMessage(peerId,btn.dataset.delmsg,loadMsgs);
        };
      });
      box.scrollTop=box.scrollHeight;
    }catch(e){
      if(box)box.innerHTML=`<div class="err">${esc(e.message)}</div>`;
    }
  };

  const sendMsg=async()=>{
    const inp=$("msgInp");
    if(!inp)return;
    const text=inp.value.trim();
    if(!text)return;
    inp.value="";
    const modeNow=getMsgMode(peerId);
    const payload={
      text,
      mode:modeNow,
      view_once:modeNow==="view"?1:0,
      ttl_hours:modeNow==="24h"?24:0
    };
    try{
      const res=await post("/api/message/"+encodeURIComponent(peerId),payload);
      const createdId=res&&(res.id||res.message_id||(res.message&&res.message.id));
      if(createdId)saveMsgMeta(createdId,modeNow,peerId);
      await loadMsgs();
    }catch(e){
      alert(e.message);
    }
  };

  $("msgSend").onclick=sendMsg;
  $("msgInp").onkeydown=e=>{if(e.key==="Enter")sendMsg()};

  await loadMsgs();
  chatT=setInterval(loadMsgs,4000);
}

async function pollUnread(){
  try{
    const d=await api("/api/unread");
    const b=$("cb");
    if(!b)return;
    const n=Number(d.count||d.unread||0);
    b.textContent=String(n);
    b.classList.toggle("hidden",n<=0);
  }catch{}
}