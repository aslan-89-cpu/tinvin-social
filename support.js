"use strict";
/* Help & Support: common questions, report a problem (with a screenshot), messages with the TinVin team,
   report a user and account help. The words are here in six languages; other languages see English. */
(function(){
const WORDS={"Help & Support":["یارمەتی و پشتگیری","Alîkarî û piştgirî","المساعدة والدعم","راهنما و پشتیبانی","Yardım ve destek"],
"Report a problem":["کێشەیەک ڕاپۆرت بکە","Pirsgirêkekê rapor bike","الإبلاغ عن مشكلة","گزارش یک مشکل","Sorun bildir"],
"Something not working? Send a screenshot too":["شتێک کار ناکات؟ وێنەی شاشەکەش بنێرە","Tiştek naxebite? Wêneyê dîmenderê jî bişîne","هل هناك شيء لا يعمل؟ أرسل لقطة شاشة أيضاً","چیزی کار نمی‌کند؟ عکس صفحه هم بفرستید","Bir şey çalışmıyor mu? Ekran görüntüsü de gönderin"],
"Message the support team":["نامە بۆ تیمی پشتگیری","Peyamê bişîne tîma piştgiriyê","مراسلة فريق الدعم","پیام به تیم پشتیبانی","Destek ekibine yaz"],
"Write your question and see the answer here":["پرسیارەکەت بنووسە و وەڵامەکە لێرە ببینە","Pirsa xwe binivîse û bersivê li vir bibîne","اكتب سؤالك وشاهد الرد هنا","پرسش خود را بنویسید و پاسخ را همین‌جا ببینید","Sorunuzu yazın, yanıtı burada görün"],
"Report a user":["سکاڵا لە بەکارهێنەرێک","Gilî ji bikarhênerekî bike","الإبلاغ عن مستخدم","گزارش یک کاربر","Kullanıcı şikayet et"],
"Harassment, scams, bad content":["ئەزیەتدان، ساختەکاری، ناوەڕۆکی خراپ","Aciz kirin, xapandin, naveroka xerab","مضايقة أو احتيال أو محتوى سيئ","آزار، کلاهبرداری، محتوای بد","Taciz, dolandırıcılık, kötü içerik"],
"Account help":["کێشەی ئەکاونت","Alîkariya hesabê","مساعدة الحساب","کمک حساب","Hesap yardımı"],
"Password, deleted or blocked account":["وشەی نهێنی، ئەکاونتی سڕاوە یان داخراو","Şîfre, hesabê jêbirî an girtî","كلمة المرور أو حساب محذوف أو محظور","گذرواژه، حساب حذف‌شده یا مسدود","Şifre, silinmiş veya kapatılmış hesap"],
"Common questions":["پرسیارە باوەکان","Pirsên gelemperî","أسئلة شائعة","پرسش‌های متداول","Sık sorulan sorular"],
"Messages from users":["نامەی بەکارهێنەران","Peyamên bikarhêneran","رسائل المستخدمين","پیام‌های کاربران","Kullanıcı mesajları"],
"Where is the problem?":["کێشەکە لە کوێیە؟","Pirsgirêk li ku ye?","أين المشكلة؟","مشکل کجاست؟","Sorun nerede?"],
"Live":["لایڤ","Live","البث المباشر","پخش زنده","Canlı yayın"],
"Room":["ژوور","Ode","الغرفة","اتاق","Oda"],
"Messages":["نامە","Peyam","الرسائل","پیام‌ها","Mesajlar"],
"Post":["پۆست","Post","المنشور","پست","Gönderi"],
"Account":["ئەکاونت","Hesab","الحساب","حساب","Hesap"],
"Other":["شتی تر","Tiştekî din","شيء آخر","چیز دیگر","Diğer"],
"What happened?":["چی ڕوویدا؟","Çi qewimî?","ماذا حدث؟","چه شد؟","Ne oldu?"],
"Tell us in a few words...":["بە کورتی بۆمان بنووسە...","Bi kurtî ji me re binivîse...","اكتب لنا باختصار...","کوتاه برایمان بنویسید...","Kısaca anlatın..."],
"Add a screenshot":["وێنەی شاشە زیاد بکە","Wêneyê dîmenderê lê zêde bike","أضف لقطة شاشة","افزودن عکس صفحه","Ekran görüntüsü ekle"],
"Screenshot added":["وێنەکە زیاد کرا","Wêne hat zêdekirin","تمت إضافة اللقطة","عکس اضافه شد","Görüntü eklendi"],
"Send":["ناردن","Bişîne","إرسال","ارسال","Gönder"],
"Sent. The answer will come here.":["نێردرا. وەڵامەکە لێرە دەگاتە دەستت.","Hat şandin. Bersiv dê were vir.","تم الإرسال. سيصلك الرد هنا.","فرستاده شد. پاسخ همین‌جا می‌رسد.","Gönderildi. Yanıt buraya gelecek."],
"TinVin team":["تیمی TinVin","Tîma TinVin","فريق TinVin","تیم TinVin","TinVin ekibi"],
"No messages yet.":["هێشتا هیچ نامەیەک نییە.","Hê peyam tune.","لا توجد رسائل بعد.","هنوز پیامی نیست.","Henüz mesaj yok."],
"Loading...":["بارکردن...","Tê barkirin...","جارٍ التحميل...","در حال بارگذاری...","Yükleniyor..."],
"This is not ready yet. Email us:":["ئەمە هێشتا ئامادە نییە. ئیمەیڵمان بۆ بنێرە:","Ev hê ne amade ye. Ji me re e-name bişîne:","هذا غير جاهز بعد. راسلنا:","هنوز آماده نیست. به ما ایمیل بزنید:","Henüz hazır değil. Bize e-posta gönderin:"],
"Write the username of the person":["ناوی بەکارهێنەری کەسەکە بنووسە","Navê bikarhêneriyê yê wî kesî binivîse","اكتب اسم مستخدم الشخص","نام کاربری آن شخص را بنویسید","Kişinin kullanıcı adını yazın"],
"Continue":["بەردەوامبە","Berdewam bike","متابعة","ادامه","Devam"],
"You can also open their profile, tap ⋯ and choose Report or Block.":["دەتوانیت پرۆفایلەکەی بکەیتەوە، ⋯ دابگریت و «ڕاپۆرت» یان «بلۆک» هەڵبژێریت.","Tu dikarî profîla wî vekî, ⋯ bitikînî û «Gilî» an «Asteng» hilbijêrî.","يمكنك أيضاً فتح ملفه الشخصي والضغط على ⋯ ثم اختيار الإبلاغ أو الحظر.","می‌توانید نمایه‌اش را باز کنید، ⋯ را بزنید و گزارش یا مسدود کردن را انتخاب کنید.","Profilini açıp ⋯ simgesine dokunarak Şikayet et veya Engelle'yi de seçebilirsiniz."],
"Change password":["گۆڕینی وشەی نهێنی","Şîfreyê biguherîne","تغيير كلمة المرور","تغییر گذرواژه","Şifre değiştir"],
"Open the menu ☰, go to Account and tap Change password.":["مینیو ☰ بکەرەوە، لە بەشی «ئەکاونت» «گۆڕینی وشەی نهێنی» دابگرە.","Menuyê ☰ veke, di beşa Hesab de «Şîfreyê biguherîne» bitikîne.","افتح القائمة ☰ ثم من قسم الحساب اضغط تغيير كلمة المرور.","منو ☰ را باز کنید و در بخش حساب «تغییر گذرواژه» را بزنید.","Menüyü ☰ açın, Hesap bölümünde Şifre değiştir'e dokunun."],
"I forgot my password":["وشەی نهێنیم لەبیر کردووە","Min şîfreya xwe ji bîr kir","نسيت كلمة المرور","گذرواژه‌ام را فراموش کرده‌ام","Şifremi unuttum"],
"Log out, then tap Forgot password on the sign-in page. We send a link to your email.":["دەربچۆ، پاشان لە پەڕەی چوونەژوورەوە «وشەی نهێنیت لەبیرچووە» دابگرە. لینکێک بۆ ئیمەیڵەکەت دەنێرین.","Derkeve, paşê di rûpela têketinê de «Min şîfre ji bîr kir» bitikîne. Em girêdanekê ji e-nameya te re dişînin.","سجّل الخروج ثم اضغط «نسيت كلمة المرور» في صفحة الدخول. سنرسل رابطاً إلى بريدك.","خارج شوید، سپس در صفحه ورود «فراموشی گذرواژه» را بزنید. پیوندی به ایمیل شما می‌فرستیم.","Çıkış yapın, giriş sayfasında Şifremi unuttum'a dokunun. E-postanıza bir bağlantı göndeririz."],
"Deleted or closed account":["ئەکاونتی سڕاوە یان داخراو","Hesabê jêbirî an girtî","حساب محذوف أو مغلق","حساب حذف‌شده یا بسته‌شده","Silinmiş veya kapatılmış hesap"],
"A deleted account cannot be brought back. If your account was suspended and you think it is a mistake, email us:":["ئەکاونتی سڕاوە ناگەڕێتەوە. ئەگەر ئەکاونتەکەت ڕاگیراوە و پێتوایە هەڵەیە، ئیمەیڵمان بۆ بنێرە:","Hesabê jêbirî venagere. Heke hesabê te hatibe rawestandin û tu difikirî ku şaşî ye, ji me re e-name bişîne:","لا يمكن استرجاع الحساب المحذوف. إذا أُوقف حسابك وترى أن ذلك خطأ، راسلنا:","حساب حذف‌شده برنمی‌گردد. اگر حساب شما تعلیق شده و فکر می‌کنید اشتباه است، به ما ایمیل بزنید:","Silinen hesap geri getirilemez. Hesabınız askıya alındıysa ve bunun hata olduğunu düşünüyorsanız bize e-posta gönderin:"],
"How do I go live?":["چۆن لایڤ دەست پێ بکەم؟","Ez çawa dest bi live bikim?","كيف أبدأ بثاً مباشراً؟","چطور پخش زنده را شروع کنم؟","Canlı yayın nasıl başlatılır?"],
"Tap the + button at the bottom and choose Go live.":["دوگمەی + لە خوارەوە دابگرە و «لایڤ» هەڵبژێرە.","Bişkoka + ya jêrîn bitikîne û «Live» hilbijêre.","اضغط زر + في الأسفل واختر البث المباشر.","دکمه + پایین را بزنید و پخش زنده را انتخاب کنید.","Alttaki + düğmesine dokunup Canlı yayını seçin."],
"How do gifts and coins work?":["دیاری و دراو چۆن کار دەکەن؟","Diyarî û coin çawa dixebitin?","كيف تعمل الهدايا والعملات؟","هدیه و سکه چطور کار می‌کند؟","Hediyeler ve jetonlar nasıl çalışır?"],
"In a live or a room, tap the gift button and pick a gift. Free gifts cost nothing; the others use coins.":["لە لایڤ یان ژووردا دوگمەی دیاری دابگرە و دیارییەک هەڵبژێرە. دیارییە بێبەرامبەرەکان هیچیان تێناچێت؛ ئەوانی تر دراویان دەوێت.","Di live an odeyê de bişkoka diyariyê bitikîne û yekê hilbijêre. Diyariyên belaş bê pere ne; yên din coin dixwazin.","في البث أو الغرفة اضغط زر الهدايا واختر هدية. الهدايا المجانية بلا مقابل، والبقية تحتاج عملات.","در پخش زنده یا اتاق دکمه هدیه را بزنید و یکی را انتخاب کنید. هدیه‌های رایگان هزینه ندارند؛ بقیه سکه می‌خواهند.","Canlı yayında veya odada hediye düğmesine dokunup bir hediye seçin. Ücretsiz hediyeler bedavadır; diğerleri jeton ister."],
"How do I block someone?":["چۆن کەسێک بلۆک بکەم؟","Ez çawa kesekî asteng bikim?","كيف أحظر شخصاً؟","چطور کسی را مسدود کنم؟","Birini nasıl engellerim?"],
"Open their profile, tap ⋯ and choose Block.":["پرۆفایلەکەی بکەرەوە، ⋯ دابگرە و «بلۆک» هەڵبژێرە.","Profîla wî veke, ⋯ bitikîne û «Asteng» hilbijêre.","افتح ملفه الشخصي واضغط ⋯ ثم اختر حظر.","نمایه‌اش را باز کنید، ⋯ را بزنید و مسدود کردن را انتخاب کنید.","Profilini açın, ⋯ simgesine dokunup Engelle'yi seçin."]};
const LANGS_H=["ckb","kmr","ar","fa","tr"],MAIL="support@tin-vin.com";
function st(k){const l=(window.I18N&&I18N.lang)||"en",i=LANGS_H.indexOf(l);return (i>=0&&WORDS[k]&&WORDS[k][i])||k}
window.supportWord=st;
const rtl=()=>["ckb","ar","fa"].includes((window.I18N&&I18N.lang)||"en");
const mail=()=>`<a href="mailto:${MAIL}" dir="ltr" style="color:var(--ac)">${MAIL}</a>`;
let shown=0; // which screen is asked for: a late answer from the server never draws over another one
function frame(title,body,back){
  shown++;
  $("view").innerHTML=`<div dir="${rtl()?"rtl":"ltr"}" translate="no" id="spRoot"><div class="chh"><button class="ic" id="spBk" aria-label="Back">${ic2("back",26)}</button><b style="font-size:18px">${esc(title)}</b></div>${body}</div>`;
  $("spBk").onclick=back;
  window.scrollTo(0,0);
}
const row=(id,icon,t,sub,extra="")=>`<button type="button" class="srow" id="${id}"><span class="si">${ico(icon)}</span><span class="sl">${esc(st(t))}${sub?`<br><span class="mut">${esc(st(sub))}</span>`:""}</span>${extra}<span class="ch">&rsaquo;</span></button>`;
const qa=(q,a,more="")=>`<details style="border-bottom:1px solid var(--line)"><summary class="srow" style="border:0;list-style:none;cursor:pointer"><span class="sl">${esc(st(q))}</span><span class="ch">&#8964;</span></summary><p class="mut" style="font-size:14px;line-height:1.8;margin:0 2px 12px">${esc(st(a))} ${more}</p></details>`;

function help(){
  const boss=typeof isAppOwner==="function"&&isAppOwner();
  frame(st("Help & Support"),`
  ${boss?`<div class="glass">${row("spAdm","shield","Messages from users","",`<span class="pill" id="spWait">…</span>`)}</div>`:""}
  <div class="glass">
    ${row("spP","doc","Report a problem","Something not working? Send a screenshot too")}
    ${row("spM","mail","Message the support team","Write your question and see the answer here")}
    ${row("spU","block","Report a user","Harassment, scams, bad content")}
    ${row("spA","lock","Account help","Password, deleted or blocked account")}
  </div>
  <div class="glass"><h4>${esc(st("Common questions"))}</h4>
    ${qa("How do I go live?","Tap the + button at the bottom and choose Go live.")}
    ${qa("How do gifts and coins work?","In a live or a room, tap the gift button and pick a gift. Free gifts cost nothing; the others use coins.")}
    ${qa("How do I block someone?","Open their profile, tap ⋯ and choose Block.")}
  </div>`,()=>go("settings"));
  $("spP").onclick=problem;
  $("spM").onclick=chat;
  $("spU").onclick=reportUser;
  $("spA").onclick=account;
  if(boss){
    $("spAdm").onclick=()=>go("supportadmin");
    api("/api/support").then(d=>{const p=$("spWait");if(p)p.textContent=d.waiting?d.waiting+" ⚠️":"0"}).catch(()=>{});
  }
}

// a phone photo is made smaller before it is sent
function shrink(file){
  return new Promise(res=>{
    const url=URL.createObjectURL(file),im=new Image();
    im.onload=()=>{
      const k=Math.min(1,1600/Math.max(im.width,im.height)),c=document.createElement("canvas");
      c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);
      c.getContext("2d").drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(url);
      c.toBlob(b=>res(b||file),"image/jpeg",.85);
    };
    im.onerror=()=>{URL.revokeObjectURL(url);res(file)};
    im.src=url;
  });
}
async function send(kind,area,text,file){
  const fd=new FormData();fd.append("kind",kind);fd.append("area",area);fd.append("text",text);
  if(file)fd.append("shot",await shrink(file),"shot.jpg");
  return api("/api/support",{method:"POST",body:fd,raw:true});
}
// an app server without Help & Support yet answers "Not found"
const errText=e=>e.message==="Not found"?st("This is not ready yet. Email us:")+" "+MAIL:e.message;

function problem(){
  const AREAS=[["live","Live"],["room","Room"],["messages","Messages"],["post","Post"],["account","Account"],["other","Other"]];
  let area="other",file=null,busy=false;
  frame(st("Report a problem"),`<div class="glass" style="padding:14px">
    <p class="mut" style="font-size:13px;margin:0 0 6px">${esc(st("Where is the problem?"))}</p>
    <div style="display:flex;flex-wrap:wrap;gap:6px">${AREAS.map(a=>`<button type="button" class="btn ${a[0]===area?"":"ghost"}" data-ar="${a[0]}">${esc(st(a[1]))}</button>`).join("")}</div>
    <p class="mut" style="font-size:13px;margin:16px 0 0">${esc(st("What happened?"))}</p>
    <textarea id="spT" maxlength="1500" style="min-height:130px" placeholder="${esc(st("Tell us in a few words..."))}"></textarea>
    <input type="file" id="spF" accept="image/*" hidden>
    <button type="button" class="btn ghost" id="spPic" style="width:100%;margin:8px 0;border-style:dashed;padding:18px">+ ${esc(st("Add a screenshot"))}</button>
    <button type="button" class="btn" id="spGo" style="width:100%">${esc(st("Send"))}</button>
    <div class="err" id="spE"></div>
  </div>`,help);
  document.querySelectorAll("[data-ar]").forEach(b=>b.onclick=()=>{area=b.dataset.ar;document.querySelectorAll("[data-ar]").forEach(x=>x.classList.toggle("ghost",x!==b))});
  $("spPic").onclick=()=>$("spF").click();
  $("spF").onchange=e=>{file=e.target.files[0]||null;$("spPic").textContent=file?"✓ "+st("Screenshot added"):"+ "+st("Add a screenshot")};
  $("spGo").onclick=async()=>{
    const text=$("spT").value.trim();if(!text||busy){$("spT").focus();return}
    busy=true;$("spGo").disabled=true;$("spE").textContent="";
    try{await send("problem",area,text,file);toast(st("Sent. The answer will come here."));chat()}
    catch(e){const box=$("spE");if(box)box.textContent=errText(e);const b=$("spGo");if(b)b.disabled=false;busy=false}
  };
}

// one message, as both sides see it; "mine" = sent by the person who is looking
function bubble(m,mine,who){
  return `<div style="display:flex;justify-content:${mine?"flex-end":"flex-start"};margin:8px 0"><div style="max-width:82%;background:${mine?"rgba(212,175,55,.18)":"var(--card)"};border:1px solid var(--line);border-radius:16px;padding:9px 12px">
    ${who?`<div class="mut" style="font-size:11px;font-weight:700">${esc(who)}</div>`:""}
    <div style="white-space:pre-wrap;overflow-wrap:anywhere" dir="auto">${esc(m.text)}</div>
    ${m.shot?`<img data-shot="${m.id}" alt="" style="display:block;max-width:100%;max-height:260px;border-radius:10px;margin-top:6px">`:""}
    <div class="mut" style="font-size:11px">${esc(new Date(m.created_at*1000).toLocaleString())}</div></div></div>`;
}
// screenshots are private: they are fetched with the login, not by a public address
function loadShots(){
  document.querySelectorAll("img[data-shot]").forEach(img=>{
    fetch(API+"/api/support/img/"+img.dataset.shot,{headers:{Authorization:"Bearer "+token}}).then(r=>r.ok?r.blob():null).then(b=>{if(b)img.src=URL.createObjectURL(b)}).catch(()=>{});
  });
}
const composer=()=>`<div style="display:flex;gap:8px;align-items:flex-end;margin-top:10px"><textarea id="spT" maxlength="1500" style="min-height:48px;margin:0;flex:1" placeholder="${esc(st("Tell us in a few words..."))}"></textarea><button type="button" class="btn" id="spGo">${esc(st("Send"))}</button></div><div class="err" id="spE"></div>`;

async function chat(){
  frame(st("Message the support team"),`<div id="spList" class="mut" style="padding:10px 2px">${esc(st("Loading..."))}</div>${composer()}`,help);
  const mineNo=shown;
  const draw=list=>{
    const box=$("spList");if(!box||mineNo!==shown)return;
    box.className="";
    box.innerHTML=list.length?list.map(m=>bubble(m,!m.from_team,m.from_team?st("TinVin team"):"")).join(""):`<p class="mut">${esc(st("No messages yet."))}</p>`;
    loadShots();
  };
  $("spGo").onclick=async()=>{
    const t=$("spT"),text=t.value.trim();if(!text)return t.focus();
    const b=$("spGo");b.disabled=true;$("spE").textContent="";
    try{const d=await send("message","",text,null);t.value="";draw(d.msgs)}catch(e){$("spE").textContent=errText(e)}
    b.disabled=false;
  };
  try{draw((await api("/api/support")).msgs)}
  catch(e){const box=$("spList");if(box&&mineNo===shown)box.textContent=errText(e)}
}

function reportUser(){
  frame(st("Report a user"),`<div class="glass" style="padding:14px">
    <p class="mut" style="font-size:13px;margin:0">${esc(st("Write the username of the person"))}</p>
    <input id="spN" maxlength="21" autocomplete="off" autocapitalize="off" dir="ltr" placeholder="@username">
    <button type="button" class="btn" id="spGo" style="width:100%">${esc(st("Continue"))}</button>
    <div class="err" id="spE"></div>
    <p class="mut" style="font-size:13px;line-height:1.7">${esc(st("You can also open their profile, tap ⋯ and choose Report or Block."))}</p>
  </div>`,help);
  $("spGo").onclick=async()=>{
    const name=$("spN").value.trim().replace(/^@/,"");if(!name)return $("spN").focus();
    $("spE").textContent="";
    try{
      const d=await api("/api/user/"+encodeURIComponent(name));
      if(d.user.id===me.id)return;
      reportAccount(d.user);
    }catch(e){const box=$("spE");if(box)box.textContent=e.message}
  };
}

function account(){
  frame(st("Account help"),`<div class="glass">
    ${qa("Change password","Open the menu ☰, go to Account and tap Change password.")}
    ${qa("I forgot my password","Log out, then tap Forgot password on the sign-in page. We send a link to your email.")}
    ${qa("Deleted or closed account","A deleted account cannot be brought back. If your account was suspended and you think it is a mistake, email us:",mail())}
  </div>
  <div class="glass">${row("spM","mail","Message the support team","")}</div>`,help);
  $("spM").onclick=chat;
}

// ---------- the owner: every conversation, and answering ----------
async function helpAdmin(){
  if(!(typeof isAppOwner==="function"&&isAppOwner()))return go("support");
  frame(st("Messages from users"),`<div id="spList" class="mut" style="padding:10px 2px">${esc(st("Loading..."))}</div>`,help);
  const no=shown;
  try{
    const d=await api("/api/support/admin"),box=$("spList");if(!box||no!==shown)return;
    box.className="glass";
    box.innerHTML=d.list.length?d.list.map(u=>`<button type="button" class="srow" data-id="${u.id}">${av(u.username,u.avatar_key,38)}<span class="sl" style="min-width:0"><b>@${esc(u.username)}</b><br><span class="mut" dir="auto" style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(u.text)}</span></span>${u.unread?`<span class="pill">${u.unread}</span>`:""}</button>`).join(""):`<p class="mut">${esc(st("No messages yet."))}</p>`;
    box.querySelectorAll("[data-id]").forEach(b=>b.onclick=()=>talk(+b.dataset.id));
  }catch(e){const box=$("spList");if(box&&no===shown)box.textContent=errText(e)}
}
async function talk(uid){
  frame("",`<div id="spList" class="mut" style="padding:10px 2px">${esc(st("Loading..."))}</div>${composer()}`,helpAdmin);
  const no=shown;
  const draw=(list,name)=>{
    const box=$("spList");if(!box||no!==shown)return;
    if(name)document.querySelector("#spRoot .chh b").textContent="@"+name;
    box.className="";
    box.innerHTML=list.map(m=>bubble(m,!!m.from_team,m.kind==="problem"?"🛠 "+st("Report a problem")+(m.area?" · "+st({live:"Live",room:"Room",messages:"Messages",post:"Post",account:"Account",other:"Other"}[m.area]||"Other"):""):"")).join("");
    loadShots();
  };
  $("spGo").onclick=async()=>{
    const t=$("spT"),text=t.value.trim();if(!text)return t.focus();
    const b=$("spGo");b.disabled=true;$("spE").textContent="";
    try{const d=await post("/api/support/admin/"+uid,{text});t.value="";draw(d.msgs)}catch(e){$("spE").textContent=errText(e)}
    b.disabled=false;
  };
  try{const d=await api("/api/support/admin/"+uid);draw(d.msgs,d.user.username)}
  catch(e){const box=$("spList");if(box&&no===shown)box.textContent=errText(e)}
}
// the menu row stays hidden until the app server has Help & Support
let ready=false;
window.supportReveal=()=>{
  const show=()=>{const r=$("sHelp");if(r)r.classList.remove("hidden")};
  if(ready)return show();
  api("/api/support/ping").then(()=>{ready=true;show()}).catch(()=>{});
};
window.helpPage=help;window.helpChat=chat;window.helpAdminPage=helpAdmin;
})();
