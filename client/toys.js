/* Dusk's playthings. Local coordinates are measured from each drawing's top left.
 * A play point marks the point of contact, a sleep point marks the pet's feet. */
(() => {
  'use strict';
  const ink='#362039', cream='#fff0cb', honey='#ffcf7e', shade='#1d152e';
  const path=(d,f,c=ink,w=2.3,a=1)=>`<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${w}" opacity="${a}"/>`;
  const tint=(d,f,a=1)=>path(d,f,'none',0,a);
  const line=(d,c=ink,w=1.6,a=1)=>path(d,'none',c,w,a);
  const oval=(x,y,rx,ry,f,c='none',w=2,a=1)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${c}" stroke-width="${w}" opacity="${a}"/>`;
  const dot=(x,y,r,...args)=>oval(x,y,r,r,...args);
  const rect=(x,y,w,h,r,f,c=ink,s=2.3)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${c}" stroke-width="${s}"/>`;
  const put=(x,y,art,angle=0,s=1)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${s})">${art}</g>`;
  const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const rows=(list,f)=>list.map(row=>f(...row)).join('');
  const shadow=(x,y,w,h)=>oval(x,y,w,h,shade,'none',0,.27)+oval(x,y,w*.74,h*.58,shade,'none',0,.38);
  const star=(x,y,r=7,c=cream)=>put(x,y,tint('M0-10L3-3 10-2 5 3 6 10 0 6-6 10-5 3-10-2-3-3Z',c),0,r/10);
  const paw=(x,y,c,s=1,a=0)=>put(x,y,
    tint('M-8 6Q-10 2-5-1Q0-10 5-1Q10 2 8 6Q6 9 0 7Q-6 9-8 6Z',c)+
    rows([[-9,-4],[-3.5,-9],[3.5,-9],[9,-4]],(x,y)=>oval(x,y,2.5,3.6,c)),a,s);
  const mix=(base,n)=>'#'+[1,3,5].map(i=>{
    const c=parseInt(base.slice(i,i+2),16),t=parseInt((n>0?cream:shade).slice(i,i+2),16);
    return Math.round(c+(t-c)*Math.abs(n)).toString(16).padStart(2,'0');
  }).join('');
  function piece(name,w,h,colors,anchor,paint){
    return {name,w,h,category:'Pets',colors,...anchor,draw(a=colors[0],b=colors[1],id='toy'){
      const defs=[];
      function grad(stops,axis='d'){
        const key=id+'-pt'+defs.length;
        const tag=axis==='r'?'radialGradient':'linearGradient';
        const dir=axis==='r'?'cx=".35" cy=".25" r=".81"':axis==='x'?'x2="1" y2="0"':axis==='y'?'x2="0" y2="1"':'x2=".38" y2="1"';
        defs.push(`<${tag} id="${key}" ${dir}>`+stops.map((v,i)=>`<stop offset="${i/(stops.length-1)}" stop-color="${v}"/>`).join('')+`</${tag}>`);
        return 'url(#'+key+')';
      }
      function material(c){
        const hi=mix(c,.6),light=mix(c,.3),dim=mix(c,-.27),dark=mix(c,-.54),deep=mix(c,-.75);
        return {c,hi,light,dim,dark,deep,face:grad([light,c,dim,dark]),round:grad([hi,c,dim,dark],'r'),
          rim:grad([hi,light,c,dim,dark],'y'),shaft:grad([dim,light,c,dim,dark],'x')};
      }
      const m=material(a),t=material(b);
      const gold=grad(['#fff8ca','#f8d482','#de8f4a','#99504e']);
      const art=paint({m,t,gold,material,grad});
      return '<defs>'+defs.join('')+'</defs><g stroke-linecap="round" stroke-linejoin="round">'+art+'</g>';
    }};
  }
  const bell=(x,y,s,gold)=>put(x,y,
    rect(-3,-10,6,5,2,gold,ink,1.1)+dot(0,0,8,gold,ink,1.3)+
    line('M-7 0Q0 2 7 0',ink,1.2)+dot(0,4,1.8,ink)+line('M0 5V8',ink,1.2)+
    line('M-5-3Q-4-5-2-5',cream,1.5),0,s);
  function rope(x,y,w,h,mat){
    return rect(x,y,w,h,4,mat.shaft)+repeat(Math.max(0,Math.floor((h-6)/6)),i=>put(x,y+6+i*6,
      line('M1 0q'+(w/2)+' 4 '+(w-2)+' 0',mat.dark,1.8,.91)+
      line('M3 2q'+(w*.3)+' 2 '+(w*.55)+' 1.6',mat.hi,1.3,.83)+
      line('M9 3l-2 3M18 4l-2 3M27 4l-2 2',mat.dim,1.1,.86)));
  }
  function perch(x,y,w,m,t){
    return put(x-w/2,y,
      rect(0,-4,w,23,10,m.rim)+
      oval(w/2,-4,w/2,12,m.face,ink,2.4)+
      oval(w/2,-4,w/2-8,8,t.round,m.dark,1.6)+
      line('M6 2q'+w*.45+' 17 '+(w-12)+' 0',m.hi,2,.74)+
      repeat(Math.floor((w-18)/9),i=>line('M'+(10+i*9)+' 14l4 -.4',t.hi,1.4,.76)));
  }
  const pieces={
    yarn:piece('Ball of yarn',86,64,['#cb6283','#efad86'],{play:[35,31]},({m,t})=>{
      const strand='M33 53Q53 47 59 53C80 68 88 42 73 46Q60 50 82 58';
      return shadow(41,58,41,6)+line(strand,ink,5.7)+line(strand,m.c,3.3)+line(strand,m.hi,1,.75)+
        dot(35,31,28.6,m.round,ink,2.5)+
        path('M10 17Q27-1 46 5Q49 18 19 48Q5 40 10 17Z',m.face,m.dark,1.9)+
        repeat(5,i=>line('M'+(12+i*4)+' '+(15-i*2)+'q-1 9 '+(17+i*1.2)+' 21',m.hi,1.6,.63))+
        path('M9 40C18 27 38 14 45 5Q56 8 60 19Q35 46 30 58Q15 56 9 40Z',m.round,m.dark,1.8)+
        repeat(5,i=>line('M'+(12+i*3.4)+' '+(41+i*3)+'Q'+(21+i*2)+' '+(26+i*2)+' '+(45+i*3.3)+' '+(8+i*3),i%2?m.dark:m.hi,1.8,.73))+
        path('M8 25Q20 46 58 47Q51 61 29 59Q5 55 8 25Z',m.face,m.dark,1.8)+
        line('M10 33Q19 49 55 49M13 43Q25 55 49 54M18 51Q24 56 38 57',m.hi,1.65,.65)+
        path('M40 43Q45 29 59 16Q65 25 63 33Q57 39 54 47Z',t.round,m.dark,1.4)+
        line('M45 43Q48 35 60 22M50 45Q54 35 62 28',t.hi,1.7,.85)+
        line('M31 10L24 16M18 18L15 22M23 37L29 31',cream,1.7,.74);
    }),
    ball:piece('Jingle ball',59,60,['#499797','#f7b873'],{play:[30,28]},({m,t,gold})=>
      shadow(30,54,28,6)+put(30,28,
        dot(0,0,26,m.round,ink,2.4)+
        path('M-22-14C-5-6 9-12 15-21Q23-16 25-7Q8 4-26-3Q-26-10-22-14Z',t.round,m.dark,1.3)+
        path('M-25 7Q5 17 25-1Q25 8 20 15Q7 24-14 21Q-23 16-25 7Z',t.face,m.dark,1.4)+
        line('M-19-12Q-4-6 14-18M-21 11Q3 17 22 4',t.hi,2,.7)+
        oval(-2,1,11,11,m.dark,ink,1.6)+bell(-2,1,1.06,gold)+
        line('M-19-9Q-15-19-5-21',cream,2.2,.85)+dot(0,-22,1.4,cream),-24)),
    mouse:piece('Wind-up mouse',91,49,['#99a1ba','#ed9a93'],{play:[61,26]},({m,t,gold})=>{
      const tail='M48 34C29 47 12 44 8 32C2 18 21 17 23 24Q25 31 15 30';
      return shadow(56,44,33,5)+line(tail,ink,5.1)+line(tail,t.light,2.7)+
        put(43,19,line('M0 5V-4',ink,5)+line('M0 5V-4',honey,2)+
          dot(-4,-8,5,gold,ink,1.2)+dot(4,-8,5,gold,ink,1.2)+dot(-4,-8,2,ink)+dot(4,-8,2,ink),-20)+
        oval(71,16,8,10,t.round,ink,2)+
        path('M34 31Q34 13 55 12Q71 10 85 32Q89 39 73 41Q32 50 34 31Z',m.round)+
        tint('M38 35Q46 42 59 37Q68 32 83 33Q83 42 58 42Q40 45 38 35',m.hi,.8)+
        line('M46 20q-6 2-7 10M55 17q5 8-1 21',m.dark,1.2,.78)+
        oval(57,16,10,11,m.round,ink)+oval(57,16,6,7,t.round,m.dark,1.3)+
        dot(72,25,3.6,ink)+dot(71,24,1.4,cream)+oval(68,31,4,2,t.c)+
        dot(85,32,3.5,t.round,ink,1.5)+line('M78 35l-9 4M80 37l-6 7',ink,1.2)+star(46,30,5,cream);
    }),
    feather:piece('Feather wand',122,82,['#5ca7a3','#dc7791'],{play:[88,40]},({m,t,gold})=>{
      const plume=(x,y,r,s,c)=>put(x,y,
        path('M0 0Q-16-7-12-26L-7-22Q-15-39 1-53Q14-41 11-28L6-23L11-25Q11-6 0 0Z',c.face,ink,1.8)+
        tint('M0 0Q-3-32 1-51Q4-31 10-31L5-25L1-27L2-15L9-21Q7-9 0 0Z',c.hi,.47)+
        line('M0 3Q-3-14 1-47M0-18L-7-27M0-13L6-21M1-32L6-38',c.hi,1.7)+
        dot(-4,-36,2,cream),r,s);
      return shadow(50,74,45,6)+line('M8 71L73 53',ink,7)+line('M8 71L73 53','#d59a63',3.4)+
        put(21,67,rect(-17,-5,35,11,5,m.rim)+rect(11,-6,5,13,2,gold,ink,1.4)+line('M-11-2H7',m.hi,1.6),-16)+
        plume(72,54,-6,.91,t)+plume(71,55,81,.9,t)+plume(73,54,40,1.14,m)+
        line('M73 54q-11-15-16-4q-2 9 16 4q7 17 14 9q7-9-14-9',ink,5.2)+
        line('M73 54q-11-15-16-4q-2 9 16 4q7 17 14 9q7-9-14-9',t.light,2.7)+
        dot(72,53,6,t.round,ink,1.5)+bell(70,66,.86,gold);
    }),
    bowl:piece('Supper bowl',108,57,['#498e98','#f6bc75'],{play:[54,17]},({m,t,material})=>{
      const food=material('#b97045');
      return shadow(54,49,54,8)+
        path('M15 18H93L104 43C106 59 2 59 4 43Z',m.shaft)+
        path('M7 37Q54 52 101 37L104 44C103 57 5 57 4 44Z',t.shaft,ink,1.7)+
        oval(54,18,41,12,t.rim,ink,2.2)+oval(54,17,35,8,m.deep,ink,1.6)+
        rows([[30,15],[39,12],[48,10],[57,8],[67,12],[75,13],[82,16],[25,18],[34,18],[45,17],[55,15],[63,15],[70,18],[43,20],[56,20]],
          (x,y)=>oval(x,y,5.8,4.8,food.round,food.deep,1.1))+
        line('M20 21Q54 32 89 21',cream,1.7,.75)+paw(54,37,t.hi,.64)+
        star(31,34,4,t.hi)+star(77,34,4,t.hi)+line('M17 26l-3 9M11 42Q21 46 28 46',cream,1.9,.74);
    }),
    bone:piece('Plush bone',91,54,['#efceb0','#d26f74'],{play:[45,26]},({m,t})=>
      shadow(45,46,42,7)+put(45,26,
        path('M-22-9Q-31-27-40-16Q-47-9-38 0Q-48 10-38 17Q-27 24-22 10H22Q30 25 39 16Q47 8 38 0Q46-11 38-17Q29-24 22-9Z',m.round)+
        line('M-39-10Q-35-22-25-11M24-9Q31-21 37-14M-39 6Q-34 15-28 12',m.hi,2.3)+
        rect(-12,-11,25,23,4,t.rim,ink,1.7)+paw(0,1,m.hi,.83)+
        repeat(3,i=>line('M'+(16+i*5)+' 2l-1 3M'+(-25+i*5)+' 2l-1 3',m.dark,1.5)), -12)),
    basket:piece('Wicker nest',224,100,['#bd7850','#bf6379'],{sleep:[112,56]},({m,t,gold})=>
      shadow(112,88,109,12)+
      path('M9 48C9-7 68 6 112 6C176 6 213-3 215 48L203 74C189 101 35 101 21 74Z',m.round)+
      path('M21 42Q19 15 64 15H161Q205 14 203 44Q174 71 112 68Q54 69 21 42Z',t.shaft,m.deep,2.3)+
      oval(112,54,91,22,t.round,t.deep,2.4)+
      line('M25 51Q44 32 94 36M108 35Q182 32 197 50',t.hi,2.2,.83)+
      rows([[55,47],[166,48],[84,58],[139,57]],(x,y)=>put(x,y,
        line('M-10-2L8 3M-10 3L7-3',t.dark,1.6,.55)+oval(0,0,4,2,t.dark)+oval(0,1,3,1,t.hi)))+
      path('M9 42Q38 47 63 64Q110 78 161 64Q187 46 215 42L206 74Q197 94 111 94Q28 94 19 74Z',m.shaft)+
      repeat(3,i=>put(0,i*6,
        line('M19 58Q44 80 111 79Q176 80 205 58',m.deep,2,.83)+
        line('M20 56Q45 78 111 77Q176 78 204 56',m.hi,1.6,.76)))+
      repeat(20,i=>{
        const x=26+i*9,y=Math.abs(9.5-i);
        return put(x,75-.19*y*y,
          line('M-1 0L0 17',m.dark,3.5)+line('M-2 0L-1 16',m.light,1.8),(i-9.5)*1.7);
      })+
      line('M11 45Q31 39 63 64Q110 79 161 64Q193 39 213 45',ink,13)+
      line('M11 45Q31 39 63 64Q110 79 161 64Q193 39 213 45',m.light,8.2)+
      line('M12 44Q31 38 63 63Q110 78 161 63Q193 38 212 44',m.hi,2.3)+
      repeat(21,i=>line('M'+(20+i*9)+' '+(66-26*Math.pow(Math.sin((i-10)*.15),4))+'l-3 6',m.dark,1.4,.76))+
      oval(112,79,19,12,gold,ink,1.8)+oval(112,79,15,9,t.shaft,m.dark,1.4)+paw(112,80,cream,.77)),
    scratch:piece('Sisal post',126,184,['#6a958d','#dfb37d'],{play:[63,122]},({m,t,gold})=>
      shadow(63,170,63,14)+perch(63,159,118,m,t)+
      rect(38,142,50,20,6,m.shaft)+rope(44,22,38,131,t)+
      rect(40,143,46,13,5,m.rim)+line('M45 146H74',m.hi,2)+
      line('M100 26Q109 63 99 83',ink,4)+line('M100 26Q109 63 99 83',t.hi,1.9)+
      dot(99,94,13,m.round,ink,2)+star(98,93,6,t.hi)+bell(99,108,.59,gold)+
      perch(66,19,94,m,t)+
      paw(63,28,t.hi,.8)),
    tower:piece('Moon cat tree',225,284,['#746ba2','#e4b673'],{sleep:[130,30]},({m,t,gold})=>
      shadow(112,272,111,12)+perch(112,257,212,m,t)+
      rope(121,34,41,210,t)+rope(42,130,32,122,t)+
      path('M94 245V194Q95 144 153 145Q210 143 210 195V245Q159 262 94 245Z',m.face)+
      line('M100 192Q105 150 153 151Q183 150 196 168',m.hi,2,.75)+
      path('M113 244V207C113 155 190 155 190 207V244Q158 251 113 244Z',m.deep,ink,2.2)+
      path('M120 240V208C120 162 183 162 183 208V240Q156 249 120 240Z',shade,t.light,2)+
      oval(151,234,30,8,t.round,ink,1.8)+star(151,161,6,t.hi)+star(101,206,4,t.hi)+star(200,206,4,t.hi)+
      perch(66,119,123,m,t)+
      line('M43 128Q36 153 28 169M190 37Q195 66 187 91',ink,4)+
      line('M43 128Q36 153 28 169M190 37Q195 66 187 91',t.hi,1.8)+
      dot(28,179,11,m.round,ink)+star(28,179,5,cream)+
      dot(186,99,14,t.round,ink)+bell(186,112,.73,gold)+
      path('M44 27Q39 4 68 4H193Q217 4 215 28Z',m.rim)+
      perch(130,28,174,m,t)+
      tint('M115 24A11 11 0 1 0 127 39A10 10 0 0 1 115 24',t.hi)+
      star(139,37,5,cream)+star(154,37,3.6,cream)+star(101,35,3.7,cream)),
    tent:piece('Starlight tent',240,205,['#458987','#efbe7e'],{sleep:[120,168]},({m,t,gold})=>
      shadow(120,191,119,14)+
      line('M12 192L135 6M228 192L105 6M120 31V5',ink,12)+
      line('M12 192L135 6M228 192L105 6M120 31V5','#bc764d',7)+
      line('M13 187L134 5M227 187L104 5M119 29V4','#fed19b',2,.75)+
      path('M6 178L119 27L234 178Q129 198 6 178Z',m.deep)+
      path('M20 178L119 39L221 177Q128 190 20 178Z',shade,m.dark,2)+
      oval(120,173,94,18,t.face,ink,2)+oval(120,168,88,14,t.round,t.dark,1.8)+
      line('M45 173Q79 188 191 174',t.hi,2.2)+
      [0,1].map(side=>`<g transform="${side?'translate(240 0) scale(-1 1)':''}">`+
        path('M5 179Q39 115 115 28H121L78 131L63 182Q28 188 5 179Z',m.face)+
        line('M15 173L51 119M27 179L75 99M44 176L64 138',m.hi,2.1,.54)+
        path('M121 37Q107 108 57 143Q63 151 77 180Q67 188 47 182L46 141Q94 87 115 34Z',m.rim,m.deep,2.1)+
        line('M119 48Q109 104 54 144Q58 159 66 178',t.hi,3)+
        path('M37 135Q49 139 62 134L65 145Q48 149 35 144Z',t.shaft,ink,1.8)+
        bell(48,150,.85,gold)+star(35,159,5,t.hi)+star(59,108,6,t.hi)+'</g>').join('')+
      path('M113 26L127 26Q149 45 166 78Q120 95 74 78Q93 45 113 26Z',m.round)+
      line('M80 76Q118 88 160 76',t.hi,2.6)+
      tint('M124 40A16 16 0 1 0 135 63A14 14 0 0 1 124 40',t.hi)+
      star(128,52,6,cream)+star(99,66,4,cream)+star(146,69,3.7,cream)+
      repeat(4,i=>rect(106-i,22+i*4,28+2*i,5,2.5,t.rim,ink,1.4))),
    box:piece('Cardboard castle',206,124,['#c68853','#6ca09a'],{sleep:[103,66]},({m,t})=>
      shadow(103,113,99,11)+
      path('M31 40L20 11L51 6L52 18L74 16L74 5H131V16L153 18V6L186 11L175 40Z',m.face)+
      line('M25 14L47 11M79 9H126M157 10L181 14',m.hi,1.9)+
      path('M29 39L178 39L195 79L11 79Z',m.deep)+
      path('M28 40L16 79L3 57L15 20Z',m.rim)+path('M177 40L190 79L203 57L191 20Z',m.rim)+
      line('M14 31L7 56M192 31L199 56',m.hi,2)+
      oval(103,72,80,17,t.round,ink,2.3)+
      path('M15 73L191 73L188 111Q99 119 18 111Z',m.face)+
      path('M15 73H191L181 90Q99 96 25 90Z',m.rim)+
      line('M23 77H179M29 94H74M172 106L185 105',m.hi,2,.85)+
      rect(84,79,39,30,3,t.face,ink,1.7)+rect(87,82,33,24,2,'none',t.hi,1.2)+
      paw(103,95,cream,.94,-10)+line('M38 109V96L33 102M38 96L43 102M51 109V96L46 102M51 96L56 102',ink,1.8)+
      star(148,102,6,t.hi)+star(161,101,4,t.hi)+star(136,102,3,t.hi)),
    tunnel:piece('Peekaboo tunnel',200,127,['#bf6774','#efbf73'],{play:[43,82]},({m,t,gold})=>
      shadow(100,115,99,11)+
      path('M46 18L147 4Q194 0 197 52Q200 97 165 107L48 121Z',m.rim)+
      repeat(3,i=>put(82+i*34,13-i*4.6,
        path('M0 0C52 1 52 99 8 102L16 101C60 93 58-1 7-1Z',t.rim,ink,1.7)+
        line('M10 1Q34 6 41 43',t.hi,2.2)))+
      star(105,48,7,t.hi)+star(144,65,7,t.hi)+star(171,34,5,t.hi)+star(142,36,4,cream)+star(179,75,4,cream)+
      line('M80 23L89 22M112 17L123 16M145 12L153 12',m.hi,2.1,.8)+
      oval(47,69,44,52,t.rim,ink,2.4)+
      oval(47,69,36,44,m.deep,ink,2.3)+
      oval(51,67,31,39,shade,m.dark,1.7)+
      tint('M16 88Q44 74 78 81Q78 106 47 112Q25 110 16 88Z',m.face,.82)+
      line('M8 70Q8 32 41 22M45 23L52 23',cream,2.3,.76)+
      line('M38 26Q45 37 36 48',ink,4)+line('M38 26Q45 37 36 48',t.hi,1.9)+
      dot(36,56,11,m.round,ink)+bell(36,66,.66,gold)),
  };
  Object.assign(window.duskPieces ||= {},pieces);
})();
