// Ms. Minx's Sub (a pretend player) and Interruptions (random twists between turns).
(function(){
const K='grablish-sub';
const read=()=>{try{return Object.assign({turns:false,interrupt:false},JSON.parse(localStorage.getItem(K)||'{}'))}catch(e){return{turns:false,interrupt:false}}};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const WEAR=['Black underwear','Red anything','Denim','Leather','Something pink','Jewellery','Mismatched socks','No socks','A hat','Glasses','Heels','Sneakers','Something see-through','A logo','Lace','Silver','All white','A crop top','Lipstick','No bra','Something borrowed','Something you’ve worn twice this week'];
const pick=a=>a[Math.floor(Math.random()*a.length)];
let gap=0,next=4+Math.floor(Math.random()*4);
const S={
  NAME:'Ms. Minx’s Sub',EMOJI:'⛓️',
  label:()=>'⛓️ Ms. Minx’s Sub',
  cfg:read,
  set(k,v){const c=read();c[k]=v;try{localStorage.setItem(K,JSON.stringify(c))}catch(e){}},
  is:n=>n==='Ms. Minx’s Sub',
  // call once after each finished turn. opts: {reverse:fn, skip:fn, drinks:bool}
  tick(opts){
    if(!read().interrupt)return;
    opts=opts||{};gap++;if(gap<next)return;gap=0;next=4+Math.floor(Math.random()*5);
    const w=pick(WEAR),deck=[
      {t:'Switch seats!',d:'Everyone moves one seat to the left.'},
      {t:'Everyone drinks!',d:opts.drinks===false?'Everyone takes a forfeit of the group’s choosing.':'Everyone takes a sip. Water counts.'},
      {t:w+', drink!',d:'Wearing it? You know what to do.'},
      {t:w+', take one piece off!',d:'Wearing it? One piece comes off. Or drink.'},
      {t:w+', switch seats!',d:'Wearing it? Swap seats with someone who isn’t.'}];
    if(opts.reverse)deck.push({t:'Reverse order!',d:'Play now goes the other way round.',fn:opts.reverse});
    if(opts.skip)deck.push({t:'Skip player!',d:'The next person misses their turn.',fn:opts.skip});
    const x=pick(deck);if(x.fn)x.fn();
    show(x);
  }
};
function show(x){
  let el=document.getElementById('subPop');
  if(!el){el=document.createElement('div');el.id='subPop';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-labelledby','subPopT');
    el.innerHTML='<div class="spBox"><p class="spK">⚡ Interruption</p><h2 id="subPopT"></h2><p class="spD"></p><button type="button" class="spGo">Carry on</button></div>';
    document.body.appendChild(el);el.querySelector('.spGo').onclick=()=>{el.hidden=true};
    el.addEventListener('keydown',e=>{if(e.key==='Escape')el.hidden=true});}
  el.querySelector('h2').textContent=x.t;el.querySelector('.spD').textContent=x.d;el.hidden=false;
  try{navigator.vibrate&&navigator.vibrate([80,60,80])}catch(e){}
  try{window.bp&&bp(2,660,.12,.18)}catch(e){}
  el.querySelector('.spGo').focus();
}
const st=document.createElement('style');
st.textContent='#subPop{position:fixed;inset:0;z-index:60;background:rgba(30,4,6,.86);display:flex;align-items:center;justify-content:center;padding:20px}#subPop[hidden]{display:none}#subPop .spBox{background:#F4EBDC;color:#2B0609;border-radius:26px;padding:22px 20px;text-align:center;width:min(100%,380px);animation:spIn .3s ease-out}#subPop .spK{margin:0;font-weight:700;letter-spacing:.08em;text-transform:uppercase;font-size:13px}#subPop h2{font-family:\'Contrail One\',Fredoka,Arial,sans-serif;font-weight:400;font-size:34px;line-height:1.1;margin:8px 0 6px}#subPop .spD{margin:0 0 16px;font-size:17px}#subPop .spGo{border:0;border-radius:16px;background:#2B0609;color:#F4EBDC;font-weight:700;font-size:17px;min-height:52px;width:100%;cursor:pointer}@keyframes spIn{from{transform:scale(.92);opacity:0}to{transform:none;opacity:1}}@media (prefers-reduced-motion:reduce){#subPop .spBox{animation:none}}';
document.head.appendChild(st);
window.Sub=S;
})();
