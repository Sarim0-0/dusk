// The tailor's arcade uses the market's 1400 × 900 floor and door coordinates.
(()=>{
'use strict';
let seq=0;
window.DuskBoutiqueScene=function(shop,items=[],owner=false){
 const uid='btq'+(++seq)+'-';
 const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const fit=(v,w,m)=>Math.min(m,Math.floor(w/[...String(v)].reduce((n,c)=>n+(c.charCodeAt(0)>255?1.05:/[WM@%]/.test(c)?.97:/[.il t]/.test(c)?.36:/[A-Z]/.test(c)?.78:.6),0)));
 const rgb=(v,d)=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v)?v:d;
 const ink='#2a1b35',edge='#643347',lemon='#ffdf95',blush='#f5af80',paper='#fff4cd';
 const cocoa=rgb(shop.wood,'#764448'),warm=rgb(shop.wall,'#94534c'),accent=rgb(shop.awning,'#24626b');
 const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
 const dim=(v,k=.45)=>mix(v,ink,k),pale=(v,k=.4)=>mix(v,paper,k);
 const lit=shop.lights!==false,plants=shop.plant!==false;
 let defs='',scenery='';
 const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const path=(d,f,s='none',w=1,a=1)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" opacity="${a}"/>`;
 const line=(d,s=ink,w=2,a=1)=>path(d,'none',s,w,a);
 const box=(x,y,w,h,c,r=0,t='none',z=1,a=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${t}" stroke-width="${z}" opacity="${a}"/>`;
 const ell=(x,y,rx,ry,c,t='none',z=1,a=1)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" stroke="${t}" stroke-width="${z}" opacity="${a}"/>`;
 const at=(x,y,v,k=1,d=0)=>`<g transform="translate(${x} ${y}) rotate(${d}) scale(${k})">${v}</g>`;
 const swatch=(n,v)=>{defs+='<g id="'+uid+n+'">'+v+'</g>'};
 const use=(n,x,y,k=1,d=0)=>`<use href="#${uid+n}" transform="translate(${x} ${y}) rotate(${d}) scale(${k})"/>`;
 const paint=(n,colors,dir='y')=>{
  const type=dir==='r'?'radialGradient':'linearGradient';
  defs+=`<${type} id="${uid+n}" ${dir==='r'?'':dir==='x'?'x2="1" y2="0"':'x2="0" y2="1"'}>`+
   colors.map((v,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${typeof v==='string'?v:v[0]}" stop-opacity="${typeof v==='string'?1:v[1]}"/>`).join('')+`</${type}>`;
  return 'url(#'+uid+n+')'
 };
 const txt=(v,x,y,size,color,face='system-ui,sans-serif',weight=650)=>`<text x="${x}" y="${y}" text-anchor="middle" font-family="${face}" font-size="${size}" font-weight="${weight}" fill="${color}">${esc(v)}</text>`;
 const shade=(x,y,w,h)=>ell(x,y,w,h,ink,'none',0,.42);
 const wood=paint('wood',[pale(cocoa,.4),cocoa,dim(cocoa,.65)]);
 const pillar=paint('pil',[dim(cocoa,.7),pale(cocoa,.27),cocoa,dim(cocoa,.54)],'x');
 const timber=paint('timber',[dim(cocoa,.67),dim(cocoa,.29),mix(cocoa,'#e29959',.67)]);
 const wall=paint('wall',[dim(warm,.74),pale(warm,.13),warm,dim(warm,.56)]);
 const brass=paint('bronze',[paper,'#f6ba5a','#aa543b','#ec9b48']);
 const gilt=paint('gilt',['#854144','#ef9950',paper,'#ffb951','#b76146','#643247'],'x');
 const teal=mix(accent,'#275c62',.45),velvet=paint('velvet',[pale(teal,.07),teal,dim(teal,.42)]);
 const fabric=paint('fold',[dim(teal,.38),pale(teal,.26),teal,dim(teal,.57),pale(teal,.05),dim(teal,.45)],'x');
 const light=paint('light',[[paper,.95],[lemon,.42],[blush,.13],[lemon,0]],'r');
 const glow=paint('pool',[[lemon,.41],[blush,.18],[blush,0]],'r');
 const sky=paint('sky',['#25204c','#674f8b','#da8188','#efac77']);
 const arcLight=paint('glass',[[paper,.65],[lemon,.13],[lemon,0]],'r');
 const glaze=paint('shade',[[ink,0],[ink,0],[ink,.03],[ink,.51]],'r');
 const step=paint('steps',[dim(teal,.62),teal,pale(teal,.14),teal,dim(teal,.62)],'x');
 const chest=paint('chest',['#442739','#834453','#9d5051','#5b3448']);
 const cloth=['#d48471','#f5d698','#82b0a1','#7a6b93','#b84f6a','#58849e','#dd9953','#567369'];
 const bar=(x,y,w,h)=>box(x,y+4,w,h,dim(cocoa,.75),4,ink,2.5)+box(x,y,w,h,wood,4,ink,2.8)+line('M'+(x+4)+' '+(y+3)+'h'+(w-8),lemon,2,.84);
 swatch('diamond',path('M0-10Q1-1 7 0Q1 1 0 10Q-1 1-7 0Q-1-1 0-10Z',paper));
 swatch('button',ell(0,0,8,8,brass,edge,1.6)+ell(0,0,5,5,'none',edge,.95)+line('M-2-2L2 2M-2 2L2-2',edge,1.6));
 swatch('stitch',path('M-2-1Q-12 0-16-11Q-7-13-2-1M2-1Q12 0 16-11Q7-13 2-1',lemon)+ell(0,1,2.5,2.5,lemon));
 const flower=many(6,i=>at(0,0,ell(0,-7,4,7,'#f5aca4',edge,1.2),1,60*i))+ell(0,0,5,5,brass,edge,1.3);
 swatch('flora',flower);
 const leaf=path('M0 0Q-14-15-3-37Q12-26 0 0Z','#659965','#234348',1.9)+line('M0 0L-3-31','#dfd77c',1.6,.78);
 swatch('plant',shade(0,2,44,7)+many(9,i=>at(i%3*6-6,-34,leaf,i%2?1.48:1.14,-67+17*i))+
  use('flora',-17,-58,.77)+use('flora',9,-73,.65)+use('flora',23,-49,.58)+
  path('M-28-33L-20-3Q0 5 20-3L28-33Z',chest,ink,2.1)+box(-31,-40,62,10,brass,3,edge,2)+line('M-22-26Q0-18 22-26',blush,2.1)+use('diamond',0,-15,.72));
 // Parquet and the stitched oval carpet.
 defs+='<pattern id="'+uid+'paper" width="48" height="64" patternUnits="userSpaceOnUse">'+line('M0 32L24 0 48 32 24 64Z',lemon,1.6,.26)+use('diamond',24,32,.55)+'</pattern>';
 scenery+=box(0,0,1400,470,wall)+box(0,0,1400,450,'url(#'+uid+'paper)',0,'none',0,.34);
 const floor=paint('floor',[dim(cocoa,.6),pale(cocoa,.18),mix(cocoa,'#994950',.5),dim(cocoa,.5)]);
 scenery+=box(0,442,1400,458,floor);
 let y=444;
 for(let j=0;j<11;j++){
  const h=28+j*3.7;
  scenery+=line('M0 '+y+'H1400',ink,2,.52)+line('M0 '+(y+3)+'H1400',paper,1.6,.19);
  for(let i=-1;i<8;i++){
   const x=i*220+j%3*67;
   scenery+=at(x,y,line('M0 1v'+h,ink,1.8,.54)+line('M26 13q24-3 63 0m32 2h49',ink,1.2,.17)+line('M11 19q67 3 119-1',paper,1,.15)+ell(6,8,1.8,1.8,ink,'none',0,.43))
  }
  y+=h
 }
 scenery+=ell(700,507,616,148,glow)+bar(-4,422,1408,23)+shade(700,680,507,133)+ell(700,665,501,134,velvet,ink,3)+ell(700,665,483,127,'none',lemon,3)+ell(700,665,460,117,'none',blush,1.65)+ell(700,665,416,101,'none',lemon,2,.73);
 scenery+=many(32,i=>{
  const a=i*Math.PI/16,x=Math.round(437*Math.cos(a)),z=Math.round(108*Math.sin(a));
  return use(i%2?'stitch':'diamond',700+x,665+z,i%2?'.82 .45':'.94 .56',x>0?z/5:-z/5)
 });
 scenery+=at(700,665,many(10,i=>at(0,0,path('M0-12Q-47-53 0-148Q47-53 0-12Z','none',lemon,3,.26),1,i*36))+ell(0,0,49,49,'none',lemon,5,.35)+use('button',0,0,4.3),'1 .52');
 scenery+=bar(-9,848,555,52)+bar(854,848,555,52)+box(540,840,320,87,sky,6,ink,4)+bar(531,822,338,20)+line('M682 854l18 9 18-9m-36 14 18 9 18-9',paper,3.5);
 // Goods around the atelier.
 const hanger=(i,c)=>{
  const v=i%2;
  return line('M-6-6C-9-20 10-20 7-10Q6-5 0-2V8L-38 28H38L0 8',ink,5)+line('M-6-6C-9-20 10-20 7-10Q6-5 0-2V8L-38 28H38L0 8',brass,2.6)+
   path('M-12 12L-31 21L-49 70L-37 76L-26 53L-30 103Q0 110 30 103L25 52L35 76L49 69L33 22L14 12Q0 23-12 12Z',c,ink,2.6)+
   line('M-24 38L-26 55M25 38V53M0 28V99M10 66H23V78H10Z',dim(c,.52),2)+
   path(v?'M-19 15L-13 7L0 17L12 7L18 14L0 46Z':'M-17 15L-10 9L0 17L11 9L17 15L10 27L0 17L-8 27Z',pale(c,.6),edge,1.6)+
   many(3,j=>use('button',5,50+j*16,.41))+line('M-25 96Q0 102 25 96M-31 27L-41 56',paper,2.7,.58)
 };
 const spool=c=>box(-10,-26,20,23,c,3,edge,1.8)+many(4,i=>line('M-8 '+(i*5-22)+'l16 2',pale(c),1.6))+box(-14,-30,28,5,lemon,2,ink,1.6)+box(-14,-5,28,5,lemon,2,ink,1.6);
 const roll=(c)=>box(-17,-114,34,118,c,6,ink,2.5)+line('M-9-106v97',paper,3,.55)+box(-17,-67,34,17,pale(c,.62),2,edge,1.4)+use('diamond',1,-59,.7)+ell(0,-111,17,7,pale(c,.47),ink,2.4)+ell(0,-111,9,3,dim(c));
 const machine=box(-82,-10,165,11,wood,5,ink,2.4)+path('M16-11Q43-54 13-54H-43V-34H-68V-77Q-35-84 40-81Q66-75 60-17L65-11Z','#272942',ink,3)+ell(61,-58,21,22,'none',ink,7)+ell(61,-58,21,22,'none',brass,3)+line('M-56-34V-9M-65-10H-39M-60-47V-71H48V-23H38M-31-70V-58',brass,2.4)+use('stitch',27,-51,.94)+use('button',29,-36,.76)+at(-19,-82,spool('#e27b7f'),.88);
 const litBulb=lit?'<g class="dwLamp">'+ell(0,0,104,94,light)+'</g>':'';
 const lamp=line('M0-169V-23',ink,4)+line('M-1-169V-23',lemon,1)+box(-9,-33,18,19,brass,4,edge,1.5)+ell(0,8,15,17,paper,edge,1.8)+litBulb+path('M-41 7Q-33-25 0-25T41 7Z',fabric,ink,2.8)+box(-42,5,84,7,brass,3,edge,2)+line('M-26-4Q-21-16-10-17',paper,2,.68);
 swatch('lamps',lamp);
 swatch('folded',many(3,j=>box(-39,-46+j*16,78,17,cloth[j],7,ink,1.9)+line('M-31 '+(-42+j*16)+'h35m5 0h7',paper,1.7,.72)));
 scenery+=many(2,j=>{
  const left=j===0;
  return at(left?150:1250,0,box(-133,52,266,392,dim(cocoa,.71),10,ink,3.8)+box(-121,65,242,318,timber,8,blush,2,.82)+
   many(2,k=>box(-136+251*k,46,20,413,pillar,5,ink,3))+bar(-144,47,288,24)+bar(-130,158,260,16)+bar(-126,355,252,15)+
   use('folded',-72,154,.95)+use('folded',75,154,.89)+many(3,k=>at(-29+k*26,156,spool(cloth[(j+4+k)%8]),.9))+
   line('M-122 200H122',ink,9)+line('M-122 200H122',brass,5)+ell(0,255,139,130,glow)+
   many(4,k=>at(-78+k*50,215,hanger(k,cloth[(k*3+j*2)%8]),1.15,k*2-4))+use('lamps',0,left?106:110)+
   shade(0,472,147,24)+box(-132,380,264,90,wood,10,ink,3)+many(2,k=>box(-119+k*121,388,117,67,chest,6,ink,2.6)+box(-111+k*121,395,101,53,'none',4,blush,1.2,.8)+use('button',-61+k*121,420,.95))+bar(-141,366,282,18)+bar(-137,456,274,15)+
   (left?at(-31,365,machine,.81)+at(57,364,spool(cloth[3]),.8)+at(82,364,spool(cloth[0])):many(4,k=>at(-64+k*30,368,roll(cloth[7-k]),.9+k*.04,-16+k*10)))+
   (plants?use('plant',left?-90:90,481,1.66):'')+use('folded',left?80:-80,480,1.13))
 });
 // A blue-hour street, seen through the three arched windows.
 const arch='M-111 411V255A111 111 0 0 1 111 255V411Z';
 defs+='<clipPath id="'+uid+'arch">'+path(arch,ink)+'</clipPath>';
 const town=many(6,i=>{
  const h=[35,76,51,87,52,63][i];
  return at(-130+44*i,405,box(0,-h,46,h,'#433554')+path('M-5 '+(-h)+'l27-28 28 28Z','#222345',ink,2)+
   many(3,k=>box(6+k*13,-h+11,7,13,(i+k)%3?'#ffd176':'#755580',2)))
 });
 swatch('vista',town);
 const glass=j=>path(arch,sky,ink,15)+path(arch,'none',gilt,9)+'<g clip-path="url(#'+uid+'arch)">'+
  many(22,i=>use('diamond',i*63%215-106,155+i*47%158,i%3?.21:.36))+
  (j===1?ell(-61,222,58,58,light)+path('M-57 201A23 23 0 1 0-37 235Q-66 241-57 201',paper):'')+
  use('vista',0,0,j===1?'-1 1':1)+line('M-111 376H111M-111 247H111M-81 176V406M81 176V406','#392746',7)+line('M-111 244H111M-79 176V406M83 176V406',blush,1.7,.87)+
  path('M-125 337L28 148H46L-123 360ZM0 374L133 193V240L26 374Z',paper,'none',0,.09)+ell(0,298,143,176,arcLight)+'</g>';
 const face=path('M-110 405H110V453Q109 466 95 470Q0 487-95 470Q-110 467-110 453Z',step,ink,3)+ell(0,410,110,19,brass,ink,2.3)+ell(0,407,104,17,wood,edge,1.8)+ell(0,406,92,13,velvet,lemon,1.9)+line('M-108 458Q0 485 108 458',brass,5);
 swatch('podium',face);
 const blank=ell(0,392,56,10,ink,'none',0,.31)+ell(0,391,44,8,brass,ink,2.5)+box(-5,282,10,107,gilt,3,ink,2)+ell(0,379,12,7,brass,ink,2)+box(-9,193,18,21,gilt,4,ink,2)+ell(0,191,12,8,brass,ink,2)+path('M-13 199Q-10 210-46 219L-35 255Q-27 273-42 306Q0 318 42 306Q28 276 35 255L46 219Q12 212 13 199Z','#edd5b0',ink,3)+line('M0 203V310M-27 214Q-10 255-23 307M27 214Q10 255 23 307M-33 271H33','#c48c68',1.9)+ell(0,258,22,22,velvet,lemon,1.8)+line('M-10 258H10M0 248V268',lemon,4.5);
 swatch('vacant',blank);
 const stamp=box(-10,-9,20,18,'#fdf0c9',2,lemon,2)+box(-8,-7,16,14,edge,2)+path('M0-6L2-2 6-1 3 2 4 6 0 4-4 6-3 2-6-1-2-2Z',lemon);
 swatch('price',stamp);
 for(let i=0;i<4;i++){
  const x=319+i*254;
  scenery+=at(x,0,box(-11,42,22,384,pillar,4,ink,3)+line('M-6 160V400',lemon,1.7,.66)+
   box(-17,376,34,59,wood,4,ink,2)+box(-18,375,36,8,brass,2,edge,2)+box(-17,149,34,12,brass,4,edge,1.7)+
   (i===0||i===3?use('lamps',0,168,.77):use('button',0,185,1.11)))
 }
 scenery+=bar(300,44,800,17);
 // Labels are part of the same tappable display as the model above them.
 const forms=Array.isArray(items)?items:[];
 scenery+=many(3,j=>{
  const item=forms.find(v=>v&&v.slot===j),x=446+j*254;
  const title=item?String(item.name||'House design'):owner?'Dress this form':'Coming soon';
  const price=item?Math.max(1,Math.min(5,Number(item.price)|0)):0;
  const garment=item&&item.design?window.DuskGarment(item.design,'form')
   .replace(/<svg\b[^>]*>/,root=>root.replace(/\s(?:width|height|x|y)="[^"]*"/g,'').replace('<svg','<svg class="btDressed" x="-78" y="155" width="156" height="256"').replace(/ class="btDressed"([^>]*) class="/,'$1 class="btDressed ')):use('vacant',0,6);
  const priceText=price+' stamp'+(price===1?'':'s');
  const label=box(-111,422,222,61,'#261c35',14,ink,4)+box(-111,421,222,61,'#36243a',14,brass,3)+box(-106,426,212,51,'none',10,blush,1,.54)+
   ell(-86,451,14.5,14.5,brass,edge,1.8)+txt(j+1,-86,457,17,ink)+
   txt(title,14,item?446:458,fit(title,155,18),paper)+
   (item?use('price',-24,462,.77)+txt(priceText,25,468,15,lemon):'');
  return `<g class="btDisplay${item?' btOccupied':' btVacant'}" data-bt-slot="${j}" transform="translate(${x} 0)"><title>${esc(title)}${item?' · '+priceText:''}</title>`+
   glass(j)+shade(0,469,129,21)+use('podium',0,0)+shade(0,401,69,7)+
   '<g class="btAura">'+ell(0,286,124,167,light)+'</g><g class="btGarment">'+garment+'</g>'+
   label+box(-122,145,244,344,'transparent',16)+'</g>'
 });
 const garland=line('M0 31Q180 134 411 41',ink,4)+line('M0 33Q180 136 411 43',brass,1.6)+many(11,i=>{
  const t=(i+.5)/11,x=Math.round(360*t+51*t*t),y=Math.round(31+206*t-196*t*t);
  return at(x,y,line('M0 0V10',ink,2.5)+box(-3,5,6,5,brass,1,ink,1)+(lit?'<g class="dwLamp">'+ell(0,14,22,22,light)+'</g>':'')+ell(0,14,4,6,lit?paper:lemon,edge,.7))
 });
 swatch('string',garland);
 scenery+=use('string',0,0)+use('string',1400,0,'-1 1');
 // Painted shop plaque with brass shears and spools.
 const shear=ell(-13,12,9,8,'none',lemon,4)+ell(11,16,8,8,'none',lemon,4)+
  path('M-9 7L20-21L-4 12M8 10L-9-24L3 12Z',brass,lemon,1.6)+ell(1,-1,3.8,3.8,ink,lemon,1.7);
 const sign='M-266-18Q-254-31-221-31H-106Q0-56 106-31H221Q254-31 266-18V22Q245 35 203 32H-203Q-245 35-266 22Z';
 const label=String(shop.name||'The Clothier');
 scenery+=at(700,96,line('M-193-97V-30M193-97V-30',ink,5)+line('M-194-97V-30M192-97V-30',brass,1.6)+path(sign,'#2d2139',ink,12)+
  path(sign,dim(accent,.72),brass,5.3)+at(0,0,path(sign,'none',lemon,1.45),'.973 .84')+at(-222,1,shear,.96,-12)+at(224,14,spool('#d17081'),.99,20)+
  use('diamond',-190,3,.59)+use('diamond',190,3,.59)+txt(label,0,14,fit(label,361,42),paper,'Georgia,serif',650));
 if(plants)scenery+=use('plant',302,478,1.02)+use('plant',1098,478,1.02);
 scenery+=box(0,0,1400,900,glaze)+many(10,i=>'<g class="dwDust" style="animation-delay:-'+(i*1.43).toFixed(2)+'s">'+ell(254+(i*167)%920,200+(i*97)%257,2,2,paper,'none',0,.72)+'</g>');
 return '<svg class="dwInside btScene" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1400 900" fill="none" stroke-linecap="round" stroke-linejoin="round"><defs>'+defs+'</defs>'+scenery+'</svg>'
};
})();
