// Faces share a 120 × 160 drawing space with the traveler's articulated rig.
// The public indices are stable. Append styles to keep old wardrobes meaningful.
window.DuskFaceOptions={
 faceShape:['Round','Oval','Heart','Square','Soft','Angular'],
 eyeShape:['Starry','Almond','Doe','Sleepy','Bright','Crescent','Dot','Fierce','Dreamy','Cat'],
 brows:['Natural','Arched','Straight','Bold','Soft','Tilted','Split','None'],
 nose:['Button','Tiny','Round','Bridge','Snub','Rosy','None'],
 mouth:['Smile','Grin','Calm','Pout','Laugh','Smitten','Fangs','Whistle','Crooked','Surprise'],
 beard:['None','Stubble','Mustache','Goatee','Full','Handlebar','Mutton chops','Pointed','Chin strap','Imperial'],
 marks:['None','Freckles','Beauty spot','Scar','Vitiligo','Stars','Bandage','Crescent','Constellation','Heart','Stripes'],
 blush:['Glow','None','Soft','Rosettes','Lines','Hearts','Sun kiss'],
 glasses:['None','Round','Square','Cat eye','Half moon','Aviator','Heart','Sun','Monocle','Star','Reader','Hexagon'],
 earrings:['None','Stud','Hoop','Pearl','Drop','Moon','Daisy','Stars','Crystal','Double','Heart'],
 ears:['Natural','Petite','Wide','Pointed','Elf','Fin'],
 lashes:['None','Light','Swept','Full','Lower','Doll']
};
window.DuskFaceArt=function(o,h){
 'use strict';
 const {id,ink,deep,cream,tint,shade,path,flat,line,oval,dot,group,trans,place,star,many,gradient,wash,face,moon,flower}=h;
 const {skin,hair}=o;
 const brow=o.browColor||shade(hair,.57),lip=o.lipColor||'#8b3951',fur=o.beardColor||hair;
 const blush=o.blushColor||'#f55b69',frame=o.frameColor||ink,metal=o.metalColor||'#eeb555';
 const dark=shade(skin,.39),inner=tint(skin,.46,blush),light=tint(skin,.73),freckle=shade(skin,.51);
 const outline=shade(metal,.64),glint=tint(metal,.78),jewel=wash('jewel',metal,.48);
 const gem=(x,y,r)=>dot(x,y,r,jewel,outline,1.2)+dot(x-r*.24,y-r*.31,r*.29,'white');
 const op=(n,s)=>'<g opacity="'+n+'">'+s+'</g>';
 const flip=(x,y,mirror,s)=>trans('translate('+x+' '+y+') scale('+(mirror?-1:1)+' 1)',s);
 const heart=(x,y,c,k=1,s='none')=>place(x,y,path('M0 5C-2 3-8-1-5-4Q-2-7 0-3Q3-7 5-4Q8-1 0 5Z',c,s,1.4),k);
 const cutout=(name,d,s)=>'<clipPath id="'+id+name+'">'+flat(d,'#fff')+'</clipPath><g clip-path="url(#'+id+name+')">'+s+'</g>';
 const jaw=[
  'M29 57Q34 26 66 27Q99 27 99 66C103 83 88 95 67 95C45 95 30 86 29 72Z',
  'M31 55Q31 21 65 22Q98 24 98 62C98 86 83 99 67 99Q31 96 31 55Z',
  'M27 57Q25 24 65 26Q102 25 101 60C101 78 88 87 73 93Q67 96 60 93C46 87 27 81 27 57Z',
  'M28 57Q27 25 64 25Q100 25 100 58L99 79Q97 94 83 96H52Q29 95 29 78Z',
  'M26 57Q27 26 64 26Q103 26 102 62C114 83 91 96 66 96C42 96 15 86 26 57Z',
  'M28 52Q30 25 66 25Q99 25 100 54L98 76L79 93L68 98L56 95L34 81Z'
 ][o.faceShape];
 const earShape=[
  'M5-5C-4-16-13-7-9 3C-6 11 3 10 5 4Z',
  'M5-3C-2-12-10-5-7 2C-4 8 4 8 5 3Z',
  'M4-7C-5-19-19-9-13 2C-10 10-2 13 6 6Z',
  'M6-7Q-8-10-15-17C-15 0-9 14 6 6Z',
  'M5-6Q-14-11-22-21C-20-7-14 3-7 7Q-1 11 6 7Z',
  'M6-6Q-9-14-16-17L-13-9L-22-10L-16-3L-21 0Q-11 9 0 9L6 6Z'
 ][o.ears];
 const fold=o.ears===5?'M-14-6L0 1L-11 1M-9-8L0 1':o.ears>=3?'M-9-6Q-1-4 1 1Q-5-2-4 4':'M-5 1Q-6-6 1-2';
 const ear=path(earShape,face,ink,2)+line(fold,shade(inner,.33),1.65);
 const jewelArt=()=>{
  const d=o.earrings;
  if(!d)return '';
  const hanging=d>=4&&d!==6&&d!==9;
  const chain=hanging?line('M0 0V7',outline,2.2)+line('M0 0V7',glint,1):'';
  const hoop=(x,y)=>oval(x,y,4,5.4,'none',outline,3.3)+oval(x,y,4,5.4,'none',jewel,1.7);
  const pendant=[
   '','',hoop(-.4,5.2),dot(0,3,3.9,'#fff3d9',outline,1.3)+dot(-1,2,1.55,'white'),
   path('M0 4Q-8 13 0 14Q8 13 0 4Z',jewel,outline,1.35)+dot(-1,10,1.2,'white'),
   place(0,10,moon,.7),flower(0,2,.62),
   star(0,9,1.3,outline)+star(0,9,1,jewel)+star(-4,5,.55,'white'),
   path('M0 4L4 9L0 16L-4 9Z',jewel,outline,1.35)+line('M0 6L-2 9L0 12',glint,1.3),
   hoop(0,5)+gem(-4,-4,2.2),heart(0,9,jewel,.86,outline)
  ][d];
  return place([22,23,20,21,21,20][o.ears],o.ears===1?73:75,chain+pendant+gem(0,0,d===1?3.15:2.15))
 };
 const flush=gradient('flush',[blush+'e8',blush+'00'],.5,.5,.5);
 function cheek(x){
  const c=o.blush;
  if(c===1)return '';
  const strokes=line('M-4-1L-5 1M0-1L-1 1M4-1L3 1',light,1.24);
  return place(x,78,[
   oval(0,0,12.5,6.8,flush)+strokes,'',op(.6,oval(0,0,13,9,flush)),
   op(.63,oval(0,0,7,4.8,blush))+line('M-5-1L-3-2',light,1.1),
   line('M-4-2L-6 2M0-2L-2 2M4-2L2 2',blush,1.85),
   op(.82,heart(0,0,blush,.79)),oval(0,-1,21,9,flush)
  ][c])
 }
 function marks(){
  switch(o.marks){
   case 1:return [[39,75],[48,78],[44,81],[53,76],[59,74],[64,75],[71,74],[77,76],[84,79],[92,76],[89,82]].map(([x,y],i)=>dot(x,y,i%3?1.2:1,freckle)).join('');
   case 2:return dot(81,79,1.85,ink);
   case 3:return line('M48 47L41 64L44 63L37 81',light,2.6)+line('M47 47L40 64L43 63L36 81M36 73L41 75',shade(inner,.3),1.6);
   case 4:return flat('M33 47Q44 51 40 60Q32 64 41 70C44 80 58 73 56 80Q57 88 42 86L29 82L25 56ZM86 86Q84 75 92 77Q100 76 94 68L104 72L100 90Q87 100 86 86ZM59 60Q70 53 68 65Q65 70 59 66Q56 63 59 60Z',tint(skin,.58));
   case 5:return star(40,76,.98,jewel)+star(48,81,.56,'white')+star(88,77,.81,jewel)+star(94,73,.4,cream);
   case 6:return place(43,78,path('M-6-3H6Q10 0 6 3H-6Q-10 0-6-3Z','#ffdda0','#8f553c',1.25)+flat('M-2-2H2V2H-2Z','#eea777')+dot(-5,0,.65,'#975143')+dot(5,0,.65,'#975143'),1,-24);
   case 7:return place(42,78,moon,.72,-16)+star(49,74,.55,cream);
   case 8:return line('M36 70L40 78L48 81L57 77',cream,1.12)+dot(36,70,1.7,jewel)+star(40,78,.92,cream)+dot(48,81,1.7,'white')+star(57,77,.7,cream);
   case 9:return heart(43,78,lip,.8,shade(lip,.48));
   case 10:return flat('M25 69L46 75L27 74ZM28 78L45 80L29 83ZM102 69L87 75L103 74ZM102 78L88 80L100 83Z',brow);
   default:return ''
  }
 }
 // Both eyes pivot around the bridge. Eyeliner and brows move with the selected spacing.
 const gap=16*(o.eyeGap??100)/100,eyeY=66+(o.eyeHeight||0),scale=(o.eyeSize??100)/100;
 const left=66-gap,right=66+gap;
 function eyebrow(x,far){
  const d=[
   line('M-7 1Q-1-3 6 1',brow,2.2),
   line('M-8 2Q-3-5 6-1',brow,2.55),
   line('M-7 0L6 0',brow,2.7),
   path('M-9 1Q-6-5 6-2L6 2Q-2 0-9 3Z',brow,shade(brow),1.1),
   line('M-6 2Q0-1 6-2',brow,1.8),
   line('M-7-2L6 2',brow,2.6),
   line('M-8 1L-6-1M-2-2L6 0',brow,2.7),''
  ][o.brows];
  return flip(x,eyeY-12.9-(scale-1)*6,far,d)
 }
 function eye(x,far){
  const hue=(far?o.iris2:o.iris)||'#844133';
  const key=far?'IrisB':'IrisA';
  const iris=gradient(key,[tint(hue,.67),hue,shade(hue,.74)],.46,.94,.76);
  const gaze=far?-.72:.85;
  const shape=o.eyeShape;
  const lashes=[
   '',line('M-6-5L-10-8',deep,1.82),
   flat('M-4-6Q-10-6-13-10Q-11-3-6-2Z',deep),
   line('M-6-4L-12-7M-5-6L-9-10M-3-7L-5-11',deep,1.9),
   line('M-7 5L-10 7M-5 7L-7 9M-2 8L-3 10',deep,1.6),
   line('M-7-4L-11-8M-4-7L-6-11M0-8V-11M-6 6L-9 8M-3 8L-4 10',deep,1.65)
  ][o.lashes];
  const draw=(s,k=1)=>place(x,eyeY,flip(0,0,far,s),scale*(far?.93:1)*k);
  if(shape===5)return draw(line('M-7 1Q-1-9 7 1',shade(hue,.4),2.9)+line('M-6 4Q-3 6 3 5',tint(hue,.61),1.45)+place(0,2,lashes,.91));
  if(shape===6)return draw(oval(0,0,4.6,6,iris,deep,1.8)+dot(0,-.5,3.5,deep)+dot(far?1.6:-1.6,-2.4,1.5,'white')+place(0,0,lashes,.7));
  const upper=[
   'M-7.45-1Q-6-12 2-9Q7-7 7.6 0',
   'M-9 0Q-2-12 8-1',
   'M-8-1C-8-13 7-14 8-1',
   'M-8-2Q-2-4 8-2',
   'M-8-1Q-7-9 0-9Q7-9 8-1',
   '','',
   'M-9-6Q0-5 8-1',
   'M-8-1Q-5-6 7-4',
   'M-10-5Q-4-8 3-5L8 0'
  ][shape];
  const outline=upper+[
   'C8 13-8 13-7.45-1Z','Q0 14-9 0Z','C9 14-9 14-8-1Z',
   'C9 8-6 10-8-2Z','C10 13-10 13-8-1Z','','',
   'Q8 8-3 6Q-9 5-9-6Z','C7 12-9 12-8-1Z','Q-3 14-10-5Z'
  ][shape];
  const hueLight=tint(hue,.66),sx=far?1:-1;
  const pupil=shape===9?oval(0,-1,2.3,5.85,deep):oval(0,-1.65,shape===2?5.4:4.55,shape===1?5:6.16,deep);
  const inside=place(gaze,0,oval(0,0,shape===3?6.2:6.85,shape===1?6.2:8.9,iris,shade(hue,.5),1.05)+pupil+
    line('M-3.6 5.8Q0 8 3.6 5.8',hueLight,1.2)+
    (shape===4?star(0,-1,1.06,'white'):dot(sx*2.18,shape===3?-.2:-3.9,shape===2?3.04:2.42,'white'))+
    dot(-sx*2.2,2,1.24,cream)+(shape===2?dot(-sx*3.25,-3.6,1.15,'white'):''));
  return draw(path(outline,'#fff9ef',shade(skin,.62),1.26)+cutout(key+'Edge',outline,inside)+line(upper,deep,2.24)+lashes)
 }
 function spectacles(){
  const type=o.glasses;
  if(!type)return '';
  const y=eyeY+(type===4||type===10?4:0);
  const lens=[
   '', 'M-12 0A12 11.6 0 1 0 12 0A12 11.6 0 1 0-12 0Z',
   'M-12-6Q-12-10-8-10H8Q12-10 12-6V5Q12 10 8 10H-8Q-12 10-12 5Z',
   'M-15-12Q-1-13 10-7C18 12-10 20-13 0Z',
   'M-12-4Q-3-6 12-4C12 12-12 12-12-4Z',
   'M-11-7Q-7-11 6-9Q11-8 11 0Q10 9-6 11Q-16 10-11-7Z',
   'M0 12C-24-4-8-18 0-7C7-18 23-4 0 12Z',
   'M-13-7Q-12-10 10-8Q14-6 10 5C8 12-9 11-11 5Z',
   'M-11 0A11 11 0 1 0 11 0A11 11 0 1 0-11 0Z',
   'M0-13L5-5L14-4L8 3L9 12L0 8L-9 12L-8 3L-14-4L-5-5Z',
   'M-12-5Q1-8 12-5L11 2Q9 7-7 6Q-11 6-12-5Z',
   'M-12-4L-4-11L7-10L12-4L11 6L3 11L-7 9L-12 3Z'
  ][type];
  const rim=shade(frame,.5),width=type===7?3.1:2.15;
  const glass=type===7?gradient('sunglass',[tint(frame,.35),shade(frame,.49),deep],.24,.04,1):type===5?frame+'5c':'#e4fcff23';
  const metalBand=d=>line(d,rim,width+1.1)+line(d,frame,width);
  const lensArt=path(lens,glass,rim,width+1.1)+line(lens,frame,width)+
   line(type===4||type===10?'M-8-2L-6-2':'M-9-3L-6-6M-6-2L-4-4','#ffffffba',1.45)+
   (type===7?line('M-5-4L-9 2M0-4L-6 5','#ffffff74',2.18):'');
  if(type===8)return place(right,y,lensArt+gem(-9,7,2.1)+line('M-9 9Q-10 32 19 23',outline,2.3)+line('M-9 9Q-10 32 19 23',metal,1.3));
  const bridge='M'+(left+10)+' '+y+'Q66 '+(y-5)+' '+(right-10)+' '+y;
  return metalBand('M25 64L'+(left-10)+' '+(y-2))+metalBand(bridge)+(type===5?line('M'+(left+7)+' '+(y-9)+'H'+(right-7),frame,1.8):'')+
   flip(left,y,false,lensArt)+flip(right,y,true,lensArt)+gem(left-12,y-2,1.73)
 }
 const noseInk=shade(inner,.33);
 const nose=[
  line('M68 74L69 75L67 76',noseInk,1.6)+dot(65,73,1,light),
  dot(67,75,1.35,noseInk),
  oval(67,75,3.55,2.36,inner,noseInk,1.1)+dot(66,74,1.22,light),
  line('M66 69Q67 73 70 75Q69 77 65 76',noseInk,1.7)+line('M65 71L65 74',light,1.35),
  line('M63 76Q66 73 70 76',noseInk,1.83)+dot(66,73,1.35,light),
  oval(67,74.5,5.1,3.5,blush,shade(blush,.38),1.3)+oval(66,73.5,2.1,.87,light),''
 ][o.nose];
 const smileInk=shade(lip,.47),tongue=tint(lip,.45,'#ffcbc8');
 const laugh=path('M60 80Q67 82 75 80Q74 87 68 88Q61 88 60 80Z',lip,smileInk,1.8)+flat('M63 85Q68 82 73 85Q67 90 63 85Z',tongue);
 const grin=path('M59 81Q67 84 76 80C74 89 62 90 59 81Z','#fffdfa',smileInk,1.68);
 const smile=[
  line('M62 82Q68 87 74 81',smileInk,2)+line('M66 86H70',lip,1.1),
  grin,line('M63 83H72',smileInk,2.35),
  path('M63 85Q68 80 73 85Q69 88 63 85Z',lip,smileInk,1.19),
  laugh,path('M60 82Q65 78 68 81Q71 78 76 82Q68 92 60 82Z',lip,smileInk,1.14)+line('M62 82Q68 84 74 82',smileInk,1)+line('M66 85H69',tongue,1.25),
  laugh+path('M61 81L64 85L65 81M70 81L72 85L74 81','white',smileInk,.73),
  line('M64 80Q73 81 69 83Q74 86 64 86',lip,2.46),
  line('M61 83Q70 86 74 80M73 79L76 81',smileInk,1.92)+dot(78,83,1.26,dark),
  oval(68,84,3.6,4.2,lip,smileInk,1.63)+oval(68,85.75,2,.9,tongue)
 ][o.mouth];
 function facialHair(){
  const style=o.beard;
  if(!style)return '';
  const dark=shade(fur,.61),rim=tint(fur,.38),base=wash('facialHair',fur,.48);
  const brush=d=>path(d,base,dark,1.48);
  const mustache=brush('M67 79Q72 75 79 81L81 84Q71 83 67 81Q57 85 54 84Q59 76 67 79Z');
  const handle=brush('M67 79C74 73 80 85 84 78Q86 87 73 83L67 80C58 85 48 86 50 78Q53 83 59 79Q63 76 67 79Z')+line('M57 82L63 79M71 79L76 81',rim,1.18);
  const tuft=brush('M57 87Q67 91 77 87L75 96L68 100L61 97Z')+line('M63 91L64 95M70 91L69 97',rim,1.2);
  const chin=brush('M30 67Q40 90 66 91Q90 90 98 68Q98 94 68 98Q31 96 30 67Z');
  const beard=brush('M30 64Q37 82 52 82Q59 94 68 91Q80 91 83 81Q94 77 99 63C101 83 95 94 84 96L82 93Q79 104 63 101L62 99L54 100L50 95Q29 92 30 64Z')+line('M43 88L47 92M55 92L57 95M73 95L72 98M90 85L86 90',rim,1.5);
  return ['',op(.77,many(19,i=>{
   const a=(i-9)*.142,x=66+Math.sin(a)*(i%2?26:30),y=73+Math.cos(a)*(i%2?17:20);
   return line('M'+x+' '+y+'l'+(-Math.sin(a))+' 1.66',dark,1.39)
  })),mustache,mustache+tuft,beard+mustache,handle,
   brush('M31 59Q37 82 54 83L53 90Q31 89 31 59ZM99 59Q96 80 82 82L83 90Q101 84 99 59Z'),
   brush('M43 83Q65 98 89 82Q87 99 68 108Q51 102 43 83Z')+line('M59 94L65 101M74 94L69 104',rim,1.54)+mustache,
   chin,tuft+handle][style]
 }
 const eyes=group('Eyes',eye(left,false)+eye(right,true));
 const expression=group('Smile',smile)+group('Happy',o.mouth===4?grin:laugh);
 const farEar=flip(96,67,true,ear),nearEar=place(27,68,ear);
 return farEar+path(jaw,face,ink,2.2)+cutout('Jaw',jaw,cheek(43)+cheek(88)+marks())+
  eyebrow(left,false)+eyebrow(right,true)+eyes+nearEar+nose+expression+facialHair()+spectacles()+jewelArt()
};
