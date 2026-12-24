(()=> {
'use strict';
// Each character is a small articulated paper doll in its own 120 × 160 coordinate system.
let seq=0;
const ink='#382338',deep='#24182b',cream='#fff3c9',honey='#f8bf55';
const tint=(a,t,b=cream)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
const shade=(a,t=.43)=>tint(a,t,deep);
const path=(d,f,s=ink,w=2)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>';
const flat=(d,f)=>path(d,f,'none',0);
const line=(d,c=ink,w=1.6)=>path(d,'none',c,w);
const oval=(x,y,w,h,c,s='none',z=2)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+z+'"/>';
const dot=(x,y,r,...args)=>oval(x,y,r,r,...args);
const group=(k,s)=>'<g class="dw'+k+'">'+s+'</g>';
const trans=(t,s)=>'<g transform="'+t+'">'+s+'</g>';
const place=(x,y,s,k=1,r=0)=>trans('translate('+x+' '+y+') scale('+k+') rotate('+r+')',s);
const star=(x,y,k=1,c=cream)=>place(x,y,flat('M0-6Q1-1 5 0Q1 1 0 6Q-1 1-5 0Q-1-1 0-6Z',c),k);
const many=(n,draw)=>Array.from({length:n},(_,i)=>draw(i)).join('');
const valid=(c,d)=>/^#[0-9a-f]{6}$/i.test(c)&&typeof c==='string'?c:d;

window.DuskWalker=function(opts={}){
 const id='duskWalker'+(++seq)+'-';
 const skin=valid(opts.skin,'#f5bd8a'),hair=valid(opts.hair,'#754334'),coat=valid(opts.coat,'#367981'),accent=valid(opts.accent,'#cf5b47');
 const hat=(opts.hat|0)%5,cut=(opts.cut|0)%4;
 let defs='';
 function gradient(name,colors,cx=.35,cy=.18,r=.88){
  defs+='<radialGradient id="'+id+name+'" cx="'+cx+'" cy="'+cy+'" r="'+r+'">'+colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('')+'</radialGradient>';
  return 'url(#'+id+name+')'
 }
 const wash=(k,c,t=.4)=>gradient(k,[tint(c,.42),c,shade(c,t)]);
 const face=gradient('face',[tint(skin,.37),tint(skin,.11),skin,tint(skin,.42,'#a03945')],.57,.59,.59);
 const bangs=wash('hair',hair,.47),wool=wash('coat',coat),scarf=wash('scarf',accent),leather=wash('hide','#a2593d',.6),gold=wash('gold',honey);
 const iris=gradient('iris',['#ecac5e','#844133',deep],.48,.92,.72),rose=gradient('blush',['#fa6270dd','#f9505b00'],.5,.5,.5);
 const rim=tint(hair,.54),stitch=shade(coat,.60),light=tint(coat,.62),darkHair=shade(hair,.64),hem=shade(accent,.64),edge=tint(accent,.70);
 const coin=(x,y,r=2.4)=>dot(x,y,r,gold,'#6a3733',1.2)+dot(x-.5,y-.7,.72,'#fff');
 const leaf=path('M0 1Q-13-2-12-13Q-2-11 0 1Z','#71a063','#36544c',1.4)+line('M-7-8L-1 0','#f1d895',1.3);
 function flower(x,y,k=1){
  return place(x,y,leaf+trans('rotate(125)',leaf)+many(5,i=>trans('rotate('+(i*72)+')',oval(0,-4.6,3.8,5,cream,'#894833',.9)))+coin(0,0,3.8),k,-8)
 }
 const moon=path('M3-8A8.4 8.4 0 1 0 8 4A7.8 7.8 0 0 1 3-8Z',gold,'#81403b',1.2)+star(5,-3,.64);
 // New travelers keep the original animation joints. Size the costume around
 // the pelvis, then put the head at the neckline so the feet stay on the floor.
 if(opts.v===2){
  const o=window.DuskStyle.clean(opts),p=window.DuskStyle.proportions(o);
  const h={id,ink,deep,cream,honey,tint,shade,path,flat,line,oval,dot,group,trans,place,star,many,gradient,wash,face,gold,rose,coin,moon,flower};
  const art=window.DuskClothesArt(o,h),features=window.DuskFaceArt(o,h);
  const {rear,backHead,fringe,hatArt}=window.DuskHairArt(o,h);
  const size=(from,to,w,z,art)=>trans('translate(60 '+to+') scale('+w+' '+z+') translate(-60 '+(-from)+')',art);
  const legs=size(154,154,p.lower,p.legs,art.legs);
  const torso=artwork=>size(122,p.pelvis,p.upper,p.torso,artwork);
  const skull=rear+group('Back',backHead)+group('Front',features+fringe)+hatArt;
  const head=size(93,p.neck,p.scale,p.scale,group('Head',skull));
  const body=group('Body',torso(art.torso)+head+torso(art.above));
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 160" class="dwSprite dwCustom" aria-hidden="true" fill="none" stroke-linejoin="round" stroke-linecap="round" overflow="visible"><defs>'+defs+'</defs>'+group('Rig',legs+body)+'</svg>';
 }
 // Independent legs bend at the knees. Boot collars cover the ankle joints.
 function leg(near){
  const x=near?49:72;
  const thigh=path('M-8 0Q-10 9-7 15Q-2 20 7 15Q10 8 8 0Z',near?'#5a4761':'#40314d');
  const shin=path('M-7 9L7 9L7 23H-7Z','#463954')+line('M-4 9H4','#908090',1.4);
  const boot=path('M-8 16L7 16L8 22Q17 23 15 30Q12 34-7 32Q-11 31-8 16Z',leather)+
     path('M-8 28Q2 30 15 28L15 31Q11 34-7 32Z','#573447',ink,1.5)+
     path('M-10 14Q-5 12 8 14L9 19Q-1 21-10 19Z','#ffda98',ink,1.6)+
     line('M2 22H7M3 25L8 24','#ffd589',1.4)+line('M-6 21V25','#f6a854',1.35);
  return group(near?'LegL':'LegR',place(x,122,thigh)+group(near?'KneeL':'KneeR',place(x,122,shin+boot)));
 }
 function arm(near){
  const x=near?41:80;
  const sleeve=path('M-1 0Q-9-2-12 11L-16 20Q-12 27-3 25L5 12Q8 2-1 0Z',wool)+
    line('M-8 7Q-10 11-10 15',light,2)+line('M-6 14L-3 15',stitch,1.55);
  const hand=path('M-14 22Q-22 30-14 33Q-10 35-7 31Q-1 31-5 24Z',face,ink,1.65)+
    path('M-16 17Q-11 21-4 21L-5 27Q-13 28-19 22Z',scarf,ink,1.8)+line('M-15 21L-10 23',edge,1.4);
  return group(near?'ArmL':'ArmR',trans('translate('+x+' 94)'+(near?'':' scale(-1 1)'),sleeve+hand));
 }
 const overcoat=path('M38 93Q55 84 81 92Q84 104 89 127Q79 135 66 132L63 128L60 133Q45 135 32 127Z',wool,ink,2.4)+
  line('M36 124Q48 130 59 128M67 128Q78 129 85 125',light,1.8)+line('M39 101L36 115',light,1.5);
 const front=group('Front',line('M64 102L63 128',stitch,1.8)+line('M67 102L66 125',light,1)+
   coin(69,110)+coin(69,118)+path('M76 114L83 111L85 120L78 122Z',coat,stitch,1.2)+line('M77 116L82 114',light,1.4)+
   line('M75 97L45 119',ink,5.6)+line('M75 97L45 119','#d48643',2.6));
 const back=group('Back',path('M41 96Q60 116 80 96L77 111Q67 118 60 122Q48 117 42 110Z',scarf)+line('M47 110L59 118L72 112',edge,1.5)+coin(59,118));
 const pouch=group('Pouch',path('M37 116Q38 112 55 116Q60 117 56 129Q55 134 38 131Q33 130 37 116Z',leather,ink,1.9)+
  path('M36 115Q46 112 58 116L57 122Q47 128 36 121Z','#dd8b45','#703932',1.5)+line('M39 117L54 118','#ffc37d',1.4)+coin(47,123,2.7));
 const tail=group('Tail',path('M40 92Q28 106 13 96L14 105L8 109Q31 121 48 101Z',scarf)+line('M16 110L19 102M20 111L23 103',edge,2));
 const collar=path('M36 88Q54 82 85 89C95 101 75 108 57 105Q31 104 36 88Z',scarf,ink,2.2)+
  line('M43 99Q62 106 81 98',hem,1.6)+line('M47 98Q57 101 65 99',edge,1.65)+line('M72 101L74 104M77 99L79 102',edge,1.4);
 // Four silhouettes. Back-facing travelers keep their hairstyle and hat.
 const shell=path('M21 68C10 37 32 13 64 16C96 16 108 44 99 70Q95 95 61 92Q24 97 21 68Z',bangs,ink,2.5);
 const bun=path('M22 48C5 47 4 25 14 26C13 13 32 11 39 17Q50 21 41 32Z',bangs,ink,2.1)+line('M14 31Q13 38 24 42M19 23Q24 17 30 21',rim,1.9);
 const bob=path('M19 48C13 72 20 81 10 89Q14 99 31 95Q38 106 55 98Q66 102 78 98Q100 104 109 89Q103 88 102 68L97 45Z',bangs,ink,2.3)+
   line('M17 90Q22 78 21 69M28 78Q30 92 23 92M95 81L98 94',darkHair,1.6);
 const curls=path('M22 81C6 75 10 63 15 59C4 48 12 37 18 35C13 23 28 16 35 19C39 8 57 9 61 16C75 6 85 17 87 21C98 18 106 30 102 37C113 39 113 56 104 59C111 66 105 82 96 80Q78 92 54 92Q31 96 22 81Z',bangs,ink,2.3)+
   line('M18 47Q15 41 22 39M24 30Q25 24 32 24M39 21Q45 13 53 19M81 19Q73 13 67 19',rim,2.1);
 const tuft=path('M51 23Q53 11 46 11Q54 5 62 17Q67 8 75 12Q66 13 66 22Z',hair,ink,2);
 const rear=cut===2?curls:cut===3?bun+shell:cut===1?bob+shell:tuft+shell;
 const backHead=group('Back',line('M26 45Q24 69 36 76M42 67Q44 83 50 84M89 57Q91 68 82 78',darkHair,1.7)+
  line('M28 46Q31 34 44 29',rim,2.2)+line('M34 48Q36 42 40 40',rim,1.6));
 function eye(x,y,k){
  const detail=oval(0,.6,7.6,9.3,'#fff7e5','#6c3741',1.1)+oval(.95,0,6.7,9,iris,deep,1.5)+
   oval(1,-1.7,4.85,6.3,deep)+line('M-6-5Q-1-12 7-6',deep,2.3)+
   line('M-3 6Q.5 9 4 6','#fbc779',1.25)+dot(-1.5,-4.5,2.8,'white')+dot(3.3,1.4,1.26,cream);
  return place(x,y,detail,k)
 }
 const ears=oval(26,68,8.2,9.2,face,ink,2)+line('M22 69Q21 61 28 66',shade(skin,.42),1.8)+coin(25,76,2.5);
 const cheeks=(x)=>oval(x,78,12.5,6.8,rose)+place(x,78,line('M-4-1L-5 1M0-1L-1 1M4-1L3 1','#ffead6',1.2));
 const muzzle=path('M29 57Q34 26 66 27Q99 27 99 66C103 83 88 95 67 95C45 95 30 86 29 72Z',face,ink,2.2)+
  line('M42 54Q48 50 54 54M76 53Q82 50 87 53',darkHair,2.1)+
  cheeks(43)+cheeks(88)+group('Eyes',eye(50,66,1)+eye(82,66,.92))+
  group('Smile',line('M62 82Q68 87 74 81',ink,2))+
  group('Happy',path('M62 80Q68 83 74 80Q72 91 65 86Z','#983e51',ink,1.6)+flat('M65 85Q68 82 72 84Q68 89 65 85Z','#ff9694'))+
  line('M68 74L69 75L67 76',tint(skin,.55,'#933439'),1.6)+dot(65,73,1,'#ffeece');
 let fringe;
 if(cut===1){
  fringe=path('M21 67Q13 19 61 16Q101 16 101 57L97 76Q94 63 93 51L83 49L79 42L79 50Q63 53 51 48L50 42L47 49L38 47Q37 68 31 80Q23 74 21 67Z',bangs)+
    line('M42 30L41 43M65 33Q64 40 67 47M88 41L91 45',darkHair,1.5)+line('M32 42Q37 29 49 28M52 28L64 28',rim,2.5)
 }else if(cut===2){
  fringe=path('M25 59C12 52 17 35 29 34C26 23 40 18 49 23Q62 11 75 23C89 18 94 33 93 35C109 38 102 59 96 59Q91 55 91 48C85 52 74 45 74 41Q57 53 50 43Q44 55 36 51Q36 62 31 67Z',bangs)+
     line('M26 45Q25 40 33 39M38 31Q41 27 48 30M55 29Q59 24 65 27',rim,2.4)+line('M58 38Q65 43 68 37M81 34Q89 33 88 41',darkHair,1.5)
 }else if(cut===3){
  fringe=path('M21 60Q12 28 46 21Q94 6 101 55Q95 61 94 67L92 49Q77 44 70 33Q63 46 43 47L49 42L39 44Q35 64 31 72L27 55Z',bangs)+
    line('M31 41Q40 27 57 28M44 36L49 33',rim,2.7)+line('M64 33Q56 39 46 38M80 31Q79 36 90 40',darkHair,1.5)
 }else{
  fringe=path('M20 63Q9 56 13 41L19 46Q16 27 41 22Q55 14 73 18Q99 20 102 48L107 46Q105 57 98 62Q95 52 88 42L88 49Q73 46 71 36Q60 52 41 50L46 44L38 48Q35 61 30 68L27 55Z',bangs)+
    line('M28 40Q35 30 49 29M42 37L50 34M51 27L58 26',rim,2.2)+line('M52 43Q63 40 65 31M77 28Q74 32 82 39',darkHair,1.5);
 }
 const portrait=group('Front',muzzle+ears+fringe+(hat? '':line('M26 31Q34 22 47 21Q67 14 84 22',hair,4.5)));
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
  hatArt=line('M21 51Q33 3 89 26',hem,5)+line('M21 51Q33 3 89 26',accent,3.1)+flower(24,46,1.22)+flower(36,32,.82);
 }
 const head=group('Head',rear+backHead+portrait+hatArt);
 const body=group('Body',tail+arm(true)+overcoat+front+back+pouch+collar+head+arm(false));
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 160" class="dwSprite" fill="none" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round" overflow="visible"><defs>'+defs+'</defs>'+group('Rig',leg(false)+leg(true)+body)+'</svg>';
};
})();
