(()=>{'use strict';
let serial=0;
window.DuskStorefront=(shop,petSVG,esc)=>{
const key='ss'+(++serial)+'_',I='#28182d',M='#fff0be',H='#ffba60',D='#683641',G='#ffdd84';
const {wall:W,wood:B,trim:T,awning:A,plant:green,lights:on,kind,sky,weather}=shop,f=kind==='florist',c=kind==='cafe',day=sky==='morning';
let seed=45,defs='';
const rnd=()=>((seed=seed*16807%2147483647)/2147483647),pick=a=>a[Math.floor(rnd()*a.length)];
const mix=(x,v,y=v>0?M:I)=>'#'+[1,3,5].map(i=>Math.round(parseInt(x.slice(i,i+2),16)*(1-Math.abs(v))+parseInt(y.slice(i,i+2),16)*Math.abs(v)).toString(16).padStart(2,'0')).join('');
const loop=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const E=(x,y,w,h,b,a=1,s='none',z=1)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${b}" opacity="${a}" stroke="${s}" stroke-width="${z}"/>`;
const P=(d,b,s='none',z=1,a=1)=>`<path d="${d}" fill="${b}" stroke="${s}" stroke-width="${z}" opacity="${a}"/>`;
const L=(d,s,z=1,a=1)=>P(d,'none',s,z,a);
const R=(x,y,w,h,b,q=0,s='none',z=1,a=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${q}" fill="${b}" opacity="${a}" stroke="${s}" stroke-width="${z}"/>`;
const at=(x,y,b,k=1,d=0)=>`<g transform="translate(${x} ${y}) rotate(${d}) scale(${k})">${b}</g>`;
const part=(n,b)=>`<g data-storepart="${n}">${b}</g>`;
function grad(n,a,d='y'){
 const tag=d==='r'?'radialGradient':'linearGradient';
 defs+=`<${tag} id="${key+n}" ${d==='x'?'x2="1" y2="0"':d==='y'?'x2="0" y2="1"':''}>`+a.map((b,i)=>`<stop offset="${i/(a.length-1)}" stop-color="${typeof b==='string'?b:b[0]}" stop-opacity="${typeof b==='string'?1:b[1]}"/>`).join('')+`</${tag}>`;
 return 'url(#'+key+n+')'
}
const glow=grad('g',[[M,.86],[H,.52],[H,.14],[H,0]],'r'),shine=(x,y,k)=>E(x,y,k,k,glow).replace('<ellipse ','<ellipse class="storeGlow" ');
const wood=grad('b',[mix(B,.22),B,mix(B,-.5)]),post=grad('p',[mix(B,-.5),mix(B,.2),B,mix(B,-.56)],'x'),brass=grad('t',[M,T,mix(T,-.46),H]),pottery=grad('pot',['#74373e','#edab73','#ad5451','#734544'],'x');
const badge=(x,y,k,b)=>at(x,y,P(({moon:'M6-18A19 19 0 1 0 18 5Q6 11-3 2T6-18M10-15L12-9 18-7 12-5 10 1 8-5 2-7 8-9Z',heart:'M0-8C-10-29-39-7 0 18C39-7 10-29 0-8',leaf:'M-15 15Q-25-16 18-19Q21 19-11 14L10-9Z',star:'M0-19L6-6 20-5 10 4 13 18 0 10-13 18-10 4-20-5-6-6Z'})[shop.emblem],b),k);
function board(x,y,w,h){
 return at(x,y,R(0,0,w,h,wood,3,I,2)+L(`M3 2H${w-3}`,T,1.5,.86)+loop(7,i=>L(`M${rnd()*w*.8} ${3+rnd()*(h-5)}q${w*.1} -2 ${w*.17} 0`,i%2?I:T,1,.24))+E(7,h/2,2,2,H,.65)+E(w-7,h/2,2,2,H,.65))
}
const bloom=(x,y,k)=>at(x,y,loop(6,i=>at(0,0,E(0,-5,4,6,i%2?'#ff9d93':M),1,60*i))+E(0,0,3,3,H),k);
const leaf=(x,y,k,d)=>at(x,y,P('M0 0Q-16-12 0-32Q16-13 0 0Z',pick(['#377060','#668944','#98b85b','#426440']),'#29303a',1.4)+L('M0 0L0-23',M,1,.52),k,d);
function pot(x,y,k=1,flowers=true){
 return at(x,y,E(0,0,30,6,I,.57)+P('M-26-42H26L19-3Q0 6-19-3Z',pottery,I,2)+R(-29,-46,58,10,pottery,3,I,2)+L('M-21-28Q0-22 21-28M-20-23Q0-17 20-23',M,1.8,.66)+loop(23,i=>leaf(rnd()*40-20,-43-rnd()*26,.65+rnd(),rnd()*170-85))+(flowers?loop(12,i=>bloom(rnd()*62-31,-58-rnd()*42,.62+rnd()*.52)):''),k)
}
const bun=(x,y,k=1,d=0)=>at(x,y,P('M-23-3Q-29-22 0-22T23-3Q12 3-23-3Z',H,D,2)+P('M-22-8Q-5-2 23-8L22-3Q6 2-22-3Z','#bd622e')+L('M-15-17l5 8M-4-20l5 8M7-20l5 8',M,2.5),k,d);
const cup=(x,y,k=1,b=M)=>at(x,y,E(0,0,20,4,G,1,D,1.2)+E(13,-12,8,6,'none',1,b,3.8)+P('M-16-20H16Q15 0 4 0H-4Q-15 0-16-20Z',b,D,1.4)+E(0,-20,16,3.8,'#613445',1,M,1.6)+badge(1,-10,.24,D),k);
const jar=(x,y,k=1)=>at(x,y,R(-13,-42,26,42,pick([B,'#91623c','#485b59','#7b3530']),6,I,1.6)+R(-12,-46,24,7,brass,2,D,1.5)+R(-11,-30,22,19,M,2,D,1)+badge(0,-20,.32,B)+L('M-9-36v26',M,2,.4),k);
const dark=day?'#79738c':sky==='night'?'#272341':'#514068';
let s=R(0,0,960,710,grad('sky',day?['#91c9de','#ffd195','#ec987a']:sky==='night'?['#111530','#3b5384','#ac7097']:['#574b96','#fa8993','#ffb27d']));
s+=loop(2,j=>{
 const lane=L('M-20 10Q87 108 242 51M-10 27Q70 117 224 57',I,2)+P('M0 105L110 166V648L0 659Z',dark)+P('M0 69L138 172V211L0 117Z',I)+loop(3,i=>at(0,172+i*137,R(-3,0,88,97,I)+loop(6,q=>R(q*14,5,10,84,q%3?'#826494':'#df8d58',0,'none',1,.73))+L('M0 47H89M0 78H88',I,6)+P('M0-30L112 2V21L0-8Z',I)))+loop(20,i=>{const x=rnd()*85,y=310+rnd()*297,k=1+rnd()*4;return shine(x,y,k*4)+E(x,y,k,k,pick([M,H,'#fb9891']),.84)});
 return j?`<g transform="translate(960) scale(-1 1)">${lane}</g>`:lane;
});
s+=R(0,591,960,120,dark)+loop(6,j=>loop(15,i=>R(i*72-(j%2)*33,592+j*20,70,18,mix(dark,rnd()*.54,j%2?'#dfa076':'#ab8cb4'),5,I,1.4,.83)))+loop(58,i=>E(rnd()*960,625+rnd()*93,4+rnd()*48,1+rnd()*2,pick([H,'#e7b4aa',I]),.38))+E(478,621,430,46,I,.72);
const step=grad('stone',['#ba8c70','#846173','#453955']);
s+=R(82,593,796,38,step,7,I,3)+R(98,581,764,34,step,4,I,3)+L('M107 585H848M89 615H870',M,2,.6)+R(91,77,778,510,grad('wall',[mix(W,-.33),mix(W,.27),W,mix(W,-.44)]),3,I,4)+loop(20,i=>L(`M${97+i*39} 105v475`,I,2,.28))+loop(4,i=>R([91,127,704,837][i],107,32,482,post,2,I,2));
s+=P('M121 32H839L917 119H43Z','#342c4b',I,4)+loop(4,j=>loop(24,i=>{
 const w=30+j*1.52,x=480+(i-12)*w,y=32+j*20;
 return at(x,y,P(`M0 0h${w+1}l${(i-11)*1.55} 22q-15 6 ${-w-2} 0Z`,j%2?'#544766':'#483e5f','#261d36',1.2)+L(`M0 1l${(i-12)*1.55} 21`,'#8d7c9d',3,.75));
}))+board(103,24,754,12)+board(47,114,866,21)+board(72,135,816,22)+board(102,155,755,17);
s+=R(142,218,575,314,grad('inside',on?['#592232','#ab4b2e','#ffd77a','#f48840']:['#36253b','#704250','#ad7371']),2,I,4)+loop(25,i=>L(`M${150+i*23} 234v243`,I,2,.22))+loop(6,i=>R(161+i*92,260,81,206,mix(W,-.6),3,B,6,.55));
s+=R(730,219,109,368,post,3,I,3)+R(740,237,89,257,grad('glass',['#69404a','#ffb965','#a33433']),3,I,4)+loop(5,i=>R(743+i*17,239,4,256,B))+loop(4,i=>R(742,265+i*66,84,5,B))+P('M743 388L826 284V315L743 418ZM743 427L826 322V332L743 437Z',M,'none',1,.17)+board(738,495,93,84)+R(745,501,78,68,'none',2,T,1.5,.5)+badge(784,535,.84,T)+R(737,438,7,38,brass,3,I,1.4);
s+=at(739,233,P('M0 0H45Q46 75 42 105Q19 109 0 100ZM47 0H92V99Q70 109 49 105Z',mix(A,-.16),I,1.3)+L('M3 94L39 99M52 99L89 95M4 90L39 95M52 95L88 91',T,1.4)+badge(46,61,1.2,T)+E(46,61,28,28,'none',1,T,1.7)+loop(5,i=>L(`M${9+i*18} 1v98`,M,5,.045)));
for(let j=0;j<2;j++){
 const y=317+j*73;
 s+=loop(14,i=>{
   const x=175+i*39;
   if(i>4&&i<10)return '';
   if(f)return pot(x,y,.47+rnd()*.15);
   if(!c)return bun(x,y,.76)+bun(x+4,y-15,.65)+(i%2?bun(x-3,y-27,.53):'');
   return j&&i%3?cup(x,y,.91,pick([M,'#84ada4','#dd7b6c']))+cup(x,y-23,.84,pick(['#cd996c',M])):jar(x,y,.87+rnd()*.31)
 })+board(148,y,560,11)+L(`M154 ${y+15}h543`,I,6,.27);
}
const shade=grad('shade',[T,mix(A,-.28),A,mix(A,.25)]);
s+=R(353,250,168,138,wood,8,I,3)+R(361,259,152,120,'#363338',5,T,2)+badge(437,296,1.2,G)+L('M377 300q18 9 31 0M466 300q14 9 31 0',M,2)+loop(4,i=>L(`M381 ${325+i*12}h${64+rnd()*20}m21 0h10`,M,2,.65));
s+=part('lights',loop(2,i=>at(i?552:318,290,L('M0-78V0',I,3)+E(0,3,11,15,on?M:'#a8988c')+(on?shine(0,9,100):'')+P('M-31 0Q-27-19-8-24V-30H8V-24Q27-19 31 0Z',shade,I,2)+L('M-30 0H30',G,4))));
s+=board(144,470,564,119)+loop(4,i=>R(155+i*138,498,128,82,post,4,I,2)+R(163+i*138,505,112,67,'none',3,T,1,.73)+badge(219+i*138,538,.85,T));
const pet=petSVG.replace('<svg ','<svg x="315" y="301" width="235" height="189" ');
s+=part('pet',pet)+board(121,475,604,20)+L('M123 477H722',M,3,.8);
s+=part('display',f?pot(202,474,1.38)+pot(297,473,1.04)+pot(581,473,1.1)+pot(659,474,1.36):at(161,390,R(0,0,166,85,wood,6,I,2)+R(6,6,154,72,'#ffb759',4,I,2)+loop(2,j=>loop(3,i=>bun(35+i*48,34+j*36,.94))+board(6,34+j*36,154,6))+P('M11 63L58 7H84L22 70ZM77 71L131 7H144L90 71Z',M,'none',1,.38))+
(c?cup(565,472,1.5)+jar(624,474,1.4)+jar(665,474,1.23)+L('M554 433q12-10 2-16t1-19M569 432q12-10 2-19t2-21',M,3,.73):
 loop(6,i=>bun(571+i*18,435,.98,i*5-95))+R(550,423,135,50,pottery,13,I,2)+loop(4,i=>L(`M553 ${430+i*10}q62 9 128 0`,G,3,.68))));
const fabric=grad('fabric',[mix(A,-.36),mix(A,.22),A,mix(A,-.12)]),stripe=grad('stripe',[mix(T,-.25),mix(T,.72),T]);
s+=part('awning',P('M99 146H861L905 239H55Z',A,I,4)+loop(15,i=>{
 const x=100+i*760/15,y=60+i*56,fill=shop.stripe&&i%2?stripe:fabric;
 return P(`M${x} 146h51L${y+56} 221h-56Z`,fill,I,1)+P(`M${y} 221h56v8q-3 21-28 21t-28-21Z`,fill,I,2)+L(`M${y+2} 227q3 18 26 18t26-18`,M,2,.71);
})+L('M62 221H898',T,3));
const lantern=(x,y)=>at(x,y,L('M0-63V-37',I,3)+(on?shine(0,1,116):'')+R(-18,-45,36,92,I,4)+R(-30,-39,60,78,grad('l'+x,on?['#e6753b','#ffe5a1','#fec76a','#d96136']:['#a46959','#d99867','#934954'],'x'),23,D,2)+loop(10,i=>L(`M-26 ${i*7-33}q25 6 52 0`,D,1.25,.5))+badge(0,0,1.08,D)+L('M0 47v21',H,7));
s+=part('lights',lantern(111,294)+lantern(850,294));
s+=part('plant',green?pot(71,630,1.7,f)+pot(144,661,1.03,true)+pot(887,623,1.77,f)+pot(824,647,1.18,true)+loop(2,j=>loop(25,i=>leaf(j?871-rnd()*122:89+rnd()*122,130+rnd()*54,1+rnd()*.55,rnd()*165-80))):'');
const panel=shop.sign==='oval'?'M-247 0A247 58 0 1 0 247 0A247 58 0 1 0-247 0Z':shop.sign==='arch'?'M-231 48V-16Q-208-54 0-54T231-16V48Z':'M-229-45H229V45H-229Z';
const letters=Array.from(shop.name).reduce((sum,c)=>sum+(/[MW@]/.test(c)?1.17:/[A-Zmw]/.test(c)?.88:/[ .:iIltfrj]/.test(c)?.48:c.charCodeAt(0)>255?1.1:.68),0);
const size=Math.min(53,284/Math.max(1,letters));
s+=part('sign',at(480,90,P(panel,mix(B,-.42),I,12)+P(panel,wood,T,5)+at(0,1,P(panel,mix(B,-.4),T,1.3),.935)+badge(-173,1,1.14,brass)+badge(173,1,1.14,brass)+`<text x="0" y="${size*.34}" font-size="${size}" font-weight="bold" font-family="Georgia,serif" text-anchor="middle" fill="${M}">${esc(shop.name)}</text>`));
if(on)s+=part('lights',loop(2,j=>at(j?960:0,0,`<g transform="scale(${j?-1:1} 1)">`+L('M0 11Q141 137 356-5',I,3)+loop(8,i=>{let t=(i+.4)/8,x=282*t+74*t*t,y=11+252*t-268*t*t;return L(`M${x} ${y}v10`,I,3)+shine(x,y+12,35)+E(x,y+12,5,7,M)})+'</g>')));
const stool=(x,y)=>at(x,y,E(0,1,49,8,I,.52)+L('M-33 0L-19-76H19L33 0M-24-3L-4-76H4L24-3',I,10)+L('M-33 0L-19-76H19L33 0M-24-33H24',mix(B,.11),7)+E(0,-71,46,15,B,1,I,3)+E(0,-78,46,14,A,1,T,2));
s+=f?pot(383,649,1.26)+pot(505,665,1.42):stool(376,648)+stool(562,648);
s+=at(217,589,L('M-49 73L-39-62H39L49 73',I,14)+R(-49,-72,98,124,wood,6,I,3)+R(-41,-64,82,108,'#314243',3,T,1.5)+(f?bloom(0,-37,1.6):c?cup(0,-20,1.2):bun(0,-19,1.18))+loop(5,i=>L(`M-29 ${i*10-8}h${27+rnd()*12}M20 ${i*10-8}h9`,M,2,.8)),1,-4);
if(weather!=='still')s+='<g pointer-events="none">'+loop(134,i=>{let x=rnd()*960,y=rnd()*710;return `<g class="storeWeather ${weather}" style="--i:${i};--t:${rnd().toFixed(3)}">`+(weather==='rain'?L(`M${x} ${y}l-5 21`,'#f8f1ff',1.2,.24):weather==='snow'?E(x,y,2,2,M,.75):at(x,y,E(0,0,2,5,'#ffcedb',.7),1,rnd()*160))+'</g>'})+'</g>';
return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 960 710" preserveAspectRatio="xMidYMid slice" fill="none" stroke-linejoin="round" stroke-linecap="round"><defs>${defs}</defs>${s}</svg>`;
};
})();
