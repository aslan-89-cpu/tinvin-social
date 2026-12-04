function triggerChatCall(peerId, peerName, callType){
  const uid = Number(peerId) || peerId;
  const target = { id: uid, uid, user_id: uid, username: peerName };
  const candidates = callType === "video"
    ? ["startVideoCall", "videoCall", "openVideoCall", "callUser", "startCall", "openCallModal", "initCall"]
    : ["startVoiceCall", "voiceCall", "audioCall", "openAudioCall", "callUser", "startCall", "openCallModal", "initCall"];
  for(const fnName of candidates){
    const fn = window[fnName];
    if(typeof fn === "function"){
      try{
        if(fnName === "startCall") return fn(target, callType);
        if(fnName === "openCallModal") return fn(target, callType === "video");
        return fn(target, callType);
      }catch(e){
        if(typeof toast === "function") toast(e.message || "Call error");
        return;
      }
    }
  }
  if(typeof toast === "function"){
    toast(callType === "video" ? "Video call ready" : "Voice call ready");
  }
}

async function deleteMessageOnClick(peerId, msgId, reloadFn){
  if(!msgId) return;
  const rowEl = document.querySelector(`[data-msgid="${CSS.escape(String(msgId))}"]`);
  if(rowEl) rowEl.remove();
  if(typeof toast === "function") toast("Message deleted");
  try{
    await api("/api/message/" + encodeURIComponent(msgId) + "?mode=all", { method: "DELETE" });
  }catch{}
  if(typeof reloadFn === "function") reloadFn();
}

async function uploadChatMediaDirect(file, kind){
  if(!file) throw new Error("No file selected");
  let blob = file;
  let mime = (file.type || "").split(";")[0].toLowerCase();

  if(kind === "image" && !/^image\/(jpeg|png|webp|gif)$/.test(mime) && typeof createImageBitmap === "function"){
    try{
      const bmp = await createImageBitmap(file);
      const canvas = document.createElement("canvas");
      const maxDim = 1600;
      let w = bmp.width, h = bmp.height;
      if(w > maxDim || h > maxDim){
        const r = Math.min(maxDim / w, maxDim / h);
        w = Math.round(w * r);
        h = Math.round(h * r);
      }
      canvas.width = w;
      canvas.height = h;
      canvas.getContext("2d").drawImage(bmp, 0, 0, w, h);
      const jpg = await new Promise(res => canvas.toBlob(res, "image/jpeg", 0.85));
      if(jpg && jpg.size > 0){
        blob = jpg;
        mime = "image/jpeg";
      }
    }catch{}
  }

  if(!mime || mime === "application/octet-stream"){
    mime = kind === "audio" ? "audio/webm" : "image/jpeg";
  }

  const buf = await blob.arrayBuffer();
  if(!buf || buf.byteLength === 0) throw new Error("Empty file");
  if(buf.byteLength > 3 * 1024 * 1024) throw new Error("File too big (max 3MB)");

  const authToken = (typeof tok === "function" ? tok() : "") || window.token || localStorage.getItem("tvs_tok") || localStorage.getItem("token") || "";
  const res = await fetch("/api/upload", {
    method: "POST",
    headers: {
      "Content-Type": mime,
      ...(authToken ? { Authorization: "Bearer " + authToken } : {})
    },
    body: buf
  });
  const data = await res.json().catch(() => ({}));
  if(!res.ok || !data.key) throw new Error(data.error || ("Upload failed (" + res.status + ")"));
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
  let recordedAudioFile = null;
  let mediaRecorder = null;
  let audioChunks = [];
  let isRecording = false;
  let sendingNow = false;

  v.innerHTML = `<div class="card" style="display:flex;flex-direction:column;gap:10px">
    <div class="row" style="gap:10px;padding-bottom:8px">
      <button class="ic" id="backChats" aria-label="Back" style="color:#ffffff">${ic2("back", 20)}</button>
      ${av(peerName || "user", null, 38)}
      <b style="flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;color:#ffffff">${peerName ? esc(peerName) : "Chat"}</b>
      <div style="display:flex;align-items:center;gap:12px;flex-shrink:0">
        <button type="button" id="chatAudioCallBtn" title="Call" aria-label="Call" style="background:transparent;border:none;color:#d6d3cd;padding:4px;display:inline-flex;align-items:center;justify-content:center;cursor:pointer">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
        </button>
        <button type="button" id="chatVideoCallBtn" title="Video Call" aria-label="Video Call" style="background:transparent;border:none;color:#d6d3cd;padding:4px;display:inline-flex;align-items:center;justify-content:center;cursor:pointer">
          <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><polygon points="23 7 16 12 23 17 23 7"/><rect x="1" y="5" width="15" height="14" rx="2" ry="2"/></svg>
        </button>
      </div>
    </div>

    <div class="mut" style="text-align:center;font-size:12px;margin-top:-2px">Tap a message to delete it</div>

    <div id="msgBox" style="display:flex;flex-direction:column;gap:10px;max-height:56vh;overflow-y:auto;padding:4px 2px">
      <div class="mut">Loading messages...</div>
    </div>

    <div id="attachBar" style="display:none;align-items:center;gap:8px;padding:6px 10px;border-radius:12px;background:rgba(218,165,32,.1);border:1px solid rgba(218,165,32,.3)">
      <img id="imgPreviewThumb" alt="Selected" style="display:none;width:40px;height:40px;object-fit:cover;border-radius:8px">
      <span id="attachLabel" style="flex:1;font-size:12px;color:#ffffff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">Attachment ready</span>
      <button type="button" id="clearAttachBtn" style="background:transparent;border:none;color:#e5b832;font-weight:700;cursor:pointer;padding:2px 6px">✕</button>
    </div>

    <input type="file" id="chatImgInput" accept="image/*" style="display:none">

    <div style="display:flex;align-items:center;gap:8px;padding:8px 12px;border-radius:16px;background:#0e0e0b;border:1px solid rgba(255,255,255,.1)">
      <input id="msgInp" placeholder="Message..." maxlength="1000" autocomplete="off" style="flex:1;min-width:0;background:transparent;border:none;outline:none;color:#ffffff;font-size:14px;padding:4px 2px">
      <button type="button" id="chatVoiceBtn" title="Voice message" aria-label="Voice message" style="background:transparent;border:none;color:#c9c5bc;padding:4px;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0">
        <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/><path d="M19 10v2a7 7 0 0 1-14 0v-2"/><line x1="12" y1="19" x2="12" y2="23"/><line x1="8" y1="23" x2="16" y2="23"/></svg>
      </button>
      <button type="button" id="chatPickImgBtn" title="Choose image" aria-label="Choose image" style="background:transparent;border:none;color:#c9c5bc;padding:4px;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0">
        <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
      </button>
      <button type="button" id="msgSend" title="Send" aria-label="Send" style="display:none;background:linear-gradient(135deg,#f0c84b 0%,#d49b1a 100%);border:none;color:#11110e;border-radius:10px;padding:6px 10px;font-weight:700;cursor:pointer;flex-shrink:0">${ic2("send", 16)}</button>
    </div>
  </div>`;

  const syncAttachBar = ()=>{
    const bar = $("attachBar");
    const thumb = $("imgPreviewThumb");
    const lbl = $("attachLabel");
    const sendBtn = $("msgSend");
    const inp = $("msgInp");
    if(!bar || !thumb || !lbl) return;

    if(selectedImageFile && recordedAudioFile){
      thumb.src = selectedImagePreview;
      thumb.style.display = "block";
      lbl.textContent = "Photo + Voice ready";
      bar.style.display = "flex";
    }else if(selectedImageFile){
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

    if(sendBtn){
      const hasAny = !!((inp && inp.value.trim()) || selectedImageFile || recordedAudioFile);
      sendBtn.style.display = hasAny ? "inline-flex" : "none";
    }
  };

  const stopRecDiscard = ()=>{
    if(mediaRecorder && isRecording){
      mediaRecorder.onstop = null;
      try{ mediaRecorder.stop(); }catch{}
      if(mediaRecorder.stream) mediaRecorder.stream.getTracks().forEach(t=>t.stop());
    }
    mediaRecorder = null;
    audioChunks = [];
    isRecording = false;
    const vBtn = $("chatVoiceBtn");
    if(vBtn) vBtn.style.color = "#c9c5bc";
  };

  $("backChats").onclick = ()=>{
    stopRecDiscard();
    clearInterval(chatT);
    chats(null);
  };
  $("chatAudioCallBtn").onclick = ()=>triggerChatCall(peerId, peerName, "audio");
  $("chatVideoCallBtn").onclick = ()=>triggerChatCall(peerId, peerName, "video");

  const clearAttach = ()=>{
    selectedImageFile = null;
    recordedAudioFile = null;
    if(selectedImagePreview){
      URL.revokeObjectURL(selectedImagePreview);
      selectedImagePreview = "";
    }
    const f = $("chatImgInput");
    if(f) f.value = "";
    syncAttachBar();
  };

  $("chatPickImgBtn").onclick = ()=>$("chatImgInput").click();
  $("clearAttachBtn").onclick = clearAttach;
  $("chatImgInput").onchange = e=>{
    const file = e.target.files && e.target.files[0];
    if(!file) return;
    if(selectedImagePreview) URL.revokeObjectURL(selectedImagePreview);
    selectedImageFile = file;
    selectedImagePreview = URL.createObjectURL(file);
    syncAttachBar();
  };
  $("msgInp").oninput = syncAttachBar;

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
        const imgUrl = m.image_key ? ("/img/" + encodeURIComponent(m.image_key)) : (m.image_url || m.image || "");
        const audUrl = m.audio_key ? ("/img/" + encodeURIComponent(m.audio_key)) : (m.audio_url || m.audio || "");
        const bodyText = m.text || m.body || "";
        const isGoldBubble = mine || !!audUrl;

        return `<div data-msgid="${esc(rowId)}" style="display:flex;flex-direction:column;align-items:${mine ? "flex-end" : "flex-start"}">
          <div ${mid ? `data-tapdel="${esc(mid)}"` : ""} style="max-width:78%;background:${isGoldBubble ? "linear-gradient(135deg,#e8bd3a 0%,#cfa018 100%)" : "#24221d"};color:${isGoldBubble ? "#12100b" : "#f2efe9"};padding:9px 14px;border-radius:16px;${mid ? "cursor:pointer" : ""}">
            ${imgUrl ? `<img src="${esc(imgUrl)}" alt="Photo" style="max-width:100%;max-height:220px;border-radius:10px;display:block;margin-bottom:${(bodyText || audUrl) ? "6px" : "0"}">` : ""}
            ${audUrl ? `<audio controls src="${esc(audUrl)}" onclick="event.stopPropagation()" style="max-width:220px;height:34px;display:block;margin-bottom:${bodyText ? "6px" : "0"}"></audio>` : ""}
            ${bodyText ? `<div style="white-space:pre-wrap;word-break:break-word;font-weight:${isGoldBubble ? "600" : "400"}">${esc(bodyText)}</div>` : ""}
          </div>
          ${(mine && m.seen) ? `<div class="mut" style="font-size:11px;margin-top:3px;padding-right:4px">Seen</div>` : ""}
        </div>`;
      }).join("");

      box.querySelectorAll("[data-tapdel]").forEach(b=>{
        b.onclick = e=>{
          e.stopPropagation();
          deleteMessageOnClick(peerId, b.dataset.tapdel, loadMsgs);
        };
      });
      box.scrollTop = box.scrollHeight;
    }catch(e){
      if(box) box.innerHTML = `<div class="err">${esc(e.message)}</div>`;
    }
  };

  const sendMsg = async()=>{
    if(sendingNow) return;
    const inp = $("msgInp");
    if(!inp) return;
    const text = inp.value.trim();
    if(!text && !selectedImageFile && !recordedAudioFile) return;

    sendingNow = true;
    const payload = {};
    if(text) payload.text = text;

    if(selectedImageFile){
      try{ payload.image = await uploadChatMediaDirect(selectedImageFile, "image"); }
      catch(e){ toast(e.message || "Image upload failed"); }
    }
    if(recordedAudioFile){
      try{ payload.audio = await uploadChatMediaDirect(recordedAudioFile, "audio"); }
      catch(e){ toast(e.message || "Voice upload failed"); }
    }

    if(!payload.text && !payload.image && !payload.audio){
      sendingNow = false;
      syncAttachBar();
      return;
    }

    inp.value = "";
    clearAttach();

    try{
      await post("/api/message/" + encodeURIComponent(peerId), payload);
      await loadMsgs();
    }catch(e){
      alert(e.message);
    }finally{
      sendingNow = false;
      syncAttachBar();
    }
  };

  $("chatVoiceBtn").onclick = async()=>{
    const vBtn = $("chatVoiceBtn");
    if(isRecording && mediaRecorder){
      try{ mediaRecorder.stop(); }catch{}
      return;
    }
    if(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia){
      toast("Microphone not supported");
      return;
    }
    try{
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mime = ["audio/webm;codecs=opus", "audio/webm", "audio/mp4", "audio/ogg"]
        .find(m => MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(m)) || "";
      mediaRecorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
      audioChunks = [];
      isRecording = true;
      if(vBtn) vBtn.style.color = "#e5b832";
      toast("Recording voice...");
      mediaRecorder.ondataavailable = ev=>{
        if(ev.data && ev.data.size > 0) audioChunks.push(ev.data);
      };
      mediaRecorder.onstop = ()=>{
        stream.getTracks().forEach(t=>t.stop());
        const type = (mediaRecorder && mediaRecorder.mimeType) || mime || "audio/webm";
        const blob = new Blob(audioChunks, { type });
        mediaRecorder = null;
        audioChunks = [];
        isRecording = false;
        if(vBtn) vBtn.style.color = "#c9c5bc";
        if(blob.size > 0){
          const ext = type.includes("mp4") ? "voice.m4a" : "voice.webm";
          recordedAudioFile = new File([blob], ext, { type });
        }
        syncAttachBar();
      };
      mediaRecorder.start();
    }catch{
      isRecording = false;
      if(vBtn) vBtn.style.color = "#c9c5bc";
      toast("Microphone permission denied");
    }
  };

  $("msgSend").onclick = sendMsg;
  $("msgInp").onkeydown = e=>{ if(e.key === "Enter") sendMsg(); };

  await loadMsgs();
  chatT = setInterval(loadMsgs, 4000);
}