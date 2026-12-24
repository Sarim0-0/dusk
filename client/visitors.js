// Storybook visitor portraits. One private paint namespace per portrait.
(()=>{
'use strict';
let serial=0;
const ink='#482739',milk='#fff6da',dark='#2a1b2e',brown='#693735';
const styles=[
 ['#fff0d6','#448583','#db6178','#46366e','#f59e8b','#a85f56'],
 ['#f5843d','#6b4450','#226d58','#252f62','#8dd5b9','#6da084'],
 ['#aa6140','#dc8a2c','#ffcd46','#304562','#7eaebb','#b96b37'],
 ['#fff1d9','#557385','#bf6348','#383168','#e49686','#438378'],
 ['#a96649','#202b57','#36509b','#222853','#b47bbd','#d88e33'],
 ['#d35033','#6a8748','#3e8272','#253574','#edab69','#b46d45'],
 ['#e3b98d','#995d43','#914887','#363257','#df7c83','#78516a'],
 ['#b77a4f','#325c79','#fff3d3','#2b4381','#71bfb8','#578a98'],
 ['#cfb6b3','#ae4960','#ea9879','#3c2752','#a971a5','#9b5c61'],
 ['#353c54','#578592','#ce5942','#273466','#96bbd6','#6394ac']
];
const mix=(a,b,t)=>'#'+[1,3,5].map(k=>Math.round(parseInt(a.slice(k,k+2),16)*(1-t)+parseInt(b.slice(k,k+2),16)*t).toString(16).padStart(2,'0')).join('');
const lit=(c,t=.51)=>mix(c,milk,t),dim=(c,t=.44)=>mix(c,'#20132b',t);
const P=(d,f,s=ink,w=1.7,a=1)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" opacity="${a}"/>`;
const L=(d,c=ink,w=1.6,a=1)=>P(d,'none',c,w,a);
const B=(d,f,a=1)=>P(d,f,'none',0,a);
const E=(x,y,r,h,c,s='none',w=1.6,a=1)=>`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${h}" fill="${c}" stroke="${s}" stroke-width="${w}" opacity="${a}"/>`;
const C=(x,y,r,...a)=>E(x,y,r,r,...a);
const G=(t,s)=>`<g transform="${t}">${s}</g>`;
const A=(x,y,s,r=0,n=1)=>G(`translate(${x} ${y}) rotate(${r}) scale(${n})`,s);
const pair=s=>s+G('translate(140 0) scale(-1 1)',s);
const many=(n,f)=>Array.from({length:n},(_,k)=>f(k)).join('');
const star=(x,y,r,c=milk)=>A(x,y,B('M0-6L1.6-1.5L5 0L1.6 1.5L0 6L-1.6 1.5L-5 0L-1.6-1.5Z',c),0,r/5);
function draw(index,happy=false){
 const i=(Math.abs(index|0)%10),id='duskGuest'+(++serial)+'-';
 const [fur,coat,trim,sky,glow,iris]=styles[i],defs=[];
 function radial(k,colors,x=.35,y=.21,r=.88){
   defs.push(`<radialGradient id="${id+k}" cx="${x}" cy="${y}" r="${r}">${colors.map((c,j)=>`<stop offset="${j/(colors.length-1)}" stop-color="${c}"/>`).join('')}</radialGradient>`);
   return `url(#${id+k})`;
 }
 const wash=(k,c)=>radial(k,[lit(c,.45),c,dim(c,.36)]),face=wash('face',fur),cloth=wash('body',coat),band=wash('band',trim),gold=wash('gold','#fac260');
 const shade=dim(fur,.3),light=lit(fur,.72),rim=lit(trim),seam=dim(coat,.62),cap=dim(trim);
 const bib=radial('bib',['#fffde9','#ffecc7','#e2a17f']),ear=radial('ear',['#aa4359','#ef897a','#ffc791']);
 const rosy=radial('rosy',['#ff675e','#ff826600'],.5,.5,.5),spark=radial('shine',['#fff3ac','#ffcc7000'],.5,.5,.5);
 const penny=radial('nose',['#95554e','#502231','#1d1826']),pupil=radial('eye',[lit(iris,.2),iris,dim(iris,.74)],.5,.92,.74);
 const night=radial('sky',[lit(glow,.52),glow,sky,dim(sky,.55)],.27,.81,.92);
 const pine=(x,y,n)=>A(x,y,B('M0-37L-8-21L-4-22L-12-10L-6-11L-15 0L-1-2L-1 9H1V-2L15 0L7-11L11-10L4-22L8-21Z',dim(sky,.6)),0,n);
 const background=C(70,70,69,night)+many(22,k=>{const x=(k*73+i*39)%137,y=(k*21+i*4)%94;return k%5===0?star(x,y,2.6):C(x,y,.7+k%3*.32,milk,'none',0,.8)})+
  A(i%2?114:26,34,B('M0-8A9 9 0 1 0 7 5A9 9 0 0 1 0-8',milk))+
  B('M0 80L16 60L24 68L44 50L76 74L104 63L129 52L146 65V143H0Z',dim(sky,.08),.53)+B('M-2 84Q27 73 48 79T100 78Q124 66 146 72V143H-2Z',sky,.76)+
  (i%3===0||i===5||i===2?pine(14,90,.9)+pine(4,97,.59)+pine(129,88,.84)+pine(118,101,.82):
    many(8,k=>A(k*19,88-(i*23+k*7)%16,B('M-2 21V0L7-9L17 0V21Z',dim(sky,.5))+B('M2 3H5V8H2ZM9 3H12V8H9Z','#ffda86'))))+
  (i===2?many(25,k=>L(`M${k*47%143} ${k*19%89}l-2 5`,'#dffafe',1,.5)):i===9?many(31,k=>C(k*29%140,k*21%94,1+k%2*.5,'#fff','none',0,.8)):'')+
  many(10,k=>{const x=(k*61+i*13)%141,y=81+k*23%45;return C(x,y,8,spark,'none',0,.63)+C(x,y,1.2,milk)});
 const leaf=(x,y,r,n=1)=>A(x,y,P('M0 0Q-15-12-6-20Q7-16 0 0Z','#79a752','#315353',1.2)+L('M0 0L-5-14','#dbd879',1.2),r,n);
 const flower=(x,y,n,c='#fff1c4')=>A(x,y,many(6,k=>G(`rotate(${k*60})`,E(0,-5,3.6,5.4,c,'#864353',.88)))+C(0,0,4.2,gold,'#a4583b',1.1)+C(-1,-1.4,1.3,milk),8,n);
 const badge=(x,y,n)=>A(x,y,P('M0-7L2-2L7-2L3 1L4 6L0 3L-4 6L-3 1L-7-2L-2-2Z',gold,'#87462f',1)+star(0,-1,2.7),7,n);
 const button=(x,y)=>C(x,y,3.3,gold,seam,1.2)+C(x-.7,y-.8,1.1,milk);
 const body=P('M10 147Q14 110 44 101Q70 92 96 101Q127 111 130 147Z',cloth,seam,2)+pair(L('M25 116Q32 106 44 104',lit(coat),2)+L('M36 124L33 143',seam,1.5,.66));
 const collar=pair(P('M69 110L43 100L34 110L46 115L43 120L70 137Z',band,cap,1.4)+L('M43 111L64 127',rim,1.5,.83))+L('M70 112V143',seam,1.7)+button(70,134);
 const scarf=P('M96 107Q116 113 118 138L100 140Q95 127 79 118Z',band,cap)+L('M102 131L115 126M104 135L117 130',rim,1.7)+
  P('M30 98Q39 89 62 101Q91 94 104 95Q118 102 110 114Q103 127 68 125Q37 126 29 114Q23 105 30 98Z',band,cap,1.8)+
  L('M34 113Q57 124 96 113M69 121Q88 121 105 111',cap,1.7,.75)+L('M33 109Q52 119 71 116',rim,1.7)+many(6,k=>L(`M${40+k*5} ${118+Math.sin(k*.45)*3}l-1 2`,rim,1.35));
 const smile=(x,y,n=1,nose=penny)=>A(x,y,(happy?P('M-7 6Q0 9 7 6Q4 18-3 14Q-6 12-7 6Z','#6f3139',ink,1.3)+B('M-4 11Q0 8 4 11Q0 17-4 11','#f18a85'):'')+
   L('M0 2V5Q-4 10-9 6M0 5Q4 10 9 6',ink,1.7)+P('M-5-2Q-5-5 0-4Q6-5 5-1Q1 5 0 4Q-3 3-5-2Z',nose,ink,1.2)+L('M-3-2L-1-2.5',milk,1.5,.8),0,n);
 const eye=(x,y,n=1)=>A(x,y,happy?L('M-6 1Q-1-7 5 1M-6 1L-8-.1',dark,2.6):
   E(0,0,6.4,8,pupil,dark,1.6)+E(.3,-1.3,4.55,6,dark)+L('M-5 4Q-1 10 4 5',lit(iris),1.4,.83)+L('M-6-3Q-8-3-8-5',dark,1.5)+C(-1.9,-4.2,2.35,'#fff')+C(2,1.5,.92,milk),0,n);
 const eyes=(x,y,n=1)=>eye(x,y,n)+eye(140-x,y,n);
 const blush=(x,y,n=1)=>pair(A(x,y,E(0,0,11,6,rosy,'none',0,happy?.94:.72)+L('M-3-1L-4 1M1-1L0 1M5-1L4 1',milk,1.15,.83),0,n));
 const brows=(x,y,c=light)=>pair(A(x,y,L('M-4 1Q-1-2 4 0',c,2.4)));
 const rounded=P('M30 70Q29 38 69 36Q105 36 110 67Q117 90 101 100Q84 113 53 108Q21 102 30 70Z',face,ink,1.8);
 const pointed=P('M30 66Q36 42 67 40L64 37Q99 37 109 66L116 63L114 73L121 71Q117 90 103 96L108 97Q72 122 35 99L38 96Q22 91 18 72L25 74L23 64Z',face,ink,1.9);
 const cheeks=B('M20 74L34 83L32 77Q53 78 62 88Q70 93 78 88Q93 76 108 78L105 83L118 75Q112 90 98 96L104 97Q70 118 39 98L44 96Q26 89 20 74Z',bib);
 const whiskers=(y=84)=>pair(L(`M43 ${y}l-23-5M42 ${y+4}l-25 2M43 ${y+7}l-20 7`,ink,1.23,.85));
 const roundEar=(x,y,r)=>pair(C(x,y,r,face,ink,1.8)+C(x,y+1,r*.67,ear,shade,1.3)+L(`M${x-r*.8} ${y-4}q1-6 9-8`,light,1.6,.87));
 let bust=body+collar,art='',hat='';
 switch(i){
  case 0:{
    const ears=pair(P('M40 57C21 31 32 4 45 8Q61 11 58 54Z',face,ink,1.8)+P('M43 49C33 33 36 12 44 14Q53 16 51 48Z',ear,'#c37c72',1.15)+L('M38 14Q43 6 49 15',milk,1.6));
    art=ears+P('M32 72Q30 43 69 43Q105 44 108 70C122 105 89 111 68 111C41 111 19 99 32 72Z',face,ink,1.9)+
       B('M36 88Q49 83 60 89Q69 82 79 89Q95 84 104 90Q101 110 69 109Q43 109 36 88Z',bib)+blush(41,88)+brows(50,65,'#ab7465')+eyes(50,77,1.08)+smile(70,88,.89,'#c65768');
    hat=A(72,44,P('M-5-15Q-9-24-3-24Q1-25 1-16Z',cap)+P('M-40-1Q-41-15-10-18Q15-22 32-11Q46-1 29 6L-30 7Q-39 4-40-1Z',band,ink)+
       P('M-31 1Q-5-6 31 0L28 7Q-5 3-30 9Z',band,cap)+L('M-35-3Q-33-10-12-14M-22 3Q-8 1 12 2',rim,1.8)+leaf(16,2,71,.9)+flower(22,2,.9),-12);
    break;
  }
  case 1:{
    bust=body+scarf+button(70,133);
    const ears=pair(P('M32 72Q16 51 21 22Q20 15 27 17Q46 22 55 49Z','#63343a',ink,2)+P('M33 63Q25 43 26 27Q37 29 50 51Z',ear,ink,1.2)+
      B('M32 60L31 44L37 51L36 44L46 53Z',bib)+L('M23 32Q21 14 33 22',light,1.8));
    art=ears+pointed+cheeks+B('M58 60L64 50L68 56L73 47L78 60Q72 67 70 83Z',milk,.48)+
      pair(B('M36 65L47 61L39 69L36 73Z',shade,.6))+brows(50,60)+blush(41,84)+eyes(50,72,.94)+smile(70,84,1.14)+pair(C(50,88,1.15,brown)+C(54,90,.9,brown));
    hat=A(102,111,leaf(0,0,-26,.83)+leaf(0,0,58,.86)+C(0,0,4.1,'#e4744f',ink,1.2)+C(-1,-1,1.1,milk),37);
    break;
  }
  case 2:{
    art=roundEar(32,57,15)+rounded+E(70,88,21,16,bib,shade,1.25)+brows(49,62)+eyes(49,73,.92)+blush(40,85,.9)+smile(70,84,1.18)+L('M36 63Q39 57 46 54',lit(fur),1.7);
    hat=A(70,44,P('M-33 1L-28-17Q-24-25 0-25Q30-26 30-13L34 3Z',band,ink)+B('M-31-10Q-8-16 32-9L33-2L-33 1Z',cap,.77)+
      P('M-43 6Q-40-8 0-6Q39-6 43 7Q42 16 22 10Q4 5-14 9Q-51 18-43 6Z',band,ink)+L('M-37 3Q-21-5 12-2M-26-15Q-23-22-3-22',milk,1.8,.9)+L('M32 3L39 7',rim,2)+badge(15,-12,.83),3);
    break;
  }
  case 3:{
    const ears=pair(P('M28 67Q24 45 27 26Q28 22 33 24L58 46Z',face,ink,1.8)+B('M32 58L31 31L51 47Z',ear)+L('M30 28L41 35',light,1.5));
    art=ears+rounded+B('M31 68Q32 42 57 39Q65 46 58 58Q48 68 31 68Z','#d57040')+B('M78 38Q104 41 108 65Q100 82 88 77Q78 68 80 54Z','#56414a')+
      B('M33 69L42 73L31 75ZM32 78L44 80L33 83Z','#d57040')+
      L('M47 52Q52 47 58 46',milk,1.5,.89)+blush(40,88)+eyes(51,72,.99)+smile(70,86,.89,'#c35857')+whiskers(86);
    hat=pair(C(51,72,15,'#e8faff14',ink,3.8)+C(51,72,15,'none',gold,2)+L('M39 67Q41 62 46 61',milk,1.6)+L('M36 69L27 65',brown,2.8))+
      L('M66 71Q70 68 74 71',ink,3)+L('M66 70Q70 68 74 70',gold,1.6)+A(70,115,P('M0-2Q-22-17-17-4Q-20 14 0 3Q20 14 17-4Q20-16 0-2Z',band)+C(0,0,5,gold,ink,1.1));
    break;
  }
  case 4:{
    bust=body+pair(P('M32 102Q36 94 56 98L70 119L29 136Q42 117 32 102Z',band,ink)+L('M36 128L61 119',gold,1.6)+star(44,115,4.3)+star(47,128,2.7))+badge(70,120,1.5);
    art=P('M25 59L19 29Q35 37 43 36Q69 24 97 36L121 29L115 59Q126 103 72 111Q20 109 25 59Z',face,ink,2)+
      pair(B('M27 40L43 44L35 51L29 49Z',shade)+B('M70 64Q55 44 30 55Q22 79 40 94Q53 106 70 107Z',bib)+
      L('M32 45Q50 38 64 53',milk,3,.9)+C(49,70,16,'#81483a',ink,1.4)+C(49,70,13,'#f5b655',brown,1.4))+
      eyes(49,70,1.32)+blush(50,89,.8)+P('M61 81L70 76L79 81L70 94Z',gold,brown,1.3)+L('M65 82L70 79',milk,1.4)+
      pair(L('M49 97l3 3 3-2M58 100l3 3 3-2',shade,1.5,.7))+star(70,42,5.8,gold);
    break;
  }
  case 5:{
    art=pair(P('M27 59Q9 34 27 23Q47 19 53 47Z',bib,ink,2)+P('M30 56Q18 34 28 30Q39 27 47 48Z','#653844',ink,1.2))+
      pointed+cheeks+pair(B('M28 67Q35 57 39 58Q38 76 58 88L49 95Q32 85 28 67Z',bib)+B('M39 69Q47 61 55 67Q62 76 51 86L39 81Z','#693a3a')+
        P('M38 63Q43 47 56 54Q62 62 38 63Z',bib,shade,1)+L('M31 71l5 7',milk,1.65))+
      E(70,87,17,14,bib)+blush(38,83,.72)+eyes(50,74,.88)+smile(70,84,1.08);
    hat=A(69,39,P('M-27 0Q-23-19 3-18Q26-15 27 2Z',band,cap)+P('M-28-2Q1-7 25-4Q46-1 35 7Q14 6 9 4L-27 5Z',band,ink)+L('M-18-8Q-15-14-2-15M-20 0Q10-5 32 2',rim,1.8)+leaf(3,-16,-37,.91)+leaf(3,-16,67,1.05)+C(2,-17,3.6,gold,cap,1.1),-6);
    break;
  }
  case 6:{
    const quill=wash('quill','#77403e');
    const needles=many(20,j=>G(`rotate(${j*15-142} 70 71)`,P('M56 33L68 17L73 28L83 21L85 38Z',quill,ink,1.3)+L('M64 33L68 23L70 29','#db966b',1.8)));
    bust=body+scarf+pair(L('M37 116l5-4 3 7 7-4 2 6 6-4',milk,1.3))+button(70,133);
    art=needles+C(70,71,47,quill,ink)+many(13,j=>G(`rotate(${j*18-108} 70 71)`,L('M67 34L70 28L74 34','#e7a673',1.8)))+
      roundEar(38,62,11)+P('M32 78C32 52 55 40 70 57C89 39 108 56 109 78Q112 99 88 106Q70 116 47 105Q28 99 32 78Z',bib)+
      brows(51,63,'#97614d')+eyes(51,75,.94)+blush(42,86)+smile(70,86,1.15)+pair(C(51,89,1.3,shade)+C(55,91,1,shade)+C(48,93,.9,shade));
    hat=A(93,43,leaf(0,0,-15,.75)+leaf(0,0,86,.83)+C(-3,1,4.4,'#ce3d56',ink,1.1)+C(4,4,3.7,'#f25c64',ink,1.1)+C(-4,0,1,milk),17);
    break;
  }
  case 7:{
    bust=body+collar+pair(L('M36 111L65 125M40 108L64 120','#4a6f83',1.6))+P('M70 115L56 109L59 121L65 122L63 138L72 126L80 138L76 122L84 111Z','#db6551');
    art=roundEar(32,65,10)+P('M30 65Q33 40 70 39Q109 39 110 67Q123 108 71 110Q16 111 30 65Z',face)+
      B('M29 78Q40 71 54 83Q69 88 87 82Q103 72 111 78Q114 108 70 109Q29 109 29 78Z',bib)+
      pair(E(60,88,13,9,bib)+C(51,87,1.2,shade)+C(56,90,1,shade))+brows(48,60)+eyes(48,71,.91)+blush(37,82,.82)+smile(70,83,1.18)+whiskers(87);
    hat=A(69,42,P('M-28 0Q-51-24-11-26Q22-30 37-18Q42-8 28 2Z',band)+P('M-30-6Q-3-11 30-5L29 4Q4 1-29 5Z',cloth)+
      L('M-30-14Q-23-24 0-23',milk,2)+B('M24 1L34 18L37 11L43 10L29 0',cloth)+C(0,-7,10,cloth,ink)+C(0,-12,2,'none',gold,1.4)+L('M0-10V0M-6-4Q0 3 6-4M-4-8H4',gold,1.7),-6);
    break;
  }
  case 8:{
    art=roundEar(35,47,22)+rounded+E(70,90,21,15,bib)+blush(41,84)+eyes(51,73,.92)+brows(51,61)+smile(70,84,.93,'#db6d73')+whiskers(87);
    hat=A(69,40,P('M-33 3Q-27-21 0-21Q25-23 31 4Z',band,cap)+P('M-35 1Q-10-7 34 0Q42 4 34 12Q21 6 12 10Q6 12-3 9Q-9 7-21 11Q-41 17-35 1Z',gold,cap)+
       L('M-26 3Q-12-2 22 3',milk,1.5)+leaf(-14,-2,-29,1)+leaf(-21,2,-57,.95)+leaf(13,-2,67,.82)+flower(-19,0,1.06)+flower(-4,-5,.77,'#ff8499')+flower(9,-4,.65)+flower(22,0,.86,'#ffd883'),4)+
       A(70,116,P('M0 0Q-25-15-17 6Q-16 11 0 4Q20 12 17-1Q19-11 0 0Z',band)+C(0,1,5,gold,cap));
    break;
  }
  case 9:{
    bust=body+scarf+button(70,132);
    art=P('M28 78Q27 34 70 34Q113 33 112 78C116 122 23 122 28 78Z',face)+
      B('M32 83C34 54 60 43 70 67C81 43 108 55 108 83Q108 107 70 110Q33 107 32 83Z',bib)+
      eyes(51,74,.96)+blush(43,87,.9)+P('M59 84Q70 75 81 84Q70 103 59 84Z','#e37e35',brown,1.3)+P('M59 84Q70 74 81 84Q70 90 59 84Z',gold,brown,1.1)+L('M65 83L69 81',milk,1.3);
    hat=A(71,44,P('M-34 4Q-32-29 0-28Q34-29 33 4Z',band)+many(7,k=>L(`M${(k-3)*3}-25Q${(k-3)*8}-18 ${(k-3)*9} 0`,cap,1.8,.64))+
      P('M-37-2Q0-13 36-2Q41 3 36 12Q0 3-36 12Q-40 7-37-2Z',band)+L('M-33 3Q0-6 34 3',rim,2)+many(10,k=>L(`M${k*7-31} ${Math.abs(k-4.5)}v5`,rim,1.3,.86))+C(0,-27,10,bib,ink,1.5)+badge(23,5,.96),5);
    break;
  }
 }
 const heart=(x,y,r)=>A(x,y,P('M0 8C-21-4-6-15 0-6C7-15 20-4 0 8Z','#fa7484','#fff0ca',1.8)+L('M-6-4L-4-6',milk,1.6),r,.89);
 const effects=happy?heart(17,58,-20)+heart(113,33,15)+star(119,104,5)+star(26,37,4):star(18,49,3.9)+star(116,94,3.4);
 defs.push(`<clipPath id="${id}edge"><circle cx="70" cy="70" r="68.1"/></clipPath>`);
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 140" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round"><defs>${defs.join('')}</defs><g clip-path="url(#${id}edge)">${background}${bust}${G('rotate('+(happy?-6:[-3,3,-2,4,0,-3,1,2,5,-4][i])+' 70 72)',art+hat)}${effects}</g>${C(70,70,68,'none','#ffe5ae',2.5)+C(70,70,66,'none','#f4cd96',.6,.8)}</svg>`;
}
window.DuskVisitors={draw};
})();
