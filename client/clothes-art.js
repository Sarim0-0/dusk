// Outfits fit the 120 × 160 articulated traveler. Legs and arms keep separate joints.
window.DuskClothesOptions={
 top:['Peacoat','Tee','Pocket tee','Breton','Polo','Hoodie','Sweater','Blouse','Waistcoat','Henley','Sailor','Corset','Tunic','Cable knit'],
 outer:['None','Denim jacket','Blazer','Raincoat','Puffer','Café apron','Garden apron','Wizard cape','Haori','Bomber','Cardigan','Overalls'],
 bottom:['Trousers','Jeans','Shorts','Cuffed chinos','Joggers','Cargo pants','Flared jeans','Pleated skirt','Midi skirt','Maxi skirt','Bubble skirt','Plaid skirt','Culottes','Leggings'],
 socks:['Solid','Ankle','Stripes','Hearts','Argyle','Ruffles','Bare legs'],
 shoes:['Lace boots','Sneakers','High tops','Loafers','Mary Janes','Rain boots','Slippers','Sandals','Ballet flats','Wing boots','Platforms','Clogs'],
 neck:['Scarf','None','Neckerchief','Bow tie','Tie','Pendant','Pearls','Ruffle','Headphones'],
 bag:['Satchel','None','Backpack','Tote','Camera','Star purse','Flower basket','Messenger','Wings'],
 wrist:['None','Bracelet','Watch','Gloves','Mittens','Lace cuffs','Gauntlets'],
 pattern:['None','Stripes','Dots','Plaid','Hearts','Stars','Flowers','Diamonds','Waves','Pinstripes'],
 badge:['None','Moon','Star','Heart','Daisy','Leaf','Coffee','Bow','Medal'],
 belt:['None','Leather','Buckle','Sash','Chain','Tool belt']
};
window.DuskClothesArt=function(o,h){
 'use strict';
 const {id,ink,deep,cream,tint,shade,path,flat,line,oval,dot,group,trans,place,star,many,wash,face,moon,flower}=h;
 const {top,outer,bottom,socks,shoes,bag,neck,badge,pattern,wrist,belt,coat,accent,outerColor:oc,pantsColor:pc,
   bagColor:bc,gloveColor:gc,shoeColor:sc,sockColor:sk,soleColor:sole,patternColor:print,metalColor:mc,neckColor:nc,beltColor:lc}=o;
 const wool=wash('shirt',coat),jacket=wash('jacket',oc),denim=wash('denim',pc),shoe=wash('shoe',sc),trim=wash('trim',accent),
  scarf=wash('wrap',nc),leather=wash('leather',bc),metal=wash('button',mc),glove=wash('glove',gc);
 const stitch=shade(coat,.59),shine=tint(coat,.53),rim=tint(oc,.57),edge=tint(sc,.56),gleam=tint(bc,.57),cuff=tint(pc,.56);
 const pin=(x,y,r=2)=>dot(x,y,r,metal,shade(mc,.69),1.1)+dot(x-.5,y-.55,r*.3,cream);
 const heart=(x,y,c,k=1)=>place(x,y,path('M0-3C-5-10-13-1 0 7C13-1 5-10 0-3Z',c,shade(c,.58),1.2),k);
 const nova=(x,y,c,k=1)=>place(x,y,path('M0-9L3-3L10-2L5 3L6 10L0 7L-6 10L-5 3L-10-2L-3-3Z',c,shade(c,.65),1.3)+star(-2,1,.48),k);
 const bow=(x,y,c,k=1)=>place(x,y,path('M0-2Q-12-13-11-3L-10 4Q-9 8 0 3Q10 9 11 3L11-5Q10-11 0-2Z',c,ink,1.7)+line('M-6-2L-1 0L5-2',tint(c,.59),1.5)+pin(0,0,2.9),k);
 const mirror=s=>s+trans('translate(121 0) scale(-1 1)',s);
 const front=s=>group('Front',s),back=s=>group('Back',s);
 const stitchLine=(d,c,w=1.2)=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" stroke-dasharray="2 3" fill="none"/>';
 const custom=o.garment&&window.DuskLoomArt(o,h),dress=custom&&o.garment.cut>=5;
 const skirt=dress||bottom>=7&&bottom<=11;
 const shorts=!dress&&(bottom===2||bottom===12);
 function sock(){
  if(socks===6)return '';
  const y=socks===1?18:9;
  return path('M-7 '+y+'h14v14H-7Z',sk,ink,1.4)+line('M-6 '+(y+1)+'h12',tint(sk,.5),1.2)+[
   '','',line('M-6 12H6M-6 16H6',accent,2),heart(0,14,accent,.59),
   path('M-6 14L-2 9L2 14L-2 19Z',accent,shade(sk),.8)+line('M0 10L6 16M0 18L6 12',cream,1),
   path('M-9 8H8L10 12Q8 16 4 13Q0 17-3 13Q-10 16-9 8Z',tint(sk,.63),ink,1.3)+bow(-5,12,accent,.39),''
  ][socks]
 }
 function shoeArt(){
  const base=path('M-8 29Q-1 30 15 28L15 31Q9 34-8 32Z',sole,ink,1.7);
  const hightop=path('M-8 16L7 16L8 22Q17 23 15 30Q12 32-8 30Z',shoe)+line('M-5 20V25',edge,1.7);
  const low=path('M-8 20Q-3 24 6 20Q18 21 15 29Q11 32-8 30Z',shoe);
  const open=path('M-7 19H6Q14 21 13 28H-7Z',socks===6?face:sk,ink,1.6);
  const runner=path('M5 23Q16 20 15 28Q10 30 5 28Z',sole,ink,1.2)+line('M-4 25L1 27L6 23',accent,2.1);
  const laces=line('M2 22H7M3 25L8 24',tint(sole,.65),1.6);
  const collar=path('M-10 14Q-5 12 8 14L9 19Q-1 21-10 19Z',sole,ink,1.6)+line('M-7 16L-1 16',tint(sole,.67),1.5);
  switch(shoes){
   case 1:return low+runner+base;
   case 2:return hightop+runner+base+line('M-7 17L7 17',sole,2)+nova(-3,21,sole,.37);
   case 3:return low+base+path('M-4 22L7 21L9 24L-3 26Z',shade(sc,.36),ink,1.25)+line('M1 23H6',mc,1.65);
   case 4:return open+path('M-8 22Q-5 28 3 26Q5 19 12 23Q16 25 15 30H-8Z',shoe)+line('M-2 22L0 28',sc,3)+pin(-1,24,1.7)+base;
   case 5:return path('M-9 11H8V22Q17 23 15 30H-8Z',shoe)+line('M-9 13H8',sole,3.3)+line('M-5 17V24M10 24L12 25',edge,2.1)+base;
   case 6:return low+base+oval(7,23,8,6,shoe,ink,1.6)+oval(3,17,2.5,5,shoe,ink,1.5)+oval(9,17,2.5,5,shoe,ink,1.5)+dot(5,22,1.1,ink)+dot(11,22,1.1,ink)+dot(8,24,1.3,accent);
   case 7:return open+line('M-8 23L4 26M-4 28L6 21M7 28L11 23',ink,5)+line('M-8 23L4 26M-4 28L6 21M7 28L11 23',sc,2.8)+pin(0,25)+base;
   case 8:return open+path('M-8 21Q-4 30 4 25Q12 20 15 26Q18 33-8 32Z',shoe)+line('M-6 30H11',sole,1.6)+bow(7,23,accent,.48);
   case 9:return hightop+base+laces+path('M-4 25Q-16 24-17 12Q-13 13-9 16L-10 11Q0 17-4 25Z',sole,ink,1.4)+line('M-13 17L-7 22',sc,1.5)+nova(-4,21,mc,.38);
   case 10:return hightop+laces+path('M-9 26Q0 28 15 25L16 32H1L-2 30L-3 32H-9Z',sole)+line('M-6 29H11',shade(sole),1.3);
   case 11:return open+path('M-8 26L-2 25Q-2 17 10 20Q17 21 15 30H-8Z',shoe)+line('M-7 20L0 24',sole,2.75)+pin(0,24)+dot(6,23,1,ink)+dot(10,23,1,ink)+base;
   default:return hightop+base+collar+laces
  }
 }
 const boot=shoeArt();
 function leg(left){
  const x=left?49:72,side=left?'L':'R';
  const skin=path('M-7 0H7V23H-7Z',face);
  const thigh=path('M-9 0Q-10 7-8 13Q0 17 8 13Q10 8 9 0Z',denim);
  let up=thigh,shin=path('M-7 10H7L8 22H-7Z',denim,ink,1.8);
  if(skirt||shorts){
   up=skin+(shorts?path('M-10 0H10L11 '+(bottom===2?11:16)+'Q2 '+(bottom===2?15:20)+'-11 '+(bottom===2?11:16)+'Z',denim)+line('M-8 '+(bottom===2?9:14)+'q8 3 16 0',cuff,1.8):'');
   shin=sock()
  }else switch(bottom){
   case 1:up+=stitchLine('M-6 3V12',cream);shin+=line('M-6 12L-5 19M-3 12L4 13',cuff,1.5);break;
   case 3:shin+=path('M-9 13H9V18Q0 21-9 18Z',cuff,ink,1.5);break;
   case 4:up+=line('M-6 3V13',accent,2.5);shin+=line('M-6 11V16',accent,2.4)+line('M-6 17H6',shade(pc),3);break;
   case 5:up+=path('M-10 4H2V13H-10Z',denim,ink,1.5)+line('M-9 6L-4 9L1 6',cuff,1.4)+pin(-4,8,1.4);break;
   case 6:shin=path('M-7 9H7L12 21Q0 25-13 21Z',denim)+line('M-6 12L-10 20',cuff);break;
   case 13:up=path('M-7 0H7V14H-7Z',denim);shin+=line('M-5 12V20',tint(pc,.29),1.3);break;
   default:shin+=line('M-5 12H4',cuff,1.3)
  }
  // Long trousers tuck into boots. Low cuts reveal a narrow sock cuff.
  if(!skirt&&!shorts&&[1,3,4,6,7,8,11].includes(shoes))shin+=line('M-6 19H6',socks===6?o.skin:sk,2.6);
  return group('Leg'+side,place(x,122,up)+group('Knee'+side,place(x,122,shin+boot)))
 }
 function skirtArt(){
  if(!skirt)return '';
  const y=[136,141,147,137,139][bottom-7],x=bottom===9?25:30;
  const shape=bottom===10?'M40 116C17 133 32 143 60 138Q102 143 81 116Z':'M41 116H80L'+(121-x)+' '+(y-2)+'Q60 '+(y+6)+' '+x+' '+(y-2)+'Z';
  let detail='';
  if(bottom===7||bottom===11)detail=many(6,i=>line('M'+(42+i*7)+' 121L'+(38+i*9)+' '+(y-2),i%2?cuff:shade(pc),1.6));
  if(bottom===11)detail+=line('M34 127Q60 134 87 127M31 133Q60 140 90 133',accent,1.6);
  if(bottom===9)detail=line('M45 124L36 141M78 124L84 140',shade(pc),1.7)+stitchLine('M31 143Q60 149 90 143',accent,1.8);
  if(bottom===8)detail=path('M53 122L43 142Q65 141 84 128L80 117Z',denim,ink,1.3)+line('M50 138L55 125',cuff);
  return path(shape,denim)+detail+line('M'+(x+6)+' '+(y-3)+'Q60 '+(y+1)+' '+(115-x)+' '+(y-3),cuff,1.5)
 }
 const jacketSleeve=outer&&![5,6,7,11].includes(outer);
 function arm(left){
  const x=left?41:80,short=!jacketSleeve&&top>=1&&top<=4;
  const cloth=jacketSleeve?jacket:wool,light=jacketSleeve?rim:shine;
  const puff=!jacketSleeve&&top===7||outer===4;
  let sleeve=short?
    path('M-8 8L2 13L-5 27L-15 23Z',face)+path('M-1 0Q-11-1-13 13Q-6 18 1 16Q12 1-1 0Z',cloth)+line('M-10 11L1 14',accent,1.8):
    path(puff?'M-1 0Q-12-2-12 8Q-22 13-16 23Q-13 29-3 25Q3 20 2 14Q12 4-1 0Z':outer===8?'M-1 0Q-9-2-21 19L0 30L6 10Q9 2-1 0Z':'M-1 0Q-9-2-12 11L-16 20Q-12 27-3 25L5 12Q8 2-1 0Z',cloth);
  sleeve+=line(short?'M-7 6L-9 9':'M-7 6Q-10 11-11 15',light,1.9);
  if(outer===4)sleeve+=line('M-12 9Q-6 14 3 12M-16 16Q-10 21-1 19',shade(oc));
  if(outer===9)sleeve+=line('M-6 4L-14 18',accent,3);
  if(outer===1)sleeve+=stitchLine('M-6 4L-14 18',cream);
  const covered=[3,4,6].includes(wrist);
  const hand=path(wrist===4?'M-14 21Q-23 31-15 35Q-9 37-7 32Q1 32-4 24Z':'M-14 22Q-22 30-14 33Q-10 35-7 31Q-1 31-5 24Z',covered?glove:face,ink,1.7);
  const cuff=path('M-16 17Q-11 21-4 21L-5 27Q-13 28-19 22Z',covered?glove:trim,ink,1.7)+line('M-15 21L-10 23',covered?tint(gc,.58):tint(accent,.61),1.4);
  const detail=[
   '',line('M-17 23Q-12 27-5 26',gc,2.8)+pin(-12,25,2.1),
   line('M-17 22L-6 26',gc,4.8)+dot(-12,24,4.2,metal,ink,1.3)+dot(-12,24,3,cream)+line('M-12 22V24L-10 25',ink,1.1),
   line('M-15 28L-16 30M-12 29L-13 31',tint(gc,.6),1.2),heart(-12,29,accent,.55),
   path('M-17 19L-4 23Q-1 31-8 28Q-12 32-15 27Q-23 27-17 19Z',glove,ink,1.4)+dot(-15,24,1.2,cream)+dot(-9,26,1.2,cream),
   path('M-14 11L-1 16L-6 28L-18 22Z',glove)+line('M-14 14L-4 18M-15 19L-6 23',mc,2)+pin(-10,19)
  ][wrist];
  return group(left?'ArmL':'ArmR',trans('translate('+x+' 94)'+(left?'':' scale(-1 1)'),(custom?custom.sleeve:sleeve)+hand+(!custom&&!short||covered?cuff:'')+detail))
 }
 function weave(d){
  if(!pattern)return '';
  const p=id+'weave';
  const unit=[
   '',flat('M0 2H10V5H0Z',print),dot(3,3,2.2,print)+dot(8,8,1.5,print),
   line('M3 0V10M0 3H10',print,2.6)+line('M8 0V10M0 8H10',print,.85),heart(5,5,print,.6),
   nova(5,5,print,.42),many(5,i=>trans('rotate('+i*72+' 5 5)',oval(5,2.7,1.5,2.15,print)))+dot(5,5,1.3,mc),
   flat('M5 0L10 5L5 10L0 5Z',print),line('M-1 2Q5 9 11 2',print,2.3),line('M3 0V10M8 0V10',print,1.4)
  ][pattern];
  return '<defs><pattern id="'+p+'" width="10" height="10" patternUnits="userSpaceOnUse">'+unit+'</pattern></defs><g opacity=".78">'+flat(d,'url(#'+p+')')+'</g>'
 }
 function blouse(){
  const d=top===0&&!outer&&!skirt&&!belt?'M38 93Q55 84 81 92Q84 104 89 127Q79 135 66 132L63 128L60 133Q45 135 32 127Z':
   top===12&&!belt?'M38 93Q60 84 82 93L89 124L81 122L77 131L61 126L44 131L39 122L32 124Z':
   [5,6,13].includes(top)?'M38 93Q60 84 82 93Q92 114 82 120L82 124Q62 128 38 124V120Q30 115 38 93Z':
   'M38 93Q55 84 81 92L85 122Q62 128 36 122Z';
  const hem=line('M39 119Q60 124 82 119',shine,1.7);
  const v=path('M43 91L62 113L80 91Z',trim,stitch,1.5);
  const pocket=(x,y)=>place(x,y,path('M-6-5H6V3L0 7L-6 3Z',trim,stitch,1.4)+line('M-5-2H5',tint(accent,.54),1.2));
  const torso=path(d,wool,ink,2.25)+weave(d)+line('M40 101L38 111',shine,1.6);
  let details='';
  switch(top){
   case 0:details=line('M61 98V123M65 98V121',stitch,1.4)+pin(68,108,2.4)+pin(68,116,2.4)+line('M39 116L47 112M75 113L81 116',shine,2.4);break;
   case 1:details=line('M41 95Q61 110 80 95',accent,3)+hem;break;
   case 2:details=pocket(72,110)+hem;break;
   case 3:details=many(4,i=>line('M39 '+(99+i*6)+'q22 7 43 0',accent,2.9));break;
   case 4:details=mirror(path('M40 94L50 106L60 98L53 92Z',trim,ink,1.5))+line('M61 99V112',stitch,2)+pin(61,104)+pin(61,110);break;
   case 5:details=path('M44 118L51 110H70L77 118Q61 122 44 118Z',wool,stitch,1.6)+mirror(line('M51 97L52 110',accent,2)+pin(52,109))+hem;break;
   case 6:details=hem+many(9,i=>line('M'+(40+i*5)+' 120l0 4',stitch,1.1))+line('M42 95Q60 106 79 95',accent,4);break;
   case 7:details=mirror(path('M39 93Q44 113 61 97L52 92Z',trim,ink,1.4))+many(3,i=>pin(61,104+i*7));break;
   case 8:details=v+line('M46 97L62 116L78 97M62 116V123',shine,2)+pin(62,118)+line('M41 112L51 113M72 113L80 112',stitch,2.3);break;
   case 9:details=line('M42 94Q61 107 79 94M62 101V115',stitch,2.7)+many(3,i=>pin(62,103+i*6))+hem;break;
   case 10:details=v+line('M44 98L62 117L78 98',cream,1.7)+bow(62,108,accent,.76);break;
   case 11:details=path('M36 104Q46 99 60 106Q74 99 85 104L81 121L60 126L40 121Z',trim)+mirror(line('M44 105L47 119M51 106L53 120',tint(accent,.58),1.6))+many(3,i=>line('M56 '+(106+i*5)+'l9 5m0-5l-9 5',cream));break;
   case 12:details=path('M43 94L62 108L77 94L64 103Z',trim)+line('M42 95L62 112L77 97M62 111V119',stitch,1.7)+pin(62,112);break;
   case 13:details=many(4,i=>place(45+i*10,99,line('M0 0C-10 10 10 12 0 21',shine,2.2)+line('M0 0C10 10-10 12 0 21',stitch,1.4)))+hem;break
  }
  return torso+front(details)+back(top===5?path('M39 96Q60 109 81 96L78 110Q66 119 60 121Q39 112 39 96Z',wool):hem)
 }
 function layer(){
  if(!outer)return '';
  if(outer===5||outer===6||outer===11){
   const apron=outer!==11;
   const bib=path(apron?'M46 98H75L76 113L84 132Q61 137 36 132L45 113Z':'M44 101H77V114L83 125H38L44 114Z',jacket);
   const straps=mirror(line('M45 91L50 105',ink,7.1)+line('M45 91L50 105',oc,4.4)+pin(50,103));
   const pocket=path('M49 110H72V118Q61 127 49 118Z',oc,shade(oc),1.4)+stitchLine('M51 116Q60 123 70 116',rim);
   const details=outer===5?line('M40 128Q61 133 81 128',rim,2):outer===6?flower(66,111,.65)+flower(55,110,.75):line('M57 116H65',mc,1.7);
   return front(bib+straps+pocket+details)+back(mirror(line('M44 92L72 121',ink,7)+line('M44 92L72 121',oc,4.5))+bow(60,119,oc,.84))
  }
  const side=[
   '', 'M39 91L54 95L49 125L32 122Z',
   'M38 91L53 94L60 118L49 131L31 127Z',
   'M38 91L57 94L53 134L28 130Z',
   'M37 94Q43 87 55 94Q59 97 55 104Q59 109 55 115Q59 123 52 126L37 126Q30 124 32 116Q28 110 34 104Q31 96 37 94Z',
   '','',
   'M36 91L58 95Q56 114 29 131L25 124Z',
   'M38 91L55 93L48 130L30 126Z',
   'M37 93L54 94L55 118L49 125L35 121Q28 110 37 93Z',
   'M37 92L47 91Q54 107 61 116L56 128L32 124Z'
  ][outer];
  const seam=shade(oc,.59);
  let trimArt='';
  switch(outer){
   case 1:trimArt=path('M38 104H49L44 110L38 108Z',jacket,seam,1.2)+stitchLine('M52 98L47 123',cream)+pin(43,108,1.5);break;
   case 2:trimArt=path('M40 97L52 92L59 117L40 104L47 102Z',jacket,seam,1.4)+line('M36 117L46 115',rim);break;
   case 3:trimArt=line('M33 123L52 126',cream,3)+pin(49,108)+pin(48,118);break;
   case 4:trimArt=line('M34 104Q45 108 55 104M32 115Q46 119 55 115',seam,1.8)+line('M37 99L41 97M53 100V123',rim,2);break;
   case 7:trimArt=nova(38,114,mc,.57)+star(45,104,.6)+star(32,122,.54);break;
   case 8:trimArt=line('M53 96L46 127',accent,4)+flower(39,116,.61);break;
   case 9:trimArt=line('M36 118L51 121M52 97V117',accent,3)+pin(43,105,2.3);break;
   case 10:trimArt=line('M40 95L58 116L54 126M35 121L52 124',rim,2.6)+line('M37 112L45 115',seam,1.6);break
  }
  const full=path(outer===7?'M39 92H81L96 130Q57 142 25 130Z':'M38 94H83L87 122Q60 132 33 122Z',jacket)+line('M38 101Q61 110 83 101',rim,1.5);
  return front(mirror(path(side,jacket,ink,1.8)+trimArt))+back(full)
 }
 function waist(){
  if(!belt)return '';
  const d='M35 116Q60 123 86 116L87 121Q60 129 34 121Z';
  const band=path(d,lc,ink,1.45);
  switch(belt){
   case 1:return band+front(pin(62,122,2.9)+dot(70,121,1,ink)+dot(75,120,1,ink));
   case 2:return band+front(path('M56 117H68V126H56Z',metal,ink,1.4)+flat('M59 120H65V123H59Z',lc)+line('M62 121H68',mc));
   case 3:return path('M35 112Q58 118 85 112L87 123Q61 129 33 123Z',lc)+line('M38 116Q60 122 82 116',tint(lc,.46),2)+front(bow(47,121,lc,.87));
   case 4:return line('M35 116Q60 123 85 116',lc,2.5)+front(many(9,i=>pin(39+5.3*i,117+Math.sin(i*Math.PI/8)*7,1.85))+nova(60,127,mc,.56));
   case 5:return band+front(pin(60,122,3)+mirror(path('M38 116L51 117L50 129L36 127Z',lc,ink,1.4)+line('M38 119L50 120',tint(lc,.48))+pin(44,122,1.7)))
  }
 }
 const wrap=path('M36 88Q54 82 85 89C95 101 75 108 57 105Q31 104 36 88Z',scarf,ink,2.2)+line('M43 99Q62 106 81 98',shade(nc,.61),1.6)+line('M47 98Q57 101 65 99',tint(nc,.71),1.65)+line('M72 101L74 104M77 99L79 102',tint(nc,.63),1.45);
 const tail=neck===0?group('Tail',path('M40 92Q28 106 13 96L14 105L8 109Q31 121 48 101Z',scarf)+line('M16 110L19 102M20 111L23 103',tint(nc,.68),2)):'';
 function collar(){
  switch(neck){
   case 0:return wrap;
   case 1:return '';
   case 2:return path('M36 92Q59 102 85 91L71 104L62 110L38 99Z',scarf)+line('M45 98L62 106L76 99',tint(nc,.58),1.6)+pin(62,104);
   case 3:return front(bow(63,100,nc,1.17));
   case 4:return front(path('M56 95L70 95L66 103L69 114L63 119L57 114L60 103Z',scarf)+line('M59 103L66 103M59 113L67 108',tint(nc,.56)));
   case 5:return front(line('M42 94Q61 121 81 94',ink,3)+line('M42 94Q61 121 81 94',mc,1.6)+dot(61,108,5.3,metal,ink,1.1)+dot(61,108,3.6,nc)+star(60,107,.46));
   case 6:return many(11,i=>dot(42+4*i,95+Math.sin(i*Math.PI/10)*9.4,2.8,scarf,ink,1.1));
   case 7:return many(8,i=>oval(41+i*6,94+Math.sin(i*Math.PI/7)*7.2,5.4,5.7,scarf,ink,1.1))+front(pin(62,103,3.2));
   case 8:return line('M39 94Q60 111 82 94',ink,7)+line('M39 94Q60 111 82 94',nc,4)+mirror(oval(42,98,7.6,9.6,scarf,ink,1.8)+dot(42,98,4.8,metal,ink,1.3)+star(42,97,.55))
  }
 }
 function brooch(){
  if(!badge)return '';
  const x=outer===5||outer===6?69:75;
  return front(place(x,109,[
   '',place(0,0,moon,.79),nova(0,0,mc,.69),heart(0,0,accent,.91),flower(0,0,.71),
   path('M-3 6Q-8-6 6-8Q9 4-3 6Z',trim,ink,1.4)+line('M-4 7L3-3',cream,1.5),
   dot(5,-1,3.3,'none',ink,1.7)+path('M-6-4H5Q6 6 0 6Q-6 6-6-4Z',cream,ink,1.3)+oval(0,-4,5.5,1.7,'#773c3c',ink,1.1)+heart(-1,1,accent,.32),
   bow(0,0,accent,.71),path('M-6-5H6L4 8L0 5L-4 8Z',trim,ink,1.5)+pin(0,-2,5.6)+star(0,-2,.64)
  ][badge]))
 }
 const strap=(d,w=3.6)=>line(d,ink,w+2.2)+line(d,bc,w)+line(d,gleam,1);
 const pouch=path('M37 116Q38 112 55 116Q60 117 56 129Q55 134 38 131Q33 130 37 116Z',leather,ink,1.9)+
    path('M36 115Q46 112 58 116L57 122Q47 128 36 121Z',bc,shade(bc,.58),1.5)+line('M39 117L54 118',gleam,1.4)+pin(47,123,2.7);
 const pack=path('M40 126V106C40 93 79 92 81 106V126Q60 132 40 126Z',leather)+path('M46 113Q61 110 75 113V124Q61 127 46 124Z',bc,ink,1.5)+
   line('M45 105Q59 99 76 104M48 115H72',gleam,2)+pin(69,117,2)+nova(60,107,mc,.58);
 function carry(){
  switch(bag){
   case 1:return '';
   case 2:return front(mirror(strap('M44 95L43 112L38 116',4.3)+pin(43,105)))+back(pack);
   case 3:return strap('M41 94Q27 101 32 121M43 94L47 119',2.4)+group('Pouch',path('M27 113L54 116L52 134Q33 137 28 131Z',leather)+line('M31 118L49 120',gleam)+heart(40,126,accent,.79));
   case 4:return front(strap('M40 93L57 121L79 94',2.5)+path('M48 115H56L58 112H66L69 115H75V131H48Z',leather)+dot(62,123,7,metal,ink,1.6)+dot(62,123,5,deep)+dot(61,121,2.1,cream)+pin(52,118,1.6));
   case 5:return strap('M75 97L43 120',2.3)+group('Pouch',nova(43,124,bc,1.4)+pin(43,124,3.5));
   case 6:return strap('M44 97L37 121',3)+group('Pouch',line('M25 121Q35 96 49 118',bc,3)+flower(31,118,.91)+flower(45,117,.98)+flower(37,111,.78)+path('M23 118Q36 122 53 118L49 133Q37 137 27 132Z',leather)+many(3,i=>line('M'+(26+i)+' '+(122+i*4)+'q12 3 '+(25-i*2)+' 0',gleam,1.4)));
   case 7:return strap('M72 95L42 124',5.2)+group('Pouch',path('M25 117L56 112L58 132L27 136Z',leather)+path('M24 116L56 111L57 119L41 126L25 123Z',bc,ink,1.6)+line('M28 118L51 114',gleam)+pin(42,124,2.9));
   case 8:return back(nova(61,109,mc,1.18));
   default:return strap('M75 97L45 119')+group('Pouch',pouch)
  }
 }
 const wings=bag===8?mirror(path('M45 106C26 83 10 96 6 85Q-1 101 11 109Q2 121 21 120Q17 130 34 125L47 117Z',leather)+
  line('M35 113Q15 109 9 96M33 117Q14 116 12 110M37 118L26 123',gleam,2)+star(18,102,.91)+star(26,113,.6)):'';
 const cape=outer===7?path('M35 94L23 116L13 134Q26 131 33 139Q43 136 52 141L60 137L72 141Q88 132 94 138L108 132L86 94Z',jacket)+
  line('M22 130L29 118M100 129L93 118',rim,2.3)+star(31,128,.96)+star(88,130,.77):'';
 const hood=top===5?path('M34 90Q18 98 42 108L82 105Q105 87 77 86Z',wool):'';
 const legs=leg(false)+leg(true);
 const torso=cape+wings+hood+tail+arm(true)+(dress?'':skirtArt())+(custom?custom.body:blouse())+layer()+waist()+carry()+collar()+brooch();
 return {legs,torso,above:arm(false)}
};
