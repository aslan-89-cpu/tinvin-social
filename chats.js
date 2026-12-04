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

    <input type="file" id="chatImgInput" accept="image/*" style="display:none">

    <div class="row" style="gap:8px;margin-top:4px">
      <button type="button" id="chatPickImgBtn" title="Choose image" aria-label="Choose image" style="width:38px;height:38px;border-radius:10px;border:1px solid rgba(245,194,43,.45);background:rgba(245,194,43,.12);color:#f5c22b;font-size:20px;font-weight:700;line-height:1;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0">+</button>
      <input id="msgInp" placeholder="Write a message..." maxlength="1000" autocomplete="off" style="flex:1;min-width:0;color:#ffffff">
      <button type="button" id="chatActionBtn" title="Voice message" aria-label="Voice message" style="width:42px;height:38px;border-radius:10px;border:1px solid rgba(245,194,43,.55);background:linear-gradient(135deg,#fff3b0 0%,#f5c22b 52%,#b88200 100%);color:#0d0d0d;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;box-shadow:0 2px 8px rgba(245,194,43,.22)"></button>
    </div>
  </div>`;

  const micHtml = `<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M12 14a3 3 0 0 0 3-3V5a3 3 0 0 0-6 0v6a3 3 0 0 0 3 3zm5-3a5 5 0 0 1-10 0H5a7 7 0 0 0 6 6.92V21h2v-3.08A7 7 0 0 0 19 11h-2z"/></svg>`;
  const stopHtml = `<span style="width:12px;height:12px;border-radius:3px;background:#0d0d0d;display:inline-block"></span>`;
  const sendHtml = ic2("send", 18);

  const syncAttachBar = ()=>{
    const bar = $("attachBar");
    const thumb = $("imgPreviewThumb");
    const lbl = $("attachLabel");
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
  };

  const syncActionBtn = ()=>{
    const btn = $("chatActionBtn");
    const inp = $("msgInp");
    if(!btn) return;
    const hasText = !!(inp && inp.value.trim());
    const hasMedia = !!(selectedImageFile || recordedAudioFile);
    if(isRecording){
      btn.style.background = "#ffffff";
      btn.style.color = "#0d0d0d";
      btn.innerHTML = stopHtml;
    }else if(hasText || hasMedia){
      btn.style.background = "linear-gradient(135deg,#fff3b0 0%,#f5c22b 52%,#b88200 100%)";
      btn.style.color = "#0d0d0d";
      btn.innerHTML = sendHtml;
    }else{
      btn.style.background = "linear-gradient(135deg,#fff3b0 0%,#f5c22b 52%,#b88200 100%)";
      btn.style.color = "#0d0d0d";
      btn.innerHTML = micHtml;
    }
  };

  syncActionBtn();

  const stopRecDiscard = ()=>{
    if(mediaRecorder && isRecording){
      mediaRecorder.onstop = null;
      try{ mediaRecorder.stop(); }catch{}
      if(mediaRecorder.stream) mediaRecorder.stream.getTracks().forEach(t=>t.stop());
    }
    mediaRecorder = null;
    audioChunks = [];
    isRecording = false;
    syncActionBtn();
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
    syncActionBtn();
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
    syncActionBtn();
  };
  $("msgInp").oninput = syncActionBtn;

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
        return `<div data-msgid="${esc(rowId)}" style="display:flex;align-items:center;justify-content:${mine ? "flex-end" : "flex-start"};gap:6px">
          <div ${mid ? `data-tapdel="${esc(mid)}"` : ""} title="Tap to delete" style="max-width:76%;background:${mine ? "rgba(212,175,55,.18)" : "rgba(255,255,255,.07)"};border:1px solid ${mine ? "rgba(245,194,43,.4)" : "rgba(255,255,255,.12)"};color:#ffffff;padding:8px 12px;border-radius:12px;${mid ? "cursor:pointer" : ""}">
            ${imgUrl ? `<img src="${esc(imgUrl)}" alt="Photo" style="max-width:100%;max-height:220px;border-radius:8px;display:block;margin-bottom:${(bodyText || audUrl) ? "6px" : "0"}">` : ""}
            ${audUrl ? `<audio controls src="${esc(audUrl)}" onclick="event.stopPropagation()" style="max-width:210px;height:34px;display:block;margin-bottom:${bodyText ? "6px" : "0"}"></audio>` : ""}
            ${bodyText ? `<div style="white-space:pre-wrap;word-break:break-word">${esc(bodyText)}</div>` : ""}
            ${m.created_at ? `<div class="mut" style="font-size:10px;margin-top:3px;text-align:right;color:rgba(255,255,255,.65)">${ago(m.created_at)}</div>` : ""}
          </div>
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
      syncActionBtn();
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
      syncActionBtn();
    }
  };

  $("chatActionBtn").onclick = async()=>{
    const inp = $("msgInp");
    const hasText = !!(inp && inp.value.trim());
    const hasMedia = !!(selectedImageFile || recordedAudioFile);

    if(isRecording && mediaRecorder){
      try{ mediaRecorder.stop(); }catch{}
      return;
    }
    if(hasText || hasMedia){
      await sendMsg();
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
      syncActionBtn();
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
        if(blob.size > 0){
          const ext = type.includes("mp4") ? "voice.m4a" : "voice.webm";
          recordedAudioFile = new File([blob], ext, { type });
        }
        syncAttachBar();
        syncActionBtn();
      };
      mediaRecorder.start();
    }catch{
      isRecording = false;
      syncActionBtn();
      toast("Microphone permission denied");
    }
  };

  $("msgInp").onkeydown = e=>{ if(e.key === "Enter") sendMsg(); };

  await loadMsgs();
  chatT = setInterval(loadMsgs, 4000);
}