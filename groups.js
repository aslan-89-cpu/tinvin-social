"use strict";
/* GROUP CHATS (in Messages). Every screen goes one step at a time: it is opened with navPush(), and Back (the arrow,
   or the phone's own Back) returns to exactly the screen before it. */
const G_ICONS={family:"👨‍👩‍👧",friends:"🤝",sport:"⚽",school:"🎓",work:"💼",games:"🎮"};
const G_WORDS={
  en:{groups:"Groups",newg:"New group",create:"Create group",name:"Group name",members:"Members",chosen:"chosen",search:"Search by name…",follows:"Follows you",nobody:"Only people who follow you can be added. Nobody follows you yet.",ready:"Your group is ready 🎉",first:"Send the first message 👋",n:"members",msg:"Message…",add:"Add people",leave:"Leave group",leaveQ:"Leave this group?",remove:"Remove",removeQ:"Remove this person from the group?",owner:"Owner",del:"Delete message",cancel:"Cancel",empty:"No messages yet. Say hello 👋",needName:"Give the group a name.",voice:"Voice message",photo:"Photo",loc:"Location",maps:"Open in Maps",you:"You",addBtn:"Add",full:"The group is full.",photoQ:"Send this photo?",send:"Send"},
  ckb:{groups:"گرووپەکان",newg:"گرووپی نوێ",create:"دروستکردنی گرووپ",name:"ناوی گرووپ",members:"ئەندامەکان",chosen:"هەڵبژێردراو",search:"بە ناو بگەڕێ…",follows:"شوێنت دەکەوێت",nobody:"تەنها ئەوانە زیاد دەکرێن کە شوێنت دەکەون. هێشتا کەس شوێنت نەکەوتووە.",ready:"گرووپەکەت ئامادەیە 🎉",first:"یەکەم نامە بنێرە 👋",n:"ئەندام",msg:"نامەیەک بنووسە…",add:"زیادکردنی کەس",leave:"دەرچوون لە گرووپ",leaveQ:"لەم گرووپە دەردەچیت؟",remove:"لابردن",removeQ:"ئەم کەسە لە گرووپ لاببرێت؟",owner:"خاوەن",del:"سڕینەوەی نامە",cancel:"پاشگەزبوونەوە",empty:"هێشتا هیچ نامەیەک نییە. سڵاو بکە 👋",needName:"ناوێک بۆ گرووپەکە بنووسە.",voice:"نامەی دەنگی",photo:"وێنە",loc:"شوێن",maps:"لە نەخشە بیکەرەوە",you:"تۆ",addBtn:"زیادکردن",full:"گرووپەکە پڕە.",photoQ:"ئەم وێنەیە بنێردرێت؟",send:"ناردن"},
  ar:{groups:"المجموعات",newg:"مجموعة جديدة",create:"إنشاء المجموعة",name:"اسم المجموعة",members:"الأعضاء",chosen:"محدد",search:"ابحث بالاسم…",follows:"يتابعك",nobody:"يمكن إضافة من يتابعك فقط. لا أحد يتابعك بعد.",ready:"مجموعتك جاهزة 🎉",first:"أرسل أول رسالة 👋",n:"أعضاء",msg:"اكتب رسالة…",add:"إضافة أشخاص",leave:"مغادرة المجموعة",leaveQ:"هل تغادر هذه المجموعة؟",remove:"إزالة",removeQ:"إزالة هذا الشخص من المجموعة؟",owner:"المالك",del:"حذف الرسالة",cancel:"إلغاء",empty:"لا رسائل بعد. قل مرحبا 👋",needName:"اكتب اسمًا للمجموعة.",voice:"رسالة صوتية",photo:"صورة",loc:"الموقع",maps:"فتح في الخرائط",you:"أنت",addBtn:"إضافة",full:"المجموعة ممتلئة.",photoQ:"إرسال هذه الصورة؟",send:"إرسال"},
  fa:{groups:"گروه‌ها",newg:"گروه جدید",create:"ساخت گروه",name:"نام گروه",members:"اعضا",chosen:"انتخاب‌شده",search:"جستجوی نام…",follows:"شما را دنبال می‌کند",nobody:"فقط دنبال‌کنندگان شما را می‌توان افزود. هنوز کسی شما را دنبال نمی‌کند.",ready:"گروه شما آماده است 🎉",first:"اولین پیام را بفرست 👋",n:"عضو",msg:"پیام بنویسید…",add:"افزودن افراد",leave:"ترک گروه",leaveQ:"از این گروه خارج می‌شوید؟",remove:"حذف",removeQ:"این شخص از گروه حذف شود؟",owner:"مالک",del:"حذف پیام",cancel:"لغو",empty:"هنوز پیامی نیست. سلام کنید 👋",needName:"برای گروه نامی بنویسید.",voice:"پیام صوتی",photo:"عکس",loc:"مکان",maps:"باز کردن در نقشه",you:"شما",addBtn:"افزودن",full:"گروه پر است.",photoQ:"این عکس ارسال شود؟",send:"ارسال"},
  kmr:{groups:"Kom",newg:"Koma nû",create:"Komê çêke",name:"Navê komê",members:"Endam",chosen:"hatin bijartin",search:"Bi nav bigere…",follows:"Te dişopîne",nobody:"Tenê yên ku te dişopînin tên zêdekirin. Hîn kes te naşopîne.",ready:"Koma te amade ye 🎉",first:"Peyama yekem bişîne 👋",n:"endam",msg:"Peyamek binivîse…",add:"Kesan zêde bike",leave:"Ji komê derkeve",leaveQ:"Ji vê komê derkevî?",remove:"Derxe",removeQ:"Ev kes ji komê bê derxistin?",owner:"Xwedî",del:"Peyamê jê bibe",cancel:"Betal",empty:"Hîn peyam tune. Silav bike 👋",needName:"Navekî bide komê.",voice:"Peyama dengî",photo:"Wêne",loc:"Cih",maps:"Di nexşeyê de veke",you:"Tu",addBtn:"Zêde bike",full:"Kom tijî ye.",photoQ:"Ev wêne bê şandin?",send:"Bişîne"},
  tr:{groups:"Gruplar",newg:"Yeni grup",create:"Grup oluştur",name:"Grup adı",members:"Üyeler",chosen:"seçildi",search:"İsimle ara…",follows:"Seni takip ediyor",nobody:"Yalnızca seni takip edenler eklenebilir. Henüz takipçin yok.",ready:"Grubun hazır 🎉",first:"İlk mesajı gönder 👋",n:"üye",msg:"Mesaj yaz…",add:"Kişi ekle",leave:"Gruptan çık",leaveQ:"Bu gruptan çıkılsın mı?",remove:"Çıkar",removeQ:"Bu kişi gruptan çıkarılsın mı?",owner:"Sahibi",del:"Mesajı sil",cancel:"İptal",empty:"Henüz mesaj yok. Selam ver 👋",needName:"Gruba bir ad ver.",voice:"Sesli mesaj",photo:"Fotoğraf",loc:"Konum",maps:"Haritada aç",you:"Sen",addBtn:"Ekle",full:"Grup dolu.",photoQ:"Bu fotoğraf gönderilsin mi?",send:"Gönder"}
};
const gW=k=>(G_WORDS[window.I18N?I18N.lang:"en"]||G_WORDS.en)[k];
const gRtl=()=>["ckb","ar","fa"].includes(window.I18N?I18N.lang:"en");
function gCss(){
  if($("gCss"))return;
  const s=document.createElement("style");s.id="gCss";
  s.textContent=`
  .g-av{border-radius:50%;flex:0 0 auto;display:flex;align-items:center;justify-content:center;background:#1d180f;border:2px solid #e8c36a;overflow:hidden;line-height:1}
  .g-av img{width:100%;height:100%;object-fit:cover}
  .g-headrow{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:8px 0}.g-headrow h4{margin:0}
  .g-newbtn{border:1px solid rgba(232,195,106,.6);background:rgba(232,195,106,.12);color:inherit;border-radius:30px;padding:7px 14px;font-weight:800;font-size:13px}
  .g-scr{background:#0b0906;color:#fff;border-radius:22px;overflow:hidden;min-height:calc(100vh - 110px);padding-bottom:16px}
  .g-hero{position:relative;text-align:center;overflow:hidden;padding:12px 12px 20px;background:radial-gradient(circle at 50% 40%,#5a4108,#1a1306 62%,#0b0906)}
  .g-hero:before{content:"";position:absolute;left:50%;top:120px;width:700px;height:700px;margin:-350px;background:repeating-conic-gradient(rgba(255,214,90,.09) 0 7deg,transparent 7deg 18deg);-webkit-mask:radial-gradient(circle,#000 10%,transparent 55%);mask:radial-gradient(circle,#000 10%,transparent 55%)}
  .g-hero>*{position:relative}
  .g-bar{display:flex;align-items:center;gap:8px;font-weight:800;font-size:18px;color:#ffe9a8}.g-bar .t{flex:1;text-align:center}.g-bar .ic{color:#ffe9a8;width:40px}
  .g-big{width:112px;height:112px;margin:14px auto 10px;border-radius:50%;padding:4px;background:conic-gradient(#fff3b0,#b8790a,#ffe58a,#8a5a04,#fff3b0);box-shadow:0 0 38px rgba(255,190,40,.6);position:relative;border:0;display:block}
  .g-big>span{width:100%;height:100%;border-radius:50%;background:#171106;display:flex;align-items:center;justify-content:center;font-size:48px;overflow:hidden}.g-big img{width:100%;height:100%;object-fit:cover}
  .g-cam{position:absolute;bottom:0;inset-inline-end:-2px;width:34px;height:34px;border-radius:50%;background:#e8c36a;display:flex;align-items:center;justify-content:center;font-size:16px;border:3px solid #0b0906;font-style:normal}
  .g-scr input.g-name{display:block;width:80%;margin:0 auto;text-align:center;font-size:23px!important;font-weight:800!important;color:#ffe08a;background:transparent;border:0;border-bottom:2px dashed rgba(232,195,106,.45);border-radius:0;outline:0}
  .g-icons{display:flex;gap:8px;padding:10px 14px 0}.g-icons button{flex:1;height:46px;border-radius:15px;background:#17130c;border:2px solid rgba(255,255,255,.07);font-size:21px;padding:0}.g-icons button.on{border-color:#ffd45e;background:#2c2108;box-shadow:0 0 14px rgba(255,190,40,.4)}
  .g-sec{padding:0 16px;font-size:13px;color:#b9ae94;margin:14px 0 8px;display:flex;justify-content:space-between}
  .g-chips{display:flex;gap:14px;padding:0 16px;overflow-x:auto}.g-chip{background:none;border:0;color:#fff;font-size:12px;position:relative;text-align:center;padding:0;flex:0 0 auto;max-width:64px;overflow:hidden}
  .g-chip .x{position:absolute;top:0;inset-inline-start:0;background:#e0334e;border-radius:50%;width:18px;height:18px;font-size:11px;line-height:18px;font-style:normal;z-index:1}
  .g-scr input.g-search{display:block;width:calc(100% - 32px);margin:12px 16px 8px;background:#17130c;border:1px solid rgba(232,195,106,.25);border-radius:30px;padding:10px 16px;color:#fff;font-size:14px}
  .g-row{display:flex;align-items:center;gap:12px;width:calc(100% - 20px);margin:0 10px 6px;padding:8px 10px;border-radius:18px;background:none;border:1px solid transparent;color:inherit;text-align:start}
  .g-row.on{background:#2a2009;border-color:rgba(232,195,106,.4)}.g-row b{flex:1;min-width:0;font-size:15px}.g-row small{display:block;font-size:11px;color:#9d937c;font-weight:400}
  .g-ck{width:26px;height:26px;border-radius:50%;border:2px solid #4a4333;display:flex;align-items:center;justify-content:center;font-weight:900;flex:0 0 auto}.on .g-ck{background:#ffd45e;border-color:#ffd45e;color:#1a1405}
  .g-go{display:block;width:calc(100% - 32px);margin:14px 16px 0;border:0;border-radius:30px;padding:13px;font-weight:900;font-size:16px;color:#1a1405;background:linear-gradient(110deg,#c9932a,#ffe58a 50%,#c9932a);box-shadow:0 6px 24px rgba(255,190,40,.4)}
  .g-scr .g-go.stick{position:sticky;bottom:12px}
  .g-out{background:none;border:1px solid #e0334e;color:#ff7a8d;box-shadow:none}
  .g-who{display:block;font-size:12px;font-weight:800;color:#b8860b;margin-bottom:2px}
  .g-note{padding:18px;text-align:center;color:#b9ae94;font-size:14px}
  `;
  document.head.appendChild(s);
}
const gAv=(g,sz)=>`<span class="g-av" style="width:${sz}px;height:${sz}px;font-size:${Math.round(sz*.46)}px" translate="no">${g.av_key?`<img src="${API}/img/${esc(g.av_key)}?w=160" alt="">`:G_ICONS[g.icon]||G_ICONS.friends}</span>`;
const gBack=id=>`<button class="ic" id="${id}" aria-label="Back">${ic2("back",26)}</button>`;
// run fn now and again while its screen is on show (a screen kept for Back is asleep, and wakes up when it returns)
function gLive(el,fn,ms){
  let at=Date.now(),on=true;fn();
  setInterval(()=>{const back=el.isConnected&&!on;on=el.isConnected;if(on&&!document.hidden&&(back||Date.now()-at>=ms)){at=Date.now();fn()}},400);
}
// a new step: keep the screen I am on, so Back returns to it
function gStep(){navPush();clearInterval(chatT);cancelVoice();$("nav").classList.add("hidden");window.scrollTo(0,0);gCss()}

/* ---- the groups at the top of Messages ---- */
function groupsBlock(){
  const cl=$("cl");if(!cl||$("gl"))return;
  gCss();
  const box=document.createElement("div");box.id="gl";box.setAttribute("translate","no");
  cl.parentNode.insertBefore(box,cl);
  let sig="";
  gLive(box,async()=>{
    let l;try{l=(await api("/api/groups")).groups}catch{return} // an older server: nothing is shown
    const g2=JSON.stringify(l);if(g2===sig)return;sig=g2;
    box.innerHTML=`<div class="g-headrow"><h4>${esc(gW("groups"))}</h4><button class="g-newbtn" id="gNewBtn">＋ ${esc(gW("newg"))}</button></div>`;
    box.querySelector("#gNewBtn").onclick=groupNew;
    l.forEach(g=>{
      const r=document.createElement("button");r.className="srow";
      const pv=g.audio_key?gW("voice"):g.image_key?gW("photo"):g.text?(LOC_RE.test(g.text)?gW("loc"):g.text.slice(0,40)):"";
      r.innerHTML=`${gAv(g,46)}<span class="sl"><b style="color:var(--fg)" dir="auto">${esc(g.name)}</b><br><span class="mut" dir="auto">${pv?esc((g.from_id===me.id?gW("you"):g.username||"")+": "+pv):""}</span></span><span class="mut">${ago(g.created_at)}</span>${g.unread?`<span class="pill">${g.unread}</span>`:""}`;
      r.onclick=()=>openGroup(g.id);box.appendChild(r);
    });
  },5000);
}
function openGroup(id){gStep();groupChat(id)}

/* ---- choosing people (new group, and adding to one) ---- */
function gPicker(box,people,chosen,room,changed){
  box.innerHTML=`<div class="g-sec"><span>${esc(gW("members"))}</span><span class="cnt"></span></div><div class="g-chips"></div>
    <input class="g-search" maxlength="30" placeholder="${esc(gW("search"))}" autocomplete="off"><div class="list"></div>`;
  const q=box.querySelector(".g-search"),list=box.querySelector(".list"),chips=box.querySelector(".g-chips");
  const toggle=u=>{if(chosen.has(u.id))chosen.delete(u.id);else if(chosen.size>=room)return toast(gW("full"));else chosen.set(u.id,u);draw()};
  const draw=()=>{
    box.querySelector(".cnt").textContent=chosen.size+" "+gW("chosen");
    chips.innerHTML="";
    chosen.forEach(u=>{const c=document.createElement("button");c.className="g-chip";c.innerHTML=`<i class="x">✕</i>${av(u.username,u.avatar_key,50)}<div dir="ltr">${esc(u.username)}</div>`;c.onclick=()=>toggle(u);chips.appendChild(c)});
    const f=q.value.trim().toLowerCase();
    list.innerHTML=people.length?"":`<div class="g-note">${esc(gW("nobody"))}</div>`;
    people.filter(u=>u.username.toLowerCase().includes(f)).slice(0,60).forEach(u=>{
      const r=document.createElement("button"),on=chosen.has(u.id);r.className="g-row"+(on?" on":"");
      r.innerHTML=`${av(u.username,u.avatar_key,42)}<b>${nm(u.username,u.verified)}<small>${esc(gW("follows"))}</small></b><span class="g-ck">${on?"✓":""}</span>`;
      r.onclick=()=>toggle(u);list.appendChild(r);
    });
    if(changed)changed();
  };
  q.oninput=draw;draw();
}

/* ---- new group ---- */
async function groupNew(){
  gStep();
  let icon="family",pic=null,busy=false;const chosen=new Map();
  $("view").innerHTML=`<div class="g-scr" translate="no" dir="${gRtl()?"rtl":"ltr"}">
    <div class="g-hero"><div class="g-bar">${gBack("gBk")}<span class="t">${esc(gW("create"))}</span><span style="width:40px"></span></div>
      <button class="g-big" id="gPic" aria-label="${esc(gW("photo"))}"><span>${G_ICONS[icon]}</span><i class="g-cam">📷</i></button>
      <input class="g-name" id="gName" maxlength="40" placeholder="${esc(gW("name"))}" autocomplete="off" dir="auto"></div>
    <div class="g-icons">${Object.keys(G_ICONS).map(k=>`<button data-i="${k}" class="${k===icon?"on":""}">${G_ICONS[k]}</button>`).join("")}</div>
    <div id="gPeople"><div class="g-note">…</div></div>
    <button class="g-go stick" id="gGo">${esc(gW("create"))} ✨</button>
    <input type="file" id="gFile" accept="image/*" hidden></div>`;
  const view=$("view"),scr=view.firstElementChild,q=s=>scr.querySelector(s);
  q("#gBk").onclick=navGoBack;
  scr.querySelectorAll("[data-i]").forEach(b=>b.onclick=()=>{icon=b.dataset.i;scr.querySelectorAll("[data-i]").forEach(x=>x.classList.toggle("on",x===b));if(!pic)q("#gPic span").textContent=G_ICONS[icon]});
  q("#gPic").onclick=()=>q("#gFile").click();
  q("#gFile").onchange=async()=>{
    const f=q("#gFile").files[0];if(!f)return;
    try{
      const b=await shrink(f,640);
      pic=(await api("/api/upload",{method:"POST",raw:true,headers:{"Content-Type":b.type||"image/jpeg"},body:b})).key;
      q("#gPic span").innerHTML=`<img src="${API}/img/${pic}" alt="">`;
    }catch(e){toast(e.message)}
  };
  q("#gGo").onclick=async()=>{
    const name=q("#gName").value.trim();
    if(!name){q("#gName").focus();return toast(gW("needName"))}
    if(busy)return;busy=true;
    try{
      const r=await post("/api/groups",{name,icon,image:pic,members:[...chosen.keys()]});
      if(scr.isConnected)gReady(r.id,{name,icon,av_key:pic},[...chosen.values()]);
    }catch(e){toast(e.message);busy=false}
  };
  try{
    const r=await api("/api/groups/people");
    if(scr.isConnected)gPicker(q("#gPeople"),r.people,chosen,r.max-1);
  }catch(e){if(scr.isConnected)q("#gPeople").innerHTML=`<div class="g-note">${esc(e.message)}</div>`}
}
// "your group is ready": it takes the place of the form, so Back from here (or from the chat) goes to Messages
function gReady(id,g,people){
  window.scrollTo(0,0);
  $("view").innerHTML=`<div class="g-scr" translate="no" dir="${gRtl()?"rtl":"ltr"}"><div class="g-hero" style="padding-top:12px;padding-bottom:34px"><div class="g-bar">${gBack("gBk")}<span class="t"></span></div>
    <div class="g-big" style="margin-top:44px"><span>${g.av_key?`<img src="${API}/img/${esc(g.av_key)}" alt="">`:G_ICONS[g.icon]}</span></div>
    <h2 style="margin:8px 0;color:#ffe08a" dir="auto">${esc(g.name)}</h2><p>${esc(gW("ready"))}</p>
    <div class="g-chips" style="justify-content:center;margin-top:24px">${people.slice(0,5).map(u=>`<div class="g-chip">${av(u.username,u.avatar_key,50)}<div dir="ltr">${esc(u.username)}</div></div>`).join("")}</div></div>
    <button class="g-go" id="gFirst">${esc(gW("first"))}</button></div>`;
  $("gBk").onclick=navGoBack;
  $("gFirst").onclick=()=>groupChat(id);
}

/* ---- the chat ---- */
function groupChat(id){
  gCss();
  $("view").innerHTML=`<div class="chh" translate="no">${gBack("gBk")}<button class="row u" id="gHead" style="gap:10px;flex:1;min-width:0;background:none;border:0;color:inherit;text-align:start"></button></div>
    <div class="msgs" id="msgs"></div>
    <div class="cbar"><div class="cpill"><input id="mI" maxlength="1000" placeholder="${esc(gW("msg"))}" autocomplete="off" dir="auto"><button class="ic" id="mR" aria-label="Voice message">${ic2("mic")}</button><button class="ic" id="mP" aria-label="Photo">${ic2("img")}</button><button class="ic cs hidden" id="mS" aria-label="Send">${ic2("send")}</button></div></div>
    <input type="file" id="mF" accept="image/*" hidden>`;
  const view=$("view"),head=view.querySelector(".chh"),box=view.querySelector("#msgs"),bar=view.querySelector(".cbar"),inp=bar.querySelector("#mI"),file=view.querySelector("#mF"),hb=head.querySelector("#gHead");
  const h=document.querySelector(".hdr");head.style.top=(h?h.offsetHeight:0)+"px";
  let sig="",hs="",info=null,people=[];
  const send=body=>post("/api/group/"+id+"/send",body);
  const menu=x=>{
    if(x.from_id!==me.id&&info.owner_id!==me.id)return;
    const s=$("sheet");s.classList.remove("hidden");
    s.innerHTML=`<div translate="no"><button class="d" data-m="del">${esc(gW("del"))}</button><button data-m="x">${esc(gW("cancel"))}</button></div>`;
    s.onclick=e=>{if(e.target===s)s.classList.add("hidden")};
    s.querySelectorAll("button").forEach(b=>b.onclick=async()=>{
      s.classList.add("hidden");if(b.dataset.m!=="del")return;
      try{await post("/api/group/"+id+"/delete",{msg_id:x.id});sig="";await draw()}catch(e){toast(e.message)}
    });
  };
  const draw=async()=>{
    let r;
    try{r=await api("/api/group/"+id)}
    catch(e){if(box.isConnected&&!info)box.innerHTML=`<div class="g-note">${esc(e.message)}</div>`;return}
    if(!box.isConnected)return;
    info=r.group;people=r.members;
    const h2=JSON.stringify([info,people.length]);
    if(h2!==hs){hs=h2;hb.innerHTML=`${gAv(info,40)}<span style="min-width:0"><b dir="auto">${esc(info.name)}</b><br><small class="mut">${people.length} ${esc(gW("n"))}</small></span>`}
    const s2="|"+r.messages.map(x=>x.id).join();
    if(s2===sig)return;
    const down=!sig||window.innerHeight+window.scrollY>document.body.scrollHeight-160;
    sig=s2;box.innerHTML=r.messages.length?"":`<div class="g-note" translate="no">${esc(gW("empty"))}</div>`;
    let prev=0;
    r.messages.forEach(x=>{
      if(x.created_at-prev>3600){const t=document.createElement("div");t.className="tsep";t.textContent=new Date(x.created_at*1000).toLocaleString([],{month:"short",day:"numeric",hour:"numeric",minute:"2-digit"});box.appendChild(t)}
      prev=x.created_at;
      const mine=x.from_id===me.id,w=document.createElement("div");w.className="mrow "+(mine?"me":"th");
      const d=document.createElement("div");d.className="bub "+(mine?"me":"th");d.setAttribute("translate","no");d.dir="auto";
      if(!mine){const who=document.createElement("span");who.className="g-who";who.dir="ltr";who.textContent=x.username||"";who.onclick=e=>{e.stopPropagation();if(x.username)go("user",x.username)};d.appendChild(who)}
      const loc=LOC_RE.exec(x.text||"");
      if(x.audio_key)d.appendChild(voiceEl(x.audio_key,x,null,()=>menu(x)));
      else if(x.image_key){const im=document.createElement("img");im.src=API+"/img/"+x.image_key+"?w=1080";im.className="mimg";d.classList.add("pic");d.appendChild(im);im.onclick=e=>{e.stopPropagation();if(typeof viewImage==="function")viewImage(API+"/img/"+x.image_key)}}
      else if(loc){const b=document.createElement("button");b.className="g-newbtn";b.textContent="📍 "+gW("maps");b.onclick=e=>{e.stopPropagation();openMaps(loc[1],loc[2])};d.appendChild(b)}
      else d.appendChild(document.createTextNode(x.text||""));
      if(!x.audio_key)d.onclick=()=>menu(x);
      if(!mine)w.innerHTML=av(x.username||"?",x.avatar_key,26);
      w.appendChild(d);box.appendChild(w);
    });
    if(down)window.scrollTo(0,document.body.scrollHeight);
  };
  head.querySelector("#gBk").onclick=()=>{cancelVoice();navGoBack()};
  hb.onclick=()=>{if(info)groupInfo(id)};
  inp.oninput=()=>{const has=!!inp.value.trim();bar.querySelector("#mS").classList.toggle("hidden",!has);bar.querySelector("#mR").classList.toggle("hidden",has);bar.querySelector("#mP").classList.toggle("hidden",has)};
  const sendText=async()=>{const t=inp.value.trim();if(!t)return;inp.value="";inp.oninput();try{await send({text:t});await draw()}catch(e){toast(e.message);inp.value=t;inp.oninput()}};
  bar.querySelector("#mS").onclick=sendText;inp.onkeydown=e=>{if(e.key==="Enter")sendText()};
  bar.querySelector("#mR").onclick=()=>toggleRec(0,()=>draw(),key=>send({audio:key}));
  bar.querySelector("#mP").onclick=()=>file.click();
  file.onchange=async()=>{
    const f=file.files[0];file.value="";if(!f)return;
    if(!await sure(gW("photoQ"),gW("send")))return;
    try{
      toast("Sending photo...");
      const b=f.type!=="image/gif"?await shrink(f,1280):f;
      const key=(await api("/api/upload",{method:"POST",raw:true,headers:{"Content-Type":b.type||"image/jpeg"},body:b})).key;
      await send({image:key});await draw();
    }catch(e){toast(e.message)}
  };
  window.scrollTo(0,0);
  gLive(box,async()=>{await draw();if(box.isConnected&&typeof pollUnread==="function")pollUnread()},3500);
}

/* ---- who is in the group ---- */
function groupInfo(id){
  gStep();
  $("view").innerHTML=`<div class="g-scr" translate="no" dir="${gRtl()?"rtl":"ltr"}"><div class="g-hero"><div class="g-bar">${gBack("gBk")}<span class="t"></span><span style="width:40px"></span></div><div class="top"></div></div><div class="body"><div class="g-note">…</div></div></div>`;
  const scr=$("view").firstElementChild,body=scr.querySelector(".body");
  scr.querySelector("#gBk").onclick=navGoBack;
  let sig="";
  gLive(scr,async()=>{
    let r;try{r=await api("/api/group/"+id)}catch(e){body.innerHTML=`<div class="g-note">${esc(e.message)}</div>`;return}
    const g=r.group,s2=JSON.stringify([g,r.members]);
    if(s2===sig||!scr.isConnected)return;sig=s2;
    scr.querySelector(".top").innerHTML=`<div class="g-big"><span>${g.av_key?`<img src="${API}/img/${esc(g.av_key)}" alt="">`:G_ICONS[g.icon]||G_ICONS.friends}</span></div><h2 style="margin:6px 0;color:#ffe08a" dir="auto">${esc(g.name)}</h2><div>${r.members.length} ${esc(gW("n"))}</div>`;
    body.innerHTML=`<button class="g-go" data-a="add" style="margin-bottom:12px">＋ ${esc(gW("add"))}</button><div class="list"></div><button class="g-go g-out" data-a="leave">${esc(gW("leave"))}</button>`;
    const list=body.querySelector(".list");
    r.members.forEach(u=>{
      const row=document.createElement("div");row.className="g-row";
      row.innerHTML=`${av(u.username,u.avatar_key,42)}<b>${nm(u.username,u.verified)}<small>${u.id===g.owner_id?esc(gW("owner")):""}</small></b>${g.owner_id===me.id&&u.id!==me.id?`<button class="g-newbtn" style="color:#ff7a8d">${esc(gW("remove"))}</button>`:""}`;
      row.querySelector("b").onclick=()=>go("user",u.username);
      const rm=row.querySelector(".g-newbtn");
      if(rm)rm.onclick=async()=>{if(!await sure(gW("removeQ"),gW("remove")))return;try{await post("/api/group/"+id+"/remove",{user_id:u.id});row.remove();sig=""}catch(e){toast(e.message)}};
      list.appendChild(row);
    });
    body.querySelector('[data-a="add"]').onclick=()=>groupAddPeople(id,r.members,g.max);
    body.querySelector('[data-a="leave"]').onclick=async()=>{
      if(!await sure(gW("leaveQ"),gW("leave")))return;
      try{await post("/api/group/"+id+"/leave");go("chats")}catch(e){toast(e.message)}
    };
  },5000);
}
function groupAddPeople(id,members,max){
  gStep();
  const chosen=new Map(),have=new Set(members.map(u=>u.id));
  $("view").innerHTML=`<div class="g-scr" translate="no" dir="${gRtl()?"rtl":"ltr"}"><div class="g-hero"><div class="g-bar">${gBack("gBk")}<span class="t">${esc(gW("add"))}</span><span style="width:40px"></span></div></div><div class="body"><div class="g-note">…</div></div><button class="g-go stick">${esc(gW("addBtn"))}</button></div>`;
  const scr=$("view").firstElementChild,body=scr.querySelector(".body"),go1=scr.querySelector(".g-go");
  scr.querySelector("#gBk").onclick=navGoBack;
  go1.onclick=async()=>{
    if(!chosen.size)return;go1.disabled=true;
    try{await post("/api/group/"+id+"/add",{members:[...chosen.keys()]});if(scr.isConnected)navGoBack()}
    catch(e){toast(e.message);go1.disabled=false}
  };
  api("/api/groups/people").then(r=>{if(scr.isConnected)gPicker(body,r.people.filter(u=>!have.has(u.id)),chosen,max-members.length)}).catch(e=>{body.innerHTML=`<div class="g-note">${esc(e.message)}</div>`});
}
window.openGroup=openGroup;window.groupsBlock=groupsBlock;
