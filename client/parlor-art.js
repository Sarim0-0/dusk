(()=>{
'use strict';
// Lantern Quay furnishings. seat and surface are measured up from the lower edge.
const ink='#3c2538',light='#ffedbd',cream='#fff5da',honey='#efba6c';
const each=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const row=(v,f)=>v.map(a=>f(...a)).join('');
const p=(d,c,s=ink,w=2,o=1)=>`<path d="${d}" fill="${c}" stroke="${s}" stroke-width="${w}" opacity="${o}"/>`;
const l=(d,c=ink,w=1.5,o=1)=>p(d,'none',c,w,o);
const e=(x,y,rx,ry,c,s='none',w=1.6,o=1)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" stroke="${s}" stroke-width="${w}" opacity="${o}"/>`;
const dot=(x,y,r,...args)=>e(x,y,r,r,...args);
const r=(x,y,w,h,corner,c,s=ink,z=1.8,o=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${corner}" fill="${c}" stroke="${s}" stroke-width="${z}" opacity="${o}"/>`;
const put=(x,y,art,t=0,k=1,ky=k)=>`<g transform="translate(${x} ${y}) rotate(${t}) scale(${k} ${ky})">${art}</g>`;
const moon=(x,y,k,c)=>put(x,y,p('M2-10A10.5 10.5 0 1 0 10 3A9 9 0 0 1 2-10Z',c,'none')+p('M6-7L7-4 10-3 7-2 6 1 5-2 2-3 5-4Z',c,'none'),0,k);
const glint=(x,y,k,c=cream)=>put(x,y,p('M0-6Q1-1 5 0Q1 1 0 6Q-1 1-5 0Q-1-1 0-6',c,'none'),0,k);
const tonal=(c,q)=>'#'+[1,3,5].map(i=>Math.round((1-Math.abs(q))*parseInt(c.slice(i,i+2),16)+Math.abs(q)*parseInt((q<0?'#291b36':light).slice(i,i+2),16)).toString(16).padStart(2,'0')).join('');
let serial=0;
function piece(name,w,h,colors,paint,extra={}){
 return {name,w,h,colors,...extra,draw(a,b,id,lit=true){
  const prefix='dp'+(++serial)+'-'+String(id||'').replace(/[^a-zA-Z0-9_-]/g,'')+'-';
  const defs=[];
  const grad=(axis,...stops)=>{
    const key=prefix+defs.length,tag=axis==='r'?'radialGradient':'linearGradient';
    const coords=axis==='r'?'cx=".34" cy=".2" r=".90"':axis==='x'?'x2="1" y2="0"':axis==='y'?'x2="0" y2="1"':'x2=".82" y2=".92"';
    defs.push(`<${tag} id="${key}" ${coords}>${stops.map((c,i)=>`<stop offset="${i/(stops.length-1)}" stop-color="${c}"/>`).join('')}</${tag}>`);
    return `url(#${key})`
  };
  const finish=c=>({
    base:c,hi:tonal(c,.57),lo:tonal(c,-.52),
    face:grad('r',tonal(c,.37),c,tonal(c,-.44)),
    edge:grad('y',tonal(c,.64),tonal(c,.13),c,tonal(c,-.47)),
    round:grad('x',tonal(c,-.51),tonal(c,.32),c,tonal(c,-.34),tonal(c,-.64))
  });
  const [A,B]=[a,b].map((c,i)=>finish(typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c)?c:colors[i]));
  const gold=grad('d','#fff1ad','#f4bf67','#b86342','#fed285');
  const stud=(x,y,k=2.6)=>dot(x,y,k,gold,ink,1.1)+dot(x-k*.27,y-k*.29,k*.33,cream);
  const shade=(x=w/2,y=h-7,rx=w*.46,ry=6)=>e(x,y,rx,ry,'#25142d','none',0,.27)+e(x,y,rx*.72,ry*.62,'#221329','none',0,.31);
  const leg=(x,y,height,tilt=0,k=.96)=>put(x,y,
   p('M-8 0H8L6 10Q10 16 5 21L4 43Q7 47 4 50Q0 52-4 50Q-7 47-4 43L-5 21Q-10 16-6 10Z',B.round)+
   r(-7,7,14,5,2,gold,ink,1.3)+r(-5.7,41,11.4,7,2,gold,ink,1.2)+l('M-2 22L-2 38',B.hi,1.3),tilt,k,height/51);
  const art=paint({A,B,gold,stud,shade,leg,grad,lit});
  return `<svg xmlns="http://www.w3.org/2000/svg" class="dpArt" viewBox="0 0 ${w} ${h}" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><defs>${defs.join('')}</defs>${art}</svg>`;
 }}
}
const mug=(x,y,k,c,trim)=>put(x,y,
 e(0,12,20,5,trim,ink)+e(0,11,19,4,cream,ink,1)+
 p('M11-4C24-12 27 5 11 6V2Q21 0 16-3L13-1Z',c,ink,1.4)+
 p('M-14-7Q-14 11-4 12H4Q14 10 14-7Z',c,ink,1.7)+
 l('M-11 1Q0 4 11 1',trim,2)+e(0,-7,14,4.6,cream,ink,1.3)+e(0,-6.5,11.6,3.4,'#985137')+
 p('M0-4Q-11-8-5-8Q-3-9 0-7Q4-10 7-8Q9-7 0-4',light,'none')+l('M-11-3L-9 3',cream,1.1,.7),0,k);
const biscuit=(x,y,k,c,t=0)=>put(x,y,dot(0,0,10.5,c,'#603234',1.4)+l('M-8-2Q-7-8 0-8',light,1.2)+row([[-3,-4],[4,-3],[-5,3],[2,5],[0,0]],(u,v)=>dot(u,v,1.65,'#643438')),t,k);

const chair=piece('Crescent chair',106,127,['#46938b','#a06142'],({A,B,gold,leg,stud,shade})=>
 shade()+leg(29,75,34,7)+leg(77,75,34,-7)+
 p('M21 78L16 27Q13 4 53 3Q93 4 90 27L85 78H76L80 33H26L30 78Z',B.round,ink,2.4)+
 p('M29 31Q54 43 77 31L69 65H37Z',B.face)+
 p('M16 34V24Q18 7 53 6Q88 7 90 24V34Q53 30 16 34Z',A.face)+
 l('M21 29Q53 25 85 29M22 20Q29 11 49 10',light,1.8,.78)+moon(53,19,.76,gold)+stud(26,23)+stud(80,23)+
 p('M23 35L26 74H80L83 35Q52 41 23 35Z',A.face)+
 l('M28 39L31 63H75L78 39',A.hi,1.4)+
 row([[40,48],[65,48],[53,59]],(x,y)=>l(`M${x-6} ${y-6}l12 12m-12 0l12-12`,A.lo,1.5,.47)+stud(x,y,2.2))+
 leg(19,86,36,7)+leg(87,86,36,-7)+l('M19 107Q52 109 87 107',ink,5)+l('M19 106Q52 108 87 106',B.base,2.6)+
 r(10,82,86,16,6,B.edge)+r(16,88,74,5,2,B.lo,'none')+stud(21,91)+stud(85,91)+
 p('M12 74L21 62Q23 59 32 59H74Q83 59 85 62L94 74Q106 87 91 90Q44 93 14 90Q1 87 12 74Z',A.edge,ink,2.4)+
 p('M10 76L23 63Q26 60 40 60H71Q82 60 84 64L96 77Q95 86 76 85H28Q8 86 10 76',A.face,A.lo,1.4)+
 l('M15 76Q18 82 36 82H78Q88 82 91 78',A.hi,1.8),{seat:45});
const stool=piece('Velvet stool',92,72,['#ce755e','#805143'],({A,B,gold,leg,stud,shade})=>
 shade()+leg(28,23,31,9)+leg(64,23,31,-9)+e(46,51,31,7,'none',ink,6)+e(46,51,31,7,'none',gold,3)+
 leg(22,29,37,11)+leg(70,29,37,-11)+
 p('M10 16V28C13 45 79 45 82 28V16Z',B.round)+l('M14 29C23 40 67 40 78 29',gold,3)+
 p('M5 16V23C5 40 87 40 87 23V16Z',A.round)+e(46,16,41,13,A.face,ink,2.2)+
 e(46,15,35.5,9.6,'none',A.hi,1.3,.79)+each(5,i=>stud(14+16*i,25+6*Math.sin(i*Math.PI/4),1.8))+
 l('M20 13Q29 7 52 9',cream,2,.4),{seat:45});
const booth=piece('Velvet booth',144,133,['#ab465c','#8a503e'],({A,B,gold,leg,stud,shade})=>
 shade()+leg(25,106,20,6)+leg(119,106,20,-6)+
 p('M12 93L6 30Q4 12 20 11Q71-5 124 11Q140 12 138 30L132 93Z',B.round,ink,2.4)+
 p('M18 94L12 32Q11 17 26 15Q72 1 118 15Q134 19 132 33L126 94Z',A.face)+
 l('M17 40Q10 16 63 12M90 12Q128 15 128 34',A.hi,2,.69)+
 each(3,i=>each(4-(i%2),j=>{
   const x=31+j*27+i%2*14,y=32+i*17;
   return put(x,y,l('M-11-13L0 0 12 14M-11 14L0 0 12-13',A.lo,2.5,.4)+l('M-8-12L1-2 9-10',A.hi,1,.35)+dot(0,1,5,A.lo,'none',0,.52)+stud(0,0,2.7))
 }))+
 r(9,87,126,31,7,B.edge)+r(15,97,114,15,4,A.round,A.lo)+
 l('M21 106H123',gold,2)+moon(72,106,.74,gold)+
 p('M11 87L21 69Q24 66 36 66H107Q121 66 123 71L133 87V92Q133 101 115 101H26Q11 100 11 87Z',A.edge)+
 l('M20 90Q71 94 123 90',A.hi,2)+
 row([[14,1],[130,-1]],(x,k)=>put(x,0,
  p('M-9 77L-6 60Q1 52 9 63L11 86V108Q-2 115-9 107Z',A.round)+
  r(-8,89,18,22,5,B.edge)+dot(1,83,11,A.face,ink,2)+stud(1,83,4)+l('M-5 95H7',gold,2),0,k,1)),{seat:45});
const cushionSeat=piece('Tassel pouf',112,75,['#cb905b','#685478'],({A,B,gold,stud,shade})=>
 shade(56,66,51,8)+e(56,54,42,13,B.round,ink,2.1)+
 p('M9 25C1 35 5 56 18 59Q58 70 94 59Q113 46 103 25Z',A.round)+
 each(7,i=>put(13+i*14.3,42+9*Math.sin(i*.52),
   p('M-7-5L0-13 7-5 0 5Z',B.edge,B.lo,1)+stud(0,-5,1.8)))+
 p('M8 33Q56 56 104 33L103 42Q56 66 9 42Z',B.round)+
 l('M10 39Q53 61 102 39',gold,2)+
 each(5,i=>put(13+i*21.5,43+9*Math.sin(i*.785),
   l('M0 0V6',gold,2)+p('M0 3L4 14Q0 17-4 14Z',B.edge,ink,1.3)+stud(0,3,2.4)))+
 e(56,24,51,20,A.face,ink,2.3)+e(56,23,44,15,'none',A.hi,1.7)+
 each(8,i=>put(56,23,p('M-4 0Q-2-17 0-30Q4-19 4 0',A.lo,'none',0,.38),i*45,1,.39))+
 stud(56,23,4),{seat:45});

const bistro=piece('Marble bistro',156,112,['#e7b885','#44736c'],({A,B,gold,stud,shade})=>
 shade(78,102,58,9)+e(78,96,39,11,B.round,ink,2.2)+e(78,94,38,9,B.face,ink)+
 e(78,94,33,7,'none',gold,1.7)+
 p('M49 93Q72 86 68 68Q52 61 48 46H108Q104 61 88 68Q84 86 107 93Q78 101 49 93Z',B.round)+
 r(64,61,28,8,3,gold)+l('M73 70V82L67 89M83 70V82L89 89',B.hi,1.6)+r(62,84,32,7,3,gold)+
 p('M9 32V43C9 75 147 75 147 43V32Z',B.round)+l('M16 51Q80 78 140 51',gold,2)+
 p('M4 29V37C5 71 151 71 152 37V29Z',A.round)+
 e(78,29,74,26,A.face,ink,2.6)+e(78,29,70,23,'none',gold,2.3)+e(78,29,62,19,'none',A.hi,1.5,.8)+
 l('M37 17Q78 13 63 21L48 28L53 37L39 43M96 11L117 22L103 27L97 39L114 44M99 34L113 33L128 26',A.hi,1.6,.65)+
 l('M50 17L57 19L43 29L46 34M115 23L100 26L91 38',A.lo,1.2,.33)+
 each(7,i=>stud(17+20.3*i,46+11*Math.sin(Math.PI*i/6),1.6)),{surface:80});
const dining=piece('Harvest table',226,117,['#ac6544','#4f8274'],({A,B,shade,leg,gold,stud})=>
 shade(113,108,111,8)+leg(44,32,55,3,1.3)+leg(182,32,55,-3,1.3)+
 leg(24,47,64,4,1.23)+leg(202,47,64,-4,1.23)+
 r(12,44,202,24,5,B.round)+r(18,50,190,14,3,A.round,ink,1.5)+
 each(7,i=>stud(29+i*28,57,2.3))+
 r(4,44,218,14,5,A.edge)+l('M10 54H216',gold,2)+
 p('M5 42L27 10Q29 6 36 6H191Q198 6 200 11L222 42Q223 49 216 49H10Q3 48 5 42Z',A.face,ink,2.4)+
 l('M17 36H210M22 26H204M30 16H196',A.lo,1.4,.46)+l('M44 10H174M23 41H201',A.hi,2,.5)+
 p('M94 7H132L139 47V75L113 89L87 75V47Z',B.edge)+
 l('M98 11L93 46V71L113 82L133 71V46L128 11M89 47H137',gold,2)+
 moon(113,64,1,gold)+glint(101,59,.72)+glint(124,66,.68)+
 each(5,i=>put(90+i*11.5,76+Math.min(i,4-i)*6,l('M0 0V6',ink,3.5)+l('M0 0V6',honey,1.7)+stud(0,7,2.7))),{surface:80});
const lowtable=piece('Tea table',168,83,['#82433e','#488c89'],({A,B,shade,leg,gold,stud})=>
 shade(84,76,82,7)+leg(25,48,29,13,1.2)+leg(143,48,29,-13,1.2)+
 p('M10 34L10 58Q15 71 36 58Q78 73 132 58Q152 71 158 58V34Z',A.round)+
 p('M4 23V34C4 65 164 65 164 34V23Z',B.round)+
 e(84,26,80,23,A.face,ink,2.3)+e(84,26,75,20,'none',gold,1.8)+e(84,26,65,16,B.face,A.lo,1.6)+
 each(16,i=>e(84+69*Math.cos(i*.393),26+17.5*Math.sin(i*.393),2,1,light))+
 moon(84,26,.95,gold)+glint(64,26,.68)+glint(104,26,.68)+
 each(9,i=>stud(16+i*17,41+11*Math.sin(i*.393),1.65)),{surface:53});
const teacart=piece('Tea trolley',143,123,['#50847e','#b26443'],({A,B,shade,gold,stud})=>
 shade(70,115,64,7)+row([[27],[116]],x=>dot(x,106,13,B.round,ink,2)+dot(x,106,9,A.face,ink)+stud(x,106,5))+
 r(11,90,119,11,3,B.edge)+l('M15 94H125',gold,2)+
 each(5,i=>r(24+i%2*4,83-i*6,45-i*2,6,2,i%2?light:A.face,ink,1.3))+
 mug(88,77,.7,A.face,gold)+mug(99,62,.62,B.face,gold)+
 row([[20],[122]],x=>r(x-4,31,8,65,3,gold)+stud(x,29,5)+stud(x,94,4))+
 l('M17 35Q2 34 5 19Q6 14 25 14',ink,7)+l('M17 35Q2 34 5 19Q6 14 25 14',gold,4)+
 r(8,32,126,14,4,B.edge)+r(10,31,122,8,2,A.face)+
 each(5,i=>biscuit(36+11*i,22-(i%2)*9,1.04,gold,11*i))+mug(103,18,1.1,A.round,gold)+
 l('M18 47H127',gold,1.8),{surface:91});
const recordbox=piece('Gramophone',127,136,['#d38c43','#94544a'],({A,B,shade,gold,stud})=>
 shade()+r(14,107,99,22,6,B.round)+r(5,87,116,36,6,B.edge)+r(12,96,102,22,4,B.lo)+
 each(6,i=>r(19+i*7,99,3,14,1,gold,'none'))+stud(85,107,6)+stud(102,107,5)+
 r(6,81,114,11,4,B.face)+e(59,82,46,8,'#302638',ink,2)+e(59,82,38,5,'none','#786070',1.3)+e(59,82,13,4,A.edge)+
 l('M65 80L88 71Q114 72 113 59T95 49',ink,10)+l('M65 80L88 71Q114 72 113 59T95 49',gold,6)+stud(66,80,3)+
 p('M109 54C92 78 66 68 41 70L58 6C68 27 75 41 105 41Z',A.round,ink,2.5)+
 l('M59 28Q75 48 107 48M55 60Q83 57 101 52',A.hi,2.5)+
 put(40,38,e(0,0,31,36,gold,ink,2.5)+e(0,0,27,32,A.face,A.lo)+each(10,i=>put(0,0,l('M8 0L25 0',A.lo,1.6,.72),i*36))+
 e(7,2,13,16,A.lo,ink)+e(8,2,9,12,'#492a36'),-28)+
 glint(19,28,1.1)+glint(49,12,.72));

const gameboard=piece('Checkers',99,63,['#ad5a53','#548f88'],({A,B,shade,stud})=>
 shade(50,57,46,5)+r(4,44,91,14,4,A.round)+stud(49,53,2.6)+
 p('M4 46L17 9H82L95 46Q96 50 91 50H8Q3 50 4 46',A.edge)+
 put(20,13,each(6,j=>each(6,i=>{
   const dx=10+j*.48,x=i*dx-j*1.44,y=5.4*j;
   return p(`M${x} ${y}h${dx+.2}l${(i-2)*.48} 5.5h${-dx-.6}Z`,(i+j)%2?'#744049':light,'none')
 })))+
 row([[26,13],[46,13],[66,13],[36,20],[59,20],[70,26],[27,31],[51,31],[41,40],[65,40],[17,40]],(x,y)=>{
   const c=y<30?A:B;
   return e(x,y+2,5,3,c.lo,ink,1.15)+e(x,y,5,2.8,c.face,ink,1.15)+e(x,y,2.8,1.4,'none',c.hi,.74)
 }));
const guestbook=piece('Guest book',117,90,['#845777','#49726b'],({A,B,gold,shade})=>
 shade(57,82,55,7)+
 p('M4 74L15 36Q30 29 55 40Q74 29 99 36L110 77Q89 74 62 85H49Q32 76 4 80Z',A.round)+
 p('M8 68L16 32Q37 25 56 37Q70 25 95 32L106 68V75Q79 70 57 79Q36 71 8 75Z','#eec894')+
 p('M56 38Q40 26 19 31L9 69Q35 65 56 76Q78 66 105 70L94 31Q70 27 56 38Z',cream)+
 l('M56 38V76','#9c6a42',2)+
 each(4,i=>put(0,6*i,l('M22 41Q33 39 50 46M63 45Q77 39 91 41','#a76b4d',1.3,.69)))+
 p('M43 69L35 86L41 83L47 87L52 72Z',A.edge,ink,1.1)+
 p('M69 52Q76 11 114 3L104 22L97 23L102 26Q92 42 69 52Z',B.edge,ink,1.8)+
 l('M63 62Q85 28 106 10',ink,3)+l('M63 61Q85 28 106 10',gold,1.7)+
 l('M28 56Q20 65 34 58T48 60',A.lo,1.8));
const cookiejar=piece('Cookie jar',76,90,['#75a4a1','#be634e'],({A,B,gold,shade,grad})=>{
 const dough=grad('r','#ffdf85','#b8613e','#793239');
 return shade(38,83,35,7)+p('M13 23L63 23V30Q72 33 72 44L70 74Q69 86 38 85Q6 87 6 74L4 44Q4 35 13 30Z',A.face)+
 row([[21,68],[40,70],[56,65],[16,51],[43,54],[56,45],[32,40]],(x,y)=>biscuit(x,y,1.07,dough,y*5))+
 p('M12 35Q13 67 64 74Q22 91 8 68V42Z',A.hi,'none',0,.27)+l('M12 43L13 63M64 48L63 56',cream,3,.82)+
 r(16,45,44,21,8,cream,A.lo,1.6)+moon(38,55,.85,B.base)+glint(24,54,.56,B.base)+glint(51,54,.56,B.base)+
 dot(38,10,7,gold,ink)+p('M7 23Q8 12 26 13H51Q67 13 69 23Z',B.face)+r(7,21,62,9,4,B.edge)+l('M11 24H64',gold,2);
});
const catbed=piece('Kitten nest',132,77,['#d78f64','#677ca8'],({A,B,shade,gold})=>
 shade(66,68,61,8)+p('M11 52Q2 16 23 4L42 19Q63 12 91 19L110 4Q126 21 121 52Z',A.face)+
 p('M17 30L24 12L40 26ZM115 30L107 12L93 26Z',B.edge,A.lo,1.4)+
 e(66,43,56,19,B.lo,ink,2.2)+e(66,50,49,18,B.face,ink,1.7)+
 l('M27 47Q42 36 77 39',B.hi,2)+
 p('M6 31C14 53 39 41 54 52Q65 57 77 52C93 40 117 53 126 31Q137 71 93 72H38Q-1 73 6 31Z',A.round,ink,2.3)+
 l('M11 51Q25 64 49 61M82 60Q110 63 121 50',A.hi,2.5)+
 row([[58,57],[64,54],[70,54],[76,57]],(x,y)=>dot(x,y,2.6,gold))+e(67,63,7,4.5,gold));
const teaSet=piece('Tea for two',134,85,['#4d9287','#d67352'],({A,B,shade,gold,stud})=>
 shade(67,76,64,8)+e(67,66,64,14,B.round,ink,2)+e(67,63,63,12,B.edge,ink)+
 l('M80 36Q113 9 110 37Q107 58 81 50',ink,12)+l('M80 36Q113 9 110 37Q107 58 81 50',gold,8)+
 p('M53 37Q29 41 21 23L11 26Q27 52 47 56Z',A.round)+
 p('M44 23Q19 40 43 61Q67 70 88 61Q112 39 86 23Z',A.face)+l('M39 34Q62 42 91 34M40 56Q68 64 90 55',gold,2)+
 moon(66,48,.91,gold)+glint(55,44,.57)+glint(75,48,.66)+
 stud(65,10,6)+p('M40 24Q45 10 66 14Q89 11 91 24Z',B.face)+r(39,21,53,6,3,gold)+
 mug(24,57,.91,A.face,gold)+mug(107,60,.95,cream,gold));
const stringlight=piece('Festival lights',253,86,['#ffb75b','#fa8b76'],({A,B,lit})=>
 l('M5 7Q127 70 248 7',ink,4)+l('M6 6Q127 69 247 6','#b97854',1.7)+
 each(9,i=>{
  const u=.071+i*.107;
  const c=i%2?B:A;
  return put(5+u*243,7+126*u*(1-u),l('M0 0V10',ink,3)+
    (lit?dot(0,19,21,c.base,'none',0,.12)+dot(0,19,14,c.base,'none',0,.26):'')+
    r(-4,7,8,7,2,'#996249',ink,1.3)+
    e(0,20,7.6,9.6,lit?c.face:c.lo,ink,1.5)+
    (lit?e(0,20,4.6,6.5,c.hi)+glint(-1,18,.75):l('M-3 15L0 20L3 15',c.hi,1.3)),(4-i)*3)
 }));
const chalkboard=piece('Cafe menu',102,128,['#33655e','#b77047'],({A,B,shade,gold,stud})=>
 shade(51,120,47,7)+l('M79 23L96 114M23 23L6 114',ink,11)+l('M79 23L96 114M23 23L6 114',B.base,7)+
 r(11,7,10,115,3,B.round)+r(81,7,10,115,3,B.round)+r(10,9,82,97,4,B.edge)+r(17,16,68,83,3,A.face)+
 stud(16,13,2)+stud(86,13,2)+
 l('M25 29Q50 17 76 29M24 91H78',light,1.4,.72)+
 l('M32 38H62L60 53Q49 62 35 54L32 38M61 41Q77 37 69 46L61 49M29 58Q48 65 68 58M38 34Q42 31 38 27M49 33Q53 31 49 27M57 34Q61 32 57 28',cream,1.9)+
 moon(47,47,.57,light)+each(3,i=>put(26,69+i*8,l(`M0 0H${24+i%2*8}M38 0H49`,cream,2,.86)))+
 glint(25,45,.66)+glint(75,54,.72)+r(9,101,84,7,2,B.edge)+r(25,97,16,4,2,cream,ink,1)+r(43,97,9,4,2,gold,ink,1));
window.DuskParlorArt={chair,stool,booth,cushionSeat,bistro,dining,lowtable,teacart,recordbox,gameboard,guestbook,cookiejar,catbed,teaSet,stringlight,chalkboard};

})();
