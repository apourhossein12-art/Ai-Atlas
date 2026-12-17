(()=>{
const d=document,ag=d.getElementById('ag');if(!ag)return;
d.head.insertAdjacentHTML('beforeend',`<style>
body::before,body::after{content:"";position:fixed;top:0;bottom:0;width:2px;z-index:2147483647;pointer-events:none;background:linear-gradient(transparent,#9fd3ff 25%,#4f8cff 75%,transparent);box-shadow:0 0 12px 1px rgba(110,180,255,.55)}
body::before{left:0}body::after{right:0}
#ag .ex{overflow:auto}#ag .ex>*{flex:none}#ag .ex textarea{min-height:220px;direction:ltr;text-align:left;font:13px/1.6 ui-monospace,Menlo,monospace}#ag select{-webkit-appearance:none;appearance:none;font:inherit;background:#16213a;color:#e8f1ff;border:1px solid #33476b;border-radius:8px;padding:10px}#ag input[type=file]::file-selector-button{font:inherit;background:#24365c;color:#e8f1ff;border:0;border-radius:6px;padding:6px 10px}#ag .ex pre:empty{display:none}#ag .ex pre{font-family:Vazirmatn,Tahoma,sans-serif;line-height:1.9;text-align:start;unicode-bidi:plaintext;margin:0;white-space:pre-wrap;background:#16213a;padding:10px;border-radius:8px}
</style>`);
const nav=ag.querySelector('nav'),panel=ag.querySelector('.p');
nav.insertAdjacentHTML('afterbegin','<button class="xt">🧪 آزمایش</button>');
panel.insertAdjacentHTML('beforeend',`<div class="v ex" data-v="exp">
<input class="idea" placeholder="۱) ایدهٔ شما">
<select class="kind"><option value="ts">پیش‌بینی سری زمانی (یک ستون)</option><option value="reg">رگرسیون (ستون آخر = هدف)</option><option value="cls">دسته‌بندی (ستون آخر = برچسب عددی)</option></select>
<label>۲) دادهٔ CSV عددی (خالی = دادهٔ مصنوعی نمونه) <input type="file" class="file" accept=".csv,.txt"></label>
<button class="ai">۳) طراحی آزمایش و کد با هوش مصنوعی (نیاز به کلید)</button>
<pre class="plan" dir="auto">بدون کلید: کد نمونه (ویژگی‌های تصادفی فوریه) را ویرایش و اجرا کنید.</pre>
<textarea class="src" spellcheck="false"></textarea>
<button class="go2">۴) اجرا و سنجش</button><pre class="out" dir="auto"></pre>
<button class="rep">⬇ دانلود گزارش کامل</button></div>`);
const $=s=>ag.querySelector('.ex '+s);
ag.querySelector('.xt').onclick=()=>ag.querySelectorAll('.v').forEach(v=>v.classList.toggle('on',v.dataset.v==='exp'));
$('.src').value=`// fit(X, y) returns predict(x)
// helpers: ridge(X, y, lambda), rng(), cls
function fit(X, y) {
  const W = Array.from({length: 40}, () => X[0].map(() => (rng() - .5) * 2));
  const phi = x => x.concat(W.map((w, i) => Math.cos(w.reduce((s, v, j) => s + v * x[j], i))));
  const F = X.map(phi);
  if (!cls) { const m = ridge(F, y, 1); return x => m(phi(x)); }
  const ms = [...new Set(y)].map(c => [c, ridge(F, y.map(v => +(v === c)), 1)]);
  return x => ms.map(([c, m]) => [c, m(phi(x))]).sort((a, b) => b[1] - a[1])[0][0];
}`;
function work(){onmessage=e=>{try{
let {rows,kind,src}=e.data,seed=1;const cls=kind==='cls';
const rng=()=>(seed=(seed*48271)%2147483647)/2147483647;
const mean=a=>a.reduce((s,v)=>s+v,0)/a.length,sd=a=>Math.sqrt(mean(a.map(v=>(v-mean(a))**2)));
function ridge(X,y,l){const A=X.map(r=>[1,...r]),n=A[0].length,M=Array.from({length:n},(_,i)=>{const r=Array.from({length:n},(_,j)=>A.reduce((s,a)=>s+a[i]*a[j],i===j&&i?l:0));r.push(A.reduce((s,a,k)=>s+a[i]*y[k],0));return r});
for(let c=0;c<n;c++){let p=c;for(let r=c+1;r<n;r++)if(Math.abs(M[r][c])>Math.abs(M[p][c]))p=r;[M[c],M[p]]=[M[p],M[c]];for(let r=0;r<n;r++)if(r!==c){const f=M[r][c]/(M[c][c]||1e-12);for(let k=c;k<=n;k++)M[r][k]-=f*M[c][k]}}
const w=M.map((r,i)=>r[n]/(r[i]||1e-12));return x=>x.reduce((s,v,i)=>s+v*w[i+1],w[0])}
const top=a=>{const c={};a.forEach(v=>c[v]=(c[v]||0)+1);return +Object.keys(c).sort((p,q)=>c[q]-c[p])[0]};
const knn=(X,y)=>x=>{const n=X.map((r,i)=>[r.reduce((s,v,j)=>s+(v-x[j])**2,0),y[i]]).sort((a,b)=>a[0]-b[0]).slice(0,5).map(a=>a[1]);return cls?top(n):mean(n)};
let data=kind==='ts'?rows.slice(8).map((r,i)=>[...rows.slice(i,i+8).map(q=>q[0]),r[0]]):rows;
if(data.length<30)throw Error('حداقل ۳۰ نمونه لازم است');
const user=new Function('ridge','rng','cls',src+';return fit')(ridge,rng,cls);
const M={'ایدهٔ شما':user,'kNN (k=5)':knn};
if(cls){M['اکثریت']=(X,y)=>{const c=top(y);return()=>c}}else{M['خطی ridge']=(X,y)=>ridge(X,y,1);M[kind==='ts'?'مقدار قبلی':'میانگین']=(X,y)=>{const m=mean(y);return kind==='ts'?x=>x[x.length-1]:()=>m}}
const folds=kind==='ts'?5:10,res={};
for(let f=0;f<folds;f++){seed=f+1;let tr,te;const n=data.length;
if(kind==='ts'){const s=Math.floor(n*(.5+f*.1)),end=Math.floor(n*(.6+f*.1));tr=data.slice(0,s);te=data.slice(s,end)}
else{const a=data.map(r=>[rng(),r]).sort((p,q)=>p[0]-q[0]).map(p=>p[1]),s=Math.floor(n*.7);tr=a.slice(0,s);te=a.slice(s)}
const k=tr[0].length-1,mu=[...Array(k)].map((_,j)=>mean(tr.map(r=>r[j]))),sg=mu.map((_,j)=>sd(tr.map(r=>r[j]))||1),z=r=>mu.map((m,j)=>(r[j]-m)/sg[j]);
const X=tr.map(z),y=tr.map(r=>r[k]);
for(const name in M){seed=100+f;const raw=kind==='ts'&&name==='مقدار قبلی',p=M[name](X.map(r=>r.slice()),y.slice());
const out=te.map(r=>[p(raw?r.slice(0,k):z(r)),r[k]]);if(out.some(o=>!Number.isFinite(o[0])))throw Error(name+': خروجی نامعتبر');
(res[name]=res[name]||[]).push(cls?mean(out.map(o=>+(o[0]===o[1]))):Math.sqrt(mean(out.map(o=>(o[0]-o[1])**2))))}}
const mine=res['ایدهٔ شما'],base=Object.keys(res).slice(1).sort((a,b)=>(mean(res[a])-mean(res[b]))*(cls?-1:1))[0];
const diff=mine.map((v,i)=>cls?v-res[base][i]:res[base][i]-v),wins=diff.filter(v=>v>0).length;
postMessage({text:`معیار: ${cls?'دقت (بیشتر بهتر)':'RMSE (کمتر بهتر)'} | نمونه: ${data.length} | تکرار: ${folds}\n`+Object.entries(res).map(([n,v])=>`${n}: ${mean(v).toFixed(4)} ± ${sd(v).toFixed(4)}`).join('\n')+`\n\nبهترین خط مبنا: ${base}\nبرد ایده: ${wins} از ${folds}\nمیانگین بهبود: ${mean(diff).toFixed(4)}\nنتیجه: ${mean(diff)>0&&wins>=folds*.8?'ایده در این داده بهتر بود':'برتری ایده نشان داده نشد'}\n(این آزمون معناداری آماری نیست.)`})
}catch(x){postMessage({text:'❌ '+x.message,fail:1})}}}
let last='';
const synth=k=>[...Array(240)].map((_,i)=>{const n=Math.sin(i*91.7)*.15;if(k==='ts')return[Math.sin(i/6)+.5*Math.sin(i/17)+n];const a=Math.sin(i*12.9),b=Math.cos(i*7.3),t=a*b+a*a;return[a,b,k==='cls'?+(t+n>.4):t+n]});
$('.go2').onclick=async()=>{const kind=$('.kind').value,f=$('.file').files[0];let rows=synth(kind),dn='دادهٔ مصنوعی';
if(f){dn=f.name;rows=(await f.text()).trim().split(/\r?\n/).map(l=>l.split(/[,;\t]/).map(v=>v.trim()===''?NaN:+v)).filter(r=>r.every(Number.isFinite));if(!rows.length||rows.some(r=>r.length!==rows[0].length))return $('.out').textContent='❌ CSV نامعتبر'}
const url=URL.createObjectURL(new Blob(['('+work+')()'])),w=new Worker(url),src=$('.src').value,idea=$('.idea').value,plan=$('.plan').textContent;
$('.go2').disabled=true;$('.out').textContent='در حال اجرا…';last='';
const done=t=>{clearTimeout(tm);w.terminate();URL.revokeObjectURL(url);$('.go2').disabled=false;$('.out').textContent=t.replace(/-?\d+\.\d+( ± \d+\.\d+)?/g,'\u2066$&\u2069');$('.out').scrollIntoView({behavior:'smooth'})};
const tm=setTimeout(()=>done('❌ بیش از ۶۰ ثانیه طول کشید'),60000);
w.onmessage=e=>{done(e.data.text);if(!e.data.fail)last=`# گزارش آزمایش\n\n## ایده\n${idea}\n\n## طرح\n${plan}\n\n## روش\nداده: ${dn} (${rows.length} سطر، نادیده گرفتن سطرهای غیرعددی). ${kind==='ts'?'۸ تأخیر، ۵ برش زمانی با پنجرهٔ گسترشی.':'۱۰ تقسیم تصادفی ۷۰/۳۰ با بذر ثابت.'} استانداردسازی فقط با دادهٔ آموزش.\n\n## نتایج\n${e.data.text}\n\n## کد\n\`\`\`js\n${src}\n\`\`\`\n`};
w.postMessage({rows,kind,src})};
$('.ai').onclick=async()=>{let c={};try{c=JSON.parse(localStorage.getItem('ag_cfg'))||{}}catch{}
if(!c.key)return $('.plan').textContent='اول کلید را در تنظیمات وارد کنید.';
const sys='Design a machine learning experiment for the idea. Reply ONLY with JSON {"plan":"Persian text: research question, hypothesis, variables, data requirements, limitations, and how faithfully the code represents the idea","code":"JavaScript defining function fit(X,y) that returns predict(x). Available: ridge(X,y,lambda) returning a predict function, rng(), boolean cls. No imports."}',u=`Task: ${$('.kind').value}. Idea: ${$('.idea').value}`;
$('.plan').textContent='در حال طراحی…';
try{const r=await fetch(c.cl?'https://api.anthropic.com/v1/messages':c.url,{method:'POST',headers:c.cl?{'content-type':'application/json','x-api-key':c.key,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'}:{'content-type':'application/json',authorization:'Bearer '+c.key},body:JSON.stringify(c.cl?{model:c.model,max_tokens:8000,system:sys,messages:[{role:'user',content:u}]}:{model:c.model,messages:[{role:'system',content:sys},{role:'user',content:u}]})});
const j=await r.json();if(!r.ok)throw Error(j.error?.message||r.status);const t=c.cl?j.content.map(x=>x.text||'').join(''):j.choices[0].message.content,o=JSON.parse(t.slice(t.indexOf('{'),t.lastIndexOf('}')+1));$('.plan').textContent=o.plan;$('.src').value=o.code;$('.out').textContent='';last=''}catch(e){$('.plan').textContent='❌ '+e.message}};
$('.rep').onclick=()=>{if(!last)return $('.out').textContent='اول آزمایش را اجرا کنید.';const a=d.createElement('a');a.href=URL.createObjectURL(new Blob([last],{type:'text/markdown'}));a.download='experiment.md';a.click()};
})();
