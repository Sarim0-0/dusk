(()=>{
'use strict';
// Outdoor furnishings use the same ground anchors as the indoor pieces.
const ink='#362139',ivory='#fff2cb',rose='#ff997d',mint='#aacd86';
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const path=(d,fill,edge=ink,w=2,alpha=1)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+edge+'" stroke-width="'+w+'" opacity="'+alpha+'"/>';
const line=(d,c=ink,w=1.6,alpha)=>path(d,'none',c,w,alpha);
const oval=(x,y,w,h,c,edge='none',s=1.6,alpha=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+c+'" stroke="'+edge+'" stroke-width="'+s+'" opacity="'+alpha+'"/>';
const dot=(x,y,r,...v)=>oval(x,y,r,r,...v);
const box=(x,y,w,h,r,c,b=ink,s=1.7)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'" stroke="'+b+'" stroke-width="'+s+'"/>';
const at=(x,y,d,a=0,k=1,j=k)=>'<g transform="translate('+x+' '+y+') rotate('+a+') scale('+k+' '+j+')">'+d+'</g>';
const animate=(name,d)=>'<g class="dtr-'+name+'">'+d+'</g>';
const both=f=>at(0,0,f)+at(0,0,f,0,-1,1);
const trim=(d,c,w=5)=>line(d,ink,w+3)+line(d,c,w);
const glint=(x,y,k=1)=>at(x,y,path('M0-7Q0 0 5 0Q0 0 0 7Q0 0-5 0Q0 0 0-7',ivory,'none'),0,k);
const tint=(s,t)=>'#'+[1,3,5].map(i=>{
 const hex=(str)=>parseInt(str.slice(i,i+2),16);
 return Math.round(hex(s)*(1-Math.abs(t))+hex(t<0?ink:ivory)*Math.abs(t)).toString(16).padStart(2,'0');
}).join('');
let sequence=0;
function prop(name,w,h,colors,paint,props={}){
 return {name,w,h,colors,...props,draw(a,b,id,lit=true){
  const prefix='dtr'+ ++sequence+'-';
  const defs=[];
  function fade(mode,...stops){
   const tag=mode==='r'||mode==='glow'?'radialGradient':'linearGradient',key=prefix+defs.length;
   const axis=mode==='r'?'cx=".35" cy=".22" r=".88"':mode==='x'?'x2="1" y2="0"':mode==='y'?'x2="0" y2="1"':'';
   const list=stops.map((c,i)=>'<stop offset="'+i/(stops.length-1)+'" stop-color="'+c+'" stop-opacity="'+(mode==='glow'?[.96,.48,0][i]:1)+'"/>').join('');
   defs.push('<'+tag+' id="'+key+'" '+axis+'>'+list+'</'+tag+'>');
   return 'url(#'+key+')';
  }
  const [A,B]=[a,b].map((v,i)=>{
   const c=typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v)?v:colors[i];
   const lo=tint(c,-.52),hi=tint(c,.57);
   return {c,lo,hi,face:fade('r',hi,c,tint(c,-.45)),edge:fade('y',hi,c,lo),round:fade('x',lo,c,hi,c,lo)};
  });
  const gold=fade('y','#fff5bb','#f3be64','#b45e3c','#ffd36e');
  const stud=(x,y,r=2.8)=>dot(x,y,r,gold,ink,1)+dot(x-r*.25,y-r*.36,r*.36,ivory);
  const shade=(x=w/2,y=h-6,u=w*.46,v=5)=>oval(x,y,u,v,'#231531','none',0,.25)+oval(x,y,u*.68,v*.65,'#231531','none',0,.3);
  const body=paint({A,B,gold,fade,shade,stud,lit});
  return '<svg class="dpArt dtrArt" viewBox="0 0 '+w+' '+h+'" stroke-linecap="round" stroke-linejoin="round" fill="none" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg"><defs>'+defs.join('')+'</defs>'+body+'</svg>';
 }};
}

const parasol=prop('Riviera parasol',240,212,['#b64e5c','#ffe6ae'],({A,B,shade,gold,stud,fade})=>{
 const brass=fade('x','#714338','#a86245','#ffe5a4','#b97749','#7b4640');
 const ribs=[-116,-99,-63,-22,22,63,99,116];
 const cap=i=>58+Math.round(7*(1-(ribs[i]/116)**2));
 return shade(120,202,52,9)+at(120,0,
  oval(0,199,27,8,A.round,ink,2)+oval(0,197,26,7,A.face,ink)+
  path('M-18 197Q-8 191-7 180H7Q8 191 18 197Q0 203-18 197',brass)+
  box(-4,43,8,144,2,brass)+box(-7,178,14,7,2,gold)+
  both(trim('M0 94L78 56',brass,2.6))+box(-7,90,14,8,3,gold)+stud(0,94,2.3)+
  oval(0,64,116,17,A.lo,ink,2)+
  many(7,i=>{
   const x=ribs[i],u=ribs[i+1],y=cap(i),v=cap(i+1),c=i%2?B:A;
   const seam='Q'+Math.round((x+u)/2)+' '+(v+3)+' '+u+' '+v;
   return path('M0 11Q'+Math.round(x*.71)+' 21 '+x+' '+y+seam+'Q'+Math.round(u*.71)+' 21 0 11',c.face,ink,1.75)+
    path('M'+x+' '+y+seam+'v9C'+u+' '+(v+27)+' '+x+' '+(y+27)+' '+x+' '+(y+9)+'Z',c.edge,ink,1.8)+
    line('M'+(x+3)+' '+(y+10)+'C'+(x+3)+' '+(y+20)+' '+(u-3)+' '+(v+20)+' '+(u-3)+' '+(v+10),c.hi,1.5)+
    (i%2?at((x+u)/2,v+10,path('M-4-1L0-5 4-1 0 3Z',A.c,A.lo,1)):'');
  })+
  many(8,i=>stud(ribs[i],cap(i)+2,2.15))+
  path('M-22 16Q0 2 22 16Q0 20-22 16Z',A.round,ink,1.7)+stud(0,7,5)+
  line('M-81 40Q-57 22-30 19M-94 52L-87 46',ivory,2,.58)
 );
});
const deckchair=prop('Cane terrace chair',92,105,['#388881','#bf7f4c'],({A,B,gold,shade,stud})=>
 shade()+at(46,0,
  both(trim('M-25 60L-29 88',B.c,5))+
  path('M-29 64L-33 24C-35-4 35-4 33 24L29 64Z',B.face,ink,2.2)+
  path('M-24 60L-27 24C-28 3 28 3 27 24L24 60Z',A.face,ink,1.8)+
  many(7,i=>at((i-3)*7,0,line('M-3 22L3 29-3 36 3 43-3 50M3 22L-3 29 3 36-3 43 3 50',B.hi,1.55,.83)))+
  both(line('M-30 38L-31 21Q-29 8-9 6',B.hi,1.5)+box(-35,26,8,6,1,gold,ink,1.2))+
  path('M-22 20Q0-3 22 20L17 25Q0 13-17 25Z',A.edge,ink,1.4)+stud(0,15,3.2)+
  both(trim('M-32 67L-36 96',B.c,6)+box(-40,91,9,6,2,gold,ink,1.2)+line('M-34 77L-35 87',B.hi,1.45))+
  trim('M-34 84Q0 88 34 84',B.c,3)+box(-39,59,78,16,6,B.round)+
  path('M-38 57L-28 48Q-26 46-18 46H18Q26 46 28 48L38 57Q45 68 31 69H-31Q-45 68-38 57Z',A.face)+
  many(5,i=>at((i-2)*13,0,path('M-3 48H3L'+(4+(i-2)*1.6)+' 61h-8Z',ivory,'none',0,.68)))+
  line('M-35 62Q0 66 35 62',A.hi,1.8)+
  both(trim('M-30 37Q-42 39-40 50L-38 64',B.c,5)+stud(-40,49,3.4))
 ),{seat:46});
const patioTable=prop('Mosaic table',116,83,['#4c9485','#ffcf81'],({A,B,gold,stud,shade})=>
 shade(58,77,45,6)+at(58,0,
  both(trim('M-28 72Q-34 65-26 63C-11 61-6 57-7 42Q-9 34-21 33',A.lo,4)+stud(-28,73,3.5))+
  box(-6,28,12,34,4,A.round)+box(-9,53,18,6,2,gold)+
  trim('M0 60V77',A.c,5)+stud(0,77,3.5)+
  path('M-52 22V29C-50 49 50 49 52 29V22Z',A.round)+
  line('M-44 34Q0 50 44 34',gold,2)+
  path('M-55 18V24C-55 45 55 45 55 24V18Z',B.round)+
  oval(0,18,55,16,B.face,ink,2.25)+oval(0,18,51,13.6,A.face,ink,1.35)+
  at(0,18,many(12,i=>at(0,0,
   path('M12 0L26-6 40 0 26 6Z',i%2?B.hi:B.c,'none')+
   dot(45,0,3.3,B.hi),30*i))+dot(0,0,9,B.c)+dot(0,0,5,A.lo),0,1,.264)+
  line('M-45 12Q-20 2 16 6',ivory,1.5,.7)
 ),{surface:65});

const leaf=(x,y,r,k,c='#61946a',v=mint)=>at(x,y,
 path('M0 0Q-10-15 0-23Q11-13 0 0Z',c,ink,1.3)+line('M0-4V-17',v,1.5,.76),r,k);
const flower=(x,y,k,c,center='#ffcc66')=>at(x,y,
 path('M0-7C4-15 11-9 7-4C16-4 13 7 7 4C11 12 2 15 0 8C-2 15-11 12-7 4C-13 7-16-4-7-4C-11-9-4-15 0-7Z',c,ink,1.4)+
 line('M-8-6Q-8-10-4-9M3-9Q7-11 8-7M-9 1Q-8-2-5-1',ivory,1.4,.72)+
 dot(0,0,4,center,'#8e523f',1.3)+dot(-1,-1,1.5,ivory),x*16,k);
const flowerbox=prop('Wildflower box',136,82,['#eb7e7a','#407a6c'],({A,B,shade,gold,stud})=>
 shade()+box(15,66,12,11,2,B.edge)+box(109,66,12,11,2,B.edge)+
 box(8,37,120,34,6,B.round)+
 many(5,i=>box(14+i*22,46,20,21,2,B.face,B.lo,1.1))+
 line('M14 67H122',gold,1.6)+stud(19,60)+stud(117,60)+
 many(14,i=>leaf(14+i*8,40,-36+30*(i%3),(i%3)*.22+.91,i%2?'#5f9568':'#346a5c'))+
 many(7,i=>flower(15+17*i,[23,12,22,17,12,26,21][i],.86,i%3?A.face:ivory,A.hi))+
 box(5,36,126,11,4,B.edge)+line('M10 40H126',gold,1.6)+
 many(8,i=>leaf(10+16*i,33,148+(i%2)*59,(i%4)*.08+.65))+
 many(6,i=>flower(17+20*i,i%2?34:30,1-i%2*.26,i%3?A.edge:'#ffbc5d'))+
 flower(118,39,.83,ivory)+flower(52,43,.55,ivory));
const hedge=prop('Bay hedge',148,81,['#518363','#b2654e'],({A,B,shade,stud,gold})=>
 shade()+box(15,49,118,27,5,B.round)+
 box(22,61,104,10,3,B.face,B.lo,1.4)+
 many(9,i=>at(30+i*11,66,path('M-3 0L0-3 3 0 0 3Z',gold,B.lo,.8)))+
 box(8,48,132,10,3,B.edge)+line('M12 51H136',gold,1.7)+
 path('M10 45Q0 41 8 28Q2 13 18 11Q28 0 41 9Q53 1 65 8Q78-3 94 8Q106 3 117 9Q142 3 141 23Q149 38 136 44Q132 53 115 47H29Q17 52 10 45',A.face)+
 many(6,i=>at(22+21*i,30-(i%2)*2,line('M-11 13Q-1 8 2 13Q9 6 15 12',A.lo,3,.8)+
  leaf(-3,10,-35,.58,A.c,A.hi)+leaf(2,5,37,.66,A.c,A.hi)+leaf(-3,-4,-23,.61,A.face,A.hi)+
  dot(8,4,2.4,i%2?ivory:rose)+dot(13,1,2,rose)))+
 stud(17,53,2.4)+stud(131,53,2.4));
const cobblelamp=prop('Firefly lamp',82,198,['#39776d','#ffad4c'],({A,B,shade,gold,stud,lit,fade})=>{
 const light=fade('glow',ivory,B.c,B.c);
 return shade(41,191,29,7)+at(41,0,
  oval(0,187,21,7,A.round,ink,2)+
  path('M-18 186Q-9 178-10 153Q-12 147-6 142L-4 92H4L6 142Q12 147 10 153Q9 178 18 186Q0 193-18 186Z',A.round)+
  box(-13,175,26,7,3,gold)+box(-9,141,18,7,3,gold)+box(-7,99,14,6,3,gold)+
  both(trim('M-4 117Q-23 110-14 101Q-9 99-10 106',A.c,2.2))+
  path('M-6 101Q-6 91-17 83H17Q6 91 6 101Z',A.round)+
  path('M-24 31L-16 83H16L24 31Z',lit?B.face:A.lo,ink,3)+
  (lit?animate('halo',dot(0,55,47,light)+oval(0,55,8,16,B.hi)+oval(0,55,5,12,ivory)+glint(-28,46,.7)+glint(21,69,.7)):'')+
  both(line('M-15 32L-10 82M0 80L-12 67-18 72M0 33L-13 44-21 40',A.lo,2.5))+
  box(-21,79,42,8,3,A.edge)+box(-17,84,34,4,2,gold,ink,1.3)+
  path('M-27 29Q-8 18-7 11H7Q8 18 27 29Z',A.round)+
  both(line('M-14 27L-4 15',gold,1.7))+
  box(-29,27,58,7,3,A.edge)+line('M-23 30H23',gold,1.8)+stud(0,7,5)+
  (lit?animate('fireflies',dot(-32,71,2,B.hi)+dot(29,40,2.6,B.hi)+dot(26,28,1.6,ivory)):'')
 );
});

const birdbath=prop('Robin fountain',106,127,['#9c839c','#72cfd2'],({A,B,shade,stud,gold})=>
 shade(53,120,42,7)+at(53,0,
  oval(0,116,30,8,A.round,ink)+oval(0,113,30,7,A.face,ink)+
  path('M-21 113Q-4 106-13 83L-22 76H22L13 83Q4 106 21 113Q0 119-21 113Z',A.round)+
  box(-14,83,28,6,3,gold)+box(-15,104,30,5,2,gold)+
  path('M-48 52C-41 90 41 90 48 52Z',A.round,ink,2.3)+
  many(7,i=>at((i-3)*10,64-((i-3)**2)*.65,path('M-5 0Q0 18 5 0',A.edge,A.lo,1),-7*(i-3)))+
  oval(0,54,49,13,A.edge,ink,2)+oval(0,51,49,13,A.face,ink,2)+oval(0,51,43,10,B.face,ink,1.6)+
  animate('ripple',oval(-2,53,21,5,'none',ivory,1.4))+
  line('M-36 51Q-31 55-26 54M12 57Q26 56 30 52',ivory,1.4,.85)+
  at(-15,0,
   path('M-11 49Q0 43-5 31H5Q0 43 11 49Q0 54-11 49Z',A.round,ink,1.4)+
   oval(0,29,18,6,A.round,ink)+oval(0,27,18,5.4,B.face,ink)+
   stud(0,24,5)+
   both(line('M0 25Q12-10 15 24Q21 24 20 37Q19 47 24 49',B.c,3.7)+line('M0 25Q12-10 15 24Q21 24 20 37Q19 47 24 49',ivory,1.05))+
   animate('drops',dot(-10,11,2.2,B.hi)+dot(16,12,1.9,B.hi)+dot(24,39,2,B.hi)+dot(-15,39,2,B.hi)))+
  at(31,44,
   line('M-5-6V0L-9 0M4-8V0H1',ink,2.4)+
   animate('robin',
    path('M5-17L19-23L15-14L19-13L6-10Z','#704454',ink,1.4)+
    path('M-13-17C-12-34 10-29 11-15C15 3-18-1-13-17Z','#86535d',ink,1.7)+
    oval(-5,-12,8,7,rose)+path('M1-15Q11-23 13-12Q10-6 1-10Z','#ad786a',ink,1.2)+
    dot(-7,-20,2.4,ink)+dot(-8,-21,.85,ivory)+path('M-12-20L-19-17L-12-15Z',gold,ink,1.1)
   ))+
  glint(-23,48,.62)+glint(17,51,.5)
 ));
const bicycle=prop('Flower courier',168,122,['#47aea4','#bd794b'],({A,B,shade,gold,stud})=>{
 const wheel=x=>at(x,83,
  dot(0,0,31,'none',ink,6)+dot(0,0,31,'none','#625069',2.7)+
  dot(0,0,27,'none','#ffe0a3',2)+
  many(8,i=>at(0,0,line('M0-26V26','#f3bc87',1,.85),i*22.5))+
  stud(0,0,4.2));
 return shade(84,115,81,6)+wheel(36)+wheel(132)+
  trim('M6 64Q27 32 59 55M109 55Q136 35 161 63',A.c,3.3)+
  trim('M36 83L65 48L77 87H40Z',A.c,3)+
  trim('M62 34L77 85Q111 75 118 47M115 36Q91 71 70 62',A.c,4.5)+
  trim('M111 22L132 83',A.c,4)+
  line('M68 49L75 73M84 79Q104 70 113 53',A.hi,1.2)+
  box(52,36,24,4,1,gold)+
  path('M48 34C44 22 59 26 65 28Q82 27 78 35L59 38Z',B.face)+
  trim('M34 81L77 77A10 10 0 1 1 77 97L34 90Z',A.c,2.8)+
  path('M34 81L77 77A10 10 0 1 1 77 97L34 90Z',A.face,ink,1.4)+
  stud(36,85,3)+stud(132,83,3)+stud(77,87,6)+
  trim('M77 87L84 99',B.c,2.3)+box(79,97,14,5,1,B.edge)+
  trim('M114 31Q111 14 101 15H94',B.c,3.5)+box(82,11,19,8,3,B.round)+
  stud(108,19,4)+
  many(5,i=>leaf(129+i*5,28,-50+i*26,.91))+
  flower(133,11,.78,ivory)+flower(150,14,.8,rose)+flower(141,19,.74,'#ffaa42')+
  path('M122 24H159L154 44Q140 48 127 44Z',B.face)+
  many(3,i=>line('M127 '+(32+i*4)+'h27',B.hi,1.5))+
  many(5,i=>line('M'+(128+i*6)+' 28l'+(2-i)+' 16',B.lo,1,.72))+
  box(120,22,40,7,3,B.edge)+stud(140,34,3.3);
});
const pennants=prop('Harbor bunting',260,69,['#369b8a','#e06653'],({A,B,stud,gold})=>
 line('M5 6Q130 48 255 6',ink,4)+line('M5 6Q130 48 255 6','#f3cd8f',1.7)+
 many(9,i=>{
  const u=.052+i*.112,c=i%2?B:A;
  return at(5+250*u,6+84*u*(1-u),
   animate('bunting',
    path(i%3===1?'M-12 0H12V31L0 24-12 31Z':'M-12 0H12L1 35Z',c.edge,ink,1.5)+
    line('M-9 4H9',ivory,1.8)+
    path(i%3===1?'M0 20C-11 14-6 7 0 12C6 7 11 14 0 20Z':'M0 8L5 14 0 20-5 14Z',i%3===1?gold:ivory,'none')+
    (i%3===1?'':stud(1,35,2.3))
   ),(4-i)*4.2);
 })+stud(5,6,3.2)+stud(255,6,3.2));
const sandwich=prop('Coffee chalk sign',88,114,['#2b5052','#b56b46'],({A,B,shade,gold,stud})=>
 shade()+trim('M61 12L80 96M19 84H77',B.c,8)+
 trim('M16 12L8 107M70 12L62 107',B.c,8)+
 path('M13 15H74L67 94H6Z',B.edge)+
 path('M19 20H68L62 86H13Z',A.face)+
 path('M17 21Q21 3 43 3Q65 3 70 21Z',B.face)+
 line('M24 18Q43 0 63 18',gold,2)+
 stud(17,17)+stud(70,17)+stud(11,89)+stud(63,89)+
 at(40,50,
  animate('steam',line('M-8-8Q-12-11-7-15T-6-22M-1-7Q-6-11 0-15T0-24M6-9Q3-11 8-15T8-21',ivory,1.6,.8))+
  line('M-15-3Q-13 13-2 13Q9 13 11-3Q-2 1-15-3Q-3-8 11-3M10-1Q24-5 14 5L9 6M-18 12Q-2 20 16 11',ivory,2.1)+
  path('M-2 9C-9 5-6 1-2 4C2 1 5 5-2 9Z',rose,'none')+
  line('M-14 24Q-10 21-6 24T2 24T10 24',rose,1.8),4)+
 glint(23,36,.5)+glint(60,39,.63)+
 box(3,91,68,7,3,B.edge)+box(26,87,15,4,1,ivory,ink,1)+box(44,87,9,4,1,rose,ink,1));
Object.assign(window.DuskParlorArt,{parasol,flowerbox,cobblelamp,hedge,birdbath,bicycle,deckchair,patioTable,pennants,sandwich});
})();
