(()=>{'use strict';
let serial=0;
window.DuskLane=()=>{
 const id='lane'+(++serial)+'_',ink='#271b38',plum='#653349',ivory='#fff4bc',gold='#ffb35f',pink='#ff8895';
 let seed=988,defs='';
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647),pick=a=>a[Math.floor(rnd()*a.length)],round=n=>+n.toFixed(2);
 const repeat=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
 const g=(t,s)=>`<g transform="${t}">${s}</g>`;
 const at=(x,y,s,k=1,r=0)=>g(`translate(${round(x)} ${round(y)}) rotate(${round(r)}) scale(${round(k)})`,s);
 const P=(d,c,b='none',w=1,a=1)=>`<path d="${d}" fill="${c}" stroke="${b}" stroke-width="${w}" opacity="${a}"/>`;
 const L=(d,c,w=1,a=1)=>P(d,'none',c,w,a);
 const E=(x,y,w,h,c,a=1)=>`<ellipse cx="${round(x)}" cy="${round(y)}" rx="${round(w)}" ry="${round(h)}" fill="${c}" opacity="${a}"/>`;
 const R=(x,y,w,h,c,r=0,b='none',d=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${b}" stroke-width="${d}"/>`;
 const def=(key,art)=>{defs+=`<g id="${id+key}">${art}</g>`};
 const use=(key,x=0,y=0,k=1,r=0)=>at(x,y,`<use href="#${id+key}"/>`,k,r);
 function grad(key,cols,dir='v'){
   const tag=dir==='r'?'radialGradient':'linearGradient';
   defs+=`<${tag} id="${id+key}" ${dir==='v'?'x2="0" y2="1"':''}>${cols.map((c,i)=>`<stop offset="${round(i/(cols.length-1))}" stop-color="${c[0]==='#'?c:c[0]}" stop-opacity="${c[0]==='#'?1:c[1]}"/>`).join('')}</${tag}>`;
   return `url(#${id+key})`
 }
 const sky=grad('night',['#16153e','#473d85','#9c639f','#ef8193','#ffb075']);
 const glow=grad('warm',[[ivory,.97],[gold,.62],['#fa8750',.24],['#fa8750',.075],['#fa8750',0]],'r');
 const glass=grad('shop',['#ea7346','#ffbf62',ivory,'#ffb852','#ca4c3b']);
 const terracotta=grad('potClay',['#943e49','#f89959','#d9593a','#592841'],'x');
 const wood=grad('oak',['#492641','#9a5242','#482237'],'x');
 def('star',E(0,0,25,25,glow,.65)+P('M0 -10 Q1 -1 7 0 Q1 1 0 10 Q-1 1 -7 0 Q-1 -1 0 -10Z',ivory));
 def('bulb',R(-2,-5,4,6,ink,1)+E(0,3,25,25,glow)+E(0,3,4,5,ivory));
 def('lantern',E(0,0,99,99,glow,.86)+L('M0-44V-28M0 27V40',ink,4)+R(-12,-30,24,61,ink,3)+R(-20,-25,40,50,grad('lanternPaper',['#dc5048','#ff9c4f','#fff2a7','#ffad43','#cf5346']),15,plum,1.8)+repeat(7,i=>L(`M-18 ${i*6-18}q18 5 36 0`,plum,.9,.52))+L('M-8-24Q-20 0-8 24M8-24Q20 0 8 24',plum,1,.38)+L('M0 34v10',gold,4)+E(0,0,62,62,glow,.46));
 def('rose',repeat(6,i=>at(0,0,E(0,-6,4,6,i%2?pink:'#f15a75'),1,i*60))+E(0,0,4,4,ivory));
 def('sprig',P('M0 0Q-16-15 0-33Q16-16 0 0','#47826a',ink,1.4)+L('M0 1L0 -23','#94bb68',1.9));
 def('bush',repeat(16,i=>use('sprig',rnd()*55-28,-rnd()*36,rnd()+.71,rnd()*156-78))+repeat(7,i=>use('rose',rnd()*71-35,-rnd()*34-12,rnd()*.58+.57)));
 def('pot',E(0,0,46,7,ink,.59)+P('M-28-45H28L21-1Q0 6-21-1Z',terracotta,ink,3)+R(-33,-48,66,11,terracotta,4,ink,2)+L('M-23-26Q0-18 23-26M-23-20Q0-12 23-20',ivory,1.4,.7)+use('bush',0,-46));
 def('bun',P('M-32 9C-46-14-19-22 2-22S41-13 33 8Q9 18-32 9Z',gold,'#7e3240',2)+P('M-32 3Q0 12 34 3L32 10Q0 17-30 9Z','#b3523f')+L('M-21-16l10 12M-6-20l10 12M9-19l10 12',ivory,3.8));
 def('cup',E(14,0,16,11,ivory)+E(15,0,10,6,plum)+E(0,16,28,4,gold)+P('M-22-10H22Q22 16 0 16T-22-10Z',ivory,plum,1.5)+E(0,-10,21,4,'#512d39')+L('M-7-17q6-5 1-9t2-9M5-17q6-6 1-10t1-9',ivory,2)+P('M0 0C-9-8-11 3 0 9C11 3 9-8 0 0',plum));
 const pale=grad('moonlight',[[ivory,.98],['#ffd3a1',.44],['#ffc8bb',.16],['#fedebb',0]],'r');
 let s=R(0,0,960,425,sky);
 s+=repeat(79,i=>i%9?E(180+rnd()*611,10+rnd()*300,.6+rnd(),.6+rnd(),ivory,.8):use('star',220+rnd()*505,40+rnd()*225,.36+rnd()*.56));
 s+=L('M290 95l83-45',ivory,1,.45)+use('star',290,95,.69);
 s+=at(460,151,E(0,0,168,168,pale)+P('M20-55A59 59 0 1 0 57 12A50 50 0 0 1 20-55Z','#fff4c0')+use('star',32,-17,1.65)+use('star',58,-41,.7));
 def('cloud',P('M-80 0Q-78-7-45-8Q-38-25-17-19C-13-42 25-43 32-14Q61-17 62-6L91 0Z','#f7a2bd','none',1,.33)+L('M-79 0H91M-60 6H19','#ffd4b4',2,.4));
 s+=use('cloud',339,167,.65)+use('cloud',608,125,.58)+use('cloud',579,194,1.04)+use('cloud',303,257,1.5);
 s+=repeat(17,i=>at(200+35*i,313+Math.floor(rnd()*60),R(-18,0,36,116,'#83568a')+P('M-23 0L3-44L24 0Z','#745489')+repeat(4,k=>R(-12+k%2*16,8+(k>>1)*22,7,12,pick([gold,'#a66d98'])))));
 s+=at(512,319,R(-29,0,58,97,'#513c69',0,ink,2)+R(-34,-25,68,48,'#745279',4,ink,2)+P('M-40-25Q-10-44 0-91Q12-44 40-25Z','#3c345f',ink,2)+L('M0-90V-104M-32 26H32M-30 31H30',ink,3)+use('star',0,-101,.78)+E(0,0,21,21,ink)+E(0,0,17,17,ivory)+repeat(12,i=>at(0,0,E(0,-14,1,1,plum),1,i*30))+L('M-9-7L0 0L6-10',ink,2)+E(0,0,45,45,glow,.6)+R(-14,43,28,50,glass,14,ink,2)+L('M0 41V90M-14 62H14',ink,4));
 s+=R(0,405,960,305,grad('wet',['#d2797e','#a15d78','#4e416a','#2c2750']));
 let py=406;
 for(let j=0;j<15;j++){
   const h=4+j*j*.24,w=h*3+9,base=480-w*(j%2?.6:.15),count=Math.ceil(470/w)+1;
   for(let i=-count;i<count;i++){
     const x=base+i*w;if(Math.abs(x-480)>(py-383)*2.6+w)continue;
     s+=R(round(x),round(py),round(w-1.5),round(h-1),pick(['#84618a','#423462','#393758','#5c456c','#77537c']),round(h*.25),ink,.64);
   }
   py+=h;
 }
 s+=repeat(2,j=>g(j?'translate(960 0) scale(-1 1)':'translate(0 0)',P('M410 408L382 411L92 710H362Z',grad('beams'+j,[[gold,.52],[gold,.17],['#f98e64',.03]]))+repeat(60,i=>{
   const d=rnd(),x=423-(110+rnd()*148)*d,y=414+d*294;
   return E(x,y,d*(2+rnd()*41)+4,.5+d*1.6,pick([pink,gold,ivory]),.16+rnd()*.56);
 })));
 s+=E(478,414,138,58,glow,.68);
 def('pane',R(0,0,62,116,glass,23,ink,6)+L('M31 0V116M0 34H62M0 89H62',ink,5)+L('M5 77L28 51M35 66L56 42',ivory,6,.48)+R(-7,108,77,13,wood,2,ink,2));
 def('blooms',use('sprig',0,19,.82,-49)+use('sprig',0,19,.78,45)+use('rose',0,-8,1.52));
 const goods=['cup','blooms','bun'];
 function house(type){
   const a=['#267474','#ad4566','#b85439'][type],roof=pick(['#3f3157','#272743','#423755']);
   let z=P('M0-407L221-270V151L0 271Z',pick(['#815058','#a86154','#67516a']),ink,5);
   z+=R(155,-398,21,104,'#4e3758',1,ink,3)+R(151,-398,30,9,ink);
   z+=P('M0-436L186-346Q186-311 246-254L-15-386Z',roof,ink,5);
   z+=L('M0-407L228-267M0-397L230-258M0-104L227-63',ink,9);
   z+=L('M0-395L228-256M0-110L224-71','#b77a88',2);
   z+=repeat(3,i=>at(14+i*66,-321+i*43,use('pane')+use('bush',32,105,.69),1-i*.08));
   z+=P('M0-32L210-16V140L0 239Z',glass,ink,8);
   z+=L('M0 26L210 16M0 151L210 86M0 213L210 127',ink,9);
   z+=repeat(5,i=>R(i*47,-30,8,233-i*21,wood,1,ink,2)+use(goods[type],i*47+23,127-i*14,.62));
   z+=L('M0 165L211 97M0 221L207 135',gold,3,.65)+R(202,-267,17,426,wood,2,ink,3);
   z+=repeat(8,i=>at(-8+30*i,-117+6*i,P(`M-32 0L0 6L37 ${92-6*i}V${111-6*i}Q22 ${139-6*i} 7 ${111-6*i}V${92-6*i}Z`,i%2?a:'#ffdfa1',ink,1.6)+L(`M7 ${92-6*i}H37`,ink,2,.56)));
   z+=L('M180 -180H308M226-180V-154M290-180V-154M194-139Q200-173 273-180',ink,6);
   z+=E(259,-111,59,59,ink)+E(259,-111,54,54,gold)+E(259,-111,51,51,a)+E(259,-111,44,44,plum)+use(goods[type],259,-107,1.12);
   z+=L('M191-18H258V-9',ink,6)+use('lantern',254,40,1.16);
   z+=use('pot',194,179,.86)+use('pot',74,245,1.16)+use('pot',137,215,.72);
   return z;
 }
 function festoon(x,y,w,h,bow,count,k){
   let z=L(`M${x} ${y}q${w/2} ${bow+h/2} ${w} ${h}`,ink,2.6*k);
   return z+repeat(count,i=>{
     let t=(i+.5)/count;
     return use('bulb',x+w*t,y+h*t+2*bow*t*(1-t)+3*k,k);
   })
 }
 for(let i=0;i<2;i++){
   let side='';
   for(const [j,x,k] of [[3,375,.24],[2,307,.35],[1,194,.56],[0,-29,1.08]])side+=at(x,386,house((i+j)%3),k);
   side+=use('pot',30,700,1.68);
   s+=g(i?'translate(960) scale(-1 1)':'translate(0)',side);
 }
 s+=festoon(113,12,777,43,398,22,1.16)+festoon(279,159,405,-62,234,15,.71);
 s+=festoon(376,262,210,54,74,10,.56);
 s+=L('M348 188V211M606 188V251',ink,2)+use('lantern',348,236,.8)+use('lantern',606,271,.63);
 s+=at(459,550,E(10,3,53,8,ink,.53)+L('M18-9C51 12 78-29 55-32Q46-33 48-25',ink,12)+P('M-29-2Q-37-19-18-39Q-36-43-31-88L-11-72Q0-75 14-72L32-88Q39-46 17-38Q36-24 30-2Q0 6-29-2Z','#342645',ink,3)+L('M-25-81L-14-71Q0-75 14-71L30-85M-24-31Q-33-21-29-9',gold,2.5)+P('M-20-45Q0-37 21-45L22-35Q0-29-23-35Z','#f25b49',ink,2)+P('M-15-36Q-49-54-57-35Q-51-37-49-26Q-34-26-15-36','#f25b49',ink,2)+L('M-20-41Q0-34 20-41',gold,2));
 s+=repeat(29,i=>use('star',rnd()*952,212+rnd()*410,rnd()*.39+.17));
 return `<svg viewBox="0 0 960 710" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice" stroke-linejoin="round" stroke-linecap="round" role="img" aria-label="A cat watches the lanterns glow along a moonlit market lane"><defs>${defs}</defs>${s}</svg>`;
};
})();
