(()=>{
const R={home:'خانه',models:'مدل‌ها',families:'خانواده',graph:'گراف',lab:'آزمایشگاه|الگوریتم',studio:'استودیو',comparison:'مقایسه',researchers:'پژوهشگر',papers:'مقاله',timeline:'خط زمان',gaps:'شکاف',glossary:'واژه',about:'درباره'};
const store=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify(v))}catch{return null}};
const d=document,box=d.createElement('div');box.id='ag';box.dir='rtl';
box.innerHTML=`<style>
#ag{position:fixed;z-index:2147483000;font:14px Vazirmatn,sans-serif;color:#e8f1ff}
#ag *{box-sizing:border-box}
#ag .fab{position:fixed;left:16px;bottom:calc(16px + env(safe-area-inset-bottom));width:52px;height:52px;padding:0;display:grid;place-items:center;border-radius:16px;color:#9fd3ff;background:linear-gradient(145deg,rgba(40,56,82,.75),rgba(8,12,20,.85));border:1px solid rgba(159,211,255,.28);box-shadow:inset 1px 1px 0 rgba(255,255,255,.12),0 10px 30px rgba(0,0,0,.5);backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px)}
body:has(.atlas-drawer-backdrop) #ag .fab{display:none}
#ag .p{position:fixed;inset:0;background:#0b1220;display:none;flex-direction:column;padding:10px;gap:8px;padding-top:calc(10px + env(safe-area-inset-top))}
#ag .p.on{display:flex}
#ag nav{display:flex;gap:6px;flex-wrap:wrap}
#ag button,#ag input,#ag textarea{font:inherit;background:#16213a;color:#e8f1ff;border:1px solid #33476b;border-radius:8px;padding:8px}
#ag .v{flex:1;min-height:0;display:none;flex-direction:column;gap:6px}
#ag .v.on{display:flex}
#ag .log{flex:1;overflow:auto;white-space:pre-wrap}
#ag .log div{margin:6px 0;padding:8px;border-radius:8px;background:#16213a}
#ag textarea{flex:1;direction:ltr;font-family:monospace}
#ag iframe{flex:1;background:#fff;border:0;border-radius:8px}
</style>
<button class="fab" aria-label="دستیار"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M11 3l1.8 5.4a3 3 0 0 0 1.9 1.9L20 12l-5.3 1.7a3 3 0 0 0-1.9 1.9L11 21l-1.8-5.4a3 3 0 0 0-1.9-1.9L2 12l5.3-1.7a3 3 0 0 0 1.9-1.9z"/><path d="M19 3v4M17 5h4"/></svg></button>
<div class="p">
<nav><button data-t="chat">گفتگو</button><button data-t="code">کد</button><button data-t="test">تست</button><button data-t="set">تنظیمات</button><button data-t="x">✕</button></nav>
<div class="v on" data-v="chat"><div class="log"></div><input class="q" placeholder="ایده یا دستور… (راهنما)"><button class="go">ارسال</button></div>
<div class="v" data-v="code"><textarea spellcheck="false" placeholder="HTML"></textarea><button class="run">▶ اجرا و تست</button><button class="dl">⬇ دانلود index.html</button></div>
<div class="v" data-v="test"><iframe sandbox="allow-scripts allow-modals"></iframe><div class="err">هنوز اجرا نشده</div><button class="fix">🔧 رفع خطا با ایجنت</button></div>
<div class="v" data-v="set"><label><input type="checkbox" class="cl"> استفاده از Claude</label><input class="url" placeholder="آدرس سازگار با OpenAI (…/chat/completions)"><input class="model" placeholder="نام مدل"><input class="key" type="password" placeholder="کلید API"><button class="save">ذخیره</button><small>کلید فقط در حافظهٔ همین مرورگر می‌ماند. آن را داخل گیتهاب نگذارید.</small></div>
</div>`;
d.body.appendChild(box);
const $=s=>box.querySelector(s),log=$('.log'),code=$('textarea'),frame=$('iframe'),err=$('.err');
const tab=t=>box.querySelectorAll('.v').forEach(v=>v.classList.toggle('on',v.dataset.v===t));
const say=(t,me)=>{const e=d.createElement('div');e.textContent=(me?'شما: ':'')+t;log.appendChild(e);log.scrollTop=1e9;return e};
const cfg=store('ag_cfg')||{};
$('.cl').checked=!!cfg.cl;['url','model','key'].forEach(k=>$('.'+k).value=cfg[k]||'');
$('.cl').onchange=e=>{if(e.target.checked&&!$('.model').value)$('.model').value='claude-sonnet-5-5'};
$('.save').onclick=()=>{cfg.cl=$('.cl').checked;['url','model','key'].forEach(k=>cfg[k]=$('.'+k).value.trim());store('ag_cfg',cfg);tab('chat');say('ذخیره شد.')};
code.value=store('ag_code')||'';code.oninput=()=>store('ag_code',code.value);
let errors=[];
function run(){errors=[];err.textContent='✅ خطایی دیده نشده';tab('test');
frame.srcdoc='<script>onerror=(m,s,l)=>parent.postMessage({agErr:m+" (line "+l+")"},"*");onunhandledrejection=e=>parent.postMessage({agErr:String(e.reason)},"*")<\/script>'+code.value}
addEventListener('message',e=>{if(e.source===frame.contentWindow&&e.data&&e.data.agErr){errors.push(e.data.agErr);err.textContent='❌ '+errors.join(' | ')}});
const history=[];
async function ask(text){
 const sys='You are an assistant inside The AI Atlas web app. Reply in Persian. Help turn ideas into prototypes. When building, return ONE complete self-contained HTML file in a ```html block.';
 history.push({role:'user',content:text+(code.value?'\n\nCurrent code:\n'+code.value:'')});
 const msgs=history.slice(-5);if(msgs[0].role!=='user')msgs.shift();
 const res=await fetch(cfg.cl?'https://api.anthropic.com/v1/messages':cfg.url,{method:'POST',
  headers:cfg.cl?{'content-type':'application/json','x-api-key':cfg.key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'}:{'content-type':'application/json',authorization:'Bearer '+cfg.key},
  body:JSON.stringify(cfg.cl?{model:cfg.model,max_tokens:8000,system:sys,messages:msgs}:{model:cfg.model,messages:[{role:'system',content:sys},...msgs]})});
 const j=await res.json();if(!res.ok){history.pop();throw Error(j.error?.message||res.status)}
 const out=cfg.cl?j.content.map(c=>c.text||'').join(''):j.choices[0].message.content;
 history.push({role:'assistant',content:out});return out}
const template=idea=>`<!doctype html><html lang="fa" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><body style="font-family:sans-serif;padding:16px"><h2 id="t"></h2><input id="i" placeholder="مورد جدید"><button onclick="if(i.value){l.insertAdjacentHTML('beforeend','<li></li>');l.lastChild.textContent=i.value;i.value=''}">افزودن</button><ul id="l"></ul><script>t.textContent=${JSON.stringify(idea).replace(/</g,'\\u003c')}<\/script></body></html>`;
async function handle(q){
 say(q,1);const low=q.toLowerCase();
 if(q==='راهنما')return say('دستورها:\n• برو مدل‌ها / برو مقاله / برو گراف / برو آزمایشگاه\n• جستجو transformer\n• ایده: …\n• بساز: …\n• تست\nبا کلید API (تنظیمات) هر درخواستی را می‌فهمم و کد می‌نویسم.');
 if(q==='تست'){run();return}
 if(q.startsWith('برو ')){const k=Object.keys(R).find(k=>new RegExp(R[k]+'|'+k).test(low));if(k&&window.atlas){window.atlas.navigateTo(k);box.querySelector('.p').classList.remove('on');return}return say('این بخش را پیدا نکردم.')}
 if(q.startsWith('جستجو ')){const s=low.slice(6).trim(),m=(window.atlasModels||[]).filter(m=>JSON.stringify([m.id,m.name]).toLowerCase().includes(s)).slice(0,6);
  if(!m.length)return say('مدلی پیدا نشد.');m.forEach(x=>{const e=say('باز کردن: '+(x.name?.fa||x.name?.en||x.name||x.id));e.onclick=()=>{window.atlas.openModelDossier(x.id);box.querySelector('.p').classList.remove('on')}});return}
 if(q.startsWith('ایده')){const l=store('ag_ideas')||[];const t=q.replace(/^ایده\s*:?/,'').trim();if(t){l.push(t);store('ag_ideas',l)}return say('ایده‌ها:\n'+l.map((x,i)=>i+1+'. '+x).join('\n'))}
 if(!cfg.key){if(q.startsWith('بساز')){code.value=template(q.replace(/^بساز\s*:?/,'').trim()||'نمونه');store('ag_code',code.value);say('بدون کلید API فقط یک قالب سادهٔ فهرست می‌سازم.');return run()}return say('برای پاسخ هوشمند، کلید API را در تنظیمات وارد کنید. «راهنما» دستورهای آفلاین را نشان می‌دهد.')}
 const w=say('در حال فکر کردن…');
 try{const out=await ask(q),m=out.match(/```html\s*([\s\S]*?)```/);w.textContent=(m?out.replace(m[0],'[کد در تب «کد»]'):out);if(m){code.value=m[1];store('ag_code',code.value);run()}}
 catch(e){w.textContent='❌ خطا: '+e.message}}
const send=()=>{const q=$('.q').value.trim();if(q){$('.q').value='';handle(q)}};
$('.go').onclick=send;$('.q').onkeydown=e=>{if(e.key==='Enter')send()};
$('.fab').onclick=()=>$('.p').classList.add('on');
box.querySelectorAll('nav button').forEach(b=>b.onclick=()=>b.dataset.t==='x'?$('.p').classList.remove('on'):tab(b.dataset.t));
$('.run').onclick=run;
$('.fix').onclick=()=>{tab('chat');handle(errors.length?'این خطاها را رفع کن: '+errors.join('; '):'کد را بررسی و بهتر کن')};
$('.dl').onclick=()=>{const a=d.createElement('a');a.href=URL.createObjectURL(new Blob([code.value],{type:'text/html'}));a.download='index.html';a.click()};
say('سلام! من دستیار اطلس هستم. «راهنما» را بفرستید.');
})();
