/* Original Dusk room furniture. Coordinates stay local to each item's view box. */
(() => {
  const ink = '#352238', amber = '#ffe2a1', milk = '#fff2d8';
  const path = (d, f, c = ink, s = 2.5, a = 1) =>
    '<path d="'+d+'" fill="'+f+'" stroke="'+c+'" stroke-width="'+s+'" opacity="'+a+'"/>';
  const fill = (d,f,a) => path(d,f,'none',0,a);
  const line = (d,c,s = 1.6,a = 1) => path(d,'none',c,s,a);
  const rect = (x,y,w,h,r,f,c = ink,s = 2.5,a = 1) =>
    '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+f+'" stroke="'+c+'" stroke-width="'+s+'" opacity="'+a+'"/>';
  const oval = (x,y,w,h,f,c = 'none',s = 2.5,a = 1) =>
    '<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+f+'" stroke="'+c+'" stroke-width="'+s+'" opacity="'+a+'"/>';
  const g = (transform,art) => '<g transform="'+transform+'">'+art+'</g>';
  const at = (x,y,art,sx = 1,sy = sx) => g('translate('+x+' '+y+') scale('+sx+' '+sy+')',art);
  const turn = (a,x,y,art) => g('rotate('+a+' '+x+' '+y+')',art);
  const rep = (n,fn) => Array.from({length:n},(_,i)=>fn(i)).join('');
  const each = (list,fn) => list.map(args => fn(...args)).join('');
  const mix = (base,ratio) => {
    let hex = base.slice(1);
    if (hex.length===3) hex = [...hex].map(x=>x+x).join('');
    const target = ratio < 0 ? [36,20,48] : [255,238,188];
    return '#'+target.map((v,i)=>{
      const c = parseInt(hex.slice(i*2,i*2+2),16);
      return Math.round(c+(v-c)*Math.abs(ratio)).toString(16).padStart(2,'0');
    }).join('');
  };
  const sparkle = (x,y,r,c = amber) => at(x,y,fill('M0 -10 Q1 -2 7 0 Q1 2 0 10 Q-1 2 -7 0 Q-1 -2 0 -10',c),r/10);
  const star = (x,y,r,c) => at(x,y,fill('M0-12L2-5 7-7 5-2 12 0 5 2 7 7 2 5 0 12 -2 5 -7 7 -5 2 -12 0 -5-2 -7-7 -2-5Z',c),r/12);
  const crescent = (x,y,r,c) => at(x,y,fill('M2-11 A11.5 11.5 0 1 0 11 4 A10.3 10.3 0 0 1 2-11Z',c),r/11);
  const sprig = (x,y,angle,s,c) => at(x,y,turn(angle,0,0,
    line('M0 0 Q-4-14 2-31',c,1.5)+fill('M0-22 Q-6-33 6-39 Q7-31 0-22 M-2-13 Q-12-16-11-26 Q-2-24-2-13 M-1-8 Q0-20 11-21 Q10-12-1-8 M-1-2 Q-10-2-13-11 Q-4-11-1-2',c)),s);

  function piece(name,w,h,colors,paint) {
    return {name,w,h,category:'Furniture',colors,draw(main,accent,id,lit){
      const defs = [];
      const gradient = (stops,dir = 'down') => {
        const key = id+'-f'+defs.length;
        const tag = dir==='halo' ? 'radialGradient' : 'linearGradient';
        const coords = dir==='halo' ? 'cx=".5" cy=".5" r=".5"' :
          'x1="0" y1="0" x2="'+(dir==='down'?'.08':'1')+'" y2="'+(dir==='across'?'.05':'1')+'"';
        defs.push('<'+tag+' id="'+key+'" '+coords+'>'+stops.map((v,i)=>{
          const [c,off=i/(stops.length-1),opacity=1]=Array.isArray(v)?v:[v];
          return '<stop offset="'+off+'" stop-color="'+c+'" stop-opacity="'+opacity+'"/>';
        }).join('')+'</'+tag+'>');
        return 'url(#'+key+')';
      };
      const material = hex => {
        const hi=mix(hex,.64), light=mix(hex,.32), dim=mix(hex,-.25), dark=mix(hex,-.55), deep=mix(hex,-.77);
        const body=gradient([light,[hex,.39],[dim,.83],dark],'diag');
        const edge=gradient([hi,[light,.13],[hex,.49],dark]);
        const shaft=gradient([dark,[light,.24],[hex,.46],[dim,.72],deep],'across');
        return {c:hex,hi,light,dim,dark,deep,body,edge,shaft};
      };
      const m=material(main || colors[0]), a=material(accent || colors[1]);
      const wood=material('#995242'), ivory=material('#f1d8b6');
      const brass=gradient(['#fff2ad',['#f7bb61',.42],'#a65339']);
      const floor=gradient([['#190e26',0,.8],['#211330',.66,.57],['#271a34',1,0]],'halo');
      const shadow=(x=w/2,y=h-10,rx=w/2,ry=10)=>oval(x,y,rx,ry,floor);
      const stud=(x,y,r=4.8,finish=brass)=>oval(x,y+2,r+1,r,ink,'none',0,.58)+
        oval(x,y,r,r,finish,ink,1.3)+oval(x-r*.27,y-r*.34,r*.42,r*.28,milk,'none',0,.88);
      const foot=(x,y,mat=wood,sx=1,sy=sx)=>at(x,y,
        path('M-13 0H13L9 11Q7 16 6 27Q0 31-7 27L-9 11Z',mat.shaft)+
        rect(-12,1,24,7,3,mat.body,ink,1.7)+line('M-8 11L-5 24',mat.hi,1.3,.6)+
        path('M-7 23Q0 26 7 23L6 28Q0 31-7 28Z',brass,ink,1.2),sx,sy);
      const leg=(x,y,height,mat,width=1)=>at(x,y,
        path('M-12 0H12Q13 9 8 18Q15 28 8 35C6 53 6 69 7 78Q14 87 7 95L8 99Q0 103-8 99L-7 95Q-14 86-7 78Q-5 53-8 35Q-15 27-8 18Q-13 9-12 0Z',mat.shaft)+
        each([[13,11],[32,11],[76,10],[92,9]],(v,r)=>rect(-r,v,2*r,5,2.4,mat.edge,ink,1.5))+
        line('M-4 40L-3 72M-5 24Q-7 26-5 29M-5 84L-5 88',mat.hi,1.4,.68),width,height/101);
      const plank=(x,y,width,height,mat=m,edge=a,lip=10)=>at(x,y,
        rect(0,lip-2,width,height-lip+2,4,mat.edge,ink,2.5)+
        path('M1 '+lip+'Q-1 '+(lip-3)+' 7 1Q8 0 13 0H'+(width-13)+'Q'+(width-7)+' 0 '+(width-5)+' 3L'+(width-1)+' '+(lip-2)+'Q'+width+' '+(lip+2)+' '+(width-5)+' '+(lip+2)+'H5Q1 '+(lip+2)+' 1 '+lip+'Z',edge.body,ink,2.1)+
        line('M8 '+(lip-1)+'H'+(width*.43)+'M'+(width*.48)+' '+(lip-1)+'H'+(width*.61),edge.hi,1.8,.83)+
        line('M8 '+(height-3)+'H'+(width-10),mat.dark,1.3,.67));
      const drawer=(x,y,width,height,mat=m,trim=a,handles=1)=>at(x,y,
        rect(0,0,width,height,4,mat.body,ink,2)+rect(4,4,width-8,height-8,3,'none',trim.light,1.3,.82)+
        line('M8 2H'+(width-8)+'M8 8h'+(width*.21)+'M'+(width*.66)+' '+(height-8)+'h'+(width*.24),mat.hi,1.2,.55)+
        line('M7 '+(height-3)+'h'+(width-14),mat.dark,1.6,.73)+
        rep(handles,i=>at((i+.5)*width/handles,height/2,
          oval(0,2,16,5,ink,'none',0,.32)+
          line('M-10 -2Q0 11 10-2',ink,5)+line('M-10 -2Q0 11 10-2',brass,2.8)+
          stud(-10,-2,3.4)+stud(10,-2,3.4))));
      const block=(x,y,width,height,mat=m)=>at(x,y,
        rect(0,0,width,height,4,mat.shaft)+line('M3 5V'+(height-6),mat.hi,1.4,.64));
      const book=(x,y,width,height,c,angle=0,kind=0)=>at(x,y,turn(angle,width/2,0,
        rect(0,-height,width,height,2.1,c,ink,1.6)+
        rect(width*.57,-height+1,width*.36,height-2,1,ink,'none',0,.25)+
        line('M2.7 -4V'+(5-height),milk,1,.32)+
        rect(1.4,6-height,width-2.8,2,0,amber,'none',0,.75)+
        rect(1.4,-8,width-2.8,2,0,amber,'none',0,.78)+
        (kind%3===0 ? rect(2,11-height,width-4,height*.34,1.5,milk,'none',0,.8):
          kind%3===1 ? sparkle(width/2,-height*.52,width*.39,amber):
          line('M'+(width/2)+' -14V'+(14-height),amber,1.25,.78))));
      const stack=(x,y,width,c)=>at(x,y,
        rect(0,-10,width,10,3,c,ink,1.7)+rect(6,-8,width-8,6,1,ivory.edge,ink,1)+
        line('M8-5H'+(width*.72),wood.c,.9,.72));
      const fabric=(x,y,width,height,mat=m)=>at(x,y,
        rect(0,0,width,height,Math.min(16,height*.38),mat.edge)+
        line('M6 '+height*.53+'Q6 '+(height-5)+' 16 '+(height-5)+'H'+(width-16)+'Q'+(width-6)+' '+(height-5)+' '+(width-6)+' '+height*.53,mat.dark,1.65,.84)+
        line('M9 9Q12 5 22 5H'+width*.68,mat.hi,2.2,.77));
      const cushion=(x,y,width,height,angle,mat=a,pattern=1)=>at(x,y,turn(angle,0,0,at(0,0,
        path('M-45-27 Q-51-39-38-36Q-6-42 35-36Q49-40 45-27Q51-6 45 25Q50 40 36 36Q0 41-37 36Q-51 39-45 25Q-51 0-45-27Z',mat.body,ink,2.8)+
        line('M-38-30 Q-5-36 35-30Q42-33 40-23Q45 0 39 25Q42 32 33 31Q-4 35-35 31Q-41 33-39 24Q-45-4-39-26',mat.hi,2,.88)+
        line('M-42-33L-33-24M41-32L34-24M41 32L34 24M-42 33L-32 24',mat.dark,1.6,.68)+
        (pattern===1 ?
          star(0,0,21,mat.hi)+star(0,0,10,mat.deep)+oval(0,0,3,3,mat.hi)+
          sprig(-18,19,-18,.81,mat.hi)+sprig(18,19,18,.81,mat.hi)+
          each([[-15,-17],[15,-17],[0,-25],[0,25]],(u,v)=>sparkle(u,v,3.4,mat.hi)) :
          pattern===2 ? crescent(-2,1,18,mat.hi)+star(10,-6,8,mat.hi)+sparkle(-24,-15,5,mat.hi)+sparkle(23,13,6,mat.hi) :
          line('M-35-24l10 8M-35 24l10-8M35-24l-10 8M35 24l-10-8',mat.dim,2.3,.6)),
        width/96,height/78)));
      const tuft=(x,y,mat=m)=>at(x,y,
        line('M-10-8L8 7M-9 9L8-7',mat.dark,1.7,.58)+
        line('M-6 9L9-5',mat.hi,1.1,.41)+oval(0,0,4.7,4.5,mat.dark)+oval(-.6,-.7,3,2.8,mat.edge));
      const throwRug=(x,y,w,h,mat=a)=>at(x,y,
        rep(11,i=>at(4+i*5.2,95+Math.sin(i*.7)*2,
          line('M0 0Q2 4-1 10',ink,3.8)+line('M0 0Q2 4-1 10',i%2?mat.light:mat.hi,2.45)))+
        path('M0 6Q16-5 28 2Q48-2 54 8Q50 18 55 35Q60 48 57 67L61 95Q52 101 44 97Q30 94 25 98Q15 101 1 95Q6 76 2 65Q-1 55 2 44Q6 29 0 6Z',mat.body,ink,2.2)+
        line('M4 13Q23 7 51 14M4 18Q23 12 51 19M3 85Q23 91 30 86Q40 83 57 86M3 90Q21 96 31 91Q43 88 58 91',mat.hi,2.3)+
        rep(5,i=>at(7+10*i,23,line('M0 0q-3 7 1 12t1 12t1 13t0 14t1 8',i%2?mat.dim:mat.hi,2,.52)))+
        rep(4,i=>at(11+12*i,33,line('M0 0l-5 9 6 8-5 9 6 9-5 9',mat.hi,1.65,.85)))+
        line('M14 6Q23 35 17 47Q10 60 20 94M41 5Q39 27 46 39Q51 48 45 76',mat.dark,4,.31),
        w/62,h/109);
      const art=paint({w,h,m,a,wood,ivory,brass,lit,gradient,shadow,stud,foot,leg,plank,drawer,block,book,stack,fabric,cushion,tuft,throwRug});
      return '<defs>'+defs.join('')+'</defs><g stroke-linejoin="round" stroke-linecap="round">'+art+'</g>';
    }};
  }

  const desk = piece('Writing desk',365,175,['#995342','#ce8a5b'],({m,a,shadow,stud,leg,plank,drawer,block})=>
    shadow(182,164,181,10)+
    rect(34,119,225,13,4,m.dark)+line('M44 122H240',m.c,2)+
    leg(55,47,107,m,.86)+leg(310,111,45,m,.92)+
    path('M23 41H245V105Q219 105 214 85Q209 68 188 68H78Q60 68 53 84Q45 105 22 105Z',m.body)+
    line('M42 91Q52 64 73 64H190Q213 65 220 85',a.light,2)+
    leg(32,58,111,m,1.07)+leg(241,114,55,m,1.03)+leg(327,114,55,m,1.03)+
    rect(15,17,333,42,4,m.body)+rect(223,19,123,113,6,m.body)+
    block(223,21,13,106)+block(332,21,14,106)+
    rect(220,124,128,10,4,m.edge)+line('M225 128H343',a.light,1.6)+
    drawer(237,28,94,30)+drawer(237,60,94,30)+drawer(237,92,94,30)+
    drawer(48,25,169,31,m,a,2)+
    rect(20,24,24,31,3,m.edge,ink,1.8)+sparkle(32,39,9,a.hi)+
    line('M22 62H215',m.hi,1.5,.55)+stud(132,40,3)+
    plank(3,2,359,20,m,a,10)+line('M23 7H100M229 7H278M294 7H344',a.hi,1.25,.65)
  );
  const sidetable = piece('Bedside table',147,127,['#a9634e','#e29f68'],({m,a,shadow,leg,plank,drawer,stack})=>
    shadow(74,118,73,9)+
    leg(35,46,69,m,.69)+leg(113,46,69,m,.69)+
    plank(15,87,117,14,m,a,6)+
    stack(38,91,57,'#456c75')+stack(42,81,61,a.c)+stack(38,71,53,'#92506a')+
    leg(21,47,75,m,.86)+leg(125,47,75,m,.86)+
    rect(11,12,125,46,5,m.body)+drawer(17,21,113,33)+
    plank(3,2,141,17,m,a,9)
  );
  const shelf = piece('Wall shelf',260,45,['#93503d','#c88a5a'],({m,a,plank,stud}) =>
    rect(10,12,240,12,6,ink,'none',0,.26)+
    each([[29,1],[231,-1]],(x,s)=>at(x,14,
      path('M0 0H47V6Q20 7 14 26Q10 31 3 27Z',m.body)+
      path('M7 6H29Q17 10 10 22Z',a.body,ink,1.6)+stud(7,22,3),s,1))+
    plank(3,2,254,15,m,a,6)
  );
  const cabinet = piece('Sunrise cabinet',254,178,['#406366','#d0935e'],({m,a,shadow,foot,plank,stud,block})=>{
    const door = at(0,0,
      rect(0,0,103,112,5,m.body,ink,2.3)+
      rect(5,5,93,102,3,'none',a.light,1.8)+
      path('M94 12Q14 9 12 89V101H94Z',m.dim,m.dark,1.7)+
      rep(10,i=>{const ang=(i+1)*Math.PI/22;
        return line('M94 101L'+(94-79*Math.sin(ang))+' '+(101-85*Math.cos(ang)),a.c,1.55,.75);})+
      path('M48 101Q51 60 94 56V101Z',a.edge,m.deep,2)+
      path('M56 101Q59 67 94 64V101Z',a.body,m.deep,1.2)+
      star(24,26,9,a.hi)+sparkle(42,17,5,a.hi)+
      rect(81,36,10,39,5,m.dark,ink,1.5)+
      line('M86 40V70',a.hi,3.6)+stud(86,40,3.8)+stud(86,70,3.8));
    return shadow()+foot(31,143,m)+foot(223,143,m)+rect(11,12,232,135,5,m.body)+
      block(9,19,12,115)+block(233,19,12,115)+
      at(23,21,door)+at(231,21,door,-1,1)+
      rect(6,134,242,12,4,m.edge)+line('M12 138H243',a.light,1.8)+
      plank(3,2,248,17,m,a,9);
  });

  const bookcase = piece('Library bookcase',215,385,['#985843','#db9962'],({m,a,wood,ivory,brass,shadow,foot,stud,book,block,plank,stack,gradient})=>{
    const greens = gradient(['#c8d58b','#639572','#235463'],'diag');
    const blue = gradient(['#9ed3cd','#598998','#374458'],'diag');
    const berry = gradient(['#ffbc87','#c6535e','#773e5c']);
    const pot = (x,y,s,glaze) => at(x,y,
      path('M-9-34H9Q5-27 11-23Q22-15 12-2Q0 1-12-2Q-22-15-11-23Q-5-27-9-34Z',glaze,ink,2)+
      rect(-10,-37,20,5,2,glaze,ink,1.6)+line('M-14-18Q0-13 14-18M-13-7Q0-4 13-7',amber,1.35)+
      star(0,-11,4,amber)+line('M-9-23Q-14-19-14-13',milk,2,.68),s);
    const ivy = (x,y,angle,s) => at(x,y,turn(angle,0,0,
      path('M0 0Q-13-6-7-13Q-3-17 0-13Q4-18 8-13Q13-6 0 0Z',greens,'#273337',1.2)+
      line('M0-3V-11',amber,.85,.61)),s);
    const plant = at(160,95,
      line('M0-22Q0-46 9-57M-4-19Q-7-39-29-46M5-27Q18-43 32-37M3-30Q30-35 29-15Q23 5 41 11Q50 18 41 30','#446555',2.3)+
      each([[6,-42,22,1.15],[-12,-35,-28,1.15],[-23,-37,-61,1.08],[-4,-32,-8,1.4],[15,-32,52,1.1],[21,-29,91,1.1],[3,-28,25,.94]],ivy)+
      path('M-19-26H19L14-2Q0 2-14-2Z',berry,ink,1.7)+
      rect(-21,-30,42,8,3,a.body,ink,1.6)+line('M-13-16H12M-10-6H10',amber,1.4)+sparkle(0,-11,4.7));
    const covers = ['#356477','#c26452','#dfa763','#60857d','#87536a','#e3c398','#514f74','#b67655'];
    const row = (x,y,items) => items.map(([width,height,index,angle],i)=>{
      const svg=book(x,y,width,height,covers[index],angle||0,i);
      x+=width+.4;
      return svg;
    }).join('');
    const owl = at(61,146,
      path('M-14-3Q-20-15-15-24L-16-32L-5-28Q0-29 5-28L16-32L15-22Q21-6 12-2Q0 1-14-3Z',a.body,ink,1.7)+
      oval(0,-9,10,8,ivory.body)+oval(-6,-19,7,7,milk)+oval(6,-19,7,7,milk)+
      line('M-10-19Q-7-15-3-19M3-19Q7-15 10-19',ink,1.75)+fill('M-3-15H3L0-11Z',m.dark)+
      line('M-5-9l2 2 2-2M2-9l2 2 2-2',m.c,1.2));
    const basket=at(110,282,
      path('M0 0H82L78 42H4Z',a.body,ink,2)+
      rep(5,i=>line('M5 '+(10+i*6)+'h71',m.dark,2,.72))+
      rep(9,i=>line('M'+(8+i*8)+' 6v32',a.hi,2,.58))+
      rect(-1,-3,84,10,4,a.edge,ink,1.8)+rect(25,12,31,13,4,m.dark,ink,1.5)+rect(30,15,21,7,2,ivory.body,'none'));
    return shadow(107,374,106,11)+foot(25,354,m,.84)+foot(190,354,m,.84)+
      rect(8,10,199,352,5,m.body)+rect(17,15,181,326,3,m.deep)+
      rep(7,i=>line('M'+(26+i*25)+' 28v298',m.c,1.5,.3))+
      each([[24,71],[106,64],[181,64],[256,68]],(y,h)=>
        rect(19,y,177,h,1,gradient([['#170f2b',0,.8],[m.c,1,.15]]),'none'))+
      block(6,22,13,316)+block(196,22,13,316)+
      each([[95],[170],[245],[324]],y=>plank(15,y,185,11,m,a,4))+
      row(22,96,[[14,56,0],[12,64,1],[15,57,2],[11,52,3],[9,54,4],[15,59,5]])+
      book(115,95,15,56,covers[6],-15,1)+plant+
      stack(24,171,76,covers[1])+stack(29,161,66,covers[3])+stack(25,151,69,covers[6])+owl+
      row(106,171,[[14,50,5],[12,59,0],[15,56,2],[14,45,4],[9,48,1],[18,58,3]])+
      row(23,246,[[13,51,6],[12,57,7],[16,51,0],[11,42,1]])+
      book(92,246,13,48,covers[2],-17,2)+pot(133,247,1.49,blue)+pot(172,247,.92,ivory.body)+
      row(22,325,[[16,57,1],[11,50,5],[13,56,3],[16,60,0],[8,54,7],[14,59,4]])+basket+
      line('M188 76Q184 96 201 103Q210 111 201 126','#38664f',2.4)+
      each([[189,88,88,.77],[191,98,-51,.79],[202,104,40,.75],[202,116,-49,.88],[201,129,0,.78]],ivy)+
      rect(6,335,203,22,4,m.body)+rect(3,353,209,11,4,m.edge)+
      line('M16 340H85M128 340H199M17 348H85M128 348H198',a.c,1.4)+
      star(107,345,9,a.hi)+sparkle(91,345,4,a.light)+sparkle(123,345,4,a.light)+
      rect(6,11,203,14,5,m.edge)+plank(2,2,211,16,m,a,6)+
      stud(14,20,3)+stud(201,20,3);
  });

  const armchair = piece('Wingback chair',235,245,['#c85e42','#ecb765'],({m,a,wood,shadow,foot,fabric,tuft,cushion,throwRug})=>{
    const wing = path('M44 159Q9 134 21 94Q22 76 15 54Q8 31 24 20Q39 11 49 27Q64 47 63 83Q59 122 72 147Z',m.body)+
      line('M43 149Q32 132 35 110C44 75 15 47 26 29Q34 19 44 32',m.hi,2.4,.85)+
      line('M54 133Q45 104 50 80Q51 59 44 47',m.dark,3,.65);
    const arm = path('M19 207Q10 165 11 146Q1 134 7 117Q12 101 32 102Q49 102 57 121L62 192Q60 211 46 213Q28 216 19 207Z',m.edge)+
      path('M19 146Q6 138 13 119Q20 105 38 112Q51 117 48 134Q45 149 32 150Q24 151 19 146Z',m.body,m.dark,1.9)+
      line('M20 127Q22 118 33 119Q43 122 39 132Q36 138 30 135',m.hi,2.4)+
      line('M19 151Q20 179 26 201Q39 210 51 200L52 144',m.hi,2,.65)+
      line('M13 147Q21 159 40 155',m.dark,2);
    return shadow(117,233,116,12)+foot(35,208,wood,1.14,1.07)+foot(199,208,wood,1.14,1.07)+
      path('M30 158Q23 110 26 63Q23 21 61 12Q117-4 173 12Q209 22 207 63L200 162Z',m.body)+
      path('M52 145Q51 110 44 66Q39 33 63 23Q117 3 171 23Q195 33 190 66L179 148Z',m.edge,m.dark,2.2)+
      line('M44 49Q43 24 78 17Q120 7 155 16Q187 21 192 48',m.hi,2.5)+
      each([[83,48],[117,47],[151,48],[101,77],[134,77],[81,105],[117,105],[153,105]],(x,y)=>tuft(x,y))+
      wing+at(235,0,wing,-1,1)+
      rect(27,160,181,57,17,m.body)+
      line('M41 205Q110 214 194 205',m.light,2.4)+
      fabric(41,139,155,50)+
      line('M52 151Q120 144 178 151',m.hi,1.8,.66)+
      cushion(94,118,90,71,-11,a)+arm+at(235,0,arm,-1,1)+
      at(163,91,turn(7,22,56,throwRug(0,0,59,135,a)));
  });
  const sofa = piece('Reading sofa',355,205,['#528784','#e9a55d'],({m,a,wood,ivory,shadow,foot,fabric,tuft,cushion})=>{
    const side = rect(22,15,156,109,21,m.body)+
      path('M42 17Q110-3 158 11Q179 13 176 47L174 109H43Q29 63 42 17Z',m.edge)+
      line('M45 41Q38 16 67 16Q122 8 154 16Q169 17 170 32L169 88',m.hi,2.3,.81)+
      line('M47 96Q93 83 166 99',m.dark,3,.48)+
      tuft(90,52)+tuft(137,52)+tuft(115,81);
    const arm = path('M13 159L11 107C-1 92 2 66 24 63Q53 57 57 86L60 163Q60 177 42 177H27Q15 175 13 159Z',m.body)+
      oval(31,91,23,24,m.edge,ink,2.3)+
      line('M14 90Q15 72 32 73Q47 74 48 90Q50 102 38 106Q26 110 22 100Q19 92 27 89',m.hi,2.5,.83)+
      line('M19 119L22 160Q26 173 48 168L51 117',m.hi,2,.79);
    return shadow(177,195,177,10)+foot(32,169,wood)+foot(323,169,wood)+
      rect(24,13,307,135,23,m.dark)+side+at(355,0,side,-1,1)+
      rect(27,118,303,58,16,m.body)+line('M46 166Q173 175 311 166',m.hi,2,.66)+
      fabric(39,97,138,50)+fabric(178,97,138,50)+
      cushion(83,84,81,65,-12,a)+cushion(269,84,82,67,12,a,2)+
      cushion(214,97,65,45,6,ivory,0)+arm+at(355,0,arm,-1,1);
  });
  const bed = piece('Quilted bed',372,235,['#646499','#e7a75a'],({m,a,wood,ivory,brass,shadow,foot,stud,cushion,fabric,throwRug})=>{
    const post = rect(14,21,19,169,6,wood.shaft)+rect(10,28,27,10,4,wood.edge)+
      oval(23.5,19,13,14,wood.shaft,ink,2.2)+oval(20,14,4,4,amber,'none',0,.68)+
      rect(10,36,27,5,2,brass,ink,1.6);
    return shadow()+foot(32,201,wood)+foot(340,201,wood)+
      path('M21 137V39Q72 44 96 29Q187-18 276 29Q301 44 351 39V137Z',wood.body)+
      path('M31 127V52Q79 56 103 40Q187-4 269 40Q298 56 341 52V127Z',m.dark,ink,2)+
      line('M39 45Q81 45 100 34Q187-10 273 34Q297 45 335 45',wood.hi,2.2)+
      star(186,37,13,a.hi)+each([[161,41],[210,41],[144,47],[227,47]],(x,y)=>sparkle(x,y,5,a.light))+
      post+at(372,0,post,-1,1)+
      rect(12,113,348,96,12,wood.body)+
      fabric(7,94,358,96,ivory)+
      cushion(110,88,148,79,-5,ivory,0)+cushion(262,88,148,79,5,ivory,0)+
      cushion(185,95,122,60,0,a)+
      path('M5 142Q1 116 23 113Q100 106 175 114Q249 107 347 113Q369 115 367 142L365 194Q322 204 286 196Q236 204 183 197Q132 204 88 198Q43 206 6 194Z',m.body)+
      rep(8,i=>at(28+45*i,164,
        (i%2===0?star(0,0,14,a.hi):crescent(0,0,12,a.hi)+sparkle(6,-5,5,a.light))+
        (i<7?line('M22-27L22 32',m.dark,2,.59)+line('M24-27L24 30',m.hi,1,.42):'')))+
      line('M11 183Q45 191 90 186Q127 192 181 186Q228 191 282 185Q324 189 360 183',a.hi,2.7,.85)+
      line('M11 188Q45 196 90 191Q127 197 181 191Q228 196 282 190Q324 194 360 188',a.c,1.4,.9)+
      path('M15 113Q64 106 174 111Q315 104 354 113Q367 117 366 136Q305 132 258 138Q169 143 104 137Q54 135 6 140Q3 122 15 113Z',m.edge)+
      line('M12 133Q67 129 150 134Q190 136 278 131Q316 128 360 131',a.hi,2.7)+
      throwRug(251,108,75,110,a)+stud(23,204,3.4)+stud(349,204,3.4);
  });
  const stool = piece('Writing stool',130,98,['#98563f','#ce7851'],({m,a,shadow,leg,stud})=>
    shadow(65,90,64,8)+leg(65,28,53,m,.79)+
    rect(23,63,84,9,4,m.edge)+
    turn(7,32,31,leg(32,29,64,m,.91))+turn(-7,98,31,leg(98,29,64,m,.91))+
    rect(12,18,106,24,10,m.body)+
    path('M7 17C7 0 123 0 123 17V25C122 42 8 42 7 25Z',a.edge)+
    oval(65,17,58,13,a.body,ink,2.1)+
    line('M15 17Q19 9 58 8M70 8H80',a.hi,2,.78)+
    each([[19,30],[34,34],[49,36],[65,36],[81,36],[96,34],[111,30]],(x,y)=>stud(x,y,2.1))
  );
  const pouf = piece('Knitted pouf',162,90,['#a95869','#f3bb79'],({m,a,shadow,tuft})=>
    shadow(81,80,81,10)+
    path('M8 26Q13 4 82 5Q149 4 154 26Q168 67 135 76Q81 91 27 76Q-6 67 8 26Z',m.edge)+
    rep(15,i=>{
      const x=11+i*10, z=(x-81)/70, y=39-16*z*z;
      return at(x,y,g('skewX('+(-z*8)+')',
        line('M0 0q-5 9 0 16t0 16t0 9',m.dark,3,.66)+
        rep(5,j=>at(0,5+j*7,line('M-3-2L0 1L3-2',i%2?a.light:m.hi,1.9,.82)))),1,1-z*z*.05);
    })+
    oval(81,24,73,20,a.edge,ink,2.3)+oval(81,22,64,15,m.body,m.dark,1.6)+
    rep(12,i=>at(81,22,turn(i*30,0,0,fill('M18 0Q38-16 56 0Q38 16 18 0Z',a.light)),1,.22))+
    tuft(81,22)+line('M16 66Q81 90 146 66',a.light,3,.85)
  );

  const fireplace = piece('Hearth',285,250,['#a8604d','#df9c61'],({m,a,brass,shadow,lit,plank,stud,gradient})=>{
    const heat=gradient([['#fff5b1',0,.92],['#ff8d36',.37,.87],['#ed401d',.72,.37],['#e74d1f',1,0]],'halo');
    const fire=gradient(['#ffb742','#ff6320','#bf3226']);
    const column = rect(15,25,35,196,4,m.body)+
      rect(20,57,26,142,6,a.edge)+
      rep(3,i=>rect(25+i*6,68,4,121,2,a.dark,'none',0,.68))+
      rect(11,197,43,22,4,a.edge)+rect(13,188,39,11,3,m.edge)+
      rect(11,33,43,27,7,a.body)+rect(10,28,45,9,4,a.edge)+
      star(32,47,10,m.deep)+stud(32,47,3.1);
    const log=(x,y,ang)=>at(x,y,turn(ang,0,0,
      rect(-52,-10,104,20,8,lit?'#9e412f':'#563041',ink,2.8)+
      line('M-37-6L44-6M-39 2L-11 2M4 5H33',lit?'#f7a445':'#b16d4d',2)+
      oval(-46,0,8,9,lit?'#ff8a38':'#bf7354',ink,2)+oval(-46,0,4,5,'none',ink,1.75)));
    const arch = path('M74 214V143A68.5 68.5 0 0 1 211 143V214Z',lit?'#542138':'#26182b');
    return shadow(142,240,141,10)+
      rect(14,12,257,213,4,m.dark)+
      rect(39,39,207,181,3,m.body)+
      rep(9,j=>rep(6,i=>rect(40+37*i-(j%2)*14,41+19*j,36,18,3,
        [m.c,m.dim,m.light,m.c,m.dim][(i+j*3)%5],m.dark,1.45,.88)))+
      rect(55,139,25,80,2,a.body)+rect(205,139,25,80,2,a.body)+
      each([[162],[187]],y=>line('M56 '+y+'h21M208 '+y+'h21',ink,1.7))+
      rep(13,i=>turn((i-6)*180/13,142.5,143,
        path('M131.5 54Q142 50 153.5 54L150 77H135Z',i%2?a.body:a.edge,ink,1.8)))+
      path('M126 46H159L153 79H132Z',a.edge,ink,2.2)+star(142.5,61,10,m.deep)+
      arch+line('M77 208V143A65.5 65.5 0 0 1 208 143V208',m.deep,4)+
      column+at(285,0,column,-1,1)+
      rect(9,214,267,17,5,m.edge)+plank(2,218,281,21,m,a,8)+
      rect(49,24,187,18,5,a.body)+line('M54 37H229',a.hi,1.6)+
      rect(10,13,265,17,4,m.edge)+plank(3,2,279,19,m,a,10)+
      (lit ? oval(142.5,163,72,87,heat)+oval(142.5,213,126,28,heat,'none',0,.71)+
        path('M101 191Q87 174 100 143Q103 158 115 159C107 136 143 129 135 99Q164 119 158 143Q177 137 176 118C192 141 174 150 184 161Q191 171 180 193Z',fire,'#ffab40',1.4)+
        fill('M108 192Q99 179 111 164L121 174Q120 161 135 146Q145 133 143 119Q161 143 148 165Q165 162 170 151Q183 176 171 192Z','#ffcf4b')+
        fill('M124 192Q120 178 138 156Q134 173 146 174Q151 165 161 164Q155 172 162 192Z','#fff4b6')+
        each([[119,130],[144,92],[172,115],[183,150],[108,135],[161,134]],(x,y)=>oval(x,y,1.9,3.9,amber)) :
        oval(141,203,62,10,'#130f20'))+
      log(142,192,10)+log(142,191,-9)+
      rect(89,202,107,9,3,'#3b2737',ink,2)+
      each([[94],[191]],x=>rect(x-4,177,8,40,3,'#4c3749',ink,2)+stud(x,176,6.4,brass))+
      (lit?line('M92 202H190M107 214H175',amber,2,.72):'');
  });
  Object.assign(window.duskPieces ||= {},{
    desk,armchair,bookcase,bed,sofa,sidetable,stool,fireplace,cabinet,shelf,pouf
  });
})();
