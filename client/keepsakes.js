/* Eight commemorative miniature sculptures for Dusk. */
(() => {
  const ink='#34233e', gold='#ffda87', ice='#fff9e1';
  const p=(d,f,c=ink,w=2,a=1)=>'<path d="'+d+'" fill="'+f+'" stroke="'+c+'" stroke-width="'+w+'" opacity="'+a+'"/>';
  const f=(d,c,a=1)=>p(d,c,'none',0,a);
  const l=(d,c,w=1.6,a=1)=>p(d,'none',c,w,a);
  const e=(x,y,r,s,c,b='none',w=2,a=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+r+'" ry="'+s+'" fill="'+c+'" stroke="'+b+'" stroke-width="'+w+'" opacity="'+a+'"/>';
  const g=(t,art)=>'<g transform="'+t+'">'+art+'</g>';
  const at=(x,y,s,art)=>g('translate('+x+' '+y+') scale('+s+')',art);
  const turn=(deg,x,y,art)=>g('rotate('+deg+' '+x+' '+y+')',art);
  const times=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const each=(list,fn)=>list.map(v=>fn(...v)).join('');
  const twinkle=(x,y,r,c=ice)=>at(x,y,r/9,f('M0-9Q1-2 6 0Q1 1 0 9Q-1 1-6 0Q-1-1 0-9Z',c));
  const dot=(x,y,r,c=gold)=>e(x,y,r,r,c);
  const shade=(base,t)=>{
    let hex=base.substring(1);
    if(hex.length===3) hex=[...hex].map(c=>c+c).join('');
    return '#'+(t>0?[255,245,209]:[27,18,54]).map((v,i)=>{
      const channel=parseInt(hex.substring(i*2,i*2+2),16);
      return Math.round(channel+(v-channel)*Math.abs(t)).toString(16).padStart(2,'0');
    }).join('');
  };
  const sculpt=(name,unlock,colors,illustrate)=>({name,unlock,colors,w:90,h:110,category:'Keepsakes',draw(main,accent,id,lit){
    const defs=[];
    function grad(stops,mode='down'){
      const ref=id+'-k'+defs.length;
      const tag=mode==='glow'?'radialGradient':'linearGradient';
      const attrs=mode==='glow'?'cx=".5" cy=".5" r=".5"':mode==='across'?'x1="0" y1=".1" x2="1" y2=".25"':'x1=".1" y1="0" x2=".55" y2="1"';
      defs.push('<'+tag+' id="'+ref+'" '+attrs+'>'+stops.map((v,i)=>{
        const [hex,alpha=1,pos=i/(stops.length-1)]=Array.isArray(v)?v:[v];
        return '<stop offset="'+pos+'" stop-color="'+hex+'" stop-opacity="'+alpha+'"/>';
      }).join('')+'</'+tag+'>');
      return 'url(#'+ref+')';
    }
    const enamel=c=>{
      const hi=shade(c,.68), soft=shade(c,.32), deep=shade(c,-.46), low=shade(c,-.22);
      return {c,hi,soft,deep,low,body:grad([hi,[soft,1,.17],c,deep]),rim:grad([low,hi,c,deep],'across')};
    };
    const m=enamel(main||colors[0]), a=enamel(accent||colors[1]);
    const brass=grad(['#fff7bd','#ffd179','#c3794b']);
    const wood=grad(['#642e3b','#bd724d','#814544','#492a3a'],'across');
    const ground=grad([[ink,.82],[ink,.51],[ink,0]],'glow');
    const glass=grad([['#ebfbff',.49],['#a7d9ed',.14],['#564f83',.29],['#c3e7ff',.53]],'across');
    const light=grad([['#ffe99c',.86],['#ffbe63',.3],['#f19d73',0]],'glow');
    const gleam=(x,y,r)=>e(x,y,4*r,4*r,light)+twinkle(x,y,r);
    const leaf=(x,y,angle,size,mat=a)=>at(x,y,size,turn(angle,0,0,
      p('M0 0Q-14-11 1-25Q12-12 0 0Z',mat.body,ink,1.65)+l('M0-2L0-18',mat.hi,1.6,.87)));
    const orb=e(45,46,40,40,glass,ink,2.5)+e(45,46,37.5,37.5,'none','#c3ebff',1.2,.7);
    const glint=l('M13 42Q15 24 32 16',ice,4,.8)+e(39,13,3.3,2.1,ice,'none',0,.74)+l('M74 65Q80 56 80 48','#e2f7ff',2.5,.76);
    const base=e(45,103,44,7,ground)+
      p('M12 88Q15 78 45 78Q76 78 78 88L81 98Q81 105 45 105Q9 105 9 98Z',wood,ink,2.3)+
      p('M12 91Q43 99 78 91L80 98Q43 107 10 98Z',a.rim,ink,1.6)+
      e(45,86,36,7.5,brass,ink,2.1)+e(45,85,31,5.4,wood,ink,1.3)+
      l('M15 94Q27 97 35 97',a.hi,1.7)+
      e(45,98,7,5.7,brass,ink,1.4)+twinkle(45,98,4.6,ink)+dot(32,98,1.3)+dot(58,98,1.3);
    const art=illustrate({m,a,brass,wood,glass,light,gleam,leaf,orb,glint,grad,lit});
    return '<defs>'+defs.join('')+'</defs><g stroke-linecap="round" stroke-linejoin="round">'+base+art+'</g>';
  }});

  const bloom=sculpt('Glass garden',1,['#f77983','#5aab86'],({m,a,glass,brass,gleam,leaf})=>
    e(45,9,5.5,6.2,brass,ink,2)+
    p('M14 84V45C14 0 76 0 76 45V84Q45 94 14 84Z',glass,ink,2.3)+
    l('M16 79V47C16 3 74 3 74 47V79','#e1f7ff',1.22,.73)+
    e(45,84,27,5,a.body,ink,1.6)+
    l('M43 83Q53 68 42 44',a.deep,4.1)+l('M42 82Q52 68 42 44',a.soft,1.8)+
    leaf(47,70,49,.93)+leaf(46,76,-57,1.02)+leaf(37,84,-71,.7)+leaf(51,85,63,.69)+
    at(43,43,1,times(7,i=>turn(i*360/7,0,0,
      p('M0 1Q-12-9-6-17Q0-23 6-17Q12-9 0 1Z',m.body,m.deep,1.4)+
      l('M0-3L-2-12',m.hi,1.35,.68)))+
      e(0,0,8,8,brass,ink,1.7)+dot(-2,-2,2.6,ice))+
    gleam(62,29,4.3)+gleam(27,56,3.2)+dot(60,49,1.5)+
    l('M20 44Q21 30 30 24',ice,3.4,.83)+l('M20 52V57',ice,3,.8)+l('M70 63V77','#e4fbff',2.4,.72));
  const boat=sculpt('Paper sailboat',3,['#ee9052','#458aab'],({m,a,gleam,brass})=>
    gleam(19,31,5.8)+gleam(72,39,4.3)+dot(29,20,1.7)+dot(62,29,1.5)+
    p('M13 78Q25 68 37 75Q52 82 67 74Q82 71 76 84Q52 92 14 85Z',a.body)+
    l('M45 61V8',ink,3.8)+l('M44.5 53V9',brass,1.9)+
    p('M46 9Q52 6 59 10Q64 13 70 9Q65 21 57 19Q49 15 46 20Z',m.body,ink,1.9)+
    p('M40 24L10 58L40 54Z',m.body)+p('M40 24L34 53L10 58Z',m.hi,m.deep,1.3)+
    p('M49 24Q72 37 77 51L49 57Z',m.body)+p('M49 24L58 50L77 51Z',m.hi,m.deep,1.3)+
    p('M4 55L45 65L86 55L66 78H23Z',m.body,ink,2.4)+p('M4 55L45 65L23 78Z',m.hi,m.deep,1.3)+
    p('M86 55L45 65L66 78Z',m.low,m.deep,1.4)+l('M11 60L44 69L76 61',m.hi,1.5)+
    p('M12 82Q9 73 19 71Q26 70 31 77Q38 82 46 74Q53 66 61 74Q68 79 79 71Q82 81 73 84Q43 93 12 82Z',a.body,ink,2.1)+
    l('M17 77Q20 74 25 78Q35 86 45 79Q52 73 57 76Q63 83 73 80',a.hi,2));
  const luna=sculpt('Moon mobile',5,['#f8be59','#8985d4'],({m,a,light,brass,gleam})=>
    e(45,44,44,44,light,'none',0,.57)+
    p('M19 83Q20 74 40 75Q48 77 58 75Q68 75 72 83Q48 92 19 83Z',a.body)+
    p('M52 5C31 16 27 44 47 55Q64 63 79 46Q76 74 49 79C17 83-2 42 16 20Q29 3 52 5Z',m.body,ink,2.5)+
    l('M14 42Q12 19 38 10M15 49L17 54',m.hi,2.6)+
    l('M21 61Q47 92 73 59',m.deep,1.8,.59)+
    l('M46 9V27M35 31V47M68 57V73',brass,1.65)+
    at(46,31,1,p('M0-12L3-5L11-5L6 2L7 10L0 6L-8 10L-6 2L-11-5L-3-5Z',a.body,ink,1.7)+
      twinkle(-1,-1,5.3,a.hi))+
    e(35,47,3.4,3.4,a.body,ink,1)+e(68,73,4,4,a.body,ink,1.4)+
    gleam(62,19,5.2)+gleam(71,35,4.1)+twinkle(24,43,5.5,m.hi)+dot(28,55,1.7,ice)+dot(25,31,1.4,ice));
  const pine=sculpt('Pine snow globe',7,['#519b84','#6393c0'],({m,a,brass,orb,glint,gleam})=>
    orb+e(45,46,36,36,a.deep,'none',0,.57)+
    p('M12 55Q24 45 38 60Q53 68 73 52Q85 57 65 76Q30 95 12 55Z',a.body,ink,1.6)+
    p('M16 63Q25 56 44 65Q54 69 73 59Q76 69 57 81Q35 89 16 63Z',ice,a.deep,1.55)+
    p('M40 55H50V73Q45 76 40 73Z',brass,ink,1.7)+
    each([[45,64,1],[45,52,.8],[45,40,.58]],(x,y,s)=>at(x,y,s,
      p('M0-29Q12-9 23-3Q16 3 10 3Q5 7 0 4Q-6 8-11 3Q-20 2-23-3Q-12-9 0-29Z',m.body,ink,2.3)+
      f('M0-28Q7-16 16-8Q10-6 4-10Q0-6-5-9Q-9-6-15-9Q-6-16 0-28',ice)))+
    twinkle(45,21,7,gold)+each([[30,39],[64,35],[26,52],[59,25],[70,48],[54,58],[35,60],[23,45],[56,77],[22,34]],(x,y)=>dot(x,y,1.75,ice))+
    gleam(62,43,3.7)+glint);
  const shroom=sculpt('Woodland mushrooms',10,['#d45248','#79a161'],({m,a,leaf,gleam})=>{
    const mushroom=(x,y,s,angle)=>at(x,y,s,turn(angle,0,0,
      p('M-6-37C-2-22-20-9-9-3Q-2 1 9-3C16-10 3-23 6-37Z','#efcc9e',ink,2.4)+
      l('M-4-8Q-2-21 0-29',ice,2.5,.8)+
      e(0,-36,25,6,'#eeaf82',ink,1.8)+
      l('M-20-35l12-2M-13-32l7-3M11-32l-5-3M20-35l-13-2','#86465b',1.4)+
      p('M-27-36C-29-45-14-67-2-67Q13-68 27-43Q32-35 24-35Q0-40-24-34Z',m.body,ink,2.5)+
      each([[-17,-43,4.7],[-5,-57,5],[11,-50,4.5],[18,-42,2.5],[-3,-45,2.6]],(u,v,r)=>e(u,v,r,r*.84,ice))+
      l('M-19-50Q-14-59-5-63',m.hi,2.3)));
    return e(45,83,32,6,a.body,ink,1.8)+leaf(26,81,-29,1.3)+leaf(62,77,19,1.58)+leaf(60,85,62,1.1)+
      mushroom(41,84,1,-9)+mushroom(58,87,.67,15)+
      leaf(32,85,-57,.94)+leaf(56,86,55,.76)+leaf(42,87,10,.67)+
      gleam(63,21,6.4)+gleam(17,47,3.8)+dot(72,30,1.7)+dot(49,14,1.6);
  });
  const wish=sculpt('Wish upon a star',14,['#ffbe50','#9d7bc2'],({m,a,gleam,light})=>
    e(45,43,45,43,light,'none',0,.83)+
    p('M51 37Q77 53 77 81L23 80Q49 67 51 37Z',a.body)+
    l('M56 46Q59 65 43 80M62 51Q72 65 66 77',a.hi,2.8)+
    p('M13 79Q10 69 22 69Q24 53 38 62Q48 60 51 72Q60 64 65 72Q78 68 78 81Q60 92 27 86Q11 86 13 79Z',a.body,ink,2.3)+
    l('M16 79Q15 71 25 73Q24 62 34 64M54 75Q60 70 63 76',a.hi,2.2)+
    at(40,36,1,turn(-11,0,0,
      p('M0-30Q2-31 4-26L11-13L28-10Q34-9 29-4L17 8L19 25Q20 31 15 28L0 20L-16 28Q-21 30-20 24L-17 8L-30-5Q-34-9-27-10L-10-13L-3-28Q-2-31 0-30Z',m.body,ink,2.4)+
      f('M0 1L0-27L-9-11ZM0 1L-27-7L-15 8ZM0 1L-17 26L0 17ZM0 1L17 26L15 7ZM0 1L28-8L10-11Z',m.hi,.81)+
      twinkle(0,0,10,ice)))+
    gleam(72,16,5.5)+gleam(16,19,3.6)+gleam(73,51,4.6)+dot(68,27,1.5));
  const stone=sculpt('Crystal cluster',21,['#9574d3','#54b5c4'],({m,a,gleam,brass})=>{
    const crystal=(x,y,angle,s,mat)=>at(x,y,s,turn(angle,0,0,
      p('M-13-7L-13-58L1-79L14-58L14-6L0 0Z',mat.body,ink,2.7)+
      f('M-12-57L1-76L-4-51Z',mat.hi)+
      f('M-12-56L-4-51L-5-6L-12-10Z',mat.soft)+
      f('M1-75L13-58L7-51L-3-51Z',mat.c)+
      f('M13-57L7-50L5-5L12-8Z',mat.deep,.81)+
      f('M-1-66L4-54L-2-54Z',ice,.73)+l('M-3-47V-16M-9-51V-34',mat.hi,1.8,.82)+
      l('M7-49L6-9',mat.low,1.25)+twinkle(0,-35,6,ice)));
    return p('M13 84L22 70H65L77 84Q49 94 13 84Z',m.deep,ink,2)+
      crystal(41,84,-6,1,m)+crystal(34,83,-30,.65,a)+crystal(56,83,24,.77,m)+
      crystal(45,86,13,.5,a)+
      each([[24,81,9],[36,84,6],[57,83,8],[69,80,6]],(x,y,s)=>e(x,y,s,s*.73,brass,ink,1.7))+
      gleam(59,19,6)+gleam(16,28,4.6)+dot(72,38,1.7)+dot(47,14,1.5);
  });
  const sun=sculpt('Golden sunrise',30,['#ffac45','#549aa7'],({m,a,brass,gleam})=>
    p('M12 83L5 49Q44 35 85 49L78 83Q44 92 12 83Z',a.body,ink,2.2)+
    times(9,i=>turn((i-4)*20,45,50,p('M39 29L45 6L51 29Z',i%2?brass:m.body,ink,1.8)))+
    e(45,50,26,26,m.body,ink,2.2)+e(45,50,21,21,'none',m.hi,1.9)+
    f('M25 48Q28 33 44 31Q36 38 35 47Z',m.hi,.76)+
    p('M6 49Q14 40 22 47Q32 54 43 46Q53 40 63 47Q73 53 84 44L79 70H10Z',a.body,ink,2.2)+
    p('M8 61Q16 53 26 60Q38 66 49 60Q61 54 70 60Q77 63 81 60L78 77H12Z',a.body,ink,2)+
    p('M12 74Q21 66 32 73Q45 78 52 73Q63 65 78 74V84Q42 91 12 84Z',a.body,ink,2)+
    l('M13 49Q21 47 27 53M55 48Q59 48 63 51M16 62Q20 60 27 65M38 68Q44 68 53 63M27 76Q42 85 56 77',a.hi,2.2)+
    gleam(16,20,5.3)+gleam(73,18,5)+twinkle(44,54,4.2,ice));
  Object.assign(window.duskPieces ||= {},{bloom,boat,luna,pine,shroom,wish,stone,sun});
})();
