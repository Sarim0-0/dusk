// Hairdresser at the quay. All silhouettes share the same moving head pivot.
window.DuskHairOptions={
 cut:['Short','Bob','Curls','Bun','Long waves','Pixie','High pony','Twin buns','Afro','Box braids','Locs','Buzz cut','Shag','Straight','Side braid','Twin tails','Mohawk','Bantu knots','Puff pony','Bald','Finger waves','Space bob','Cornrows','Mullet'],
 hat:['None','Beret','Wizard','Beanie','Flower','Baker','Cowboy','Crown','Wreath','Hijab','Cap','Straw hat','Bucket hat','Headphones','Cat ears','Top hat','Bandana','Sailor','Halo','Bow'],
 bangs:['Natural','Blunt','Swept','Parted','Coils','Wispy','Slick','Curtain'],
 streak:['None','Ribbon','Dip dye','Frost','Split','Sunset','Star dust','Stripes'],
 hairpin:['None','Star','Daisy','Moon','Bow','Twin clips','Leaf','Heart','Cherry','Pearl']
};
window.DuskHairArt=function(o,h){
 'use strict';
 const {ink,deep,cream,honey,tint,shade,path,flat,line,oval,dot,group,trans,place,star,many,gradient,wash,face,gold,rose,coin,moon,flower}=h;
 const {cut,hat,hair,streak,dye,pinColor,hatColor,hatTrim,metalColor}=o;
 const rim=tint(hair,.54),light=tint(hatColor,.62),darkHair=shade(hair,.64),hem=shade(hatTrim,.64),edge=tint(hatTrim,.70);
 const wool=wash('millinery',hatColor),scarf=wash('braidTrim',hatTrim);
 const base=wash('tresses',hair,.47);
 const special={
  2:()=>gradient('tips',[rim,hair,hair,dye,shade(dye,.34)],.50,.14,.94),
  3:()=>gradient('ice',[tint(dye,.54),dye,hair,shade(hair,.45)],.46,.08,.83),
  4:()=>gradient('split',[rim,hair,hair,hair,hair,dye,dye,dye,shade(dye,.36)],-.09,.51,1.07),
  5:()=>gradient('sky',[rim,hair,tint(hair,.4,dye),dye,tint(dye,.47,honey)],.66,.01,1.03)
 };
 const bangs=special[streak]?.()||base;
 const gem=(x,y,r=3,c=metalColor)=>dot(x,y,r,c,ink,1.4)+dot(x-r*.23,y-r*.39,r*.31,'#fffded');
 const both=s=>s+trans('translate(121 0) scale(-1 1)',s);
 const sweep=(d,c=bangs,w=9)=>line(d,ink,w+3.5)+line(d,c,w);
 const ribbon=(x,y,c,r=0,k=1)=>place(x,y,path('M0 1Q-10-11-13-6Q-17 0-13 8Q-8 9 0 2Q11 10 13 7Q16 0 13-7Q9-9 0 1Z',c)+line('M-8-2L-4 0M4 0L8-3',cream,1.1)+gem(0,1,3.8),k,r);
 const puff=(x,y,r)=>place(x,y,path('M-17-2Q-18-11-10-12Q-7-20 2-16Q10-20 13-10Q21-5 16 3Q19 12 9 13Q2 21-6 15Q-15 17-16 9Q-22 3-17-2Z',bangs)+line('M-13-2Q-12-8-8-8M-6-11Q-3-15 2-11M4-9Q10-12 11-4',rim,2.5)+line('M-9 6Q-9 10-5 10M2 10Q8 11 8 6',darkHair,1.5),r/17);
 const shell=path('M21 68C10 37 32 13 64 16C96 16 108 44 99 70Q95 95 61 92Q24 97 21 68Z',bangs,ink,2.5);
 const bun=path('M22 48C5 47 4 25 14 26C13 13 32 11 39 17Q50 21 41 32Z',bangs,ink,2.1)+line('M14 31Q13 38 24 42M19 23Q24 17 30 21',rim,1.9);
 const bob=path('M19 48C13 72 20 81 10 89Q14 99 31 95Q38 106 55 98Q66 102 78 98Q100 104 109 89Q103 88 102 68L97 45Z',bangs,ink,2.3)+
   line('M17 90Q22 78 21 69M28 78Q30 92 23 92M95 81L98 94',darkHair,1.6);
 const curls=path('M22 81C6 75 10 63 15 59C4 48 12 37 18 35C13 23 28 16 35 19C39 8 57 9 61 16C75 6 85 17 87 21C98 18 106 30 102 37C113 39 113 56 104 59C111 66 105 82 96 80Q78 92 54 92Q31 96 22 81Z',bangs,ink,2.3)+
   line('M18 47Q15 41 22 39M24 30Q25 24 32 24M39 21Q45 13 53 19M81 19Q73 13 67 19',rim,2.1);
 const tuft=path('M51 23Q53 11 46 11Q54 5 62 17Q67 8 75 12Q66 13 66 22Z',hair,ink,2);

 const waves=path('M20 41C8 53 20 61 11 72C-2 88 17 91 6 102Q19 114 31 102Q37 105 43 96L71 79Q82 113 102 106Q119 104 114 89Q111 97 106 87C119 75 105 66 107 53Q107 21 72 17Z',bangs,ink,2.4)+both(line('M22 46C14 57 27 61 18 75S27 91 14 100M33 74C23 91 38 93 24 100',darkHair,1.8)+line('M14 82Q14 86 17 89M24 62Q27 68 24 72',rim,2));
 const pony=path('M46 23Q28-3 12 17C-4 33 9 41 4 54Q11 54 13 48Q7 73 20 75Q14 65 26 55Q37 45 32 31Z',bangs)+line('M13 25Q19 14 29 19M10 31L9 39',rim,2.5)+line('M17 47Q20 24 28 24',darkHair,2)+sweep('M27 17Q26 26 19 31',pinColor,4);
 const coil=(x,y,tilt=0,k=1)=>place(x,y,path('M-8 5L-7-2Q-11-6-4-9Q4-14 9-8Q13-1 7 1L6 6Z',bangs)+line('M-6-3Q2-5 8-2M-6 1Q1 2 5 5',darkHair,1.5)+line('M-5-7Q0-11 5-8',rim,2.1),k,tilt);
 const braid=(x,y,count,angle,w=1)=>place(x,y,
  path('M-4 0L-5 '+(count*7+9)+'Q6 '+(count*7+15)+' 7 '+(count*7+6)+'L4 0Z',bangs)+
  many(count,i=>place(0,i*7,path('M-6-4C-11 2-5 5 3 9Q12 2 4-2Z',bangs,ink,1.55)+line('M-5 0L0 4',rim,1.3),1,0).replace('<path','<path transform="scale('+(i%2?-1:1)+' 1)"'))+
  place(0,count*7,path('M-6-1L6-1L6 5L-6 5Z',pinColor,ink,1.5)+line('M-3 1L1 1',cream,1.2)),w,angle);
 const loc=(x,y,n,r)=>place(x,y,sweep('M0 0Q-5 10-1 '+(n*.55)+'T-2 '+n,bangs,8)+line('M-4 6L-4 15',rim,2)+line('M-6 '+(n-8)+'l9 1m-9 3l9 1',metalColor,2.2),1,r);
 const smooth=path('M20 46Q11 66 15 106Q25 113 40 105L39 93L79 93L82 106Q98 111 108 104Q107 54 99 37Z',bangs)+both(line('M20 58L21 100M30 88L30 104',darkHair,1.7)+line('M24 73L24 93',rim,2.6));
 const mane=path('M21 45Q12 62 15 76L7 82L14 84L9 94Q18 94 23 90L23 99L40 91H84L97 99L98 90L113 94L106 81L110 82Q105 70 102 49Z',bangs)+both(line('M20 64L18 78M29 83L26 89',rim,1.9));
 let rear=shell;
 let backHead=line('M26 45Q24 69 36 76M42 67Q44 83 50 84M89 57Q91 68 82 78',darkHair,1.7)+line('M28 46Q31 34 44 29M34 48Q36 42 40 40',rim,2.1);
 const tight=path('M25 68C14 35 34 20 65 20Q105 20 99 68Q91 94 60 91Q29 91 25 68Z',bangs,ink,2.2);
 const rows=many(6,i=>place(61,59,sweep('M0 -36Q-7-24-4-10T-5 24',bangs,8)+line('M-3-30L-5-24M-7-19L-6-14',rim,1.8),1,(i-2.5)*17));
 switch(cut){
  case 0:rear=tuft+shell;break;
  case 1:rear=bob+shell;break;
  case 2:rear=curls;break;
  case 3:rear=bun+shell;break;
  case 4:rear=waves+shell;backHead+=line('M38 48Q49 56 43 70T46 88M58 48Q53 59 62 72T61 89M75 44Q88 58 75 74',darkHair,2);break;
  case 5:rear=tight;break;
  case 6:rear=pony+shell;break;
  case 7:rear=both(trans('translate(-2 -9)',bun))+shell;break;
  case 8:rear=path('M15 76Q1 73 6 60Q-2 48 7 41Q1 28 13 24Q11 13 26 14Q30 3 44 9Q53 1 65 8Q79 1 88 12Q100 9 104 24Q119 28 113 41Q124 50 115 63Q119 78 104 78Q101 94 75 93Q39 100 15 76Z',bangs,ink,2.5)+both(line('M13 39Q7 34 16 30M21 25Q21 19 28 20M34 16Q36 11 42 15M12 57Q9 50 16 49',rim,2.3)+line('M10 64Q15 71 20 65M13 47Q21 48 23 42',darkHair,1.8));break;
  case 9:rear=both(braid(26,46,7,11,.96)+braid(32,47,7,2,1.08))+shell;backHead+=many(5,i=>braid(35+i*13,43,7+(i%2),4-i*2,.92));break;
  case 10:rear=both(loc(24,39,54,10)+loc(26,36,61,-2)+loc(36,50,57,4))+shell;backHead+=many(6,i=>loc(31+i*12,38,52+6*(i%3),9-i*3));break;
  case 11:rear=tight;backHead+=many(7,i=>line('M'+(32+i*9)+' 58l2-5',darkHair,1.6));break;
  case 12:rear=mane+tuft+shell;break;
  case 13:rear=smooth+shell;backHead+=many(6,i=>line('M'+(29+i*12)+' 42q-2 19 2 39',darkHair,1.5));break;
  case 14:rear=braid(23,62,5,9,1.15)+shell;break;
  case 15:rear=both(path('M28 33Q5 30 7 55Q11 83 3 89Q20 99 28 72L38 43Z',bangs)+line('M13 46Q11 52 15 63',rim,2.3)+sweep('M16 37L28 46',pinColor,4))+shell;break;
  case 16:rear=tight+path('M37 28L29 11L48 18L57 4L65 16L87 6L83 24L94 25L87 32Z',bangs)+line('M49 24L58 13L58 20',rim,2);break;
  case 17:rear=shell+many(6,i=>{const a=(-80+i*32)*Math.PI/180;return coil(61+43*Math.sin(a),51-35*Math.cos(a),-75+i*31,1.17)});break;
  case 18:rear=puff(25,27,22)+puff(44,24,20)+shell;break;
  case 19:rear='';backHead=path('M24 66C14 30 46 19 65 20Q101 20 98 65Q97 92 63 92Q28 92 24 66Z',face,ink,2.25);break;
  case 20:rear=bob+shell;backHead+=many(3,i=>line('M28 '+(46+14*i)+'q8-7 20 0t20 0t20 0',darkHair,2.4));break;
  case 21:rear=bob+both(puff(23,26,16))+shell;break;
  case 22:rear=tight;backHead=rows+both(braid(35,66,4,17,.83));break;
  case 23:rear=mane+tight+tuft;break;
 }
 const natural=[0,1,2,3,7,5,3,3,2,8,9,10,11,1,4,1,12,6,6,13,14,1,15,5][cut];
 const style=[natural,1,4,3,2,0,6,7][o.bangs]??natural;
 let fringe;
 if(style===1){
  fringe=path('M21 67Q13 19 61 16Q101 16 101 57L97 76Q94 63 93 51L83 49L79 42L79 50Q63 53 51 48L50 42L47 49L38 47Q37 68 31 80Q23 74 21 67Z',bangs)+
    line('M42 30L41 43M65 33Q64 40 67 47M88 41L91 45',darkHair,1.5)+line('M32 42Q37 29 49 28M52 28L64 28',rim,2.5)
 }else if(style===2){
  fringe=path('M25 59C12 52 17 35 29 34C26 23 40 18 49 23Q62 11 75 23C89 18 94 33 93 35C109 38 102 59 96 59Q91 55 91 48C85 52 74 45 74 41Q57 53 50 43Q44 55 36 51Q36 62 31 67Z',bangs)+
     line('M26 45Q25 40 33 39M38 31Q41 27 48 30M55 29Q59 24 65 27',rim,2.4)+line('M58 38Q65 43 68 37M81 34Q89 33 88 41',darkHair,1.5)
 }else if(style===3){
  fringe=path('M21 60Q12 28 46 21Q94 6 101 55Q95 61 94 67L92 49Q77 44 70 33Q63 46 43 47L49 42L39 44Q35 64 31 72L27 55Z',bangs)+
    line('M31 41Q40 27 57 28M44 36L49 33',rim,2.7)+line('M64 33Q56 39 46 38M80 31Q79 36 90 40',darkHair,1.5)
 }else{
  fringe=path('M20 63Q9 56 13 41L19 46Q16 27 41 22Q55 14 73 18Q99 20 102 48L107 46Q105 57 98 62Q95 52 88 42L88 49Q73 46 71 36Q60 52 41 50L46 44L38 48Q35 61 30 68L27 55Z',bangs)+
    line('M28 40Q35 30 49 29M42 37L50 34M51 27L58 26',rim,2.2)+line('M52 43Q63 40 65 31M77 28Q74 32 82 39',darkHair,1.5);
 }
 if(style===4)fringe=path('M21 60C15 37 34 14 60 17Q95 12 102 59L96 65L86 37Q57 57 42 49L56 43Q46 46 36 43L30 63Z',bangs)+line('M30 40Q45 23 62 27M48 33L55 31',rim,2.4)+line('M58 45Q77 39 85 30',darkHair,1.6);
 if(style===5)fringe=path('M23 58Q12 40 27 32L22 26L38 25L40 13L52 19L65 9L70 17Q98 15 103 47L98 45L97 58L87 40L88 47L73 36L64 44L63 38L41 46L44 40L31 44L29 55Z',bangs)+line('M31 37Q43 28 52 28M55 25L60 23',rim,2.6)+line('M50 38L60 33M82 31L90 38',darkHair,1.6);
 if(style===6)fringe=path('M21 59Q11 17 60 16Q99 14 101 58L96 60Q94 46 82 36Q60 45 48 36Q35 43 31 62Z',bangs)+line('M26 48Q27 32 43 23M36 38L50 23M50 32L62 19M85 36L73 23M91 39L85 28',darkHair,1.7)+line('M30 37L37 29M45 29L48 25M56 28L60 23',rim,2.15);
 if(style===7)fringe=path('M18 60C10 31 34 13 58 19Q105 10 102 59L96 70Q95 52 89 44L93 51Q71 44 62 32Q56 48 35 53L41 46Q32 49 30 70Z',bangs)+line('M23 50Q26 30 42 27M45 26L51 25M70 24Q81 24 86 31',rim,2.3)+line('M40 45L52 36M79 37L73 31',darkHair,1.8);
 if(style===8)fringe=both(braid(32,35,5,10,.78))+fringe;
 if(style===9)fringe=fringe+loc(44,31,30,23)+loc(36,39,36,15)+loc(55,27,23,24)+loc(72,23,20,18)+loc(85,31,23,-32);
 if(style===10)fringe=path('M25 57Q19 23 58 20Q93 16 99 53L92 43L84 36L49 37L35 43L30 58Z',bangs)+many(6,i=>line('M'+(36+i*9)+' '+(34-i%2*5)+'l3-3',darkHair,1.4));
 if(style===11)fringe=path('M15 64L12 45L20 47Q10 29 44 20L35 14L62 19Q94 12 107 49L102 47L105 61L99 58L96 72L90 42L84 48L73 40L74 49L62 43L48 50L50 44L36 49L29 71L24 55Z',bangs)+line('M27 40L38 32M45 30L52 27M58 29L63 26',rim,2.4)+line('M37 42L44 36M86 33L93 45',darkHair,1.9);
 if(style===12)fringe=path('M25 57Q19 23 58 20Q93 16 99 53L92 43L84 36L49 37L35 43L30 58Z',shade(hair,.24))+path('M44 26L48 42L54 38Q52 48 66 51L76 35L79 44Q91 30 81 15L72 20L70 7L64 17L52 9L55 21L42 16Z',bangs)+line('M56 25L61 38M67 26L67 32',rim,2.5);
 if(style===13)fringe='';
 if(style===14)fringe=path('M20 62Q13 37 28 33C28 11 60 13 68 20Q96 12 102 45L99 61Q94 45 81 40C62 29 64 52 45 47Q36 45 31 59Q26 67 20 62Z',bangs)+line('M22 54C34 29 47 53 57 34Q71 16 93 36M30 34Q39 41 51 29L60 23',darkHair,2)+line('M25 43Q29 39 35 40M38 29L48 26M74 24L80 25',rim,2.3);
 if(style===15)fringe=fringe+many(7,i=>place(61,53,sweep('M-1 -34Q-8-25-3-16',bangs,7)+line('M-6-24L-1-26M-5-20L-1-22',darkHair,1.3)+line('M-4-29L-1-31',rim,1.6),1.12,(i-3)*19));
 if(style!==13){
  let dyeArt='';
  if(streak===1)dyeArt=path('M24 57Q23 36 43 26L54 23Q33 39 31 53Z',dye,darkHair,1.2)+line('M31 42L38 34',tint(dye,.65),1.7);
  if(streak===6)dyeArt=star(30,46,1.06,dye)+star(39,35,.7,dye)+star(82,32,.9,dye)+star(92,40,.76,dye)+dot(46,29,1.5,dye)+dot(34,39,1.3,cream);
  if(streak===7)dyeArt=many(3,i=>line('M'+(27+i*5)+' '+(49-i*4)+'l4-12',dye,2.6))+line('M87 32L94 42M93 33L97 40',dye,2.4);
  fringe+=dyeArt;
  backHead+=dyeArt;
 }
 let hatArt='';
 if(hat===1){
  hatArt=path('M47 17Q38 4 47 3Q55 2 54 15Z',wool)+
   path('M17 50C-2 32 19 12 47 10Q89-1 99 25L95 35L28 51Z',wool,ink,2.4)+
   path('M17 45Q40 26 97 29L98 37Q54 32 21 54Z',scarf)+line('M21 30Q31 15 60 14M64 13L73 13',light,2.5)+line('M34 40Q47 32 78 32',edge,1.7)+place(30,37,moon,1.2);
 }else if(hat===2){
  hatArt=path('M24 43Q36 15 68 6Q79 3 94 18L80 16L96 44Z',wool,ink,2.5)+
    path('M26 34Q55 23 90 32L95 42L23 44Z',scarf)+line('M37 30Q49 18 64 13',light,1.7)+
    path('M5 52Q0 45 22 40Q55 30 92 37Q121 42 114 50Q109 56 100 55Q64 38 23 56Q11 59 5 52Z',wool,ink,2.4)+
    line('M11 48Q26 40 61 40M64 40L73 40',light,2)+place(45,34,moon,1.1)+star(69,16,.85)+star(76,23,.57)+line('M94 18L96 26','#eeb454')+coin(96,27,3);
 }else if(hat===3){
  hatArt=path('M20 49Q8 22 40 13Q86-2 100 37Z',wool,ink,2.4)+
    many(4,i=>line('M'+(45+i*5)+' 15Q'+(26+i*14)+' 25 '+(32+i*18)+' 34',light,1.6))+
    path('M21 35Q53 24 99 33Q106 38 100 47Q63 38 21 50Q13 41 21 35Z',scarf)+
    many(9,i=>line('M'+(24+i*9)+' '+(32+(4-i)*(4-i)*.3)+'l2 8',edge,1.7))+
    path('M42 15C34 13 36 3 43 4Q50-2 54 5C63 4 62 18 55 18Q49 23 42 15Z',scarf,ink,1.8)+
    star(46,10,.85)+coin(89,39,4.6);
 }else if(hat===4){
  hatArt=line('M21 51Q33 3 89 26',hem,5)+line('M21 51Q33 3 89 26',hatTrim,3.1)+flower(24,46,1.22)+flower(36,32,.82);
 }

 if(hat===5)hatArt=path('M26 35Q6 33 13 17Q18 7 36 10Q44-2 61 4Q73-3 88 11Q108 10 106 27Q103 37 94 36L94 45L25 47Z',wool,ink,2.3)+line('M32 18Q20 16 20 25M42 14Q48 7 56 11M70 10Q83 6 84 16',light,2.9)+line('M38 31L35 23M59 28V18M79 31L83 21',shade(hatColor),2)+path('M22 35Q57 24 96 31L95 44Q57 37 23 48Z',scarf)+line('M28 38Q56 30 90 34',edge,1.8)+gem(35,39);
 if(hat===6)hatArt=path('M21 43L32 12Q36 5 57 12Q78 1 87 11L100 44Z',wool,ink,2.4)+path('M26 33Q54 22 93 30L96 42L23 43Z',scarf)+path('M10 31C-8 31 6 58 28 51Q66 37 95 48C110 55 127 25 106 29Q97 38 90 37Q54 32 26 42Q13 42 10 31Z',wool,ink,2.4)+line('M33 28L38 16L55 17M65 14L74 11',light,2.3)+star(53,33,1.6,metalColor)+gem(53,33,2.3);
 if(hat===7)hatArt=path('M25 38L20 12L42 26L55 4L73 23L93 9L91 34Q53 30 25 38Z',wool,ink,2.2)+path('M23 31Q52 22 93 27V36Q56 32 23 41Z',scarf)+gem(20,12,3)+gem(55,4,3.3)+gem(93,9,3)+gem(54,30,6)+gem(38,33,2.5)+gem(73,30,2.5)+line('M26 21L29 26M47 24L54 12',light,2);
 if(hat===8)hatArt=both(line('M23 48Q24 22 58 22',hem,7)+many(4,i=>place(24+i*10,45-i*11+i*i*1.5,path('M0 0Q-10-3-9-12Q4-10 0 0',scarf,ink,1.4)+flower(0,0,.75+i*.035),1,i*26)))+place(61,25,many(6,i=>trans('rotate('+(i*60)+')',oval(0,-6,4.5,6,wool,ink,1.1)))+gem(0,0,4));
 if(hat===9){
  rear=path('M21 110Q8 104 13 87Q14 73 13 57C11 4 85-5 102 36Q111 53 107 81Q117 110 94 115L58 103Z',wool,ink,2.4);
  fringe=path('M18 87C7 41 18 16 61 14Q109 10 107 73Q105 86 110 99Q100 110 83 106L63 98Q103 92 98 57Q92 38 68 31C51 43 36 36 33 59Q26 89 62 97L37 108Q19 106 18 87Z',wool,ink,2.2)+path('M20 70Q18 94 93 102L81 112C28 108 12 94 20 70Z',scarf)+line('M23 83Q39 99 72 102M31 34Q44 18 65 21M78 20L86 24',light,2.6);
  backHead=line('M30 42Q18 84 45 94M79 31Q98 47 92 77',light,2.4);
 }
 if(hat===10)hatArt=path('M18 48Q16 13 52 11Q89 8 98 36Q63 34 18 48Z',wool,ink,2.3)+path('M37 44Q97 19 114 43Q115 51 103 49Q76 41 37 44Z',scarf)+line('M54 14Q42 21 41 35M55 14Q74 16 81 31',shade(hatColor),1.6)+line('M26 35Q29 25 37 23M80 37L103 41',light,2.2)+gem(54,10,3.2,hatTrim)+place(63,25,moon,.88);
 if(hat===11)hatArt=path('M24 42Q24 10 57 10Q94 9 94 41Z',wool,ink,2.2)+line('M31 28Q47 12 82 21',light,2)+sweep('M29 37Q61 31 89 35',scarf,9)+path('M4 54Q-1 39 40 37Q104 29 117 47Q120 55 99 54Q74 43 33 55Q9 60 4 54Z',wool,ink,2.2)+line('M13 51Q41 37 104 47',light,2.2)+flower(27,39,1.1);
 if(hat===12)hatArt=path('M16 48L24 19Q53 5 93 16L103 45Z',wool,ink,2.3)+line('M29 24Q56 14 85 19',light,2.5)+path('M20 35Q56 24 100 32L112 53Q70 39 8 56Z',scarf)+line('M18 49Q55 37 103 46',edge,1.6)+gem(46,37,4);
 if(hat===13)hatArt=sweep('M15 60Q7 16 56 13Q103 6 106 61',wool,6)+line('M15 41Q20 19 43 16',light,2.1)+both(oval(16,65,10,15,wool,ink,2.3)+oval(14,65,7,11,scarf,ink,1.6)+star(14,65,1,metalColor));
 if(hat===14)hatArt=both(path('M19 42Q10 23 15 6Q20 2 43 23Z',wool,ink,2.4)+path('M22 35L20 14L35 24Z',scarf,hem,1.6)+line('M18 13L17 24',light,1.9))+sweep('M17 46Q50 1 104 46',wool,4);
 if(hat===15)hatArt=place(58,23,path('M-31 15L-35-19Q-5-26 32-19L28 17Z',wool,ink,2.4)+path('M-31 1Q-4 7 30 1L29 14L-31 14Z',scarf)+path('M-43 10Q-29 8-14 13Q10 17 40 9C62 10 32 26 6 23Q-52 22-43 10Z',wool)+line('M-28-13L-27-5M-20-15H5M-35 15Q-18 19-4 18',light,2.3)+place(19,8,moon),1,-6);
 if(hat===16)hatArt=path('M22 34Q41 18 99 31L103 43Q47 33 18 52Z',wool,ink,2.3)+line('M23 39Q53 26 96 34',edge,2.2)+path('M21 41Q13 24 4 28Q4 44 21 44Q10 44 5 58Q20 58 21 41Z',scarf)+gem(21,42,4.3)+many(5,i=>star(35+i*14,41-i*3+i*i*.48,.51,hatTrim));
 if(hat===17)hatArt=path('M29 38Q6 37 14 23Q38 0 90 14Q109 19 94 34Z',wool,ink,2.2)+line('M23 23Q40 11 69 16',light,2.5)+path('M21 32Q51 19 96 27L99 41Q64 32 25 46Z',scarf)+line('M29 40Q63 30 95 37',edge,1.9)+dot(62,30,9,wool,ink)+line('M62 26V35M56 31Q62 39 68 31M58 29H66',metalColor,1.9);
 if(hat===18)hatArt=place(59,10,oval(0,0,34,7,'none',hem,7)+oval(0,0,34,7,'none',hatTrim,4)+line('M-22 4Q-11 7 12 6',edge,2),1,-6)+star(89,9,1.5,light)+star(32,11,.86,cream);
 if(hat===19)hatArt=sweep('M21 47Q29 8 86 23',scarf,4)+ribbon(30,28,wool,-32,1.7);
 if(o.hairpin){
  const c=pinColor,cl=tint(c,.7),ticket=wash('pins',c);
  const item=[
   ()=>'',()=>path('M0-11L4-4L11-3L6 2L7 10L0 6L-7 10L-6 2L-11-3L-4-4Z',ticket,ink,1.7)+star(-2,-2,.6),
   ()=>many(6,i=>trans('rotate('+(i*60)+')',oval(0,-5,3.7,6.1,ticket,ink,1.3)))+gem(0,0,4),
   ()=>path('M4-10A10.5 10.5 0 1 0 10 5A10 10 0 0 1 4-10Z',ticket,ink,1.8)+star(6,-4,.9,metalColor),
   ()=>ribbon(0,0,ticket,2,.83),
   ()=>sweep('M-8-5L7-5',c,3.4)+sweep('M-7 3L6 3',metalColor,3.6)+line('M-6-6H2',cl,1.1),
   ()=>path('M0 7Q-12 1-8-10Q3-7 0 7Q0-6 10-6Q11 6 0 7Z',ticket)+line('M1 10L-5-4M0 5L6-2',cl,1.4),
   ()=>path('M0-5C-6-17-22-3 0 11C21-4 6-16 0-5Z',ticket,ink,1.8)+line('M-7-3L-5-5',cl,2),
   ()=>line('M-6 5L0-8L6 4',ink,2.3)+gem(-5,5,5.8,c)+gem(5,4,5.4,c)+path('M0-8Q9-14 10-7Q4-4 0-8Z','#78b071',ink,1.5),
   ()=>many(4,i=>gem(-9+i*6,-2+i,3.6,i%2?c:metalColor))
  ][o.hairpin];
  if(item)hatArt+=group('Front',place(hat===13?30:24,hat===9?58:49,item(),.86,-21));
 }
 return {rear,backHead,fringe,hatArt}
};
