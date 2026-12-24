// The four fitting-room backdrops are independent of the traveler's rig.
(()=>{
 let serial=0;
 window.DuskMirrorArt=function(theme=0){
  const t=[0,1,2,3].includes(theme)?theme:0,studio=t===3,wood=t===2;
  const id='dkMirror'+(++serial)+'_';
  const [sky,haze,hills,wall,roof,light,velvet,silk,floor,rug,leaf,sprig]=[
   [['#201d43','#675989','#d99499','#ffc48e'],'#ffca9d','#74577b','#7e4e6a','#423856','#ffda8a','#502039','#ab4c60','#69405a','#8a495c','#205356','#6ca678'],
   [['#8cc4de','#ffded4','#ffcf91','#ffd8ac'],'#fff8bf','#be8891','#c77a67','#76455b','#ffeba1','#96475c','#e8806c','#a4665c','#b54e42','#3e6754','#98b66a'],
   [['#143044','#28616a','#639579','#ffce80'],'#ddf6af','#3b7570','#36685a','#224549','#fff598','#133d42','#3c786a','#503b3d','#357163','#134141','#97bd69'],
   [['#fffcf0','#eddcc9'],'#fff','#cc9585','#d5c7bb','#685253','#fff','#ccc','#fff','#dcc3af','#af7861','#496759','#55baa4']
  ][t];
  let defs='';
  const url=k=>'url(#'+id+k+')',stops=colors=>colors.map((c,i)=>'<stop offset="'+i/(colors.length-1)+'" stop-color="'+c+'"/>').join('');
  const grad=(k,colors,mode='v')=>{
   const tag=mode==='r'?'radialGradient':'linearGradient';
   defs+='<'+tag+' id="'+id+k+'" '+(mode==='v'?'x2="0" y2="1"':'')+'>'+stops(colors)+'</'+tag+'>';
   return url(k)
  };
  const day=grad('sky',sky,studio?'r':'v'),brass=grad('trim',['#9e5239','#f5b862','#ffe4a0','#bb6a39','#ffd38b'],'h');
  const cloth=grad('velvet',[velvet,silk,velvet,silk,velvet],'h'),timber=grad('floor',[floor,studio?'#f6e5d5':'#372538']);
  const carpet=grad('felt',[studio?'#edc4a5':silk,rug],'r'),mist=grad('mist',[haze+'a0',haze+'00'],'r'),bulb=grad('glow',[light+'dd',light+'00'],'r');
  const ink='#331f36',gold='#ffd890',glass='#fff4c0';
  const path=(d,f,s='none',w=1)=>'<path d="'+d+'" fill="'+f+'" stroke="'+s+'" stroke-width="'+w+'"/>';
  const line=(d,s,w=1)=>path(d,'none',s,w);
  const box=(x,y,w,h,c,r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+c+'"/>';
  const dot=(x,y,a,b,c)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+c+'"/>';
  const group=(s,tf='',a=1)=>'<g transform="'+tf+'" opacity="'+a+'">'+s+'</g>';
  const at=(x,y,s,k=1,angle=0)=>group(s,'translate('+x+' '+y+') rotate('+angle+') scale('+k+')');
  const mirror=s=>group(s,'translate(400 0) scale(-1 1)');
  const both=s=>s+mirror(s);
  const many=(n,make)=>Array.from({length:n},(_,i)=>make(i)).join('');
  let seed=4832;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const pin=(x,y,k)=>at(x,y,path('M0-5Q1-1 4 0Q1 1 0 5Q-1 1-4 0Q-1-1 0-5Z',glass),k);
  const glimmer=(x,y,k)=>dot(x,y,12*k,12*k,bulb)+dot(x,y,1.65*k,1.65*k,glass);
  function house(x,y,w){
   const windows=many(6,i=>at(7+i%3*12,9+Math.floor(i/3)*18,
    box(0,0,6,10,rand()<.56?light:roof,2)+line('M0 5H6M3 1V10',wall,.8)));
   return at(x,y,box(1,0,44,90,wall)+box(31,-24,7,20,roof)+box(30,-26,9,4,wall)+
    path('M-4 2L6-17L31-18L47 2Z',roof,ink,1.4)+line('M-3 2H45',haze,1.35)+
    path('M8-1L17-13L26-1Z',wall,roof,1.65)+dot(17,-5,2.5,2.5,light)+windows,w/45)
  }
  const pine=(x,y,k,c)=>at(x,y,box(-2,-14,4,72,c)+path('M0-91Q-8-61-18-53L-10-55L-26-32L-14-35L-32-8L-19-12L-38 11Q0 1 38 11L19-12L32-8L14-35L26-32L10-55L18-53Q8-61 0-91Z',c),k);
  let canvas=box(0,0,400,500,day);
  if(!studio){
   const skyArt=t===1?
    dot(96,118,82,82,mist)+dot(96,118,25,25,glass)+group(many(5,i=>at(i*89,115+(i*47)%95,path('M0 0Q9-8 24-7Q41-30 56-12Q59-10 73-9L94 0Z','#fff6de'))),'',.36):
    dot(91,119,55,55,mist)+at(91,119,path('M3-18A19 19 0 1 0 19 7A18 18 0 0 1 3-18Z',glass))+pin(103,111,.94)+
    many(86,i=>{const x=rand()*400,y=rand()*227;return i%8?dot(x,y,.4+rand(),1,'#fff8d5ad'):pin(x,y,.53+rand()*.72)});
   canvas+=skyArt+dot(200,290,218,220,mist);
   canvas+=group(path('M0 211Q50 224 95 266Q126 247 190 283Q268 220 301 243Q367 188 400 205V415H0Z',hills),'',.56);
   if(wood){
    canvas+=many(16,i=>pine(i*29,305+rand()*35,.68+rand()*.62,hills))+many(11,i=>pine(i*45,360,1.1+rand(),wall));
    canvas+=both(pine(34,362,2.38,roof)+pine(85,388,1.44,roof));
   }else{
    canvas+=many(14,i=>at(i*34,266+rand()*38,box(0,0,37,96,hills)+path('M-2 0L18-23L39 0Z',hills)+box(6,5,6,9,light,2)));
    canvas+=many(10,i=>house(i*43-12,298+rand()*33,52));
    canvas+=house(10,275,57)+house(320,292,68);
   }
   canvas+=box(0,320,400,80,grad('fade',[roof+'00',roof]))+
    many(13,i=>glimmer(18+31*i,300+rand()*48,.48+rand()*.67));
   const arch='M21 392V194C21-39 379-39 379 194V392';
   canvas+=line(arch,ink,21)+line(arch,brass,14)+line(arch,'#6a3841',6)+line(arch,gold,1.65);
   canvas+=both(path('M0 0H200V13Q84 15 42 163L0 236Z',velvet)+
    path('M-6 0H166C79 45 102 117 28 194Q63 267 49 393H-6Z',cloth,ink,2)+
    line('M163 1C74 50 97 117 25 193Q58 283 46 391',brass,3)+
    line('M91 0Q84 108 20 188M47 0Q50 110 16 185M20 204Q34 275 28 384',silk,3)+
    line('M120 0Q75 137 23 190M24 201Q53 297 38 371',velvet,4)+
    path('M-3 178Q19 189 31 185L36 198Q17 203-2 192Z',brass,ink,1.5)+
    line('M29 194Q50 192 46 219',gold,2)+dot(46,217,5,5,brass)+path('M46 218L38 239Q45 244 53 239Z',brass,ink,1.3));
   canvas+=box(0,371,400,40,ink)+box(0,371,400,4,brass)+box(0,379,400,12,floor);
  }
  canvas+=box(0,389,400,111,timber);
  if(!studio){
   canvas+=many(13,i=>line('M'+(i*36-16)+' 389L'+(i*80-280)+' 500',ink+'85',1.45))+line('M0 405H400M0 433H400M0 477H400',ink+'73',1.6);
   function plant(x,y,k){
    const stem='M0 0Q-12-35 9-51M1-2Q-2-41 35-48M0-3Q-17-23-28-34';
    const blade=(i)=>at(0,-6-i*3.2,path('M0 0C-23-21-3-32 0-40C13-20 20-12 0 0Z',i%3?leaf:sprig,ink,1.35)+line('M0 0L0-31M0-14L6-21',i%3?sprig:leaf,1.2),.8+rand()*.54,(i%2?1:-1)*(98-i*6)+rand()*12);
    return at(x,y,line(stem,leaf,3)+many(14,blade)+
     path('M-24 0H24L18 37Q0 44-18 37Z',wall,ink,2.4)+box(-26,-3,52,10,brass,4)+
     line('M-20 13Q0 19 20 13M-16 34Q0 39 16 34',gold,1.5)+pin(0,25,1.5),k)
   }
   canvas+=plant(31,364,1.02)+plant(371,342,1.48);
   canvas+=both(line('M23 190Q66 240 105 187',ink,1.3)+line('M104 187V207',ink,1.4)+
    dot(104,218,28,32,bulb)+path('M96 211L104 203L112 211L110 226H98Z',light,ink,2)+
    path('M93 212L104 203L115 212Z',brass,ink,1.55)+line('M104 212V225M97 227H111',ink,1.4)+
    glimmer(43,206,.89)+glimmer(64,214,.7)+glimmer(86,205,.85));
  }
  // Turned brass lip, velvet top and twin inset piping.
  canvas+=dot(200,445,133,15,studio?'#92654a2e':'#21152580')+
   path('M82 431Q190 443 318 431V441C318 464 82 464 82 441Z',brass,studio?'#ad734b':ink,1.6)+
   line('M83 438C96 460 304 460 317 438',rug,3.6)+dot(200,431,118,18,brass)+
   dot(200,431,114,16,carpet)+
   '<ellipse cx="200" cy="431" rx="106" ry="13" fill="none" stroke="'+gold+'" stroke-opacity=".76" stroke-width="1.12"/>'+
   dot(200,432,60,7,'#32172d4a');
  return '<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 400 500" preserveAspectRatio="none" aria-hidden="true" stroke-linejoin="round" stroke-linecap="round"><defs>'+defs+'</defs>'+canvas+'</svg>'
 };
})();
