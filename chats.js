"use strict";

function triggerChatCall(peerId, peerName, callType){
  const target = { id: peerId, username: peerName };
  if(callType === "video"){
    if(typeof startVideoCall === "function") return startVideoCall(target);
    if(typeof startCall === "function") return startCall(target, "video");
    if(typeof openCallModal === "function") return openCallModal(target, true);
    toast("Video call ready");
  }else{
    if(typeof startVoiceCall === "function") return startVoiceCall(target);
    if(typeof startCall === "function") return startCall(target, "audio");
    if(typeof openCallModal === "function") return openCallModal(target, false);
    toast("Voice call ready");
  }
}

async function deleteMessageOnClick(peerId, msgId, reloadFn){
  if(!msgId) return;
  const rowEl = document.querySelector(`[data-msgid="${CSS.escape(String(msgId))}"]`);
  if(rowEl) rowEl.remove();
  toast("Message deleted");

  const endpoints = [
    { path: "/api/message/" + encodeURIComponent(msgId), method: "DELETE" },
    { path: "/api/messages/" + encodeURIComponent(msgId), method: "DELETE" },
    { path: "/api/chat/delete", method: "POST", body: { id: msgId, message_id: msgId, peer_id: peerId } }
  ];

  for(const ep of endpoints){
    try{
      await api(ep.path, {
        method: ep.method,
        ...(ep.body ? { body: JSON.stringify(ep.body) } : {})
      });
      break;
    }catch{}
  }

  if(typeof reloadFn === "function") reloadFn();
}

async function uploadChatImage(file){
  if(!file) return null;
  if(typeof uploadFile === "function"){
    try{
      const up = await uploadFile(file);
      return up && (up.url || up.image_url || up.key || up.file_key) ? up : null;
    }catch{}
  }
  const fd = new FormData();
  fd.append("file", file);
  fd.append("image", file);
  const res = await fetch("/api/upload", {
    method: "POST",
    body: fd,
    credentials: "include"
  });
  if(!res.ok) throw new Error("Image upload failed");
  return await res.json();
}

async function chats(peerId=null, peerName=""){
  clearInterval(chatT);
  const v = $("view");
  if(!v) return;

  if(!peerId){
    v.innerHTML = `<div class="card"><b>${esc(T("Messages"))}</b><div id="chatList" class="mut" style="margin-top:8px">Loading chats...</div></div>`;
    try{
      const d = await api("/api/chats");
      const box = $("chatList");
      if(!box) return;
      const list = Array.isArray(d.chats) ? d.chats : (Array.isArray(d.users) ? d.users : []);
      if(!list.length){
        box.innerHTML = `<p class="mut">No conversations yet.</p>`;
        return;
      }
      box.innerHTML = list.map(u=>{
        const uid = u.id || u.uid || u.user_id;
        const uname = u.username || "user";
        const last = u.last_message || u.last_text || "";
        return `<div class="row" data-pid="${esc(uid)}" data-pname="${esc(uname)}" style="padding:10px 4px;gap:10px;cursor:pointer;border-bottom:1px solid rgba(255,255,255,.06)">
          ${av(uname, u.avatar_key || u.av, 42)}
          <div style="min-width:0;flex:1">
            <b>${nm(uname, u.verified)}</b>
            ${last ? `<div class="mut" style="font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(last)}</div>` : ""}
          </div>
          <span class="mut" style="font-size:12px">${u.created_at ? ago(u.created_at) : ""}</span>
        </div>`;
      }).join("");
      box.querySelectorAll("[data-pid]").forEach(el=>{
        el.onclick = ()=>chats(el.dataset.pid, el.dataset.pname);
      });
    }catch(e){
      if($("chatList")) $("chatList").textContent = e.message;
    }
    return;
  }

  let selectedImageFile = null;
  let selectedImagePreview = "";

  v.innerHTML = `<div class="card" style="display:flex;flex-direction:column;gap:10px">
    <div class="row" style="gap:8px;padding-bottom:8px;border-bottom:1px solid rgba(212,175,55,.22)">
      <button class="ic" id="backChats" aria-label="Back" style="color:#ffffff">${ic2("back", 20)}</button>
      <b style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;color:#ffffff">${peerName ? esc("@" + peerName) : "Chat"}</b>
      <div style="display:flex;align-items:center;gap:8px;flex-shrink:0">
        <button type="button" id="chatAudioCallBtn" title="Call" aria-label="Call" style="width:36px;height:36px;border-radius:10px;border:1px solid rgba(245,194,43,.45);background:rgba(245,194,43,.12);color:#f5c22b;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0">
          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M6.62 10.79a15.05 15.05 0 0 0 6.59 6.59l2.2-2.2a1 1 0 0 1 1.01-.24c1.12.37 2.33.57 3.58.57a1 1 0 0 1 1 1V20a1 1 0 0 1-1 1C10.61 21 3 13.39 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.46.57 3.58a1 1 0 0 1-.24 1.01l-2.2 2.2z"/></svg>
        </button>
        <button type="button" id="chatVideoCallBtn" title="Video Call" aria-label="Video Call" style="width:36px;height:36px;border-radius:10px;border:1px solid rgba(245,194,43,.6);background:linear-gradient(135deg,#fff3b0 0%,#f5c22b 52%,#b88200 100%);color:#0d0d0d;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;box-shadow:0 2px 8px rgba(245,194,43,.24)">
          <svg viewBox="0 0 24 24" width="19" height="19" fill="currentColor"><path d="M17 10.5V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-3.5l4 4v-11l-4 4z"/></svg>
        </button>
      </div>
    </div>

    <div id="msgBox" style="display:flex;flex-direction:column;gap:8px;max-height:55vh;overflow-y:auto;padding:4px 0">
      <div class="mut">Loading messages...</div>
    </div>

    <div id="imgPreviewBar" style="display:none;align-items:center;gap:8px;padding:6px 8px;border-radius:10px;background:rgba(245,194,43,.08);border:1px solid rgba(245,194,43,.28)">
      <img id="imgPreviewThumb" alt="Selected" style="width:44px;height:44px;object-fit:cover;border-radius:8px">
      <span style="flex:1;font-size:12px;color:#ffffff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">Image ready</span>
      <button type="button" id="clearImgBtn" style="background:transparent;border:none;color:#f5c22b;font-weight:700;cursor:pointer;padding:4px 8px">✕</button>
    </div>

    <input type="file" id="chatImgInput" accept="image/*" style="display:none">

    <div class="row" style="gap:8px;margin-top:4px">
      <button type="button" id="chatPickImgBtn" title="Choose image" aria-label="Choose image" style="width:38px;height:38px;border-radius:10px;border:1px solid rgba(245,194,43,.45);background:rgba(245,194,43,.12);color:#f5c22b;font-size:20px;font-weight:700;line-height:1;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0">+</button>
      <input id="msgInp" placeholder="Write a message..." maxlength="1000" autocomplete="off" style="flex:1;color:#ffffff">
      <button class="btn" id="msgSend" style="background:linear-gradient(135deg,#fff3b0 0%,#f5c22b 52%,#b88200 100%);color:#0d0d0d">${ic2("send", 18)}</button>
    </div>
  </div>`;

  $("backChats").onclick = ()=>{
    clearInterval(chatT);
    chats(null);
  };
  $("chatAudioCallBtn").onclick = ()=>triggerChatCall(peerId, peerName, "audio");
  $("chatVideoCallBtn").onclick = ()=>triggerChatCall(peerId, peerName, "video");

  const clearSelectedImage = ()=>{
    selectedImageFile = null;
    if(selectedImagePreview){
      URL.revokeObjectURL(selectedImagePreview);
      selectedImagePreview = "";
    }
    const inpFile = $("chatImgInput");
    if(inpFile) inpFile.value = "";
    const bar = $("imgPreviewBar");
    if(bar) bar.style.display = "none";
  };

  $("chatPickImgBtn").onclick = ()=>$("chatImgInput").click();
  $("clearImgBtn").onclick = clearSelectedImage;
  $("chatImgInput").onchange = e=>{
    const file = e.target.files && e.target.files[0];
    if(!file) return;
    if(selectedImagePreview) URL.revokeObjectURL(selectedImagePreview);
    selectedImageFile = file;
    selectedImagePreview = URL.createObjectURL(file);
    $("imgPreviewThumb").src = selectedImagePreview;
    $("imgPreviewBar").style.display = "flex";
  };

  const loadMsgs = async()=>{
    const box = $("msgBox");
    if(!box) return;
    try{
      const d = await api("/api/messages/" + encodeURIComponent(peerId));
      const list = Array.isArray(d.messages) ? d.messages : (Array.isArray(d.items) ? d.items : []);

      if(!list.length){
        box.innerHTML = `<div class="mut" style="text-align:center;padding:16px">No messages yet.</div>`;
        return;
      }

      const myId = String((me && me.id) || "");

      box.innerHTML = list.map((m, idx)=>{
        const mid = String(m.id || "");
        const rowId = mid || ("tmp_" + idx);
        const mine = myId && String(m.sender_id || m.uid || "") === myId;
        const imgUrl = m.image_url || m.image || m.media_url || (m.image_key ? ("/api/file/" + encodeURIComponent(m.image_key)) : "");
        const bodyText = m.text || m.body || "";
        return `<div data-msgid="${esc(rowId)}" style="display:flex;align-items:center;justify-content:${mine ? "flex-end" : "flex-start"};gap:6px">
          <div ${mid ? `data-tapdel="${esc(mid)}"` : ""} title="Tap to delete" style="max-width:76%;background:${mine ? "rgba(212,175,55,.18)" : "rgba(255,255,255,.07)"};border:1px solid ${mine ? "rgba(245,194,43,.4)" : "rgba(255,255,255,.12)"};color:#ffffff;padding:8px 12px;border-radius:12px;${mid ? "cursor:pointer" : ""}">
            ${imgUrl ? `<img src="${esc(imgUrl)}" alt="Photo" style="max-width:100%;max-height:220px;border-radius:8px;display:block;margin-bottom:${bodyText ? "6px" : "0"}">` : ""}
            ${bodyText ? `<div style="white-space:pre-wrap;word-break:break-word">${esc(bodyText)}</div>` : ""}
            ${m.created_at ? `<div class="mut" style="font-size:10px;margin-top:3px;text-align:right;color:rgba(255,255,255,.65)">${ago(m.created_at)}</div>` : ""}
          </div>
        </div>`;
      }).join("");

      box.querySelectorAll("[data-tapdel]").forEach(bubble=>{
        bubble.onclick = e=>{
          e.stopPropagation();
          deleteMessageOnClick(peerId, bubble.dataset.tapdel, loadMsgs);
        };
      });
      box.scrollTop = box.scrollHeight;
    }catch(e){
      if(box) box.innerHTML = `<div class="err">${esc(e.message)}</div>`;
    }
  };

  const sendMsg = async()=>{
    const inp = $("msgInp");
    if(!inp) return;
    const text = inp.value.trim();
    if(!text && !selectedImageFile) return;

    const payload = {};
    if(text) payload.text = text;

    if(selectedImageFile){
      try{
        const up = await uploadChatImage(selectedImageFile);
        const url = up && (up.url || up.image_url || up.src || "");
        const key = up && (up.key || up.file_key || up.image_key || "");
        if(url) payload.image_url = url;
        if(key) payload.image_key = key;
      }catch(e){
        toast(e.message || "Could not attach image");
        return;
      }
    }

    inp.value = "";
    clearSelectedImage();

    try{
      await post("/api/message/" + encodeURIComponent(peerId), payload);
      await loadMsgs();
    }catch(e){
      alert(e.message);
    }
  };

  $("msgSend").onclick = sendMsg;
  $("msgInp").onkeydown = e=>{ if(e.key === "Enter") sendMsg(); };

  await loadMsgs();
  chatT = setInterval(loadMsgs, 4000);
}

async function pollUnread(){
  try{
    const d = await api("/api/unread");
    const b = $("cb");
    if(!b) return;
    const n = Number(d.count || d.unread || 0);
    b.textContent = String(n);
    b.classList.toggle("hidden", n <= 0);
  }catch{}
}