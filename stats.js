// Ms. Minx Plays… stats: tonight's numbers, past nights, and the "Done playing?" finale.
(function(){
const J=k=>{try{return JSON.parse(localStorage.getItem(k))||{}}catch(e){return{}}};
const W=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const lab=n=>window.Roster&&Roster.label?Roster.label(n):n;
const SUBN='Ms. Minx’s Sub';
const HOURS=8; // a gap this long starts a new night

// every game, what it stores, and how it scores
const GAMES=[
 {id:'tod',t:'Truth, Dare or Drink',f:'truth-or-dare.html',p:v=>v.done||0,w:v=>v.done||0,l:v=>(v.sips||0)+(v.passes||0)},
 {id:'pic',t:'Pictionary',f:'pictionary.html',p:v=>(v.guessed||0)+(v.drawn||0),w:v=>(v.guessed||0)+(v.drawn||0),l:()=>0},
 {id:'th',t:'30 Seconds',f:'30-seconds.html',p:v=>v.pts||0,w:()=>0,l:()=>0},
 {id:'hu',t:'Heads Up',f:'heads-up.html',p:v=>v.pts||0,w:()=>0,l:()=>0},
 {id:'cf',t:'Chasers and Fish',f:'chasers-and-fish.html',p:v=>(v.wins||0)*2,w:v=>v.wins||0,l:v=>Math.max(0,(v.games||0)-(v.wins||0))},
 {id:'wm',t:'Oh My God, The Killer!',f:'wink-murder.html',p:v=>(v.wins||0)*2,w:v=>v.wins||0,l:v=>Math.max(0,(v.games||0)-(v.wins||0))},
 {id:'sar',t:'Sardines',f:'sardines.html',p:v=>Math.max(0,(v.f||0)*2+Math.max(0,(v.r||0)-(v.l||0))-(v.l||0)),w:v=>v.f||0,l:v=>v.l||0},
 {id:'kc',t:'Kings Cup',f:'kings-cup.html',p:v=>(v.gold||0)*2+(v.kings||0),w:v=>v.gold||0,l:v=>v.cups||0},
 {id:'stfu',t:'Shut the Fuck Up',f:'shut-up.html',p:v=>(v.wins||0)*2,w:v=>v.wins||0,l:v=>v.yaps||0},
 {id:'wild',t:'Wild mode',f:'wild.html',p:v=>(v.wins||0)*3,w:v=>v.wins||0,l:v=>Math.max(0,(v.games||0)-(v.wins||0))},
 {id:'fd',t:'Move, Bitch',f:'freeze-dance.html',p:()=>0,w:()=>0,l:()=>0},
 {id:'pt',t:'Pillow Talk',f:'pillow-talk.html',p:()=>0,w:()=>0,l:()=>0}
];
const BY={};GAMES.forEach(g=>BY[g.id]=g);

function raw(){
 const sa=J('grablish-sar'),sar={};
 [...new Set([...Object.keys(sa.rounds||{}),...Object.keys(sa.firsts||{}),...Object.keys(sa.losses||{})])].forEach(n=>sar[n]={f:(sa.firsts||{})[n]||0,l:(sa.losses||{})[n]||0,r:(sa.rounds||{})[n]||0});
 const th={};Object.entries(J('grablish-30').pts||{}).forEach(([n,v])=>th[n]={pts:+v||0});
 return{tod:J('grablish-tod-board'),pic:J('grablish-pic-board'),th,hu:J('grablish-hu-board'),cf:J('grablish-cf').board||{},wm:J('grablish-wm-board'),sar,kc:J('grablish-kc-board'),stfu:J('grablish-stfu-board'),wild:J('grablish-wild-board')};
}
const BEST=new Set(['best']);
function diff(cur,base){ // tonight = now minus the snapshot taken when the night began
 const out={};
 Object.entries(cur).forEach(([g,players])=>{const bg=(base||{})[g]||{};
  Object.entries(players||{}).forEach(([n,v])=>{if(!v||typeof v!=='object')return;const b=bg[n]||{},d={};let any=false;
   Object.keys(v).forEach(k=>{const x=+v[k]||0,y=+b[k]||0;const r=BEST.has(k)?(x>y?x:0):Math.max(0,x-y);if(r){d[k]=r;any=true}});
   if(any)(out[g]||(out[g]={}))[n]=d})});
 return out;
}
function night(){
 let N=J('grablish-night');const now=Date.now();
 if(!N.start||now-(N.last||N.start)>HOURS*3600e3){if(N.start)archive(N);N={start:now,last:now,base:raw(),plays:{},ms:{}};W('grablish-night',N)}
 return N;
}
function touch(N){N.last=Date.now();W('grablish-night',N)}

function summary(data){ // totals per player from a {game:{player:{...}}} map
 const T={};
 Object.entries(data).forEach(([g,players])=>{const G=BY[g];if(!G)return;
  Object.entries(players).forEach(([n,v])=>{if(n===SUBN)return;const t=T[n]||(T[n]={n,p:0,w:0,l:0,games:{}});
   const p=G.p(v),w=G.w(v),l=G.l(v);t.p+=p;t.w+=w;t.l+=l;if(p||w||l)t.games[g]=(t.games[g]||0)+p})});
 return Object.values(T).filter(t=>t.p||t.w||t.l).sort((a,b)=>b.p-a.p||b.w-a.w||a.l-b.l);
}
function topGame(t){let best=null;Object.entries(t.games).forEach(([g,p])=>{if(!best||p>best[1])best=[g,p]});return best?{g:best[0],t:BY[best[0]].t,p:best[1]}:null}
function archive(N){
 const d=diff(raw(),N.base),s=summary(d);
 if(!s.length&&!Object.keys(N.plays||{}).length)return;
 const list=J('grablish-nights');const arr=Array.isArray(list)?list:[];
 arr.unshift({start:N.start,end:N.last||Date.now(),ms:Object.values(N.ms||{}).reduce((a,b)=>a+b,0),games:Object.keys(N.plays||{}).length,
  top:s.slice(0,3).map(t=>({n:t.n,p:t.p,g:(topGame(t)||{}).t||''})),players:s.length});
 W('grablish-nights',arr.slice(0,30));
}
function tonight(){const N=night();return{N,d:diff(raw(),N.base)}}
function allTime(){return raw()}

// time spent per game tonight
const page=(location.pathname.split('/').pop()||'index.html');
const here=GAMES.find(g=>g.f===page);
night();
let tapW=0;const tapped=()=>{const n=Date.now();if(n-tapW<20000)return;tapW=n;night();const M=J('grablish-night');if(!M.start)return;M.tap=n;M.last=n;W('grablish-night',M)};
addEventListener('pointerdown',tapped,true);addEventListener('keydown',tapped,true);
if(here){
 const N=night();N.plays[here.id]=(N.plays[here.id]||0)+1;touch(N);
 let t0=document.hidden?0:Date.now();
 const IDLE=6*3600e3; // after 6 hours without a tap, Time together stops counting
 const flush=()=>{if(!t0)return;const n=Date.now(),M=J('grablish-night');if(!M.start){t0=n;return}const lastTap=M.tap||M.last||M.start,stop=lastTap+IDLE,add=Math.max(0,Math.min(n,stop)-Math.max(t0,M.start));M.ms=M.ms||{};if(add)M.ms[here.id]=(M.ms[here.id]||0)+add;W('grablish-night',M);t0=n};
 setInterval(()=>{if(!document.hidden)flush()},15000);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){flush();t0=0}else t0=Date.now()});
 addEventListener('pagehide',flush);
}

const mmss=ms=>{const t=Math.round((ms||0)/1000);return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')};
const dur=ms=>{const m=Math.round((ms||0)/60000);return m<60?m+' min':Math.floor(m/60)+'h '+String(m%60).padStart(2,'0')+'m'};
const TIARA=(w,h)=>'<span class="crownE" aria-hidden="true" style="font-size:'+Math.round(h*1.05)+'px;line-height:1;display:inline-block">👑</span>';
const LOGO='<svg width="64" height="64" viewBox="-20 -16 200 200" aria-hidden="true"><circle cx="80" cy="84" r="100" fill="#F4EBDC"/><g transform="translate(80 84) scale(.68) translate(-80 -92)"><path d="M40 40 Q80 70 120 40 L120 110 Q120 150 80 150 Q40 150 40 110 Z" fill="#D42A65"/><path d="M80 62 L80 130" stroke="#8C0F3C" stroke-width="7" stroke-linecap="round"/><path d="M28 40 Q80 78 132 40" fill="none" stroke="#2B0609" stroke-width="10" stroke-linecap="round"/></g></svg>';

// fun awards, only shown when someone actually earned them
function awards(d,N){
 const out=[],each=(g,f)=>{const m={};Object.entries(d[g]||{}).forEach(([n,v])=>{if(n===SUBN)return;const x=f(v);if(x>0)m[n]=(m[n]||0)+x});return m};
 const add=(e,label,m,fmt)=>{const top=Object.entries(m).sort((a,b)=>b[1]-a[1])[0];if(top)out.push({e,label,n:top[0],v:fmt?fmt(top[1]):top[1]})};
 const merge=(...ms)=>{const r={};ms.forEach(m=>Object.entries(m).forEach(([n,v])=>r[n]=(r[n]||0)+v));return r};
 add('😈','Dare devil',each('tod',v=>v.done||0),v=>v+' dare'+(v===1?'':'s')+' done');
 add('🍷','Thirstiest',merge(each('tod',v=>v.sips||0),each('kc',v=>v.cups||0)),v=>v+' drink'+(v===1?'':'s'));
 add('🧠','Sharpest mind',merge(each('pic',v=>v.guessed||0),each('hu',v=>v.pts||0),each('th',v=>v.pts||0)),v=>v+' guessed');
 add('🎨','Picasso',each('pic',v=>v.drawn||0),v=>v+' drawing'+(v===1?'':'s')+' guessed');
 add('📱','Best Heads Up round',each('hu',v=>v.best||0),v=>v+' in one go');
 add('🗣️','Biggest yapper',each('stfu',v=>v.yaps||0),v=>v+' yap'+(v===1?'':'s'));
 add('🤫','Quietest queen',each('stfu',v=>v.wins||0),v=>v+' win'+(v===1?'':'s'));
 add('🔪','Sneakiest Killer',each('wm',v=>v.kill||0),v=>v+' kill win'+(v===1?'':'s'));
 add('🕵🏾','Top Detective',each('wm',v=>v.det||0),v=>v+' catch'+(v===1?'':'es'));
 add('🐟','Sardine sniffer',each('sar',v=>v.f||0),v=>v+' first find'+(v===1?'':'s'));
 add('♛','Most Kings drawn',each('kc',v=>v.kings||0));
 add('✨','Golden child',each('kc',v=>v.gold||0),v=>v+' gold card'+(v===1?'':'s'));
 add('🔥','Lu-zer magnet',each('kc',v=>v.luzer||0),v=>v+' Lu-zer card'+(v===1?'':'s'));
 add('😈','Wild mode tiaras',each('wild',v=>v.wins||0));
 if(N){const ms=N.ms||{},tot=Object.values(ms).reduce((a,b)=>a+b,0),fav=Object.entries(ms).sort((a,b)=>b[1]-a[1])[0];
  if(tot>60000)out.unshift({e:'⏱️',label:'Time together',n:'',v:dur(tot)});
  const gp=Object.keys(N.plays||{}).length;if(gp)out.unshift({e:'🎮',label:'Games played',n:'',v:gp+' game'+(gp===1?'':'s')});
  if(fav&&fav[1]>60000)out.push({e:'💖',label:'Tonight’s favourite',n:'',v:BY[fav[0]].t+' · '+dur(fav[1])})
  if(N.waters)out.push({e:'💧',label:'Water breaks',n:'',v:N.waters+' round'+(N.waters===1?'':'s')+' of WATER'})}
 return out;
}

// ---------- the finale ----------
const CSS=`
.mmFin{position:fixed;inset:0;z-index:200;background:radial-gradient(circle at 50% 0%,#5A0E17 0%,#2B0609 60%,#1C0305 100%);color:#F4EBDC;overflow:auto;display:flex;justify-content:center;padding:22px 16px 40px;font-family:'Nunito Sans',Arial,sans-serif}
.mmFin[hidden]{display:none!important}
.mmBox{width:100%;max-width:520px;text-align:center;margin:auto 0}
.mmFin h2,.mmFin h3,.mmFin .mmBig,.mmFin button{font-family:'Contrail One','Fredoka',Arial,sans-serif}
.mmFin h2{font-size:clamp(26px,7vw,38px);line-height:1.1;margin:10px 0 4px;font-weight:600}
.mmSub{color:#EAD7CF;margin:0 0 16px;font-size:16px}
.mmTabs{display:inline-flex;background:#420B12;border-radius:999px;padding:4px;margin:0 0 16px;gap:4px}
.mmTabs button{border:0;background:transparent;color:#F4EBDC;border-radius:999px;padding:8px 16px;font-size:15px;cursor:pointer;min-height:40px}
.mmTabs button[aria-selected="true"]{background:#F4EBDC;color:#2B0609}
.mmCover{width:100%;min-height:150px;border:0;border-radius:24px;background:#420B12;color:#F4EBDC;font-size:22px;cursor:pointer;padding:18px}
.mmCover small{display:block;font-family:'Nunito Sans',Arial,sans-serif;font-size:14px;color:#EAD7CF;margin-top:8px;font-weight:600}
.mmWin{background:#F4EBDC;color:#2B0609;border-radius:24px;padding:18px 16px 16px;animation:mmPop .5s cubic-bezier(.2,1.4,.4,1);position:relative}
.mmWin .mmBig{font-size:clamp(34px,10vw,52px);line-height:1.05;margin:4px 0 6px;word-break:break-word}
.mmWin p{margin:0;font-weight:700}
@keyframes mmPop{from{transform:scale(.6);opacity:0}to{transform:none;opacity:1}}
.mmPod{display:grid;grid-template-columns:1fr 1.3fr .9fr;gap:8px;align-items:end;margin:18px 0 6px}
.mmStep{background:#420B12;border-radius:18px 18px 8px 8px;padding:10px 6px;min-width:0}
.mmStep b{display:block;font-size:15px;word-break:break-word;margin:4px 0 2px}
.mmStep .mmPlace{font-family:'Contrail One','Fredoka',Arial,sans-serif;font-size:26px;color:#E9C46A}
.mmStep small{display:block;color:#EAD7CF;font-size:12px;line-height:1.3}
.mmStep{display:flex;flex-direction:column;justify-content:flex-end;align-items:center}
.mmStep.s1{background:#C8102E;min-height:200px;padding:16px 8px 22px}.mmStep.s1 .mmPlace{font-size:40px}.mmStep.s1 b{font-size:20px}.mmStep.s1 small{font-size:13px}
.mmStep.s2{min-height:165px;padding-bottom:14px}.mmStep.s2 .mmPlace{font-size:30px}.mmStep.s2 b{font-size:16px}.mmStep.s2 small{font-size:12px}
.mmStep.s3{min-height:138px;opacity:.92}.mmStep.s3 .mmPlace{font-size:24px}.mmStep.s3 b{font-size:14px}.mmStep.s3 small{font-size:11px}
.mmLow{background:#420B12;border-radius:18px;padding:12px 14px;margin:10px 0 0}.mmLow span{display:block;color:#EAD7CF;font-size:12px;text-transform:uppercase;letter-spacing:.06em}.mmLow b{display:block;font-size:18px;margin:2px 0}.mmLow small{display:block;color:#EAD7CF;font-size:13px}.mmLow em{display:block;font-style:normal;font-family:'Contrail One','Fredoka',Arial,sans-serif;font-size:24px;color:#F07C8E;margin-top:6px}
.mmGrid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;margin:14px 0 4px;text-align:left}
.mmA{background:#420B12;border-radius:16px;padding:10px 12px;min-width:0}
.mmA i{font-style:normal;font-size:20px}.mmA span{display:block;color:#EAD7CF;font-size:12px;text-transform:uppercase;letter-spacing:.06em;margin-top:2px}
.mmA b{display:block;font-size:16px;word-break:break-word}.mmA em{display:block;font-style:normal;color:#F07C8E;font-size:14px;font-weight:700}
.mmBtns{display:grid;gap:10px;margin-top:18px}
.mmBtns button{min-height:52px;border-radius:999px;font-size:19px;cursor:pointer;border:2px solid #F4EBDC;background:transparent;color:#F4EBDC}
.mmBtns button.mmMain{background:#F4EBDC;color:#2B0609}
.mmNote{color:#EAD7CF;font-size:13px;margin:10px 0 0}
.mmConf{position:fixed;inset:0;pointer-events:none;overflow:hidden;z-index:201}
.mmConf i{position:absolute;top:-20px;width:9px;height:14px;border-radius:2px;animation:mmFall linear forwards}
@keyframes mmFall{to{transform:translateY(110vh) rotate(720deg)}}
.mmDone{position:fixed;left:50%;transform:translateX(-50%);bottom:14px;white-space:nowrap;z-index:40;height:48px;border-radius:999px;border:2px solid #F4EBDC;background:#420B12;color:#F4F1E8;font:600 16px 'Contrail One','Fredoka',Arial,sans-serif;padding:0 16px;cursor:pointer}
.mmDone.solo{}
.mmDone.head{position:static;transform:none;height:44px;font-size:15px;margin-left:auto;flex:none;padding:0 14px}
@media (max-width:480px){.mmDone.head .mmLong{display:none}.mmDone.head{height:38px;padding:0 10px;font-size:14px}header.top h1{white-space:nowrap}}
@media (prefers-reduced-motion:reduce){.mmWin{animation:none}.mmConf{display:none}}
`;
const VERBS=['Devoured','Ate','Grabbed','Covered','TRUED'];
const FLOPS=['Well…','Oh, okay…','Oh Lish :,-(','IT’S CAKE!','It’s so false.'];
let mode='night',revealed=false,verb=VERBS[0],flop=FLOPS[0];
function el(){let f=document.getElementById('mmFin');if(f)return f;
 if(!document.getElementById('mmCss')){const s=document.createElement('style');s.id='mmCss';s.textContent=CSS;document.head.appendChild(s)}
 f=document.createElement('div');f.id='mmFin';f.className='mmFin';f.hidden=true;f.setAttribute('role','dialog');f.setAttribute('aria-modal','true');f.setAttribute('aria-label','Done playing');document.body.appendChild(f);
 f.addEventListener('click',onClick);return f}
function drum(){try{const b=window.bp;if(b){[0,120,240,360,480].forEach((t,i)=>setTimeout(()=>b(i<4?440:880,i<4?.08:.35),t));return}}catch(e){}try{window.endBeep&&endBeep()}catch(e){}}
function confetti(){const c=document.createElement('div');c.className='mmConf';const cols=['#C8102E','#F4EBDC','#E9C46A','#D42A65','#9B5BD6'];
 for(let i=0;i<70;i++){const p=document.createElement('i');p.style.left=Math.random()*100+'%';p.style.background=cols[i%cols.length];p.style.animationDuration=(2+Math.random()*2.5)+'s';p.style.animationDelay=(Math.random()*.6)+'s';c.appendChild(p)}
 document.body.appendChild(c);setTimeout(()=>c.remove(),5500)}
function draw(){
 const f=el(),N=night(),d=mode==='night'?diff(raw(),N.base):allTime(),s=summary(d),A=awards(d,mode==='night'?N:null);
 const w=s[0];
 let h='<div class="mmBox">'+LOGO+'<h2>Thank you for playing with Ms. Minx…</h2><p class="mmSub">'+(mode==='night'?'Here’s how tonight went down.':'Every game ever played on this phone.')+'</p>'+
  '<div class="mmTabs" role="tablist"><button type="button" role="tab" data-m="night" aria-selected="'+(mode==='night')+'">Tonight</button><button type="button" role="tab" data-m="all" aria-selected="'+(mode==='all')+'">All time</button></div>';
 if(!w){h+='<div class="mmWin"><p class="mmBig">Everyone 💋</p><p>No scores yet'+(mode==='night'?' tonight':'')+', so you’re all winners. Play a scored game to crown someone.</p></div>'}
 else if(!revealed){h+='<button type="button" class="mmCover" id="mmReveal">…and our winner is…<small>🥁 Tap to reveal</small></button>'}
 else{
  const tg=topGame(w);
  h+='<div class="mmWin">'+TIARA(86,60)+'<p style="font-size:14px;letter-spacing:.12em;text-transform:uppercase">Our winner is</p><p class="mmBig">'+esc(lab(w.n))+'</p><p>'+w.p+' point'+(w.p===1?'':'s')+(tg?' · '+verb+' '+esc(tg.t):'')+'</p></div>';
  const pod=[s[1],s[0],s[2]],cls=['s2','s1','s3'],pl=['2nd','1st','3rd'];
  if(s.length>1)h+='<div class="mmPod">'+pod.map((t,i)=>{if(!t)return '<div></div>';const g=topGame(t);return '<div class="mmStep '+cls[i]+'">'+(i===1?TIARA(46,32):'')+'<span class="mmPlace">'+pl[i]+'</span><b>'+esc(lab(t.n))+'</b><small>'+t.p+' pts · '+t.w+'W / '+t.l+'L</small>'+(g?'<small>Top game: '+esc(g.t)+'</small>':'')+'</div>'}).join('')+'</div>';
  if(s.length>1){const lo=s[s.length-1];h+='<div class="mmLow"><span>🫠 Last place</span><b>'+esc(lab(lo.n))+'</b><small>'+lo.p+' point'+(lo.p===1?'':'s')+' · '+lo.w+'W / '+lo.l+'L</small><em>'+esc(flop)+'</em></div>'}
 }
 if(A.length&&(revealed||!w))h+='<h3 style="margin:18px 0 0;font-size:22px">The receipts</h3><div class="mmGrid">'+A.map(a=>'<div class="mmA"><i>'+a.e+'</i><span>'+esc(a.label)+'</span>'+(a.n?'<b>'+esc(lab(a.n))+'</b>':'')+'<em>'+esc(a.v)+'</em></div>').join('')+'</div>';
 if((revealed||!w)&&s.length>4)h+='<p class="mmNote">Also played: '+s.slice(3,-1).map(t=>esc(lab(t.n))+' ('+t.p+')').join(', ')+'</p>';
 h+='<div class="mmBtns">'+(mode==='night'?'<button type="button" class="mmMain" id="mmNew">🌙 End the night, start fresh</button>':'')+'<button type="button" id="mmBack">Keep playing</button></div>';
 if(mode==='night')h+='<p class="mmNote">Ending the night saves it to Past nights in 🏆 Stats. All-time scores stay.</p>';
 f.innerHTML=h+'</div>';
}
function onClick(ev){const b=ev.target.closest('button');if(!b)return;
 if(b.dataset.m){mode=b.dataset.m;draw();return}
 if(b.id==='mmReveal'){drum();setTimeout(()=>{revealed=true;draw();confetti()},650);b.disabled=true;b.innerHTML='🥁🥁🥁';return}
 if(b.id==='mmBack'){close();return}
 if(b.id==='mmNew'){if(b.dataset.sure){const N=J('grablish-night');if(N.start)archive(N);W('grablish-night',{start:Date.now(),last:Date.now(),base:raw(),plays:{},ms:{}});revealed=false;close();return}
  b.dataset.sure=1;b.textContent='Tap again to end tonight';setTimeout(()=>{if(b.isConnected){delete b.dataset.sure;b.textContent='🌙 End the night, start fresh'}},3000)}
}
let lastFocus=null;
function open(){lastFocus=document.activeElement;mode='night';revealed=false;verb=VERBS[Math.floor(Math.random()*VERBS.length)];flop=FLOPS[Math.floor(Math.random()*FLOPS.length)];draw();const f=el();f.hidden=false;f.scrollTop=0;document.body.style.overflow='hidden';const r=f.querySelector('#mmReveal,#mmBack');r&&r.focus()}
function close(){const f=el();f.hidden=true;document.body.style.overflow='';lastFocus&&lastFocus.focus&&lastFocus.focus()}
document.addEventListener('keydown',e=>{const f=document.getElementById('mmFin');if(e.key==='Escape'&&f&&!f.hidden)close()});

function button(){
 if(document.getElementById('mmDone'))return;
 const b=document.createElement('button');b.type='button';b.id='mmDone';b.className='mmDone';b.innerHTML='🏁 Done<span class="mmLong"> playing</span>?';b.setAttribute('aria-label','Done playing?');b.onclick=open;
 if(!document.getElementById('mmCss')){const s=document.createElement('style');s.id='mmCss';s.textContent=CSS;document.head.appendChild(s)}
 if(page==='index.html'||page===''){const h=document.querySelector('header.top');if(h){b.classList.add('head');h.appendChild(b);return}}
 if(!document.getElementById('lbBtn'))b.classList.add('solo');
 document.body.appendChild(b);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',button);else button();
// 💧 every hour of play: Ms. Minx says drink water, and everyone confirms
(function(){
 const HOUR=3600e3;
 const css='.wtr{position:fixed;inset:0;z-index:210;background:rgba(28,3,5,.9);display:flex;align-items:center;justify-content:center;padding:18px}.wtr[hidden]{display:none}'+
 '.wtrBox{background:#420B12;border-radius:24px;padding:22px 20px;max-width:440px;width:100%;text-align:center;color:#F4EBDC;font-family:"Nunito Sans",Arial,sans-serif;animation:mmPop .45s cubic-bezier(.2,1.4,.4,1)}'+
 '.wtrBox .wE{font-size:64px;line-height:1;margin:0}.wtrBox h2{font-family:"Contrail One","Fredoka",Arial,sans-serif;font-size:clamp(28px,8vw,38px);line-height:1.05;margin:8px 0 4px;font-weight:600}'+
 '.wtrBox p{margin:0 0 14px;color:#EAD7CF;font-size:16px}.wtrChips{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin:0 0 16px}'+
 '.wtrChips button{border:1px dashed #7A2A33;border-radius:999px;padding:9px 14px;min-height:44px;font-weight:700;font-size:15px;background:none;color:#EAD7CF;cursor:pointer;font-family:inherit}'+
 '.wtrChips button[aria-pressed="true"]{border:0;background:#F4EBDC;color:#2B0609}'+
 '.wtrGo{width:100%;min-height:52px;border:0;border-radius:999px;background:#F4EBDC;color:#2B0609;font:600 19px "Contrail One","Fredoka",Arial,sans-serif;cursor:pointer}.wtrGo:disabled{opacity:.4;cursor:default}'+
 '.wtrLeft{font-size:14px;color:#EAD7CF;margin:-6px 0 12px}';
 let box=null,done={};
 function names(){try{return window.Roster?Roster.names():[]}catch(e){return[]}}
 function draw(){const n=names(),left=n.filter(x=>!done[x]);
  box.querySelector('.wtrChips').innerHTML=n.map(x=>'<button type="button" data-n="'+esc(x)+'" aria-pressed="'+(!!done[x])+'">'+(done[x]?'💧 ':'')+esc(lab(x))+'</button>').join('');
  box.querySelector('.wtrChips').hidden=!n.length;
  const go=box.querySelector('.wtrGo');go.disabled=n.length>0&&left.length>0;
  go.textContent=n.length?(left.length?'Waiting on '+left.length+'…':'Everyone’s hydrated 💧'):'Done, I drank my water 💧';
  box.querySelector('.wtrLeft').textContent=n.length?'Tap your name once you’ve had a glass.':''}
 function show(){if(box&&!box.hidden)return;
  if(!document.getElementById('wtrCss')){const st=document.createElement('style');st.id='wtrCss';st.textContent=css+'@keyframes mmPop{from{transform:scale(.6);opacity:0}to{transform:none;opacity:1}}';document.head.appendChild(st)}
  if(!box){box=document.createElement('div');box.className='wtr';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label','Water break');
   box.innerHTML='<div class="wtrBox"><p class="wE" aria-hidden="true">💧</p><h2>Ms. Minx says drink water.</h2><p>Yes, WATER. 💦</p><p class="wtrLeft"></p><div class="wtrChips"></div><button type="button" class="wtrGo"></button></div>';
   document.body.appendChild(box);
   box.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;
    if(b.dataset.n!=null){done[b.dataset.n]=!done[b.dataset.n];draw();return}
    if(b.classList.contains('wtrGo')&&!b.disabled){const N=J('grablish-night');N.water=Date.now();N.waters=(N.waters||0)+1;W('grablish-night',N);box.hidden=true}})}
  done={};draw();box.hidden=false;try{window.endBeep&&endBeep()}catch(e){}const f=box.querySelector('.wtrChips button,.wtrGo');f&&f.focus()}
 function check(){if(document.hidden)return;const N=J('grablish-night');if(!N.start)return;const since=N.water||N.start;if(Date.now()-since>=HOUR&&Date.now()-(N.last||0)<HOURS*3600e3)show()}
 window.MinxWater={show,check};
 const go=()=>{setTimeout(check,1500);setInterval(check,30000);document.addEventListener('visibilitychange',check)};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();})();

// card backs: sit the words on a calm rounded plate so the stitched pattern doesn't fight them
(function(){
 const css='.backPlate{background:rgba(28,3,5,.94);border-radius:8px;padding:18px 22px;max-width:88%;box-shadow:0 6px 24px rgba(0,0,0,.35);margin:6px auto}.backPlate>*:first-child{margin-top:0}.backPlate>*:last-child{margin-bottom:0}';
 const plate=c=>{if(!c.classList||!c.classList.contains('back')||!c.classList.contains('card'))return;
  const kids=[...c.childNodes].filter(n=>!(n.nodeType===3&&!n.nodeValue.trim()));
  const loose=kids.filter(n=>!(n.nodeType===1&&(n.nodeName.toLowerCase()==='svg'||n.classList.contains('backPlate'))));
  if(!loose.length)return;
  const p=document.createElement('div');p.className='backPlate';c.insertBefore(p,loose[0]);loose.forEach(n=>p.appendChild(n))};
 const scan=()=>document.querySelectorAll('.card.back').forEach(plate);
 const go=()=>{if(!document.getElementById('bpCss')){const st=document.createElement('style');st.id='bpCss';st.textContent=css;document.head.appendChild(st)}scan();
  new MutationObserver(()=>scan()).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class']})};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();})();
// never let "Ms. Minx" break across two lines
(function(){const RX=/Ms\. Minx/g,SKIP={SCRIPT:1,STYLE:1,TEXTAREA:1,INPUT:1,OPTION:1};
 const fix=n=>{if(n.nodeType===3){if(n.nodeValue.indexOf('Ms. Minx')>-1&&!(n.parentNode&&SKIP[n.parentNode.nodeName]))n.nodeValue=n.nodeValue.replace(RX,'Ms.\u00A0Minx');return}
  if(n.nodeType!==1||SKIP[n.nodeName])return;const w=document.createTreeWalker(n,NodeFilter.SHOW_TEXT);let t;const list=[];while(t=w.nextNode())list.push(t);list.forEach(fix)};
 const go=()=>{fix(document.body);document.title=document.title.replace(RX,'Ms.\u00A0Minx');new MutationObserver(ms=>ms.forEach(m=>{if(m.type==='characterData')fix(m.target);else m.addedNodes.forEach(fix)})).observe(document.body,{childList:true,subtree:true,characterData:true})};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();})();

window.Stats={GAMES,raw,diff,summary,topGame,awards,night,tonight,allTime,open,dur,
 nights(){const a=J('grablish-nights');return Array.isArray(a)?a:[]},
 resetNights(){W('grablish-nights',[])}};
})();
