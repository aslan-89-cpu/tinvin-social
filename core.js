"use strict";
function safeGet(k){try{return localStorage.getItem(k)}catch{return null}}
function safeSet(k,v){try{localStorage.setItem(k,v)}catch{}}
function safeDel(k){try{localStorage.removeItem(k)}catch{}}

function themePref(){return safeGet("tvs_theme")||"auto"}
function applyTheme(){
  try{
    const p=themePref();
    const dark=p==="dark"||(p==="auto"&&window.matchMedia&&matchMedia("(prefers-color-scheme: dark)").matches);
    document.documentElement.dataset.theme=dark?"dark":"light";
    const m=document.querySelector('meta[name="theme-color"]');
    if(m)m.content=dark?"#0b0b0d":"#f7f8fa";
  }catch{}
}
applyTheme();
try{if(window.matchMedia)matchMedia("(prefers-color-scheme: dark)").addEventListener("change",applyTheme)}catch{}

const API="https://tinvin-social-api.aslan89aslan1.workers.dev";
let token=safeGet("tvs_token")||"",me=null,mode="login",__navSeq=0;
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const SEAL_D="M98.0 50.0L97.9 51.0L97.8 52.1L97.5 53.1L97.1 54.1L96.6 55.1L96.0 56.1L95.3 57.0L94.6 57.9L93.7 58.7L92.9 59.5L92.0 60.3L91.0 61.0L91.5 62.1L91.9 63.2L92.2 64.3L92.5 65.5L92.7 66.6L92.9 67.8L92.9 68.9L92.8 70.0L92.7 71.0L92.4 72.1L92.0 73.1L91.6 74.0L91.0 74.9L90.3 75.7L89.6 76.4L88.7 77.1L87.8 77.7L86.8 78.2L85.8 78.7L84.7 79.1L83.5 79.4L82.4 79.7L81.2 79.9L80.0 80.0L79.9 81.2L79.7 82.4L79.4 83.5L79.1 84.7L78.7 85.8L78.2 86.8L77.7 87.8L77.1 88.7L76.4 89.6L75.7 90.3L74.9 91.0L74.0 91.6L73.1 92.0L72.1 92.4L71.0 92.7L70.0 92.8L68.9 92.9L67.8 92.9L66.6 92.7L65.5 92.5L64.3 92.2L63.2 91.9L62.1 91.5L61.0 91.0L60.3 92.0L59.5 92.9L58.7 93.7L57.9 94.6L57.0 95.3L56.1 96.0L55.1 96.6L54.1 97.1L53.1 97.5L52.1 97.8L51.0 97.9L50.0 98.0L49.0 97.9L47.9 97.8L46.9 97.5L45.9 97.1L44.9 96.6L43.9 96.0L43.0 95.3L42.1 94.6L41.3 93.7L40.5 92.9L39.7 92.0L39.0 91.0L37.9 91.5L36.8 91.9L35.7 92.2L34.5 92.5L33.4 92.7L32.2 92.9L31.1 92.9L30.0 92.8L29.0 92.7L27.9 92.4L26.9 92.0L26.0 91.6L25.1 91.0L24.3 90.3L23.6 89.6L22.9 88.7L22.3 87.8L21.8 86.8L21.3 85.8L20.9 84.7L20.6 83.5L20.3 82.4L20.1 81.2L20.0 80.0L18.8 79.9L17.6 79.7L16.5 79.4L15.3 79.1L14.2 78.7L13.2 78.2L12.2 77.7L11.3 77.1L10.4 76.4L9.7 75.7L9.0 74.9L8.4 74.0L8.0 73.1L7.6 72.1L7.3 71.0L7.2 70.0L7.1 68.9L7.1 67.8L7.3 66.6L7.5 65.5L7.8 64.3L8.1 63.2L8.5 62.1L9.0 61.0L8.0 60.3L7.1 59.5L6.3 58.7L5.4 57.9L4.7 57.0L4.0 56.1L3.4 55.1L2.9 54.1L2.5 53.1L2.2 52.1L2.1 51.0L2.0 50.0L2.1 49.0L2.2 47.9L2.5 46.9L2.9 45.9L3.4 44.9L4.0 43.9L4.7 43.0L5.4 42.1L6.3 41.3L7.1 40.5L8.0 39.7L9.0 39.0L8.5 37.9L8.1 36.8L7.8 35.7L7.5 34.5L7.3 33.4L7.1 32.2L7.1 31.1L7.2 30.0L7.3 29.0L7.6 27.9L8.0 26.9L8.4 26.0L9.0 25.1L9.7 24.3L10.4 23.6L11.3 22.9L12.2 22.3L13.2 21.8L14.2 21.3L15.3 20.9L16.5 20.6L17.6 20.3L18.8 20.1L20.0 20.0L20.1 18.8L20.3 17.6L20.6 16.5L20.9 15.3L21.3 14.2L21.8 13.2L22.3 12.2L22.9 11.3L23.6 10.4L24.3 9.7L25.1 9.0L26.0 8.4L26.9 8.0L27.9 7.6L29.0 7.3L30.0 7.2L31.1 7.1L32.2 7.1L33.4 7.3L34.5 7.5L35.7 7.8L36.8 8.1L37.9 8.5L39.0 9.0L39.7 8.0L40.5 7.1L41.3 6.3L42.1 5.4L43.0 4.7L43.9 4.0L44.9 3.4L45.9 2.9L46.9 2.5L47.9 2.2L49.0 2.1L50.0 2.0L51.0 2.1L52.1 2.2L53.1 2.5L54.1 2.9L55.1 3.4L56.1 4.0L57.0 4.7L57.9 5.4L58.7 6.3L59.5 7.1L60.3 8.0L61.0 9.0L62.1 8.5L63.2 8.1L64.3 7.8L65.5 7.5L66.6 7.3L67.8 7.1L68.9 7.1L70.0 7.2L71.0 7.3L72.1 7.6L73.1 8.0L74.0 8.4L74.9 9.0L75.7 9.7L76.4 10.4L77.1 11.3L77.7 12.2L78.2 13.2L78.7 14.2L79.1 15.3L79.4 16.5L79.7 17.6L79.9 18.8L80.0 20.0L81.2 20.1L82.4 20.3L83.5 20.6L84.7 20.9L85.8 21.3L86.8 21.8L87.8 22.3L88.7 22.9L89.6 23.6L90.3 24.3L91.0 25.1L91.6 26.0L92.0 26.9L92.4 27.9L92.7 29.0L92.8 30.0L92.9 31.1L92.9 32.2L92.7 33.4L92.5 34.5L92.2 35.7L91.9 36.8L91.5 37.9L91.0 39.0L92.0 39.7L92.9 40.5L93.7 41.3L94.6 42.1L95.3 43.0L96.0 43.9L96.6 44.9L97.1 45.9L97.5 46.9L97.8 47.9L97.9 49.0Z";
const BADGE={1:"#35a6e6",2:"#eeb003",3:"#ee5c9b"};
const badgeIcon=(v,sz=17)=>BADGE[v]?` <svg viewBox="0 0 100 100" width="${sz}" height="${sz}" style="vertical-align:middle"><path fill="${BADGE[v]}" d="${SEAL_D}"/><path d="M31.3 50.5L43.3 62.5L68.7 36.6" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>`:"";
const vb=v=>badgeIcon(v,17);
const nm=(u,v)=>`<span class="${v==2?"gold":""}">@${esc(u)}</span>${vb(v)}`;
const ago=t=>{const s=Math.floor(Date.now()/1000)-t;return s<60?"now":s<3600?Math.floor(s/60)+"m":s<86400?Math.floor(s/3600)+"h":Math.floor(s/86400)+"d"};

const LANGS={
  en:"English",ckb:"Kurdish Sorani",kmr:"Kurdish Kurmanji",ar:"Arabic",fa:"Persian",tr:"Turkish",
  de:"German",fr:"French",es:"Spanish",it:"Italian",pt:"Portuguese",nl:"Dutch",
  ru:"Russian",uk:"Ukrainian",pl:"Polish",cs:"Czech",sk:"Slovak",hu:"Hungarian",
  ro:"Romanian",bg:"Bulgarian",hr:"Croatian",sr:"Serbian",el:"Greek",sv:"Swedish",
  no:"Norwegian",da:"Danish",fi:"Finnish",et:"Estonian",lv:"Latvian",lt:"Lithuanian",
  hi:"Hindi",ur:"Urdu",bn:"Bengali",pa:"Punjabi",gu:"Gujarati",mr:"Marathi",
  ta:"Tamil",te:"Telugu",kn:"Kannada",ml:"Malayalam",ne:"Nepali",si:"Sinhala",
  ps:"Pashto",ku:"Kurdish",az:"Azerbaijani",ka:"Georgian",hy:"Armenian",he:"Hebrew",
  zh:"Chinese",ja:"Japanese",ko:"Korean",th:"Thai",vi:"Vietnamese",id:"Indonesian",
  ms:"Malay",tl:"Filipino",sw:"Swahili",am:"Amharic",so:"Somali",ha:"Hausa"
};
const RTL=["ckb","ar","fa","ps","he","ur"];
let lang=safeGet("tvs_lang")||"en";
const I={
  ckb:{Chats:"Chats",Home:"Home",World:"World",Search:"Search",Profile:"Profile",Settings:"Settings",Account:"Account",Security:"Security",About:"About","Change name":"Change name","Change email":"Change email","Change password":"Change password",Language:"Language","Two-factor authentication":"Two-factor authentication","Log out of all devices":"Log out of all devices","Blocked accounts":"Blocked accounts","Privacy policy":"Privacy policy","Terms and community rules":"Terms and community rules",Logout:"Logout","Delete account":"Delete account",Save:"Save",Soon:"Soon","Current password":"Current password","New password (8+ characters)":"New password (8+ characters)","New email":"New email",Password:"Password",Unblock:"Unblock","No blocked accounts.":"No blocked accounts.",Notifications:"Notifications",Motivation:"Motivation",Ads:"Ads",Messages:"Messages",Theme:"Theme","Verification Badges":"Verification Badges","Profile Privacy":"Profile Privacy"},
  ar:{Chats:"Chats",Home:"Home",World:"World",Search:"Search",Profile:"Profile",Settings:"Settings",Account:"Account",Security:"Security",About:"About","Change name":"Change name","Change email":"Change email","Change password":"Change password",Language:"Language","Two-factor authentication":"Two-factor authentication","Log out of all devices":"Log out of all devices","Blocked accounts":"Blocked accounts","Privacy policy":"Privacy policy","Terms and community rules":"Terms and community rules",Logout:"Logout","Delete account":"Delete account",Save:"Save",Soon:"Soon","Current password":"Current password","New password (8+ characters)":"New password (8+ characters)","New email":"New email",Password:"Password",Unblock:"Unblock","No blocked accounts.":"No blocked accounts.",Notifications:"Notifications",Motivation:"Motivation",Ads:"Ads",Messages:"Messages",Theme:"Theme","Verification Badges":"Verification Badges","Profile Privacy":"Profile Privacy"}
};
const T=k=>(I[lang]&&I[lang][k])||k;
function applyLang(){
  const n={home:"Home",rooms:"World",world:"World",chats:"Messages",me:"Profile"};
  document.querySelectorAll("nav button").forEach(b=>{const sp=b.querySelector("span");if(sp&&n[b.dataset.v])sp.textContent=T(n[b.dataset.v])});
}

function getNotifPrefs(){
  try{return{message:true,like:true,comment:true,...JSON.parse(safeGet("tvs_notif")||"{}")}}
  catch{return{message:true,like:true,comment:true}}
}
function setNotifPref(k,val){
  const p=getNotifPrefs();p[k]=!!val;
  safeSet("tvs_notif",JSON.stringify(p));
  post("/api/notifications/prefs",p).catch(()=>{});
}

function getProfilePrivacy(userId){
  try{
    const map=JSON.parse(safeGet("tvs_priv")||"{}");
    if(userId&&map[String(userId)])return map[String(userId)];
    return safeGet("tvs_profile_privacy")||"public";
  }catch{return "public"}
}
async function setProfilePrivacy(val){
  const v=val==="private"?"private":"public";
  try{
    safeSet("tvs_profile_privacy",v);
    if(me&&me.id){
      const map=JSON.parse(safeGet("tvs_priv")||"{}");
      map[String(me.id)]=v;
      safeSet("tvs_priv",JSON.stringify(map));
    }
  }catch{}
  try{await post("/api/me",{private:v==="private"?1:0,is_private:v==="private"?1:0})}catch{}
  toast(v==="private"?"Profile is now Private":"Profile is now Public");
}

function getSharedPosts(){try{return JSON.parse(safeGet("tvs_wposts")||"[]")}catch{return[]}}
function saveSharedPost(item){
  if(!item||item.id==null)return;
  const l=getSharedPosts().filter(x=>x.id!==item.id);
  l.unshift(item);
  safeSet("tvs_wposts",JSON.stringify(l.slice(0,50)));
}
function mergeWorldPosts(apiPosts){
  const local=getSharedPosts();
  const seen=new Set((apiPosts||[]).map(x=>String(x.id)));
  const extras=local.filter(x=>!seen.has(String(x.id)));
  return [...extras,...(apiPosts||[])];
}

async function api(path,opt={}){
  const h={...(opt.headers||{})};
  if(!(opt.raw))h["Content-Type"]="application/json";
  if(token)h.Authorization="Bearer "+token;
  const r=await fetch(API+path,{...opt,headers:h});
  const d=await r.json().catch(()=>({}));
  if(!r.ok){if(r.status===401&&token){logout(true)}throw new Error(d.error||"Request failed.")}
  return d;
}
const post=(p,b)=>api(p,{method:"POST",body:JSON.stringify(b||{})});

function toast(m){
  const t=document.createElement("div");
  t.className="toast";
  t.textContent=m;
  document.body.appendChild(t);
  setTimeout(()=>{if(t&&t.parentNode)t.remove()},2800);
}
window.alert=m=>toast(m);
function sure(msg,ok="Yes"){
  return new Promise(res=>{
    const s=$("sheet");
    if(!s)return res(false);
    s.classList.remove("hidden");
    s.innerHTML=`<div><p style="margin:6px 0 10px">${esc(msg)}</p><button class="btn" id="dY">${esc(ok)}</button><button id="dN">Cancel</button></div>`;
    const done=v=>{s.classList.add("hidden");res(v)};
    s.onclick=e=>{if(e.target===s)done(false)};
    if($("dY"))$("dY").onclick=()=>done(true);
    if($("dN"))$("dN").onclick=()=>done(false);
  });
}
function ask(msg,val=""){
  return new Promise(res=>{
    const s=$("sheet");
    if(!s)return res(null);
    s.classList.remove("hidden");
    s.innerHTML=`<div><p style="margin:6px 0">${esc(msg)}</p><input id="dI" value="${esc(val)}" autocomplete="off"><button class="btn" id="dY">Save</button><button id="dN">Cancel</button></div>`;
    const done=v=>{s.classList.add("hidden");res(v)};
    s.onclick=e=>{if(e.target===s)done(null)};
    if($("dY"))$("dY").onclick=()=>done($("dI")?$("dI").value:"");
    if($("dN"))$("dN").onclick=()=>done(null);
    setTimeout(()=>{const i=$("dI");if(i)i.focus()},60);
  });
}
const SITE_URL=()=>location.origin.replace(/^http:/,"https:")+location.pathname;
async function copyText(t){
  try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(t);return true}}catch{}
  try{
    const a=document.createElement("textarea");a.value=t;a.setAttribute("readonly","");
    a.style.cssText="position:fixed;top:0;left:0;opacity:0";document.body.appendChild(a);
    a.focus();a.select();a.setSelectionRange(0,t.length);
    const ok=document.execCommand("copy");a.remove();return ok;
  }catch{return false}
}
function showLink(url){
  const s=$("sheet");if(!s)return;
  s.classList.remove("hidden");
  s.innerHTML=`<div><p style="margin:6px 0">Copy this link</p><input id="lk" readonly value="${esc(url)}"><button id="lc">Close</button></div>`;
  s.onclick=e=>{if(e.target===s)s.classList.add("hidden")};
  if($("lc"))$("lc").onclick=()=>s.classList.add("hidden");
  setTimeout(()=>{const i=$("lk");if(i){i.focus();i.select();try{i.setSelectionRange(0,url.length)}catch{}}},60);
}
async function shareIt(text,url){
  try{if(navigator.share){await navigator.share({title:"TinVin Social",text,url});return}}
  catch(e){if(e&&e.name==="AbortError")return}
  if(await copyText(url)){alert("Link copied");return}
  showLink(url);
}
async function fetchShareTargets(){
  const map=new Map();
  const addList=arr=>{
    if(!Array.isArray(arr))return;
    arr.forEach(u=>{
      const id=u.id||u.uid||u.user_id;
      const username=u.username;
      if(!id||!username||String(id)===String(me&&me.id))return;
      if(!map.has(String(id)))map.set(String(id),{id,username,avatar_key:u.avatar_key||u.av||null,verified:u.verified||0});
    });
  };
  try{const c=await api("/api/chats");addList(c.chats||c.users||[])}catch{}
  if(me&&me.id){try{const f=await api("/api/following/"+encodeURIComponent(me.id));addList(f.users||[])}catch{}}
  if(map.size<5){try{const s=await api("/api/search?q=a");addList(s.users||[])}catch{}}
  return [...map.values()];
}
async function sharePostToUserSheet(p){
  const s=$("sheet");if(!s)return;
  s.classList.remove("hidden");
  const previewText=p.text?p.text.slice(0,90):"Post by @"+p.username;
  s.innerHTML=`<div>
    <b style="font-size:16px">Share post to someone in TinVin</b>
    <div class="mut" style="margin:4px 0 8px">@${esc(p.username)}: ${esc(previewText)}</div>
    <input id="shSearch" placeholder="Type a username to send..." autocomplete="off">
    <div id="shList" class="mut" style="max-height:220px;overflow-y:auto;margin:6px 0">Loading people...</div>
    <div class="err" id="shErr"></div>
    <button id="shClose">Cancel</button>
  </div>`;
  s.onclick=e=>{if(e.target===s)s.classList.add("hidden")};
  if($("shClose"))$("shClose").onclick=()=>s.classList.add("hidden");

  let targets=[];
  try{targets=await fetchShareTargets()}catch{}

  const sendTo=async(targetUser)=>{
    if($("shErr"))$("shErr").textContent="";
    const btns=s.querySelectorAll("[data-send-u]");
    btns.forEach(b=>b.disabled=true);
    const note=`Shared post from @${p.username}: ${p.text?p.text:"[Media post]"}`;
    try{
      await post("/api/message/"+encodeURIComponent(targetUser.id),{text:note});
      s.classList.add("hidden");
      toast("Sent to @"+targetUser.username);
    }catch(e){
      if($("shErr"))$("shErr").textContent=e.message||"Could not send.";
      btns.forEach(b=>b.disabled=false);
    }
  };

  const renderList=(q="")=>{
    const box=$("shList");if(!box)return;
    const clean=q.trim().toLowerCase().replace(/^@/,"");
    const list=clean?targets.filter(u=>(u.username||"").toLowerCase().includes(clean)):targets;
    if(!list.length){
      box.innerHTML=clean
        ?`<p class="mut">No matching user found. Try another name.</p>`
        :`<p class="mut">Type a username above to find someone.</p>`;
      return;
    }
    box.innerHTML=list.map(u=>`<button type="button" data-send-u="${esc(u.id)}" class="row" style="padding:10px 4px;gap:10px">${av(u.username,u.avatar_key,36)}<span class="sl"><b>${nm(u.username,u.verified)}</b></span><span class="pill">Send</span></button>`).join("");
    box.querySelectorAll("[data-send-u]").forEach(btn=>{
      const found=list.find(x=>String(x.id)===String(btn.dataset.sendU));
      if(found)btn.onclick=()=>sendTo(found);
    });
  };

  renderList("");
  const inp=$("shSearch");
  let timer=null;
  if(inp){
    inp.oninput=()=>{
      clearTimeout(timer);
      timer=setTimeout(async()=>{
        const q=inp.value.trim().replace(/^@/,"");
        if(q.length>=2){
          try{
            const res=await api("/api/search?q="+encodeURIComponent(q));
            if(Array.isArray(res.users)&&res.users.length){
              const seen=new Set(targets.map(x=>String(x.id)));
              res.users.forEach(u=>{
                const uid=u.id||u.uid;
                if(uid&&String(uid)!==String(me&&me.id)&&!seen.has(String(uid))){
                  seen.add(String(uid));
                  targets.push({id:uid,username:u.username,avatar_key:u.avatar_key||null,verified:u.verified||0});
                }
              });
            }
          }catch{}
        }
        renderList(inp.value);
      },250);
    };
    setTimeout(()=>{if($("shSearch"))$("shSearch").focus()},60);
  }
}

const av=(name,key,sz=40,extra="")=>`<span class="avw" style="width:${sz}px;height:${sz}px;font-size:${Math.round(sz*.42)}px" ${extra}>${key?`<img src="${API}/img/${esc(key)}" alt="" loading="lazy">`:esc((name||"?")[0].toUpperCase())}</span>`;
const IC2={phone:'<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',video:'<rect x="3" y="6" width="13" height="12" rx="3"/><path d="M16 10l5-3v10l-5-3z"/>',mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',img:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M4 18l5-5 4 4 3-3 4 4"/>',cam:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',send:'<path d="M4 12l16-8-6 16-3-7z"/>',back:'<path d="M15 5l-7 7 7 7"/>',heart:'<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',chat:'<path d="M4 5h16v11H9l-5 4z"/>',share:'<path d="M14 4l7 7-7 7M21 11H9a5 5 0 0 0-5 5v3"/>'};
const ic2=(n,sz=22,f="none")=>`<svg viewBox="0 0 24 24" width="${sz}" height="${sz}" fill="${f}" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${IC2[n]}</svg>`;
function shrink(file,max=1280){
  return new Promise(res=>{
    const u=URL.createObjectURL(file),im=new Image();
    im.onload=()=>{
      const k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement("canvas");
      c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);
      c.getContext("2d").drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);
      c.toBlob(b=>res(b||file),"image/jpeg",.85);
    };
    im.onerror=()=>{URL.revokeObjectURL(u);res(file)};
    im.src=u;
  });
}
function viewImage(src){
  const o=document.createElement("div");o.className="sv";
  o.innerHTML=`<div class="sh"><span class="sp"></span><button class="ic" style="font-size:22px" aria-label="Close">&#10005;</button></div><div class="sm"><img src="${esc(src)}" alt=""></div>`;
  o.onclick=()=>o.remove();document.body.appendChild(o);
}

function card(p,refresh){
  const d=document.createElement("div");d.className="card post";
  d.innerHTML=`<div class="row"><span class="u">${av(p.username,p.av,46)}</span><div style="min-width:0"><b class="u">${nm(p.username,p.verified)}</b><div class="mut" style="font-size:12px">${ago(p.created_at)}</div></div><span class="sp"></span>${p.sponsored?`<span class="adtag">Sponsored</span>`:""}<button class="ic" data-m aria-label="More">&#8943;</button></div>
  ${p.text?`<p>${esc(p.text)}</p>`:""}${p.image_key?`<img loading="lazy" src="${API}/img/${esc(p.image_key)}" alt="">`:""}
  <div class="row" style="gap:10px"><button class="act" data-l aria-label="Like">${ic2("heart",20,p.liked?"currentColor":"none")}${p.likes||0}</button><button class="act" data-c aria-label="Comments">${ic2("chat",20)}${p.comments||0}</button><button class="act" data-s aria-label="Share">${ic2("share",20)}</button></div>
  <div class="cm hidden"></div>`;
  d.querySelectorAll(".u").forEach(x=>x.onclick=()=>go("user",p.username));
  d.querySelector("[data-l]").onclick=async()=>{
    p.liked=!p.liked;
    p.likes=Math.max(0,(p.likes||0)+(p.liked?1:-1));
    const btn=d.querySelector("[data-l]");
    if(btn)btn.innerHTML=`${ic2("heart",20,p.liked?"currentColor":"none")}${p.likes}`;
    try{await post("/api/like/"+p.id)}catch{}
  };
  d.querySelector("[data-s]").onclick=()=>sharePostToUserSheet(p);
  const cm=d.querySelector(".cm");
  d.querySelector("[data-c]").onclick=()=>{cm.classList.toggle("hidden");if(!cm.classList.contains("hidden"))comments(p.id,cm,refresh)};
  d.querySelector("[data-m]").onclick=()=>menu(p,refresh);
  return d;
}
function openPostModal(p,refresh){
  const o=document.createElement("div");o.className="sv";o.style.background="rgba(0,0,0,.88)";
  o.innerHTML=`<div class="sh"><span class="sp"></span><button class="ic" data-x style="font-size:22px;color:#fff" aria-label="Close">&#10005;</button></div><div class="sm" style="overflow-y:auto;justify-content:flex-start;padding-bottom:28px"><div style="width:100%;max-width:520px" id="pmBox"></div></div>`;
  document.body.appendChild(o);
  const redraw=()=>{
    const box=o.querySelector("#pmBox");if(!box)return;
    box.innerHTML="";
    box.appendChild(card(p,()=>{redraw();if(refresh)refresh()}));
  };
  o.querySelector("[data-x]").onclick=()=>{o.remove();if(refresh)refresh()};
  redraw();
}
function gridTile(p,refresh,showAuthor=false){
  const el=document.createElement("div");el.className="ptile";
  el.innerHTML=`${p.image_key?`<img loading="lazy" src="${API}/img/${esc(p.image_key)}" alt="">`:`<div class="ptxt">${esc((p.text||"Post").slice(0,95))}</div>`}
    ${showAuthor?`<div class="pwho"><span>@${esc(p.username)}</span></div>`:""}
    <div class="pbadge"><span>&#9655; ${p.likes||0}</span><span>${ago(p.created_at)}</span></div>`;
  el.onclick=()=>openPostModal(p,refresh);
  return el;
}

const TRASH_SVG = `<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 6h18"/><path d="M8 6V4h8v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>`;

function getHiddenCommentsMap(postId){
  try{
    const all=JSON.parse(safeGet("tvs_hidden_cm")||"{}");
    return new Set(Array.isArray(all[String(postId)])?all[String(postId)].map(String):[]);
  }catch{return new Set()}
}

function markCommentHidden(postId,commentId){
  try{
    const all=JSON.parse(safeGet("tvs_hidden_cm")||"{}");
    const key=String(postId);
    const list=Array.isArray(all[key])?all[key].map(String):[];
    if(!list.includes(String(commentId)))list.push(String(commentId));
    all[key]=list;
    safeSet("tvs_hidden_cm",JSON.stringify(all));
  }catch{}
}

function formatMentionsHtml(rawText){
  const safe=esc(rawText||"");
  return safe.replace(/(^|[\s(>])@([A-Za-z0-9_.-]{1,30})/g,(m,prefix,uname)=>{
    return `${prefix}<span class="mention-tag" data-mention="${esc(uname)}" style="color:#eeb003;font-weight:600;cursor:pointer">@${esc(uname)}</span>`;
  });
}

async function deleteCommentItem(commentId,postId){
  const endpoints=[
    {url:"/api/comments/"+encodeURIComponent(commentId),opt:{method:"DELETE"}},
    {url:"/api/comment/"+encodeURIComponent(commentId),opt:{method:"DELETE"}},
    {url:"/api/comments/"+encodeURIComponent(postId)+"/"+encodeURIComponent(commentId),opt:{method:"DELETE"}}
  ];
  for(const ep of endpoints){
    try{
      const r=await fetch(API+ep.url,{
        ...ep.opt,
        headers:{
          ...(token?{Authorization:"Bearer "+token}:{})
        }
      });
      if(r.ok){
        const d=await r.json().catch(()=>({}));
        return {ok:true,server:true,data:d};
      }
      if(r.status===401&&token){
        logout(true);
        throw new Error("Session expired");
      }
    }catch(e){
      if(e&&e.message==="Session expired")throw e;
    }
  }
  markCommentHidden(postId,commentId);
  return {ok:true,server:false};
}

async function comments(id,box,refresh){
  box.innerHTML="Loading...";
  try{
    const rawList=(await api("/api/comments/"+id)).comments||[];
    const hiddenSet=getHiddenCommentsMap(id);
    const c=rawList.filter(x=>{
      const cid=x.id??x.comment_id??"";
      return !(cid&&hiddenSet.has(String(cid)));
    });
    const canDel=x=>!!(me&&(String(x.uid||x.user_id||"")===String(me.id||"")||x.username===me.username));
    box.innerHTML=c.map(x=>{
      const cid=x.id??x.comment_id??"";
      const delHtml=(cid&&canDel(x))
        ?`<button type="button" class="ic cm-del-btn" data-del-cm="${esc(cid)}" aria-label="Delete comment" title="Delete comment" style="margin-left:auto;width:28px;height:28px;display:inline-flex;align-items:center;justify-content:center;border-radius:999px;color:var(--mut,#9ca3af);opacity:.82">${TRASH_SVG}</button>`
        :"";
      return `<div class="row cm-row" style="padding:5px 0;gap:6px;align-items:flex-start"><div style="min-width:0;flex:1"><b>${nm(x.username,x.verified)}</b> <span>${formatMentionsHtml(x.text)}</span></div>${delHtml}</div>`;
    }).join("")+
      `<div style="position:relative;margin-top:8px">
        <div id="cmMentions" class="hidden" style="position:absolute;bottom:100%;left:0;right:0;max-height:150px;overflow-y:auto;background:var(--card,#141418);border:1px solid var(--line,#2a2a32);border-radius:10px;padding:4px;z-index:25;margin-bottom:4px"></div>
        <div class="row" style="gap:6px">
          <input placeholder="Add a comment (@username to tag)" maxlength="300" autocomplete="off">
          <button class="btn">Send</button>
        </div>
      </div>`;

    box.querySelectorAll("[data-del-cm]").forEach(btn=>{
      btn.onclick=async e=>{
        e.stopPropagation();
        const cid=btn.dataset.delCm;
        if(!cid)return;
        if(typeof sure==="function"&&!(await sure("Delete this comment?","Delete")))return;
        btn.disabled=true;
        try{
          await deleteCommentItem(cid,id);
          const row=btn.closest(".cm-row");
          if(row)row.remove();
          if(typeof toast==="function")toast("Comment deleted");
        }catch(err){
          btn.disabled=false;
          if(typeof toast==="function")toast(err.message||"Could not delete comment.");
        }
      };
    });

    box.querySelectorAll("[data-mention]").forEach(el=>{
      el.onclick=e=>{
        e.stopPropagation();
        const u=el.dataset.mention;
        if(u&&typeof go==="function")go("user",u);
      };
    });

    const inp=box.querySelector("input");
    const mBox=box.querySelector("#cmMentions");
    let mTimer=null;

    const hideMentions=()=>{
      if(!mBox)return;
      mBox.classList.add("hidden");
      mBox.innerHTML="";
    };

    const insertMention=uname=>{
      if(!inp)return;
      const val=inp.value;
      const pos=inp.selectionStart!=null?inp.selectionStart:val.length;
      const before=val.slice(0,pos);
      const after=val.slice(pos);
      const match=before.match(/(^|\s)@([A-Za-z0-9_.-]*)$/);
      if(!match)return;
      const startIdx=pos-match[2].length;
      const nextVal=before.slice(0,startIdx)+uname+" "+after;
      inp.value=nextVal;
      hideMentions();
      inp.focus();
      const caret=startIdx+uname.length+1;
      try{inp.setSelectionRange(caret,caret)}catch{}
    };

    if(inp&&mBox){
      inp.oninput=()=>{
        clearTimeout(mTimer);
        const val=inp.value;
        const pos=inp.selectionStart!=null?inp.selectionStart:val.length;
        const before=val.slice(0,pos);
        const match=before.match(/(^|\s)@([A-Za-z0-9_.-]{1,25})$/);
        if(!match){hideMentions();return}
        const q=match[2];
        mTimer=setTimeout(async()=>{
          try{
            const d=await api("/api/search?q="+encodeURIComponent(q));
            const users=Array.isArray(d.users)?d.users.slice(0,6):[];
            if(!users.length){hideMentions();return}
            mBox.innerHTML=users.map(u=>`<div data-pick="${esc(u.username)}" style="display:flex;align-items:center;gap:8px;padding:6px 8px;border-radius:8px;cursor:pointer">${av(u.username,u.avatar_key,26)}<span style="font-size:13px"><b>${nm(u.username,u.verified)}</b></span></div>`).join("");
            mBox.classList.remove("hidden");
            mBox.querySelectorAll("[data-pick]").forEach(row=>{
              row.onmousedown=e=>{
                e.preventDefault();
                insertMention(row.dataset.pick);
              };
            });
          }catch{
            hideMentions();
          }
        },200);
      };
      inp.onblur=()=>setTimeout(hideMentions,150);
    }

    box.querySelector(".btn").onclick=async()=>{
      if(!inp||!inp.value.trim())return;
      hideMentions();
      await post("/api/comments/"+id,{text:inp.value.trim()});
      if(typeof refresh==="function")refresh();
    };
  }catch(e){box.textContent=e.message}
}

function menu(p,refresh){
  const s=$("sheet");if(!s)return;
  s.classList.remove("hidden");
  const own=!!(me&&p.uid===me.id);
  s.innerHTML=`<div>${own?`<button class="d" data-a="del">Delete post</button>`:
    `<button data-r="Spam">Report: spam</button><button data-r="Harassment or hate">Report: harassment or hate</button>
     <button data-r="Nudity or violence">Report: nudity or violence</button><button data-r="False information">Report: false information</button>
     <button class="d" data-a="block">Block @${esc(p.username)}</button>`}<button data-a="x">Cancel</button></div>`;
  s.onclick=e=>{if(e.target===s)s.classList.add("hidden")};
  s.querySelectorAll("button").forEach(b=>b.onclick=async()=>{
    s.classList.add("hidden");
    try{
      if(b.dataset.r){await post("/api/report/"+p.id,{reason:b.dataset.r});alert("Thanks. We will review this post.")}
      else if(b.dataset.a==="block"){if(await sure("Block @"+p.username+"?","Block"))await post("/api/block/"+p.uid)}
      else if(b.dataset.a==="del"){if(await sure("Delete this post?","Delete"))await api("/api/post/"+p.id,{method:"DELETE"})}
      if(typeof refresh==="function")refresh();
    }catch(e){alert(e.message)}
  });
}
let chatT=null,unT=null,rec=null,call=null,sigLast=0,sigT=null;
function openRoomTarget(r){
  const id=typeof r==="string"?r:r.id;
  const kind=typeof r==="string"?"room":(r.kind||"room");
  location.href=(kind==="live"?"live.html":"room.html")+"?id="+encodeURIComponent(id);
}
async function newRoom(kind="room"){
  const isLive=kind==="live";
  if(!isLive&&typeof window.openCreateRoomSheet==="function"){
    return window.openCreateRoomSheet();
  }
  if(isLive&&typeof window.openCreateLiveSheet==="function"){
    return window.openCreateLiveSheet("Live stream");
  }
  try{
    const title=isLive?"Live stream":"Voice Room";
    const r=await post("/api/room",{kind:isLive?"live":"room",title});
    const id=r&&(r.id||r.roomId||(r.room&&r.room.id));
    if(id){
      location.href=(isLive?"live.html":"room.html")+"?id="+encodeURIComponent(id);
    }else{
      location.href=isLive?"live.html":"room.html";
    }
  }catch(e){
    toast(e&&e.message?e.message:"Could not open room/live.");
  }
}

function go(v,arg){
  clearInterval(chatT);
  if(rec&&rec.mr&&typeof rec.mr.stop==="function"){rec.send=false;try{rec.mr.stop()}catch{}}
  const nav=$("nav");if(nav)nav.classList.remove("hidden");
  if(v==="create")return create();

  const navKey=(v==="world"||v==="rooms")?"rooms":v;
  document.querySelectorAll("nav button").forEach(b=>b.classList.toggle("on",b.dataset.v===navKey));

  const seq=++__navSeq;
  window.__tvsActiveNavSeq=seq;

  if(v==="chats"&&typeof chats==="function")return chats();
  if((v==="rooms"||v==="world")){
    if(typeof worldPage==="function")return worldPage();
    if(typeof world==="function")return world();
  }
  if(v==="home"&&typeof home==="function")return home();
  if(v==="search"&&typeof search==="function")return search();
  if(v==="me"&&typeof profile==="function"){
    if(me&&me.username)return profile(me.username);
    api("/api/me").then(d=>{
      if(seq!==window.__tvsActiveNavSeq)return;
      me=d&&d.user?d.user:me;
      if(me&&me.username)profile(me.username);
    }).catch(()=>{});
    return;
  }
  if(v==="user"&&typeof profile==="function")return profile(arg);
  if(v==="settings"&&typeof settings==="function")return settings();
  if(v==="motivation"&&typeof motivationPage==="function")return motivationPage();
  if(v==="ads"&&typeof adsPage==="function")return adsPage();
}

function create(){
  const s=$("sheet");if(!s)return;s.classList.remove("hidden");
  s.innerHTML=`<div><button data-c="p">New post</button><button data-c="s">New story (24 hours)</button><button data-c="r">Start a voice room</button><button data-c="l">Go live (video)</button><button data-c="x">Cancel</button></div>`;
  s.onclick=e=>{if(e.target===s)s.classList.add("hidden")};
  s.querySelectorAll("button").forEach(b=>b.onclick=()=>{
    s.classList.add("hidden");
    if(b.dataset.c==="p"&&typeof newPost==="function")newPost();
    else if(b.dataset.c==="s"&&typeof newStory==="function")newStory();
    else if(b.dataset.c==="r"&&typeof newRoom==="function")newRoom("room");
    else if(b.dataset.c==="l"&&typeof newRoom==="function")newRoom("live");
  });
}

function openMainMenu(){
  const old=document.getElementById("mainMenuPop");
  if(old)old.remove();
  go("settings");
}

let resetTok="";
const EYE='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>',EYEOFF='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/><path d="M3 3l18 18"/></svg>';

function showAuthScreen(){
  const a=$("auth"),p=$("app"),n=$("nav"),mb=$("menuBtn");
  if(a)a.classList.remove("hidden");
  if(p)p.classList.add("hidden");
  if(n)n.classList.add("hidden");
  if(mb)mb.classList.add("hidden");
}

function initAuth(){
  document.querySelectorAll("nav button").forEach(b=>b.onclick=()=>go(b.dataset.v));
  const mb=$("menuBtn");if(mb)mb.onclick=openMainMenu;
  if($("aS"))$("aS").onclick=()=>{mode=mode==="login"?"signup":"login";
    if($("aT"))$("aT").textContent=mode==="login"?"Welcome back":"Create account";
    if($("aB"))$("aB").textContent=mode==="login"?"Login":"Sign up";
    if($("aS"))$("aS").textContent=mode==="login"?"Create account":"I have an account";
    if($("aU"))$("aU").classList.toggle("hidden",mode==="login");
    if($("aF"))$("aF").classList.toggle("hidden",mode!=="login");
    if($("aM"))$("aM").textContent="";};
  if($("aB"))$("aB").onclick=async()=>{
    if($("aM")){$("aM").textContent="";$("aM").style.color="";}
    if(mode==="reset"){try{await post("/api/reset",{token:resetTok,password:$("aP")?$("aP").value:""});alert("Password changed. Please log in.");history.replaceState(null,"",location.pathname);setTimeout(()=>location.reload(),1300)}catch(e){if($("aM"))$("aM").textContent=e.message}return}
    try{
      const d=await post("/api/"+mode,{email:$("aE")?$("aE").value:"",username:$("aU")?$("aU").value:"",password:$("aP")?$("aP").value:""});
      token=d.token;safeSet("tvs_token",token);start();
    }catch(e){if($("aM"))$("aM").textContent=e.message}
  };
  if($("aEye"))$("aEye").onclick=()=>{const p=$("aP");if(!p)return;const show=p.type==="password";p.type=show?"text":"password";$("aEye").innerHTML=show?EYE:EYEOFF};
  if($("aF"))$("aF").onclick=async()=>{
    const em=($("aE")?$("aE").value:"").trim();
    if(!em){if($("aM"))$("aM").textContent="Enter your email first.";return}
    try{await post("/api/forgot",{email:em});if($("aM")){$("aM").style.color="#22c55e";$("aM").textContent="If this email exists, we sent a reset link."}}catch(e){if($("aM"))$("aM").textContent=e.message}
  };
  applyLang();
  showAuthScreen();
  const rt=(location.hash.match(/^#reset=(r_[a-f0-9]+)/)||[])[1];
  if(rt){logout(true);resetMode(rt)}else if(token){start()}else{logout(true)}
}

function resetMode(t){resetTok=t;mode="reset";if($("aT"))$("aT").textContent="Set new password";
  ["aE","aU","aF","aS"].forEach(i=>{const el=$(i);if(el)el.classList.add("hidden")});
  if($("aP")){$("aP").placeholder="New password (8+ characters)";$("aP").autocomplete="new-password"}
  if($("aB"))$("aB").textContent="Save password"}

function logout(silent){
  if(!silent&&token)api("/api/logout",{method:"POST"}).catch(()=>{});
  token="";me=null;safeDel("tvs_token");
  showAuthScreen();
  clearInterval(unT);clearInterval(chatT);clearInterval(sigT);
  if(typeof endCall==="function"&&call)endCall(false);
}

async function pollUnread(){
  if(!token||!me)return;
  try{
    const d=await api("/api/chats");
    const list=Array.isArray(d.chats)?d.chats:[];
    const total=list.reduce((sum,c)=>sum+(Number(c.unread)||0),0);
    const cb=$("cb");
    if(cb){
      cb.textContent=String(total);
      cb.classList.toggle("hidden",total<=0);
    }
  }catch{}
}

async function start(){
  try{me=(await api("/api/me")).user}catch{return logout(true)}
  const a=$("auth"),p=$("app"),n=$("nav"),mb=$("menuBtn");
  if(a)a.classList.add("hidden");
  if(p)p.classList.remove("hidden");
  if(n)n.classList.remove("hidden");
  if(mb)mb.classList.remove("hidden");
  ensureTopBarActions();
  const dl=(location.hash.match(/^#user=(\w+)/)||[])[1];
  dl?go("user",dl):go("home");
  if(typeof pollUnread==="function"){pollUnread();clearInterval(unT);unT=setInterval(pollUnread,15000)}
  if(typeof pollSignals==="function"){sigLast=0;clearInterval(sigT);sigT=setInterval(pollSignals,2000)}
}

function ensureTopBarActions(){
  const mb=$("menuBtn");
  if(!mb||!mb.parentElement)return;
  const bar=mb.parentElement;

  bar.style.display="flex";
  bar.style.alignItems="center";
  bar.style.justifyContent="space-between";
  bar.style.gap="8px";

  mb.style.order="-1";
  mb.style.width="36px";
  mb.style.height="36px";
  mb.style.flexShrink="0";
  mb.style.marginLeft="0";
  mb.style.marginRight="0";

  const titleEl=bar.querySelector("h1,h2,b,a,span");
  if(titleEl){
    titleEl.textContent="TinVin";
    titleEl.style.position="absolute";
    titleEl.style.left="50%";
    titleEl.style.transform="translateX(-50%)";
    titleEl.style.margin="0";
    titleEl.style.whiteSpace="nowrap";
    titleEl.style.fontStyle="italic";
    titleEl.style.fontWeight="800";
    titleEl.style.fontSize="22px";
    titleEl.style.letterSpacing="0.8px";
    titleEl.style.background="linear-gradient(135deg,#fff3b0 0%,#f5c22b 48%,#b88200 100%)";
    titleEl.style.webkitBackgroundClip="text";
    titleEl.style.backgroundClip="text";
    titleEl.style.color="transparent";
    titleEl.style.filter="drop-shadow(0 1px 6px rgba(245,194,43,0.28))";
    titleEl.style.pointerEvents="none";
  }

  let rightBox=$("topRightActions");
  if(!rightBox){
    rightBox=document.createElement("div");
    rightBox.id="topRightActions";
    rightBox.style.cssText="display:flex;align-items:center;gap:6px;flex-shrink:0;order:1";
    bar.appendChild(rightBox);
  }

  if(!$("topSearchBtn")){
    const sb=document.createElement("button");
    sb.id="topSearchBtn";
    sb.type="button";
    sb.className="ic";
    sb.title="Search";
    sb.setAttribute("aria-label","Search");
    sb.style.cssText="display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;flex-shrink:0";
    sb.innerHTML=`<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/></svg>`;
    sb.onclick=()=>go("search");
    rightBox.appendChild(sb);
  }

  if(!$("topAlertBtn")){
    const ab=document.createElement("button");
    ab.id="topAlertBtn";
    ab.type="button";
    ab.className="ic";
    ab.title="Activity";
    ab.setAttribute("aria-label","Activity");
    ab.style.cssText="position:relative;display:inline-flex;align-items:center;justify-content:center;width:36px;height:36px;flex-shrink:0";
    ab.innerHTML=`<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg><span id="alertDot" class="hidden" style="position:absolute;top:5px;right:5px;width:7px;height:7px;border-radius:999px;background:#eeb003"></span>`;
    ab.onclick=openActivitySheet;
    rightBox.appendChild(ab);
  }
}

async function fetchActivityItems(){
  const items=[];
  const endpoints=["/api/notifications","/api/activity","/api/alerts"];
  for(const ep of endpoints){
    try{
      const d=await api(ep);
      const list=Array.isArray(d.notifications)?d.notifications:
                 Array.isArray(d.activity)?d.activity:
                 Array.isArray(d.items)?d.items:[];
      if(list.length){
        return list.map(x=>({
          type:x.type||x.kind||"activity",
          actor:x.username||x.actor||x.from_username||"someone",
          avatar_key:x.avatar_key||x.av||null,
          verified:x.verified||0,
          text:x.text||x.message||"",
          created_at:x.created_at||null
        })).sort((a,b)=>(b.created_at||0)-(a.created_at||0));
      }
    }catch{}
  }
  if(me&&me.id){
    try{
      const f=await api("/api/followers/"+encodeURIComponent(me.id));
      (f.users||[]).forEach(u=>items.push({
        type:"follow",
        actor:u.username,
        avatar_key:u.avatar_key||null,
        verified:u.verified||0,
        text:"followed you",
        created_at:u.followed_at||u.created_at||null
      }));
    }catch{}
    try{
      const p=await api("/api/posts?user="+encodeURIComponent(me.username));
      (p.posts||[]).forEach(postItem=>{
        if((postItem.likes||0)>0){
          items.push({
            type:"like",
            actor:me.username,
            avatar_key:me.avatar_key||null,
            verified:me.verified||0,
            text:`Your post has ${postItem.likes} like(s)`,
            created_at:null
          });
        }
        if((postItem.comments||0)>0){
          items.push({
            type:"comment",
            actor:me.username,
            avatar_key:me.avatar_key||null,
            verified:me.verified||0,
            text:`Your post has ${postItem.comments} comment(s)`,
            created_at:null
          });
        }
      });
    }catch{}
  }
  return items.sort((a,b)=>(b.created_at||0)-(a.created_at||0));
}

async function openActivitySheet(){
  const s=$("sheet");
  if(!s)return;
  s.classList.remove("hidden");
  s.innerHTML=`<div>
    <b style="font-size:16px">Follows, Likes & Comments</b>
    <div id="actList" class="mut" style="max-height:55vh;overflow-y:auto;margin:8px 0">Loading...</div>
    <button id="actClose">Close</button>
  </div>`;
  s.onclick=e=>{if(e.target===s)s.classList.add("hidden")};
  if($("actClose"))$("actClose").onclick=()=>s.classList.add("hidden");

  const dot=$("alertDot");
  if(dot)dot.classList.add("hidden");

  const list=await fetchActivityItems();
  const box=$("actList");
  if(!box)return;
  if(!list.length){
    box.innerHTML=`<p class="mut">No recent follows, likes, or comments yet.</p>`;
    return;
  }
  const labelOf=it=>{
    if(it.type==="follow")return `@${it.actor} followed you`;
    if(it.type==="like")return it.text||`@${it.actor} liked your post`;
    if(it.type==="comment")return it.text||`@${it.actor} commented on your post`;
    return it.text||`@${it.actor} interacted with you`;
  };
  box.innerHTML=list.map(it=>`<div class="row" data-actu="${esc(it.actor)}" style="padding:9px 4px;gap:10px;border-bottom:1px solid rgba(255,255,255,.06);cursor:pointer">
    ${av(it.actor,it.avatar_key,36)}
    <div style="min-width:0;flex:1">
      <div style="font-size:13px">${esc(labelOf(it))}</div>
      <div class="mut" style="font-size:11px">${it.created_at?ago(it.created_at):""}</div>
    </div>
  </div>`).join("");
  box.querySelectorAll("[data-actu]").forEach(el=>{
    el.onclick=()=>{
      s.classList.add("hidden");
      if(el.dataset.actu&&me&&el.dataset.actu!==me.username)go("user",el.dataset.actu);
    };
  });
}

(function lowerCreatePlusButton(){
  if(!document.getElementById("tvsCreatePlusStyle")){
    const st=document.createElement("style");
    st.id="tvsCreatePlusStyle";
    st.textContent=`
      nav button[data-v="create"]{
        transform:translateY(6px);
      }
    `;
    document.head.appendChild(st);
  }
})();

/* === TinVin Gifts System (Room & Live) === */
const TINVIN_GIFTS = [
  { id: 'snow_crown_1', name: 'VIP Snow Crown', cost: 1000, category: 'snow', icon: '👑❄️', aura: 'rgba(125, 211, 252, 0.35)' },
  { id: 'ice_royal_crown', name: 'Royal Crystal Crown', cost: 2500, category: 'snow', icon: '💎❄️', aura: 'rgba(56, 189, 248, 0.42)' },
  { id: 'snow_orb_frame', name: 'VIP Snow Frame', cost: 800, category: 'snow', icon: '❄️🔮', aura: 'rgba(186, 230, 253, 0.34)' },
  { id: 'gold_crown_vip', name: 'VIP Gold Crown', cost: 1500, category: 'vip', icon: '👑✨', aura: 'rgba(245, 194, 43, 0.4)' },
  { id: 'royal_car_gold', name: 'Royal Gold Car', cost: 5000, category: 'luxury', icon: '🏎️✨', aura: 'rgba(251, 191, 36, 0.44)' },
  { id: 'mega_yacht', name: 'Mega Luxury Yacht', cost: 10000, category: 'luxury', icon: '🚢🌊', aura: 'rgba(245, 194, 43, 0.48)' }
];

let selectedGiftId = null;
let currentGiftCategory = 'all';

(function injectLuxuryGiftStyles() {
  if (document.getElementById('tvsLuxuryGiftStyle')) return;
  const st = document.createElement('style');
  st.id = 'tvsLuxuryGiftStyle';
  st.textContent = `
    #gift-panel {
      position: fixed;
      left: 50%;
      bottom: 78px;
      transform: translateX(-50%);
      width: min(94vw, 520px);
      max-height: 72vh;
      overflow-y: auto;
      z-index: 9990;
      padding: 16px;
      background: rgba(10, 11, 15, 0.9) !important;
      backdrop-filter: blur(18px) saturate(140%);
      -webkit-backdrop-filter: blur(18px) saturate(140%);
      border: 1px solid rgba(245, 194, 43, 0.28) !important;
      box-shadow: 0 22px 55px rgba(0, 0, 0, 0.55) !important;
      border-radius: 18px;
      color: #f8fafc;
    }
    .tvs-gift-head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      margin-bottom: 10px;
    }
    .tvs-gift-title {
      font-weight: 700;
      font-size: 16px;
      color: #fff;
    }
    .tvs-gift-close {
      background: transparent;
      border: 1px solid rgba(255, 255, 255, 0.14);
      color: #e2e8f0;
      border-radius: 10px;
      padding: 4px 10px;
      cursor: pointer;
    }
    .gift-tabs {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-bottom: 12px;
    }
    .gift-tabs .tab-btn {
      background: rgba(255, 255, 255, 0.06);
      color: #e2e8f0;
      border: 1px solid rgba(255, 255, 255, 0.1);
      border-radius: 999px;
      padding: 5px 12px;
      font-size: 12px;
      cursor: pointer;
    }
    .gift-tabs .tab-btn.active {
      background: rgba(245, 194, 43, 0.18);
      border-color: #f5c22b;
      color: #f5c22b;
      font-weight: 700;
    }
    #gifts-grid {
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 8px;
    }
    #gifts-grid .gift-card {
      position: relative;
      text-align: center;
      padding: 10px 8px;
      cursor: pointer;
      background: linear-gradient(160deg, rgba(24, 26, 33, 0.92), rgba(13, 14, 19, 0.96)) !important;
      border: 1px solid rgba(255, 255, 255, 0.09) !important;
      border-radius: 14px;
      transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
      overflow: hidden;
    }
    #gifts-grid .gift-card:hover {
      transform: translateY(-2px);
      border-color: rgba(245, 194, 43, 0.45) !important;
      box-shadow: 0 10px 24px rgba(0, 0, 0, 0.35);
    }
    #gifts-grid .gift-card.selected {
      border-color: #f5c22b !important;
      background: linear-gradient(160deg, rgba(42, 34, 12, 0.95), rgba(16, 17, 22, 0.98)) !important;
      box-shadow: 0 0 0 1px rgba(245, 194, 43, 0.45), 0 12px 28px rgba(245, 194, 43, 0.18);
    }
    .gift-badge {
      font-size: 9px;
      letter-spacing: 0.6px;
      color: #cbd5e1;
      opacity: 0.85;
    }
    #gifts-grid .gift-icon-wrapper {
      position: relative;
      font-size: 28px;
      line-height: 1.15;
      padding: 6px 0 3px;
      filter: drop-shadow(0 6px 14px var(--gift-aura, rgba(245, 194, 43, 0.3)));
      transition: transform 0.25s ease;
    }
    #gifts-grid .gift-card:hover .gift-icon-wrapper,
    #gifts-grid .gift-card.selected .gift-icon-wrapper {
      transform: scale(1.12);
    }
    #gifts-grid .gift-name {
      font-size: 12px;
      font-weight: 600;
      color: #f8fafc;
    }
    #gifts-grid .gift-cost {
      font-size: 12px;
      color: #f5c22b;
      font-weight: 700;
      margin-top: 2px;
    }
    .tvs-gift-foot {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      margin-top: 12px;
      padding-top: 10px;
      border-top: 1px solid rgba(255, 255, 255, 0.1);
    }
    .tvs-gift-send {
      background: linear-gradient(135deg, #f5c22b, #d99b00);
      color: #111;
      border: none;
      border-radius: 10px;
      padding: 8px 16px;
      font-weight: 700;
      cursor: pointer;
    }
    .gift-anim-overlay {
      position: fixed;
      inset: 0;
      pointer-events: none;
      z-index: 9999;
      display: flex;
      align-items: center;
      justify-content: center;
      background: radial-gradient(circle at center, rgba(10, 11, 15, 0.34) 0%, rgba(10, 11, 15, 0) 72%);
    }
    .gift-alert-anim {
      background: rgba(14, 15, 20, 0.9);
      backdrop-filter: blur(14px);
      -webkit-backdrop-filter: blur(14px);
      border: 1px solid rgba(245, 194, 43, 0.45);
      box-shadow: 0 18px 45px rgba(0, 0, 0, 0.5), 0 0 28px var(--gift-aura, rgba(245, 194, 43, 0.25));
      border-radius: 18px;
      padding: 16px 22px;
      color: #fff;
      display: flex;
      align-items: center;
      gap: 14px;
      animation: tvsGiftPopIn 0.28s ease-out;
    }
    .gift-pop-item {
      font-size: 36px;
      filter: drop-shadow(0 0 14px var(--gift-aura, rgba(245, 194, 43, 0.45)));
      animation: tvsGiftFloat 1.5s ease-in-out infinite;
    }
    .gift-highlight {
      color: #f5c22b;
      font-weight: 700;
    }
    @keyframes tvsGiftPopIn {
      from { opacity: 0; transform: scale(0.88) translateY(8px); }
      to { opacity: 1; transform: scale(1) translateY(0); }
    }
    @keyframes tvsGiftFloat {
      0%, 100% { transform: translateY(0); }
      50% { transform: translateY(-5px); }
    }
    @keyframes tvsSnowFall {
      0% { transform: translateY(-10vh) rotate(0deg); }
      100% { transform: translateY(105vh) rotate(360deg); }
    }
    .snowflake {
      position: fixed;
      top: -12px;
      width: 7px;
      height: 7px;
      border-radius: 999px;
      background: #e0f2fe;
      box-shadow: 0 0 8px rgba(186, 230, 253, 0.8);
      pointer-events: none;
      z-index: 9998;
      animation-name: tvsSnowFall;
      animation-timing-function: linear;
      animation-fill-mode: forwards;
    }
  `;
  document.head.appendChild(st);
})();

function ensureGiftPanel() {
  let panel = document.getElementById('gift-panel');
  if (panel) return panel;
  panel = document.createElement('div');
  panel.id = 'gift-panel';
  panel.className = 'hidden';
  panel.innerHTML = `
    <div class="tvs-gift-head">
      <span class="tvs-gift-title">Send a Gift</span>
      <button type="button" class="tvs-gift-close" onclick="toggleGiftPanel()">✕</button>
    </div>
    <div class="gift-tabs">
      <button type="button" class="tab-btn active" onclick="filterGifts('all')">All</button>
      <button type="button" class="tab-btn" onclick="filterGifts('vip')">VIP & Crowns</button>
      <button type="button" class="tab-btn" onclick="filterGifts('luxury')">Luxury</button>
      <button type="button" class="tab-btn" onclick="filterGifts('snow')">Snow & Winter</button>
    </div>
    <div id="gifts-grid"></div>
    <div class="tvs-gift-foot">
      <div style="font-size:13px;color:#e2e8f0">🪙 <span id="user-coins-balance">0</span> Coins</div>
      <button type="button" class="tvs-gift-send" onclick="sendSelectedGift()">Send Gift</button>
    </div>
  `;
  document.body.appendChild(panel);
  return panel;
}

function toggleGiftPanel() {
  const panel = ensureGiftPanel();
  panel.classList.toggle('hidden');
  if (!panel.classList.contains('hidden')) {
    const balEl = document.getElementById('user-coins-balance');
    if (balEl && me && typeof me.coins === 'number') {
      balEl.textContent = me.coins.toLocaleString();
    }
    renderGifts(currentGiftCategory);
  }
}

function filterGifts(category) {
  currentGiftCategory = category;
  document.querySelectorAll('.gift-tabs .tab-btn').forEach(btn => {
    const match = btn.getAttribute('onclick')?.includes(`'${category}'`);
    btn.classList.toggle('active', Boolean(match));
  });
  renderGifts(category);
}

function renderGifts(category = 'all') {
  const grid = document.getElementById('gifts-grid');
  if (!grid) return;
  grid.innerHTML = '';

  const list = category === 'all'
    ? TINVIN_GIFTS
    : TINVIN_GIFTS.filter(g => g.category === category);

  list.forEach(gift => {
    const card = document.createElement('div');
    card.className = `gift-card ${selectedGiftId === gift.id ? 'selected' : ''}`;
    card.style.setProperty('--gift-aura', gift.aura || 'rgba(245, 194, 43, 0.35)');
    card.onclick = () => {
      selectedGiftId = gift.id;
      renderGifts(currentGiftCategory);
    };
    card.innerHTML = `
      <div class="gift-badge">${esc(gift.category.toUpperCase())}</div>
      <div class="gift-icon-wrapper">${gift.icon}</div>
      <div class="gift-name">${esc(gift.name)}</div>
      <div class="gift-cost">🪙 ${gift.cost.toLocaleString()}</div>
    `;
    grid.appendChild(card);
  });
}

async function sendSelectedGift() {
  if (!selectedGiftId) {
    alert('Please select a gift first.');
    return;
  }

  const gift = TINVIN_GIFTS.find(g => g.id === selectedGiftId);
  if (!gift) return;

  try {
    const roomOrLiveId =
      window.ROOM_ID ||
      window.LIVE_ID ||
      new URLSearchParams(window.location.search).get('id') ||
      'default';

    const data = await api('/api/gifts/send', {
      method: 'POST',
      body: JSON.stringify({
        giftId: gift.id,
        roomId: roomOrLiveId,
        cost: gift.cost
      })
    });

    if (data && data.success) {
      if (typeof data.newBalance === 'number') {
        if (me) me.coins = data.newBalance;
        const balEl = document.getElementById('user-coins-balance');
        if (balEl) balEl.textContent = data.newBalance.toLocaleString();
      }
      showGiftAnimation(gift);
      toggleGiftPanel();
    } else {
      alert((data && data.error) || 'Could not send gift or insufficient coins.');
    }
  } catch (err) {
    console.error('Gift send error:', err);
    alert((err && err.message) || 'Could not send gift or insufficient coins.');
  }
}

function showGiftAnimation(gift) {
  const container =
    document.getElementById('gift-animation-container') ||
    (() => {
      const el = document.createElement('div');
      el.id = 'gift-animation-container';
      el.className = 'gift-anim-overlay';
      document.body.appendChild(el);
      return el;
    })();

  const alertEl = document.createElement('div');
  alertEl.className = 'gift-alert-anim';
  alertEl.style.setProperty('--gift-aura', gift.aura || 'rgba(245, 194, 43, 0.35)');
  alertEl.innerHTML = `
    <div class="gift-box-stage">
      <div class="gift-box-glow"></div>
      <div class="gift-box-lid"></div>
      <div class="gift-pop-item">${gift.icon}</div>
      <div class="gift-box-base"></div>
    </div>
    <div class="gift-alert-content">
      Sent <span class="gift-highlight">${esc(gift.name)}</span>!
    </div>
  `;
  container.appendChild(alertEl);

  const stage = alertEl.querySelector('.gift-box-stage');
  requestAnimationFrame(() => {
    setTimeout(() => {
      stage?.classList.add('open');
    }, 120);
  });

  if (gift.category === 'snow' && typeof createSnowEffect === 'function') {
    createSnowEffect();
  }

  setTimeout(() => alertEl.remove(), 4000);
}

function createSnowEffect() {
  for (let i = 0; i < 30; i++) {
    const flake = document.createElement('div');
    flake.className = 'snowflake';
    flake.style.left = Math.random() * 100 + 'vw';
    flake.style.animationDuration = (Math.random() * 2 + 1.5) + 's';
    flake.style.opacity = String(Math.random() * 0.7 + 0.3);
    document.body.appendChild(flake);
    setTimeout(() => flake.remove(), 3500);
  }
}
/* === TinVin Royal Room & Live Theme + Co-Hosts & Platinum/Diamond Seats + Gift System === */
(function () {
  const staleBtn = document.getElementById("tvsFloatingGiftsBtn");
  if (staleBtn) staleBtn.remove();
  document.querySelectorAll("button, a, div").forEach(el => {
    if (el.id === "gift-panel" || el.closest("#gift-panel") || el.id === "tvsRoomGiftFab") return;
    const cs = getComputedStyle(el);
    if (cs.position === "fixed" && /^\s*Gifts?\s*$/i.test((el.textContent || "").trim())) {
      el.remove();
    }
  });

  if (typeof TINVIN_GIFTS === "undefined") {
    window.TINVIN_GIFTS = [
      { id: "snow_crown_1", name: "VIP Snow Crown", cost: 1000, category: "snow", icon: "👑❄️", aura: "rgba(125, 211, 252, 0.35)" },
      { id: "ice_royal_crown", name: "Royal Crystal Crown", cost: 2500, category: "snow", icon: "💎❄️", aura: "rgba(56, 189, 248, 0.42)" },
      { id: "snow_orb_frame", name: "VIP Snow Frame", cost: 800, category: "snow", icon: "❄️🔮", aura: "rgba(186, 230, 253, 0.34)" },
      { id: "gold_crown_vip", name: "VIP Gold Crown", cost: 1500, category: "vip", icon: "👑✨", aura: "rgba(245, 194, 43, 0.4)" },
      { id: "royal_car_gold", name: "Royal Gold Car", cost: 5000, category: "luxury", icon: "🏎️✨", aura: "rgba(251, 191, 36, 0.44)" },
      { id: "mega_yacht", name: "Mega Luxury Yacht", cost: 10000, category: "luxury", icon: "🚢🌊", aura: "rgba(245, 194, 43, 0.48)" }
    ];
  } else {
    const auraMap = {
      snow_crown_1: "rgba(125, 211, 252, 0.35)",
      ice_royal_crown: "rgba(56, 189, 248, 0.42)",
      snow_orb_frame: "rgba(186, 230, 253, 0.34)",
      gold_crown_vip: "rgba(245, 194, 43, 0.4)",
      royal_car_gold: "rgba(251, 191, 36, 0.44)",
      mega_yacht: "rgba(245, 194, 43, 0.48)"
    };
    TINVIN_GIFTS.forEach(g => {
      if (!g.aura && auraMap[g.id]) g.aura = auraMap[g.id];
    });
  }

  if (typeof selectedGiftId === "undefined") var selectedGiftId = null;
  if (typeof currentGiftCategory === "undefined") var currentGiftCategory = "all";

  if (!document.getElementById("tvsRoyalRoomStyle")) {
    const st = document.createElement("style");
    st.id = "tvsRoyalRoomStyle";
    st.textContent = `
      body.tvs-royal-room-active {
        background:
          radial-gradient(circle at 50% 8%, rgba(255, 244, 196, 0.9) 0%, rgba(253, 251, 245, 0.97) 48%, #f3ede0 100%) !important;
        color: #2c210b !important;
      }
      .tvs-royal-topbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 12px 16px 4px;
      }
      .tvs-royal-head-center {
        display: flex;
        flex-direction: column;
        align-items: center;
        min-width: 0;
        flex: 1;
      }
      .tvs-royal-title {
        font-size: 13px;
        font-weight: 800;
        letter-spacing: 1px;
        text-transform: uppercase;
        color: #4a350c;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        max-width: 100%;
      }
      .tvs-royal-count {
        margin-top: 2px;
        font-size: 11.5px;
        font-weight: 700;
        color: #63460d;
      }
      .tvs-royal-close {
        width: 34px;
        height: 34px;
        border-radius: 999px;
        border: 1.5px solid #d4a638;
        background: linear-gradient(180deg, #fffdf7, #f4e3b2);
        color: #5a3e08;
        font-weight: 800;
        cursor: pointer;
        box-shadow: 0 3px 10px rgba(154, 108, 12, 0.2);
      }
      .tvs-royal-stage {
        padding: 4px 12px 12px;
      }
      .tvs-royal-podium-row {
        display: grid;
        grid-template-columns: 1fr 1.35fr 1fr;
        align-items: end;
        gap: 8px;
        margin: 6px auto 14px;
        max-width: 440px;
      }
      .tvs-royal-side-throne {
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        cursor: pointer;
      }
      .tvs-royal-throne-box {
        width: 66px;
        height: 70px;
        border-radius: 18px 18px 12px 12px;
        padding: 3px;
        background: linear-gradient(180deg, #fff7cc 0%, #dfb037 55%, #996708 100%);
        box-shadow: 0 6px 14px rgba(145, 102, 12, 0.22);
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .tvs-royal-throne-in {
        width: 100%;
        height: 100%;
        border-radius: 15px 15px 9px 9px;
        background: linear-gradient(180deg, #fffdf9 0%, #f7ebd0 100%);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        color: #6d4a07;
        font-weight: 800;
        font-size: 10px;
        letter-spacing: 0.4px;
      }
      .tvs-royal-throne-in img {
        width: 36px;
        height: 36px;
        border-radius: 999px;
        object-fit: cover;
        border: 1.5px solid #d4a638;
        margin-bottom: 2px;
      }
      .tvs-royal-pill {
        margin-top: -6px;
        padding: 1px 8px;
        border-radius: 999px;
        background: linear-gradient(180deg, #fff9db, #e8ba43);
        border: 1px solid #b58010;
        color: #4f3504;
        font-size: 8.5px;
        font-weight: 800;
        letter-spacing: 0.5px;
      }
      .tvs-royal-sublabel {
        margin-top: 3px;
        font-size: 10px;
        font-weight: 700;
        color: #3d2b07;
        max-width: 84px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .tvs-royal-host-wrap {
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
      }
      .tvs-royal-host-ring {
        width: 98px;
        height: 98px;
        border-radius: 999px;
        padding: 6px;
        background: conic-gradient(#fff6c9, #dfb037, #8b5d07, #f7dc88, #fff6c9);
        box-shadow: 0 8px 24px rgba(154, 108, 12, 0.3), inset 0 1px 3px rgba(255,255,255,0.9);
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .tvs-royal-host-inner {
        width: 100%;
        height: 100%;
        border-radius: 999px;
        overflow: hidden;
        background: #fff9ea;
        border: 2px solid #fffdf6;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 800;
        font-size: 28px;
        color: #5c3e08;
      }
      .tvs-royal-host-inner img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
      .tvs-royal-host-tag {
        margin-top: -8px;
        padding: 2px 12px;
        border-radius: 999px;
        background: linear-gradient(180deg, #fffdf7, #f2dca0);
        border: 1.5px solid #c9962b;
        color: #533806;
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 0.7px;
      }
      .tvs-royal-host-name {
        margin-top: 4px;
        font-size: 12px;
        font-weight: 700;
        color: #3d2b07;
      }
      .tvs-royal-seats {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 10px 6px;
        margin-bottom: 12px;
        max-width: 440px;
        margin-left: auto;
        margin-right: auto;
      }
      .tvs-royal-seat {
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        cursor: pointer;
      }
      .tvs-royal-mic-crown {
        font-size: 11px;
        line-height: 1;
        margin-bottom: 2px;
      }
      .tvs-royal-pedestal {
        width: 48px;
        height: 48px;
        border-radius: 999px;
        padding: 3px;
        background: radial-gradient(circle at 35% 30%, #fff7cc 0%, #dfb037 58%, #966507 100%);
        box-shadow: 0 5px 12px rgba(145, 102, 12, 0.24), 0 0 0 2px rgba(255, 233, 156, 0.45);
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .tvs-royal-pedestal-in {
        width: 100%;
        height: 100%;
        border-radius: 999px;
        background: linear-gradient(180deg, #fffdf8 0%, #f6e7c1 100%);
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        color: #7d5408;
        font-size: 13px;
        font-weight: 800;
      }
      .tvs-royal-pedestal-in img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
      .tvs-royal-seat-name {
        margin-top: 4px;
        font-size: 9.5px;
        font-weight: 800;
        color: #3a2907;
        max-width: 76px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        letter-spacing: 0.2px;
      }
      .tvs-royal-chat-box {
        position: relative;
        margin: 6px auto 84px;
        max-width: 440px;
        padding: 12px 14px;
        border-radius: 16px;
        background: rgba(255, 255, 255, 0.86);
        border: 1.5px solid rgba(201, 150, 43, 0.55);
        box-shadow: inset 0 0 0 2px rgba(255, 248, 220, 0.85), 0 6px 20px rgba(154, 108, 12, 0.12);
        min-height: 102px;
        max-height: 185px;
        overflow-y: auto;
      }
      .tvs-royal-chat-line {
        font-size: 12.5px;
        line-height: 1.45;
        color: #2d2007;
        margin-bottom: 5px;
      }
      .tvs-royal-chat-line b {
        color: #6f4b06;
      }
      .tvs-room-gift-fab {
        position: fixed;
        right: 16px;
        bottom: 72px;
        z-index: 9985;
        display: inline-flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 2px;
        padding: 0;
        border: none;
        background: transparent;
        cursor: pointer;
        transition: transform 0.2s ease, filter 0.2s ease;
        filter: drop-shadow(0 8px 16px rgba(154, 108, 12, 0.35));
      }
      .tvs-room-gift-fab:hover {
        transform: translateY(-3px) scale(1.04);
        filter: drop-shadow(0 12px 22px rgba(212, 167, 44, 0.5));
      }
      .tvs-room-gift-fab .fab-box-svg {
        width: 54px;
        height: 48px;
        display: block;
      }
      .tvs-room-gift-fab .fab-pill {
        margin-top: -4px;
        padding: 2px 11px;
        border-radius: 999px;
        background: linear-gradient(180deg, #fffdf8 0%, #f7ebd0 100%);
        border: 1.5px solid #c9962b;
        box-shadow: 0 3px 10px rgba(120, 82, 8, 0.25), inset 0 1px 0 #ffffff;
        color: #5c3d04;
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 0.9px;
        text-transform: uppercase;
        line-height: 1.25;
      }
      .tvs-royal-bottombar {
        position: fixed;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 9980;
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 8px 12px 12px;
        background: linear-gradient(180deg, rgba(252, 248, 236, 0.72) 0%, #f6efe0 100%);
        backdrop-filter: blur(12px);
        border-top: 1px solid rgba(201, 150, 43, 0.35);
      }
      .tvs-royal-icon-btn {
        width: 40px;
        height: 40px;
        border-radius: 999px;
        border: 1.5px solid #d4a638;
        background: linear-gradient(180deg, #fffdf8, #f3e2b3);
        color: #6b4806;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        flex-shrink: 0;
        box-shadow: 0 3px 10px rgba(145, 102, 12, 0.16);
      }
      .tvs-royal-input-wrap {
        flex: 1;
        min-width: 0;
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 0 12px;
        height: 40px;
        border-radius: 999px;
        background: #fffdf8;
        border: 1.5px solid #d4a638;
        box-shadow: inset 0 1px 3px rgba(145, 102, 12, 0.1);
      }
      .tvs-royal-input-wrap input {
        flex: 1;
        min-width: 0;
        border: none;
        outline: none;
        background: transparent;
        color: #362506;
        font-size: 13px;
      }
      #gift-panel {
        position: fixed;
        left: 50%;
        bottom: 78px;
        transform: translateX(-50%);
        width: min(94vw, 520px);
        max-height: 72vh;
        overflow-y: auto;
        z-index: 9990;
        padding: 16px;
        background: rgba(14, 15, 20, 0.92) !important;
        backdrop-filter: blur(18px) saturate(140%);
        -webkit-backdrop-filter: blur(18px) saturate(140%);
        border: 1px solid rgba(245, 194, 43, 0.32) !important;
        box-shadow: 0 22px 55px rgba(0, 0, 0, 0.55) !important;
        border-radius: 18px;
        color: #f8fafc;
      }
      .tvs-gift-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        margin-bottom: 10px;
      }
      .tvs-gift-title {
        font-weight: 700;
        font-size: 16px;
        color: #fff;
      }
      .tvs-gift-close {
        background: transparent;
        border: 1px solid rgba(255, 255, 255, 0.14);
        color: #e2e8f0;
        border-radius: 10px;
        padding: 4px 10px;
        cursor: pointer;
      }
      .gift-tabs {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-bottom: 12px;
      }
      .gift-tabs .tab-btn {
        background: rgba(255, 255, 255, 0.06);
        color: #e2e8f0;
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 999px;
        padding: 5px 12px;
        font-size: 12px;
        cursor: pointer;
      }
      .gift-tabs .tab-btn.active {
        background: rgba(245, 194, 43, 0.18);
        border-color: #f5c22b;
        color: #f5c22b;
        font-weight: 700;
      }
      #gifts-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 8px;
      }
      #gifts-grid .gift-card {
        position: relative;
        text-align: center;
        padding: 10px 8px;
        cursor: pointer;
        background: linear-gradient(160deg, rgba(24, 26, 33, 0.92), rgba(13, 14, 19, 0.96)) !important;
        border: 1px solid rgba(255, 255, 255, 0.09) !important;
        border-radius: 14px;
        transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
        overflow: hidden;
      }
      #gifts-grid .gift-card:hover {
        transform: translateY(-2px);
        border-color: rgba(245, 194, 43, 0.45) !important;
        box-shadow: 0 10px 24px rgba(0, 0, 0, 0.35);
      }
      #gifts-grid .gift-card.selected {
        border-color: #f5c22b !important;
        background: linear-gradient(160deg, rgba(42, 34, 12, 0.95), rgba(16, 17, 22, 0.98)) !important;
        box-shadow: 0 0 0 1px rgba(245, 194, 43, 0.45), 0 12px 28px rgba(245, 194, 43, 0.18);
      }
      .gift-badge {
        font-size: 9px;
        letter-spacing: 0.6px;
        color: #cbd5e1;
        opacity: 0.85;
      }
      #gifts-grid .gift-icon-wrapper {
        position: relative;
        font-size: 28px;
        line-height: 1.15;
        padding: 6px 0 3px;
        filter: drop-shadow(0 6px 14px var(--gift-aura, rgba(245, 194, 43, 0.3)));
        transition: transform 0.25s ease;
      }
      #gifts-grid .gift-card:hover .gift-icon-wrapper,
      #gifts-grid .gift-card.selected .gift-icon-wrapper {
        transform: scale(1.12);
      }
      #gifts-grid .gift-name {
        font-size: 12px;
        font-weight: 600;
        color: #f8fafc;
      }
      #gifts-grid .gift-cost {
        font-size: 12px;
        color: #f5c22b;
        font-weight: 700;
        margin-top: 2px;
      }
      .tvs-gift-foot {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        margin-top: 12px;
        padding-top: 10px;
        border-top: 1px solid rgba(255, 255, 255, 0.1);
      }
      .tvs-gift-send {
        background: linear-gradient(135deg, #f5c22b, #d99b00);
        color: #111;
        border: none;
        border-radius: 10px;
        padding: 8px 16px;
        font-weight: 700;
        cursor: pointer;
      }
      .gift-anim-overlay {
        position: fixed;
        inset: 0;
        pointer-events: none;
        z-index: 9999;
        display: flex;
        align-items: center;
        justify-content: center;
        background: radial-gradient(circle at center, rgba(10, 11, 15, 0.34) 0%, rgba(10, 11, 15, 0) 72%);
      }
      .gift-alert-anim {
        background: rgba(14, 15, 20, 0.9);
        backdrop-filter: blur(14px);
        -webkit-backdrop-filter: blur(14px);
        border: 1px solid rgba(245, 194, 43, 0.45);
        box-shadow: 0 18px 45px rgba(0, 0, 0, 0.5), 0 0 28px var(--gift-aura, rgba(245, 194, 43, 0.25));
        border-radius: 18px;
        padding: 16px 22px;
        color: #fff;
        display: flex;
        align-items: center;
        gap: 14px;
        animation: tvsGiftPopIn 0.28s ease-out;
      }
      .gift-pop-item {
        font-size: 36px;
        filter: drop-shadow(0 0 14px var(--gift-aura, rgba(245, 194, 43, 0.45)));
        animation: tvsGiftFloat 1.5s ease-in-out infinite;
      }
      .gift-highlight {
        color: #f5c22b;
        font-weight: 700;
      }
      @keyframes tvsGiftPopIn {
        from { opacity: 0; transform: scale(0.88) translateY(8px); }
        to { opacity: 1; transform: scale(1) translateY(0); }
      }
      @keyframes tvsGiftFloat {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-5px); }
      }
      @keyframes tvsSnowFall {
        0% { transform: translateY(-10vh) rotate(0deg); }
        100% { transform: translateY(105vh) rotate(360deg); }
      }
      .snowflake {
        position: fixed;
        top: -12px;
        width: 7px;
        height: 7px;
        border-radius: 999px;
        background: #e0f2fe;
        box-shadow: 0 0 8px rgba(186, 230, 253, 0.8);
        pointer-events: none;
        z-index: 9998;
        animation-name: tvsSnowFall;
        animation-timing-function: linear;
        animation-fill-mode: forwards;
      }
    `;
    document.head.appendChild(st);
  }

  const GOLD_GIFT_BOX_SVG = `
    <svg class="fab-box-svg" viewBox="0 0 64 56" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="tvsGoldBody" x1="12" y1="22" x2="52" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#fff0a8"/>
          <stop offset="45%" stop-color="#e5b338"/>
          <stop offset="100%" stop-color="#9e6d09"/>
        </linearGradient>
        <linearGradient id="tvsGoldLid" x1="10" y1="14" x2="54" y2="26" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#fff6c4"/>
          <stop offset="50%" stop-color="#e8ba43"/>
          <stop offset="100%" stop-color="#a8760d"/>
        </linearGradient>
        <linearGradient id="tvsGoldBow" x1="18" y1="3" x2="46" y2="17" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#fff9db"/>
          <stop offset="55%" stop-color="#f0c349"/>
          <stop offset="100%" stop-color="#b58010"/>
        </linearGradient>
      </defs>
      <ellipse cx="32" cy="52" rx="18" ry="3.5" fill="rgba(130, 88, 10, 0.28)"/>
      <rect x="14" y="23" width="36" height="27" rx="5" fill="url(#tvsGoldBody)" stroke="#8f6106" stroke-width="1.2"/>
      <rect x="29" y="23" width="6" height="27" fill="#fff4b8" fill-opacity="0.75"/>
      <rect x="11" y="16" width="42" height="9" rx="4" fill="url(#tvsGoldLid)" stroke="#8f6106" stroke-width="1.2"/>
      <rect x="29" y="16" width="6" height="9" fill="#fff8d1" fill-opacity="0.85"/>
      <path d="M32 16C27 15 18 13 18 8.5C18 5.2 21.5 4 24.5 5.8C27.8 7.8 30.5 12.2 32 16Z" fill="url(#tvsGoldBow)" stroke="#966608" stroke-width="1.1"/>
      <path d="M32 16C37 15 46 13 46 8.5C46 5.2 42.5 4 39.5 5.8C36.2 7.8 33.5 12.2 32 16Z" fill="url(#tvsGoldBow)" stroke="#966608" stroke-width="1.1"/>
      <circle cx="32" cy="14.5" r="3.4" fill="#ffe680" stroke="#966608" stroke-width="1.1"/>
    </svg>
  `;

  const SEAT_LABELS = [
    "PLATINUM-1", "DIAMOND-2", "DIAMOND-3", "DIAMOND-4",
    "PLATINUM-5", "DIAMOND-6", "DIAMOND-7", "DIAMOND-8"
  ];

  function isInsideActiveRoomOrLive() {
    const path = (location.pathname || "").toLowerCase();
    const isRoomPage = path.includes("room.html") || path.includes("live.html");
    if (!isRoomPage) return false;
    const params = new URLSearchParams(location.search);
    const hasId = Boolean(params.get("id") || window.ROOM_ID || window.LIVE_ID);
    const hasRoomControls = Boolean(
      document.querySelector("[data-room-stage], #roomStage, #liveStage, .room-stage, .live-stage") ||
      [...document.querySelectorAll("button")].some(b => /^(speak|mute|end|leave|report)$/i.test((b.textContent || "").trim()))
    );
    return hasId || hasRoomControls;
  }

  function collectLiveRoomData() {
    const rawMembers =
      (Array.isArray(window.ROOM_USERS) && window.ROOM_USERS) ||
      (Array.isArray(window.roomMembers) && window.roomMembers) ||
      (Array.isArray(window.participants) && window.participants) ||
      [];

    const meObj = (typeof me !== "undefined" && me && me.username)
      ? {
          username: me.username,
          avatar_key: me.avatar_key || me.av || null,
          role: "host"
        }
      : null;

    const users = rawMembers
      .map(u => {
        if (typeof u === "string") return { username: u, avatar_key: null, role: "listener" };
        if (!u || typeof u !== "object") return null;
        const uname = u.username || u.name || u.user;
        if (!uname) return null;
        return {
          username: String(uname),
          avatar_key: u.avatar_key || u.av || u.avatar || null,
          role: u.role || (u.isHost ? "host" : "listener")
        };
      })
      .filter(Boolean);

    if (!users.length && meObj) {
      users.push(meObj);
    }

    const host = users.find(u => /host/i.test(u.role || "")) || users[0] || {
      username: (meObj && meObj.username) || "Host",
      avatar_key: meObj ? meObj.avatar_key : null,
      role: "host"
    };

    const coHosts = users.filter(u => /co-?host/i.test(u.role || ""));
    const others = users.filter(u => u !== host && !coHosts.includes(u));

    const leftCoHost = coHosts[0] || null;
    const rightCoHost = coHosts[1] || null;

    const seats = SEAT_LABELS.map((tierLabel, idx) => ({
      slot: idx + 1,
      tierLabel,
      user: others[idx] || null
    }));

    const countVal =
      window.ROOM_COUNT ||
      window.roomCount ||
      (users.length ? String(users.length) : "1");

    const titleVal =
      window.ROOM_TITLE ||
      window.roomTitle ||
      document.title ||
      "ROYAL ROOM";

    return { title: titleVal, host, leftCoHost, rightCoHost, seats, count: countVal };
  }

  function renderSideThrone(roleTitle, userObj, slotKey) {
    const occupied = Boolean(userObj && userObj.username);
    const uname = occupied ? userObj.username : "";
    const avHtml = occupied
      ? (userObj.avatar_key
          ? `<img src="${API}/img/${esc(userObj.avatar_key)}" alt="${esc(uname)}">`
          : `<span>${esc(uname[0].toUpperCase())}</span>`)
      : `<span>👑</span>`;
    const subText = occupied ? `@${esc(uname)}` : "VIP";
    return `
      <div class="tvs-royal-side-throne" data-throne="${esc(slotKey)}" onclick="if(typeof window.onRoyalSeatClick==='function')window.onRoyalSeatClick('${esc(slotKey)}', ${occupied ? `'${esc(uname)}'` : "null"})">
        <div class="tvs-royal-throne-box">
          <div class="tvs-royal-throne-in">${avHtml}<span>${esc(roleTitle)}</span></div>
        </div>
        <span class="tvs-royal-pill">VIP</span>
        <div class="tvs-royal-sublabel">${subText}</div>
      </div>
    `;
  }

  function renderRoyalRoomShell() {
    if (!isInsideActiveRoomOrLive()) {
      document.body.classList.remove("tvs-royal-room-active");
      const shell = document.getElementById("tvsRoyalRoomShell");
      if (shell) shell.remove();
      const bbar = document.getElementById("tvsRoyalBottomBar");
      if (bbar) bbar.remove();
      const fab = document.getElementById("tvsRoomGiftFab");
      if (fab) fab.remove();
      return;
    }

    document.body.classList.add("tvs-royal-room-active");

    let shell = document.getElementById("tvsRoyalRoomShell");
    if (!shell) {
      shell = document.createElement("div");
      shell.id = "tvsRoyalRoomShell";
      document.body.prepend(shell);
    }

    const data = collectLiveRoomData();
    const hostInitial = (data.host.username || "?")[0].toUpperCase();
    const hostAvatarHtml = data.host.avatar_key
      ? `<img src="${API}/img/${esc(data.host.avatar_key)}" alt="${esc(data.host.username)}">`
      : esc(hostInitial);

    const seatsHtml = data.seats
      .map(s => {
        const occupied = Boolean(s.user && s.user.username);
        const uname = occupied ? s.user.username : "";
        const avHtml = occupied
          ? (s.user.avatar_key
              ? `<img src="${API}/img/${esc(s.user.avatar_key)}" alt="${esc(uname)}">`
              : `<span>${esc(uname[0].toUpperCase())}</span>`)
          : `<span>🎙</span>`;
        const subLine = occupied ? `@${esc(uname)}` : esc(s.tierLabel);
        return `
          <div class="tvs-royal-seat" data-seat="${s.slot}" onclick="if(typeof window.onRoyalSeatClick==='function')window.onRoyalSeatClick(${s.slot}, ${occupied ? `'${esc(uname)}'` : "null"})">
            <div class="tvs-royal-mic-crown">👑</div>
            <div class="tvs-royal-pedestal">
              <div class="tvs-royal-pedestal-in">${avHtml}</div>
            </div>
            <div class="tvs-royal-seat-name">${subLine}</div>
          </div>
        `;
      })
      .join("");

    shell.innerHTML = `
      <div class="tvs-royal-topbar">
        <span style="width:34px"></span>
        <div class="tvs-royal-head-center">
          <div class="tvs-royal-title">${esc(data.title)}</div>
          <div class="tvs-royal-count">🎧 ${esc(String(data.count))}</div>
        </div>
        <button type="button" class="tvs-royal-close" aria-label="Exit Room" onclick="history.back()">✕</button>
      </div>
      <div class="tvs-royal-stage">
        <div class="tvs-royal-podium-row">
          ${renderSideThrone("CO-HOST", data.leftCoHost, "cohost-1")}
          <div class="tvs-royal-host-wrap">
            <div class="tvs-royal-host-ring">
              <div class="tvs-royal-host-inner">${hostAvatarHtml}</div>
            </div>
            <span class="tvs-royal-host-tag">HOST</span>
            <div class="tvs-royal-host-name">@${esc(data.host.username)}</div>
          </div>
          ${renderSideThrone("CO-HOST", data.rightCoHost, "cohost-2")}
        </div>
        <div class="tvs-royal-seats">${seatsHtml}</div>
        <div class="tvs-royal-chat-box" id="tvsRoyalChatFeed">
          <div class="tvs-royal-chat-line"><b>Room:</b> Welcome to @${esc(data.host.username)}'s room.</div>
        </div>
      </div>
    `;

    let fab = document.getElementById("tvsRoomGiftFab");
    if (!fab) {
      fab = document.createElement("button");
      fab.id = "tvsRoomGiftFab";
      fab.type = "button";
      fab.className = "tvs-room-gift-fab";
      fab.setAttribute("aria-label", "Send Gift");
      fab.innerHTML = `${GOLD_GIFT_BOX_SVG}<span class="fab-pill">GIFT</span>`;
      fab.onclick = () => window.toggleGiftPanel();
      document.body.appendChild(fab);
    }

    let bbar = document.getElementById("tvsRoyalBottomBar");
    if (!bbar) {
      bbar = document.createElement("div");
      bbar.id = "tvsRoyalBottomBar";
      bbar.className = "tvs-royal-bottombar";
      bbar.innerHTML = `
        <button type="button" class="tvs-royal-icon-btn" id="tvsRoyalMicBtn" aria-label="Mic" onclick="if(typeof window.toggleRoomMic==='function')window.toggleRoomMic()">🎙</button>
        <button type="button" class="tvs-royal-icon-btn" id="tvsRoyalSpkBtn" aria-label="Speaker" onclick="if(typeof window.toggleRoomSpeaker==='function')window.toggleRoomSpeaker()">🔊</button>
        <div class="tvs-royal-input-wrap">
          <input type="text" id="tvsRoyalChatInput" placeholder="Tap to chat..." autocomplete="off">
          <button type="button" id="tvsRoyalSendBtn" style="border:none;background:transparent;color:#8a5c07;font-weight:800;cursor:pointer">➤</button>
        </div>
      `;
      document.body.appendChild(bbar);

      const sendFn = () => {
        const inp = document.getElementById("tvsRoyalChatInput");
        const feed = document.getElementById("tvsRoyalChatFeed");
        if (!inp || !feed) return;
        const txt = inp.value.trim();
        if (!txt) return;
        const sender = (typeof me !== "undefined" && me && me.username) ? me.username : "Member";
        const line = document.createElement("div");
        line.className = "tvs-royal-chat-line";
        line.innerHTML = `<b>@${esc(sender)}:</b> ${esc(txt)}`;
        feed.appendChild(line);
        feed.scrollTop = feed.scrollHeight;
        inp.value = "";
        if (typeof window.onRoyalRoomMessage === "function") {
          window.onRoyalRoomMessage(txt);
        }
      };

      const sendBtn = document.getElementById("tvsRoyalSendBtn");
      const chatInp = document.getElementById("tvsRoyalChatInput");
      if (sendBtn) sendBtn.onclick = sendFn;
      if (chatInp) {
        chatInp.addEventListener("keydown", e => {
          if (e.key === "Enter") {
            e.preventDefault();
            sendFn();
          }
        });
      }
    }
  }

  window.appendRoyalRoomActivity = function (actorName, text) {
    const feed = document.getElementById("tvsRoyalChatFeed");
    if (!feed) return;
    const line = document.createElement("div");
    line.className = "tvs-royal-chat-line";
    line.innerHTML = `<b>@${esc(actorName || "Member")}:</b> ${esc(text || "")}`;
    feed.appendChild(line);
    feed.scrollTop = feed.scrollHeight;
  };

  window.refreshRoyalRoomUsers = renderRoyalRoomShell;

  function ensureGiftPanel() {
    let panel = document.getElementById("gift-panel");
    if (panel) return panel;
    panel = document.createElement("div");
    panel.id = "gift-panel";
    panel.className = "hidden";
    panel.innerHTML = `
      <div class="tvs-gift-head">
        <span class="tvs-gift-title">Send a Gift</span>
        <button type="button" class="tvs-gift-close" onclick="toggleGiftPanel()">✕</button>
      </div>
      <div class="gift-tabs">
        <button type="button" class="tab-btn active" onclick="filterGifts('all')">All</button>
        <button type="button" class="tab-btn" onclick="filterGifts('vip')">VIP & Crowns</button>
        <button type="button" class="tab-btn" onclick="filterGifts('luxury')">Luxury</button>
        <button type="button" class="tab-btn" onclick="filterGifts('snow')">Snow & Winter</button>
      </div>
      <div id="gifts-grid"></div>
      <div class="tvs-gift-foot">
        <div style="font-size:13px;color:#e2e8f0">🪙 <span id="user-coins-balance">0</span> Coins</div>
        <button type="button" class="tvs-gift-send" onclick="sendSelectedGift()">Send Gift</button>
      </div>
    `;
    document.body.appendChild(panel);
    return panel;
  }

  window.toggleGiftPanel = function () {
    const panel = ensureGiftPanel();
    panel.classList.toggle("hidden");
    if (!panel.classList.contains("hidden")) {
      const balEl = document.getElementById("user-coins-balance");
      if (balEl && typeof me !== "undefined" && me && typeof me.coins === "number") {
        balEl.textContent = me.coins.toLocaleString();
      }
      window.renderGifts(currentGiftCategory);
    }
  };

  window.filterGifts = function (category) {
    currentGiftCategory = category;
    document.querySelectorAll(".gift-tabs .tab-btn").forEach(btn => {
      const match = btn.getAttribute("onclick")?.includes(`'${category}'`);
      btn.classList.toggle("active", Boolean(match));
    });
    window.renderGifts(category);
  };

  window.renderGifts = function (category = "all") {
    const grid = document.getElementById("gifts-grid");
    if (!grid) return;
    grid.innerHTML = "";
    const list = category === "all" ? TINVIN_GIFTS : TINVIN_GIFTS.filter(g => g.category === category);
    list.forEach(gift => {
      const card = document.createElement("div");
      card.className = `gift-card ${selectedGiftId === gift.id ? "selected" : ""}`;
      card.style.setProperty("--gift-aura", gift.aura || "rgba(245, 194, 43, 0.35)");
      card.onclick = () => {
        selectedGiftId = gift.id;
        window.renderGifts(currentGiftCategory);
      };
      card.innerHTML = `
        <div class="gift-badge">${esc(gift.category.toUpperCase())}</div>
        <div class="gift-icon-wrapper">${gift.icon}</div>
        <div class="gift-name">${esc(gift.name)}</div>
        <div class="gift-cost">🪙 ${gift.cost.toLocaleString()}</div>
      `;
      grid.appendChild(card);
    });
  };

  window.sendSelectedGift = async function () {
    if (!selectedGiftId) {
      alert("Please select a gift first.");
      return;
    }
    const gift = TINVIN_GIFTS.find(g => g.id === selectedGiftId);
    if (!gift) return;
    try {
      const roomOrLiveId =
        window.ROOM_ID ||
        window.LIVE_ID ||
        new URLSearchParams(window.location.search).get("id") ||
        "default";
      const data = await api("/api/gifts/send", {
        method: "POST",
        body: JSON.stringify({ giftId: gift.id, roomId: roomOrLiveId, cost: gift.cost })
      });
      if (data && data.success) {
        if (typeof data.newBalance === "number") {
          if (typeof me !== "undefined" && me) me.coins = data.newBalance;
          const balEl = document.getElementById("user-coins-balance");
          if (balEl) balEl.textContent = data.newBalance.toLocaleString();
        }
        const senderName = (typeof me !== "undefined" && me && me.username) ? me.username : "Member";
        window.appendRoyalRoomActivity(senderName, `sent ${gift.name}`);
        window.showGiftAnimation(gift);
        window.toggleGiftPanel();
      } else {
        alert((data && data.error) || "Could not send gift or insufficient coins.");
      }
    } catch (err) {
      alert((err && err.message) || "Could not send gift or insufficient coins.");
    }
  };

  window.showGiftAnimation = function (gift) {
    const container =
      document.getElementById("gift-animation-container") ||
      (() => {
        const el = document.createElement("div");
        el.id = "gift-animation-container";
        el.className = "gift-anim-overlay";
        document.body.appendChild(el);
        return el;
      })();
    const alertEl = document.createElement("div");
    alertEl.className = "gift-alert-anim";
    alertEl.style.setProperty("--gift-aura", gift.aura || "rgba(245, 194, 43, 0.35)");
    alertEl.innerHTML = `
      <div class="gift-box-stage">
        <div class="gift-box-glow"></div>
        <div class="gift-box-lid"></div>
        <div class="gift-pop-item">${gift.icon}</div>
        <div class="gift-box-base"></div>
      </div>
      <div class="gift-alert-content">
        Sent <span class="gift-highlight">${esc(gift.name)}</span>!
      </div>
    `;
    container.appendChild(alertEl);
    const stage = alertEl.querySelector(".gift-box-stage");
    requestAnimationFrame(() => setTimeout(() => stage?.classList.add("open"), 120));
    if (gift.category === "snow" && typeof window.createSnowEffect === "function") {
      window.createSnowEffect();
    }
    setTimeout(() => alertEl.remove(), 4000);
  };

  window.createSnowEffect = function () {
    for (let i = 0; i < 30; i++) {
      const flake = document.createElement("div");
      flake.className = "snowflake";
      flake.style.left = Math.random() * 100 + "vw";
      flake.style.animationDuration = (Math.random() * 2 + 1.5) + "s";
      flake.style.opacity = String(Math.random() * 0.7 + 0.3);
      document.body.appendChild(flake);
      setTimeout(() => flake.remove(), 3500);
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", renderRoyalRoomShell);
  } else {
    renderRoyalRoomShell();
  }
  window.addEventListener("popstate", renderRoyalRoomShell);
  window.addEventListener("hashchange", renderRoyalRoomShell);
})();
/* === TinVin Royal Room & Live Luxury Theme + Dynamic Users + Gold Gift Box === */
(function () {
  function removeStrayGiftFabs() {
    const staleBtn = document.getElementById("tvsFloatingGiftsBtn");
    if (staleBtn) staleBtn.remove();
    document.querySelectorAll("button, a, div").forEach(el => {
      if (el.id === "gift-panel" || el.closest("#gift-panel") || el.id === "tvsRoomGiftFab") return;
      const cs = getComputedStyle(el);
      if (cs.position === "fixed" && /^\s*Gifts?\s*$/i.test((el.textContent || "").trim())) {
        el.remove();
      }
    });
  }

  if (typeof TINVIN_GIFTS === "undefined") {
    window.TINVIN_GIFTS = [
      { id: "snow_crown_1", name: "VIP Snow Crown", cost: 1000, category: "snow", icon: "👑❄️", aura: "rgba(125, 211, 252, 0.35)" },
      { id: "ice_royal_crown", name: "Royal Crystal Crown", cost: 2500, category: "snow", icon: "💎❄️", aura: "rgba(56, 189, 248, 0.42)" },
      { id: "snow_orb_frame", name: "VIP Snow Frame", cost: 800, category: "snow", icon: "❄️🔮", aura: "rgba(186, 230, 253, 0.34)" },
      { id: "gold_crown_vip", name: "VIP Gold Crown", cost: 1500, category: "vip", icon: "👑✨", aura: "rgba(245, 194, 43, 0.4)" },
      { id: "royal_car_gold", name: "Royal Gold Car", cost: 5000, category: "luxury", icon: "🏎️✨", aura: "rgba(251, 191, 36, 0.44)" },
      { id: "mega_yacht", name: "Mega Luxury Yacht", cost: 10000, category: "luxury", icon: "🚢🌊", aura: "rgba(245, 194, 43, 0.48)" }
    ];
  } else {
    const auraMap = {
      snow_crown_1: "rgba(125, 211, 252, 0.35)",
      ice_royal_crown: "rgba(56, 189, 248, 0.42)",
      snow_orb_frame: "rgba(186, 230, 253, 0.34)",
      gold_crown_vip: "rgba(245, 194, 43, 0.4)",
      royal_car_gold: "rgba(251, 191, 36, 0.44)",
      mega_yacht: "rgba(245, 194, 43, 0.48)"
    };
    TINVIN_GIFTS.forEach(g => {
      if (!g.aura && auraMap[g.id]) g.aura = auraMap[g.id];
    });
  }

  if (typeof selectedGiftId === "undefined") var selectedGiftId = null;
  if (typeof currentGiftCategory === "undefined") var currentGiftCategory = "all";

  if (!document.getElementById("tvsRoyalRoomStyle")) {
    const st = document.createElement("style");
    st.id = "tvsRoyalRoomStyle";
    st.textContent = `
      body.tvs-royal-room-active {
        background:
          radial-gradient(circle at 50% 6%, rgba(255, 243, 191, 0.95) 0%, rgba(254, 252, 246, 0.98) 46%, #f2ece0 100%) !important;
        color: #2e2108 !important;
        margin: 0 !important;
      }
      #tvsRoyalRoomShell {
        position: fixed;
        inset: 0 0 64px 0;
        overflow-y: auto;
        z-index: 9950;
        background:
          radial-gradient(circle at 50% 6%, rgba(255, 243, 191, 0.95) 0%, rgba(254, 252, 246, 0.98) 46%, #f2ece0 100%);
        color: #2e2108;
        font-family: inherit;
      }
      .tvs-royal-topbar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        padding: 12px 16px 4px;
      }
      .tvs-royal-head-center {
        display: flex;
        flex-direction: column;
        align-items: center;
        min-width: 0;
        flex: 1;
      }
      .tvs-royal-title {
        font-size: 13px;
        font-weight: 800;
        letter-spacing: 1px;
        text-transform: uppercase;
        color: #4a350c;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        max-width: 100%;
      }
      .tvs-royal-count {
        margin-top: 2px;
        font-size: 11.5px;
        font-weight: 700;
        color: #63460d;
      }
      .tvs-royal-close {
        width: 34px;
        height: 34px;
        border-radius: 999px;
        border: 1.5px solid #d4a638;
        background: linear-gradient(180deg, #fffdf7, #f4e3b2);
        color: #5a3e08;
        font-weight: 800;
        cursor: pointer;
        box-shadow: 0 3px 10px rgba(154, 108, 12, 0.2);
      }
      .tvs-royal-stage {
        padding: 4px 12px 18px;
      }
      .tvs-royal-podium-row {
        display: grid;
        grid-template-columns: 1fr 1.35fr 1fr;
        align-items: end;
        gap: 8px;
        margin: 6px auto 14px;
        max-width: 440px;
      }
      .tvs-royal-side-throne {
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        cursor: pointer;
      }
      .tvs-royal-throne-box {
        width: 68px;
        height: 72px;
        border-radius: 18px 18px 12px 12px;
        padding: 3px;
        background: linear-gradient(180deg, #fff7cc 0%, #dfb037 55%, #996708 100%);
        box-shadow: 0 6px 14px rgba(145, 102, 12, 0.22);
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .tvs-royal-throne-in {
        width: 100%;
        height: 100%;
        border-radius: 15px 15px 9px 9px;
        background: linear-gradient(180deg, #fffdf9 0%, #f7ebd0 100%);
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        color: #6d4a07;
        font-weight: 800;
        font-size: 9.5px;
        letter-spacing: 0.4px;
      }
      .tvs-royal-throne-in img {
        width: 36px;
        height: 36px;
        border-radius: 999px;
        object-fit: cover;
        border: 1.5px solid #d4a638;
        margin-bottom: 2px;
      }
      .tvs-royal-pill {
        margin-top: -6px;
        padding: 1px 8px;
        border-radius: 999px;
        background: linear-gradient(180deg, #fff9db, #e8ba43);
        border: 1px solid #b58010;
        color: #4f3504;
        font-size: 8.5px;
        font-weight: 800;
        letter-spacing: 0.5px;
      }
      .tvs-royal-sublabel {
        margin-top: 3px;
        font-size: 10px;
        font-weight: 700;
        color: #3d2b07;
        max-width: 84px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .tvs-royal-host-wrap {
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
      }
      .tvs-royal-host-ring {
        width: 98px;
        height: 98px;
        border-radius: 999px;
        padding: 6px;
        background: conic-gradient(#fff6c9, #dfb037, #8b5d07, #f7dc88, #fff6c9);
        box-shadow: 0 8px 24px rgba(154, 108, 12, 0.3), inset 0 1px 3px rgba(255,255,255,0.9);
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .tvs-royal-host-inner {
        width: 100%;
        height: 100%;
        border-radius: 999px;
        overflow: hidden;
        background: #fff9ea;
        border: 2px solid #fffdf6;
        display: flex;
        align-items: center;
        justify-content: center;
        font-weight: 800;
        font-size: 28px;
        color: #5c3e08;
      }
      .tvs-royal-host-inner img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
      .tvs-royal-host-tag {
        margin-top: -8px;
        padding: 2px 12px;
        border-radius: 999px;
        background: linear-gradient(180deg, #fffdf7, #f2dca0);
        border: 1.5px solid #c9962b;
        color: #533806;
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 0.7px;
      }
      .tvs-royal-host-name {
        margin-top: 4px;
        font-size: 12px;
        font-weight: 700;
        color: #3d2b07;
      }
      .tvs-royal-seats {
        display: grid;
        grid-template-columns: repeat(4, minmax(0, 1fr));
        gap: 10px 6px;
        margin-bottom: 12px;
        max-width: 440px;
        margin-left: auto;
        margin-right: auto;
      }
      .tvs-royal-seat {
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        cursor: pointer;
      }
      .tvs-royal-mic-crown {
        font-size: 11px;
        line-height: 1;
        margin-bottom: 2px;
      }
      .tvs-royal-pedestal {
        width: 48px;
        height: 48px;
        border-radius: 999px;
        padding: 3px;
        background: radial-gradient(circle at 35% 30%, #fff7cc 0%, #dfb037 58%, #966507 100%);
        box-shadow: 0 5px 12px rgba(145, 102, 12, 0.24), 0 0 0 2px rgba(255, 233, 156, 0.45);
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .tvs-royal-pedestal-in {
        width: 100%;
        height: 100%;
        border-radius: 999px;
        background: linear-gradient(180deg, #fffdf8 0%, #f6e7c1 100%);
        display: flex;
        align-items: center;
        justify-content: center;
        overflow: hidden;
        color: #7d5408;
        font-size: 13px;
        font-weight: 800;
      }
      .tvs-royal-pedestal-in img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
      .tvs-royal-seat-name {
        margin-top: 4px;
        font-size: 9.5px;
        font-weight: 800;
        color: #3a2907;
        max-width: 76px;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        letter-spacing: 0.2px;
      }
      .tvs-royal-chat-box {
        position: relative;
        margin: 6px auto 24px;
        max-width: 440px;
        padding: 12px 14px;
        border-radius: 16px;
        background: rgba(255, 255, 255, 0.88);
        border: 1.5px solid rgba(201, 150, 43, 0.55);
        box-shadow: inset 0 0 0 2px rgba(255, 248, 220, 0.85), 0 6px 20px rgba(154, 108, 12, 0.12);
        min-height: 102px;
        max-height: 185px;
        overflow-y: auto;
      }
      .tvs-royal-chat-line {
        font-size: 12.5px;
        line-height: 1.45;
        color: #2d2007;
        margin-bottom: 5px;
      }
      .tvs-royal-chat-line b {
        color: #6f4b06;
      }
      .tvs-room-gift-fab {
        position: fixed;
        right: 16px;
        bottom: 72px;
        z-index: 9985;
        display: inline-flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 2px;
        padding: 0;
        border: none;
        background: transparent;
        cursor: pointer;
        transition: transform 0.2s ease, filter 0.2s ease;
        filter: drop-shadow(0 8px 16px rgba(154, 108, 12, 0.35));
      }
      .tvs-room-gift-fab:hover {
        transform: translateY(-3px) scale(1.04);
        filter: drop-shadow(0 12px 22px rgba(212, 167, 44, 0.5));
      }
      .tvs-room-gift-fab .fab-box-svg {
        width: 54px;
        height: 48px;
        display: block;
      }
      .tvs-room-gift-fab .fab-pill {
        margin-top: -4px;
        padding: 2px 11px;
        border-radius: 999px;
        background: linear-gradient(180deg, #fffdf8 0%, #f7ebd0 100%);
        border: 1.5px solid #c9962b;
        box-shadow: 0 3px 10px rgba(120, 82, 8, 0.25), inset 0 1px 0 #ffffff;
        color: #5c3d04;
        font-size: 10px;
        font-weight: 800;
        letter-spacing: 0.9px;
        text-transform: uppercase;
        line-height: 1.25;
      }
      .tvs-royal-bottombar {
        position: fixed;
        left: 0;
        right: 0;
        bottom: 0;
        z-index: 9980;
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 8px 12px 12px;
        background: linear-gradient(180deg, rgba(252, 248, 236, 0.78) 0%, #f6efe0 100%);
        backdrop-filter: blur(12px);
        border-top: 1px solid rgba(201, 150, 43, 0.35);
      }
      .tvs-royal-icon-btn {
        width: 40px;
        height: 40px;
        border-radius: 999px;
        border: 1.5px solid #d4a638;
        background: linear-gradient(180deg, #fffdf8, #f3e2b3);
        color: #6b4806;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;
        flex-shrink: 0;
        box-shadow: 0 3px 10px rgba(145, 102, 12, 0.16);
      }
      .tvs-royal-input-wrap {
        flex: 1;
        min-width: 0;
        display: flex;
        align-items: center;
        gap: 6px;
        padding: 0 12px;
        height: 40px;
        border-radius: 999px;
        background: #fffdf8;
        border: 1.5px solid #d4a638;
        box-shadow: inset 0 1px 3px rgba(145, 102, 12, 0.1);
      }
      .tvs-royal-input-wrap input {
        flex: 1;
        min-width: 0;
        border: none;
        outline: none;
        background: transparent;
        color: #362506;
        font-size: 13px;
      }
      #gift-panel {
        position: fixed;
        left: 50%;
        bottom: 78px;
        transform: translateX(-50%);
        width: min(94vw, 520px);
        max-height: 72vh;
        overflow-y: auto;
        z-index: 9990;
        padding: 16px;
        background: rgba(14, 15, 20, 0.92) !important;
        backdrop-filter: blur(18px) saturate(140%);
        -webkit-backdrop-filter: blur(18px) saturate(140%);
        border: 1px solid rgba(245, 194, 43, 0.32) !important;
        box-shadow: 0 22px 55px rgba(0, 0, 0, 0.55) !important;
        border-radius: 18px;
        color: #f8fafc;
      }
      .tvs-gift-head {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        margin-bottom: 10px;
      }
      .tvs-gift-title {
        font-weight: 700;
        font-size: 16px;
        color: #fff;
      }
      .tvs-gift-close {
        background: transparent;
        border: 1px solid rgba(255, 255, 255, 0.14);
        color: #e2e8f0;
        border-radius: 10px;
        padding: 4px 10px;
        cursor: pointer;
      }
      .gift-tabs {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin-bottom: 12px;
      }
      .gift-tabs .tab-btn {
        background: rgba(255, 255, 255, 0.06);
        color: #e2e8f0;
        border: 1px solid rgba(255, 255, 255, 0.1);
        border-radius: 999px;
        padding: 5px 12px;
        font-size: 12px;
        cursor: pointer;
      }
      .gift-tabs .tab-btn.active {
        background: rgba(245, 194, 43, 0.18);
        border-color: #f5c22b;
        color: #f5c22b;
        font-weight: 700;
      }
      #gifts-grid {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 8px;
      }
      #gifts-grid .gift-card {
        position: relative;
        text-align: center;
        padding: 10px 8px;
        cursor: pointer;
        background: linear-gradient(160deg, rgba(24, 26, 33, 0.92), rgba(13, 14, 19, 0.96)) !important;
        border: 1px solid rgba(255, 255, 255, 0.09) !important;
        border-radius: 14px;
        transition: transform 0.2s ease, border-color 0.2s ease, box-shadow 0.2s ease;
        overflow: hidden;
      }
      #gifts-grid .gift-card:hover {
        transform: translateY(-2px);
        border-color: rgba(245, 194, 43, 0.45) !important;
        box-shadow: 0 10px 24px rgba(0, 0, 0, 0.35);
      }
      #gifts-grid .gift-card.selected {
        border-color: #f5c22b !important;
        background: linear-gradient(160deg, rgba(42, 34, 12, 0.95), rgba(16, 17, 22, 0.98)) !important;
        box-shadow: 0 0 0 1px rgba(245, 194, 43, 0.45), 0 12px 28px rgba(245, 194, 43, 0.18);
      }
      .gift-badge {
        font-size: 9px;
        letter-spacing: 0.6px;
        color: #cbd5e1;
        opacity: 0.85;
      }
      #gifts-grid .gift-icon-wrapper {
        position: relative;
        font-size: 28px;
        line-height: 1.15;
        padding: 6px 0 3px;
        filter: drop-shadow(0 6px 14px var(--gift-aura, rgba(245, 194, 43, 0.3)));
        transition: transform 0.25s ease;
      }
      #gifts-grid .gift-card:hover .gift-icon-wrapper,
      #gifts-grid .gift-card.selected .gift-icon-wrapper {
        transform: scale(1.12);
      }
      #gifts-grid .gift-name {
        font-size: 12px;
        font-weight: 600;
        color: #f8fafc;
      }
      #gifts-grid .gift-cost {
        font-size: 12px;
        color: #f5c22b;
        font-weight: 700;
        margin-top: 2px;
      }
      .tvs-gift-foot {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 10px;
        margin-top: 12px;
        padding-top: 10px;
        border-top: 1px solid rgba(255, 255, 255, 0.1);
      }
      .tvs-gift-send {
        background: linear-gradient(135deg, #f5c22b, #d99b00);
        color: #111;
        border: none;
        border-radius: 10px;
        padding: 8px 16px;
        font-weight: 700;
        cursor: pointer;
      }
      .gift-anim-overlay {
        position: fixed;
        inset: 0;
        pointer-events: none;
        z-index: 9999;
        display: flex;
        align-items: center;
        justify-content: center;
        background: radial-gradient(circle at center, rgba(10, 11, 15, 0.34) 0%, rgba(10, 11, 15, 0) 72%);
      }
      .gift-alert-anim {
        background: rgba(14, 15, 20, 0.9);
        backdrop-filter: blur(14px);
        -webkit-backdrop-filter: blur(14px);
        border: 1px solid rgba(245, 194, 43, 0.45);
        box-shadow: 0 18px 45px rgba(0, 0, 0, 0.5), 0 0 28px var(--gift-aura, rgba(245, 194, 43, 0.25));
        border-radius: 18px;
        padding: 16px 22px;
        color: #fff;
        display: flex;
        align-items: center;
        gap: 14px;
        animation: tvsGiftPopIn 0.28s ease-out;
      }
      .gift-pop-item {
        font-size: 36px;
        filter: drop-shadow(0 0 14px var(--gift-aura, rgba(245, 194, 43, 0.45)));
        animation: tvsGiftFloat 1.5s ease-in-out infinite;
      }
      .gift-highlight {
        color: #f5c22b;
        font-weight: 700;
      }
      @keyframes tvsGiftPopIn {
        from { opacity: 0; transform: scale(0.88) translateY(8px); }
        to { opacity: 1; transform: scale(1) translateY(0); }
      }
      @keyframes tvsGiftFloat {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-5px); }
      }
      @keyframes tvsSnowFall {
        0% { transform: translateY(-10vh) rotate(0deg); }
        100% { transform: translateY(105vh) rotate(360deg); }
      }
      .snowflake {
        position: fixed;
        top: -12px;
        width: 7px;
        height: 7px;
        border-radius: 999px;
        background: #e0f2fe;
        box-shadow: 0 0 8px rgba(186, 230, 253, 0.8);
        pointer-events: none;
        z-index: 9998;
        animation-name: tvsSnowFall;
        animation-timing-function: linear;
        animation-fill-mode: forwards;
      }
    `;
    document.head.appendChild(st);
  }

  const GOLD_GIFT_BOX_SVG = `
    <svg class="fab-box-svg" viewBox="0 0 64 56" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <linearGradient id="tvsGoldBody" x1="12" y1="22" x2="52" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#fff0a8"/>
          <stop offset="45%" stop-color="#e5b338"/>
          <stop offset="100%" stop-color="#9e6d09"/>
        </linearGradient>
        <linearGradient id="tvsGoldLid" x1="10" y1="14" x2="54" y2="26" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#fff6c4"/>
          <stop offset="50%" stop-color="#e8ba43"/>
          <stop offset="100%" stop-color="#a8760d"/>
        </linearGradient>
        <linearGradient id="tvsGoldBow" x1="18" y1="3" x2="46" y2="17" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#fff9db"/>
          <stop offset="55%" stop-color="#f0c349"/>
          <stop offset="100%" stop-color="#b58010"/>
        </linearGradient>
      </defs>
      <ellipse cx="32" cy="52" rx="18" ry="3.5" fill="rgba(130, 88, 10, 0.28)"/>
      <rect x="14" y="23" width="36" height="27" rx="5" fill="url(#tvsGoldBody)" stroke="#8f6106" stroke-width="1.2"/>
      <rect x="29" y="23" width="6" height="27" fill="#fff4b8" fill-opacity="0.75"/>
      <rect x="11" y="16" width="42" height="9" rx="4" fill="url(#tvsGoldLid)" stroke="#8f6106" stroke-width="1.2"/>
      <rect x="29" y="16" width="6" height="9" fill="#fff8d1" fill-opacity="0.85"/>
      <path d="M32 16C27 15 18 13 18 8.5C18 5.2 21.5 4 24.5 5.8C27.8 7.8 30.5 12.2 32 16Z" fill="url(#tvsGoldBow)" stroke="#966608" stroke-width="1.1"/>
      <path d="M32 16C37 15 46 13 46 8.5C46 5.2 42.5 4 39.5 5.8C36.2 7.8 33.5 12.2 32 16Z" fill="url(#tvsGoldBow)" stroke="#966608" stroke-width="1.1"/>
      <circle cx="32" cy="14.5" r="3.4" fill="#ffe680" stroke="#966608" stroke-width="1.1"/>
    </svg>
  `;

  const SEAT_LABELS = [
    "PLATINUM-1", "DIAMOND-2", "DIAMOND-3", "DIAMOND-4",
    "PLATINUM-5", "DIAMOND-6", "DIAMOND-7", "DIAMOND-8"
  ];

  function isInsideActiveRoomOrLive() {
    const path = (location.pathname || "").toLowerCase();
    const isRoomPage = path.includes("room.html") || path.includes("live.html");
    if (!isRoomPage) return false;
    const params = new URLSearchParams(location.search);
    const hasId = Boolean(params.get("id") || window.ROOM_ID || window.LIVE_ID);
    const hasRoomControls = Boolean(
      document.querySelector("[data-room-stage], #roomStage, #liveStage, .room-stage, .live-stage") ||
      [...document.querySelectorAll("button")].some(b => /^(speak|mute|end|leave|report)$/i.test((b.textContent || "").trim()))
    );
    return hasId || hasRoomControls;
  }

  function collectLiveRoomData() {
    const rawMembers =
      (Array.isArray(window.ROOM_USERS) && window.ROOM_USERS) ||
      (Array.isArray(window.roomMembers) && window.roomMembers) ||
      (Array.isArray(window.participants) && window.participants) ||
      [];

    const meObj = (typeof me !== "undefined" && me && me.username)
      ? {
          username: me.username,
          avatar_key: me.avatar_key || me.av || null,
          role: "host"
        }
      : null;

    const users = rawMembers
      .map(u => {
        if (typeof u === "string") return { username: u, avatar_key: null, role: "listener" };
        if (!u || typeof u !== "object") return null;
        const uname = u.username || u.name || u.user;
        if (!uname) return null;
        return {
          username: String(uname),
          avatar_key: u.avatar_key || u.av || u.avatar || null,
          role: u.role || (u.isHost ? "host" : "listener")
        };
      })
      .filter(Boolean);

    if (!users.length && meObj) {
      users.push(meObj);
    }

    const host = users.find(u => /host/i.test(u.role || "")) || users[0] || {
      username: (meObj && meObj.username) || "Host",
      avatar_key: meObj ? meObj.avatar_key : null,
      role: "host"
    };

    const coHosts = users.filter(u => /co-?host/i.test(u.role || ""));
    const others = users.filter(u => u !== host && !coHosts.includes(u));

    const leftCoHost = coHosts[0] || null;
    const rightCoHost = coHosts[1] || null;

    const seats = SEAT_LABELS.map((tierLabel, idx) => ({
      slot: idx + 1,
      tierLabel,
      user: others[idx] || null
    }));

    const countVal =
      window.ROOM_COUNT ||
      window.roomCount ||
      (users.length ? String(users.length) : "1");

    const titleVal =
      window.ROOM_TITLE ||
      window.roomTitle ||
      document.title ||
      "ROYAL ROOM";

    return { title: titleVal, host, leftCoHost, rightCoHost, seats, count: countVal };
  }

  function renderSideThrone(roleTitle, userObj, slotKey) {
    const occupied = Boolean(userObj && userObj.username);
    const uname = occupied ? userObj.username : "";
    const avHtml = occupied
      ? (userObj.avatar_key
          ? `<img src="${API}/img/${esc(userObj.avatar_key)}" alt="${esc(uname)}">`
          : `<span>${esc(uname[0].toUpperCase())}</span>`)
      : `<span>👑</span>`;
    const subText = occupied ? `@${esc(uname)}` : "VIP";
    return `
      <div class="tvs-royal-side-throne" data-throne="${esc(slotKey)}" onclick="if(typeof window.onRoyalSeatClick==='function')window.onRoyalSeatClick('${esc(slotKey)}', ${occupied ? `'${esc(uname)}'` : "null"})">
        <div class="tvs-royal-throne-box">
          <div class="tvs-royal-throne-in">${avHtml}<span>${esc(roleTitle)}</span></div>
        </div>
        <span class="tvs-royal-pill">VIP</span>
        <div class="tvs-royal-sublabel">${subText}</div>
      </div>
    `;
  }

  function renderRoyalRoomShell() {
    removeStrayGiftFabs();

    if (!isInsideActiveRoomOrLive()) {
      document.body.classList.remove("tvs-royal-room-active");
      const shell = document.getElementById("tvsRoyalRoomShell");
      if (shell) shell.remove();
      const bbar = document.getElementById("tvsRoyalBottomBar");
      if (bbar) bbar.remove();
      const fab = document.getElementById("tvsRoomGiftFab");
      if (fab) fab.remove();
      const panel = document.getElementById("gift-panel");
      if (panel) panel.classList.add("hidden");
      return;
    }

    document.body.classList.add("tvs-royal-room-active");

    let shell = document.getElementById("tvsRoyalRoomShell");
    if (!shell) {
      shell = document.createElement("div");
      shell.id = "tvsRoyalRoomShell";
      document.body.prepend(shell);
    }

    const data = collectLiveRoomData();
    const hostInitial = (data.host.username || "?")[0].toUpperCase();
    const hostAvatarHtml = data.host.avatar_key
      ? `<img src="${API}/img/${esc(data.host.avatar_key)}" alt="${esc(data.host.username)}">`
      : esc(hostInitial);

    const seatsHtml = data.seats
      .map(s => {
        const occupied = Boolean(s.user && s.user.username);
        const uname = occupied ? s.user.username : "";
        const avHtml = occupied
          ? (s.user.avatar_key
              ? `<img src="${API}/img/${esc(s.user.avatar_key)}" alt="${esc(uname)}">`
              : `<span>${esc(uname[0].toUpperCase())}</span>`)
          : `<span>🎙</span>`;
        const subLine = occupied ? `@${esc(uname)}` : esc(s.tierLabel);
        return `
          <div class="tvs-royal-seat" data-seat="${s.slot}" onclick="if(typeof window.onRoyalSeatClick==='function')window.onRoyalSeatClick(${s.slot}, ${occupied ? `'${esc(uname)}'` : "null"})">
            <div class="tvs-royal-mic-crown">👑</div>
            <div class="tvs-royal-pedestal">
              <div class="tvs-royal-pedestal-in">${avHtml}</div>
            </div>
            <div class="tvs-royal-seat-name">${subLine}</div>
          </div>
        `;
      })
      .join("");

    shell.innerHTML = `
      <div class="tvs-royal-topbar">
        <span style="width:34px"></span>
        <div class="tvs-royal-head-center">
          <div class="tvs-royal-title">${esc(data.title)}</div>
          <div class="tvs-royal-count">🎧 ${esc(String(data.count))}</div>
        </div>
        <button type="button" class="tvs-royal-close" aria-label="Exit Room" onclick="history.back()">✕</button>
      </div>
      <div class="tvs-royal-stage">
        <div class="tvs-royal-podium-row">
          ${renderSideThrone("CO-HOST", data.leftCoHost, "cohost-1")}
          <div class="tvs-royal-host-wrap">
            <div class="tvs-royal-host-ring">
              <div class="tvs-royal-host-inner">${hostAvatarHtml}</div>
            </div>
            <span class="tvs-royal-host-tag">HOST</span>
            <div class="tvs-royal-host-name">@${esc(data.host.username)}</div>
          </div>
          ${renderSideThrone("CO-HOST", data.rightCoHost, "cohost-2")}
        </div>
        <div class="tvs-royal-seats">${seatsHtml}</div>
        <div class="tvs-royal-chat-box" id="tvsRoyalChatFeed">
          <div class="tvs-royal-chat-line"><b>Room:</b> Welcome to @${esc(data.host.username)}'s room.</div>
        </div>
      </div>
    `;

    let fab = document.getElementById("tvsRoomGiftFab");
    if (!fab) {
      fab = document.createElement("button");
      fab.id = "tvsRoomGiftFab";
      fab.type = "button";
      fab.className = "tvs-room-gift-fab";
      fab.setAttribute("aria-label", "Send Gift");
      fab.innerHTML = `${GOLD_GIFT_BOX_SVG}<span class="fab-pill">GIFT</span>`;
      fab.onclick = () => window.toggleGiftPanel();
      document.body.appendChild(fab);
    }

    let bbar = document.getElementById("tvsRoyalBottomBar");
    if (!bbar) {
      bbar = document.createElement("div");
      bbar.id = "tvsRoyalBottomBar";
      bbar.className = "tvs-royal-bottombar";
      bbar.innerHTML = `
        <button type="button" class="tvs-royal-icon-btn" id="tvsRoyalMicBtn" aria-label="Mic" onclick="if(typeof window.toggleRoomMic==='function')window.toggleRoomMic()">🎙</button>
        <button type="button" class="tvs-royal-icon-btn" id="tvsRoyalSpkBtn" aria-label="Speaker" onclick="if(typeof window.toggleRoomSpeaker==='function')window.toggleRoomSpeaker()">🔊</button>
        <div class="tvs-royal-input-wrap">
          <input type="text" id="tvsRoyalChatInput" placeholder="Tap to chat..." autocomplete="off">
          <button type="button" id="tvsRoyalSendBtn" style="border:none;background:transparent;color:#8a5c07;font-weight:800;cursor:pointer">➤</button>
        </div>
      `;
      document.body.appendChild(bbar);

      const sendFn = () => {
        const inp = document.getElementById("tvsRoyalChatInput");
        const feed = document.getElementById("tvsRoyalChatFeed");
        if (!inp || !feed) return;
        const txt = inp.value.trim();
        if (!txt) return;
        const sender = (typeof me !== "undefined" && me && me.username) ? me.username : "Member";
        const line = document.createElement("div");
        line.className = "tvs-royal-chat-line";
        line.innerHTML = `<b>@${esc(sender)}:</b> ${esc(txt)}`;
        feed.appendChild(line);
        feed.scrollTop = feed.scrollHeight;
        inp.value = "";
        if (typeof window.onRoyalRoomMessage === "function") {
          window.onRoyalRoomMessage(txt);
        }
      };

      const sendBtn = document.getElementById("tvsRoyalSendBtn");
      const chatInp = document.getElementById("tvsRoyalChatInput");
      if (sendBtn) sendBtn.onclick = sendFn;
      if (chatInp) {
        chatInp.addEventListener("keydown", e => {
          if (e.key === "Enter") {
            e.preventDefault();
            sendFn();
          }
        });
      }
    }
  }

  window.appendRoyalRoomActivity = function (actorName, text) {
    const feed = document.getElementById("tvsRoyalChatFeed");
    if (!feed) return;
    const line = document.createElement("div");
    line.className = "tvs-royal-chat-line";
    line.innerHTML = `<b>@${esc(actorName || "Member")}:</b> ${esc(text || "")}`;
    feed.appendChild(line);
    feed.scrollTop = feed.scrollHeight;
  };

  window.refreshRoyalRoomUsers = renderRoyalRoomShell;

  function ensureGiftPanel() {
    let panel = document.getElementById("gift-panel");
    if (panel) return panel;
    panel = document.createElement("div");
    panel.id = "gift-panel";
    panel.className = "hidden";
    panel.innerHTML = `
      <div class="tvs-gift-head">
        <span class="tvs-gift-title">Send a Gift</span>
        <button type="button" class="tvs-gift-close" onclick="toggleGiftPanel()">✕</button>
      </div>
      <div class="gift-tabs">
        <button type="button" class="tab-btn active" onclick="filterGifts('all')">All</button>
        <button type="button" class="tab-btn" onclick="filterGifts('vip')">VIP & Crowns</button>
        <button type="button" class="tab-btn" onclick="filterGifts('luxury')">Luxury</button>
        <button type="button" class="tab-btn" onclick="filterGifts('snow')">Snow & Winter</button>
      </div>
      <div id="gifts-grid"></div>
      <div class="tvs-gift-foot">
        <div style="font-size:13px;color:#e2e8f0">🪙 <span id="user-coins-balance">0</span> Coins</div>
        <button type="button" class="tvs-gift-send" onclick="sendSelectedGift()">Send Gift</button>
      </div>
    `;
    document.body.appendChild(panel);
    return panel;
  }

  window.toggleGiftPanel = function () {
    const panel = ensureGiftPanel();
    panel.classList.toggle("hidden");
    if (!panel.classList.contains("hidden")) {
      const balEl = document.getElementById("user-coins-balance");
      if (balEl && typeof me !== "undefined" && me && typeof me.coins === "number") {
        balEl.textContent = me.coins.toLocaleString();
      }
      window.renderGifts(currentGiftCategory);
    }
  };

  window.filterGifts = function (category) {
    currentGiftCategory = category;
    document.querySelectorAll(".gift-tabs .tab-btn").forEach(btn => {
      const match = btn.getAttribute("onclick")?.includes(`'${category}'`);
      btn.classList.toggle("active", Boolean(match));
    });
    window.renderGifts(category);
  };

  window.renderGifts = function (category = "all") {
    const grid = document.getElementById("gifts-grid");
    if (!grid) return;
    grid.innerHTML = "";
    const list = category === "all" ? TINVIN_GIFTS : TINVIN_GIFTS.filter(g => g.category === category);
    list.forEach(gift => {
      const card = document.createElement("div");
      card.className = `gift-card ${selectedGiftId === gift.id ? "selected" : ""}`;
      card.style.setProperty("--gift-aura", gift.aura || "rgba(245, 194, 43, 0.35)");
      card.onclick = () => {
        selectedGiftId = gift.id;
        window.renderGifts(currentGiftCategory);
      };
      card.innerHTML = `
        <div class="gift-badge">${esc(gift.category.toUpperCase())}</div>
        <div class="gift-icon-wrapper">${gift.icon}</div>
        <div class="gift-name">${esc(gift.name)}</div>
        <div class="gift-cost">🪙 ${gift.cost.toLocaleString()}</div>
      `;
      grid.appendChild(card);
    });
  };

  window.sendSelectedGift = async function () {
    if (!selectedGiftId) {
      alert("Please select a gift first.");
      return;
    }
    const gift = TINVIN_GIFTS.find(g => g.id === selectedGiftId);
    if (!gift) return;
    try {
      const roomOrLiveId =
        window.ROOM_ID ||
        window.LIVE_ID ||
        new URLSearchParams(window.location.search).get("id") ||
        "default";
      const data = await api("/api/gifts/send", {
        method: "POST",
        body: JSON.stringify({ giftId: gift.id, roomId: roomOrLiveId, cost: gift.cost })
      });
      if (data && data.success) {
        if (typeof data.newBalance === "number") {
          if (typeof me !== "undefined" && me) me.coins = data.newBalance;
          const balEl = document.getElementById("user-coins-balance");
          if (balEl) balEl.textContent = data.newBalance.toLocaleString();
        }
        const senderName = (typeof me !== "undefined" && me && me.username) ? me.username : "Member";
        window.appendRoyalRoomActivity(senderName, `sent ${gift.name}`);
        window.showGiftAnimation(gift);
        window.toggleGiftPanel();
      } else {
        alert((data && data.error) || "Could not send gift or insufficient coins.");
      }
    } catch (err) {
      alert((err && err.message) || "Could not send gift or insufficient coins.");
    }
  };

  window.showGiftAnimation = function (gift) {
    const container =
      document.getElementById("gift-animation-container") ||
      (() => {
        const el = document.createElement("div");
        el.id = "gift-animation-container";
        el.className = "gift-anim-overlay";
        document.body.appendChild(el);
        return el;
      })();
    const alertEl = document.createElement("div");
    alertEl.className = "gift-alert-anim";
    alertEl.style.setProperty("--gift-aura", gift.aura || "rgba(245, 194, 43, 0.35)");
    alertEl.innerHTML = `
      <div class="gift-box-stage">
        <div class="gift-box-glow"></div>
        <div class="gift-box-lid"></div>
        <div class="gift-pop-item">${gift.icon}</div>
        <div class="gift-box-base"></div>
      </div>
      <div class="gift-alert-content">
        Sent <span class="gift-highlight">${esc(gift.name)}</span>!
      </div>
    `;
    container.appendChild(alertEl);
    const stage = alertEl.querySelector(".gift-box-stage");
    requestAnimationFrame(() => set