// Ms. Minx Plays: one shared player list for every game on this phone.
(function(){
const K='grablish-roster',KO='grablish-out',KM='grablish-me';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const read=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}};
const write=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
let list=read(K,null);
if(!Array.isArray(list)){ // bring over names saved with the older Players button
  list=(read('grablish-players',[])||[]).filter(Boolean).map(n=>({n:String(n),e:''}));write(K,list)}
// house rules for names: Sisipho is always Ms. Minx, and Lu is always Lu-zer
const ALIAS=n=>{const k=String(n||'').trim().toLowerCase().replace(/[.\s]+$/,'');if(/^sisipho\b/.test(k)||k==='ms minx'||k==='ms. minx'||k==='minx')return 'Ms. Minx';if(k==='lu'||k==='lu-zer'||k==='luzer'||k==='lu zer')return 'Lu-zer';return String(n||'').trim()};
list=list.map(p=>({n:ALIAS(p.n),e:p.e})).filter((p,i,a)=>a.findIndex(q=>q.n===p.n)===i);write(K,list);
const EMOJI=['😈','🔥','💋','🐟','💎','🍷','✨','🦋','🌶️','🍑','💅','🪩','🐍','🌈','🍒','💀'];
const subs=new Set();
const fire=()=>{write('grablish-players',list.map(p=>p.n));subs.forEach(f=>{try{f()}catch(e){}})};
const R={
  EMOJI,esc,alias:ALIAS,
  all:()=>list.slice(),
  names:()=>list.map(p=>p.n),
  emoji:n=>{const p=list.find(x=>x.n===n);return p?p.e:''},
  label:n=>{const e=R.emoji(n);return(e?e+' ':'')+n},
  add(n,e){n=ALIAS(n).slice(0,24);if(!n||list.some(p=>p.n.toLowerCase()===n.toLowerCase()))return false;list.push({n,e:e||''});write(K,list);fire();return true},
  remove(n){list=list.filter(p=>p.n!==n);write(K,list);fire()},
  setEmoji(n,e){const p=list.find(x=>x.n===n);if(p){p.e=e;write(K,list);fire()}},
  out:g=>read(KO,{})[g]||[],
  inGame:g=>{const o=R.out(g);return list.map(p=>p.n).filter(n=>!o.includes(n))},
  toggle(g,n){const all=read(KO,{}),o=new Set(all[g]||[]);o.has(n)?o.delete(n):o.add(n);all[g]=[...o];write(KO,all);fire()},
  me:()=>{const m=read(KM,'');return list.some(p=>p.n===m)?m:''},
  setMe(n){write(KM,n||'');fire()},
  on:f=>subs.add(f),
  // chips to choose who is in a game. opts: {game, title, onChange}
  chips(el,opts){
    const g=opts.game;
    const draw=()=>{
      const o=R.out(g),inn=R.inGame(g);
      el.innerHTML='<div class="rcHead"><b>'+esc(opts.title||'Who’s in this game?')+'</b><span>'+(list.length?inn.length+' playing · tap to sit someone out':'Add everyone who’s playing')+'</span></div>'+
        '<div class="rcChips">'+list.map(p=>'<button type="button" class="rc'+(o.includes(p.n)?' off':'')+'" data-n="'+esc(p.n)+'" aria-pressed="'+(!o.includes(p.n))+'">'+esc(R.label(p.n))+'</button>').join('')+
        '<button type="button" class="rc add" data-add="1">+ Add someone</button></div>'+
        '<div class="rcAdd" hidden><label class="rcSr" for="rcIn'+g+'">Name or gamertag</label><input id="rcIn'+g+'" maxlength="24" placeholder="Name or gamertag" autocomplete="off"><button type="button" class="rcGo">Add</button></div>';
    };
    el.classList.add('rcBox');
    el.addEventListener('click',ev=>{
      const b=ev.target.closest('button');if(!b)return;
      if(b.dataset.add){const a=el.querySelector('.rcAdd');a.hidden=false;a.querySelector('input').focus();return}
      if(b.classList.contains('rcGo')){const i=el.querySelector('.rcAdd input');if(R.add(i.value)){draw();opts.onChange&&opts.onChange()}else i.focus();return}
      if(b.dataset.n){R.toggle(g,b.dataset.n);draw();opts.onChange&&opts.onChange()}
    });
    el.addEventListener('keydown',ev=>{if(ev.key==='Enter'&&ev.target.matches('.rcAdd input')){ev.preventDefault();el.querySelector('.rcGo').click()}});
    R.on(()=>{if(!el.contains(document.activeElement))draw()});
    draw();return{draw};
  }
};
window.Roster=R;
// back-to-Wild-mode banner when a game is opened from the Gauntlet
addEventListener('DOMContentLoaded',()=>{try{const w=JSON.parse(localStorage.getItem('grablish-wild')||'null');if(!w||w.stage!=='intro'||!/[?&]wild=1/.test(location.search))return;
 const a=document.createElement('a');a.href='wild.html';a.className='wildBar';a.innerHTML='😈 Wild mode · '+(w.round===3?'Showdown':'Round '+w.round)+' · back to the Gauntlet →';document.body.prepend(a)}catch(e){}});
// shared chip styles
const st=document.createElement('style');
st.textContent='.wildBar{display:block;background:#D3132B;color:#F4F1E8;text-align:center;font-weight:700;padding:10px 12px;text-decoration:none;font-size:15px}.rcBox{margin:0 0 10px}.rcHead{display:flex;justify-content:space-between;align-items:baseline;gap:8px;flex-wrap:wrap;margin:0 0 8px}.rcHead b{font-family:\'Contrail One\',Fredoka,Arial,sans-serif;font-size:18px}.rcHead span{color:#EAD7CF;font-size:14px}.rcChips{display:flex;flex-wrap:wrap;gap:8px}.rc{border:0;border-radius:999px;padding:9px 14px;min-height:44px;font-weight:700;font-size:15px;background:#F4EBDC;color:#2B0609;cursor:pointer;font-family:inherit}.rc.off{background:none;border:1px dashed #7A2A33;color:#9C7F98;text-decoration:line-through}.rc.add{background:none;border:1px solid #F4F1E8;color:#F4F1E8}.rcAdd{display:flex;gap:8px;margin-top:10px}.rcAdd[hidden]{display:none}.rcAdd input{flex:1;min-height:44px;border-radius:12px;border:1px solid #7A2A33;background:#1C0305;color:#F4F1E8;font-size:16px;padding:8px 10px}.rcGo{border:0;border-radius:12px;padding:8px 16px;min-height:44px;font-weight:700;background:#F4EBDC;color:#2B0609;cursor:pointer}.rcSr{position:absolute;left:-9999px}';
document.head.appendChild(st);
})();
