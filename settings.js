"use strict";

const QUOTES=[
  {q:"Every great step begins with a single honest decision to keep going.",a:"TinVin Daily"},
  {q:"Consistency turns small daily habits into extraordinary results.",a:"TinVin Motivation"},
  {q:"Focus on progress, not perfection. What you build today shapes tomorrow.",a:"TinVin Social"},
  {q:"Your energy introduces you before you even speak. Keep it focused and pure.",a:"TinVin Daily"},
  {q:"Discipline is choosing between what you want now and what you want most.",a:"TinVin Motivation"},
  {q:"Keep moving forward even when progress feels slow; steady momentum wins.",a:"TinVin Daily"},
  {q:"Believe in your craft and stay consistent every single day.",a:"TinVin Social"}
];
let qIdx=Math.floor(Math.random()*QUOTES.length);

function motivationPage(){
  const dir=RTL.includes(lang)?"rtl":"ltr";
  const q0=QUOTES[qIdx%QUOTES.length],L=t=>window.I18N?I18N.t(t):t,cur={q:L(q0.q),a:q0.a};
  $("view").innerHTML=`<div dir="${dir}">
    <div class="chh"><button class="ic" id="mBk" aria-label="Back">${ic2("back",26)}</button><b style="font-size:18px">${T("Motivation")}</b></div>
    <div class="card" style="text-align:center;padding:24px 18px">
      <div style="font-size:32px;color:var(--ac);line-height:1;margin-bottom:8px">&ldquo;</div>
      <p style="font-size:18px;font-weight:700;line-height:1.55;margin:0 0 12px">${esc(cur.q)}</p>
      <div class="mut" style="margin-bottom:18px">&mdash; ${esc(cur.a)}</div>
      <div class="row pbtns">
        <button class="btn sp" id="mNext">New quote</button>
        <button class="btn ghost sp" id="mPost">Post it</button>
        <button class="btn ghost sp" id="mShr">Share</button>
      </div>
    </div>
    <div class="glass"><h4>Daily Boost</h4>
      ${QUOTES.map((x,idx)=>`<div class="srow" data-qi="${idx}" style="cursor:pointer"><span class="sl" style="font-size:14px">${esc(x.q)}</span><span class="ch">&rsaquo;</span></div>`).join("")}
    </div>
  </div>`;
  $("mBk").onclick=()=>go("settings");
  $("mNext").onclick=()=>{qIdx=(qIdx+1)%QUOTES.length;motivationPage()};
  $("mPost").onclick=async()=>{
    try{
      const r=await post("/api/post",{text:`"${cur.q}" — ${cur.a}`,world:1});
      saveSharedPost({
        id:r.id||Date.now(),
        uid:me.id,
        username:me.username,
        av:me.avatar_key,
        verified:me.verified,
        text:`"${cur.q}" — ${cur.a}`,
        image_key:null,
        likes:0,
        comments:0,
        liked:false,
        created_at:Math.floor(Date.now()/1000)
      });
      toast("Posted to TinVin!");go("rooms");
    }catch(e){alert(e.message)}
  };
  $("mShr").onclick=()=>shareIt(`"${cur.q}" — ${cur.a}`,SITE_URL());
  document.querySelectorAll("[data-qi]").forEach(el=>el.onclick=()=>{qIdx=+el.dataset.qi;motivationPage()});
}

const AD_TYPES=[
  {id:"feed_post",title:"Sponsored Post",desc:"Appears directly inside Home & World feeds",price:"$15 / day"},
  {id:"story_ad",title:"Story Spotlight",desc:"Full-screen 24h story placement at top",price:"$25 / day"},
  {id:"banner_top",title:"Featured Banner",desc:"Highlighted card in World & Search",price:"$35 / day"},
  {id:"live_sponsor",title:"Live & Room Sponsor",desc:"Pinned sponsor badge in active rooms",price:"$50 / day"}
];
let selAdType="feed_post";
function getLocalAds(){try{return JSON.parse(localStorage.getItem("tvs_ads")||"[]")}catch{return[]}}
function saveLocalAd(item){const l=getLocalAds();l.unshift(item);try{localStorage.setItem("tvs_ads",JSON.stringify(l.slice(0,20)))}catch{}}

function adsPage(){
  const dir=RTL.includes(lang)?"rtl":"ltr";
  const myAds=getLocalAds();
  $("view").innerHTML=`<div dir="${dir}">
    <div class="chh"><button class="ic" id="adBk" aria-label="Back">${ic2("back",26)}</button><b style="font-size:18px">${T("Ads")} &amp; Sponsor</b></div>
    <div class="card">
      <div class="row" style="margin-bottom:6px"><b>Create TinVin Campaign</b><span class="sp"></span><span class="adtag">Sponsored</span></div>
      <p class="mut" style="margin:0 0 10px">Choose an ad format to promote your brand, account, or product across TinVin Social.</p>
      <div class="adgrid">
        ${AD_TYPES.map(t=>`<button type="button" class="adopt ${selAdType===t.id?"on":""}" data-adt="${t.id}">
          <div style="font-weight:700;font-size:13px;color:var(--fg)">${esc(t.title)}</div>
          <div class="mut" style="font-size:11px;margin:3px 0 6px">${esc(t.desc)}</div>
          <span class="pill">${esc(t.price)}</span>
        </button>`).join("")}
      </div>
      <input id="adTitle" maxlength="80" placeholder="Brand or Campaign Title">
      <textarea id="adText" maxlength="300" placeholder="Ad description / promotional text..."></textarea>
      <input id="adUrl" type="url" placeholder="Destination link (https://...)">
      <select id="adDays">
        <option value="1">Duration: 1 Day</option>
        <option value="3">Duration: 3 Days</option>
        <option value="7" selected>Duration: 7 Days</option>
        <option value="30">Duration: 30 Days</option>
      </select>
      <input id="adImg" type="file" accept="image/jpeg,image/png,image/webp,image/gif">
      <div class="err" id="adErr"></div>
      <button class="btn" id="adSub" style="width:100%">Submit Sponsor Ad</button>
    </div>
    <div class="glass"><h4>Your Campaigns</h4>
      <div id="adList">${myAds.length?myAds.map(a=>`<div class="srow"><span class="sl"><b style="color:var(--fg)">${esc(a.title)}</b> <span class="adtag">${esc(a.format)}</span><br><span class="mut">${esc(a.days)}d &middot; ${esc(a.status||"Pending Review")}</span></span></div>`).join(""):`<p class="mut" style="padding:8px 0">No campaigns yet.</p>`}</div>
    </div>
  </div>`;
  $("adBk").onclick=()=>go("settings");
  document.querySelectorAll("[data-adt]").forEach(b=>b.onclick=()=>{selAdType=b.dataset.adt;adsPage()});
  $("adSub").onclick=async()=>{
    const title=$("adTitle").value.trim(),text=$("adText").value.trim(),url=$("adUrl").value.trim(),days=$("adDays").value;
    $("adErr").textContent="";
    if(!title||!text){$("adErr").textContent="Please enter a campaign title and text.";return}
    $("adSub").disabled=true;
    try{
      let image=null;const f=$("adImg").files[0];
      if(f){
        const b=f.type==="image/gif"?f:await shrink(f,1600);
        try{
          image=(await api("/api/upload",{method:"POST",raw:true,headers:{"Content-Type":b.type},body:b})).key;
        }catch{
          image=await new Promise(res=>{const r=new FileReader();r.onload=()=>res(r.result);r.readAsDataURL(b)});
        }
      }
      const fmtObj=AD_TYPES.find(x=>x.id===selAdType)||AD_TYPES[0];
      const nowSec=Math.floor(Date.now()/1000);
      const payload={type:selAdType,format:fmtObj.title,title,text,url,days:Number(days)||1,image};

      let publishedLive=false;
      try{
        await post("/api/ads",payload);
        publishedLive=true;
      }catch{}

      if(!publishedLive && typeof saveSharedPost==="function"){
        const adBody=`${title}\n${text}${url?`\n${url}`:""}`;
        saveSharedPost({
          id:"ad_"+Date.now(),
          uid:me.id,
          username:me.username,
          av:me.avatar_key,
          verified:me.verified,
          is_ad:true,
          ad_type:selAdType,
          ad_format:fmtObj.title,
          ad_url:url||"",
          text:adBody,
          image_key:image,
          likes:0,
          comments:0,
          liked:false,
          created_at:nowSec
        });
      }

      saveLocalAd({
        ...payload,
        status:publishedLive?"Active":"Published (Feed)",
        created_at:nowSec
      });
      toast("Sponsor ad submitted & published!");
      adsPage();
    }catch(e){if($("adErr"))$("adErr").textContent=e.message;if($("adSub"))$("adSub").disabled=false}
  };
}

const BADGE_META={
  1:{name:"Blue Badge",desc:"Assigned exclusively via server for verified creators, active community members, and public accounts."},
  2:{name:"Gold Badge",desc:"Assigned exclusively via server for official VIP accounts, verified sponsors, partners, and featured creators."},
  3:{name:"Pink Badge",desc:"For women, and for respect and honor"}
};
const BDG={
  1:{key:"blue",name:"Blue Badge",tag:"Verified creators and public accounts",perks:["Blue verified seal next to your name","Shown on your posts, comments and chats","Cancel any time"]},
  2:{key:"gold",name:"Gold Badge",tag:"Official VIP accounts, sponsors and partners",perks:["Gold seal and gold name style everywhere","VIP status for your profile","Cancel any time"]},
  3:{key:"pink",name:"Pink Badge",tag:"For women, and for respect and honor",perks:["Pink verified seal next to your name","Shown on your posts, comments and chats","Cancel any time"]}
};
function bdgPlan(tier,cycle){
  const it=(typeof TIN_VIN_BADGES!=="undefined"?TIN_VIN_BADGES:[]).find(x=>x.badge===BDG[tier].key);
  return it?it[cycle]:null;
}
function bdgFromPrice(tier){const p=bdgPlan(tier,"monthly");if(!p)return"";const v=p.firstTimePrice!==null&&p.firstTimePrice!==undefined?p.firstTimePrice:p.regularPrice;return "from "+tvFormatUSD(v)}
function openBadgeDetail(tier){
  if(!BDG[tier])return;
  const cur=tier;let cyc="monthly"; // only the badge that was tapped is shown
  const s=$("sheet");s.classList.remove("hidden");
  const draw=()=>{
    const m=BDG[cur],plan=bdgPlan(cur,cyc)||{regularPrice:0,firstTimePrice:null,period:"",note:""};
    const first=plan.firstTimePrice!==null&&plan.firstTimePrice!==undefined;
    const amount=first?plan.firstTimePrice:plan.regularPrice;
    const note=first?`First time only, then ${tvFormatUSD(plan.regularPrice)}${plan.period}`:plan.note;
    const active=me&&me.verified===cur;
    s.innerHTML=`<div class="bdg-sheet">
      <div class="bdg-hero">
        <div class="bdg-seal">${badgeIcon(cur,64)}</div>
        <div class="bdg-name ${cur===2?"gold":""}">${esc(m.name)}</div>
        <div class="bdg-tag">${esc(m.tag)}</div>
        ${active?`<span class="bdg-active">Your current badge</span>`:""}
      </div>
      <ul class="bdg-perks">${m.perks.map(p=>`<li>${esc(p)}</li>`).join("")}</ul>
      <div class="bdg-seg"><button type="button" data-c="monthly" class="${cyc==="monthly"?"on":""}">Monthly</button><button type="button" data-c="yearly" class="${cyc==="yearly"?"on":""}">Yearly</button></div>
      <div class="bdg-price">
        <div class="bdg-amt">${tvFormatUSD(amount)}<small>${esc(plan.period)}</small></div>
        <div class="bdg-note">${esc(note)}</div>
      </div>
      <button type="button" class="btn bdg-sub" id="bdSub">${active?"Current plan":"Subscribe"}</button>
      <button type="button" class="ghost bdg-close" id="bdOk">Close</button>
    </div>`;
    s.querySelectorAll("[data-c]").forEach(b=>b.onclick=()=>{cyc=b.dataset.c;draw()});
    $("bdSub").onclick=()=>{
      if(typeof handleTinVinSubscribe==="function")handleTinVinSubscribe(plan.planId,amount);
      toast("Payments are coming soon. Your badge was not changed.");
    };
    $("bdOk").onclick=()=>s.classList.add("hidden");
  };
  draw();
  s.onclick=e=>{if(e.target===s)s.classList.add("hidden")};
}

const IC={user:'<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',lock:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',shield:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',devices:'<rect x="3" y="4" width="14" height="10" rx="2"/><path d="M8 18h4M7 21h6"/>',block:'<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>',doc:'<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/>',out:'<path d="M9 21H5V3h4M16 17l5-5-5-5M21 12H9"/>',trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14"/>',sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2"/>',bell:'<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',spark:'<path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 16.8l-6.2 4.5 2.4-7.4L2 9.4h7.6z"/>',ad:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M7 15l3-6 3 6M8 13h4M15 9v6h1.5a2.5 2.5 0 0 0 0-5z"/>'};
const ico=n=>`<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${IC[n]}</svg>`;
// the label on the "Phone notifications" button
// languages: English first, then the others in alphabetical order of their English names (a neutral list)
const langCodes=()=>(window.I18N&&I18N.order)||Object.keys(LANGS).filter(k=>k!=="ku");
const pushLabel=()=>{const st=window.TVPWA?TVPWA.state():"unsupported";return T({on:"On",off:"Off",blocked:"Blocked",install:"Install first",unsupported:"—"}[st])};
if(typeof IC==="object"&&!IC.pin)IC.pin='<path d="M12 21.5s-7-6.3-7-11.7a7 7 0 0 1 14 0c0 5.4-7 11.7-7 11.7z"/><circle cx="12" cy="9.6" r="2.6"/>';
const R=(id,ic,label,extra="",cls="")=>`<button class="srow ${cls}" id="${id}"><span class="si">${ico(ic)}</span><span class="sl">${T(label)}</span>${extra}<span class="ch">&rsaquo;</span></button>`;
const LK=(href,label)=>`<a class="srow" href="${href}" style="text-decoration:none"><span class="si">${ico("doc")}</span><span class="sl">${T(label)}</span><span class="ch">&rsaquo;</span></a>`;

function settings(){
  const dir=RTL.includes(lang)?"rtl":"ltr";
  const np=getNotifPrefs();
  const priv=getProfilePrivacy(me.id);
  $("view").innerHTML=`<div dir="${dir}">
  <div class="glass" style="text-align:center"><div style="display:flex;justify-content:center;margin:10px 0 6px">${av(me.username,me.avatar_key,72)}</div>
    <b style="font-size:18px">${nm(me.username,me.verified)}</b><p class="mut" style="margin:4px 0 12px">${esc(me.email)}</p></div>
  ${isAppOwner()?`<div class="glass"><h4>Admin</h4>${R("sAdm","shield","Reports & accounts",`<span class="pill" id="admPill">…</span>`)}</div>`:""}
  <div class="glass"><h4>TinVin</h4>
    ${R("sBad","shield","Verification Badges",`<span class="pill">3 Tiers</span>`)}
    <div id="pBad" class="spanel hidden">
      ${[1,2,3].map(t=>`<button type="button" class="srow bdg-row" data-bd="${t}"><span class="bdg-rs">${badgeIcon(t,26)}</span><span class="bdg-rt"><b class="${t===2?"gold":""}">${BDG[t].name}</b><span class="mut">${BDG[t].tag}</span></span><span class="bdg-rp">${bdgFromPrice(t)}</span><span class="ch">&rsaquo;</span></button>`).join("")}
    </div>
    ${R("sMot","spark","Motivation")}
    ${R("sAds","ad","Ads",`<span class="pill">Sponsor</span>`)}
    ${R("sNot","bell","Notifications")}
    <div id="pNot" class="spanel hidden">
      <div class="row" style="padding:8px 2px;border-bottom:1px solid var(--line)"><span class="sl">${T("Phone notifications")}</span><button type="button" class="btn" id="sNo" style="padding:6px 14px;min-width:64px"><span id="pushPill">${pushLabel()}</span></button></div>
      <div class="row" style="padding:8px 2px;border-bottom:1px solid var(--line)"><span class="sl">Messages</span><button type="button" class="tgl ${np.message?"on":""}" data-nk="message" aria-label="Toggle message notifications"></button></div>
      <div class="row" style="padding:8px 2px;border-bottom:1px solid var(--line)"><span class="sl">Likes</span><button type="button" class="tgl ${np.like?"on":""}" data-nk="like" aria-label="Toggle like notifications"></button></div>
      <div class="row" style="padding:8px 2px"><span class="sl">Comments</span><button type="button" class="tgl ${np.comment?"on":""}" data-nk="comment" aria-label="Toggle comment notifications"></button></div>
    </div>
  </div>
  <div class="glass"><h4>${T("Account")}</h4>
    ${R("sN","user","Change name")}
    ${R("sE","mail","Change email")}
    <div id="pE" class="spanel hidden"><input id="eN" type="email" placeholder="${T("New email")}" autocomplete="email"><input id="eP" type="password" placeholder="${T("Password")}" autocomplete="current-password"><button class="btn" id="eS">${T("Save")}</button><div class="err" id="eM"></div></div>
    ${R("sP","lock","Change password")}
    <div id="pf" class="spanel hidden"><input id="pC" type="password" placeholder="${T("Current password")}" autocomplete="current-password"><input id="pN" type="password" placeholder="${T("New password (8+ characters)")}" autocomplete="new-password"><button class="btn" id="pS">${T("Save")}</button><div class="err" id="pM2"></div></div>
    ${R("sPr","lock","Profile Privacy",`<span class="pill">${priv==="private"?"Private":"Public"}</span>`)}
    ${R("sNb","pin","People nearby",`<span class="pill" id="nbPill">…</span>`)}
    <div id="pPr" class="spanel hidden">
      <button class="btn ${priv==="public"?"":"ghost"}" data-pr="public" style="margin:3px">Public</button>
      <button class="btn ${priv==="private"?"":"ghost"}" data-pr="private" style="margin:3px">Private</button>
    </div>
    ${R("sT","sun","Theme")}
    <div id="pTh" class="spanel hidden">${["auto","light","dark"].map(k=>`<button class="btn ${themePref()===k?"":"ghost"}" data-th="${k}" style="margin:3px">${{auto:"Auto",light:"Light",dark:"Dark"}[k]}</button>`).join("")}</div>
    ${R("sL","globe","Language",`<span class="pill">${langCodes().length}</span>`)}
    <div id="pL" class="spanel hidden" translate="no">${langCodes().map(k=>`<button class="btn ${k===lang||(k==="kmr"&&lang==="ku")?"":"ghost"}" data-lg="${k}" style="margin:3px">${esc((window.I18N&&I18N.native[k])||LANGS[k]||k)}</button>`).join("")}</div>
  </div>
  <div class="glass"><h4>${T("Security")}</h4>
    ${R("sA","devices","Log out of all devices")}
    ${R("sK","block","Blocked accounts")}
    <div id="pK" class="spanel hidden"><div id="bl" class="mut">...</div></div>
  </div>
  <div class="glass"><h4>${T("About")}</h4>${LK("privacy.html","Privacy policy")}${LK("terms.html","Terms and community rules")}</div>
  <div class="glass">${R("lo","out","Logout")}${R("del","trash","Delete account","","d")}</div></div>`;

  const tg=(b,p)=>{$(b).onclick=()=>$(p).classList.toggle("hidden")};
  // Phone notifications (messages, follows, gifts, lives)
  $("sNo").onclick=async()=>{
    const P=window.TVPWA;if(!P)return;const st=P.state();
    if(st==="install")return toast(T("iPhone: open TinVin in Safari, tap Share, then “Add to Home Screen”. Open TinVin from the new icon and turn notifications on here."));
    if(st==="unsupported")return toast(T("This browser can't show notifications."));
    if(st==="blocked")return toast(T("Notifications are blocked. Allow them for TinVin in your phone's Settings."));
    try{await(st==="on"?P.disable():P.enable());toast(T(st==="on"?"Notifications are off":"Notifications are on ✅"))}
    catch(e){toast(e.message==="blocked"?T("Notifications are blocked. Allow them for TinVin in your phone's Settings."):e.message)}
    $("pushPill").textContent=pushLabel();
  };
  tg("sBad","pBad");
  document.querySelectorAll("[data-bd]").forEach(b=>b.onclick=()=>openBadgeDetail(+b.dataset.bd));
  $("sMot").onclick=()=>go("motivation");
  $("sAds").onclick=()=>go("ads");
  tg("sNot","pNot");
  document.querySelectorAll("[data-nk]").forEach(btn=>btn.onclick=()=>{
    const k=btn.dataset.nk,next=!btn.classList.contains("on");
    btn.classList.toggle("on",next);
    setNotifPref(k,next);
    if(k==="message"){pollUnread();if(window.TVPWA)TVPWA.sync()}
  });
  tg("sE","pE");tg("sP","pf");tg("sPr","pPr");tg("sL","pL");tg("sT","pTh");
  document.querySelectorAll("[data-pr]").forEach(b=>b.onclick=async()=>{await setProfilePrivacy(b.dataset.pr);settings()});
  // People nearby: Visible / Hidden (switched on its own page, where it is explained)
  if($("sNb")){$("sNb").onclick=()=>go("nearby");api("/api/nearby").then(r=>{const p=$("nbPill");if(p)p.textContent=r.visible?"Visible":"Hidden"}).catch(()=>{})}
  document.querySelectorAll("[data-th]").forEach(b=>b.onclick=()=>{try{localStorage.setItem("tvs_theme",b.dataset.th)}catch{}applyTheme();if(typeof tvRefreshThemePlans==="function")tvRefreshThemePlans();settings()});
  $("sN").onclick=async()=>{const n=await ask("New username (3-20 letters, numbers, _)",me.username);if(n===null||n.trim()===me.username)return;try{await post("/api/me",{username:n});me.username=n.trim();settings()}catch(e){alert(e.message)}};
  $("eS").onclick=async()=>{const m=$("eM");m.style.color="";m.textContent="";try{const r=await post("/api/email",{email:$("eN").value,password:$("eP").value});me.email=r.email;settings()}catch(e){m.textContent=e.message}};
  $("pS").onclick=async()=>{const m=$("pM2");m.style.color="";m.textContent="";try{await post("/api/password",{current:$("pC").value,password:$("pN").value});m.style.color="#22c55e";m.textContent="OK";$("pC").value="";$("pN").value=""}catch(e){m.textContent=e.message}};
  document.querySelectorAll("[data-lg]").forEach(b=>b.onclick=()=>{
    lang=b.dataset.lg;localStorage.setItem("tvs_lang",lang);
    // the whole app switches right away (no reload)
    if(window.I18N){b.textContent="…";I18N.setLang(lang,()=>{applyLang();settings();const p=$("pL");if(p)p.classList.remove("hidden");if(window.TVPWA&&TVPWA.sync)TVPWA.sync()})}else{applyLang();settings()}
  });
  if($("sAdm")){$("sAdm").onclick=()=>go("admin");api("/api/admin/stats").then(d=>{const p=$("admPill");if(p)p.textContent=d.reports?d.reports+" ⚠️":"0"}).catch(()=>{})}
  $("sA").onclick=async()=>{if(!await sure("Log out of all devices, including this one?","Log out"))return;try{await post("/api/logout-all");logout(true)}catch(e){alert(e.message)}};
  const loadBlocks=async()=>{const box=$("bl");
    try{const l=(await api("/api/blocks")).users;
      if(!l.length){box.textContent=T("No blocked accounts.");return}
      box.innerHTML="";
      l.forEach(u=>{const r=document.createElement("div");r.className="row";r.style.padding="6px 0";
        r.innerHTML=`<b style="color:var(--fg)">@${esc(u.username)}</b><span class="sp"></span><button class="btn ghost">${T("Unblock")}</button>`;
        r.querySelector("button").onclick=async()=>{try{await post("/api/unblock/"+u.id);loadBlocks()}catch(e){alert(e.message)}};
        box.appendChild(r)});
    }catch(e){box.textContent=e.message}};
  $("sK").onclick=()=>{$("pK").classList.toggle("hidden");loadBlocks()};
  $("lo").onclick=()=>logout();
  $("del").onclick=async()=>{
    if(!await sure("Delete your account and all your content? This can't be undone.","Delete account"))return;
    try{await api("/api/me",{method:"DELETE"});logout(true)}catch(e){alert(e.message)}
  };
}

// ---------- Admin (only the app owner): reports, suspended accounts, numbers ----------
const isAppOwner=()=>!!me&&String(me.username||"").toLowerCase()==="adam_mzuri";
async function adminPage(){
  if(!isAppOwner())return go("settings");
  const dir=RTL.includes(lang)?"rtl":"ltr";
  $("view").innerHTML=`<div dir="${dir}"><div class="chh"><button class="ic" id="aBk" aria-label="Back">${ic2("back",26)}</button><b style="font-size:18px">${T("Reports & accounts")}</b></div><div class="mut" style="padding:20px">${T("Loading...")}</div></div>`;
  $("aBk").onclick=()=>go("settings");
  let st={},rep=[],ban=[];
  try{[st,rep,ban]=await Promise.all([api("/api/admin/stats"),api("/api/admin/reports").then(d=>d.reports||[]),api("/api/admin/banned").then(d=>d.users||[])])}
  catch(e){toast(e.message);return}
  if(!$("aBk"))return;
  const box=(n,label,sub)=>`<div style="flex:1 1 30%;min-width:96px;background:rgba(255,255,255,.04);border:1px solid rgba(232,199,101,.25);border-radius:14px;padding:10px 8px;text-align:center"><div style="font-size:22px;font-weight:800;color:var(--ac)">${n}</div><div class="mut" style="font-size:12px">${T(label)}</div>${sub?`<div style="font-size:11px;color:#22c55e">${sub}</div>`:""}</div>`;
  const when=t=>new Date(t*1000).toLocaleDateString();
  const card=r=>{
    const p=r.post,rm=r.room,us=r.user,who=p?p.username:rm?rm.username:us?us.username:"?";
    const what=p?`${p.image_key?`<img src="${API}/img/${esc(p.image_key)}" alt="" style="width:100%;max-height:220px;object-fit:cover;border-radius:12px;margin:6px 0">`:""}${p.text?`<p translate="no" style="margin:6px 0;white-space:pre-wrap">${esc(p.text.slice(0,300))}</p>`:""}`
      :rm?`<p style="margin:6px 0">🎙️ ${T("Room")} #${rm.id} · <span translate="no">${esc(rm.title||"")}</span>${rm.ended_at?` · <span class="mut">${T("Ended")}</span>`:""}</p>`
      :us?`<p style="margin:6px 0;display:flex;align-items:center;gap:8px">${av(us.username,us.avatar_key,34)}<span>${T("Account")}</span></p>`:`<p class="mut" style="margin:6px 0">${T("Already deleted")}</p>`;
    return `<div class="card" data-k="${r.key}" style="margin-bottom:12px">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px"><b data-u="${esc(who)}" style="cursor:pointer" translate="no">@${esc(who)}</b><span class="pill" style="background:#7f1d1d;color:#fecaca">⚠️ ${r.n}</span></div>
      ${what}
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin:6px 0">${r.reasons.map(x=>`<span class="pill">${esc(T(x))}</span>`).join("")}</div>
      <div class="mut" style="font-size:12px;margin-bottom:8px">${when(r.t)}</div>
      <div class="row" style="flex-wrap:wrap;gap:8px">
        ${p||rm?`<button class="btn sp" data-a="delete">${T(p?"Delete post":"Close room")}</button>`:""}
        ${p||rm||us?`<button class="btn ghost sp" data-a="ban" data-d="7">${T("Suspend 7 days")}</button><button class="btn ghost sp" data-a="ban" data-d="0">${T("Suspend for ever")}</button>`:""}
        <button class="btn ghost sp" data-a="dismiss">${T("Dismiss")}</button>
      </div></div>`;
  };
  $("view").innerHTML=`<div dir="${dir}">
    <div class="chh"><button class="ic" id="aBk" aria-label="Back">${ic2("back",26)}</button><b style="font-size:18px">${T("Reports & accounts")}</b></div>
    <div style="display:flex;flex-wrap:wrap;gap:8px;margin:4px 0 14px">
      ${box(st.users||0,"Accounts",st.users_today?"+"+st.users_today:"")}${box(st.posts||0,"Posts",st.posts_today?"+"+st.posts_today:"")}${box(st.reports||0,"Open reports")}
      ${box(st.rooms_open||0,"Open rooms")}${box(st.banned||0,"Suspended")}
    </div>
    <div class="glass"><h4>${T("Reports")}</h4>${rep.length?rep.map(card).join(""):`<p class="mut">${T("No reports. All good ✅")}</p>`}</div>
    <div class="glass"><h4>${T("Suspended accounts")}</h4>${ban.length?ban.map(u=>`<div class="srow"><span class="sl" translate="no">@${esc(u.username)}</span><span class="mut" style="font-size:12px">${u.banned_until>4e9?T("For ever"):when(u.banned_until)}</span><button class="btn ghost sp" data-ub="${u.id}" style="margin-inline-start:8px">${T("Unsuspend")}</button></div>`).join(""):`<p class="mut">${T("Nobody is suspended.")}</p>`}</div>
  </div>`;
  $("aBk").onclick=()=>go("settings");
  document.querySelectorAll("#view [data-u]").forEach(el=>el.onclick=()=>go("user",el.dataset.u));
  document.querySelectorAll("#view [data-k] [data-a]").forEach(b=>b.onclick=async()=>{
    const k=+b.closest("[data-k]").dataset.k,a=b.dataset.a,d=+(b.dataset.d||0);
    const q=a==="delete"?(k>0?"Delete this post for everyone?":"Close this room for everyone?"):a==="ban"?(d?"Suspend this account for 7 days? They are signed out at once.":"Suspend this account for ever? They are signed out at once."):null;
    if(q&&!(await sure(T(q),T(a==="delete"?"Delete":"Suspend"))))return;
    try{await post("/api/admin/act",{key:k,action:a,days:d});toast(T("Done"));adminPage()}catch(e){toast(e.message)}
  });
  document.querySelectorAll("#view [data-ub]").forEach(b=>b.onclick=async()=>{try{await post("/api/admin/unban",{user_id:+b.dataset.ub});toast(T("Done"));adminPage()}catch(e){toast(e.message)}});
}
