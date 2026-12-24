// Avatar values are cosmetic only. Closet titles, presets and mix settings stay on the device.
window.DuskStyle=(()=>{
'use strict';
const styles={
 build:['Classic','Willowy','Petite','Broad','Full','Sturdy','Athletic','Tall'],
 ...window.DuskFaceOptions,...window.DuskHairOptions,...window.DuskClothesOptions
};
const scales={height:[86,116],width:[82,120],legLength:[84,118],headSize:[87,112],eyeSize:[75,120],eyeGap:[84,112],eyeHeight:[-3,3]};
const colors={
 skin:'#f3b98c',hair:'#5e3338',coat:'#2d9092',accent:'#f5b545',
 dye:'#e19371',hatColor:'#2d9092',hatTrim:'#f5b545',pinColor:'#f9be72',
 iris:'#87462f',iris2:'#87462f',browColor:'#5e3338',lipColor:'#98414e',beardColor:'#5e3338',
 frameColor:'#794151',metalColor:'#eeb457',blushColor:'#e86e76',
 outerColor:'#477392',pantsColor:'#514059',sockColor:'#f4c986',shoeColor:'#a2593d',soleColor:'#553449',
 neckColor:'#f5b545',bagColor:'#b46138',gloveColor:'#d4964a',patternColor:'#ffe8b2',beltColor:'#69423c'
};
const color=v=>typeof v==='string'&&/^#[a-f0-9]{6}$/i.test(v);
const valid=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b;
function garment(g){
 if(!g||!Array.isArray(g.ink)||g.ink.length!==6||![...g.ink,g.base,g.arm,g.trim].every(color)||typeof g.pixels!=='string'||!/^[0-6]{144}$/.test(g.pixels))return null;
 const item={};
 for(const [k,n] of Object.entries({cut:7,sleeve:5,neck:6,hem:4,detail:8,repeat:2})){
  if(!valid(g[k],0,n))return null;
  item[k]=g[k]
 }
 return {...item,base:g.base,arm:g.arm,trim:g.trim,ink:g.ink.slice(),pixels:g.pixels}
}
function clean(src={}){
 const a=src||{},o={v:2};
 for(const [k,list] of Object.entries(styles))o[k]=valid(a[k],0,list.length-1)?a[k]:0;
 for(const [k,[lo,hi]] of Object.entries(scales))o[k]=valid(a[k],lo,hi)?a[k]:k==='eyeHeight'?0:100;
 const base={...colors,browColor:a.hair,beardColor:a.hair,hatColor:a.coat,hatTrim:a.accent,neckColor:a.accent,iris2:a.iris};
 for(const k of Object.keys(colors))o[k]=color(a[k])?a[k].toLowerCase():color(base[k])?base[k].toLowerCase():colors[k];
 if(a.garment){const piece=garment(a.garment);if(piece){o.garment=piece;if(Number.isSafeInteger(a.receipt)&&a.receipt>0)o.receipt=a.receipt}}
 return o
}
const defaultLook=clean({hat:1,cut:1});
const validate=o=>o?.v===2&&(!o.garment||!!garment(o.garment))&&Object.entries(clean(o)).every(([k,v])=>k==='garment'||o[k]===v);
const body=[[1,1,1,1],[.86,.96,1.08,1.1],[.93,.89,.88,.98],[1.2,1,1.02,1],[1.24,1.09,1.01,1],[1.15,1.10,.92,.97],[1.17,.92,1.06,1.06],[1.02,1.02,1.13,1.18]];
function proportions(o){
 const [sx,hip,tall,long]=body[o.build];
 const legs=long*o.legLength/100,torso=tall*o.height/100;
 const pelvis=154-32*legs;
 const neck=pelvis-29*torso;
 const head=neck-92*o.headSize/100;
 return {legs,upper:sx*o.width/100,lower:hip*o.width/100,torso,pelvis,neck,head,scale:o.headSize/100}
}
const palettes=[
 ['Harbor','#226d70','#f7ba62','#eab569','#453956','#89443a','#ffe4b6'],
 ['Rose tea','#a94468','#ffe2cb','#663451','#5c3452','#874754','#ffd8ad'],
 ['Wisteria','#7967af','#f9c3d9','#535087','#393953','#754c71','#e9d7ff'],
 ['Forest','#376956','#e3ad6b','#234b41','#353f41','#693e32','#fcf1c5'],
 ['Rainy day','#4578a0','#f4ae43','#eab33d','#2b3755','#bd612d','#f5ecc9'],
 ['Chai','#d49262','#713a32','#a05c40','#604034','#512d31','#ffe3ae'],
 ['Midnight','#34344e','#e6b66e','#282439','#282338','#392439','#f9dc93'],
 ['Cloud','#ffe6d0','#c17b83','#b6cdd6','#796479','#8e5250','#fff8ed'],
 ['Poppy','#bd3e43','#ffe2a1','#9f322c','#38415c','#602735','#f4e4dc'],
 ['Lagoon','#4bb7b3','#27516e','#b9d65b','#406288','#274861','#eafbd9'],
 ['Ink','#282638','#eee9ee','#454252','#292630','#252031','#f2f1ed'],
 ['Peach','#e38889','#7d443f','#c75165','#80425d','#9a5056','#fff4ca']
];
function palette(i){
 const [,coat,accent,outerColor,pantsColor,shoeColor,patternColor]=palettes[i];
 return {coat,accent,outerColor,pantsColor,shoeColor,patternColor,hatColor:coat,hatTrim:accent,
  sockColor:patternColor,bagColor:shoeColor,gloveColor:outerColor,neckColor:accent,beltColor:shoeColor,pinColor:accent}
}
const identity='build height width legLength headSize faceShape eyeShape brows nose mouth beard marks blush ears lashes eyeSize eyeGap eyeHeight cut bangs streak skin hair dye iris iris2 browColor lipColor beardColor blushColor'.split(' ');
const dressOnly=(o,look)=>clean({...look,...Object.fromEntries(identity.map(k=>[k,o[k]]))});
// Ready-made combinations are also starting points for individual pieces.
const outfits=[
 ['Night barista',0,{top:2,outer:5,bottom:3,shoes:3,bag:1,neck:3,hat:1,badge:6,glasses:1,earrings:1}],
 ['Petal courier',3,{top:7,outer:6,bottom:7,socks:5,shoes:4,bag:6,neck:1,hat:8,pattern:6,earrings:6}],
 ['Cloud baker',7,{top:0,outer:5,bottom:4,shoes:11,hat:5,hatColor:'#fff1d6',neck:2,bag:1,wrist:4,earrings:3}],
 ['Moon keeper',2,{top:12,outer:7,bottom:9,shoes:9,neck:5,bag:5,hat:2,pattern:5,earrings:5,belt:4,badge:1}],
 ['Quay sailor',4,{top:10,bottom:2,socks:2,shoes:2,neck:1,bag:2,hat:17,earrings:2}],
 ['Berry picnic',8,{top:7,bottom:11,shoes:4,socks:5,pattern:2,hat:11,wrist:1,neck:6,bag:3}],
 ['Vinyl club',10,{top:1,outer:9,bottom:5,shoes:2,hat:13,glasses:7,earrings:9,neck:1,wrist:2,bag:1,belt:4,badge:2}],
 ['After the rain',4,{top:3,outer:3,bottom:1,shoes:5,hat:12,neck:1,bag:7,pattern:8}],
 ['Orchard',5,{top:9,outer:11,bottom:3,shoes:0,hat:6,neck:2,bag:1,pattern:3,wrist:3,belt:5}],
 ['Tea ceremony',1,{top:12,outer:8,bottom:12,shoes:7,hat:0,hairpin:8,neck:1,pattern:6,belt:3,bag:1}],
 ['Story hour',6,{top:8,outer:2,bottom:0,shoes:3,hat:15,neck:4,bag:4,glasses:8,badge:8,wrist:2}],
 ['Star party',11,{top:6,bottom:10,shoes:10,neck:6,bag:8,earrings:10,hat:18,pattern:4,socks:3,glasses:6}],
 ['Skate night',9,{top:5,bottom:5,shoes:1,neck:1,bag:2,hat:10,badge:3,pattern:1,socks:2}],
 ['Reading nook',5,{top:13,bottom:8,shoes:6,bag:1,neck:5,glasses:10,hat:3,socks:4}],
 ['Festival',2,{top:11,bottom:6,shoes:10,neck:7,bag:5,earrings:7,hat:14,belt:4,pattern:7}],
 ['Sunday stroll',3,{top:4,outer:10,bottom:1,shoes:1,hat:0,hairpin:6,neck:1,bag:4,wrist:2}]
].map(([name,i,parts])=>[name,clean({...palette(i),...parts})]);
window.DuskFit=(look,design,receipt=0)=>clean({...look,top:1,pattern:0,outer:0,bag:1,badge:0,neck:1,belt:0,garment:design,receipt});
return {styles,scales,colors,garment,clean,validate,defaultLook,proportions,palettes,palette,outfits,dressOnly,identity};
})();
