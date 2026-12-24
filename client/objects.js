// Dusk shelf and botanical illustrations. Each call yields an independent SVG fragment.
(() => {
  'use strict';
  const ink = '#352238', glint = '#ffefc2', brass = '#edb770', shadow = '#261a38';
  const map = (rows, fn) => rows.map(r=>fn(...r)).join('');
  const each = (n, fn) => Array.from({length:n},(_,i)=>fn(i)).join('');
  const path = (d,f,c=ink,w=2,o=1)=>`<path d="${d}" fill="${f}" stroke="${c}" stroke-width="${w}" opacity="${o}" fill-rule="evenodd"/>`;
  const line = (d,c=ink,w=1.5,o=1)=>path(d,'none',c,w,o);
  const flat = (d,f,o=1)=>path(d,f,'none',0,o);
  const oval = (x,y,rx,ry,f,c='none',w=1.8,o=1)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" stroke="${c}" stroke-width="${w}" opacity="${o}"/>`;
  const dot = (x,y,r,f,c='none',w=1.5,o=1)=>oval(x,y,r,r,f,c,w,o);
  const rect = (x,y,w,h,r,f,c=ink,b=2,o=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" stroke="${c}" stroke-width="${b}" opacity="${o}"/>`;
  const group = (t,s)=>`<g transform="${t}">${s}</g>`;
  const pose = (x,y,a,s,art)=>group(`translate(${x} ${y}) rotate(${a}) scale(${s})`,art);
  const spark = (x,y,r,c=glint)=>pose(x,y,0,r,flat('M0-1Q.12-.1 .78 0Q.12.1 0 1Q-.12.1-.78 0Q-.12-.1 0-1',c));
  const ground = (x,y,w,h)=>oval(x,y,w,h,shadow,'none',0,.28)+oval(x,y,w*.73,h*.6,shadow,'none',0,.35);
  const mix = (a,b,v)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-v)+parseInt(b.slice(i,i+2),16)*v).toString(16).padStart(2,'0')).join('');
  const light = (a,v=.35)=>mix(a,glint,v), dark = (a,v=.48)=>mix(a,'#23152f',v);
  function piece(name,w,h,category,colors,paint) {
    return {name,w,h,category,colors,draw(main=colors[0],accent=colors[1],id='dusk',lit=true) {
      const defs=[];
      function grad(stops,axis='d') {
        const key=id+'-obj-'+defs.length;
        const radial=axis==='r',tag=radial?'radialGradient':'linearGradient';
        const attr=radial?'cx="30%" cy="19%" r="86%"':axis==='x'?'x2="1" y2="0"':axis==='y'?'x2="0" y2="1"':'x2=".72" y2=".94"';
        defs.push(`<${tag} id="${key}" ${attr}>`+stops.map((c,i)=>`<stop offset="${(i/(stops.length-1)).toFixed(3)}" stop-color="${c}"/>`).join('')+`</${tag}>`);
        return 'url(#'+key+')';
      }
      const coat=(c,axis='d')=>grad([light(c,lit?.46:.3),c,dark(c,.49)],axis);
      const round=c=>grad([dark(c,.18),light(c,.42),c,dark(c,.44),dark(c,.22)],'x');
      const m=main,a=accent,M=coat(m),A=coat(a);
      const gold=grad(['#fff2c1','#edbd73','#b56a45','#814254']);
      const art=paint({m,a,M,A,gold,grad,coat,round,lit});
      return `<defs>${defs.join('')}</defs><g stroke-linecap="round" stroke-linejoin="round">${art}</g>`;
    }};
  }
  const plant=(name,w,h,m,a,fn)=>piece(name,w,h,'Plants',[m,a],fn);
  const item=(name,w,h,m,a,fn)=>piece(name,w,h,'Objects',[m,a],fn);
  // Clay planter, centered on its lip. The decorative band is painted on the body.
  function planter(x,y,scale,p,band){
    const {a,A,round}=p;
    return pose(x,y,0,scale,
      path('M-31 3L-24 47Q-22 54 0 54Q22 54 24 47L31 3Z',round(a))+
      flat('M-30 6Q-4 16 30 6L28 16Q-3 22-29 15Z',shadow,.28)+
      line('M-22 20l3 20',glint,2.4,.39)+
      line('M-24 46Q0 53 24 46',dark(a),1.2,.8)+band+
      path('M-34 0v8C-33 15 33 15 34 8V0Z',A)+oval(0,0,34,6,light(a,.3),ink,1.9)+
      oval(0,.4,29,4,'#422635')+line('M-29 6Q-23 8-10 8',glint,1.7,.7));
  }
  const zig = line('M-26 23Q0 28 26 23M-24 35Q0 40 24 35M-25 25l6 8 6-7 6 9 7-8 7 8 6-9 6 7 6-8',glint,1.55,.8);
  const moon = flat('M5 22A10 10 0 1 0 10 35A8 8 0 0 1 5 22',glint,.85)+spark(8,27,4)+spark(-15,30,2)+spark(16,33,2.4);
  function spray(x,y,angle,scale,c){
    return pose(x,y,angle,scale,path('M0 0C-6-5-7-12 0-20C7-11 8-6 0 0Z',c,ink,1.4)+line('M0-1L0-14',glint,1,.46));
  }
  const monstera=plant('Monstera',160,224,'#408e7f','#ca785d',p=>{
    const {m,M,coat}=p;
    const deep=coat(dark(m,.27)),pale=coat(light(m,.16));
    const frond=(x,y,a,s,f)=>pose(x,y,a,s,
      path('M0 2C-9-13-26-6-28 8L-13 14-29 13Q-33 23-28 30L-11 25-26 35Q-25 42-18 47L-6 36-15 51Q-9 60 0 65Q10 60 15 49L7 38L18 45Q24 41 27 32L9 25L28 27Q32 18 28 10L12 15L26 6C24-8 9-13 0 2Z M-8 7Q-16 3-13 1Q-8 1-8 7Z M7 20Q13 13 15 17Q12 20 7 20Z',f,ink,1.9)+
      flat('M0 2C-3 21 0 42 0 65Q-9 60-15 51L-6 36L-18 47Q-24 41-26 35L-11 25L-28 30Q-32 24-29 14L-13 14Z',shadow,.17)+
      line('M0 1C-2 18-1 39 0 58M0 13L11 3M0 20L-11 15M0 24L9 19M0 32L-10 34M0 34L12 35M0 44L5 48',light(m,.57),1.4,.82)+
      line('M6-1Q16-9 22 1M-24 4L-22 1',glint,1.7,.38));
    const stems='M76 151Q43 117 27 89M81 152Q80 117 69 59M74 151Q62 117 65 82M82 151Q97 114 99 86M85 151Q91 134 120 98M78 152Q85 103 79 87';
    return ground(82,216,57,7)+planter(80,150,1.22,p,zig)+
      line(stems,ink,6.4)+line(stems,dark(m,.17),3.6)+line(stems,light(m),1.05)+
      frond(68,70,191,1.02,deep)+frond(65,89,135,1,deep)+frond(95,86,-130,1.03,M)+
      frond(64,95,67,.92,pale)+frond(98,103,-69,.9,deep)+
      frond(78,74,7,1.04,M)+frond(107,114,-29,.73,pale);
  });
  const ivy=plant('Trailing ivy',117,225,'#639760','#9b659a',p=>{
    const {A,M,m,a,round,coat,gold}=p;
    const vine=coat(dark(m,.26)),tip=coat(light(m,.17));
    const leaf=(x,y,angle,s,c)=>pose(x,y,angle,s,path('M0 1C-6-6-12 0-8 7Q-6 12 0 17Q8 11 9 4C9-3 4-4 0 1Z',c,ink,1.35)+
      line('M0 1L0 12M0 7L-4 4M0 9L4 5',light(m,.6),.98,.72));
    const ropes='M58 12L16 79M58 12L101 79M58 12L60 78';
    const pot=path('M15 80Q18 119 58 121Q98 120 102 80Z',round(a))+
      line('M24 100Q56 109 93 100M27 105Q56 114 89 105',glint,1.5,.78)+
      rect(13,74,91,12,5,A)+oval(58.5,75,45,6,light(a),ink,1.8)+oval(58.5,75,38,4,ink)+
      line('M34 86Q57 129 84 86M18 86Q26 110 59 121Q87 112 99 87',brass,2,.86);
    const trail=(x,y,length,bend,n,s)=> {
      const at=t=>x+Math.sin(t*7)*bend;
      let d='M'+x+' '+y,art='';
      for(let i=1;i<=n;i++){
        const t=i/n,px=at(t),py=y+length*t;
        d+='L'+px.toFixed(2)+' '+py.toFixed(2);
        art+=leaf(px,py,i===n?5:i%2===0?43:-46,s*(1.2-.5*t),[vine,M,tip,M][i%4]);
      }
      return line(d,ink,3.2)+line(d,m,1.65)+art;
    };
    return dot(58,8,6,'none',ink,3.5)+dot(58,8,6,'none',brass,1.7)+line(ropes,ink,4)+line(ropes,'#edbe8d',1.95)+
      rect(53,11,10,9,3,gold,ink,1.4)+trail(76,69,107,6,10,.89)+trail(22,66,126,-5,12,.9)+pot+
      map([[18,75,117,1.02],[39,71,145,1.1],[51,78,188,.98],[82,76,217,1.14],[98,78,248,.96],[59,74,118,1.06]],(x,y,ang,s)=>leaf(x,y,ang,s,vine))+
      trail(95,64,100,5,9,1.03)+trail(39,65,145,-5,13,1.03)+trail(68,63,59,-7,6,1)+
      map([[23,70,50,1.1],[46,70,20,1.11],[67,67,-41,1.03],[91,73,-75,.9],[58,66,82,1.14]],(x,y,ang,s)=>leaf(x,y,ang,s,M));
  });
  const succulent=plant('Echeveria',80,72,'#62b89d','#b47d9e',p=>{
    const {m,grad}=p;
    const c=grad(['#f4bfaa',light(m,.36),m,dark(m,.45)],'y'),f=grad([light(m,.42),m,dark(m,.37)]);
    const petal=(x,y,angle,s,v)=>pose(x,y,angle,s,
      path('M0 0Q-17-7 0-32C12-20 14-6 0 0Z',v,ink,1.65)+
      flat('M0-30Q-4-16 0-2Q-13-9 0-30',shadow,.19)+line('M2-26Q6-20 6-15',glint,1.4,.62));
    return ground(41,68,34,3)+planter(40,36,.58,p,moon)+
      map([[-44,1],[-14,1.05],[32,.97],[63,1.09],[-67,1.15]],(a,s)=>petal(40,37,a,s,f))+
      map([[-25,.85],[19,.89],[49,.92],[-58,.93],[83,.72],[-86,.7]],(a,s)=>petal(40,40,a,s,c))+
      petal(40,41,-29,.57,f)+petal(40,42,27,.55,f)+petal(40,42,0,.4,c);
  });
  function bloom(x,y,r,c,heart=brass){
    return pose(x,y,0,r/10,each(7,i=>group('rotate('+(360*i/7)+')',oval(0,-5.5,3.6,5.4,c,ink,1.15)))+
      dot(0,0,4,heart,ink,1.1)+dot(-1.1,-1.2,1.4,glint));
  }
  const bouquet=plant('Wildflowers',90,122,'#dd7895','#4b9b9e',p=>{
    const {M,m,a,round,coat,grad}=p;
    const flowers=[[13,41,8,light(m,.22)],[30,18,11,M],[66,16,8,'#f8d49a'],[75,39,10,light(m,.15)],[50,30,13,M],[28,42,10,'#ffdda4'],[55,50,8.5,M]];
    return ground(47,117,32,4)+map(flowers,(x,y)=>line(`M46 78Q${x+(45-x)*.23} ${y+17} ${x} ${y}`,ink,3.5)+line(`M46 78Q${x+(45-x)*.23} ${y+17} ${x} ${y}`,'#7caa72',1.7))+
      map([[35,48,-58,1.4],[34,30,-69,1.2],[60,52,55,1.44],[48,25,-8,1.14],[46,69,55,1.34],[41,66,-62,1.44],[57,37,52,1.4]],(x,y,a,s)=>spray(x,y,a,s,'#5b986a'))+
      line('M52 46Q42 27 55 9M31 53L16 15M59 56L81 23','#91a368',1.7)+
      map([[55,8],[51,14],[16,13],[12,20],[81,21],[73,27],[82,49],[21,53]],(x,y)=>dot(x,y,2.8,'#ffeab4',ink,1))+
      map(flowers,(...args)=>bloom(...args))+
      path('M33 65H57Q52 76 60 82C76 95 65 112 60 116Q45 120 30 116C21 107 18 94 30 82Q37 76 33 65Z',round(a))+
      line('M34 113Q22 93 39 81M56 113Q68 93 51 81M42 114Q38 96 43 83M49 114Q53 96 48 83',dark(a),1.6,.66)+
      rect(30,60,30,7,3,coat(light(a,.16)))+line('M34 63H43M28 99Q27 92 33 87',glint,2.7,.75)+
      line('M34 73Q44 76 56 73M33 76Q44 79 57 76',brass,1.7)+spark(55,95,4.8);
  });
  const cactus=plant('Flowering cactus',76,98,'#76a660','#d18b56',p=>{
    const {m,round,M}=p;
    return ground(40,94,30,3)+planter(38,59,.64,p,zig)+
      path('M32 54Q8 56 8 32Q8 22 15 22Q22 22 21 32Q21 43 32 41Z',M)+
      path('M45 47Q68 46 68 25Q68 18 61 18Q55 18 55 27Q55 35 45 35Z',M)+
      path('M26 59L26 25C26 5 50 5 50 25V59Q39 64 26 59Z',round(m))+
      line('M34 16Q29 34 33 58M43 16Q48 27 43 58M15 27Q12 46 23 48M61 24Q62 34 56 39',dark(m),1.5,.85)+
      map([[29,24],[38,20],[44,28],[38,35],[29,41],[42,48],[36,55],[14,32],[19,43],[61,30],[56,39]],(x,y)=>group(`translate(${x} ${y})`,line('M-2-2L0 0L2-2M0 0V2',glint,1.23,.84)))+
      bloom(34,11,8.5,'#ec8496');
  });
  const bonsai=plant('Bonsai',145,116,'#47896c','#516890',p=>{
    const {m,M,a,A,coat,gold,round}=p;
    const pine=(x,y,s,f)=>pose(x,y,0,s,
      path('M-33 2Q-34-6-25-6Q-24-13-14-13C-11-20 2-21 8-15Q21-17 23-9Q34-8 33 1Q39 10 25 10Q18 15 10 12Q3 18-8 13Q-17 16-21 10Q-36 14-33 2Z',f)+
      flat('M-32 1Q-23 8-17 4Q-10 11-1 4Q9 9 15 4Q30 6 33 0Q39 9 25 9Q18 14 10 11Q3 17-8 12Q-17 15-21 9Q-35 13-32 1',shadow,.24)+
      line('M-24-4Q-21-11-14-9M-10-12Q-4-17 3-13M6-8Q10-11 14-9M-16 1L-12-1M1 1L4-1',light(m,.62),2,.7));
    return ground(73,111,56,4)+rect(38,100,10,11,2,A)+rect(96,100,10,11,2,A)+
      path('M24 88H120L111 104Q74 109 33 104Z',round(a))+
      rect(21,85,102,8,3,A)+line('M29 89H113M36 101Q74 105 108 101',brass,1.5)+oval(72,85,48,5,'#443139',ink)+
      path('M27 86Q32 79 46 80Q73 69 89 80Q107 76 117 86Q68 92 27 86Z',M)+
      path('M39 86Q61 83 72 69Q81 55 59 51Q45 47 28 52L32 45L54 44Q42 38 49 27L61 23Q51 36 67 42Q87 48 91 32L98 34Q93 49 81 51Q89 56 86 64Q100 65 111 54L117 57Q108 70 83 71Q80 82 98 85Q81 85 72 80L65 86L65 81Q48 88 39 86Z',coat('#975839'))+
      line('M51 84Q80 77 81 63Q82 50 58 45Q44 41 54 29M70 83L76 76M88 67L100 65',brass,1.65,.72)+
      path('M71 73Q65 70 48 69L49 64Q67 67 76 66Z','#9a6042',ink,1.65)+
      pine(94,30,.79,coat(dark(m,.23)))+pine(112,54,.88,M)+pine(32,43,.86,M)+pine(65,22,1.02,coat(light(m,.1)))+
      pine(47,67,.62,M)+spark(72,98,4);
  });
  const notebook=item('Open journal',120,43,'#476d85','#cf5b68',p=>{
    const {M,m,A,a,gold,grad}=p;
    const pageL=grad(['#ffeac0','#fff1cc','#f6d9aa','#c99278'],'x'),pageR=grad(['#d9a580','#fae0b6','#fff0c9','#f6d5a5'],'x');
    const scribble='M0 0q2-4 2 0l3-1q1-2 1 0l3-1 1 1 2-1m2 0q2-2 2 0l2-1 2 1 2-1m2 0q1-3 2 0l3-1 2 1 2-1';
    return ground(61,35.5,57,5)+
      path('M12 8L56 5L60 8L100 5L106 9L118 33Q119 36 115 36L68 36Q59 41 50 36L5 36Q1 36 3 32Z',M,ink,1.8)+
      path('M9 25L8 32Q36 30 58 35Q86 30 112 32L111 25Z','#ddb184',ink,1.35)+
      line('M10 30Q39 28 58 33Q86 28 110 30','#96604e',.82)+
      path('M14 6Q38 0 58 7L58 32Q36 25 7 29Z',pageL,ink,1.4)+
      path('M58 7Q75 0 100 5L112 29Q82 25 58 32Z',pageR,ink,1.4)+
      line('M57 8L57 29M60 8L60 29','#be8768',.8)+
      line('M19 9L27 8L34 8M65 9L75 8',a,1.55)+
      each(4,i=>group(`translate(${18-i} ${13+i*4}) rotate(1) scale(${[1,.86,1.1,.64][i]} .9)`,line(scribble,'#755062',.96,.84)))+
      each(3,i=>group(`translate(65 ${13+i*4}) scale(${[.82,.66,.42][i]} .85)`,line(scribble,'#755062',.92,.84)))+
      path('M53 29L58 31L51 41L49 38L45 40Z',A,ink,1.1)+
      line('M8 34H23M82 34H102',brass,1)+
      group('translate(74 31) rotate(-27)',
        oval(17,2.6,18,2.9,shadow,'none',0,.27)+
        path('M0 0L6-2L8 0L6 2Z',gold,ink,1.05)+line('M1 0H4',ink,.63)+
        rect(6,-2.2,27,4.4,2,M,ink,1.3)+rect(23,-2.8,12,5.6,2,dark(m,.3),ink,1.12)+
        line('M9-1H19M26-.9H32',glint,.91)+line('M22-2V2M8-2V2',brass,1.5));
  });
  const tea=item('Evening tea',70,75,'#508897','#df9c66',p=>{
    const {M,m,a,A,round,grad}=p;
    return ground(35,70,31,4)+oval(35,65,32,7,A,ink)+oval(35,63.5,31,6,light(a,.27),ink,1.5)+oval(35,63,23,4,dark(a,.25))+
      path('M48 37C74 29 71 58 49 57L49 51C63 51 65 37 49 43Z',M)+
      path('M10 35Q10 59 23 63Q32 67 43 63Q54 56 54 35Z',round(m))+
      line('M14 46Q15 54 20 57',glint,2.1,.6)+
      oval(32,35,22,6.6,light(a,.65),ink)+oval(32,36,18.6,4.4,grad(['#4f2733','#9e4733','#df884b']))+
      line('M18 36Q20 34 27 34',glint,1.3,.67)+
      line('M17 29C8 19 32 19 22 9M34 28C20 16 49 17 35 3M43 28C40 22 53 19 48 13','#ffefd8',2,.64)+
      pose(32,53,0,.65,flat('M3-10A10 10 0 1 0 10 5A9 9 0 0 1 3-10',light(a,.55))+spark(8,-4,5))+spark(43,55,2.3);
  });
  const books=item('Bedside books',112,67,'#4f8087','#bc6058',p=>{
    const {M,A,grad,gold}=p;
    function book(x,y,w,h,c,spine){
      const page=grad(['#ba865e','#fbe1ad','#c29172'],'x');
      return group(`translate(${x} ${y})`,
        rect(0,0,w,h,3.5,c)+
        (spine?line(`M9 1V${h-1}M13 1V${h-1}M${w-13} 1V${h-1}M${w-9} 1V${h-1}`,brass,1.5)+
          line(`M19 ${h*.5}h${w*.5-26}M${w*.5+7} ${h*.5}h${w*.5-26}`,glint,1,.8)+spark(w*.5,h*.5,h*.36):
          rect(9,3,w-8,h-6,2,page,ink,1.45)+
          line(`M12 7h${w-13}M22 ${h-6}h${w-23}M12 ${h-5}h6`,'#895141',.75,.68)+
          path(`M${w-27} ${h*.48}h9l-1 15-4-4-4 4Z`,M,ink,1.3))+
        line(`M5 3H${w*.44}`,glint,1.3,.5));
    }
    return ground(56,62,54,4)+book(3,42,103,20,M,true)+book(12,24,96,18,gold,false)+
      group('rotate(-3 46 16)',book(6,6,88,18,A,true));
  });
  const jar=item('Wishing stars',63,76,'#7fc4cc','#e7a95b',p=>{
    const {a,m,M,A,gold,coat,round}=p;
    const shape='M14 15H49V24Q59 29 59 37V63Q59 73 31 73Q4 73 4 63V37Q4 28 14 24Z';
    function star(x,y,r,s,c){
      return pose(x,y,r,s,path('M0-10L4-5L10-3L7 3L6 9L0 7L-7 9L-7 2L-10-3L-4-4Z',c,ink,1.25)+
        flat('M0 0L-4-4L-10-3L-7 2L-7 9L0 7L6 9L7 3L10-3Z',ink,.23)+
        line('M-8-3L0 0L0-8M0 0L5 7',glint,1.05,.74));
    }
    return ground(32,71,29,4)+path(shape,dark(m,.51))+
      line('M8 40V60Q9 70 32 69Q54 69 55 61V38Q54 30 46 27',light(m),3,.37)+
      map([[14,59,5,.84,1],[29,61,18,.95,0],[47,60,-23,.82,2],[22,49,16,.87,2],[41,49,-9,1,0],[49,40,24,.68,1],[14,44,-8,.68,0],[31,37,-23,.9,1],[23,31,14,.64,0]],(x,y,r,s,i)=>star(x,y,r,s,[A,coat('#ed8c8c'),M][i]))+
      path(shape,light(m,.2),ink,1.8,.16)+
      line('M10 51V37Q10 32 16 29M10 55V59M50 66L45 67M54 39V56',glint,2.8,.68)+
      path('M13 6Q14 2 31 2Q49 2 50 6L48 17H15Z',round(a))+
      oval(31.5,6,18,3,light(a,.32),ink,1.45)+rect(9,14,45,7,3,M)+
      line('M14 24L48 22M14 22L48 25',brass,1.6)+dot(39,24,2.8,gold,ink,1.1)+spark(42,33,4.3)+spark(20,55,3);
  });
  const radio=item('Vintage radio',112,85,'#a95543','#deb765',p=>{
    const {m,a,M,A,gold,grad,round,lit}=p;
    return ground(56,80,54,4)+rect(14,72,13,8,2,ink)+rect(84,72,13,8,2,ink)+
      path('M29 21V11Q29 4 37 4H74Q83 4 83 11V21H77V13Q77 10 73 10H39Q35 10 35 13V21Z',round(m))+
      rect(22,15,18,7,2,gold)+rect(72,15,18,7,2,gold)+
      rect(3,19,106,58,10,M,ink,2.4)+
      line('M7 35V29Q7 23 14 23H72M15 72H34',glint,1.6,.47)+
      rect(10,27,54,42,6,dark(m,.7))+
      each(10,i=>line(`M${15+i*4.65} 31v34`,a,.82,.67))+
      each(6,i=>rect(12,30+i*6.5,50,3.3,1.4,round(a),ink,.72))+
      rect(68,27,35,19,3,gold)+rect(71,30,29,13,2,lit?light(a,.65):dark(a,.3),ink,1.35)+
      each(9,i=>line(`M${73+i*3.1} 33v${i%2===0?4:2}`,ink,.84))+
      line('M73 40H98',ink,.8)+line('M89 32V42','#b63543',1.65)+
      map([[76,59,-35],[95,59,25]],(x,y,a)=>pose(x,y,a,1,dot(0,1,8,ink)+dot(0,0,7,A,ink,1.4)+dot(0,0,4.6,dark(m,.44))+line('M0-2V-5',glint,1.5)))+
      dot(86,69,1.5,lit?'#ffcd73':ink);
  });
  const globe=item('World globe',100,118,'#387996','#d4a760',p=>{
    const {m,a,M,A,gold,grad,round,coat}=p;
    const sea=coat(m,'r');
    return ground(51,113,39,4)+oval(50,110,31,5,round(a),ink)+
      path('M26 108Q46 105 46 89L55 89Q55 104 74 108Q49 115 26 108Z',round(a))+
      oval(50,97,9,3,A,ink,1.5)+
      line('M68 7Q104 30 91 63Q79 97 44 91Q31 90 24 83',ink,6)+line('M68 7Q104 30 91 63Q79 97 44 91Q31 90 24 83',a,3.1)+
      line('M22 87L69 5',ink,6)+line('M22 87L69 5',brass,3.2)+
      dot(45.5,46,40,sea,ink,2.3)+
      group('translate(45.5 46) rotate(26)',
        oval(0,0,40,13,'none',light(m,.58),1.05,.48)+
        oval(0,0,17,40,'none',light(m,.6),1.1,.48)+
        line('M-39 0H39M0-39V39M-33-21Q0-8 33-21M-33 21Q0 33 33 21',light(m,.65),1,.48))+
      path('M10 33L16 23L23 19L29 20L31 16L38 15L46 20L41 24L34 24L31 30L39 34L32 36L29 42L23 41L26 48L19 44L16 35Z M26 48L33 44L40 50L46 53L41 62L36 64L31 73L28 69L30 62L25 55Z M52 38L60 37L69 40L72 46L78 45L70 54L66 63L60 68L57 61L58 54L53 48L47 49L46 42Z M47 32L54 28L54 23L59 21L65 25L68 21L74 24L79 36L71 38L64 33L61 37L55 32L50 36Z',A,dark(a,.65),1.16)+
      line('M12 36Q17 15 41 11M9 44V48',glint,2.5,.55)+
      line('M21 75Q49 94 72 70Q83 58 82 43',ink,4.5,.28)+
      dot(69,5,3.1,gold,ink,1.3)+dot(22,87,3.5,gold,ink,1.3);
  });
  const record=item('Turntable',158,92,'#a75c48','#6fabb0',p=>{
    const {m,a,M,A,grad,round,gold}=p;
    return ground(80,87,75,4)+rect(14,80,16,8,2,ink)+rect(128,80,16,8,2,ink)+
      rect(15,3,128,48,6,M,ink,2.5)+rect(21,9,116,36,3,dark(m,.47),ink)+
      rect(25,12,108,30,3,A,ink,1.2)+
      line('M32 17H126V37H32Z',glint,1.15,.64)+
      line('M43 27H63M95 27H115',glint,1.3)+
      group('translate(79 27)',each(11,i=>line(`M${(i-5)*2.4} ${-1-(i%3)*1.6}v${2+(i%3)*3.2}`,glint,1.25)))+
      rect(32,43,14,7,2,gold)+rect(112,43,14,7,2,gold)+
      rect(3,63,152,20,5,round(m),ink,2.3)+
      path('M5 68L15 48Q16 46 20 46H138Q142 46 143 49L154 68Z',M)+
      rect(5,68,148,5,1,dark(m,.4),ink,1.1)+
      oval(63,58,48,10,'#151121',ink,1.6)+oval(63,56.3,46,9.6,'#342d46',ink,1.6)+
      each(4,i=>oval(63,56.3,20+6*i,4.5+1.28*i,'none','#766b85',.84,.73))+
      flat('M22 52Q25 50 44 48L63 56L100 62L84 65L63 56Z','#aaaacf',.39)+
      oval(63,56,13,3.5,A,ink,1.1)+dot(63,55.5,1.55,glint,ink,.84)+
      oval(121,53,7,3.8,gold,ink,1.4)+
      line('M121 52L117 59L98 62',ink,4.7)+line('M121 52L117 59L98 62',glint,2.35)+
      group('rotate(-12 95 62)',rect(90,60,11,4.4,1,A,ink,1.4))+
      oval(132,62,6,3,gold,ink,1.4)+rect(68,72,21,8,1.8,gold,ink,1.45)+rect(73,74,11,3,1,ink,'none')+
      line('M10 77H39M9 72V78M148 72V78',brass,1.7);
  });
  const telescope=item('Telescope',155,219,'#43537b','#d7a352',p=>{
    const {m,a,M,A,round,gold,grad}=p;
    const leg=(x,y,ang,h)=>pose(x,y,ang,1,
      path(`M-6 0H6L3 ${h}H-3Z`,round(m),ink,2)+
      rect(-6,8,12,10,1.5,A)+rect(-5,h*.58,10,8,1.5,A)+rect(-4,h-9,8,10,2.4,A)+
      line(`M-2 22V${h*.52}M-1 ${h*.68}V${h-14}`,glint,1.4,.47));
    const tube=grad([dark(m,.15),light(m,.44),m,dark(m,.57),dark(m,.28)],'y');
    const trim=grad([light(a,.29),light(a,.61),a,dark(a,.51)],'y');
    return ground(77,212,69,6)+leg(77,89,-1,108)+
      line('M42 159L79 148L111 159M42 159H111',ink,5)+line('M42 159L79 148L111 159M42 159H111',a,2.35)+
      leg(73,86,23,137)+leg(81,86,-23,137)+
      rect(69,53,16,41,3,round(a))+rect(60,82,34,11,4,A)+
      line('M82 72L119 96',ink,6)+line('M82 72L119 96',a,3)+
      group('rotate(31 119 96)',rect(109,92,27,9,4,M))+
      group('translate(77 56) rotate(29)',
        rect(38,-7,37,14,3,trim)+rect(65,-9,13,18,3,tube)+
        rect(-71,-16,115,32,5,tube,ink,2.4)+
        line('M-56-10H32',glint,2.75,.49)+
        rect(-75,-20,18,40,4,trim,ink,2.3)+oval(-74,0,5,18,'#292345',ink,2)+
        oval(-75,-3,1.9,9,light(m,.35))+
        rect(-47,-17,5,34,1,trim,ink,1.3)+rect(33,-17,10,34,2,trim)+
        rect(-6,-17,14,34,2,trim)+
        rect(-28,-24,6,9,1,A,ink,1.3)+rect(-2,-24,6,9,1,A,ink,1.3)+
        rect(-37,-32,51,10,3,tube)+rect(-38,-33,8,12,1.4,trim,ink,1.6)+rect(9,-32,8,10,2,trim,ink,1.6)+
        spark(-29,0,7,light(a,.5))+spark(-18,-4,3,brass))+
      dot(77,61,12,A,ink,2.4)+dot(77,61,7,M,ink)+dot(77,61,3,brass)+
      dot(64,88,1.6,glint)+dot(89,88,1.6,glint);
  });
  const clock=item('Mantel clock',83,74,'#834843','#e6ad64',p=>{
    const {m,a,M,A,grad,round,lit}=p;
    return ground(42,70,39,3.5)+rect(10,63,11,8,2,A)+rect(62,63,11,8,2,A)+
      path('M7 60Q11 54 11 33A30.5 30.5 0 0 1 72 33Q72 54 76 60Z',M,ink,2.3)+
      line('M15 41V31Q16 12 34 8',glint,1.75,.6)+
      rect(4,58,75,9,3,round(m))+line('M9 61H74',a,1.6)+
      dot(41.5,33,25.8,A,ink,1.7)+dot(41.5,33,22.5,grad([light(a,.89),light(a,.73),light(a,.41)],'r'),ink,1.7)+
      group('translate(41.5 33)',
        each(12,i=>group('rotate('+(i*30)+')',line(i%3===0?'M0-20V-16':'M0-20V-18',dark(m,.65),i%3===0?2:1.3)))+
        line('M-9-6L0 0L13-8',ink,2.4)+line('M-3 6L7-14','#bc6141',1.12)+dot(0,0,2.5,A,ink,1.2))+
      spark(14,53,3.9)+spark(69,53,3.9);
  });
  Object.assign(window.duskPieces ||= {}, {
    monstera,ivy,succulent,bouquet,cactus,bonsai,notebook,tea,books,jar,radio,globe,record,telescope,clock
  });
})();
