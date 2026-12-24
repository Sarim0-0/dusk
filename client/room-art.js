// All interior art shares a 1200 x 760 coordinate system.
(()=>{
'use strict';
const many=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const tint=(hex,t)=>'#'+hex.slice(1).match(/../g).map(s=>{
  const v=parseInt(s,16);return Math.round(t<0?v*(1+t):v+(255-v)*t).toString(16).padStart(2,'0')
}).join('');
const gradient=(id,a,b)=>`<linearGradient id="${id}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`;
const glow=(id,a,b)=>`<radialGradient id="${id}"><stop stop-color="${a}" stop-opacity="${b}"/><stop offset=".44" stop-color="${a}" stop-opacity="${b*.42}"/><stop offset="1" stop-color="${a}" stop-opacity="0"/></radialGradient>`;
const leaf=(x,y,a,s,c)=>`<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})"><path d="M0 0Q-16-11 -4-31Q10-22 6-10Q5-5 0 0" fill="${c}" stroke="#222335" stroke-width="1.1"/><path d="M0 0Q-4-9-3-23" fill="none" stroke="${tint(c,.36)}" stroke-width="1.6"/></g>`;
function flower(x,y,s,c,kind){
  const count=kind==='daisy'?10:kind==='star'?5:7;
  return `<g transform="translate(${x} ${y}) scale(${s})">
  ${many(count,i=>`<ellipse rx="${count===10?3.7:5.9}" ry="9" cy="-8" transform="rotate(${i*360/count})" fill="${tint(c,i%3*.1)}" stroke="${tint(c,-.25)}" stroke-width=".65"/>`)}
  <circle r="6" fill="#d77747"/><circle r="4.5" cy="-1" fill="#ffde84"/><circle r="1.7" cy="-2" cx="-1" fill="#fff1a7"/></g>`
}
function planter(main,accent,n,kind='wild'){
  const stems=many(9,i=>{
    const x=23+i*22,y=[47,24,35,19,42,15,31,28,46][i],cx=x+(i-4)*2;
    const open=n>[4,1,6,3,0,2,5,7,8][i];
    const col=kind==='wild'?[accent,'#ffebbd','#fc9189','#f7c06e'][i%4]:accent;
    return `<path d="M${x} 89Q${cx+(i%2?-15:10)} 58 ${cx} ${y}" fill="none" stroke="#629574" stroke-width="3"/>
      ${leaf(x,78,-55,.75,'#55886f')+leaf(x,72,50,.64,'#91b77b')}
      ${open?flower(cx,y,.76+(i%2)*.15,col,kind):leaf(cx,y+14,(i%2?-30:30),.63,'#9fbf88')}`
  });
  return `<ellipse cx="111" cy="124" rx="105" ry="5" fill="#281932" opacity=".4"/>
    <path d="M8 83L18 119Q110 133 204 119L213 83" fill="${main}" stroke="#44263a" stroke-width="3"/>
    <path d="M11 90L16 102Q108 111 210 97L210 91Z" fill="#311933" opacity=".32"/>
    <path d="M20 115Q106 126 201 115" stroke="${tint(main,.45)}" fill="none" stroke-width="3"/>
    <ellipse cx="111" cy="82" rx="108" ry="9" fill="#392533" stroke="${tint(main,.35)}" stroke-width="4"/>
    ${stems}
    <path d="M3 80Q110 96 219 80L216 92Q110 107 6 92Z" fill="${tint(main,.1)}" stroke="#522f3e" stroke-width="2"/>
    <path d="M5 82Q110 98 217 82" stroke="${tint(main,.53)}" stroke-width="3" fill="none"/>
    ${many(10,i=>leaf(19+i*20,82,(i%2?-1:1)*(54+i*3),.55+i%3*.15,i%2?'#5da07e':'#447969'))}`;
}
const pieces=window.duskPieces;
Object.assign(pieces,{
  companion:{name:'Companion',category:'Special',w:180,h:145,colors:['#b48dc6','#f5d1a1']},
  garden:{name:'Night garden',category:'Special',w:222,h:130,colors:['#bc7957','#fa99ab']},
  bedroll:{name:'Pet cushion',category:'Decor',w:212,h:66,colors:['#b56669','#ffdf9f'],draw:(a,b,id)=>`
  <defs>${gradient(id+'g',tint(a,.28),tint(a,-.38))}</defs>
  <ellipse cx="106" cy="52" fill="#211525" opacity=".42" rx="104" ry="13"/>
  <rect x="4" y="12" width="204" height="48" rx="24" fill="url(#${id}g)" stroke="#392237" stroke-width="3"/>
  <ellipse cx="106" cy="22" rx="100" ry="19" fill="${a}" stroke="${b}" stroke-width="3"/><ellipse cx="106" cy="24" rx="87" ry="14" fill="#34172c" opacity=".19"/>
  <path d="M16 42Q106 64 196 42" stroke="${b}" stroke-width="2" fill="none" stroke-dasharray="5 5"/>`}
});
const sceneURLs={};
function sceneURL(which){
  if(!sceneURLs[which]){
    const el=document.createElement('div');
    el.dataset.scene=which;el.hidden=true;document.body.append(el);
    const value=getComputedStyle(el).backgroundImage;
    sceneURLs[which]=value.slice(5,-2);el.remove();
  }
  return sceneURLs[which]
}
function flakes(style){
  if(style==='clear')return '';
  return many(style==='flies'?23:68,i=>{
    const x=(i*181.72)%530,y=(i*83.6)%346,t=(i*3.71)%10;
    return `<g transform="translate(${x} ${y})"><g class="r-${style}" style="animation-delay:-${t}s;animation-duration:${(style==='rain'?1:style==='flies'?5:9)+t*.2}s">
    ${style==='rain'?'<path d="M0 0l-5 23" stroke="#dceaff" stroke-opacity=".54" stroke-width="1.8"/>':style==='snow'?`<circle r="${1+t*.22}" fill="#e9f4ff" opacity=".82"/>`:`<circle r="4" fill="#fff1a0"/><circle r="20" fill="url(#rGlow)"/>`}</g></g>`
  })
}
function frame(r,url){
  if(!r.window)return '';
  const t=r.wood,d=r.drape,arched=r.frame==='arch';
  const top=arched?'M0 338V90C0 -28 530 -28 530 90V338Z':'M0 338V8H530V338Z';
  const panel=`<path d="M-51 2Q-31 155 16 225L-33 346Q21 362 64 349L34 224Q89 143 91 2Z" fill="url(#rVelvet)" stroke="${tint(d,-.58)}" stroke-width="3"/>
    <path d="M-27 3Q-15 153 21 222L-7 351M6 4Q18 174 28 222L12 354M39 3Q32 103 33 222L33 354M74 4Q68 143 38 221L54 348" fill="none" stroke="${tint(d,-.32)}" stroke-width="8" opacity=".72"/>
    <path d="M-20 12Q-1 163 25 220L-1 349M16 12Q22 172 29 220L23 350M53 12Q50 135 35 220L43 347" fill="none" stroke="${tint(d,.35)}" stroke-width="5" opacity=".56"/>
    <path d="M-33 342Q18 357 63 345M83 7Q80 130 32 223" fill="none" stroke="#f1c98d" stroke-width="3" opacity=".72"/>
    <path d="M5 213L48 217L43 231L11 228Z" fill="#cd8d59" stroke="#6e453a" stroke-width="2"/>
    <path d="M8 217L45 221M39 226L46 251" stroke="#ffdb90" stroke-width="3"/>
    <path d="M39 266L46 245L56 263Z" fill="#f1c77c"/>`;
  return `<g transform="translate(${r.wx-265*r.ws} ${r.wy-169*r.ws}) scale(${r.ws})">
  <defs><clipPath id="rClip"><path d="${top}"/></clipPath>
    ${gradient('rVelvet',tint(d,.13),tint(d,-.25))}</defs>
  <path d="${top}" fill="#130f21" stroke="#150f24" stroke-width="49" opacity=".48" transform="translate(1 7)"/>
  <path d="${top}" fill="#171735" stroke="${tint(t,-.56)}" stroke-width="42"/>
  <path d="${top}" fill="none" stroke="${t}" stroke-width="35"/>
  <path d="${top}" fill="none" stroke="${tint(t,.35)}" stroke-width="26"/>
  <path d="${top}" fill="none" stroke="${tint(t,-.25)}" stroke-width="21"/>
  <g clip-path="url(#rClip)">
    <image href="${url}" preserveAspectRatio="xMidYMid slice" width="530" height="342"/>
    ${flakes(r.sky)}<rect width="530" height="340" fill="url(#rGlass)"/>
    <path d="M150 0L12 282V216L120 0M199 0L35 341H18L183 0" fill="#d9e9ff" opacity=".045"/>
    ${r.frame!=='wide'?`<path d="M122 0V338M408 0V338M0 99H530" stroke="${tint(t,-.67)}" stroke-width="14"/>
     <path d="M121 0V338M407 0V338M0 98H530" stroke="${tint(t,-.16)}" stroke-width="9"/>
     <path d="M118 0V338M404 0V338M0 94H530" stroke="#ffeece" opacity=".41" stroke-width="2"/>`:''}
  </g>
  <rect x="-33" y="333" width="596" height="26" rx="5" fill="${tint(t,-.4)}" stroke="#321e31" stroke-width="4"/>
  <path d="M-31 336H561V348H-31" fill="${t}" stroke="${tint(t,.25)}" stroke-width="2"/>
  ${r.curtains?`<path d="M-69 1H599" stroke="#392639" stroke-width="13"/><path d="M-69-2H599" stroke="#e7b778" stroke-width="5"/>
   <circle cx="-70" r="9" fill="#f2c387"/><circle cx="600" r="9" fill="#f2c387"/>
   ${panel}<g transform="translate(530 0) scale(-1 1)">${panel}</g>`:''}
  </g>`;
}
function floor(r){
  const c=r.floor,edge=tint(c,-.5),w=r.boards==='broad'?171:102;
  let boards='';
  for(let i=-7;i<7;i++){
    let x=600+i*w,x2=600+i*w*1.69;
    boards+=`<path d="M${x} 530h${w}L${x2+w*1.69} 760H${x2}Z" fill="${tint(c,(Math.abs((i+11)*17)%5-2)*.052)}" stroke="${edge}" stroke-width="2.6"/>
    <path d="M${x+3} 530L${x2+4} 760" stroke="#ffd195" stroke-opacity=".29" stroke-width="2"/>`;
    for(let j=0;j<5;j++){
      const y=548+((i+20)*63+j*97)%208,p=(y-530)/230,f=1+p*.69,xx=600+i*w*f;
      if(!j)boards+=`<path d="M${xx} ${y}h${w*f}" stroke="${edge}" stroke-width="2.6"/><path d="M${xx} ${y+3}h${w*f}" stroke="#ffc88e" stroke-opacity=".33" stroke-width="1.8"/>`;
      else boards+=`<path d="M${xx+w*f*.19*j} ${y}q${i*5+6} 14 ${i*11+3} 40" fill="none" stroke="${j%2?'#ffe6ba':edge}" stroke-width="1.8" opacity=".17"/>`;
    }
  }
  if(r.boards==='tile')boards=`<rect y="530" width="1200" height="230" fill="${c}"/><rect width="1200" y="530" height="230" fill="url(#rTile)"/>`;
  return `<g>${boards}<rect x="0" y="530" width="1200" height="230" fill="url(#rFade)"/><path d="M382 535L817 535 1030 760H140Z" fill="#e9d5ff" opacity="${r.window ? .045 : 0}"/></g>`
}
function backdrop(r,url){
  const w=r.wall,t=r.wood;
  const pattern={
    plain:'',
    linen:`<path d="M0 0V82M6 0V82M41 0V82" stroke="#f8d7bb" stroke-width="2" opacity=".18"/>`,
    floral:`<g stroke="${tint(w,.45)}" stroke-width="1.7" opacity=".44" fill="none"><path d="M41 63Q16 42 34 26Q38 42 41 45Q44 42 48 26Q66 42 41 63M41 46V26"/><circle cx="41" cy="20" r="3"/><path d="M0 4Q7 26 23 32M82 4Q75 26 59 32M0 78Q7 56 19 52M82 78Q75 56 63 52"/></g>`,
    stars:`<g fill="#ffe0b2" opacity=".31"><path d="M34 23A12 12 0 1 0 46 42A14 14 0 0 1 34 23"/><circle cx="60" cy="12" r="2"/><circle cx="68" cy="62" r="1.6"/><circle cx="12" cy="66" r="2.8"/></g>`,
    diamonds:`<path d="M0 41L41 0 82 41 41 82Z" fill="none" stroke="#f2c88a" stroke-width="2" opacity=".2"/><path d="M35 41L41 32 47 41 41 50Z" fill="#f2c88a" opacity=".32"/>`,
  };
  return `<defs>
   ${gradient('rWall',tint(w,-.2),tint(w,.12))}
   ${gradient('rGlass','#fff8dc13','#65539733')}
   ${gradient('rFade','#190e24a6','#381f3314')}
   ${gradient('rPanel',tint(t,-.3),tint(t,-.1))}
   ${glow('rGlow','#ffbb5d',.58)}${glow('rHalo','#ffdc86',.34)}
   <pattern id="rPattern" width="82" height="82" patternUnits="userSpaceOnUse">${pattern[r.pattern]}</pattern>
   <pattern id="rTile" width="185" height="85" patternUnits="userSpaceOnUse"><path d="M0 42.5L92.5 0 185 42.5 92.5 85Z" fill="#382131" opacity=".36" stroke="#fac083" stroke-width="2"/></pattern>
   <radialGradient id="rShadow"><stop offset=".45" stop-color="#171226" stop-opacity="0"/><stop offset="1" stop-color="#110b21" stop-opacity=".53"/></radialGradient>
   <pattern id="rFlute" width="96" height="120" patternUnits="userSpaceOnUse" y="405"><path d="M0 0V120" stroke="${tint(t,-.68)}" stroke-width="7"/><path d="M5 0V120" stroke="${tint(t,.21)}" stroke-width="2"/><rect x="15" y="10" width="68" height="88" fill="none" stroke="${tint(t,-.55)}" stroke-width="4" rx="4"/><path d="M17 98H85V13" stroke="${tint(t,.18)}" fill="none" stroke-width="2"/></pattern>
  </defs><rect width="1200" height="760" fill="url(#rWall)"/><rect width="1200" height="530" fill="url(#rPattern)"/>
  ${r.panels?`<rect y="402" width="1200" height="120" fill="url(#rPanel)"/><rect y="402" width="1200" height="120" fill="url(#rFlute)"/>`:''}
  ${floor(r)}
  ${[0,512,...(r.panels?[390]:[])].map(y=>`<g transform="translate(0 ${y})"><rect width="1200" height="21" fill="${tint(t,-.53)}"/><rect y="1" width="1200" height="13" fill="${t}"/><path d="M0 2H1200M0 12H1200" stroke="${tint(t,.43)}" stroke-width="2"/></g>`).join('')}
  ${frame(r,url||sceneURL(r.view))}
  <rect width="1200" height="760" fill="url(#rShadow)" opacity=".73"/>`
}
window.duskInterior={backdrop,sceneURL,planter,treasures:Object.entries(pieces).filter(([k,o])=>o.unlock).map(([k,o])=>[o.unlock,o.name,k]),tint};
})();
// next-section
