"use strict";

function chatMediaUrl(key, kind){
  if(!key) return "";
  if(/^https?:\/\//i.test(key) || key.startsWith("/")) return key;
  return "/img/" + encodeURIComponent(key);
}

function triggerChatCall(peerId, peerName, callType){
  const target = { id: Number(peerId) || peerId, username: peerName };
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

  try{
    await api("/api/message/" + encodeURIComponent(msgId) + "?mode=all", { method: "DELETE" });
  }catch{}

  if(typeof reloadFn === "function") reloadFn();
}

async function uploadWorkerMedia(file){
  if(!file) return null;
  const rawType = (file.type || "").split(";")[0].toLowerCase();
  const contentType = rawType || (file.name && /\.(mp4|m4a|aac|ogg|webm|mp3)$/i.test(file.name) ? "audio/mp4" : "image/jpeg");
  const buf = await file.arrayBuffer();
  const res = await fetch("/api/upload", {
    method: "POST",
    headers: {
      "Content-Type": contentType,
      ...(typeof tok === "function" && tok() ? { Authorization: "Bearer " + tok() } :
          (window.token ? { Authorization: "Bearer " + window.token } : {}))
    },
    body: buf
  });
  const data = await res.json().catch(() => ({}));
  if(!res.ok || !data.key) throw new Error(data.error || "Upload failed");
  return data.key;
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
        const last = u.last_message || u.last_text || u.text || (u.image_key ? "Photo" : (u.audio_key ? "Voice message" : ""));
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
  let mediaRecorder = null;
  let audioChunks = [];
  let recordedAudioFile = null;
  let isRecording = false;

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

    <div id="attachBar" style="display:none;align-items:center;gap:8px;padding:6px 8px;border-radius:10px;background:rgba(245,194,43,.08);border:1px solid rgba(245,194,43,.28)">
      <img id="imgPreviewThumb" alt="Selected" style="display:none;width:44px;height:44px;object-fit:cover;border-radius:8px">
      <span id="attachLabel" style="flex:1;font-size:12px;color:#ffffff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">Attachment ready</span>
      <button type="button" id="clearAttachBtn" style="background:transparent;border:none;color:#f5c22b;font-weight:700;cursor:pointer;padding:4px 8px">✕</button>
    </div>

    <input type="file" id="chatImgInput" accept="image/jpeg,image/png,image/webp,image/gif" style="display:none">

    <div class="row" style="gap:6px;margin-top:4px">
      <button type="button" id="chatPickImgBtn" title="Choose image" aria-label="Choose image" style="width:36px;height:36px;border-radius:10px;border:1px solid rgba(245,194,43,.45);background:rgba(245,194,43,.12);color:#f5c22b;font-size:20px;font-weight:700;line-height:1;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0">+</button>
      <button type="button" id="chatVoiceBtn" title="Voice message" aria-label="Voice message" style="width:36px;height:36px;border-radius:10px;border:1px solid rgba(245,194,43,.45);background:rgba(245,194,43,.12);color:#f5c22b;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0">
        <svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor"><path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-3.08A7 7 0 0 0 19 11h-2z"/></svg>
      </button>
      <input id="msgInp" placeholder="Write a message..." maxlength="1000" autocomplete="off" style="flex:1;min-width:0;color:#ffffff">
      <button class="btn" id="msgSend" style="background:linear-gradient(135deg,#fff3b0 0%,#f5c22b 52%,#b88200 100%);color:#0d0d0d;flex-shrink:0">${ic2("send", 18)}</button>
    </div>
  </div>`;

  const stopRecordingIfAny = ()=>{
    if(mediaRecorder && isRecording){
      try{ mediaRecorder.stop(); }catch{}
    }
    isRecording = false;
  };

  $("backChats").onclick = ()=>{
    stopRecordingIfAny();
    clearInterval(chatT);
    chats(null);
  };
  $("chatAudioCallBtn").onclick = ()=>triggerChatCall(peerId, peerName, "audio");
  $("chatVideoCallBtn").onclick = ()=>triggerChatCall(peerId, peerName, "video");

  const syncAttachBar = ()=>{
    const bar = $("attachBar");
    const thumb = $("imgPreviewThumb");
    const lbl = $("attachLabel");
    if(!bar || !thumb || !lbl) return;
    if(selectedImageFile){
      thumb.src = selectedImagePreview;
      thumb.style.display = "block";
      lbl.textContent = "Image ready";
      bar.style.display = "flex";
    }else if(recordedAudioFile){
      thumb.style.display = "none";
      lbl.textContent = "Voice message ready";
      bar.style.display = "flex";
    }else{
      thumb.style.display = "none";
      bar.style.display = "none";
    }
  };

  const clearAttachments = ()=>{
    selectedImageFile = null;
    recordedAudioFile = null;
    if(selectedImagePreview){
      URL.revokeObjectURL(selectedImagePreview);
      selectedImagePreview = "";
    }
    const inpFile = $("chatImgInput");
    if(inpFile) inpFile.value = "";
    syncAttachBar();
  };

  $("chatPickImgBtn").onclick = ()=>$("chatImgInput").click();
  $("clearAttachBtn").onclick = clearAttachments;

  $("chatImgInput").onchange = e=>{
    const file = e.target.files && e.target.files[0];
    if(!file) return;
    recordedAudioFile = null;
    if(selectedImagePreview) URL.revokeObjectURL(selectedImagePreview);
    selectedImageFile = file;
    selectedImagePreview = URL.createObjectURL(file);
    syncAttachBar();
  };

  $("chatVoiceBtn").onclick = async()=>{
    const vBtn = $("chatVoiceBtn");
    if(isRecording && mediaRecorder){
      mediaRecorder.stop();
      return;
    }
    if(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia){
      toast("Microphone not supported");
      return;
    }
    try{
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mime = MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm" : (MediaRecorder.isTypeSupported("audio/mp4") ? "audio/mp4" : "");
      mediaRecorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
      audioChunks = [];
      isRecording = true;
      if(vBtn) vBtn.style.background = "rgba(245,194,43,0.35)";
      toast("Recording voice...");

      mediaRecorder.ondataavailable = ev=>{
        if(ev.data && ev.data.size > 0) audioChunks.push(ev.data);
      };
      mediaRecorder.onstop = ()=>{
        stream.getTracks().forEach(t=>t.stop());
        isRecording = false;
        if(vBtn) vBtn.style.background = "rgba(245,194,43,.12)";
        const type = mediaRecorder.mimeType || "audio/webm";
        const blob = new Blob(audioChunks, { type });
        if(blob.size > 0){
          selectedImageFile = null;
          if(selectedImagePreview){
            URL.revokeObjectURL(selectedImagePreview);
            selectedImagePreview = "";
          }
          recordedAudioFile = new File([blob], type.includes("mp4") ? "voice.m4a" : "voice.webm", { type });
          syncAttachBar();
        }
      };
      mediaRecorder.start();
    }catch{
      isRecording = false;
      if(vBtn) vBtn.style.background = "rgba(245,194,43,.12)";
      toast("Microphone permission denied");
    }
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
        const mine = myId && String(m.sender_id || m.from_id || m.uid || "") === myId;
        const imgUrl = m.image_key ? chatMediaUrl(m.image_key, "image") : (m.image_url || m.image || "");
        const audUrl = m.audio_key ? chatMediaUrl(m.audio_key, "audio") : (m.audio_url || m.audio || "");
        const bodyText = m.text || m.body || "";

        return `<div data-msgid="${esc(rowId)}" style="display:flex;align-items:center;justify-content:${mine ? "flex-end" : "flex-start"};gap:6px">
          <div ${mid ? `data-tapdel="${esc(mid)}"` : ""} title="Tap to delete" style="max-width:76%;background:${mine ? "rgba(212,175,55,.18)" : "rgba(255,255,255,.07)"};border:1px solid ${mine ? "rgba(245,194,43,.4)" : "rgba(255,255,255,.12)"};color:#ffffff;padding:8px 12px;border-radius:12px;${mid ? "cursor:pointer" : ""}">
            ${imgUrl ? `<img src="${esc(imgUrl)}" alt="Photo" style="max-width:100%;max-height:220px;border-radius:8px;display:block;margin-bottom:${(bodyText || audUrl) ? "6px" : "0"}">` : ""}
            ${audUrl ? `<audio controls src="${esc(audUrl)}" onclick="event.stopPropagation()" style="max-width:210px;height:34px;display:block;margin-bottom:${bodyText ? "6px" : "0"}"></audio>` : ""}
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
    stopRecordingIfAny();
    const inp = $("msgInp");
    if(!inp) return;
    const text = inp.value.trim();
    if(!text && !selectedImageFile && !recordedAudioFile) return;

    const payload = {};
    if(text) payload.text = text;

    try{
      if(selectedImageFile){
        payload.image = await uploadWorkerMedia(selectedImageFile);
      }
      if(recordedAudioFile){
        payload.audio = await uploadWorkerMedia(recordedAudioFile);
      }
    }catch(e){
      toast(e.message || "Upload failed");
      return;
    }

    inp.value = "";
    clearAttachments();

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
    const n = Number(d.n ?? d.count ?? d.unread ?? 0);
    b.textContent = String(n);
    b.classList.toggle("hidden", n <= 0);
  }catch{}
}