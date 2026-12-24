/* Shop façades for Market Street. Draw once per stall and reuse as the camera moves. */
(() => {
'use strict';
let serial=0;
window.DuskFront=function(s={},i=0){
 const id='fac'+(++serial)+'_';
 const hex=(c,d)=>typeof c==='string'&&/^#[\da-f]{6}$/i.test(c)?c:d;
 const kind=s.kind,fl=kind==='florist',bread=kind==='bakery',post=kind==='post',music=kind==='music',tailor=kind==='tailor',lit=s.lights!==false;
 const K='#2b1936',M='#fff3bf',B='#713847',H='#f7ac5b',G='#ffda8b',P='#ce6e59';
 const W=hex(s.wall,'#a36961'),D=hex(s.wood,'#7a4245'),A=hex(s.awning,'#356369'),T=hex(s.trim,'#fadd95');
 const style=key=>[1,2,3].includes(s[key])?s[key]:0;
 const roofStyle=style('roof'),pane=style('pane'),display=style('display'),door=style('door'),cut=style('shade'),garland=style('garland');
 const sash=hex(s.sash,D),entry=hex(s.entry,A),ink=hex(s.ink,M);
 let defs='',seed=71+Math.abs(Math.floor(Number(i)||0))%500;
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647),pick=arr=>arr[Math.floor(rnd()*arr.length)],f=n=>Math.round(n*10)/10;
 const blend=(c,u,d=u<0?K:M)=>'#'+[1,3,5].map(i=>Math.round((1-Math.abs(u))*parseInt(c.slice(i,i+2),16)+Math.abs(u)*parseInt(d.slice(i,i+2),16)).toString(16).padStart(2,'0')).join('');
 const rep=(n,fn)=>Array.from({length:n},(_,j)=>fn(j)).join('');
 const path=(d,c,w='none',t=1,a=1)=>`<path d="${d}" fill="${c}" stroke="${w}" stroke-width="${t}" opacity="${a}"/>`;
 const line=(d,c,t=1,a=1)=>path(d,'none',c,t,a);
 const rect=(x,y,w,h,r,c,b='none',t=1,a=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${b}" stroke-width="${t}" opacity="${a}"/>`;
 const oval=(x,y,rx,ry,c,b='none',t=1,a=1)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" stroke="${b}" stroke-width="${t}" opacity="${a}"/>`;
 const dot=(x,y,r,...c)=>oval(x,y,r,r,...c);
 const at=(x,y,body,k=1,r=0)=>`<g transform="translate(${f(x)} ${f(y)}) rotate(${r}) scale(${k})">${body}</g>`;
 const named=(cls,body)=>`<g class="dwf-${cls}">${body}</g>`;
 const use=(name,x=0,y=0,k=1,r=0)=>`<use href="#${id+name}" transform="translate(${f(x)} ${f(y)}) rotate(${r}) scale(${k})"/>`;
 const def=(key,body)=>{defs+=`<g id="${id+key}">${body}</g>`};
 function grad(name,colors,axis='v'){
   const type=axis==='r'?'radialGradient':'linearGradient';
   defs+=`<${type} id="${id+name}" ${axis==='r'?'':axis==='v'?'x2="0" y2="1"':'x2="1" y2="0"'}>`+colors.map((v,j)=>`<stop offset="${j/(colors.length-1)}" stop-color="${Array.isArray(v)?v[0]:v}" stop-opacity="${Array.isArray(v)?v[1]:1}"/>`).join('')+`</${type}>`;
   return `url(#${id+name})`;
 }
 const golden=grad('gold',[M,G,'#d3834d','#f4b064']),stone=grad('stone',['#d7ad94','#a27472','#724b62']),wood=grad('oak',[blend(D,.34),D,blend(D,-.53)]),column=grad('column',[blend(D,-.36),blend(D,.23),D,blend(D,-.5)],'h');
 const wall=grad('siding',[blend(W,-.5),blend(W,.2),W,blend(W,-.47)]),fabric=grad('swatch',[blend(A,-.34),blend(A,.28),A,blend(A,-.22)]),edge=grad('ruffle',[A,blend(A,-.36)]);
 const cream=grad('cream',[blend(T,-.27),blend(T,.75),T]),pottery=grad('pot',['#914b43','#f49a63','#c77156','#7e3d43'],'h');
 const frame=grad('sash',[blend(sash,-.38),blend(sash,.28),sash,blend(sash,-.46)],'h');
 const enamel=grad('entry',[blend(entry,.08),entry,blend(entry,-.38)]);
 const tint=[
   ['#63324a','#e37b44','#ffce74','#ffecad','#f08d43'],
   ['#783854','#c85777','#ff9e97','#ffe2ad','#ef7d72'],
   ['#224a5f','#489794','#a8e4bc','#fff2b6','#6fc1b1'],
   ['#322951','#674294','#a38bdf','#fcc6de','#786fc1']
 ][style('glass')];
 const glass=grad('gls',lit?tint:style('glass')?tint.map(c=>blend(c,-.48)):['#30263f','#675071','#ba8583','#87667b']);
 const light=grad('air',[[M,.7],[G,.36],[H,.09],[H,0]],'r'),lamp=grad('fire',['#ffad43','#fffed5','#ffac3f'],'h');
 const cast=grad('cast',[[K,.75],[K,0]],'r');
 const glow=(x,y,r)=>lit?named('glow',dot(x,y,r,light)):'';
 const logo=({heart:'M0 -6C-11 -24 -31 -2 0 14C31 -2 11 -24 0 -6Z',leaf:'M-9 10Q-22 -10 15 -15Q17 14 -6 12L8 -8Z',star:'M0 -17L5 -5L17 -4L8 4L10 16L0 10L-10 16L-8 4L-17 -4L-5 -5Z'})[s.emblem]||'M5 -15A16 16 0 1 0 15 6Q6 11 -1 3T5 -15 M9 -14L11 -9L16 -7L11 -5L9 0L7 -5L2 -7L7 -9Z';
 const emblem=(x,y,k,c)=>at(x,y,path(logo,c),k);
 def('star',path('M0 -6Q1 -1 5 0Q1 1 0 6Q-1 1 -5 0Q-1 -1 0 -6Z',M));
 const bean=path('M-14 -3Q-14 13 -4 14H4Q14 13 14 -3Z',M,B,1.4)+line('M14 -1Q24 -2 19 6Q17 9 12 9',M,3)+oval(0,-3,14,3.4,'#6c3938',M,1.7)+line('M-5 -10q-3 -2 1 -5t1 -5M3 -10q-3 -2 1 -5t1 -5',M,2)+emblem(0,6,.23,B);
 const loaf=path('M-21 7C-27 -13 15 -21 21 1Q27 11 4 12T-21 7Z','#efa346',B,1.6)+line('M-15 -5q8 0 9 7M-5 -10q6 1 9 8M6 -10q7 1 8 6',M,3)+line('M-18 7q16 4 36 -1','#ae532a',2);
 const letter=rect(-18,-12,36,25,2,M,B,1.5)+line('M-17 -11L0 2L17 -11M-16 11L-5 -1M16 11L5 -1',P,2)+dot(0,1,4,'#c64447',B);
 const spool=rect(-11,-14,22,29,3,'#ea9677',B,1.6)+rect(-14,-17,28,5,1,G,B)+rect(-14,12,28,5,1,G,B)+line('M-10 -8L9 -11M-10 -2L9 -5M-10 4L9 1M-10 10L9 7',M,1.6)+line('M-12 16L15 -20',M,2);
 const musicSign=path('M-9 5V-13L14 -18V6H10V-9L-5 -6V5Z',M)+at(-11,8,oval(0,0,8,5,M),1,-25)+at(8,10,oval(0,0,8,5,M),1,-25);
 const rose=path('M0 17Q-13 17 -17 5Q-4 3 0 13Q3 3 16 5Q10 18 0 17Z','#97c584')+line('M0 13V-1',M,2)+rep(5,j=>at(0,-5,oval(0,-8,6,8,'#ffa0a3',B),1,j*72))+dot(0,-5,5,M,B);
 def('logo',bread?loaf:post?letter:tailor?spool:fl?rose:music?musicSign:bean);
 const roofBase=blend(({bakery:'#894956',florist:'#694778',music:'#4c5388',tailor:'#964d70',post:'#395a77'})[kind]||'#3d5166',.2,A);
 const shingle=grad('slate',[blend(roofBase,-.3),blend(roofBase,.18),roofBase,blend(roofBase,-.16)]);
 def('tile',path('M0 0H25V10Q25 19 12.5 19T0 10Z',shingle,K,1.3)+line('M2 8Q3 16 11 16',M,1.4,.24));
 def('tiles',rep(17,j=>use('tile',j*25)));
 const roof=[
   fl?'M49 65L210 43L371 65Q388 136 418 157Q375 179 210 178Q45 179 2 157Q32 136 49 65Z':bread?'M63 46Q210 18 357 46Q378 119 414 165H6Q42 119 63 46Z':'M52 53Q210 43 368 53L415 164H5Z',
   'M45 88H375L413 164H7Z',
   'M46 36H374L396 136L415 164H5L24 136Z',
   'M14 163Q34 23 210 23T406 163Z'
 ][roofStyle];
 defs+=`<clipPath id="${id}roof"><path d="${roof}"/></clipPath>`;
 let h=oval(210,413,208,27,cast);
 function chimney(x,y){
  return at(x,y,lit?rep(3,j=>named('mist'+j,oval((j-1)*3,-8-j*9,8+j*2,7+j*1.1,'#fbe2e5','none',1,.22))):'')+
   at(x,y,rect(-13,0,26,72,2,wall,K,2)+rep(5,j=>line('M-11 '+(12+11*j)+'H12M'+(j%2?5:-5)+' '+(12+11*j)+'V'+(23+11*j),K,1.4,.45))+rect(-18,-3,36,13,3,stone,K,2)+rect(-14,-1,28,3,2,K));
 }
 if(roofStyle!==3)h+=chimney(roofStyle===1?66:fl||music?336:88,roofStyle===2?13:bread?23:32);
 h+=rect(23,151,374,254,4,wall,K,4)+rep(20,j=>line('M'+(37+j*18)+' 180v206',K,1,.24))+
 rect(20,376,380,32,4,stone,K,2.5)+rep(9,j=>rect(22+j*42,384,40,20,3,pick(['#a47470','#885f68','#976867']),K,1.25)+line('M'+(27+j*42)+' 387h26',T,1.4,.45));
 if(roofStyle===3){
   // Conservatory. The glazed ribs follow the vault and catch the window light.
   const rib='M14 163Q34 23 210 23T406 163';
   h+=path(roof,glass,K,6)+'<g clip-path="url(#'+id+'roof)">'+
    rep(6,j=>path('M'+(j*72-89)+' 168l99 -155h21l-88 152Z',M,'none',1,.19))+
    rep(9,j=>line('M210 23Q'+(210+(j-4)*44)+' 44 '+(210+(j-4)*49)+' 165',D,5))+
    line('M12 140Q210 50 408 140M35 87Q210 16 385 87',D,5)+
    line('M12 137Q210 47 408 137M35 84Q210 13 385 84',T,1.4)+'</g>'+
    line(rib,wood,10)+line(rib,T,2.5)+dot(210,18,8,golden,K,1.7)+dot(210,8,3,T,K);
 }else{
   h+=path(roof,roofBase,K,5)+'<g clip-path="url(#'+id+'roof)">'+rep(10,j=>use('tiles',j%2?-13:0,26+j*14))+path('M0 95Q210 175 420 90V175H0Z',K,'none',0,.14)+'</g>'+line(roof,K,2.8);
   const peak=roofStyle===1?'M46 88H374':roofStyle===2?'M46 36H374':fl?'M51 64L210 42L369 64':bread?'M63 46Q210 18 357 46':'M52 53Q210 43 368 53';
   h+=line(peak,wood,roofStyle===2?18:9)+at(0,-3,line(peak,blend(roofBase,.65),2,.65));
   if(roofStyle===2)h+=line('M41 42H379',T,2)+rep(17,j=>at(j*20+50,26,line('M0 0v-11',D,3.5)+dot(0,-11,3.8,golden,K,1)))+line('M50 21H370',T,2);
 }
 const eave=fl&&!roofStyle?'M4 157Q210 205 416 157':'M7 164H413';
 h+=line(eave,K,12)+line(eave,wood,8)+at(0,-3,line(eave,T,2));
 function gable(x,y,k,style=0){
   const ridge=style===1?'M-91 74Q-80 69 -73 55Q0 -52 73 55Q80 69 91 74':style===2?'M-91 77Q-24 56 0 -2Q24 56 91 77':'M-91 77L0 0L91 77';
   return at(x,y,oval(0,114,115,40,cast)+path(ridge+'V83L73 78V157H-73V78L-91 83Z',wall,K,3)+line('M-65 65V153M65 65V153M0 12V44M-40 54L-25 90M40 54L25 90',wood,7)+line(ridge,K,17)+line(ridge,wood,12)+line(ridge,T,3)+
   dot(0,81,39,wood,K,2.4)+dot(0,81,33,glass,T,2)+glow(0,82,61)+
   (post&&k>=1?dot(0,81,30,M,D,2)+rep(12,j=>at(0,81,line('M0 -27V-23',B,2.4),1,j*30))+line('M-15 69L0 81L18 73',B,4)+dot(0,81,4,H,B,1.4):
     line('M0 49V113M-32 81H32M-22 59L22 103M-22 103L22 59',D,4)+dot(0,81,11,D,T,2)+emblem(0,81,.45,T))+
    rep(2,j=>use('star',j?49:-49,91,1.35))+dot(0,style===1?-3:-10,6,golden,K,1.7)+path(style===1?'M-3 4V-3H3V4':'M-3 -3V-8H3V-3',golden),k);
 }
 if(roofStyle===1){
   const peak='M34 158L210 18L386 158';
   h+=path(peak+'Z',wall,K,4)+line('M210 38V144M139 86V148M281 86V148M108 109L140 145M312 109L280 145M107 109H313',column,10)+
    line(peak,K,20)+line(peak,wood,15)+line(peak,T,3)+dot(210,16,8,golden,K,2)+
    dot(210,99,47,wood,K,3)+dot(210,99,40,glass,T,2.5)+glow(210,99,60)+
    rep(12,j=>at(210,99,line('M0 -39V-22',D,3)+dot(0,-31,2.8,M),1,j*30))+dot(210,99,22,blend(A,-.52),T,2)+emblem(210,99,.86,T);
 }else if(roofStyle===2)h+=gable(99,55,.63,1)+gable(321,55,.63,1)+gable(210,38,.78,1);
 else if(roofStyle===3)h+=dot(210,105,44,frame,K,3)+dot(210,105,39,glass,T,2)+glow(210,105,45)+
   rep(8,n=>at(210,105,path('M0 -35Q-15 -21 0 -8Q15 -21 0 -35Z',n%2?fabric:cream,D,1.6),1,n*45))+dot(210,105,10,golden,D,2);
 else h+=fl?gable(110,40,.8,2)+gable(310,40,.8,2):bread?gable(210,33,.99,1):post?gable(210,18,1.14):music?gable(115,52,.72)+gable(303,15,1.04,2):tailor?gable(210,20,1.08,2):gable(210,18,1.08);

 // Side bays and a recessed door.
 const foliage=(layer,flowers)=>rep(layer,j=>at((j%5-2)*6,-Math.floor(j/5)*6,path('M0 0Q-12 -12 0 -24Q12 -12 0 0Z',pick(['#468170','#6f9951','#537247','#8bb55d']),'#34313a',1.2)+line('M0 -1V-15',M,.95,.5),f(.5+rnd()*.65),Math.floor(rnd()*170-85)))+
   (flowers?rep(4,j=>use('bloom'+j%2,j*9-14,-13-rnd()*14,.7+rnd()*.37)): '');
 for(let j=0;j<2;j++)def('bloom'+j,rep(5,i=>at(0,0,oval(0,-4,3.8,4,j?M:'#ff8fa2',B,.62),1,i*72))+dot(0,0,3,H,B,.8));
 def('bunch',foliage(10,true));
 def('green',foliage(12,false));
 def('plant',path('M-19 -31H19L13 0H-13Z',pottery,K,1.8)+rect(-21,-33,42,7,2,pottery,K,1.5)+line('M-14 -16Q0 -10 14 -16',M,1.5)+use(fl?'bunch':'green',0,-31,1.05));
 def('cup',bean);
 def('bun',loaf);
 def('jar',rect(-11,-15,22,33,4,pottery,B,1.5)+rect(-11,-20,22,7,2,golden,B,1.5)+rect(-10,-7,20,15,1,M)+emblem(0,0,.35,B));
 def('record',dot(0,0,16,K,G,2)+dot(0,0,12,'none','#af819a',1.6)+dot(0,0,6,P,M,1.2)+dot(0,0,2,G));
 def('box',rect(-17,-13,34,26,2,'#ce7843',B,1.7)+line('M-17 -2H17M-4 -12V13',G,4)+rect(2,-8,10,9,1,M,B));
 def('dress',path('M-5 -18L-15 -13L-12 -5L-8 -7L-6 -1L-18 18Q0 24 18 18L6 -1L8 -7L12 -5L15 -13L5 -18Q0 -12 -5 -18Z','#d66572',B,1.5)+line('M-6 0H6M-12 15Q0 19 12 15',M,3));
 const product=(j,k)=>fl?'plant':bread?'bun':post?j%2?'box':'logo':music?j+k===1?'logo':'record':tailor?j%2?'dress':'logo':(j+k)%2?'jar':'cup';
 function scene(j){
   if(s.boutique&&s.rack?.length&&window.DuskGarment){
    const item=s.rack[j%s.rack.length];
    const piece=window.DuskGarment(item.design).replace('width="100%" height="100%"','x="-35" y="51" width="70" height="53"');
    return line('M-44 44H44',B,4)+line('M-44 43H44',T,1)+line('M-22 61L0 51L22 61ZM0 51Q9 43 1 42Q-4 42 -4 46',K,2)+
     oval(0,104,31,3,K,'none',0,.25)+piece+use('logo',-34,92,.5,-8)+use('logo',34,92,.5,8)
   }
   if(display===1){
    return use('plant',-27,106,.62)+use('plant',27,106,.62)+
     line('M0 84V54M0 79L-13 58M0 82L14 55','#34604d',3)+use('green',0,74,.81)+use('bunch',1,66,1.05)+
     path('M-10 76H10Q9 82 15 90Q20 98 10 106H-10Q-20 98 -15 90Q-9 82 -10 76Z',fabric,B,2)+
     line('M-11 76H11M-14 99Q0 104 14 99',T,2.4)+emblem(0,91,.45,M);
   }
   if(display===2){
    return rect(-38,90,76,6,2,wood,K,1.5)+path('M-35 96H35V106H-35Z',fabric,B)+
     rep(7,n=>dot(n*10-30,101,2,M))+
     at(-10,72,line('M-11 -6C-31 -16 -30 16 -11 10',B,6)+line('M-11 -6C-31 -16 -30 16 -11 10',M,3)+
      path('M11 6Q21 7 26 -15L17 -11L10 0Z',M,B,1.7)+oval(0,3,16,15,M,B,1.8)+
      oval(0,-11,12,4,fabric,B,1.6)+dot(0,-16,3,G,B)+emblem(0,3,.55,A))+
     use('cup',23,81,.56)+oval(23,89,14,1.5,M,B)+
     named('steam',line('M-18 53q-4 -6 1 -9t0 -11M-8 49q-4 -6 1 -9',M,2.5,.8));
   }
   if(display===3){
    const fur=j?'#72617e':'#ec9654',ear=j?'#efbea7':'#fdb099';
    return oval(0,100,39,8,A,B,2)+oval(0,95,38,5,T,B,1.3)+
     '<g transform="scale('+(j?-1:1)+' 1)">'+
     named('doze',oval(9,82,23,15,fur,K,1.9)+line('M12 68l-2 7M19 71l-3 6',B,3.5,.6))+
     path('M-31 70L-30 53L-18 62Q-15 60 -10 62L1 54L2 72Q9 93 -15 94Q-39 93 -31 70Z',fur,K,1.9)+
     path('M-28 58L-23 64L-28 66ZM-1 59L-1 66L-6 64Z',ear)+oval(-15,84,10,7,M)+
     line('M-27 76q4 4 8 0M-11 76q4 4 8 0M-19 85q2 2 4 -1q2 3 4 1',K,1.7)+dot(-15,82,1.7,B)+
     line('M28 83Q42 103 7 93',K,11)+line('M28 83Q42 103 7 93',fur,7.5)+
     oval(-19,93,6,4,M,B,1.3)+oval(-6,93,6,4,M,B,1.3)+
     named('snooze',line('M7 56h8l-8 8h8M18 42h10l-10 10h10',M,2.5))+'</g>';
   }
   return rect(-42,73,84,5,1,wood,B,1.3)+rep(2,t=>rep(3,n=>{
     const o=product(n+t*3,j);
     return use(o,n*27-27,(t?93:62)+(o==='plant'?10:0),o==='plant'?.49:.66,o==='bun'?-12:o==='logo'?7:0);
   }));
 }
 const bay=(x,j)=>{
    const shape=[
     'M-48 109V7Q-48 3 -44 3H44Q48 3 48 7V109Z',
     'M-48 109V47A48 48 0 0 1 48 47V109Z',
     'M-48 54A48 52 0 1 0 48 54A48 52 0 1 0 -48 54Z',
     'M-48 109V31L0 0L48 31V109Z'
    ][pane],clip=id+'bay'+j;
    defs+='<clipPath id="'+clip+'"><path d="'+shape+'"/></clipPath>';
    let z=rect(-54,0,108,145,5,frame,K,2.5)+path(shape,glass,T,2.4)+glow(0,66,77);
    z+='<g clip-path="url(#'+clip+')">';
    if(!pane)z+=line('M-47 38H47M-17 0V38M17 0V38',sash,4)+line('M-47 41H47',T,1.3)+rep(3,t=>use('star',t*32-32,26,.9));
    if(pane===1)z+=rep(5,n=>at(0,46,line('M0 -6V-49',sash,4),1,n*34-68))+line('M-48 46H48',sash,5)+path('M-14 46A14 14 0 0 1 14 46Z',golden,sash,2);
    if(pane===2)z+=line('M-44 35H44M-22 0V35M22 0V35',sash,4)+use('star',0,22,1.3);
    if(pane===3)z+=line('M-48 38H48M-43 9L-13 39L13 13L39 39M-39 39L-13 13L13 39L43 9',sash,3.2)+rep(3,t=>dot(t*26-26,26,3.2,M,T));
    if(!pane)z+=path('M-46 8Q-21 22 -37 65L-28 104H-46ZM46 8Q21 22 37 65L28 104H46Z',fabric,B,1.3)+line('M-46 62L-36 60M46 62L36 60',T,3);
    z+=scene(j)+path('M-41 78L8 5H28L-40 104ZM-5 103L46 34V47L8 103Z',M,'none',0,.19)+'</g>'+line(shape,K,1.7);
    if(pane===2)z+=oval(0,54,51,55,'none',T,1.8)+rep(12,t=>at(0,54,dot(0,-50,2.6,golden,K,1),1,t*30));
    z+=rect(-57,107,114,10,3,wood,K,2)+line('M-54 108H54',G,1.5)+rect(-44,122,88,17,3,blend(A,-.27),T,1.5)+line('M-36 130H-12M12 130H36',T,1.6)+emblem(0,130,.4,T);
    if(s.plant!==false&&(j===0||fl||tailor))z+=rep(3,n=>use(n===1&&!fl?'green':'bunch',n*29-29,117,.83))+path('M-47 115H47L42 136H-42Z',pottery,K,2)+line('M-42 121H42M-9 117V135M9 117V135',T,1.4);
    return at(x,235,z);
 };
 h+=bay(87,0)+bay(333,1);
 h+=rep(4,j=>at([26,147,273,394][j],176,rect(-7,0,14,216,2,column,K,1.8)+rect(-10,198,20,18,2,wood,K,2)+rect(-11,193,22,6,1,golden,K,1.4)+rect(-10,68,20,11,1,wood,K,2)));
 if(door===1){
   h+=rect(151,217,118,183,4,column,K,3)+rect(157,223,106,177,2,'none',T,2)+
    rect(163,229,94,26,3,glass,K,2)+line('M185 230V254M235 230V254',entry,5)+emblem(210,242,.59,D)+
    rep(2,j=>at(j?211:164,260,rect(0,0,45,134,1,enamel,K,2)+rect(5,8,35,74,3,glass,K,2)+
     path('M7 55V40L38 9V24Z',M,'none',0,.25)+
     line('M6 36H39M6 57H39M22 8V82',entry,3)+rect(6,91,33,34,2,'none',T,1.7)+emblem(22,108,.51,golden)+
     rect(j?4:34,77,7,17,3,golden,K,1.4)))+
    line('M149 217H271',K,8)+line('M149 215H271',wood,6)+line('M149 213H271',T,1.5);
 }else if(door===2){
   h+=path('M150 400V276A60 60 0 0 1 270 276V400Z',column,K,3)+
    path('M161 398V277A49 49 0 0 1 259 277V398Z',enamel,T,2.5)+
    rep(5,j=>at(176+j*17,j===0||j===4?245:232,line('M0 0V158',K,2,.36)+line('M2 0V157',M,1,.26)))+
    dot(210,280,38,golden,K,2.2)+dot(210,280,31,glass,D,2)+
    rep(12,t=>at(210,280,dot(0,-34.5,1.8,B),1,t*30))+
    path('M184 285L213 252L225 257L190 297ZM206 307L237 273V284L217 307Z',M,'none',0,.33)+
    line('M166 333H254M166 380H254',K,5)+line('M166 331H254M166 378H254',T,2)+
    rect(188,349,44,11,3,golden,K,1.5)+rect(193,352,34,4,2,K)+dot(243,333,7,golden,K,1.7);
 }else if(door===3){
   h+=rect(151,222,118,175,3,column,K,3)+rect(160,229,100,166,1,enamel,T,1.5)+
    rep(2,j=>at(j?212:166,234,rect(0,0,42,156,2,glass,K,2)+
     rep(7,n=>line('M2 '+(n*22+14)+'H40',entry,4))+line('M14 0V156M28 0V156',entry,3)+
     rect(0,135,42,21,1,wood,K,1.5)+rect(j?4:32,77,6,24,3,K,T,1)))+
    rep(3,j=>at(161+j*33,222,path('M0 0H32V54Q16 61 0 54Z',fabric,K,1.7)+line('M1 50H31',T,2)+(j===1?emblem(16,31,.8,T):use('star',16,31))))+
    line('M151 220H269',K,8)+line('M151 219H269',golden,4);
 }else h+=path('M150 400V276A60 60 0 0 1 270 276V400Z',column,K,3)+path('M158 400V276A52 52 0 0 1 262 276V400Z',K,T,2.2)+
 path('M166 400V276A44 44 0 0 1 254 276V400Z',enamel,K,3)+path('M175 333V277A35 35 0 0 1 245 277V333Z',glass,K,3)+line('M175 285H245M176 308H245M210 242V333M177 264L210 285L243 264',D,4)+
 path('M179 301L218 245L232 255L179 328ZM209 332L242 286V298L218 332Z',M,'none',0,.25)+rect(174,346,72,42,4,column,K,2)+rect(179,351,62,32,3,'none',T,1.3)+
 rect(204,289,12,48,2,K,'none',1,.28)+at(210,310,path('M-16 -8L0 -23L16 -8','none',D,2)+rect(-19,-9,38,21,4,blend(D,-.5),T,2)+emblem(0,1,.48,T),1,-6)+
 emblem(210,367,.66,golden)+rect(234,334,12,20,6,K,T,1)+at(240,340,path('M0 -1C-6 -11 -14 -2 0 8C14 -2 6 -11 0 -1Z',golden,B,1.4),.94)+dot(237,337,1.7,M);
 h+=rep(3,j=>at(210,393+j*11,rect(-56-j*6,0,112+j*12,14,3,stone,K,2)+line('M'+(-54-j*6)+' 2h'+(108+j*12),T,1.7)+line('M'+(-50-j*6)+' 5h'+(101+j*12),M,.9,.75)));
 h+=path('M170 398H250L258 424H162Z',fabric,K,1.4)+line('M171 402H249M166 420H254',T,2)+emblem(210,411,.46,M);
 const shade=(x)=>at(x,185,path('M-51 0H51L67 44H-67Z',fabric,K,3)+rep(7,n=>{
   const x=f((n-3.5)*14.6),j=n%2&&s.stripe!==false,y=f((n-3.5)*19);
   return path(`M${x} 0h14.7L${y+19} 44h-19Z`,j?cream:fabric,B,.7)+path(`M${y} 44h19v6q-2 9-9.5 9t-9.5-9Z`,j?cream:edge,K,1.5)+line(`M${y+2} 49q1 6 7.5 6t7.5-6`,M,1.4,.7);
 })+line('M-65 44H65',T,2));
 for(const x of [87,333]){
   if(cut===1)h+=at(x,195,path('M-53 0H53L65 29V43H-65V29Z',fabric,K,3)+
     rep(9,n=>at((n-4)*14,28,rect(-7,0,14,15,1,n%2&&s.stripe!==false?cream:edge,K,1.2)))+
     line('M-64 27H64M-62 40H62',T,2)+line('M-52 8H52',M,1.9,.6));
   else if(cut===2)h+=at(x,234,rep(7,n=>{
     const u=-Math.PI*(1-n/7),v=-Math.PI*(1-(n+1)/7),polar=t=>f(64*Math.cos(t))+' '+f(44*Math.sin(t));
     return path('M0 -1L'+polar(u)+'Q'+polar((u+v)/2).split(' ').map(w=>f(+w*1.28)).join(' ')+' '+polar(v)+'Z',n%2&&s.stripe!==false?cream:fabric,K,1.75)
    })+line('M-64 0H64',wood,5)+line('M-64 -2H64',T,1.7)+dot(0,-2,12,edge,T,2)+emblem(0,-2,.5,M));
   else if(cut===3)h+=at(x,225,rect(-60,-4,120,11,3,frame,K,2)+line('M-57 -3H57',T,2)+rep(2,n=>at(n?46:-46,0,dot(0,0,4,golden,K))));
   else h+=shade(x);
 }
 const lantern=(x,y)=>at(x,y,line('M0 -24V-8',K,3)+glow(0,16,54)+named('lamp',path('M-14 0L0 -11L14 0L8 29H-8Z',K,K,2)+path('M-10 3H10L6 25H-6Z',lit?lamp:pottery,T,1.4)+line('M-12 0H12M0 30V34',H,2)+dot(0,36,3,G,B))+glow(0,15,25));
 h+=lantern(148,255)+lantern(272,255);
 if(s.plant!==false)h+=use('plant',34,410,1.31)+use('plant',380,414,1.35)+use('plant',349,418,.96);

 if(garland)h+=rep(2,j=>at(j?210:8,99,line('M0 0Q101 62 202 0',K,3.4)+line('M0 -1Q101 61 202 -1',T,1.1)+
    rep(garland===2?12:7,n=>{
      const u=(n+.5)/(garland===2?12:7);
      const ornament=garland===1?named('flag',path('M-10 0H10L0 21Z',[A,'#e07469',T,'#498579'][(n+j)%4],K,1.5)+line('M-8 2H8',M,1.4)):
        garland===2?use(n%3?'green':'bunch',0,0,.68,180):
        line('M0 0V5',K,2)+glow(0,13,20)+named('lamp',oval(0,13,8,10,lit?n%2?lamp:'#ff8f75':fabric,K,1.4)+line('M-5 3H5M-5 23H5',K,3)+line('M-5 10H5M-5 15H5',T,1.1));
      return at(202*u,124*u*(1-u),ornament,1,garland===3?0:f((.5-u)*58));
    })));
 const marquee=s.sign==='marquee';
 const sign=marquee?'M-146 -34H146Q148 -18 165 -18V18Q148 18 146 34H-146Q-148 18 -165 18V-18Q-148 -18 -146 -34Z':s.sign==='oval'?'M-163 0A163 36 0 1 0 163 0A163 36 0 1 0 -163 0Z':s.sign==='board'?'M-162 -26H162V26H-162Z':'M-164 26V-17Q-158 -31 -95 -31H95Q158 -31 164 -17V26Z';
 const clean=t=>Array.from(String(t).replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g,'').trim()).slice(0,36).join('');
 const escape=t=>t.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
 const font=style('font'),faces=["Georgia, 'Times New Roman', serif","'Trebuchet MS', Verdana, sans-serif","'Segoe Script', 'Brush Script MT', cursive","'Courier New', monospace"];
 const caption=clean(s.caption||''),text=clean(s.name||'Dusk');
 function lettering(t,small=false){
   const face=small?1:font;
   const width=Array.from(t).reduce((sum,ch)=>sum+(ch.charCodeAt(0)>255?1.04:face===3?.62:/[WM@%]/.test(ch)?1.14:/[ .,:ilI]/.test(ch)?.34:/[a-z]/.test(ch)?.61:.83),0);
   const limit=small?(s.sign==='oval'?196:216):s.sign==='oval'?216:226;
   const size=small?13:caption?face===2?20:24:face===2?28:36;
   const y=small?17:caption?-1:f(size*.32);
   const fit=width*size*(face===2?1.23:1)>limit?' textLength="'+limit+'" lengthAdjust="spacingAndGlyphs"':'';
   return '<text text-anchor="middle" x="0" y="'+y+'" fill="'+ink+'" stroke="'+K+'" stroke-width="'+(small?.55:1.2)+'" paint-order="stroke" font-family="'+faces[face]+'" font-size="'+size+'" font-weight="bold"'+fit+'>'+escape(t)+'</text>';
 }
 h+=at(210,171,path(sign,K,K,8)+path(sign,wood,T,3)+at(0,0,path(sign,blend(D,-.64),golden,1.3),.95)+
  rep(2,j=>at(j?135:-135,0,dot(0,0,18,blend(A,-.44),T,1.5)+(j?emblem(0,0,.7,M):use('logo',0,0,.69))))+
  (marquee?rep(2,j=>at(0,j?28:-28,rep(23,n=>named(lit?'bulb'+n%2:'dark',dot(n*12-132,0,3.4,lit?M:G,K,1))))):'')+
  lettering(text)+(caption?lettering(caption,true):''));
 if(lit)h+=rep(2,j=>at(j?420:0,139,`<g transform="scale(${j?-1:1} 1)">`+line('M13 9Q37 -7 48 -38',K,2)+rep(4,n=>{
  const x=18+n*9,y=8-n*7-n*n*1.3;
  return line(`M${x} ${y}v7`,K,1.8)+glow(x,y+8,20)+dot(x,y+8,3.4,M,H,1.1)
 })+'</g>'));
 if(s.plant!==false&&fl)h+=rep(2,j=>at(j?410:10,229,rep(4,m=>use(m%2?'green':'bunch',j?-8:8,8+m*23,.65,180))));
 return `<svg xmlns="http://www.w3.org/2000/svg" class="dwFront" viewBox="0 0 420 440" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true" fill="none"><defs>${defs}</defs>${h}</svg>`;
};
})();
