/* Little keepsakes for the neighborhood cast, in market.js portrait order. */
(() => {
'use strict';
const ink='#482738',gold='#f9bd56',cream='#fff2bc',white='#fffbeb',copper='#ae583c';
const p=(d,c,b=ink,w=2.4)=>`<path d="${d}" fill="${c}" stroke="${b}" stroke-width="${w}"/>`;
const l=(d,b=ink,w=2)=>p(d,'none',b,w);
const e=(x,y,rx,ry,c,b=ink,w=2)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" stroke="${b}" stroke-width="${w}"/>`;
const dot=(x,y,r,c)=>e(x,y,r,r,c,'none');
const box=(x,y,w,h,r,c,b=ink,z=2.3)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" stroke="${b}" stroke-width="${z}"/>`;
const g=(t,s,cls='')=>`<g transform="${t}" class="${cls}">${s}</g>`;
const at=(x,y,s,a=0,k=1)=>g('translate('+x+' '+y+') rotate('+a+') scale('+k+')',s);
const flash=(x,y,k=1)=>at(x,y,p('M0-8Q1-1 6 0Q1 1 0 8Q-1 1-6 0Q-1-1 0-8',white,'none'),0,k);
const rose=(x,y,c,a)=>at(x,y,
 p('M-9 0Q-12-6-5-7Q-1-13 4-8Q10-9 9-2Q13 3 6 6Q5 10-1 8Q-9 10-9 0Z',c)+
 l('M-7 1Q-7 6 0 5T6-1Q5-5 0-5T-4-1Q-2 2 1 0','#98374d',1.8)+l('M-6-4L-3-6M3 4L6 2','#ffd1a1',2),a);
const props=[
 // Clover, late-shift florist
 p('M36 35Q18 36 8 26L17 22L10 8L27 11Q37 2 48 5L43 22Q59 19 57 31Z','#459875')+
 l('M41 26L47 22M38 13L43 8M18 9L24 17','#b2d588',2)+
 rose(21,18,'#f08b94',-12)+rose(37,17,'#ea586d',32)+rose(30,26,'#ffac65',15)+
 p('M9 25Q31 34 50 19L45 56L36 59Z','#f8c083')+
 p('M9 25L28 29L45 55L36 59Z','#fff3c4')+
 l('M44 30L40 38',cream,2.8)+
 p('M38 43Q24 32 24 44Q25 49 38 44Q52 53 54 44Q55 36 38 43Z','#cb4560')+e(38,43,4,4,'#ff7384'),

 // Finn, miniature last-bus satchel with a punched ticket
 g('rotate(8 32 36)',
 l('M23 24V17Q23 11 29 11H40Q46 11 46 17V24',ink,7)+l('M23 24V17Q23 11 29 11H40Q46 11 46 17V24',gold,3)+
 p('M10 26L6 12L23 6L29 23Z',cream)+l('M11 15L18 13M12 19L20 16',copper)+dot(19,10,1.5,copper)+
 box(14,43,9,13,3,'#502b3a')+box(41,43,9,13,3,'#502b3a')+
 box(9,19,46,32,7,'#df5a42')+box(14,24,36,14,3,'#284864')+
 p('M16 34V27H27L19 34ZM36 36L44 26H48L40 36Z','#7da6b2','none')+
 l('M32 25V37M26 43H38M26 47H38')+l('M16 22H42','#ffd184')+
 e(17,44,3.6,3.6,cream)+e(47,44,3.6,3.6,cream)),

 // Bram, hurricane lantern
 g('rotate(13 33 33)',
 l('M21 22Q12 3 31 3T42 23',ink,5)+l('M21 22Q12 3 31 3T42 23',gold,2)+
 e(31,34,26,25,'#ffb64737','none')+
 p('M18 21Q12 44 23 50H39Q50 44 44 21Z','#ff964c')+
 g('',e(31,37,11,12,'#ffdb69','none')+p('M31 47Q20 40 31 25Q31 31 35 34Q42 43 31 47',white,'none'),'dkLight')+
 l('M19 21L41 49M43 21L21 49','#7c3640',2.1)+
 p('M13 22L23 15H39L49 22V25H13ZM21 49H41L48 55V58H14V55Z','#256578')+
 box(23,11,16,6,2,copper)+l('M17 22H45M20 55H42',gold,2.6)+
 l('M19 30L18 38',white,2)),

 // Miso, two clothbound books and a ribbon
 g('rotate(-12 32 35)',
 box(7,32,43,18,5,'#247172')+box(16,35,35,12,3,'#ffe0a1')+l('M21 41H45',copper,1.6)+l('M11 37V44',gold,2.3)+
 box(11,16,44,18,5,'#b0445c')+box(10,19,36,12,3,cream)+l('M15 25H42','#bb7651',1.7)+
 p('M24 23H33L31 44L26 39L21 42Z','#ec7951')+l('M50 22V28',gold,2.5)+
 l('M15 14H45',cream,1.4)),

 // Orla, brass telescope
 g('rotate(29 33 33)',
 box(36,27,24,12,3,'#93604d')+box(53,24,7,18,2,gold)+
 box(20,23,23,20,3,'#464577')+l('M26 27H39','#a4a4df',3)+
 box(8,18,22,30,4,'#cc7a37')+p('M11 20H28V32H11Z',gold,'none')+l('M16 23H25',cream,3)+
 box(27,20,7,26,2,gold)+e(11,33,10,16,gold)+e(10,33,7,12,'#378b98')+
 p('M5 32Q6 22 11 23L14 26L6 37Z','#b0ebe0','none')+flash(9,28,.66)+
 l('M44 32L49 32',cream,2)),

 // Sora, windowsill basil
 p('M33 38Q26 21 12 24Q4 23 5 8Q27 4 33 22Q37 7 57 12Q58 31 36 29L36 38Z','#5eaa69')+
 p('M32 23Q22 6 38 3Q46 14 32 23Z','#9ac662')+
 l('M32 36Q32 21 13 13M33 30Q43 19 50 17','#326956',2.5)+l('M10 10L16 10M43 18L48 15','#ddef92',2)+
 p('M15 33L19 54Q32 59 45 54L49 33Z','#b95841')+
 p('M18 36L22 51Q32 55 38 52L40 36Z','#ea8050','none')+
 box(12,30,40,9,3,'#f6a15b')+l('M17 33H37',cream,2)+
 p('M32 52Q20 43 29 43L32 45L35 43Q44 43 32 52Z',cream,'none'),

 // Hazel, spool and dressmaker's shears
 g('rotate(-16 23 32)',box(11,16,24,32,3,'#d4568a')+
 box(7,12,32,7,3,gold)+box(7,45,32,7,3,gold)+l('M15 26L30 22M15 32L29 28M16 38L25 35','#ffb8cd',2.6))+
 p('M36 36L29 6Q40 11 43 30L53 9Q61 15 43 39Z','#c1d7dd')+
 l('M34 12L40 31L49 42M50 20L39 39L32 44',ink,2)+
 e(40,30,3.6,3.6,gold)+e(32,46,7,9,gold)+e(50,45,7,9,gold)+e(32,46,3.2,5,'#753855')+e(50,45,3.2,5,ink)+flash(52,11,.86),

 // Otis, copper pan with a sunny-side egg
 g('rotate(-14 32 34)',
 box(34,28,28,10,4,'#d3844a')+dot(56,33,2,cream)+
 e(25,36,21.5,19,copper)+e(25,32,21.5,19,gold)+e(25,32,18,15,'#384157')+
 p('M12 29Q12 21 20 22Q23 18 28 21Q38 20 38 29Q44 39 32 41Q29 46 19 41Q7 43 12 29Z','#fffae2','#eab478',1.5)+
 e(24,31,7.4,7,'#ffb332','#ce6b39',1.7)+e(22,29,3.1,2,cream,'none')+l('M10 48L18 51',cream,2.5)),

 // Mae, pocket palette and brush
 p('M53 34Q43 56 22 53C-6 49 3 14 21 14C35 13 28 27 40 25Q56 22 53 34Z','#ffcb82')+
 l('M11 29Q12 21 20 19',cream,3)+e(42,35,5,4,'#8a543e')+
 dot(17,28,5,'#47a497')+dot(15,39,4.3,'#e9646c')+dot(24,46,4,'#6372a6')+dot(33,46,4.1,cream)+
 p('M22 54L43 18L49 22L25 56Z','#af6749')+p('M38 24L44 15L52 20L45 30Z','#93d0cc')+
 p('M44 16Q40 9 58 4Q60 17 52 21Z','#7d3d56')+p('M45 13Q45 10 57 5L56 13L52 11L49 15Z','#e26972','none')+l('M46 20L43 24',white,1.7),

 // Kit, midnight transistor radio
 g('rotate(8 31 35)',
 l('M14 27L5 6',ink,4)+l('M14 27L5 6',cream,1.7)+e(5,6,3,3,'#ec8c6b')+
 l('M19 26V18Q19 12 24 12H42Q48 12 48 18V26',ink,7)+l('M19 27V18Q19 12 24 12H42Q48 12 48 18V27','#996456',3)+
 box(5,21,53,32,7,'#479592')+l('M11 24H48','#b9e4be',2.3)+
 e(21,37,12,12,gold)+e(21,37,9,9,'#374761')+l('M16 33H26M14 37H28M16 41H26','#8195a5',1.9)+
 box(36,27,17,9,2,'#fff1b8')+l('M43 28V35','#cc5149',2.6)+e(41,43,4,4,gold)+e(50,43,3.1,3.1,'#ea7257'))
];
const svg=(cls,art)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" class="${cls}" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">${art}</svg>`;
function prop(i){
 if(!Number.isInteger(i)||!props[i])return '';
 return svg('dkProp','<g class="dkGrip">'+props[i]+'</g>')
}
function coin(){
 return svg('dkCoin',
  e(32,34,28,28,copper,ink,3)+l('M14 53L15 56M22 56L23 59M32 57V60M42 56L41 59M50 53L49 56',gold,2.6)+
  e(32,30,28,27,'#ffc557',ink,3)+e(32,30,23,22,'#dc823b','#fff4a4',2.3)+
  p('M32 11L38 23L52 25L42 35L44 48L32 42L20 48L22 35L12 25L26 23Z','#9d4735','#9d4735',2)+
  p('M32 11L38 23L51 25L41 33L43 45L32 39L21 45L23 33L13 25L26 23Z','#ffe678','#a55629',1.7)+
  p('M32 13L32 29L16 26L27 24Z',white,'none')+p('M32 29L41 43L32 38L23 43Z','#ffac34','none')+
  l('M9 19Q13 10 23 7',white,2.7)+g('',flash(51,13,1.04)+flash(11,40,.65),'dkLight'))
}
window.DuskPatronArt={prop,coin};
})();
