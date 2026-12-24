// Original illustrations for the three artisan counters.
(function factory(){
'use strict';
const field=(name,...options)=>({name,options});
const menu={
 cafe:{label:'Coffee shop',item:'Coffee',fields:[
  field('Drink','Latte','Mocha','Matcha','Chai'),field('Flavor','Vanilla','Caramel','Berry','Mint'),field('Latte art','Heart','Fern','Star','Paw')]},
 florist:{label:'Flower shop',item:'Bouquet',fields:[
  field('Flower','Roses','Daisies','Tulips','Sunflowers'),field('Greenery','Eucalyptus','Fern','Lavender','Baby’s breath'),field('Tie','Bow','Twine','Lace','Heart charm')]},
 bakery:{label:'Bakery',item:'Pastry',fields:[
  field('Pastry','Cupcake','Donut','Cake slice','Cookie'),field('Glaze','Vanilla','Chocolate','Strawberry','Blueberry'),field('Topping','Cherry','Sprinkles','Almonds','Sugar stars')]}
};
let seq=0;
const path=(d,f,s='none',w=1.3,a=1)=>`<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${w}" opacity="${a}"/>`;
const line=(d,s,w,a=1)=>path(d,'none',s,w,a);
const oval=(x,y,rx,ry,c,a=1,s='none',w=1)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" opacity="${a}" stroke="${s}" stroke-width="${w}"/>`;
const group=(t,body,a=1)=>`<g transform="${t}" opacity="${a}">${body}</g>`;
const put=(x,y,art,angle=0,scale=1)=>group(`translate(${x} ${y}) rotate(${angle}) scale(${scale})`,art);
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const rows=(r,f)=>r.map(a=>f(...a)).join('');
const ink='#4a263a',ivory='#fff4d6',milk='#fffbe8';
function mix(c,t){
 return '#'+[1,3,5].map(i=>{
   const v=parseInt(c.slice(i,i+2),16);
   return Math.round(v+((t<0?0:255)-v)*Math.abs(t)).toString(16).padStart(2,'0');
 }).join('');
}
function draw(kind,picks,color,progress=3){
 const [style,flavor,top]=[0,1,2].map(i=>[0,1,2,3].includes(picks?.[i])?picks[i]:0);
 const base=typeof color==='string'&&/^#[a-fA-F\d]{6}$/.test(color)?color:'#82bdb0';
 const id='patisserie'+(++seq)+'-';
 let defs='';
 const gradient=(name,colors,d='d')=>{
   const tag=d==='r'?'radialGradient':'linearGradient';
   const attr=d==='r'?'cx=".34" cy=".19" r=".89"':d==='x'?'x2="1" y2="0"':d==='v'?'x2="0" y2="1"':'x2=".6" y2="1"';
   defs+=`<${tag} id="${id+name}" ${attr}>${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</${tag}>`;
   return `url(#${id+name})`;
 };
 const shaded=(k,c,d='r')=>gradient(k,[mix(c,.49),c,mix(c,-.35)],d);
 const satin=gradient('silk',[mix(base,-.23),mix(base,.34),base,mix(base,-.12),mix(base,-.45)],'x');
 const glaze=shaded('ceramic',base),dark=mix(base,-.5),light=mix(base,.58);
 const gold=gradient('gold',['#fff9bf','#ffda80','#ba7336','#f9be68'],'v');
 const pearl=gradient('pearl',['#ffffff','#fff3d7','#e4b99c'],'r');
 const wine=gradient('berry',['#ffb4ad','#ed5058','#aa233f','#681633'],'r');
 const stem=gradient('green',['#c8dd8e','#6eaa75','#315e5b']);
 const ribbon=gradient('bow',['#fed296','#e47865','#a33855']);
 const shadow=oval(149,231,111,17,'#20122d',.12)+oval(149,230,89,11,'#180d25',.17)+oval(148,229,62,7,'#201024',.25);
 const leaf=(x,y,a,s=1,c=stem)=>put(x,y,path('M0 0Q-16-19 0-42Q15-27 0 0Z',c,'#34534a',1)+line('M0-2V-30M0-10L-6-18M0-16L5-22',ivory,1,.55),a,s);
 const star=(x,y,a,s=1,c=gold)=>put(x,y,path('M0-10L3-3L11-3L5 2L7 10L0 6L-7 10L-5 2L-11-3L-3-3Z',c,'#985036',1),a,s);
 const heart=(x,y,a,s=1,c=wine)=>put(x,y,path('M0 10C-23-4-8-17 0-8C8-17 23-4 0 10Z',c),a,s);
 const blossom=(x,y,a=0,s=1,n=7,c=pearl)=>put(x,y,
   many(n,i=>put(0,0,path('M0 1C-13-6-9-25 0-23C9-25 12-6 0 1Z',c,'#925542',.65)+line('M0-6L0-15',milk,1.3,.6),i*360/n))+
   oval(0,0,7,7,gold,1,'#9f522f')+oval(-1,-2,3,2,ivory,.75),a,s);
 const gleam=(x,y,s)=>put(x,y,path('M0-10Q1-1 7 0Q1 1 0 10Q-1 1-7 0Q-1-1 0-10Z',milk),0,s);
 function coffee(){
   const liquid=['#ad6238','#572839','#70913a','#d88834'][style];
   const blend=gradient('blend',[mix(liquid,.24),liquid,mix(liquid,-.33)],'r');
   const stripe=['#ffecba','#cf7728','#ea5989','#7adbba'][flavor];
   const body=path('M207 104C282 53 297 176 210 179L210 158C269 151 266 92 215 126Z',satin,ink,2.4)+
     line('M225 101C268 79 298 155 221 173',light,3,.68)+
     path('M42 106Q42 184 103 212L106 222Q139 235 173 222L177 212Q229 190 230 106Z',satin,ink,2.4)+
     path('M52 127Q58 185 111 209Q61 176 66 134Z',milk,'none',1,.25)+
     line('M102 212Q136 223 177 212',dark,2)+line('M105 218Q136 230 173 218',gold,3.5)+
     line('M48 137C85 162 186 166 225 136',gold,2.4)+
     line('M57 157C88 184 185 187 219 157',dark,1.1,.44)+
     many(11,i=>{const t=(i-5)*.26;return put(136+79*Math.sin(t),166-21*(1-Math.cos(t)),path('M0-4L3 0L0 4L-3 0Z',stripe),-13*Math.sin(t),1)})+
     gleam(131,190,.9)+gleam(141,182,.4);
   const rim=oval(136,105,94,42,pearl,1,ink,2.4)+oval(136,105,91,39,'none',1,'#db9a55',1.6)+
    oval(136,105,85,35,'#966244')+oval(136,108,84,32,blend)+
    oval(136,108,78,28,'none',.7,stripe,2.7)+
    line('M79 112Q67 97 116 89M164 130Q203 124 202 111',ivory,2,.8)+
    many(16,i=>{const a=i*.39;return oval(136+73*Math.sin(a),108+25*Math.cos(a),i%3+1,1.1,milk,.78)});
   const pattern=[
    path('M0 24C-91-10-33-40 0-14C33-40 91-10 0 24Z',milk)+
    path('M0 18C-63-7-23-31 0-8C23-31 63-7 0 18Z',liquid)+heart(0,1,0,1.42,milk),
    line('M-34 17Q4 12 34-18',milk,3)+many(6,i=>put(-26+i*10,15-i*5,
      path('M0 0Q-17 0-14-14Q0-13 0 0ZM0 1Q10 12 19 4Q15-3 0 1Z',milk),0,1-i*.07)),
    group('scale(2.9 1.95)',star(0,0,0,1,milk)+star(0,0,0,.58,liquid))+gleam(38,-1,1)+gleam(-38,-1,.9),
    path('M-23 12Q-25 5-12 1Q0-10 12 1Q25 5 23 12Q21 19 0 15Q-21 19-23 12Z',milk)+
      rows([[-29,-6],[-11,-15],[11,-15],[29,-6]],(x,y)=>oval(x,y,7.3,5.5,milk))
   ][top];
   const steam=many(3,i=>put(98+i*36,68,line('M0 0C-21-22 17-31-1-51',ivory,3.4,.48)+line('M-4-3Q-16-15-3-26',ivory,1.2,.29),0,i===1?1:.76));
   let accent;
   if(!flavor)accent=put(210,85,line('M-9 11Q17-4 31-47M2 8Q0-11 10-49','#45262c',6)+line('M10-8L27-37M4-9L10-43','#ae7150',1.5)+blossom(-1,-3,18,1.06,5));
   if(flavor===1){
    const fudge=path('M-16-7L1-16L16-8V9L0 17L-16 9Z','#c7752e','#774121',1.5)+path('M-16-7L1-16L16-8L0 1Z','#ffd485')+path('M16-8V9L0 17V1Z','#a7542d')+line('M-11-7L0-12L11-7','#ffe8b1',2);
    accent=put(210,67,fudge,-13)+put(193,83,fudge,13,.93)+path('M211 78Q238 80 228 114Q218 153 211 134Q207 124 215 112L208 93Z','#d68b40','#90452a',1.3)+line('M215 133Q217 121 221 117','#ffe8a5',2);
   }
   if(flavor===2)accent=put(206,75,path('M-17-6C-18-23 19-24 19-7Q17 10 1 22Q-15 12-17-6Z',wine,ink,1.8)+
     many(10,i=>oval((i%3-1)*(9-i*.4),-8+Math.floor(i/3)*7,1.1,1.6,ivory,.85))+
     path('M0-9L-20-18L-5-18L-8-30L3-21L17-26L12-16L19-9L5-13Z',stem,'#36584c'),28,1.13);
   if(flavor===3)accent=leaf(200,88,-19,1.06)+leaf(201,88,23,1.23)+leaf(202,88,59,1.12)+leaf(202,88,86,.76);
   const saucer=oval(141,212,122,31,satin,1,ink,2.2)+oval(141,207,122,30,glaze,1,ink,1.6)+oval(141,207,114,25,'none',1,gold,2)+oval(141,212,84,16,dark,.49);
   return saucer+body+(progress?rim+(progress>2?put(136,108,pattern):'')+steam+(progress>1?accent:''):oval(136,105,94,42,pearl,1,ink,2.4)+oval(136,105,86,35,dark)+oval(136,113,73,25,light,.72));
 }
 function florist(){
  const sage=shaded('sage','#7bc1ad'),purple=shaded('purple','#a689ee');
  const yellow=shaded('sun','#ffc43b'),rose=shaded('rose','#fd7182');
  const paper=path('M124 184L40 100L78 60L127 66L158 31L258 91L173 203Z',satin,ink,2)+
    path('M61 124L35 86L82 75L143 51L201 56L265 98L172 197Z',pearl,ink,1.6)+
    many(12,i=>leaf(149,155,(i-5.5)*10,2.5,i%2?stem:sage));
  function sprig(x,y,angle,scale){
   let art=line('M0 0Q-2-32 0-73','#325c51',2.8)+line('M0 0Q-2-32 0-73','#9ebb7c',1);
   if(flavor===0)art+=many(6,i=>put(0,-18-i*10,oval(0,-8,8,11,sage,1,'#346659')+line('M0 0V-11',ivory,1,.6),(i%2?-1:1)*52));
   if(flavor===1)art+=many(7,i=>leaf(0,-11-i*9,51,.66-i*.056)+leaf(0,-13-i*9,-51,.66-i*.056));
   if(flavor===2)art+=many(8,i=>put(0,-30-i*6,oval(0,-4,4.7,8,purple,1,'#643976'),(i%2?-1:1)*32))+leaf(0,-15,-28,.7);
   if(flavor===3)art+=many(6,i=>{const dx=i===5?0:(i%2?-14:14),dy=-30-i*9;return line(`M0 ${dy+14}L${dx} ${dy}`,'#527658',1.4)+oval(dx,dy,5.7,5.7,pearl,1,'#a67c72')+oval(dx+6,dy-4,3,3,pearl)});
   return put(x,y,art,angle,scale);
  }
  const greens=rows([[95,129,-61,1],[104,109,-36,1.11],[128,93,-15,1.06],[158,118,6,1.28],[181,96,24,1.12],[204,115,55,1.13],[219,137,74,.84]],sprig);
  const roseHead=oval(0,0,23,21,wine,1,ink,1.4)+many(8,i=>put(0,0,path('M-19 10Q-28-11-13-20Q-4-26 12-15Q-8-17-19 10Z',i%2?rose:wine,'#a43550',1)+line('M-19-8Q-13-21-2-18','#ffbac0',1.5),i*74,1-i*.094))+line('M1 5Q10-4 1-5Q-9-5-3 2Q1 4 2 0','#ffaba5',2);
  const tulip=path('M0 24Q-26 19-19-21L-9-12L-1-26L10-12L19-20Q25 21 0 24Z',ribbon,ink,1.6)+path('M0 24Q-26 17-19-21Q6-6 6 17Z',rose,'#a43851')+path('M19-20Q25 20 0 24Q-11 10 19-20Z',wine,'#a43851')+line('M-16-11Q-17 7-8 13','#ffd6b7',2.1);
  const sun=blossom(0,0,0,1.14,12,yellow)+oval(0,0,12,12,'#613440',1,'#913f1f',1.6)+many(15,i=>oval(Math.sin(i*2.3)*Math.sqrt(i)*2.63,Math.cos(i*2.3)*Math.sqrt(i)*2.63,1.35,1.2,'#fcbf4f',.88));
  const head=[roseHead,blossom(0,0,14,1.06,10),tulip,sun][style];
  const blooms=rows([[100,78,-22,.97],[145,58,-6,1.04],[194,78,24,.97],[77,112,-34,.94],[223,115,29,.92],[122,117,-8,1.13],[171,105,12,1.18],[199,144,20,.82],[145,145,-5,.82]],(x,y,a,s)=>put(x,y,head,a,s));
  const wrap=path('M59 128Q137 147 187 185L181 227L144 240L100 182Z',glaze,ink,2)+
   path('M240 123Q163 132 116 186L124 235L163 240L201 186Z',satin,ink,2)+
   line('M225 131Q166 140 122 185M67 136L127 161',gold,2.4)+
   line('M134 187L130 227M162 190L158 230M170 194L178 220',dark,1.5,.65)+
   many(7,i=>gleam(141+(i*17)%41,180+(i*13)%40,.36));
  const ties=[
   path('M149 189L114 227L111 211L95 215L137 185L193 188L217 218L202 214L194 228Z',ribbon,ink,1.4)+
   path('M149 188C97 136 79 205 108 203Q133 204 149 188Q216 224 211 182Q208 153 149 188Z',ribbon,ink,1.8)+
   line('M113 183L146 189M195 181L161 190','#80324c',3)+oval(151,189,13,11,ribbon,1,ink,1.4)+gleam(146,184,.5),
   line('M111 188L189 178M113 181L185 194M114 184L189 187M114 191L182 182','#85502f',4)+line('M111 186L189 177M113 180L185 193M114 183L189 186M114 190L182 181','#ffe6a3',2)+line('M150 185Q119 209 127 216M150 185Q186 210 177 224M150 185C89 142 131 208 150 185C179 146 211 180 150 185','#eeb471',3)+oval(150,185,6,5,gold),
   many(10,i=>oval(112+i*8,189,6,7,pearl))+path('M104 174H196L184 191H117Z',pearl,'#dfa98a')+many(10,i=>oval(114+i*8,182,2.6,2.6,base))+blossom(151,185,14,.72),
   path('M105 176L195 175L186 190H115Z',gold,ink)+oval(150,189,6,9,'none',1,ink,2)+heart(150,207,3,1.68,gold)+heart(150,207,3,1.32,wine)+gleam(143,200,.55)
  ];
  return group('translate(9 5) scale(.94)',paper+(progress>1?greens:'')+(progress?blooms:'')+(progress>1?sprig(112,164,-63,.87)+sprig(194,156,62,.82):'')+wrap+(progress>2?ties[top]:''));
 }
function bakery(){
  const f=['#ffebc1','#663040','#f485a7','#9780e5'][flavor],edge=mix(f,-.46),lite=mix(f,.67);
  const cream=gradient('cream',[lite,f,mix(f,-.2),edge],'v');
  const ice=shaded('sugar',f),crumb=gradient('crumb',['#ffd784','#e4974e','#9f4a32'],'v');
  const crust=gradient('crust',['#ffc567','#ef8641','#bc5c2c','#fdaf4b'],'x');
  const plate=oval(150,209,130,35,satin,1,ink,2.1)+oval(150,203,131,34,glaze,1,ink,1.8)+oval(150,203,122,30,'none',1,gold,2)+oval(150,207,104,24,dark,.46);
  const cherry=line('M0-8Q-4-27 20-42','#52352e',3.2)+leaf(16,-39,103,.59)+
    path('M0-15C-30-24-28 17 0 19C28 17 31-24 0-15Z',wine,ink,1.9)+oval(-9,-6,5,3,'#ffddd2',.87)+gleam(-12,-3,.54);
  function sprinkle(x,y,a,s,i){
   const t=top===1?line('M-4 0H4',ink,5,.45)+line('M-4-1H4',['#f76087','#89f5e1','#ffcf43','#fffafa','#8664e4'][i%5],3.7):
    top===2?path('M-11 0Q-3-14 11 0Q0 10-11 0Z',pearl,'#a86138')+line('M-6 0H5','#d69b53',1.4):
      star(0,0,0,.83,i%3?gold:pearl);
   return put(x,y,t,a,s);
  }
  let cake,center,points=[];
  if(style===0){
   cake=path('M69 135Q149 120 231 135L207 207Q155 235 92 207Z',crust,ink,2)+
    many(10,i=>path(`M${74+i*16} 140L${96+i*11.8} ${205+13*Math.sin(i*.35)}L${102+i*11.8} ${206+13*Math.sin(i*.35)}L${81+i*16} 140Z`,'#793227','none',0,.46))+
    path('M67 148Q38 118 89 100Q63 87 123 71Q156 67 149 46Q192 59 191 83Q234 103 214 113Q258 148 208 156Q169 175 67 148Z',cream,ink,2.3)+
    path('M68 145Q218 175 224 118Q190 138 83 114Q45 126 68 145Z',ice,edge,1.4)+
    path('M87 101Q64 76 164 66Q214 73 211 95Q204 132 87 101Z',ice,edge,1.7)+
    path('M117 78Q101 60 151 53Q160 47 149 37Q198 45 181 68Q164 84 117 78Z',ice,edge,1.6)+
    line('M119 68Q127 60 139 60M93 90Q115 83 134 85M73 127Q85 121 104 125',lite,4,.93);
   center=[155,59];points=[[94,98],[117,88],[141,102],[171,92],[193,102],[77,134],[112,143],[151,137],[194,139],[208,122],[142,67],[173,61]];
  }else if(style===1){
   cake=oval(150,151,108,68,crumb,1,ink,2.4)+
    path('M43 145C20 53 219 32 254 106C266 131 259 168 241 162Q231 199 211 177Q198 200 179 185Q154 177 148 197Q127 213 115 177Q110 165 93 176Q71 181 72 159Q48 169 43 145Z',ice,edge,2.1)+
    oval(149,121,39,24,cream,1,edge,2)+oval(149,128,31,17,crumb,1,edge,2)+oval(149,134,27,9,'#783125')+
    line('M56 124Q66 84 125 80M174 79Q220 84 233 103M109 137Q138 168 181 141',lite,4,.86);
   center=[156,83];points=Array.from({length:18},(_,i)=>[150+81*Math.sin(i*.35),122+44*Math.cos(i*.35)]);
  }else if(style===2){
   cake=path('M43 101L253 88V181L104 222L43 186Z',crumb,ink,2.1)+
    path('M43 101L104 144V222L43 186Z',crust,ink,1.7)+
    path('M43 142L104 177L253 141V155L104 192L43 155Z',pearl,edge,1.4)+
    line('M45 154L104 190L252 153',f,5.5)+
    many(20,i=>oval(110+(i*37)%137,209-((i*37)%137)*.25-(i%3)*5,1.1+(i%2),1.5,'#823926',.43))+
    path('M43 101Q37 143 62 132Q86 182 104 154L128 151Q152 189 166 143L200 133Q221 167 231 123L253 113V88L103 118Z',cream,edge,1.6)+
    path('M43 101Q60 58 135 51L253 88L104 139Z',ice,edge,2)+line('M58 99Q84 66 132 62M106 130L210 95',lite,3.7);
   center=[132,82];points=[[77,97],[100,82],[120,105],[143,84],[103,117],[134,66],[160,103],[175,81],[203,90],[92,99]];
  }else{
   cake=oval(150,149,104,73,crumb,1,ink,2.4)+oval(150,136,104,72,crust,1,ink,2)+
    many(22,i=>oval(150+95*Math.sin(i*.285),136+65*Math.cos(i*.285),4,3.1,i%2?'#894226':'#ffd68b',.91))+
    oval(150,135,87,58,cream,1,edge,1.8)+oval(150,132,83,56,ice,1,edge)+
    line('M82 117Q105 79 167 88M214 153Q184 180 149 176',lite,4,.78);
   center=[152,122];points=Array.from({length:15},(_,i)=>[150+(i%2?36:68)*Math.sin(i*.91),132+(i%2?22:42)*Math.cos(i*.91)]);
  }
  const topping=top?points.map(([x,y],i)=>sprinkle(x,y,i*57,1,i)).join(''):put(...center,cherry,0,style===0?.91:1.13);
  if(!progress)return plate;
  if(progress===1)cake=[
    path('M67 130Q140 64 231 130L208 207Q147 236 92 207Z',crust,ink,2)+oval(149,132,85,28,crumb,1,ink,2)+many(9,i=>line('M'+(79+17*i)+' 154L'+(97+13*i)+' 207','#a25432',5,.55)),
    oval(150,151,108,68,crumb,1,ink,2.4)+oval(150,129,106,63,crust,1,ink,2)+oval(150,124,31,19,'#70312c',1,ink,2),
    path('M43 101L132 53L253 88V181L104 222L43 186Z',crumb,ink,2)+path('M43 101L132 53L253 88L104 145Z',crust,ink,2),
    oval(150,149,104,73,crumb,1,ink,2.4)+oval(150,136,104,72,crust,1,ink,2)
  ][style];
  return plate+cake+(progress>2?topping+gleam(225,88,.65)+gleam(79,78,.42):'');
 }
 const art=kind==='florist'?florist():kind==='bakery'?bakery():coffee();
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 260" aria-hidden="true" focusable="false" stroke-linecap="round" stroke-linejoin="round" fill="none"><defs>${defs}</defs>${shadow}${art}</svg>`;
}
window.DuskGoods={menu,draw};
})();
