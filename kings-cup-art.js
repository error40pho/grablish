// Kings Cup: classic playing-card faces, drawn in SVG.
(function(){
const SUIT={
 H:{c:'#F0364F',d:'<path d="M50 90 C22 68 6 52 6 33 C6 18 17 8 30 8 C40 8 46 14 50 22 C54 14 60 8 70 8 C83 8 94 18 94 33 C94 52 78 68 50 90Z"/>'},
 D:{c:'#F0364F',d:'<path d="M50 4 L86 50 L50 96 L14 50Z"/>'},
 S:{c:'#F4F1E8',d:'<path d="M50 4 C40 24 8 40 8 62 C8 76 19 84 31 84 C38 84 44 81 47 77 C46 86 42 92 34 96 L66 96 C58 92 54 86 53 77 C56 81 62 84 69 84 C81 84 92 76 92 62 C92 40 60 24 50 4Z"/>'},
 C:{c:'#F4F1E8',d:'<circle cx="50" cy="28" r="19"/><circle cx="27" cy="58" r="19"/><circle cx="73" cy="58" r="19"/><path d="M46 52 C46 76 41 87 33 96 L67 96 C59 87 54 76 54 52Z"/>'}
};
const pip=(s,x,y,size,flip)=>`<g transform="translate(${x} ${y})${flip?' rotate(180)':''} translate(${-size/2} ${-size/2}) scale(${size/100})" fill="${SUIT[s].c}">${SUIT[s].d}</g>`;
const L=[62,100,138],T=62,B=218,M=140;
const LAY={
 2:[[100,T],[100,B,1]],
 3:[[100,T],[100,M],[100,B,1]],
 4:[[62,T],[138,T],[62,B,1],[138,B,1]],
 5:[[62,T],[138,T],[100,M],[62,B,1],[138,B,1]],
 6:[[62,T],[138,T],[62,M],[138,M],[62,B,1],[138,B,1]],
 7:[[62,T],[138,T],[100,101],[62,M],[138,M],[62,B,1],[138,B,1]],
 8:[[62,T],[138,T],[100,101],[62,M],[138,M],[100,179,1],[62,B,1],[138,B,1]],
 9:[[62,T],[138,T],[62,114],[138,114],[100,M],[62,166,1],[138,166,1],[62,B,1],[138,B,1]],
 10:[[62,T],[138,T],[100,88],[62,114],[138,114],[62,166,1],[138,166,1],[100,192,1],[62,B,1],[138,B,1]]
};
const INK='#151515',RED='#C8102E',BLUE='#1F4E9C',YEL='#F2C230',SKIN='#FBF3E4';
const hatch=(id,clip,x0,x1,y0,y1,step,ang)=>{let l='';for(let x=x0-80;x<x1+80;x+=step)l+=`<line x1="${x}" y1="${y0}" x2="${x+(ang||30)}" y2="${y1}"/>`;return `<g clip-path="url(#${id})" stroke="${INK}" stroke-width=".7" opacity=".55">${l}</g>`};
function half(rank,s,uid){
  const robe=rank==='K'?RED:rank==='Q'?BLUE:(s==='H'||s==='D'?BLUE:RED);
  const band=YEL,alt=robe===RED?BLUE:RED;
  const robeP='M50 140 L50 124 Q54 106 76 101 Q88 99 92 97 L108 97 Q112 99 124 101 Q146 106 150 124 L150 140Z';
  let g=`<defs><clipPath id="rb${uid}"><path d="${robeP}"/></clipPath></defs>`;
  // held object behind
  if(rank==='K')g+=`<g stroke="${INK}" stroke-width="1.6"><path d="M136 138 L148 60" stroke-width="5" stroke="${INK}"/><path d="M136 138 L148 60" stroke-width="2.6" stroke="#E8E8E8"/><path d="M140 112 L132 110 M140 112 L148 116" stroke-width="3"/></g>`;
  if(rank==='J')g+=`<g stroke="${INK}" stroke-width="1.6"><line x1="58" y1="140" x2="58" y2="66" stroke-width="3"/><path d="M58 66 Q48 58 58 46 Q68 58 58 66Z" fill="${YEL}"/></g>`;
  // robe + patterns
  g+=`<path d="${robeP}" fill="${robe}" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`;
  g+=hatch('rb'+uid,'',40,160,96,140,5,24);
  g+=`<path d="M88 100 L112 100 L116 140 L84 140Z" fill="${band}" stroke="${INK}" stroke-width="1.4"/>`;
  for(let y=108;y<138;y+=9)g+=`<circle cx="100" cy="${y}" r="2.4" fill="${alt}" stroke="${INK}" stroke-width=".8"/>`;
  g+=`<path d="M62 116 Q76 112 84 120 M138 116 Q124 112 116 120" fill="none" stroke="${YEL}" stroke-width="3"/>`;
  // collar
  if(rank==='K')g+=`<path d="M74 102 Q100 114 126 102 L122 110 Q100 120 78 110Z" fill="#FFFFFF" stroke="${INK}" stroke-width="1.2"/>${[82,92,100,108,118].map(x=>`<path d="M${x} 108 l1.5 3 l1.5 -3" fill="${INK}"/>`).join('')}`;
  else if(rank==='Q')g+=`<path d="M78 100 Q100 116 122 100" fill="none" stroke="${YEL}" stroke-width="3"/>${[84,92,100,108,116].map(x=>`<circle cx="${x}" cy="${103+(x===100?4:x===92||x===108?3:1)}" r="1.8" fill="#FFFFFF" stroke="${INK}" stroke-width=".6"/>`).join('')}`;
  else g+=`<path d="M80 100 L88 110 L96 100 L104 110 L112 100 L120 110" fill="none" stroke="${INK}" stroke-width="1.2"/>`;
  // queen's flower
  if(rank==='Q')g+=`<g stroke="${INK}" stroke-width="1.2"><path d="M124 132 Q128 112 124 94" fill="none" stroke-width="1.6"/><path d="M124 108 Q132 104 134 110 Q128 112 124 108Z" fill="#3E7D3A"/>${[0,72,144,216,288].map(a=>`<ellipse cx="${124+Math.cos(a*Math.PI/180)*5}" cy="${90+Math.sin(a*Math.PI/180)*5}" rx="4" ry="3" fill="${RED}" transform="rotate(${a} ${124+Math.cos(a*Math.PI/180)*5} ${90+Math.sin(a*Math.PI/180)*5})"/>`).join('')}<circle cx="124" cy="90" r="2.6" fill="${YEL}"/></g>`;
  // face (profile turned left)
  g+=`<path d="M90 96 L110 96 L108 104 L92 104Z" fill="${SKIN}" stroke="${INK}" stroke-width="1.2"/>`;
  if(rank==='Q')g+=`<path d="M84 76 Q80 98 88 104 L112 104 Q120 98 116 76Z" fill="${YEL}" stroke="${INK}" stroke-width="1.2"/>${[88,94,106,112].map(x=>`<path d="M${x} 80 Q${x-2} 92 ${x} 102" fill="none" stroke="${INK}" stroke-width=".7"/>`).join('')}`;
  g+=`<path d="M100 64 Q114 66 114 82 Q114 96 102 98 Q92 98 89 90 L86 88 L89 85 L88 82 Q86 76 90 70 Q94 64 100 64Z" fill="${SKIN}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>`;
  g+=`<path d="M92 78 Q95 76 98 78" fill="none" stroke="${INK}" stroke-width="1.2"/><circle cx="95.5" cy="78.6" r=".9" fill="${INK}"/><path d="M94 74 Q96 72.5 99 73.5" fill="none" stroke="${INK}" stroke-width=".9"/><path d="M90 90 Q93 91 95 90" fill="none" stroke="${RED}" stroke-width="1.4"/><path d="M102 84 Q100 88 103 90" fill="none" stroke="${INK}" stroke-width=".7"/>`;
  if(rank==='K')g+=`<path d="M90 88 Q92 104 102 108 Q112 104 114 86 Q108 96 102 96 Q94 96 90 88Z" fill="${YEL}" stroke="${INK}" stroke-width="1.2"/>${[96,100,104,108].map(x=>`<path d="M${x} 96 L${x+1} 106" stroke="${INK}" stroke-width=".6"/>`).join('')}<path d="M88 86 Q95 84 100 88 Q105 84 112 86" fill="none" stroke="${INK}" stroke-width="1"/>`;
  if(rank==='J')g+=`<path d="M106 66 Q118 70 116 88 Q112 82 110 76 Z" fill="${YEL}" stroke="${INK}" stroke-width="1.1"/>${[0,1,2].map(i=>`<path d="M${112+i*2} ${72+i*5} q3 2 0 4" fill="none" stroke="${INK}" stroke-width=".7"/>`).join('')}`;
  // headwear
  if(rank==='K')g+=`<path d="M86 66 L86 52 L92 60 L100 46 L108 60 L114 52 L114 66Z" fill="${YEL}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/><rect x="85" y="63" width="30" height="5" fill="${RED}" stroke="${INK}" stroke-width="1.1"/><circle cx="100" cy="46" r="2.2" fill="${RED}" stroke="${INK}" stroke-width=".8"/>`;
  if(rank==='Q')g+=`<path d="M86 68 Q100 62 114 68 L112 56 L106 62 L100 52 L94 62 L88 56Z" fill="${YEL}" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>${[88,100,112].map((x,i)=>`<circle cx="${x}" cy="${i===1?52:56}" r="2" fill="${i===1?RED:BLUE}" stroke="${INK}" stroke-width=".7"/>`).join('')}`;
  if(rank==='J')g+=`<path d="M84 70 Q86 58 100 56 Q116 56 118 66 L120 70 Q100 66 84 70Z" fill="${alt}" stroke="${INK}" stroke-width="1.4"/><path d="M84 70 Q100 64 120 70" fill="none" stroke="${YEL}" stroke-width="2.4"/><path d="M114 60 Q132 48 136 34 Q124 46 112 56Z" fill="#FFFFFF" stroke="${INK}" stroke-width="1"/>`;
  return g;
}
function court(rank,s,suitPip){
  const uid=rank+s+Math.floor(Math.random()*1e6);
  const top=half(rank,s,uid+'a'),bot=half(rank,s,uid+'b');
  const frameC=s==='H'||s==='D'?RED:INK;
  return `<rect x="42" y="46" width="116" height="188" fill="#FFFFFF" stroke="${frameC}" stroke-width="1.6"/>
  <svg x="42" y="46" width="116" height="188" viewBox="42 46 116 188" overflow="hidden"><g>${top}</g><g transform="rotate(180 100 140)">${bot}</g></svg>
  <line x1="42" y1="140" x2="158" y2="140" stroke="${INK}" stroke-width="1.4"/>
  ${suitPip(s,54,60,15)}${suitPip(s,146,220,15,1)}`;
}

function jokerArt(){
  const R='#F0364F',P='#8E4FD8',Y='#F2C230',I='#111111';
  return `<g transform="translate(0 6)" stroke="${I}" stroke-width="3" stroke-linejoin="round">
  <path d="M100 150 Q92 104 62 84 Q46 76 34 86 Q54 92 60 112 Q66 136 64 160Z" fill="${R}"/>
  <path d="M100 150 Q96 96 100 62 Q104 96 100 150Z" fill="${P}"/>
  <path d="M100 150 Q86 92 100 50 Q114 92 100 150Z" fill="${P}"/>
  <path d="M100 150 Q108 104 138 84 Q154 76 166 86 Q146 92 140 112 Q134 136 136 160Z" fill="${R}"/>
  <path d="M60 156 Q100 140 140 156 L144 180 Q100 166 56 180Z" fill="${Y}"/>
  ${[70,85,100,115,130].map((x,i)=>`<path d="M${x} ${168-(i===2?6:i%2?4:1)} l5 6 l-5 6 l-5 -6Z" fill="${i%2?R:P}" stroke-width="1.5"/>`).join('')}
  <circle cx="34" cy="88" r="9" fill="${Y}"/><circle cx="100" cy="48" r="9" fill="${Y}"/><circle cx="166" cy="88" r="9" fill="${Y}"/>
  <circle cx="31" cy="86" r="2.5" fill="#FFF6D8" stroke="none"/><circle cx="97" cy="46" r="2.5" fill="#FFF6D8" stroke="none"/><circle cx="163" cy="86" r="2.5" fill="#FFF6D8" stroke="none"/>
  </g>`;
}

const corner=(rank,s)=>{const c=SUIT[s].c,t=`<text x="0" y="0" font-family="Georgia,'Times New Roman',serif" font-weight="700" font-size="${rank==='10'?22:26}" text-anchor="middle" fill="${c}">${rank}</text>${pip(s,0,18,18)}`;
 return `<g transform="translate(20 30)">${t}</g><g transform="translate(180 250) rotate(180)">${t}</g>`};
const face=(rank,s)=>{const c=SUIT[s].c,blue='#1F4E9C',gold='#E9B930';
 const icon=rank==='K'?`<path d="M-26 10 L-26 -12 L-13 0 L0 -20 L13 0 L26 -12 L26 10Z" fill="${gold}" stroke="#111" stroke-width="2.5" stroke-linejoin="round"/><circle cx="0" cy="-20" r="4" fill="${c}" stroke="#111" stroke-width="1.5"/>`
  :rank==='Q'?`<path d="M-28 10 Q0 2 28 10 L24 -6 L14 2 L0 -18 L-14 2 L-24 -6Z" fill="${gold}" stroke="#111" stroke-width="2.5" stroke-linejoin="round"/><circle cx="0" cy="-7" r="4" fill="${c}" stroke="#111" stroke-width="1.5"/><circle cx="-14" cy="5" r="2.5" fill="#fff" stroke="#111"/><circle cx="14" cy="5" r="2.5" fill="#fff" stroke="#111"/>`
  :`<path d="M-24 8 Q-26 -14 0 -16 Q26 -14 24 8Z" fill="${blue}" stroke="#111" stroke-width="2.5"/><path d="M18 -12 Q34 -30 28 -40 Q24 -24 12 -16Z" fill="${c}" stroke="#111" stroke-width="2"/>`;
 return `<rect x="42" y="46" width="116" height="188" rx="4" fill="#FBF7EE" stroke="${c}" stroke-width="3"/><rect x="48" y="52" width="104" height="176" rx="2" fill="none" stroke="${blue}" stroke-width="1.5"/>
 <g transform="translate(100 96)">${icon}</g>
 <text x="100" y="166" font-family="Georgia,'Times New Roman',serif" font-weight="700" font-size="64" text-anchor="middle" fill="${c}">${rank}</text>
 ${pip(s,100,200,34)}`};
window.KC_FACE=(rank,s)=>{
 if(rank==='GOLD')return `<svg viewBox="0 0 200 280" aria-hidden="true"><rect x="2" y="2" width="196" height="276" rx="14" fill="#D4A72C"/><text x="100" y="138" font-size="92" text-anchor="middle" dominant-baseline="central">⭐</text><text x="152" y="64" font-size="30" text-anchor="middle" dominant-baseline="central">✨</text><text x="48" y="190" font-size="30" text-anchor="middle" dominant-baseline="central">✨</text><text x="156" y="186" font-size="20" text-anchor="middle" dominant-baseline="central">✨</text><text x="46" y="84" font-size="20" text-anchor="middle" dominant-baseline="central">✨</text></svg>`;
 if(rank==='LUZER'){const v=(x,y,r)=>`<text transform="translate(${x} ${y}) rotate(${r})" font-family="Georgia,serif" font-weight="700" font-size="15" fill="#F0364F" text-anchor="middle">${'LU-ZER'.split('').map((ch,i)=>`<tspan x="0" dy="${i?16:0}">${ch}</tspan>`).join('')}</text>`;
  return `<svg viewBox="0 0 200 280" aria-hidden="true"><rect x="2" y="2" width="196" height="276" rx="14" fill="#111111"/><text x="100" y="128" font-size="96" text-anchor="middle" dominant-baseline="central">🃏</text><text x="100" y="232" font-family="Georgia,serif" font-weight="700" font-size="20" text-anchor="middle" fill="#F4F1E8" letter-spacing="4">JOKER</text></svg>`}
 const r=rank==='A'?'A':rank;let mid='';
 if(rank==='A')mid=pip(s,100,140,96);
 else if(LAY[rank])mid=LAY[rank].map(([x,y,f])=>pip(s,x,y,32,f)).join('');
 else mid=`<g transform="translate(60 101) scale(.4)"><circle cx="80" cy="84" r="100" fill="#F4EBDC"/><g transform="translate(80 84) scale(.68) translate(-80 -92)"><path d="M24 22 Q80 4 136 22 L136 100 Q136 170 80 170 Q24 170 24 100 Z" fill="#D42A65"/><path d="M80 44 L80 122" stroke="#8C0F3C" stroke-width="8" stroke-linecap="round"/><path d="M8 18 Q80 62 152 18" fill="none" stroke="#2B0609" stroke-width="10" stroke-linecap="round"/></g></g>`;
 return `<svg viewBox="0 0 200 280" aria-hidden="true"><rect x="2" y="2" width="196" height="276" rx="14" fill="#111111"/>${corner(r,s)}${mid}</svg>`;
};
window.KC_BACK=`<svg viewBox="0 0 200 280" aria-hidden="true"><defs><pattern id="kst" width="28" height="28" patternUnits="userSpaceOnUse"><rect width="28" height="28" fill="#1C0305"/><path d="M0 0 L28 28 M28 0 L0 28" stroke="#C8102E" stroke-width="1.8" stroke-dasharray="4 3" stroke-linecap="round"/><path d="M14 0 L28 14 M0 14 L14 28 M14 0 L0 14 M28 14 L14 28" stroke="#9B5BD6" stroke-width=".8" stroke-dasharray="2 2.5" stroke-linecap="round"/></pattern></defs><rect x="0" y="0" width="200" height="280" rx="14" fill="url(#kst)"/><g transform="translate(58 98) scale(.44)"><circle cx="80" cy="84" r="100" fill="#F4EBDC"/><g transform="translate(80 84) scale(.68) translate(-80 -92)"><path d="M24 22 Q80 4 136 22 L136 100 Q136 170 80 170 Q24 170 24 100 Z" fill="#D42A65"/><path d="M80 44 L80 122" stroke="#8C0F3C" stroke-width="8" stroke-linecap="round"/><path d="M8 18 Q80 62 152 18" fill="none" stroke="#2B0609" stroke-width="10" stroke-linecap="round"/></g></g></svg>`;
})();
