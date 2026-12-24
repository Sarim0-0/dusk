// A garment is drawn once in traveler coordinates, with the same cut and
// stitches on the rack, the dress form and the articulated player.
(()=>{
'use strict';
const options=window.DuskLoomOptions={
 cut:['Tee','Sweater','Blouse','Jacket','Tunic','Sundress','Gown','Pinafore'],
 sleeve:['Short','Long','Puff','Bell','Sleeveless','Frill'],
 neck:['Crew','V-neck','Peter Pan','Sailor','Roll neck','Sweetheart','Square'],
 hem:['Plain','Stripe','Scallop','Pleats','Lace'],
 detail:['None','Buttons','Pocket','Bow','Sash','Gold chain','Stars','Leaves','Lacing'],
 repeat:['Emblem','All over','Hem band']
};
let serial=0;
const dark='#382137',pearl='#fff5d7',brass='#ffc765',wood='#7f3d33';
const color=(v,f)=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v)?v:f;
const mix=(a,t,b=pearl)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
const shade=(c,t=.45)=>mix(c,t,dark);
const path=(d,c,s=dark,w=2)=>'<path d="'+d+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'"/>';
const flat=(d,c)=>path(d,c,'none',0);
const line=(d,s,w=1.45)=>path(d,'none',s,w);
const stitch=(d,c,w=1)=>'<path d="'+d+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-dasharray="1.7 2.2"/>';
const oval=(x,y,a,b,c,s='none',w=1.4)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'"/>';
const trans=(t,p)=>'<g transform="'+t+'">'+p+'</g>';
const place=(x,y,p,k=1,r=0)=>trans('translate('+x+' '+y+') rotate('+r+') scale('+k+')',p);
const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
const pair=p=>p+trans('translate(121 0) scale(-1 1)',p);
const spark=(x,y,k=1,c=pearl)=>place(x,y,flat('M0-5Q1-1 4 0Q1 1 0 5Q-1 1-4 0Q-1-1 0-5Z',c),k);
const stud=(x,y,r=1.7)=>oval(x,y,r,r,brass,'#673437',.85)+oval(x-.32*r,y-.32*r,.34*r,.34*r,pearl);
const goldLine=(d,thick=2.6)=>line(d,'#703635',thick+1.7)+line(d,brass,thick)+line(d,pearl,thick*.28);

// Consolidate neighboring pixels into runs, then emit at most six paths.
function motif(palette,pixels){
 const d=['','','','','',''];
 if(typeof pixels!=='string'||!/^[0-6]{144}$/.test(pixels))return '';
 for(let i=0;i<144;){
  const k=+pixels[i]-1,x=i%12,y=Math.floor(i/12);
  let n=1;
  while(x+n<12&&pixels[i+n]===pixels[i])n++;
  if(k>=0)d[k]+='M'+x+' '+y+'h'+n+'v1h-'+n+'Z';
  i+=n
 }
 return d.map((v,i)=>v?flat(v,color(palette?.[i],pearl)):'').join('')
}
function sew(data,skin){
 const g=data||{},key='duskThread'+(++serial)+'-';
 const get=k=>Number.isInteger(g[k])&&options[k][g[k]]?g[k]:0;
 const cut=get('cut'),sleeves=get('sleeve'),neck=get('neck'),hem=get('hem'),detail=get('detail'),repeat=get('repeat');
 const base=color(g.base,'#367b83'),arm=color(g.arm,base),trim=color(g.trim,'#f9cb84');
 const light=mix(base,.52),seam=shade(base,.57),edge=mix(trim,.61),fold=shade(trim,.57);
 const defs=[];
 function grad(name,c){
  const id=key+name;
  defs.push('<linearGradient id="'+id+'" x1="0" y1=".1" x2=".9" y2=".4">'+
   [mix(c,.24),c,mix(c,.09),shade(c,.27)].map((v,i)=>'<stop offset="'+[0,.2,.62,1][i]+'" stop-color="'+v+'"/>').join('')+'</linearGradient>');
  return 'url(#'+id+')'
 }
 const wool=grad('panel',base),cloth=grad('sleeve',arm),band=grad('edging',trim);
 const ref=k=>'url(#'+key+k+')';
 const print=motif(g.ink,g.pixels);
 const y=[123,126,124,130,134,139,145,137][cut];
 const l=[36,36,39,30,31,25,22,28][cut],r=121-l;
 const hemArc=(dy=0)=>'M'+l+' '+(y+dy)+'Q60.5 '+(y+7+dy)+' '+r+' '+(y+dy);
 const panel=[
  'M39 93Q60 84 82 93L85 123Q61 130 36 123Z',
  'M38 93Q61 83 83 93Q94 111 85 122L85 126Q60 133 36 126V122Q28 116 38 93Z',
  'M37 94Q60 83 84 94Q91 111 83 117L82 124Q60 131 39 124L38 117Q30 108 37 94Z',
  'M38 93Q60 84 83 93Q85 114 91 130Q72 136 63 133L60 128L57 133Q40 134 30 130Q36 111 38 93Z',
  'M39 93Q60 84 82 93Q82 115 90 134L84 131L83 135Q60 141 38 135L37 131L31 134Q38 115 39 93Z',
  'M40 92Q60 85 81 92L80 114Q91 123 96 139Q60 146 25 139Q30 123 41 114Z',
  'M39 93Q61 83 82 93L79 115Q95 131 99 145Q61 153 22 145Q26 131 42 115Z',
  'M39 93Q60 85 82 93L81 117L93 137Q60 145 28 137L40 117Z'
 ][cut];
 defs.push('<clipPath id="'+key+'fit"><path d="'+panel+'"/></clipPath>');
 if(print&&repeat){
  const sz=repeat===1?11:9;
  defs.push('<pattern id="'+key+'repeat" x="0" y="'+(repeat===1?1:y-8)+'" width="'+sz+'" height="'+sz+'" patternUnits="userSpaceOnUse" viewBox="0 0 14 14">'+place(1,1,print)+'</pattern>')
 }
 const allOver=print&&repeat===1;
 const draw=(d,fill)=>path(d,fill)+(allOver?flat(d,ref('repeat')):'');
 const trimPath=(d,w=1.25)=>path(d,band,fold,w);
 const bow=(x,y,k)=>place(x,y,trimPath('M0 0L-4 9L0 7L3 10L4 0Z')+
  trimPath('M0-1C-10-11-11-3-10 3Q-10 8 0 2Q10 8 10 3C11-3 10-11 0-1Z')+
  line('M-6-2L-2 0M2 0L7-2',edge)+stud(0,0,2.35),k);
 const torso=path(panel,wool);
 let shaping=[
  stitch('M39 122L41 103M82 122L80 103',seam),
  pair(line('M38 99L46 111',seam,1.6)+stitch('M38 103L43 111',light))+
   many(12,i=>line('M'+(38+4*i)+' 123v5',seam,1.2)),
  pair(line('M40 111L43 116M44 108L46 115',seam,1.5))+line('M38 118Q60 123 83 118',seam,2),
  pair(trimPath('M47 89L38 97L44 98L40 104L47 115L49 94Z')+line('M39 115L35 126',light,1.5))+
   line('M60.5 97V130',seam,2.8)+stitch('M64 102V130',light),
  pair(line('M42 95Q45 117 38 129',seam,1.3)+stitch('M44 99Q47 118 41 129',light))+
   trimPath('M35 117L44 115L42 124Q35 127 35 117Z'),
  pair(line('M43 115Q41 125 33 136M48 119L44 134',seam,1.25)+line('M45 116L39 130',light,2)),
  pair(trimPath('M39 95L41 114Q27 132 24 147Q41 146 47 124L46 104Z')+
   line('M44 119Q43 132 30 143',edge,1.4)+stitch('M45 122Q45 135 33 142',fold))+
   pair(line('M52 124L48 144',seam,1.4)),
  pair(trimPath('M41 90L46 90L48 105L41 108Z')+stud(45,104,2.1)+trimPath('M31 124L42 122L41 131Q31 133 31 124Z'))+
   line('M38 117Q60 122 83 117',seam,2.2)
 ][cut];
 const collar=[
  trimPath('M49 89Q61 97 72 89L76 90Q62 106 45 90Z')+line('M49 92Q61 102 72 92',edge,1),
  trimPath('M49 88L60 97L72 88L77 90L60 103L44 90Z')+line('M47 90L60 100L74 90',edge,1),
  pair(trimPath('M45 90L53 88Q54 93 60.5 94Q61 105 50 100Q43 97 45 90Z')+line('M47 94Q48 98 51 98',edge,1))+stud(60.5,97),
  pair(trimPath('M38 94L51 88L60.5 100L60.5 103L44 99Z')+line('M43 94L47 97L56 99',edge,1.2))+stud(60.5,100),
  trimPath('M47 86Q61 90 74 86L77 95Q61 101 44 95Z')+line('M47 92Q60 97 75 92',fold)+line('M48 89Q61 93 73 89',edge),
  trimPath('M44 91Q52 86 60 95Q68 86 77 91L76 96Q68 91 60 101Q52 91 45 96Z')+stud(60,98),
  trimPath('M45 90L50 89V95H71V89L76 90V100H45Z')+line('M48 92V98H73V92',edge,1)
 ][neck];
 const scallops=(d,off)=>many(d,i=>{
  const w=(r-l)/d,x=l+w*i,z=1-2*(i+.5)/d,Y=y+3.5*(1-z*z)+off;
  return path('M'+x+' '+(Y-2)+'q'+w/2+' 7 '+w+' 0',band,fold,1)
 });
 const finish=[
  stitch(hemArc(-2.8),light,1.1),
  line(hemArc(-4),fold,6)+line(hemArc(-4),trim,4.4)+line(hemArc(-5),edge,1.1),
  line(hemArc(-4),trim,4)+scallops(8,-1),
  many(9,i=>{const x=l+4+(r-l-8)*i/8;return line('M'+x+' '+(y+3)+'L'+(x+(60-x)*.19)+' '+(y-9),seam,1.3)})+line(hemArc(-2),trim,2.2),
  line(hemArc(-4),trim,5)+scallops(10,-1)+stitch(hemArc(-4),edge,1.7)
 ][hem];
 const decoration=[
  '',
  many(3,i=>stud(77,104+6*i,1.8)),
  trimPath('M71 109L82 107L83 116L78 119L72 117Z')+stitch('M73 111L80 110',edge,1.5)+stud(77,114,1.2),
  bow(47,102,.83),
  trimPath('M28 115Q61 120 92 115L93 121Q60 126 28 121Z')+bow(76,118,.74),
  goldLine('M70 116Q82 125 83 107',1.3)+stud(70,116)+stud(83,107)+spark(78,120,.65),
  pair(spark(44,108,1,trim)+spark(40,114,.52,edge)+spark(46,119,.72,trim)),
  pair(line('M44 121Q38 114 44 106',fold,1.4)+trimPath('M41 115Q37 115 37 109Q42 110 41 115ZM43 110Q43 105 48 105Q48 110 43 110Z')+stud(43,119)),
  pair(line('M40 103L47 108L40 113L47 118M47 103L40 108L47 113L40 118',trim,1.8)+many(4,i=>stud(40+7*(i%2),103+i*5,1.2)))
 ][detail];
 const overlay=print?(repeat===0?place(50.5,cut>=5?104:101,print,20/12):repeat===1?
  flat(panel,ref('repeat')):flat('M19 '+(y-9)+'H102v10H19Z',ref('repeat'))):'';
 const inside='<g clip-path="'+ref('fit')+'">'+shaping+
  line('M37 115L39 97M32 136L36 129',light,2)+
  (repeat===1?overlay:'')+finish+decoration+(repeat===1?'':overlay)+'</g>';
 const body='<defs>'+defs.join('')+'</defs>'+torso+inside+line(panel,dark,1.9)+collar;
 const armLine=mix(arm,.57);
 const bare=skin?path('M-4 1Q-9 5-11 12L-16 23L-5 27L3 11Q6 0-4 1Z',skin, dark,1.75):'';
 const cuff=trimPath('M-16 17Q-11 21-3 21L-5 27Q-13 28-19 22Z')+stitch('M-15 21L-7 24',edge);
 const sleeve=[
  bare+draw('M-1 0Q-11-1-14 13Q-6 18 1 16Q12 1-1 0Z',cloth)+line('M-11 11L1 14',trim,2)+line('M-7 5L-9 8',armLine),
  draw('M-1 0Q-9-2-12 11L-17 22Q-12 27-3 25L5 12Q8 2-1 0Z',cloth)+line('M-7 6Q-10 11-11 15',armLine,2)+cuff,
  bare+draw('M2 1Q-8-4-13 5Q-19 15-9 17Q1 22 5 13Q12 5 2 1Z',cloth)+trimPath('M-13 13Q-7 17 2 16L0 21Q-9 21-15 17Z')+line('M-10 9Q-9 5-6 4',armLine,2),
  draw('M-1 0Q-9 1-11 10L-23 18Q-14 29 1 29L5 10Q9 1-1 0Z',cloth)+line('M-18 17Q-9 25 0 24',trim,3.2)+line('M-8 8L-12 15',armLine,2),
  bare+trimPath('M-3 0Q2-3 6 2L3 13L-2 11Z'),
  bare+draw('M0 0Q-9-2-15 9Q-21 13-12 15Q-10 20-5 16Q0 21 3 16Q9 15 6 9Q10 2 0 0Z',cloth)+line('M-13 11Q-10 16-6 13Q-1 17 3 13',trim,2)+line('M-8 6L-11 10',armLine)
 ][sleeves];
 return {body,sleeve,y}
}
window.DuskLoomArt=(o,h)=>sew(o.garment,h.face||color(o.skin,'#dca67d'));
function dressForm(set){
 const k='duskForm'+serial+'-';
 const turned=(name,colors)=>'<linearGradient id="'+k+name+'">'+colors.map((c,i)=>'<stop offset="'+(i/(colors.length-1))+'" stop-color="'+c+'"/>').join('')+'</linearGradient>';
 const gold='url(#'+k+'brass)',walnut='url(#'+k+'walnut)',canvas='url(#'+k+'cloth)';
 const defs='<defs>'+turned('brass',['#63382c','#ce8243','#ffeaa0','#f1ae54','#9b502e','#fee78d','#925733'])+
  turned('walnut',['#4f2530','#ad5435','#cf7544','#8f4133','#622d31','#984833','#492337'])+
  turned('cloth',['#a87557','#e5af76','#ffe2a6','#f6cb91','#e0a46e','#ab7456'])+'</defs>';
 const foot=oval(60,189,51,8,'#24132347')+
  oval(60,184,42,10,walnut,dark,2.5)+oval(60,182,41,9,gold,dark,2.1)+
  oval(60,180,40,8,'#8f4636',dark,2)+oval(60,179,34,6,'#a9593b','#ffa858',1.8)+
  oval(60,179,26,4,'#7f3930','#632932',1.3)+
  path('M38 179Q41 174 48 172Q54 166 54 157H66Q67 168 73 172Q82 174 82 179Q60 185 38 179Z',walnut,dark,2.5)+
  goldLine('M45 175Q60 178 75 175',1.7)+oval(60,161,9,3.6,gold,dark,2)+
  path('M56 99H64L66 158Q60 161 54 158Z',walnut,dark,2.1)+line('M58 115L57 154','#f09b62',1.6)+
  path('M53 134Q60 131 67 134L67 142Q60 145 53 142Z',gold,dark,2)+
  path('M66 135H72V140H66Z',walnut,dark,1.4)+oval(73,137.5,2.6,5,gold,dark,1.4)+
  oval(60,143,7.6,2.1,gold,dark,1.25);
 const crown=path('M55 14H65V32H55Z',walnut,dark,2)+
  oval(60,12,8,7.5,gold,dark,2)+spark(58,10,.85)+
  oval(60,22,10,3.8,walnut,dark,1.8)+oval(60,25,12,4.2,gold,dark,1.8);
 const linen=path('M48 27Q60 32 72 27L73 39Q74 44 86 48L88 67Q83 74 79 88Q79 94 87 110Q60 120 33 110Q42 95 41 88Q38 75 32 67L34 48Q47 44 48 39Z',canvas,dark,2.1)+
  line('M60 31V113','#97614c',1.1)+
  pair(stitch('M50 39Q38 64 49 87L44 111','#9e5a45',1.1))+
  path('M33 108Q60 118 87 108V114Q60 125 33 114Z',walnut,dark,1.8)+
  line('M35 112Q60 121 85 112','#f4ab55',1.75)+
  path('M47 26Q60 31 73 26V32Q60 37 47 32Z',gold,dark,1.7)+
  oval(60,26,13,3.2,'#cd8747',dark,1.6);
 return defs+foot+linen+crown+trans('translate(60 54) scale(1.23) translate(-60.5 -93)',set)
}
window.DuskGarment=function(g,mode='piece'){
 const {body,sleeve,y}=sew(g,null);
 const set=pair(place(41,94,sleeve))+body;
 const form=mode==='form';
 const box=form?'0 0 120 200':'13 81 95 '+(y-71);
 return '<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="'+box+'" class="loomGarment" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">'+(form?dressForm(set):set)+'</svg>'
};
})();
