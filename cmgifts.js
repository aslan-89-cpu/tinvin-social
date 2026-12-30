/* Comments: free moving gifts and photos. Used by comments() in core.js.
   The server (worker.js, COMMENT_GIFTS) accepts only the gifts listed here. */
const CG_PICK="g103 g113 g111 g116 g150 g149 g183 g191 g161 g193 w42 w56 w23 w45 x02 w54".split(" ");
const CG_FACES="fc1 fc2 fc3 fc4 fc5 fc6".split(" "); // crowned faces, shown when the server knows them
CG_PICK.push(...CG_FACES);
const CG_QUICK="g103 g113 g111 g108 g116 g118 g122".split(" ");
const CG_MOVE={g103:"beat",g108:"beat",g111:"flick",g113:"swing",g150:"swing",g122:"spin",g183:"fly"};
const cgSrc=id=>"assets/cm-gifts/"+encodeURIComponent(id)+".webp";
// one moving gift: the picture moves, the richer ones also get a light sweep and sparks
function cgGift(id,size){
  const move=CG_MOVE[id]||"bob",src=cgSrc(id);
  const extra=CG_MOVE[id]?"":`<i style="-webkit-mask-image:url(${src});mask-image:url(${src})"></i>`;
  return `<span class="cg cg-${move}" style="width:${size}px;height:${size}px" aria-hidden="true"><img src="${src}" alt="" draggable="false">${extra}<u></u><u></u><u></u></span>`;
}
// the big gift that pops up in the middle of the screen after it is sent
function cgBurst(id){
  const d=document.createElement("div");
  d.className="cg-burst";
  d.innerHTML=cgGift(id,190)+Array.from({length:14},(_,i)=>`<b style="--a:${i*360/14}deg"></b>`).join("");
  document.body.appendChild(d);
  setTimeout(()=>d.remove(),1800);
}
function cgPhoto(key){
  const d=document.createElement("div");
  d.className="cg-view";
  d.innerHTML=`<img src="${API}/img/${encodeURIComponent(key)}" alt="">`;
  d.onclick=()=>d.remove();
  document.body.appendChild(d);
}
// the gift picker: tap a gift, then "Send gift"
function cgPicker(send,faces){
  const d=document.createElement("div");
  d.className="cg-pick";
  d.innerHTML=`<div role="dialog" aria-label="Gift for the post owner"><div class="cg-hd"><b>Gift for the post owner</b><button type="button" class="cg-x" aria-label="Close">&#10005;</button></div>
    <div class="cg-grid">${CG_PICK.filter(id=>faces||!CG_FACES.includes(id)).map(id=>`<button type="button" data-cg="${id}" aria-label="Gift">${cgGift(id,62)}</button>`).join("")}</div>
    <button type="button" class="cg-go" disabled>Send gift</button></div>`;
  let sel="";
  const go=d.querySelector(".cg-go");
  d.onclick=e=>{
    e.stopPropagation();
    if(e.target===d||e.target.closest(".cg-x")){d.remove();return}
    const b=e.target.closest("[data-cg]");
    if(b){sel=b.dataset.cg;d.querySelectorAll("[data-cg]").forEach(x=>x.classList.toggle("on",x===b));go.disabled=false;return}
    if(e.target===go&&sel){d.remove();send(sel)}
  };
  document.body.appendChild(d);
}
(function(){
  const st=document.createElement("style");
  st.textContent=`
  .cg{display:block;position:relative;flex:none;pointer-events:none}
  .cg img{width:100%;height:100%;object-fit:contain;display:block;animation:cgBob 2s ease-in-out infinite}
  .cg-beat img{animation:cgBeat 1.2s ease-in-out infinite}
  .cg-flick img{animation:cgFlick .5s ease-in-out infinite;transform-origin:50% 90%}
  .cg-swing img{animation:cgSwing 2s ease-in-out infinite;transform-origin:50% 90%}
  .cg-spin img{animation:cgSpin 3s ease-in-out infinite}
  .cg-fly img{animation:cgFly 1.6s ease-in-out infinite}
  .cg i{position:absolute;inset:0;-webkit-mask-size:contain;-webkit-mask-repeat:no-repeat;-webkit-mask-position:center;mask-size:contain;mask-repeat:no-repeat;mask-position:center;background:linear-gradient(115deg,transparent 40%,rgba(255,255,255,.75) 50%,transparent 60%) 100% 0/300% 100%;animation:cgSweep 2.4s linear infinite}
  .cg u{position:absolute;width:5px;height:5px;border-radius:50%;background:#fff3b0;box-shadow:0 0 7px 2px #ffd54a;animation:cgTw 1.6s ease-in-out infinite;transform:scale(0)}
  .cg u:nth-of-type(1){left:6%;top:14%}.cg u:nth-of-type(2){right:4%;top:36%;animation-delay:.5s}.cg u:nth-of-type(3){left:26%;bottom:6%;animation-delay:1s}
  @keyframes cgBob{50%{transform:translateY(-7%) scale(1.06)}}
  @keyframes cgBeat{15%{transform:scale(1.22)}30%{transform:scale(1)}45%{transform:scale(1.16)}60%{transform:scale(1)}}
  @keyframes cgFlick{25%{transform:scale(.95,1.1) rotate(-3deg)}65%{transform:scale(1.05,.95) rotate(3deg)}}
  @keyframes cgSwing{0%,100%{transform:rotate(-9deg)}50%{transform:rotate(9deg)}}
  @keyframes cgSpin{50%{transform:rotate(180deg) scale(1.15)}100%{transform:rotate(360deg)}}
  @keyframes cgFly{50%{transform:translateY(-16%)}}
  @keyframes cgSweep{0%{background-position:100% 0}60%,100%{background-position:0 0}}
  @keyframes cgTw{0%,100%{transform:scale(0)}50%{transform:scale(1)}}

  .cm-row.cm-gift{border:1px solid rgba(212,175,55,.45)!important;border-radius:16px;padding:9px 10px!important;margin:6px 0;background:linear-gradient(90deg,rgba(212,175,55,.04),rgba(212,175,55,.2))}
  .cm-row.cm-gift>.cg{align-self:center}
  .cm-gl{color:var(--ac);font-weight:700}
  .cm-pic{display:block;max-width:min(200px,100%);max-height:220px;border-radius:14px;margin:6px 0 2px;cursor:pointer;background:var(--input)}
  /* in the comments sheet the writing box stays at the bottom while the comments scroll */
  .rf-cm .cm-bar{position:sticky!important;bottom:-14px;z-index:5;background:var(--sheetbg);padding-bottom:14px;margin-bottom:-14px}
  .cm-quick .cg u{display:none}
  .cm-bar .cm-quick{display:flex;justify-content:space-between;padding:8px 2px;margin-bottom:8px;border-top:1px solid var(--line);direction:ltr}
  .cm-bar button{width:auto;margin:0;padding:0;border:0;background:none;color:var(--ac);display:inline-flex;align-items:center;justify-content:center;cursor:pointer;-webkit-tap-highlight-color:transparent}
  .cm-bar .cm-in{flex:1;min-width:0;display:flex;align-items:center;gap:2px;background:var(--input);border:1px solid var(--line);border-radius:999px;padding-inline-end:6px}
  .cm-bar .cm-in input{flex:1;min-width:0;margin:0;background:none!important;border:0!important;box-shadow:none}
  .cm-bar .cm-in button{width:38px;height:38px;flex:none}
  .cm-att{display:flex;align-items:center;gap:10px;margin-bottom:8px}
  .cm-att.hidden{display:none}
  .cm-att>img{width:56px;height:56px;object-fit:cover;border-radius:12px}
  .cm-bar .cm-att button{width:36px;height:36px;margin-inline-start:auto;font-size:16px;color:var(--mut)}

  .cg-pick{position:fixed;inset:0;z-index:65;background:var(--overlay);display:flex;align-items:flex-end;justify-content:center}
  .cg-pick>div{width:100%;max-width:560px;max-height:80dvh;display:flex;flex-direction:column;background:var(--sheetbg);color:var(--fg);border:1px solid var(--line);border-radius:22px 22px 0 0;padding:14px 14px calc(16px + env(safe-area-inset-bottom,0px))}
  .cg-pick button{width:auto;margin:0;padding:0;border:0;background:none;color:var(--fg);cursor:pointer;-webkit-tap-highlight-color:transparent}
  .cg-hd{display:flex;align-items:center;justify-content:space-between;margin-bottom:8px}
  .cg-pick .cg-x{width:36px;height:36px;font-size:18px}
  .cg-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-bottom:12px;min-height:0;overflow-y:auto}
  .cg-pick .cg-grid button{display:flex;align-items:center;justify-content:center;padding:8px 0;border:1.5px solid transparent;border-radius:14px}
  .cg-pick .cg-grid button.on{border-color:var(--ac);background:rgba(212,175,55,.16)}
  .cg-pick .cg-go{flex:none;display:block;width:100%;height:48px;border-radius:999px;background:linear-gradient(135deg,#e6c46e,#d4af37 55%,#9a7418);color:#1a1405;font-weight:800;font-size:15px}
  .cg-pick .cg-go:disabled{filter:brightness(.55)}

  .cg-burst{position:fixed;inset:0;z-index:95;display:flex;align-items:center;justify-content:center;pointer-events:none;animation:cgOut 1.8s ease forwards}
  .cg-burst>.cg{animation:cgPop .6s cubic-bezier(.2,1.6,.4,1) both}
  .cg-burst b{position:absolute;left:50%;top:50%;width:10px;height:10px;margin:-5px;border-radius:50%;background:#ffd54a;box-shadow:0 0 12px 3px #ffb300;animation:cgRay 1.1s .25s ease-out both}
  @keyframes cgPop{from{transform:scale(.1);opacity:0}}
  @keyframes cgRay{from{transform:rotate(var(--a)) translateY(-40px);opacity:1}to{transform:rotate(var(--a)) translateY(-190px) scale(.3);opacity:0}}
  @keyframes cgOut{75%{opacity:1}100%{opacity:0}}
  .cg-view{position:fixed;inset:0;z-index:96;background:rgba(0,0,0,.94);display:flex;align-items:center;justify-content:center;padding:12px}
  .cg-view img{max-width:100%;max-height:100%;object-fit:contain;border-radius:10px}`;
  document.head.appendChild(st);
})();
