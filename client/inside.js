/* Interior art for Dusk. Co-ordinates match the player's floor plane. */
(()=>{'use strict';
let serial=0;
window.DuskInside=function(shop,room){
const opts=room||{};
const key='dwi'+(++serial)+'_';
const hex=(c,d)=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c)?c:d;
const I='#2b1c33',D='#5c3040',H='#ffbe64',M='#fff2c7',Y='#ffdc87',G='#789750';
const W=hex(opts.wall,hex(shop.wall,'#935644')),A=hex(opts.accent,hex(shop.awning,'#365d63'));
const B=hex(opts.wood,hex(shop.wood,'#714134')),T=hex(opts.trim,hex(shop.trim,Y)),R=hex(opts.rug,A);
const kind=shop.kind,lit=(opts.lights??shop.lights)!==false,plants=opts.plants!==false,stock=opts.stock!==false;
const sky=['day','sunset','rain','snow'].includes(opts.view)?opts.view:'night';
const esc=v=>String(v).replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const blend=(c,d,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(c.slice(i,i+2),16)*(1-t)+parseInt(d.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
const light=(c,t=.28)=>blend(c,M,t),dark=(c,t=.34)=>blend(c,I,t);
let seed=451,defs='',body='';
const rnd=()=>((seed=seed*16807%2147483647)/2147483647),choose=a=>a[Math.floor(rnd()*a.length)],round=Math.round;
const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const oval=(x,y,w,h,c,s='none',z=1,a=1)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}" stroke="${s}" stroke-width="${z}" opacity="${a}"/>`;
const rect=(x,y,w,h,c,r=0,s='none',z=1,a=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${s}" stroke-width="${z}" opacity="${a}"/>`;
const path=(d,c,s='none',z=1,a=1)=>`<path d="${d}" fill="${c}" stroke="${s}" stroke-width="${z}" opacity="${a}"/>`;
const pen=(d,c,z=1,a=1)=>path(d,'none',c,z,a);
const place=(x,y,g,k=1,d=0)=>`<g transform="translate(${x} ${y}) rotate(${d}) scale(${k})">${g}</g>`;
const shade=(n,stops,axis='y')=>{
 const tag=axis==='r'?'radialGradient':'linearGradient',id=key+n;
 defs+=`<${tag} id="${id}" ${axis==='r'?'':axis==='x'?'x2="1" y2="0"':'x2="0" y2="1"'}>`+stops.map((s,i)=>`<stop offset="${i/(stops.length-1)}" stop-color="${typeof s==='string'?s:s[0]}" stop-opacity="${typeof s==='string'?1:s[1]}"/>`).join('')+`</${tag}>`;
 return `url(#${id})`;
};
const motif=(n,art)=>{defs+=`<g id="${key+n}">${art}</g>`};
const use=(n,x,y,k=1,d=0)=>`<use href="#${key+n}" transform="translate(${x} ${y}) rotate(${d}) scale(${k})"/>`;
const glow=shade('glow',[[M,.95],[H,.55],[H,.19],[H,0]],'r');
const pool=shade('pool',[[Y,.43],[H,.24],[H,0]],'r');
const gloom=shade('edge',[[I,0],[I,0],[I,.08],[I,.53]],'r');
const palette={
 day:['#4291c8','#a1dcf0','#fff4cd'],sunset:['#714674','#fc847a','#ffc258'],rain:['#233954','#517299','#acb7c5'],
 snow:['#3d5589','#85a8c9','#e6f3fe'],night:['#261f4d','#694979','#fc9974']
}[sky];
const glass=shade('glass',palette);
const beam=shade('beam',[dark(B,.62),light(B,.18),B,dark(B,.63)],'x');
const brass=shade('brass',['#fff4bf','#ffb54b','#ae5640','#e3974a']);
const gilt=shade('gilt',['#a34b33',Y,M,'#db7639','#883842'],'x');
const plank=shade('plank',[light(B,.34),B,dark(B,.45)]);
const orange=shade('orange',['#cb663e',H,'#ffed93','#e89840']);
const velvet=shade('velvet',[dark(A,.54),light(A,.23),A,dark(A,.57),light(A,.06),dark(A,.36)],'x');
const shelf=shade('shelf',[dark(B,.75),dark(B,.45),blend(B,'#ec9454',.53)]);
const wall=shade('wall',[dark(W,.6),light(W,.18),W,dark(W,.44)]);
const textile=shade('textile',[dark(R,.38),R,dark(R,.33)]);
const terracotta=shade('clay',['#823339','#df865d','#ffa867','#a1473d'],'x');
const emblem=({moon:'M4-18A18 18 0 1 0 18 6Q8 10 1 3Q-8-8 4-18M12-16l2 5 6 2-6 2-2 6-2-6-6-2 6-2Z',heart:'M0 15C-37-10-11-24 0-9C11-24 37-10 0 15Z',leaf:'M-15 15Q-24-17 18-18Q20 18-15 15Z',star:'M0-18L6-6 19-5 10 4 12 18 0 11-12 18-10 4-19-5-6-6Z'})[shop.emblem]||'M0-18L16 0 0 18-16 0Z';
const symbol=(x,y,k,c)=>place(x,y,path(emblem,c),k);
const shadow=(x,y,w,h)=>oval(x,y,w,h,I,'none',0,.42);
const strip=(x,y,w,h)=>place(x,y,rect(0,0,w,h,plank,3,I,2)+pen(`M3 3h${w-6}`,T,1.6,.82)+rect(3,h-5,w-6,3,I,1,'none',0,.39)+[7,w-7].map(u=>oval(u,h/2,2,2,brass,D,1)).join(''));
motif('star',path('M0-10Q1-2 8 0Q1 1 0 10Q-1 2-8 0Q-2-1 0-10',M));
const leaves=['#286353','#679251','#9bb04e','#3b7552'];
leaves.forEach((v,i)=>motif('leaf'+i,path('M0 0Q-15-15 0-33Q15-14 0 0',v,I,1.3)+pen('M0 0L0-24',M,1,.58)));
const leaf=(x,y,k,d)=>use('leaf'+Math.floor(rnd()*4),x,y,k,d);
const petals=['#e66772','#ffc35a','#ffd6ba','#a08bdc'];
petals.forEach((v,i)=>motif('fl'+i,repeat(6,a=>place(0,0,oval(0,-6,4,6,a%2?v:light(v,.23),D,.6),1,a*60))+oval(0,0,4,4,H,D,1)));
const flower=(x,y,k=1,i=Math.floor(rnd()*4))=>use('fl'+i,x,y,k);
function pot(x,y,k=1,flowers=false){
 return place(x,y,shadow(0,0,33,7)+path('M-28-46H28L21-4Q0 3-21-4Z',terracotta,I,2.2)+rect(-31,-49,62,11,terracotta,4,I,2)+pen('M-23-32q22 7 46 0M-21-12q18 6 42 0',M,1.5,.75)+symbol(0,-20,.38,Y)+repeat(16,()=>leaf(round(rnd()*29-14),-47-round(rnd()*16),(.65+rnd()*.96).toFixed(2),round(rnd()*195-98)))+(flowers?repeat(7,()=>flower(round(rnd()*61-30),-66-round(rnd()*33),(.78+rnd()*.54).toFixed(2))):''),k);
}
body+=rect(0,0,1400,900,wall);
body+=repeat(51,i=>rect(i*28,0,27,423,i%2?I:M,0,'none',0,.045));
const warmWood=hex(opts.floor,blend(B,'#b96038',.55));
body+=rect(0,420,1400,480,dark(warmWood,.67));
if(['tile','check','stone'].includes(opts.pattern)){
 // Rows grow towards the doorway. Adjacent tiles share the same perspective edges.
 const stone=opts.pattern==='stone',check=opts.pattern==='check';
 const lightTone=blend(warmWood,M,.55),darkTone=blend(warmWood,I,.43);
 const edge=blend(warmWood,I,.61);
 let y=420;
 for(let j=0;y<900;j++){
  const next=y+round((stone?32:39)+(y-420)*.08);
  const gap=(stone?164:110)+(y-420)*.156,wide=(stone?164:110)+(next-420)*.156;
  const stagger=stone&&(j%2)?.5:0;
  for(let i=-7;i<7;i++){
   const u=i+stagger;
   const l=round(700+u*gap),r=round(700+(u+1)*gap),a=round(700+u*wide),b=round(700+(u+1)*wide);
   if(r<0||l>1400)continue;
   const v=rnd();
   const base=check?((i+j)%2?lightTone:darkTone):v>.5?light(warmWood,(v-.5)*(stone?.58:.23)):dark(warmWood,(.5-v)*(stone?.39:.19));
   if(stone){
    const rad=round(6+rnd()*9);
    body+=path(`M${l+rad} ${y}H${r-rad}Q${r+1} ${y} ${r} ${y+rad}L${b} ${next-rad}Q${b} ${next} ${b-rad} ${next}H${a+rad}Q${a} ${next} ${a} ${next-rad}L${l} ${y+rad}Q${l} ${y} ${l+rad} ${y}Z`,base,edge,2.7);
    body+=pen(`M${l+5} ${y+10}q0-7 11-7h${round(gap*.72)}`,M,2,.28)+pen(`M${a+12} ${next-5}H${b-10}`,I,3,.2);
    body+=pen(`M${l+round(gap*.55)} ${y+round((next-y)*v*.7+6)}l-18 3 -12-2 -17 2`,I,1.8,.11);
   }else{
    body+=path(`M${l} ${y}H${r}L${b} ${next}H${a}Z`,base,edge,2.3);
    body+=pen(`M${a+4} ${next-6}L${l+4} ${y+3}H${r-6}`,M,1.8,.37)+pen(`M${a+6} ${next-4}H${b-4}L${r-4} ${y+5}`,I,2,.24);
    if(!check){
     const mx=round((l+r+a+b)/4),my=round((y+next)/2),w=round(gap*.28),h=round((next-y)*.29);
     body+=place(mx,my,path(`M${-w} 0L0 ${-h}L${w} 0L0 ${h}Z`,'none',lightTone,1.5,.56)+
       path('M-11 0Q-6-1 0-6Q4-2 11 0Q6 1 0 6Q-4 2-11 0Z',T,'none',0,.5));
    }
   }
  }
  y=next;
 }
}else for(let j=0;j<10;j++){
 const y=420+j*38+j*j*1.2,h=39+2.4*j,w=185+14*j;
 body+=repeat(9,i=>{
  const x=round((i-1)*w+((j*77)%w));
  const c=blend(warmWood,'#ffb975',rnd()*.28);
  return place(x,y,rect(0,0,w-2,h-1,c,2,dark(opts.floor?warmWood:B,.3),1.6)+pen(`M4 2h${w-9}`,Y,1.5,.44)+pen(`M2 5v${h-11}m${w-6} 2v-${h-8}`,I,2,.25)+repeat(4,()=>{
    const q=round(rnd()*(w-92)),v=round(rnd()*(h-14)+7);
    return pen(`M${q} ${v}q25-3 43-1t42 0`,rnd()>.52?M:I,1.8,.17);
  })+oval(9,h/2,2,1.5,D,'none',1,.62));
 });
}
body+=rect(0,420,1400,480,shade('ambient',[[I,.85],[D,.14],[D,.15],[I,.49]]));
if(lit||!room)body+=oval(700,642,465,172,pool);
if(opts.rugOn!==false)body+=place(700,655,oval(0,0,477,166,I,'none',1,.28)+oval(0,0,451,151,dark(R,.58),I,4)+oval(0,-3,443,147,textile,T,3)
 +oval(0,-3,436,142,'none',T,1.6)
 +repeat(66,i=>{
    const t=i*Math.PI/33;
    return place(round(418*Math.cos(t)),round(131*Math.sin(t))-3,path('M-10 0L0-6 10 0 0 6Z',i%2?T:light(R,.55)),1,round(Math.atan2(131*Math.cos(t),-418*Math.sin(t))*180/Math.PI));
 })
 +oval(0,-3,397,120,'none',T,2)
 +oval(0,-3,381,113,dark(R,.22),T,1)
 +repeat(2,i=>`<g transform="scale(${i?-1:1} 1)">${pen('M136 0Q185-65 225-25Q242-5 217 0Q195 2 204-13M151 0Q198 44 237 22T330-2M255-14Q278-28 294-18',T,2.5,.59)}${repeat(4,j=>place(178+46*j,-3,path('M-8 0L0-4 8 0 0 4Z',T)))}</g>`)
 +oval(0,-2,119,60,dark(R,.37),T,3)+oval(0,-2,108,53,'none',T,1.3)
 +`<g opacity=".75" transform="scale(1 .68)">${symbol(0,-6,2.7,T)}${use('star',-69,-3,.95)}${use('star',69,-3,.95)}</g>`);
const skyLight=sky==='day'?'#ffefaa':sky==='sunset'?'#ff9758':sky==='rain'?'#82cce6':sky==='snow'?'#d7efff':Y;
const floorGlow=sky==='night'?pool:shade('floorGlow',[[skyLight,.48],[skyLight,.25],[skyLight,0]],'r');
if(lit||!room||sky!=='night')body+=repeat(2,i=>{const x=i?1220:180;return oval(x,569,318,170,floorGlow)+pen(`M${x-85} 460l-59 229M${x+46} 460l68 233M${x-25} 450l-7 182`,skyLight,13,.06)});
if(sky==='day'||sky==='sunset'){
 const streak=shade('streak',[[skyLight,.28],[skyLight,.06],[skyLight,0]]);
 body+=repeat(2,i=>place(i?1230:159,421,path('M-67 0H-11L141 339H12ZM1 0H58L278 339H159Z',streak),i?'-1 1':1));
}
body+=strip(0,396,1400,25)+rect(0,422,1400,6,I);
function windowScene(x,right){
 let view=rect(-98,80,196,251,glass);
 if(sky==='night'){
 view+=repeat(23,()=>use('star',round(rnd()*183-91),round(rnd()*113+96),(.18+rnd()*.34).toFixed(2)));
 view+=right?oval(29,127,42,42,glow)+oval(29,127,16,16,M):pen('M-68 165L-18 138',M,1.4,.7)+use('star',-68,165,.62);
 view+=repeat(6,i=>{
  const y=round(233+rnd()*39);
  return place(-98+i*33,y,rect(0,0,33,331-y,'#3b2848')+path('M-2 0L16-23 35 0Z','#2b2139')+repeat(6,j=>rect(6+j%2*12,7+Math.floor(j/2)*16,7,10,choose([Y,H,'#745274']),1)));
 });

 }else{
  const rain=sky==='rain',snow=sky==='snow',sunset=sky==='sunset';
  const sunX=right?29:-32,sunY=sunset?187:147;
  const cloud=(x,y,k,c)=>place(x,y,path('M-61 0Q-60-14-43-15Q-37-36-16-25Q-7-53 21-41Q42-31 40-17Q59-17 63 0Z',c,'none',1,.7)+pen('M-40 5H12M19 5H33',M,1,.58),k);
  if(right&&!rain&&!snow)view+=oval(sunX,sunY,63,63,glow)+oval(sunX,sunY,sunset?24:21,sunset?24:21,sunset?Y:M);
  if(snow)view+=repeat(21,()=>use('star',round(rnd()*186-93),round(rnd()*92+89),(.22+rnd()*.31).toFixed(2)));
  const cloudTint=rain?'#3c506d':sunset?'#ffcb98':snow?'#bdcde0':'#fffbea';
  view+=cloud(-38,153,.88,cloudTint)+cloud(53,188,.70,cloudTint)+(right?'':cloud(37,131,.43,cloudTint));
  const hill=snow?'#d8e7f6':rain?'#4b6377':sunset?'#b26077':'#507f94';
  view+=path('M-105 211L-69 184L-38 209L14 164L56 225L84 187L112 204V301H-105Z',hill,'none',0,.81)+
    path('M-105 224Q-61 187-17 224T104 208V282H-105Z',dark(hill,.3));
  if(snow)view+=path('M-18 192L14 164L36 196L22 187L11 196L1 183Z',M);
  if(!snow&&!rain&&!right)view+=pen('M-40 175q4-5 9 0q5-6 9 0M-11 161q6-6 13 0q6-6 13 0',I,1.9,.83);
  view+=repeat(6,i=>{
   const y=round(230+rnd()*33),house=choose([light(hill,.15),blend(B,hill,.52),dark(hill,.42)]);
   const roof=dark(hill,.57);
   return place(-98+i*33,y,rect(0,0,33,331-y,house,0,I,1.7)+path('M-2 0L16-23 35 0Z',roof,I,1.6)+
    (snow?pen('M-2-1L16-24 35-1','#fffaf4',5):'')+
    repeat(6,j=>rect(6+j%2*12,7+Math.floor(j/2)*16,7,10,choose(sunset||rain||snow?[Y,H,roof]:[roof,hill,light(hill,.48)]),1)));
  });
  if(rain||snow){
   const fall=key+'fall',ice=snow?'#f8fbff':'#c4ecff';
   view+=`<g class="${fall}">`+repeat(snow?64:52,i=>{
    const x=round(rnd()*229-108),y=round(rnd()*366-18);
    return snow?oval(x,y,i%3===1?2.4:1.5,i%3===1?2.4:1.5,ice,'none',1,.53+.18*(i%3)):
     pen(`M${x} ${y}l-5 ${i%2?16:23}`,ice,1.6,.34+.15*(i%3));
   })+'</g>';
   if(!right)defs+=`<style>@media(prefers-reduced-motion:no-preference){.motion .${fall}{animation:${fall} ${rain?1.3:6}s linear infinite}@keyframes ${fall}{0%{opacity:.14}18%,78%{opacity:.9}100%{opacity:.14;transform:translate(${rain?-18:11}px,86px)}}}</style>`;
  }
 }
 view+=path('M-94 316L67 129H89L-80 322ZM-32 321L95 173V190L-14 321Z',M,'none',1,.13);
 view+=pen('M-99 199H99M-99 272H99M0 80V331M-52 103V331M52 103V331',I,10)+pen('M-98 196H99M-98 269H99M1 82V331M-51 109V331M53 109V331',B,5);
 const arch='M-99 330V183A99 99 0 0 1 99 183V330Z',clip=key+'arch'+Number(right);
 defs+=`<clipPath id="${clip}">${path(arch,I)}</clipPath>`;
 return place(x,0,path(arch,I,I,30)+path(arch,I,plank,24)+path(arch,I,T,3)+`<g clip-path="url(#${clip})">${view}</g>`+
   repeat(2,i=>`<g transform="scale(${i?-1:1} 1)">`+path('M-104 80C-64 86-55 194-89 239Q-70 275-56 326L-111 330V88Z',velvet,I,2)+pen('M-95 89Q-61 165-93 238L-76 324M-104 239L-82 234',T,2.4,.72)+rect(-110,234,31,10,brass,3,I,1.2)+'</g>')+strip(-121,330,242,17)+
   rect(-111,348,222,49,plank,3,I,3)+repeat(5,i=>rect(-104+i*42,354,37,34,beam,2,T,1.3,.68))
   +(plants?pot(-51,329,.65,right)+pot(62,328,.48,false):''));
}
if(opts.windows!==false)body+=windowScene(160,false)+windowScene(1240,true);
body+=repeat(4,i=>{
 const x=[2,282,1078,1358][i];
 return rect(x,0,40,402,beam,2,I,3)+pen(`M${x+8} 8V392`,T,2,.51)+strip(x-4,368,48,43)+strip(x-7,59,54,17);
});
if(opts.backbar!==false){
body+=rect(303,46,794,321,beam,10,I,4);
body+=rect(319,71,762,277,shelf,3,I,2);
body+=repeat(38,i=>pen(`M${321+i*20} 73v267`,M,1,.08));
}
body+=strip(-4,1,1408,47)+strip(0,42,1400,18);
const accents=[M,'#ff9579','#85c6aa','#ffcb73','#ac93be',light(A)];
function item(x,y,i,k=1){
 if(!stock)return '';
 const color=accents[i%6],c=dark(color,.17);
 let art=shadow(0,0,27,5);
 if(kind==='florist')return pot(x,y,k*.68,true);
 if(kind==='cafe')art+=i%3===1?repeat(2,j=>place(0,-24*j,oval(18,-14,10,8,'none',color,4)+path('M-22-26H22Q20 0 0 0T-22-26',color,D,2)+oval(0,-25,21,4,D,M,2)+symbol(0,-13,.42,D))):
   rect(-18,-48,36,46,c,6,I,2)+rect(-19,-53,38,9,brass,3,D,1.4)+rect(-16,-35,32,23,M,3,D,1)+symbol(0,-23,.48,D)+pen('M-11-41v30',M,3,.41);
 if(kind==='bakery')art+=repeat(2,j=>place(j?6:-3,-17*j,path('M-24-5Q-29-28 0-28T24-5Q0 6-24-5Z',orange,D,2)+pen('M-15-24l5 9M-3-25l5 9M9-24l5 9',M,3)+pen('M-22-7Q0-2 22-7','#a55632',3),j?.87:1,j?5:-6));
 if(kind==='post')art+=rect(-24,-43,48,41,c,2,I,2)+rect(-3,-43,6,41,M)+rect(-24,-28,48,6,M)+rect(-21,-19,18,12,M,1,D)+pen('M-21-19l9 7 9-7',D,1.2);
 if(kind==='tailor')art+=repeat(3,j=>place(0,-17*j,rect(-23,-17,46,17,accents[(i+j)%6],8,I,1.7)+pen('M18-5H-15Q-22-7-15-11H19',D,1.4,.77)));
 if(kind==='music')art+=rect(-25,-51,50,51,color,2,I,2.5)+oval(0,-26,20,20,I,D,2)+oval(0,-26,15,15,'none',M,1,.41)+oval(0,-26,8,8,M)+oval(0,-26,2,2,I);
 return place(x,y,art,k);
}
if(opts.backbar!==false)body+=repeat(2,j=>{
 const x=j?819:331;
 return repeat(3,r=>{
   const y=144+r*78;
   return rect(x-4,y+10,259,7,I,1,'none',0,.44)+oval(x+128,y-22,147,53,pool)+repeat(4,i=>item(x+i*62+33,y-1,r*4+i+5*j,1))+strip(x-5,y,261,13)
 });
});
if(opts.clockOn!==false){
body+=rect(586,139,228,190,plank,10,I,4)+rect(599,150,202,183,dark(A,.57),9,T,2)+oval(700,220,65,65,brass,I,3)+oval(700,220,57,57,M,D,3);
body+=repeat(12,i=>place(700,220,pen('M0-51v7',D,3),1,30*i))+pen('M676 204L700 220 723 184',D,5)+oval(700,220,5,5,brass,D,1.5)+symbol(700,244,.58,H);
}
const name=String(shop.name||'Dusk');
const units=Array.from(name).reduce((a,ch)=>a+(/[.il t]/.test(ch)?.36:/[WM@]/.test(ch)?1:ch.charCodeAt(0)>255?1.06:/[A-Z]/.test(ch)?.84:.6),0);
const size=Math.min(53,375/units);
const plaque='M-276 31V-18Q-262-38-228-38H-92Q0-65 92-38H228Q261-38 276-18V31Q240 50 181 40H-181Q-240 50-276 31Z';
if(opts.signOn!==false)body+=place(700,97,path(plaque,dark(B,.62),I,13)+path(plaque,dark(B,.55),brass,6)+place(0,0,path(plaque,'none',T,1.7),'.965 .86')+symbol(-227,2,1.27,brass)+symbol(227,2,1.27,brass)+`<text font-family="Georgia, serif" font-size="${size}" text-anchor="middle" y="${size*.32+2}" font-weight="bold" fill="${M}">${esc(name)}</text>`);
if(room)body+='<g transform="translate('+(700+(Number(opts.cx)||0))+' '+(340+(Number(opts.cy)||0))+') scale('+((Number(opts.cs)||100)/100)+') translate(-700 -340)">';
body+=oval(700,468,409,43,I,'none',1,.55)+rect(347,352,706,127,plank,4,I,4)+strip(336,458,728,24)+repeat(5,i=>place(362+i*136,373,rect(0,0,131,77,i===2?velvet:beam,6,I,2.5)+rect(6,6,119,65,'none',6,T,1.7,.74)+symbol(65,38,i===2?1.38:.8,T)+pen('M18 32v12M113 32v12',T,1.5,.76)));
body+=path('M359 313H1041L1083 348H317Z',light(B,.3),I,3)+strip(316,347,768,20)+pen('M319 347H1081',M,3)+oval(700,329,311,45,pool);
body+=shadow(700,339,41,8)+rect(663,331,74,10,D,3,I,1.6)+path('M670 330Q674 301 700 301T730 330Z',gilt,D,2.4)+oval(700,299,8,5,brass,D,1.5)+pen('M670 330H730',M,3);
function feature(){
 if(kind==='cafe')return rect(-103,-105,206,103,velvet,8,I,3)+rect(-95,-77,190,50,dark(B,.74),4,I,2)+pen('M-94-26H95M-98-98H99',T,5)+repeat(2,j=>place(j?44:-44,-69,path('M-14-12H14L8 3H3V12H-3V3H-8Z',gilt,D,2)+oval(16,32,8,8,'none',M,3.5)+path('M-19 22H19Q19 45 0 45T-19 22',M,D,1.6)+symbol(0,33,.35,D)))+oval(0,-90,16,16,M,I,2)+pen('M0-90L5-101',D,2.6)+rect(-113,-113,226,12,brass,4,I,2)+repeat(4,j=>rect(-90+j*48,-136,33,22,accents[j],5,D,2));
 if(kind==='florist')return pot(-58,0,1.53,true)+pot(54,0,1.26,true)+pot(0,0,1,true);
 if(kind==='post')return rect(-73,-129,146,131,shade('box',['#7a2d36','#bf493f','#fb7055','#a63339'],'x'),39,I,3)+rect(-77,-27,154,29,D,9,I,2)+rect(-54,-92,108,21,I,6,T,4)+rect(-25,-61,50,29,M,3,I,2)+pen('M-25-60L0-42 25-60',D,2.3)+oval(0,-125,20,9,brass,D,2);
 if(kind==='music')return path('M32-24Q88-65 25-83Q-6-84-50-124L-92-82Q-54-49 20-64Q58-63 20-24Z',gilt,D,3)+place(-65,-101,oval(0,0,45,71,orange,D,3)+oval(0,0,31,55,'#ca6a37',M,2)+oval(1,0,13,23,D),1,-36)+rect(-75,-34,163,33,plank,5,I,2)+oval(4,-34,69,10,I,M,2)+oval(4,-34,19,4,H);
 if(kind==='tailor')return rect(-99,-20,198,20,plank,5,I,3)+path('M31-20Q58-78 27-75H-46V-52H-78V-99Q-34-112 45-105Q77-101 74-20Z',dark(A,.69),I,3)+oval(74,-73,28,29,'none',I,7)+pen('M-62-52v31M-75-18h31M-32-91H44V-34',T,2.5)+symbol(43,-70,.6,Y)+rect(-23,-130,26,24,'#ea7877',4,D,2);
 return rect(-112,-111,224,112,plank,10,I,3)+rect(-105,-105,210,96,orange,4,D,2)+repeat(2,i=>repeat(3,j=>item(j*67-67,-61+48*i,j,.89))+strip(-105,-61+48*i,210,6))+path('M-99-29L-38-103H-9L-77-15H-99ZM-32-16L30-102H45L-21-16Z',M,'none',1,.54);
}
if(opts.machine!==false)body+=place(474,337,feature());
body+=item(803,337,1,1.12)+item(871,336,2,1.27)+(plants?pot(985,336,1.18,kind==='florist'):'');
if(room)body+='</g>';
if(opts.crates!==false)body+=repeat(2,j=>{
 const x=j?1180:216;
 return place(x,468,shadow(0,0,119,16)+rect(-86,-75,172,75,plank,5,I,3)+repeat(4,i=>rect(-77+39*i,-72,36,65,beam,2,I,1.5))+strip(-90,-80,180,16)+strip(-90,-19,180,15)+repeat(2,i=>item(-35+73*i,-80,j+3*i,.98)));
});
if(plants)body+=pot(67,481,1.84,true)+pot(1333,478,1.79,true);
if((opts.plants??shop.plant)!==false)body+=repeat(2,j=>place(j?1092:308,0,
 pen('M-12 0L-25 124M12 0L25 124',T,2)+pot(0,159,1.1)+repeat(4,q=>{const u=q*17-28,len=3+Math.floor(rnd()*6);return pen(`M${u} 99q15 44 0 ${len*15}`,G,2)+repeat(len,i=>leaf(u+round(Math.sin(i)*6),98+i*15,.72,i%2?130:-139))})));
if(opts.pendants!==false)body+=repeat(2,j=>{
 const x=j?1238:162,y=j?153:119;
 return place(x,y,pen('M0-200V0',I,5)+pen('M-2-200V-18',H,1.6)+rect(-9,-31,18,21,brass,3,I,2)+oval(0,16,20,25,lit?M:'#ac8377',D,2)+(lit?`<g class="dwLamp">${oval(0,22,139,140,glow)}</g>`:'')+path('M-53 12Q-40-23 0-23T53 12Z',velvet,I,3)+path('M-54 11H54V18H-54Z',brass,D,2)+pen('M-31 2Q-27-10-8-16',M,3,.48));
});
if(lit)body+=repeat(2,j=>{
 const lightLine=pen('M0 43Q160 126 422 45',I,3.5)+repeat(11,i=>{
   const t=(i+.35)/11,x=round(320*t+102*t*t),y=round(43+166*t-164*t*t);
   return pen(`M${x} ${y}v9`,I,2)+oval(x,y+14,23,23,glow)+oval(x,y+14,4,6,M);
 });
 return j?`<g transform="translate(1400 0) scale(-1 1)">${lightLine}</g>`:lightLine;
});
body+=rect(0,0,1400,900,gloom);
if(room&&!lit)body+=rect(0,0,1400,900,sky==='day'?'#4d3c65':'#1e2245',0,'none',0,sky==='day'?.09:.21);
body+=repeat(2,j=>{
 const edge=strip(-9,852,538,53)+strip(489,832,52,76)+rect(497,839,36,49,beam,4,I,2)+oval(515,841,13,10,brass,D,2)+(plants?repeat(4,i=>pot(12+84*i,922,[1.83,1.23,.95,1.04][i],i===2)):'');
 return j?`<g transform="translate(1400 0) scale(-1 1)">${edge}</g>`:edge;
});
body+=rect(540,838,320,68,shade('night',['#281c39','#6561a6','#b1a6e2']),0,I,3)+strip(531,823,338,19)+pen('M538 842H861',Y,3)+pen('M682 855l18 9 18-9m-36 14 18 9 18-9',M,4,.93);
body+=repeat(13,i=>`<g class="dwDust" style="animation-delay:-${i*1.43}s">${oval(round(145+rnd()*1110),round(210+rnd()*305),2.2,2.2,M,'none',1,.66)}</g>`);
return `<svg xmlns="http://www.w3.org/2000/svg" class="dwInside" viewBox="0 0 1400 900" fill="none" stroke-linejoin="round" stroke-linecap="round"><defs>${defs}</defs>${body}</svg>`;
};
})();
