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
    if(m)m.content=dark?"#000000":"#ffffff";
  }catch{}
}
applyTheme();
try{if(window.matchMedia)matchMedia("(prefers-color-scheme: dark)").addEventListener("change",applyTheme)}catch{}

const API="https://tinvin-social-api.aslan89aslan1.workers.dev";
let token=safeGet("tvs_token")||"",me=null,mode="login",__navSeq=0;
const $=id=>document.getElementById(id);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
// TinVin's own verified mark: a seal with 16 small teeth (other apps use 8 or 12)
const BADGE={1:"#35a6e6",2:"#eeb003",3:"#ee5c9b"};
const badgeIcon=(v,sz=17)=>BADGE[v]?` <svg viewBox="0 0 100 100" width="${sz}" height="${sz}" style="vertical-align:middle"><path fill="${BADGE[v]}" d="M98.0 50.0L98.0 50.9L97.8 51.9L97.6 52.8L97.3 53.7L96.8 54.6L96.3 55.5L95.7 56.3L95.0 57.1L94.1 57.9L92.6 58.5L93.7 59.6L94.3 60.6L94.7 61.7L94.9 62.7L95.0 63.7L95.1 64.6L95.0 65.6L94.9 66.6L94.7 67.5L94.3 68.4L93.9 69.2L93.5 70.0L92.9 70.8L92.2 71.5L91.5 72.2L90.7 72.8L89.8 73.3L88.8 73.8L87.7 74.1L86.1 74.1L86.7 75.6L86.8 76.8L86.8 77.9L86.6 78.9L86.4 79.9L86.0 80.8L85.6 81.7L85.1 82.5L84.6 83.2L83.9 83.9L83.2 84.6L82.5 85.1L81.7 85.6L80.8 86.0L79.9 86.4L78.9 86.6L77.9 86.8L76.8 86.8L75.6 86.7L74.1 86.1L74.1 87.7L73.8 88.8L73.3 89.8L72.8 90.7L72.2 91.5L71.5 92.2L70.8 92.9L70.0 93.5L69.2 93.9L68.4 94.3L67.5 94.7L66.6 94.9L65.6 95.0L64.6 95.1L63.7 95.0L62.7 94.9L61.7 94.7L60.6 94.3L59.6 93.7L58.5 92.6L57.9 94.1L57.1 95.0L56.3 95.7L55.5 96.3L54.6 96.8L53.7 97.3L52.8 97.6L51.9 97.8L50.9 98.0L50.0 98.0L49.1 98.0L48.1 97.8L47.2 97.6L46.3 97.3L45.4 96.8L44.5 96.3L43.7 95.7L42.9 95.0L42.1 94.1L41.5 92.6L40.4 93.7L39.4 94.3L38.3 94.7L37.3 94.9L36.3 95.0L35.4 95.1L34.4 95.0L33.4 94.9L32.5 94.7L31.6 94.3L30.8 93.9L30.0 93.5L29.2 92.9L28.5 92.2L27.8 91.5L27.2 90.7L26.7 89.8L26.2 88.8L25.9 87.7L25.9 86.1L24.4 86.7L23.2 86.8L22.1 86.8L21.1 86.6L20.1 86.4L19.2 86.0L18.3 85.6L17.5 85.1L16.8 84.6L16.1 83.9L15.4 83.2L14.9 82.5L14.4 81.7L14.0 80.8L13.6 79.9L13.4 78.9L13.2 77.9L13.2 76.8L13.3 75.6L13.9 74.1L12.3 74.1L11.2 73.8L10.2 73.3L9.3 72.8L8.5 72.2L7.8 71.5L7.1 70.8L6.5 70.0L6.1 69.2L5.7 68.4L5.3 67.5L5.1 66.6L5.0 65.6L4.9 64.6L5.0 63.7L5.1 62.7L5.3 61.7L5.7 60.6L6.3 59.6L7.4 58.5L5.9 57.9L5.0 57.1L4.3 56.3L3.7 55.5L3.2 54.6L2.7 53.7L2.4 52.8L2.2 51.9L2.0 50.9L2.0 50.0L2.0 49.1L2.2 48.1L2.4 47.2L2.7 46.3L3.2 45.4L3.7 44.5L4.3 43.7L5.0 42.9L5.9 42.1L7.4 41.5L6.3 40.4L5.7 39.4L5.3 38.3L5.1 37.3L5.0 36.3L4.9 35.4L5.0 34.4L5.1 33.4L5.3 32.5L5.7 31.6L6.1 30.8L6.5 30.0L7.1 29.2L7.8 28.5L8.5 27.8L9.3 27.2L10.2 26.7L11.2 26.2L12.3 25.9L13.9 25.9L13.3 24.4L13.2 23.2L13.2 22.1L13.4 21.1L13.6 20.1L14.0 19.2L14.4 18.3L14.9 17.5L15.4 16.8L16.1 16.1L16.8 15.4L17.5 14.9L18.3 14.4L19.2 14.0L20.1 13.6L21.1 13.4L22.1 13.2L23.2 13.2L24.4 13.3L25.9 13.9L25.9 12.3L26.2 11.2L26.7 10.2L27.2 9.3L27.8 8.5L28.5 7.8L29.2 7.1L30.0 6.5L30.8 6.1L31.6 5.7L32.5 5.3L33.4 5.1L34.4 5.0L35.4 4.9L36.3 5.0L37.3 5.1L38.3 5.3L39.4 5.7L40.4 6.3L41.5 7.4L42.1 5.9L42.9 5.0L43.7 4.3L44.5 3.7L45.4 3.2L46.3 2.7L47.2 2.4L48.1 2.2L49.1 2.0L50.0 2.0L50.9 2.0L51.9 2.2L52.8 2.4L53.7 2.7L54.6 3.2L55.5 3.7L56.3 4.3L57.1 5.0L57.9 5.9L58.5 7.4L59.6 6.3L60.6 5.7L61.7 5.3L62.7 5.1L63.7 5.0L64.6 4.9L65.6 5.0L66.6 5.1L67.5 5.3L68.4 5.7L69.2 6.1L70.0 6.5L70.8 7.1L71.5 7.8L72.2 8.5L72.8 9.3L73.3 10.2L73.8 11.2L74.1 12.3L74.1 13.9L75.6 13.3L76.8 13.2L77.9 13.2L78.9 13.4L79.9 13.6L80.8 14.0L81.7 14.4L82.5 14.9L83.2 15.4L83.9 16.1L84.6 16.8L85.1 17.5L85.6 18.3L86.0 19.2L86.4 20.1L86.6 21.1L86.8 22.1L86.8 23.2L86.7 24.4L86.1 25.9L87.7 25.9L88.8 26.2L89.8 26.7L90.7 27.2L91.5 27.8L92.2 28.5L92.9 29.2L93.5 30.0L93.9 30.8L94.3 31.6L94.7 32.5L94.9 33.4L95.0 34.4L95.1 35.4L95.0 36.3L94.9 37.3L94.7 38.3L94.3 39.4L93.7 40.4L92.6 41.5L94.1 42.1L95.0 42.9L95.7 43.7L96.3 44.5L96.8 45.4L97.3 46.3L97.6 47.2L97.8 48.1L98.0 49.1Z"/><path d="M31.3 50.5L43.3 62.5L68.7 36.6" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>`:"";
const vb=v=>badgeIcon(v,17);
// a small gold cup after the names of last week's champions (the list comes from extras.js)
const champMark=u=>window.tvsChamps&&Object.prototype.hasOwnProperty.call(window.tvsChamps,u)?'<svg class="champ" viewBox="0 0 24 24" width="16" height="16" style="vertical-align:-3px;margin-inline-start:3px;flex:0 0 auto;filter:drop-shadow(0 0 3px rgba(230,196,110,.8))" role="img" aria-label="Champion"><path fill="#f0c75e" d="M7 3h10v2h4v2a5 5 0 0 1-4.3 5A5 5 0 0 1 13 15.9V18h3v3H8v-3h3v-2.1A5 5 0 0 1 7.3 12 5 5 0 0 1 3 7V5h4zm-2 4a3 3 0 0 0 2 2.8V7zm14 0h-2v2.8A3 3 0 0 0 19 7z"/></svg>':"";
const nm=(u,v)=>`<span class="${v==2?"gold":""}" dir="ltr">@${esc(u)}</span>${vb(v)}${champMark(u)}`; // dir=ltr: "@name" stays right in Arabic/Kurdish
// "5s ago", "3m ago", "2h ago", "4d ago", "1w ago", "2mo ago", "1y ago"
const agoLong=t=>{const s=Math.max(0,Math.floor(Date.now()/1000)-t);
  return s<5?"just now":s<60?s+"s ago":s<3600?Math.floor(s/60)+"m ago":s<86400?Math.floor(s/3600)+"h ago":s<604800?Math.floor(s/86400)+"d ago":s<2592000?Math.floor(s/604800)+"w ago":s<31536000?Math.floor(s/2592000)+"mo ago":Math.floor(s/31536000)+"y ago"};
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

// Privacy is stored on the server (users.is_private). Only your own setting is known here.
function getProfilePrivacy(userId){
  if(me&&(!userId||String(userId)===String(me.id)))return me.is_private?"private":"public";
  return "public";
}
async function setProfilePrivacy(val){
  const v=val==="private"?"private":"public";
  try{
    const r=await post("/api/privacy",{privacy:v});
    if(me)me.is_private=r&&r.is_private?1:0;
  }catch(e){toast(e.message||"Could not change privacy");return}
  toast(v==="private"?"Profile is now Private":"Profile is now Public");
}

function getSharedPosts(){try{return JSON.parse(safeGet("tvs_wposts")||"[]").filter(x=>!(x&&x.is_ad))}catch{return[]}}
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
  if(opt.method&&opt.method!=="GET")window.__profC={}; // something changed: profiles are read fresh again
  const h={...(opt.headers||{})};
  if(!(opt.raw))h["Content-Type"]="application/json";
  if(token)h.Authorization="Bearer "+token;
  const r=await fetch(API+path,{...opt,headers:h});
  const d=await r.json().catch(()=>({}));
  if(!r.ok){if(r.status===401&&token){if(window.TVAcc)TVAcc.expire(token);logout(true)}const err=new Error(d.error||"Request failed.");err.need_code=!!d.need_code;throw err}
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
// a TinVin bar at the top when the internet goes away (and a short "Back online")
(function(){
  let bar=null,tm=null;
  const show=(on)=>{
    if(!bar){bar=document.createElement("div");bar.id="netBar";bar.setAttribute("role","status");
      bar.style.cssText="position:fixed;left:50%;top:calc(env(safe-area-inset-top,0px) + 10px);transform:translateX(-50%);z-index:9998;padding:9px 16px;border-radius:999px;font:700 13.5px system-ui,-apple-system,sans-serif;box-shadow:0 8px 24px rgba(0,0,0,.45);transition:opacity .3s;pointer-events:none;white-space:nowrap";
      document.body.appendChild(bar)}
    clearTimeout(tm);bar.style.opacity="1";
    if(on){bar.textContent="✓ Back online";bar.style.background="#14532d";bar.style.color="#dcfce7";tm=setTimeout(()=>{bar.style.opacity="0"},2200)}
    else{bar.textContent="⚠ No internet connection";bar.style.background="#3f1d0b";bar.style.color="#fde68a"}
  };
  window.addEventListener("offline",()=>show(false));
  window.addEventListener("online",()=>show(true));
  if(navigator.onLine===false)document.addEventListener("DOMContentLoaded",()=>show(false));
})();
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
// Resolves to false when the person closed the phone's share menu without sharing.
async function shareIt(text,url){
  try{if(navigator.share){await navigator.share({title:"TinVin Social",text,url});return true}}
  catch(e){if(e&&e.name==="AbortError")return false}
  if(await copyText(url)){alert("Link copied");return true}
  showLink(url);
  return true;
}
// Count a share of a post. to = the person it was sent to, 0 = shared outside TinVin.
// onCount gets the new number. An older server has no share counts: then nothing changes.
async function countShare(p,to,onCount){
  try{
    const r=await post("/api/post/"+encodeURIComponent(p.id)+"/share",{to});
    if(r&&r.shares!=null){p.shares=r.shares;if(onCount)onCount()}
  }catch{}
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
// Share something to people inside TinVin (as a chat message), or outside the app (WhatsApp, Messages...).
// opt: {head, preview, note, outText, outUrl, onShared}
function sharePostToUserSheet(p,onCount){
  const previewText=p.text?p.text.slice(0,90):"Post by @"+p.username;
  const url="https://social.tin-vin.com/#post="+p.id;
  return shareToPeopleSheet({
    head:"Share post to someone in TinVin",
    preview:"@"+p.username+": "+previewText,
    note:`Shared post from @${p.username}: ${p.text?p.text.slice(0,140):"[Photo]"}\n${url}`,
    outText:"@"+p.username+" on TinVin Social",outUrl:url,
    onShared:to=>countShare(p,to,onCount)
  });
}
function shareProfileSheet(username,url){
  return shareToPeopleSheet({
    head:"Share this profile",
    preview:"@"+username,
    note:`Check out @${username} on TinVin Social\n${url}`,
    outText:"@"+username+" on TinVin Social",outUrl:url
  });
}
async function shareToPeopleSheet(opt){
  const s=$("sheet");if(!s)return;
  s.classList.remove("hidden");
  s.innerHTML=`<div>
    <b style="font-size:16px">${esc(opt.head)}</b>
    <div class="mut" style="margin:4px 0 8px">${esc(opt.preview||"")}</div>
    <input id="shSearch" placeholder="Type a username to send..." autocomplete="off">
    <div id="shList" class="mut" style="max-height:220px;overflow-y:auto;margin:6px 0">Loading people...</div>
    <div class="err" id="shErr"></div>
    <button id="shOut" type="button" class="btn" style="margin-bottom:6px">More ways to share…</button>
    <button id="shClose">Cancel</button>
  </div>`;
  if($("shOut"))$("shOut").onclick=()=>{s.classList.add("hidden");shareIt(opt.outText,opt.outUrl).then(ok=>{if(ok&&opt.onShared)opt.onShared(0)})};
  s.onclick=e=>{if(e.target===s)s.classList.add("hidden")};
  if($("shClose"))$("shClose").onclick=()=>s.classList.add("hidden");

  let targets=[];
  try{targets=await fetchShareTargets()}catch{}

  const sendTo=async(targetUser)=>{
    if($("shErr"))$("shErr").textContent="";
    const btns=s.querySelectorAll("[data-send-u]");
    btns.forEach(b=>b.disabled=true);
    const note=opt.note;
    try{
      await post("/api/message/"+encodeURIComponent(targetUser.id),{text:note});
      s.classList.add("hidden");
      toast("Sent to @"+targetUser.username);
      if(opt.onShared)opt.onShared(targetUser.id);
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

// people who won the gold frame (by inviting friends): their pictures get a gold ring
window.tvsGold=new Set();
try{window.tvsGold=new Set(JSON.parse(localStorage.getItem("tvs_gold")||"[]"))}catch{}
async function loadGold(){
  try{const r=await api("/api/goldframes");window.tvsGold=new Set(r.names);safeSet("tvs_gold",JSON.stringify(r.names))}catch{}
}
const av=(name,key,sz=40,extra="")=>`<span class="avw${window.tvsGold.has(name)?" gfr":""}" style="width:${sz}px;height:${sz}px;font-size:${Math.round(sz*.42)}px" ${extra}>${key?`<img src="${API}/img/${esc(key)}" alt="" loading="lazy" draggable="false">`:esc((name||"?")[0].toUpperCase())}</span>`;
const IC2={pin:'<path d="M12 21.5s-7-6.3-7-11.7a7 7 0 0 1 14 0c0 5.4-7 11.7-7 11.7z"/><circle cx="12" cy="9.6" r="2.6"/>',phone:'<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',video:'<rect x="3" y="6" width="13" height="12" rx="3"/><path d="M16 10l5-3v10l-5-3z"/>',mic:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',img:'<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M4 18l5-5 4 4 3-3 4 4"/>',cam:'<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',send:'<path d="M4 12l16-8-6 16-3-7z"/>',back:'<path d="M15 5l-7 7 7 7"/>',heart:'<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',chat:'<path d="M4 5h16v11H9l-5 4z"/>',share:'<path d="M14 4l7 7-7 7M21 11H9a5 5 0 0 0-5 5v3"/>'};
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
  ${p.text?`<p>${esc(p.text)}</p>`:""}${p.image_key&&!TVM.rich(p)?`<img loading="lazy" src="${API}/img/${esc(p.image_key)}" alt="">`:""}
  <div class="row" style="gap:10px"><button class="act" data-l aria-label="Like">${ic2("heart",20,p.liked?"currentColor":"none")}${p.likes||0}</button><button class="act" data-c aria-label="Comments">${ic2("chat",20)}${p.comments||0}</button><button class="act" data-s aria-label="Share">${ic2("share",20)}${p.shares||""}</button></div>
  <div class="cm hidden"></div>`;
  if(TVM.rich(p))d.insertBefore(TVM.view(TVM.items(p),API,{card:true}),d.children[d.children.length-2]);
  d.querySelectorAll(".u").forEach(x=>x.onclick=()=>go("user",p.username));
  d.querySelector("[data-l]").onclick=async()=>{
    p.liked=!p.liked;
    p.likes=Math.max(0,(p.likes||0)+(p.liked?1:-1));
    const btn=d.querySelector("[data-l]");
    if(btn)btn.innerHTML=`${ic2("heart",20,p.liked?"currentColor":"none")}${p.likes}`;
    try{await post("/api/like/"+p.id)}catch{}
  };
  d.querySelector("[data-s]").onclick=()=>sharePostToUserSheet(p,()=>{
    const btn=d.querySelector("[data-s]");if(btn)btn.innerHTML=`${ic2("share",20)}${p.shares||""}`;
  });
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
  el.innerHTML=`${p.image_key?`<img loading="lazy" src="${API}/img/${esc(p.image_key)}" alt="">`:`<div class="ptxt">${esc((p.text||"Post").slice(0,95))}</div>`}${TVM.mark(p)}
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
  }).replace(/(^|[\s(>])#([\p{L}\p{N}_]{1,40})/gu,(m,prefix,tag)=>`${prefix}<span class="tag" data-ht="${tag}" style="color:#eeb003;font-weight:600;cursor:pointer">#${tag}</span>`);
}
// Tap a #hashtag anywhere: open World with only the posts of that hashtag
function openTag(tag){
  tag=String(tag||"").replace(/^#/,"").toLowerCase();if(!tag)return;
  document.querySelectorAll(".sv,.svw,.ads-sv").forEach(x=>x.remove());const sh=$("sheet");if(sh)sh.classList.add("hidden");
  if(typeof wState!=="undefined"){wState.mode="all";wState.coords=null;wState.f={tag}}
  go("world",undefined,"fresh");
}
document.addEventListener("click",e=>{const t=e.target.closest&&e.target.closest("[data-ht]");if(!t)return;e.preventDefault();e.stopPropagation();openTag(t.dataset.ht)},true);

async function deleteCommentItem(commentId,postId){
  const d=await api("/api/comments/"+encodeURIComponent(commentId),{method:"DELETE"});
  return {ok:true,server:true,data:d};
}

// Like and Reply under a comment. The server sends "likes" only when it knows them: an older server gets no buttons.
const CM_GIFT='<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 11h16v10H4zM3 7h18v4H3zM12 7v14M12 7C9 7 7 5.5 8 4s4 0 4 3c0-3 3-4.500 4-3s-1 3-4 3z"/></svg>';
const CM_HEART='<svg viewBox="0 0 24 24" width="17" height="17" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 21.1c-.3 0-.6-.1-.8-.3C7 17.5 2.4 13.8 2.4 9.1c0-3 2.4-5.3 5.3-5.3 1.8 0 3.3.9 4.3 2.3 1-1.4 2.5-2.3 4.3-2.3 2.9 0 5.3 2.3 5.3 5.3 0 4.7-4.6 8.4-8.8 11.7-.2.2-.5.3-.8.3z"/></svg>';
(function(){
  const st=document.createElement("style");
  st.textContent=`
  .cm-acts{display:flex;align-items:center;gap:16px;margin-top:3px}
  .cm-acts button,.cm-to button{display:inline-flex;align-items:center;gap:5px;width:auto;min-height:32px;margin:0;padding:4px 2px;background:none;border:0;color:var(--mut);font-size:12.5px;font-weight:700;cursor:pointer;-webkit-tap-highlight-color:transparent}
  .cm-like svg{fill:none;stroke:currentColor}
  .cm-like.on{color:#eeb003!important}
  .cm-like.on svg{fill:currentColor}
  .cm-like span:empty{display:none}
  .cm-like{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}
  .cm-like i{font-style:normal;font-size:14px;letter-spacing:1px}
  .cm-acts .cm-like.rx{gap:6px;min-height:28px;padding:2px 10px;border:1px solid var(--line,#2a2a32);border-radius:999px}
  .cm-acts .cm-like.rx.on{border-color:#eeb003;background:rgba(238,176,3,.14)}
  .cm-pick{position:fixed;z-index:10000;display:flex;gap:2px;box-sizing:border-box;width:min(340px,calc(100vw - 16px));padding:6px 8px;border-radius:999px;background:#202024;border:1px solid #8a7124;box-shadow:0 8px 24px rgba(0,0,0,.6);direction:ltr}
  .cm-pick button{flex:1;min-width:0;height:40px;padding:0;margin:0;border:0;border-radius:999px;background:none;font-size:25px;line-height:40px;cursor:pointer}
  .cm-pick button.on{background:rgba(238,176,3,.25)}
  .cm-row.cm-reply{margin-inline-start:26px}
  .cm-to{display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;padding-inline:14px 6px;border-radius:10px;background:rgba(212,175,55,.12);font-size:13px}
  .cm-to.hidden{display:none}
  .cm-to button{min-width:36px;justify-content:center;font-size:15px}`;
  document.head.appendChild(st);
})();
// Hold the heart: a bar of emoji opens. A normal tap stays the gold heart.
const CM_EMOJI=["❤️","😂","😍","👍","👌","🔥","👏","😢"];
let cmPickEnd=null;
function cmPicker(btn,mine,pick){
  if(cmPickEnd)cmPickEnd();
  const bar=document.createElement("div");bar.className="cm-pick";bar.setAttribute("role","menu");
  bar.innerHTML=CM_EMOJI.map(e=>`<button type="button" role="menuitem" data-e="${e}"${e===mine?' class="on"':""}>${e}</button>`).join("");
  document.body.appendChild(bar);
  const r=btn.getBoundingClientRect(),w=bar.offsetWidth,h=bar.offsetHeight;
  bar.style.left=Math.max(8,Math.min(r.left-8,innerWidth-w-8))+"px";
  bar.style.top=(r.top-h-6>8?r.top-h-6:r.bottom+6)+"px";
  const away=e=>{if(!bar.contains(e.target))end()};
  const end=()=>{bar.remove();document.removeEventListener("pointerdown",away,true);document.removeEventListener("scroll",end,true);cmPickEnd=null};
  cmPickEnd=end;
  document.addEventListener("pointerdown",away,true);
  document.addEventListener("scroll",end,true);
  bar.onclick=e=>{e.stopPropagation();const b=e.target.closest("[data-e]");if(b){end();pick(b.dataset.e)}};
}
// Replies come right after the comment they belong to
function threadComments(list){
  const ids=new Set(list.map(x=>String(x.id)));
  const under=x=>+x.parent_id&&ids.has(String(x.parent_id))?String(x.parent_id):"";
  const kids={};
  list.forEach(x=>{const k=under(x);if(k)(kids[k]=kids[k]||[]).push(x)});
  return list.filter(x=>!under(x)).flatMap(x=>[x,...(kids[String(x.id)]||[]).map(y=>({...y,reply:true}))]);
}

async function comments(id,box,refresh){
  box.innerHTML="Loading...";
  try{
    const cres=await api("/api/comments/"+id);
    const rawList=cres.comments||[];
    const postUid=String(cres.post_uid||"");
    const hiddenSet=getHiddenCommentsMap(id);
    const c=threadComments(rawList.filter(x=>{
      const cid=x.id??x.comment_id??"";
      return !(cid&&hiddenSet.has(String(cid)));
    }));
    const L=t=>window.I18N&&I18N.t?I18N.t(t):t;   // (comment rows are not translated by the page)
    const canDel=x=>!!(me&&(String(x.uid||x.user_id||"")===String(me.id||"")||x.username===me.username||(postUid&&postUid===String(me.id||""))));
    box.innerHTML=c.map(x=>{
      const cid=x.id??x.comment_id??"";
      const delHtml=(cid&&canDel(x))
        ?`<button type="button" class="ic cm-del-btn" data-del-cm="${esc(cid)}" aria-label="Delete comment" title="Delete comment" style="margin-left:auto;width:28px;height:28px;display:inline-flex;align-items:center;justify-content:center;border-radius:999px;color:var(--mut,#9ca3af);opacity:.82">${TRASH_SVG}</button>`
        :"";
      const reply=cres.off?"":`<button type="button" data-re-cm="${esc(cid)}">${esc(L("Reply"))}</button>`;
      const acts=(cid&&x.likes!=null)
        ?`<div class="cm-acts"><button type="button" class="cm-like${x.liked?" on":""}" data-lk-cm="${esc(cid)}" aria-label="Like" aria-pressed="${!!x.liked}">${CM_HEART}<span>${+x.likes||""}</span></button>${reply}</div>`
        :"";
      const gift=x.gift&&(CG_PICK.includes(x.gift)||CG_QUICK.includes(x.gift))?x.gift:"";
      const extra=(gift?`<div class="cm-gl">${esc(L("Sent a gift"))}</div>`:"")+
        (x.image_key?`<img class="cm-pic" data-pic="${esc(x.image_key)}" src="${API}/img/${esc(x.image_key)}" alt="" loading="lazy">`:"");
      return `<div class="row cm-row${x.reply?" cm-reply":""}${gift?" cm-gift":""}" data-cid="${esc(cid)}" data-pid="${x.reply?esc(x.parent_id):""}" data-ct="${esc(x.created_at||"")}" style="padding:5px 0;gap:6px;align-items:flex-start"><div style="min-width:0;flex:1"><b class="cm-u" data-cu="${esc(x.username)}" style="cursor:pointer">${nm(x.username,x.verified)}</b> <span>${formatMentionsHtml(x.text)}</span>${extra}${acts}</div>${gift?cgGift(gift,72):""}${delHtml}</div>`;
    }).join("")+
      (cres.off?`<div class="mut cm-off" style="text-align:center;padding:14px 0">${esc(L("Comments are turned off for this post."))}</div>`:"")+
      `<div class="cm-bar" style="position:relative;margin-top:8px${cres.off?";display:none":""}">
        <div id="cmMentions" class="hidden" style="position:absolute;bottom:100%;left:0;right:0;max-height:150px;overflow-y:auto;background:var(--card,#141418);border:1px solid var(--line,#2a2a32);border-radius:10px;padding:4px;z-index:25;margin-bottom:4px"></div>
        <div class="cm-to hidden"><span translate="no"></span><button type="button" aria-label="Cancel">&#10005;</button></div>
        ${cres.rich?`<div class="cm-quick">${CG_QUICK.map(g=>`<button type="button" data-q="${g}" aria-label="Gift">${cgGift(g,32)}</button>`).join("")}</div>
        <div class="cm-att hidden"></div>`:""}
        <div class="row" style="gap:8px;align-items:center">
          <div class="${cres.rich?"cm-in":""}" style="flex:1;min-width:0;display:flex;align-items:center">
          <input placeholder="Add a comment (@username to tag)" maxlength="300" autocomplete="off" style="flex:1;min-width:0;border-radius:999px;padding-left:16px">
          ${cres.rich?`<button type="button" data-photo aria-label="Add a photo">${ic2("img",24)}</button><button type="button" data-gift aria-label="Gift">${CM_GIFT}</button><input type="file" accept="image/*" hidden>`:""}
          </div>
          <button type="button" class="btn cm-send" aria-label="Send" title="Send" disabled style="flex:none;width:44px;height:44px;min-width:44px;padding:0;border-radius:50%;display:inline-flex;align-items:center;justify-content:center;opacity:.45;transition:opacity .15s,transform .12s"><svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg></button>
        </div>
      </div>`;

    // the writer's name opens their profile (Back comes back to this post)
    box.querySelectorAll("[data-cu]").forEach(el=>el.onclick=e=>{e.stopPropagation();go("user",el.dataset.cu)});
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
          box.querySelectorAll(".cm-row").forEach(r=>{if(r.dataset.pid===cid)r.remove()});   // its replies are deleted with it
          if(replyTo&&!box.querySelector(`[data-re-cm="${replyTo}"]`))setReply(null);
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

    const byId={};c.forEach(x=>{byId[String(x.id)]=x});
    box.querySelectorAll("[data-lk-cm]").forEach(btn=>{
      const x=byId[btn.dataset.lkCm];
      // hearts only: the heart as before. Any other emoji: the emoji most used, then the number
      const paint=()=>{
        const rx=String(x.rx||""),faces=rx&&rx!=="❤️";
        btn.classList.toggle("on",!!x.liked);btn.classList.toggle("rx",!!faces);
        btn.setAttribute("aria-pressed",!!x.liked);
        btn.innerHTML=(faces?"<i>"+esc(rx)+"</i>":CM_HEART)+"<span>"+(+x.likes||"")+"</span>";
      };
      paint();
      const send=async(liked,emoji)=>{
        if(btn.dataset.busy)return;
        btn.dataset.busy="1";
        const old={liked:x.liked,likes:x.likes,mine:x.mine,rx:x.rx};
        x.likes=Math.max(0,(+x.likes||0)+(liked?1:0)-(x.liked?1:0));x.liked=liked;x.mine=liked&&emoji!=="❤️"?emoji:"";
        if(!x.likes)x.rx="";
        else if(liked&&emoji!=="❤️"&&!String(x.rx||"").includes(emoji))x.rx=String(x.rx||"")+emoji;
        paint();
        try{
          const d=await post("/api/comments/"+encodeURIComponent(x.id)+"/like",{liked,emoji});
          x.liked=!!d.liked;x.likes=+d.likes||0;x.mine=d.mine||"";x.rx=d.rx||"";
        }catch(err){Object.assign(x,old);toast(err.message||"Request failed.")}
        paint();delete btn.dataset.busy;
      };
      let timer=0,held=false,sx=0,sy=0;
      const stop=()=>{clearTimeout(timer);timer=0};
      // emo: only a server that saves emoji gets the bar
      const open=()=>{stop();held=true;cmPicker(btn,x.liked?x.mine||"❤️":"",e=>send(true,e))};
      if(cres.emo){
        btn.onpointerdown=e=>{held=false;stop();sx=e.clientX;sy=e.clientY;timer=setTimeout(open,400)};
        btn.onpointermove=e=>{if(timer&&Math.hypot(e.clientX-sx,e.clientY-sy)>10)stop()};
        btn.onpointerup=btn.onpointercancel=btn.onpointerleave=stop;
        btn.oncontextmenu=e=>{e.preventDefault();if(!held)open()};
      }
      btn.onclick=e=>{
        e.stopPropagation();
        if(held){held=false;return}   // the finger that opened the bar is lifting
        if(cmPickEnd)cmPickEnd();
        send(!x.liked,"❤️");
      };
    });

    const inp=box.querySelector("input");
    let replyTo="";
    const toBar=box.querySelector(".cm-to");
    const setReply=x=>{
      replyTo=x?String(x.id):"";
      toBar.classList.toggle("hidden",!x);
      toBar.querySelector("span").textContent=x?L("Reply")+" \u2068@"+x.username+"\u2069":"";
    };
    toBar.querySelector("button").onclick=()=>setReply(null);
    box.querySelectorAll("[data-re-cm]").forEach(btn=>btn.onclick=e=>{
      e.stopPropagation();
      setReply(byId[btn.dataset.reCm]);
      inp.focus();
    });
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

    const sendBtn=box.querySelector(".cm-send");
    // what goes with the comment: nothing, one gift, or one photo
    let gift="",photo=null,photoUrl="";
    const att=box.querySelector(".cm-att");
    const attach=(g,f)=>{
      if(photoUrl)URL.revokeObjectURL(photoUrl);
      gift=g||"";photo=f||null;photoUrl=f?URL.createObjectURL(f):"";
      att.classList.toggle("hidden",!gift&&!photo);
      att.innerHTML=(gift?cgGift(gift,56):photo?`<img src="${photoUrl}" alt="">`:"")+(gift||photo?'<button type="button" aria-label="Remove">&#10005;</button>':"");
      const x=att.querySelector("button");
      if(x)x.onclick=e=>{e.stopPropagation();attach()};
      syncSend();
    };
    const syncSend=()=>{const on=!!(inp&&inp.value.trim())||!!gift||!!photo;sendBtn.disabled=!on;sendBtn.style.opacity=on?"1":".45"};
    if(inp)inp.addEventListener("input",syncSend);
    if(att){
      const file=box.querySelector('input[type="file"]');
      box.querySelector("[data-photo]").onclick=e=>{e.stopPropagation();file.click()};
      file.onchange=()=>{const f=file.files[0];file.value="";if(f)attach("",f)};
      box.querySelectorAll("[data-q]").forEach(b=>b.onclick=e=>{e.stopPropagation();attach(b.dataset.q)});
      box.querySelector("[data-gift]").onclick=e=>{e.stopPropagation();cgPicker(g=>{attach(g);sendBtn.onclick()},cres.faces)};
      box.querySelectorAll("[data-pic]").forEach(im=>im.onclick=e=>{e.stopPropagation();cgPhoto(im.dataset.pic)});
    }
    sendBtn.onclick=async()=>{
      if(!inp||(!inp.value.trim()&&!gift&&!photo)||sendBtn.dataset.busy)return;
      hideMentions();
      sendBtn.dataset.busy="1";sendBtn.disabled=true;sendBtn.style.opacity=".45";
      try{
        const body={text:inp.value.trim()};
        if(replyTo)body.reply_to=+replyTo;
        if(gift)body.gift=gift;
        if(photo){
          const small=await shrink(photo,1280);
          body.image=(await api("/api/upload",{method:"POST",raw:true,headers:{"Content-Type":small.type||photo.type||"image/jpeg"},body:small})).key;
        }
        const res=await post("/api/comments/"+id,body);
        if(res&&res.held)toast("Sent to the admin for review");
        else if(gift)cgBurst(gift);
        if(typeof refresh==="function")refresh();
      }catch(e){
        delete sendBtn.dataset.busy;syncSend();
        if(typeof toast==="function")toast(e.message||"Could not send.");
      }
    };
  }catch(e){box.textContent=e.message}
}

function menu(p,refresh){
  const s=$("sheet");if(!s)return;
  s.classList.remove("hidden");
  const own=!!(me&&p.uid===me.id);
  // (an older server does not send no_cm: then there is nothing to switch)
  s.innerHTML=`<div>${own?`${p.no_cm===undefined?"":`<button data-a="cm">${p.no_cm?"Turn on comments":"Turn off comments"}</button>`}<button class="d" data-a="del">Delete post</button>`:
    `<button data-r="Spam">Report: spam</button><button data-r="Harassment or hate">Report: harassment or hate</button>
     <button data-r="Nudity or violence">Report: nudity or violence</button><button data-r="False information">Report: false information</button>
     <button class="d" data-a="block">Block @${esc(p.username)}</button>`}<button data-a="x">Cancel</button></div>`;
  s.onclick=e=>{if(e.target===s)s.classList.add("hidden")};
  s.querySelectorAll("button").forEach(b=>b.onclick=async()=>{
    s.classList.add("hidden");
    try{
      if(b.dataset.r){await post("/api/report/"+p.id,{reason:b.dataset.r});alert("Thanks. We will review this post.")}
      else if(b.dataset.a==="block"){if(await sure("Block @"+p.username+"?","Block")){await post("/api/block/"+p.uid);KEEP.clear()}}
      else if(b.dataset.a==="cm"){
        const off=!p.no_cm;
        await post("/api/post/"+p.id+"/comments",{off});
        p.no_cm=off?1:0;toast(off?"Comments turned off":"Comments turned on");
      }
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

/* ---------- going to someone's profile and coming back to the same place ----------
   Tapping a name anywhere opens that person's profile. The screen you were on (feed position, an open post,
   a chat, a list) is kept aside, and Back (the arrow, the phone's back gesture or the browser's back) puts it back exactly. */
const NAVS=[];let navSkip=0;

/* ---------- every screen stays where you left it ----------
   Leaving a screen (another tab, another part of the app) remembers its place; coming back shows the same
   post at the same spot. Feeds, World and my profile are kept whole; lists that change (Messages, Live,
   Rooms...) are read again and scrolled back. A tap on the tab you are already on loads it fresh. */
const KEEP=new Map();let keepKey=null,worldSub="world",keepTry=0;
const inWorld=k=>["world","live","room","nearby"].includes(k)||!!k&&k.startsWith("top:");
const keepDom=k=>k==="home"||k==="me"||k==="world"||k.startsWith("top:");
// a screen that is still loading is not kept whole (it is loaded again)
function keepReady(k){
  if(k==="me")return !!$("pp");
  if(k==="world")return !!(document.querySelector("#wfeed > *")&&document.querySelector("#wInfo > *"));
  return !!document.querySelector("#feed .rf-it, #feed .card");
}
// where the screen is now: how far it is scrolled, and on a feed which post is at the top
function keepPos(){
  const sc=[];$("view").querySelectorAll("*").forEach(el=>{if(el.scrollTop||el.scrollLeft)sc.push([el,el.scrollTop,el.scrollLeft])});
  const p={y:window.scrollY||0,sc,full:document.documentElement.classList.contains("rf-full"),pid:null,off:0,posts:null,mode:window.__tvsFeedMode||null};
  const feed=$("feed");
  if(feed){
    p.posts=feed.__posts||null;
    const it=[...feed.querySelectorAll(".rf-it[data-pid]")].find(x=>x.getBoundingClientRect().bottom>100);
    if(it){p.pid=it.dataset.pid;p.off=it.getBoundingClientRect().top}
  }
  return p;
}
function keepLeave(){
  const k=keepKey,view=$("view");keepKey=null;
  if(!k||!view||!view.firstElementChild)return;
  const p=keepPos();
  if(keepDom(k)&&keepReady(k)){p.frag=document.createDocumentFragment();while(view.firstChild)p.frag.appendChild(view.firstChild)}
  KEEP.set(k,p);
}
// leaving from a profile opened on top of a screen: that screen underneath is the one to remember
function keepBase(e){
  keepKey=null;
  if(e.key&&e.pos)KEEP.set(e.key,{...e.pos,frag:keepDom(e.key)&&e.ready?e.frag:null});
}
function keepScroll(p){
  let y=p.y;
  if(p.pid&&y){
    const it=[...document.querySelectorAll("#feed .rf-it[data-pid]")].find(x=>x.dataset.pid===p.pid);
    if(it)y=it.getBoundingClientRect().top+(window.scrollY||0)-p.off;
  }
  window.scrollTo(0,y);
  p.sc.forEach(([el,t,l])=>{el.scrollTop=t;el.scrollLeft=l});
}
// pictures and rows above can still be arriving: put the place back again, unless the person is already scrolling
function keepSettle(k,p){
  const n=++keepTry,stop=()=>{if(keepTry===n)keepTry++};
  ["touchstart","wheel","pointerdown","keydown"].forEach(e=>window.addEventListener(e,stop,{once:true,passive:true}));
  const put=()=>{if(keepTry===n&&keepKey===k&&!NAVS.length)keepScroll(p)};
  requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(put)));
  setTimeout(put,700);setTimeout(put,1900);
}
function keepShow(k,draw,fresh){
  const p=fresh?null:KEEP.get(k),root=document.documentElement,view=$("view");
  KEEP.delete(k);keepKey=k;keepTry++;
  if(inWorld(k))worldSub=k;
  const mine=me&&me.username?me.username.toLowerCase():"";
  // my profile is read again after anything I changed
  if(p&&p.frag&&!(k==="me"&&!(window.__profC||{})[mine])){
    const feed=k==="home"||k.startsWith("top:");
    if(typeof rfTopSeq!=="undefined")rfTopSeq++; // a Home still loading must not pull this one to the top
    root.classList.add("rf-nosnap");
    if(feed){reelCss();root.classList.add("rf-on");root.classList.toggle("rf-full",p.full);window.__tvsFeedMode=p.mode}
    view.replaceChildren(p.frag);
    keepScroll(p);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{keepScroll(p);root.classList.remove("rf-nosnap")}));
    if(feed&&p.y<200&&typeof loadStoryBar==="function")loadStoryBar();
    return;
  }
  if(fresh)window.scrollTo(0,0);
  if(p&&k==="home")window.__tvsFeedMode=p.mode;
  const r=draw();
  if(p&&(p.y||p.sc.length)){
    Promise.resolve(r).then(()=>{if(keepKey===k)keepSettle(k,p)});
  }
  return r;
}
// For You / Following from the tabs on top: the feed with that tab bar kept above it
function topFeed(t){
  window.__tvsFeedMode=t;
  const r=window.home();
  renderWorldTopBar(t);
  return r;
}

/* A room or a LIVE is another page, and the phone may close the app in the background: the place is written
   down when the page goes away and read back when the app opens again in the same tab. */
function keepSave(){
  if(!me)return;
  let k=keepKey,p=null,user=null,chatArgs=null;
  if(NAVS.length){
    k=NAVS[0].key;p=NAVS[0].pos;
    const n=document.querySelector("#view .pbk b[translate]");if(n)user=n.textContent.replace(/^@/,"");
  }else if($("cWho")){k="chats";p=KEEP.get("chats")||null;chatArgs=window.__chatArgs||null}
  else if(k&&$("view").firstElementChild)p=keepPos();
  if(!k)return;
  const s={t:Date.now(),id:me.id,k,user,chat:chatArgs};
  if(p)Object.assign(s,{y:p.y,pid:p.pid,off:p.off,full:p.full,mode:p.mode,posts:p.posts});
  try{sessionStorage.setItem("tvs_keep",JSON.stringify(s))}catch{
    delete s.posts;try{sessionStorage.setItem("tvs_keep",JSON.stringify(s))}catch{}
  }
}
window.addEventListener("pagehide",keepSave);
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="hidden")keepSave()});
function keepBoot(){
  let s=null;
  try{s=JSON.parse(sessionStorage.getItem("tvs_keep")||"null");sessionStorage.removeItem("tvs_keep")}catch{}
  if(!s||!me||s.id!==me.id||Date.now()-s.t>6*3600000)return false;
  const k=s.k,navKey=inWorld(k)?"rooms":k,seq=++__navSeq;
  window.__tvsActiveNavSeq=seq;
  document.querySelectorAll("nav button").forEach(b=>b.classList.toggle("on",b.dataset.v===navKey));
  KEEP.set(k,{y:s.y||0,sc:[],pid:s.pid,off:s.off,full:s.full,mode:s.mode||null});
  if(s.posts)window.__tvsFeedSeed=s.posts; // the same posts in the same order
  const r=keepShow(k,()=>drawScreen(k,seq));
  if(s.user||s.chat)Promise.resolve(r).then(()=>{
    if(seq!==window.__tvsActiveNavSeq)return;
    if(s.user)go("user",s.user);else chat(...s.chat);
  });
  return true;
}
function navPush(){
  const view=$("view");if(!view)return;
  const empty=!view.firstElementChild; // nothing shown yet (only "Loading...")
  // a post opened full screen stays where it was, hidden for now
  const layers=[...document.querySelectorAll("body > .sv")].filter(x=>x.style.display!=="none");
  if(empty&&!layers.length)return;
  const key=keepKey,pos=key&&!empty?keepPos():null,ready=!!(key&&keepDom(key)&&keepReady(key));
  // read the scroll places before the layers are hidden (a hidden element reports 0)
  const sc=[];[view,...layers].forEach(r=>r.querySelectorAll("*").forEach(el=>{if(el.scrollTop||el.scrollLeft)sc.push([el,el.scrollTop,el.scrollLeft])}));
  layers.forEach(x=>x.style.display="none");
  const sh=$("sheet");if(sh)sh.classList.add("hidden");
  const nav=$("nav"),onB=document.querySelector("nav button.on");
  const e={key,pos,ready,frag:document.createDocumentFragment(),sc,y:window.scrollY||0,layers,cls:document.documentElement.className,
    navHidden:!!(nav&&nav.classList.contains("hidden")),on:onB?onB.dataset.v:null,chat:$("cWho")&&window.__chatArgs?window.__chatArgs.slice():null};
  if(e.chat){if(typeof cancelVoice==="function")cancelVoice()}
  while(view.firstChild)e.frag.appendChild(view.firstChild);
  NAVS.push(e);
  if(NAVS.length>15){const old=NAVS.shift();old.layers.forEach(x=>x.remove())}
  try{
    if(!history.state||typeof history.state.tvnav!=="number")history.replaceState({...(history.state||{}),tvnav:0},"");
    history.pushState({tvnav:NAVS.length},"");
  }catch{}
}
function navRestore(){
  const e=NAVS.pop();if(!e)return false;
  window.__tvsActiveNavSeq=++__navSeq;clearInterval(chatT);keepKey=e.key;keepTry++;
  document.querySelectorAll("body > .sv").forEach(x=>{if(x.style.display!=="none")x.remove()});
  const sh=$("sheet");if(sh)sh.classList.add("hidden");
  const nav=$("nav");
  document.documentElement.className=e.cls;
  if(nav)nav.classList.toggle("hidden",e.navHidden);
  document.querySelectorAll("nav button").forEach(b=>b.classList.toggle("on",b.dataset.v===e.on));
  if(e.chat&&typeof chat==="function"){chat(...e.chat);return true}
  const view=$("view");view.replaceChildren(e.frag);
  e.layers.forEach(x=>x.style.display="");
  window.scrollTo(0,e.y);
  e.sc.forEach(([el,t,l])=>{el.scrollTop=t;el.scrollLeft=l});
  requestAnimationFrame(()=>{window.scrollTo(0,e.y);e.sc.forEach(([el,t,l])=>{el.scrollTop=t;el.scrollLeft=l})});
  return true;
}
// forget the kept screens (a tab in the bottom bar starts fresh)
function navReset(){
  if(!NAVS.length)return;
  const n=NAVS.length;
  NAVS.splice(0).forEach(e=>e.layers.forEach(x=>x.remove()));
  try{if(history.state&&history.state.tvnav===n){navSkip++;history.go(-n)}}catch{}
}
function navCanBack(){return NAVS.length>0}
function navGoBack(){
  if(!NAVS.length)return go("home");
  try{if(history.state&&history.state.tvnav===NAVS.length)return history.back()}catch{}
  navRestore();
}
window.addEventListener("popstate",ev=>{
  if(navSkip){navSkip--;return}
  const st=ev.state;if(!st||typeof st.tvnav!=="number")return;
  if(NAVS.length<=st.tvnav)return;
  while(NAVS.length>st.tvnav+1){const old=NAVS.pop();old.layers.forEach(x=>x.remove())}
  navRestore();
});
window.navGoBack=navGoBack;window.navCanBack=navCanBack;

// Location: asked only when the person taps something that needs it (chat pin, Add location, People nearby)
function getPos(){
  return new Promise((res,rej)=>{
    const fail=code=>{const e=new Error(code===1?"Allow location for TinVin in your phone settings.":"Could not get your location.");e.code=code;rej(e)};
    if(!navigator.geolocation)return fail(2);
    navigator.geolocation.getCurrentPosition(p=>res({lat:p.coords.latitude,lng:p.coords.longitude}),e=>fail(e&&e.code),{enableHighAccuracy:true,timeout:15000,maximumAge:60000});
  });
}
// A shared location in a chat: "📍 https://maps.google.com/?q=LAT,LNG" (older apps show it as a link)
const LOC_RE=/^📍 https:\/\/maps\.google\.com\/\?q=(-?\d{1,2}\.\d+),(-?\d{1,3}\.\d+)$/;
function openMaps(lat,lng){
  const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
  const u=ios?`https://maps.apple.com/?ll=${lat},${lng}&q=${lat},${lng}`:`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
  const w=window.open(u,"_blank","noopener");if(!w)location.href=u;
}
// how = true: a tap on the bottom bar (on the tab you are already on = load it fresh, from the top); "fresh" = always fresh
function go(v,arg,how){
  const cur=NAVS.length?null:keepKey;
  if(window.tvSheetFree)tvSheetFree();
  if(v==="user"){navPush();keepKey=null}
  else if(v!=="create"){if(NAVS.length)keepBase(NAVS[0]);else keepLeave();navReset()}
  clearInterval(chatT);
  if(v!=="create")document.documentElement.classList.remove("rf-on","rf-full");
  if(rec&&rec.mr&&typeof rec.mr.stop==="function"){rec.send=false;try{rec.mr.stop()}catch{}}
  const nav=$("nav");if(nav)nav.classList.remove("hidden");
  if(v==="create")return create();

  const navKey=(v==="world"||v==="rooms"||v==="nearby")?"rooms":v;
  document.querySelectorAll("nav button").forEach(b=>b.classList.toggle("on",b.dataset.v===navKey));

  const seq=++__navSeq;
  window.__tvsActiveNavSeq=seq;

  if(v==="user")return typeof profile==="function"?profile(arg):undefined;
  const fresh=how==="fresh"||(how===true&&!!cur&&(v==="rooms"?inWorld(cur):cur===v));
  // the World tab comes back to the part of it you left (World, Live, Room...)
  const key=v!=="rooms"?v:fresh?"world":worldSub;
  return keepShow(key,()=>drawScreen(key,seq),fresh);
}
function drawScreen(v,seq){
  if(v.startsWith("top:"))return topFeed(v.slice(4));
  if(v==="chats"&&typeof chats==="function")return chats();
  if(v==="world"){
    if(typeof worldPage==="function")return worldPage();
    if(typeof world==="function")return world();
  }
  if(v==="live"&&typeof livesPage==="function")return livesPage();
  if(v==="room"&&typeof roomsPage==="function")return roomsPage();
  if(v==="nearby"&&typeof nearbyPage==="function")return nearbyPage();
  if(v==="home"&&typeof home==="function")return home();
  if(v==="search"&&typeof search==="function")return search();
  if(v==="me"&&typeof profile==="function"){
    if(me&&me.username)return profile(me.username);
    return api("/api/me").then(d=>{
      if(seq!==window.__tvsActiveNavSeq)return;
      me=d&&d.user?d.user:me;
      if(me&&me.username)return profile(me.username);
    }).catch(()=>{});
  }
  if(v==="settings"&&typeof settings==="function")return settings();
  if(v==="invite"&&typeof invitePage==="function")return invitePage();
  if(v==="champs"&&typeof championsPage==="function")return championsPage();
  if(v==="motivation"&&typeof motivationPage==="function")return motivationPage();
  if(v==="blood"&&typeof bloodPage==="function")return bloodPage();
  if(v==="bloodadmin"&&typeof bloodAdminPage==="function")return bloodAdminPage();
  if(v==="ads"&&typeof adsPage==="function")return adsPage();
  if(v==="adreview"&&typeof adReviewPage==="function")return adReviewPage();
  if(v==="admin"&&typeof adminPage==="function")return adminPage();
}

function create(){
  const s=$("sheet");if(!s)return;s.classList.remove("hidden");
  s.innerHTML=`<div><button data-c="p">New post</button><button data-c="s">New story (24 hours)</button><button data-c="l">Go live (video)</button><button data-c="x">Cancel</button></div>`;
  s.onclick=e=>{if(e.target===s)s.classList.add("hidden")};
  s.querySelectorAll("button").forEach(b=>b.onclick=()=>{
    s.classList.add("hidden");
    if(b.dataset.c==="p"&&typeof newPost==="function")newPost();
    else if(b.dataset.c==="s"&&typeof newStory==="function")newStory();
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

// Shown for a moment while the saved login is checked (instead of flashing the login form)
function showBootScreen(){
  const a=$("auth"),p=$("app"),n=$("nav"),v=$("view");
  if(a)a.classList.add("hidden");
  if(n)n.classList.add("hidden");
  if(p)p.classList.remove("hidden");
  if(v)v.innerHTML=`<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:80px 0"><div style="width:42px;height:42px;border-radius:50%;border:3px solid var(--line);border-top-color:var(--ac);animation:tvSpin .8s linear infinite"></div><div class="mut" style="font-size:13px">Loading…</div></div><style>@keyframes tvSpin{to{transform:rotate(360deg)}}</style>`;
}
function showAuthScreen(){
  const a=$("auth"),p=$("app"),n=$("nav"),mb=$("menuBtn");
  if(a)a.classList.remove("hidden");
  if(p)p.classList.add("hidden");
  if(n)n.classList.add("hidden");
  if(mb)mb.classList.add("hidden");
}

function initAuth(){
  document.querySelectorAll("nav button").forEach(b=>b.onclick=()=>go(b.dataset.v,undefined,true));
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
    const body={email:$("aE")?$("aE").value:"",username:$("aU")?$("aU").value:"",password:$("aP")?$("aP").value:""};
    for(;;){
      try{
        const d=await post("/api/"+mode,body);
        token=d.token;safeSet("tvs_token",token);if(mode==="signup")safeSet("tvs_tfnew","1");start();
      }catch(e){
        // accounts with an Authenticator: ask for the 6-digit code and try again
        if(e.need_code){const c=await ask(T("Enter the 6-digit code from your Authenticator app."));if(c){if(body.code&&$("aM"))$("aM").textContent=e.message;body.code=c;continue}}
        if($("aM"))$("aM").textContent=e.message;
      }
      break;
    }
  };
  if($("aEye"))$("aEye").onclick=()=>{const p=$("aP");if(!p)return;const show=p.type==="password";p.type=show?"text":"password";$("aEye").innerHTML=show?EYE:EYEOFF};
  if($("aF"))$("aF").onclick=async()=>{
    const em=($("aE")?$("aE").value:"").trim();
    if(!em){if($("aM"))$("aM").textContent="Enter your email first.";return}
    try{await post("/api/forgot",{email:em});if($("aM")){$("aM").style.color="#22c55e";$("aM").textContent="If this email exists, we sent a reset link."}}catch(e){if($("aM"))$("aM").textContent=e.message}
  };
  applyLang();
  const rt=(location.hash.match(/^#reset=(r_[a-f0-9]+)/)||[])[1];
  if(rt){showAuthScreen();logout(true,true);resetMode(rt)}
  else if(token){showBootScreen();start()}
  else{showAuthScreen();logout(true)}
}

function resetMode(t){resetTok=t;mode="reset";if($("aT"))$("aT").textContent="Set new password";
  ["aE","aU","aF","aS"].forEach(i=>{const el=$(i);if(el)el.classList.add("hidden")});
  if($("aP")){$("aP").placeholder="New password (8+ characters)";$("aP").autocomplete="new-password"}
  if($("aB"))$("aB").textContent="Save password"}

// keep = stay signed in on this phone (a password link, or no internet): the account stays in the list
function logout(silent,keep){
  if(!silent&&token)api("/api/logout",{method:"POST",keepalive:true}).catch(()=>{});
  const was=token;
  token="";me=null;
  KEEP.clear();keepKey=null;try{sessionStorage.removeItem("tvs_keep")}catch{}
  if(safeGet("tvs_token")===was)safeDel("tvs_token");
  // other accounts are added on this phone: go on with the next one instead of the sign-in screen
  if(window.TVAcc&&!keep&&was){
    TVAcc.drop(was);
    const next=TVAcc.others(was)[0];
    if(next){TVAcc.open(next.id);return}
  }
  if(was&&!keep&&!window.__tvsNoStore){location.replace("tinvin-auth.html");return}
  alertSeq++;drawAlertCounts({});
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
  try{me=(await api("/api/me")).user}catch{if(token)logout(true,true);return}
  if(window.TVAcc){TVAcc.save(me,token);if(window.TVPWA&&TVPWA.sync)TVPWA.sync()}
  const a=$("auth"),p=$("app"),n=$("nav"),mb=$("menuBtn");
  if(a)a.classList.add("hidden");
  if(p)p.classList.remove("hidden");
  if(n)n.classList.remove("hidden");
  if(mb)mb.classList.remove("hidden");
  ensureTopBarActions();
  loadGold();
  if(typeof loadChamps==="function")loadChamps();
  refreshRequestsDot();
  tfNudge();
  // star level check: once now, and again when the person comes back to the app (at most once a minute)
  window.__stChk=()=>{const t=Date.now();if(window.__stT&&t-window.__stT<60000)return;window.__stT=t;if(typeof stCelebrate!=="function"||!me)return;api("/api/user/"+encodeURIComponent(me.username)).then(r=>{(window.__profC||(window.__profC={}))[me.username.toLowerCase()]=r;stCelebrate(r.user.ern,me.id)}).catch(()=>{})};
  setTimeout(window.__stChk,2500);
  setTimeout(()=>{if(typeof bloodNudge==="function")bloodNudge()},6000);
  document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")setTimeout(window.__stChk,800)});
  const dl=(location.hash.match(/^#user=(\w+)/)||[])[1];
  const dp=(location.hash.match(/^#post=(\d+)/)||[])[1];
  if(dp)setTimeout(()=>openPostById(dp),600);
  const dh=(location.hash.match(/^#(ads|adreview|admin|blood|bloodadmin)$/)||[])[1];
  if(dh)setTimeout(()=>go(dh),500);
  if(window.tvCleanAddress)tvCleanAddress(); // the link has been read: show only social.tin-vin.com
  const ot=safeGet("tvs_open_tab");
  if(ot)safeDel("tvs_open_tab");
  if(dl)go("user",dl);
  else if(ot==="chats"){const nav=$("nav");if(nav)nav.classList.remove("hidden");go("chats")}
  else if(!dp&&!dh&&keepBoot()){}
  else if((ot==="live"&&typeof livesPage==="function")||(ot==="room"&&typeof roomsPage==="function")){
    const nav=$("nav");if(nav)nav.classList.remove("hidden");
    document.querySelectorAll("nav button").forEach(b=>b.classList.toggle("on",b.dataset.v==="rooms"));
    const k=ot==="live"?"live":"room";
    keepShow(k,()=>drawScreen(k));
  }
  else go("home");
  if(typeof pollUnread==="function"){pollUnread();clearInterval(unT);unT=setInterval(pollUnread,15000)}
  if(typeof pollSignals==="function"){sigLast=0;clearInterval(sigT);sigT=setInterval(pollSignals,2000)}
}

/* A new account is asked once to turn on the Authenticator, and the bell keeps a line about it until it is on.
   An older server has no /api/2fa: then nothing is shown, and the question waits for the new one. */
const tfKey=()=>"tvs_tf"+(me?me.id:"");
async function tfMissing(){
  if(!me||!safeGet(tfKey()))return false;
  try{const r=await api("/api/2fa");if(r.on){safeDel(tfKey());return false}return true}catch{return false}
}
function openTfSetup(){window.__tfOpen=1;go("settings")}
async function tfNudge(){
  window.__tfDot=false;
  if(safeGet("tvs_tfnew")){safeDel("tvs_tfnew");safeSet(tfKey(),"ask")}
  if(!await tfMissing()||safeGet(tfKey())!=="ask")return;
  window.__tfDot=true;
  const dot=$("alertDot");if(dot)dot.classList.remove("hidden");
  setTimeout(()=>{
    const s=$("sheet");
    if(!me||!s||!s.classList.contains("hidden")||safeGet(tfKey())!=="ask")return;   // something else is open: next time
    safeSet(tfKey(),"seen");
    s.classList.remove("hidden");
    s.innerHTML=`<div dir="${RTL.includes(lang)?"rtl":"ltr"}" style="text-align:center">
      <div style="width:74px;height:74px;margin:4px auto 12px;border-radius:50%;display:grid;place-items:center;font-size:36px;background:linear-gradient(135deg,#f3d98a,#b8860b);box-shadow:0 6px 22px rgba(212,175,55,.35)">🔐</div>
      <b style="font-size:19px;display:block">Protect your account</b>
      <p style="margin:10px 4px;line-height:1.7">Turn on Authenticator: even if someone learns your password, they cannot get into your account. It takes one minute.</p>
      <p class="mut" style="margin:0 0 14px;padding:10px 12px;line-height:1.7;font-size:12.5px;border:1px solid rgba(212,175,55,.4);border-radius:14px;background:rgba(212,175,55,.08)">If you choose not to turn it on, TinVin is not responsible if someone gets into your account.</p>
      <button class="btn" id="tfYes">Turn on Authenticator</button><button id="tfNo" style="display:block;width:100%;text-align:center;border:0;margin-top:4px">Later</button></div>`;
    const close=()=>{s.classList.add("hidden");s.innerHTML=""};
    s.onclick=e=>{if(e.target===s)close()};
    $("tfYes").onclick=()=>{close();openTfSetup()};
    $("tfNo").onclick=close;
  },1500);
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
    titleEl.style.background="linear-gradient(135deg,#e6c46e 0%,#f5c22b 48%,#b88200 100%)";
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
    ab.innerHTML=`<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg><span id="alertDot" class="hidden" style="position:absolute;top:5px;right:5px;width:7px;height:7px;border-radius:999px;background:#eeb003"></span><span id="alertCounts" class="hidden" translate="no" dir="ltr"></span>`;
    ab.onclick=openActivitySheet;
    rightBox.appendChild(ab);
  }
}

async function fetchActivityItems(){
  const items=[];
  const endpoints=["/api/activity"];
  for(const ep of endpoints){
    try{
      const d=await api(ep);
      if(d.seen&&me)alertSaved={uid:me.id,at:Number(d.seen.at)||0,reqs:Array.isArray(d.seen.reqs)?d.seen.reqs:[]};
      const list=Array.isArray(d.notifications)?d.notifications:
                 Array.isArray(d.activity)?d.activity:
                 Array.isArray(d.items)?d.items:[];
      if(list.length||Array.isArray(d.activity)){
        return list.map(x=>({
          type:x.type||x.kind||"activity",
          actor:x.username||x.actor||x.from_username||"someone",
          avatar_key:x.avatar_key||x.av||null,
          verified:x.verified||0,
          text:x.text||x.message||"",
          post_id:x.post_id||null,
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
            count:postItem.likes,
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
            count:postItem.comments,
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
  window.__tfDot=false;
  alertSeq++;drawAlertCounts({});

  let reqs=[];
  try{reqs=(await api("/api/requests")).requests||[]}catch{}
  const list=await fetchActivityItems();
  const tfRow=await tfMissing()?`<div role="button" tabindex="0" id="actTf" style="display:flex;align-items:center;width:100%;gap:10px;padding:10px 8px;margin-bottom:8px;border-radius:14px;border:1px solid var(--line,rgba(212,175,55,.4));background:rgba(212,175,55,.08);color:var(--fg);cursor:pointer">
      <span style="width:36px;height:36px;flex-shrink:0;display:grid;place-items:center;font-size:22px">🔐</span>
      <span style="flex:1"><b>Turn on Authenticator</b><div class="mut" style="font-size:12px">Turn on Authenticator so nobody can sign in with your password alone.</div></span></div>`:"";
  alertSeq++;markAlertsSeen(list,reqs);
  const box=$("actList");
  if(!box)return;
  const reqRow=reqs.length?`<div role="button" tabindex="0" id="actReq" style="display:flex;align-items:center;width:100%;gap:10px;padding:10px 8px;margin-bottom:8px;border-radius:14px;border:1px solid var(--line,rgba(212,175,55,.4));background:rgba(212,175,55,.08);color:var(--fg);cursor:pointer">
      <span style="width:36px;height:36px;border-radius:50%;display:grid;place-items:center;background:linear-gradient(135deg,#e8c765,#b8860b);color:#1a1405;font-weight:900">${reqs.length}</span>
      <span style="flex:1"><b>Follow requests</b><div class="mut" style="font-size:12px">${esc(reqs.slice(0,2).map(r=>"@"+r.username).join(", "))}${reqs.length>2?" and others":""}</div></span><span style="font-size:22px;color:var(--ac)">&#8250;</span></div>`:"";
  const wireReq=()=>{const t=$("actTf");if(t)t.onclick=()=>{s.classList.add("hidden");openTfSetup()};const b=$("actReq");if(b)b.onclick=()=>{s.classList.add("hidden");if(typeof openFollowRequests==="function")openFollowRequests()}};
  if(!list.length){
    box.innerHTML=tfRow+reqRow+(reqs.length?"":`<p class="mut">No recent follows, likes, or comments yet.</p>`);
    wireReq();
    return;
  }
  // "@name" stays as it is; the words after it are translated
  const labelOf=it=>{
    const who=`<b data-actn translate="no" dir="ltr" style="cursor:pointer;padding:6px 0">@${esc(it.actor)}</b> `;
    if(it.type==="follow")return who+`<span>followed you</span>`;
    if(it.type==="like")return it.actor===me.username?esc(it.text):who+`<span>liked your post</span>`;
    if(it.type==="comment")return it.actor===me.username?esc(it.text):who+`<span>commented on your post</span>`+(it.text?`<div translate="no" class="mut" style="font-size:12px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">“${esc(it.text)}”</div>`:"");
    return esc(it.text||("@"+it.actor));
  };
  box.innerHTML=tfRow+reqRow+list.map((it,i)=>`<div class="row" data-acti="${i}" style="padding:9px 4px;gap:10px;border-bottom:1px solid rgba(255,255,255,.06);cursor:pointer">
    <span data-actn style="display:inline-flex;flex-shrink:0">${av(it.actor,it.avatar_key,36)}</span>
    <div style="min-width:0;flex:1">
      <div style="font-size:13px">${labelOf(it)}</div>
      <div class="mut" style="font-size:11px">${it.created_at?agoLong(it.created_at):""}</div>
    </div>
  </div>`).join("");
  wireReq();
  // the name or the picture opens the profile; the rest of a like or comment row opens that post, at that like or comment
  box.querySelectorAll("[data-acti]").forEach(el=>{
    const it=list[+el.dataset.acti];
    el.onclick=e=>{
      s.classList.add("hidden");
      if(it.post_id&&!e.target.closest("[data-actn]"))openPostById(it.post_id,it);
      else if(it.actor&&me&&it.actor!==me.username)go("user",it.actor);
    };
  });
}

/* Under the bell: how many new ones of each type (like, follow, comment...) since the person last opened it.
   Gold dot on the bell while someone is still waiting for you to accept their follow request. */
const ALERT_IC={
  like:'<path fill="currentColor" stroke="none" d="M12 21s-8.5-5.4-8.5-11.4A4.7 4.7 0 0 1 12 6.8a4.7 4.7 0 0 1 8.5 2.8C20.5 15.6 12 21 12 21z"/>',
  follow:'<circle cx="12" cy="7.5" r="4.5" fill="currentColor" stroke="none"/><path fill="currentColor" stroke="none" d="M3.5 21a8.5 7.5 0 0 1 17 0z"/>',
  comment:'<path fill="currentColor" stroke="none" d="M4 4h16a1.5 1.5 0 0 1 1.5 1.5v10A1.5 1.5 0 0 1 20 17h-9l-5 4.5V17H4a1.5 1.5 0 0 1-1.5-1.5v-10A1.5 1.5 0 0 1 4 4z"/>',
  request:'<circle cx="9.5" cy="8" r="4"/><path d="M2.5 20a7 7 0 0 1 14 0M19 8v6M16 11h6"/>',
  mention:'<circle cx="12" cy="12" r="4"/><path d="M16 8v5a3 3 0 0 0 6 0v-1a10 10 0 1 0-4 8"/>',
  gift:'<path d="M4 11h16v10H4zM2.5 7h19v4h-19zM12 7v14M12 7S10.5 2.5 8 3.5 9 7 12 7zM12 7s1.5-4.5 4-3.5S15 7 12 7z"/>',
  other:'<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.7 21a2 2 0 0 1-3.4 0"/>'
};
let alertSeq=0;
const alertKey=()=>"tvs_alerts_"+me.id;
// the server's copy of what was seen, so another browser or phone does not count the same things again
let alertSaved=null;
function alertSeen(){
  let v=null;
  try{v=JSON.parse(safeGet(alertKey())||"null")}catch{}
  const srv=alertSaved&&alertSaved.uid===me.id?alertSaved:null;
  // nothing saved here or on the server: only the last 24 hours count as new
  if(!v||typeof v!=="object")v={at:srv&&srv.at?srv.at:Math.floor(Date.now()/1000)-86400};
  const reqs=Array.isArray(v.reqs)?v.reqs:[];
  return{at:Math.max(Number(v.at)||0,srv?srv.at:0),totals:v.totals||{},reqs:srv?[...new Set([...reqs,...srv.reqs])]:reqs};
}
// items without a time are totals ("Your post has 5 like(s)"): add them up for each type
function alertTotals(list){
  const t={};
  list.forEach(it=>{if(!it.created_at&&it.count)t[it.type]=(t[it.type]||0)+Number(it.count)});
  return t;
}
function countNewAlerts(list,reqs){
  const seen=alertSeen(),prefs=getNotifPrefs(),n={};
  const add=(type,c)=>{
    if(type==="message"||prefs[type]===false||c<=0)return; // messages have their own number; types turned off in Settings stay quiet
    const k=ALERT_IC[type]?type:"other";
    n[k]=(n[k]||0)+c;
  };
  list.forEach(it=>{if(Number(it.created_at)>seen.at&&it.actor!==me.username)add(it.type,1)});
  const totals=alertTotals(list);
  let changed=false;
  for(const k in totals){
    const old=seen.totals[k];
    if(old===undefined||totals[k]<old){seen.totals[k]=totals[k];changed=true}
    else add(k,totals[k]-old);
  }
  add("request",reqs.filter(r=>!seen.reqs.includes(r.id)).length);
  if(changed||!safeGet(alertKey()))safeSet(alertKey(),JSON.stringify(seen));
  return n;
}
function markAlertsSeen(list,reqs){
  if(!me)return;
  const seen=alertSeen();
  list.forEach(it=>{seen.at=Math.max(seen.at,Number(it.created_at)||0)});
  Object.assign(seen.totals,alertTotals(list));
  if(reqs.length)seen.reqs=reqs.map(r=>r.id);
  safeSet(alertKey(),JSON.stringify(seen));
  post("/api/activity/seen",{at:seen.at,reqs:seen.reqs}).catch(()=>{});
}
function drawAlertCounts(n){
  const el=$("alertCounts");
  if(!el)return;
  const html=Object.keys(ALERT_IC).filter(k=>n[k]).map(k=>`<span data-t="${k}"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${ALERT_IC[k]}</svg>${n[k]>99?"99+":n[k]}</span>`).join("");
  el.innerHTML=html;
  el.classList.toggle("hidden",!html);
}
async function refreshRequestsDot(){
  if(!token||!me)return;
  const seq=++alertSeq;
  let reqs=null;
  try{reqs=(await api("/api/requests")).requests||[]}catch{}
  if(seq!==alertSeq||!me)return;
  const list=await fetchActivityItems();
  if(seq!==alertSeq||!me)return; // opened, signed out or asked again meanwhile
  if(!reqs&&!list.length)return; // no connection: keep what is shown
  const n=countNewAlerts(list,reqs||[]);
  drawAlertCounts(n);
  const dot=$("alertDot");
  if(dot&&reqs)dot.classList.toggle("hidden",!window.__tfDot&&(!reqs.length||Object.keys(n).length>0));
}
setInterval(()=>{if(document.visibilityState==="visible")refreshRequestsDot()},30000);
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")setTimeout(refreshRequestsDot,500)});

/* One time: privacy used to be saved only on this phone. Send a saved "Private" choice to the server. */
setTimeout(async function migrateLocalPrivacy(){
  try{
    if(!token||!me||!me.id)return;
    const map=JSON.parse(safeGet("tvs_priv")||"{}");
    const k=String(me.id);
    if(map[k]==="private"&&!me.is_private){
      const r=await post("/api/privacy",{privacy:"private"});
      me.is_private=r&&r.is_private?1:0;
    }
    if(k in map){delete map[k];safeSet("tvs_priv",JSON.stringify(map))}
  }catch{}
},5000);

/* Open one post full screen by its number (from a shared link).
   at = a like or comment from the bell: show it in the post */
async function openPostById(id,at){
  try{
    const r=await api("/api/post/"+encodeURIComponent(id));
    if(!r||!r.post||typeof openPostModal!=="function")return;
    const it=openPostModal(r.post);
    if(!it||!at)return;
    if(at.type==="like")it.showLike();
    else if(at.type==="comment")it.openComments(at);
  }catch(e){toast(e.message||"This post is not available")}
}
window.openPostById=openPostById;

// ---------------- levels (1-100): from the coins a person paid for gifts they sent ----------------
// Lv1-10: 1,000 coins each (easy) | 10-20: 5,000 | 20-30: 15,000 | 30-40: 30,000 | 40-50: 60,000
// 50-60: 120,000 | 60-70: 200,000 | 70-80: 300,000 | 80-90: 450,000 | 90-100: 700,000 (very hard)
var LV_STEPS = [[10, 1000], [20, 5000], [30, 15000], [40, 30000], [50, 60000], [60, 120000], [70, 200000], [80, 300000], [90, 450000], [100, 700000]];
function lvInfo(xp) {
  xp = Math.max(0, +xp || 0);
  var lv = 1, base = 0;
  for (var i = 0; i < LV_STEPS.length; i++) {
    var cap = LV_STEPS[i][0], st = LV_STEPS[i][1];
    while (lv < cap) { if (xp >= base + st) { base += st; lv++; } else return { lv: lv, cur: xp - base, need: st, xp: xp }; }
  }
  return { lv: 100, cur: 0, need: 0, xp: xp };
}
function lvTier(lv) { return lv >= 90 ? "t7" : lv >= 70 ? "t6" : lv >= 50 ? "t5" : lv >= 30 ? "t4" : lv >= 20 ? "t3" : lv >= 10 ? "t2" : "t1"; }
function lvBadge(xp, big) { return xp == null ? "" : lvBadgeL(lvInfo(xp).lv, big); }
function lvBadgeL(l, big) {
  return '<span class="tlv ' + lvTier(l) + (big ? " big" : "") + '" translate="no">' + (l >= 90 ? "<i>&#9670;</i>" : l >= 70 ? "<i>&#9819;</i>" : l >= 50 ? "<i>&#9733;</i>" : "") + "Lv" + l + "</span>";
}
// big "LEVEL UP" moment when my level goes up
var LV_MINE = null;
function lvWatch(xp) {
  if (typeof xp !== "number") return;
  var l = lvInfo(xp).lv;
  if (LV_MINE != null && l > LV_MINE) lvUp(l);
  LV_MINE = l;
}
function lvUp(l) {
  var d = document.createElement("div");
  d.className = "lvup";
  d.innerHTML = '<div class="lvup-in"><div class="lvup-rays"></div><div class="lvup-t">LEVEL UP</div>' + lvBadgeL(l, true) + '<div class="lvup-s">You reached level ' + l + '</div></div>';
  document.body.appendChild(d);
  setTimeout(function() { d.classList.add("out"); }, 2300);
  setTimeout(function() { d.remove(); }, 2800);
}

(function () {
  var st = document.createElement("style");
  st.textContent = "\n.tlv{display:inline-flex;align-items:center;gap:2px;height:16px;padding:0 6px;margin-left:4px;border-radius:99px;font:800 10px/16px -apple-system,system-ui,\"Segoe UI\",sans-serif;letter-spacing:.2px;color:#fff;vertical-align:middle;flex:0 0 auto;white-space:nowrap;box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 1px 3px rgba(0,0,0,.35);text-shadow:0 1px 1px rgba(0,0,0,.3)}\n.tlv i{font-style:normal;font-size:9px;line-height:1}\n.tlv.t1{background:linear-gradient(135deg,#5fd3a8,#1f9e75)}\n.tlv.t2{background:linear-gradient(135deg,#6cc6ff,#2d7fe0)}\n.tlv.t3{background:linear-gradient(135deg,#b18cff,#7240e0)}\n.tlv.t4{background:linear-gradient(135deg,#ff8fb1,#e0406f)}\n.tlv.t5{background:linear-gradient(135deg,#ffb36b,#e2661f)}\n.tlv.t6{background:linear-gradient(135deg,#f7e4a3,#d4af37 55%,#9a7418);color:#2a1d02;text-shadow:none}\n.tlv.t7{background:linear-gradient(135deg,#ffffff,#9be7ff 35%,#c9a7ff 65%,#ffd1f0);color:#2b1650;text-shadow:none;box-shadow:0 0 8px rgba(155,231,255,.75),inset 0 1px 0 #fff}\n.tlv.big{height:24px;padding:0 11px;font-size:13px;line-height:24px;margin-left:0}\n.tlv.big i{font-size:12px}\n.lvup{position:fixed;inset:0;z-index:100000;display:flex;align-items:center;justify-content:center;pointer-events:none;background:radial-gradient(circle at 50% 45%,rgba(0,0,0,.35),rgba(0,0,0,0) 60%);animation:lvIn .35s ease-out both}\n.lvup.out{animation:lvOut .45s ease-in both}\n.lvup-in{position:relative;display:flex;flex-direction:column;align-items:center;gap:10px;padding:26px 34px;border-radius:24px;background:linear-gradient(160deg,rgba(28,22,10,.94),rgba(10,8,5,.94));border:1.5px solid rgba(232,195,106,.7);box-shadow:0 0 40px rgba(212,175,55,.45),0 18px 50px rgba(0,0,0,.6)}\n.lvup-in .tlv.big{transform:scale(1.6);margin:10px 0 6px}\n.lvup-t{font:900 26px/1 -apple-system,system-ui,sans-serif;letter-spacing:3px;background:linear-gradient(180deg,#fff4cf,#e8c36a 55%,#b8891f);-webkit-background-clip:text;background-clip:text;color:transparent;text-shadow:0 2px 12px rgba(232,195,106,.35)}\n.lvup-s{font:700 13px/1.3 -apple-system,system-ui,sans-serif;color:#f3e6c4}\n.lvup-rays{position:absolute;left:50%;top:50%;width:340px;height:340px;margin:-170px 0 0 -170px;border-radius:50%;z-index:-1;background:repeating-conic-gradient(from 0deg,rgba(232,195,106,.22) 0 10deg,transparent 10deg 30deg);animation:lvSpin 6s linear infinite;-webkit-mask:radial-gradient(circle,#000 30%,transparent 70%);mask:radial-gradient(circle,#000 30%,transparent 70%)}\n@keyframes lvIn{from{opacity:0;transform:scale(.8)}to{opacity:1;transform:none}}\n@keyframes lvOut{to{opacity:0;transform:scale(1.08)}}\n@keyframes lvSpin{to{transform:rotate(360deg)}}\n\n.lvcard{display:flex;align-items:center;gap:10px;margin:2px 0 12px;padding:9px 12px;border-radius:14px;background:linear-gradient(135deg,rgba(232,195,106,.10),rgba(232,195,106,.03));border:1px solid rgba(232,195,106,.28)}\n.lvcard .lvbar{flex:1;height:8px;border-radius:99px;background:rgba(127,127,127,.22);overflow:hidden;min-width:60px}\n.lvcard .lvbar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#f7e4a3,#d4af37,#b8891f)}\n.lvcard .lvtxt{font-size:11.5px;font-weight:700;opacity:.8;white-space:nowrap}\n";
  (document.head || document.documentElement).appendChild(st);
})();
// big level card for a profile (own profile also shows how far to the next level)
function lvCard(xp, own) {
  var i = lvInfo(xp), pct = i.need ? Math.max(3, Math.round(i.cur / i.need * 100)) : 100;
  var txt = i.lv >= 100 ? "MAX" : own ? Math.round(i.cur).toLocaleString("en-US") + " / " + i.need.toLocaleString("en-US") : "";
  return '<div class="lvcard" translate="no">' + lvBadgeL(i.lv, true) + '<div class="lvbar"><i style="width:' + pct + '%"></i></div>' + (txt ? '<span class="lvtxt">' + txt + '</span>' : '') + '</div>';
}
