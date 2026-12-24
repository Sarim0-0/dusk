/* Dusk companion rig. The origin is the upper left of a 180 × 145 portrait.
   Each part has its own local pivot, so joints can move independently. */
(() => {
  'use strict';
  let serial=0;
  const mix=(a,b,t)=>{
    let result='#';
    for(let i=1;i<7;i+=2){
      const x=parseInt(a.slice(i,i+2),16),y=parseInt(b.slice(i,i+2),16);
      result+=Math.round(x*(1-t)+y*t).toString(16).padStart(2,'0');
    }
    return result;
  };
  const pale=(c,n=.4)=>mix(c,'#fff3d8',n);
  const dusk=(c,n=.45)=>mix(c,'#1f102d',n);
  const path=(d,c,s='none',w=1.6,a=1)=>`<path d="${d}" fill="${c}" stroke="${s}" stroke-width="${w}" opacity="${a}"/>`;
  const line=(d,c,w=1.5,a=1)=>path(d,'none',c,w,a);
  const oval=(x,y,w,h,c,a=1,s='none',sw=1.5)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="${c}" opacity="${a}" stroke="${s}" stroke-width="${sw}"/>`;
  const g=(t,art)=>`<g transform="${t}">${art}</g>`;
  const at=(x,y,art)=>g(`translate(${x} ${y})`,art);
  const joint=(name,art)=>`<g class="dc-${name}">${art}</g>`;
  const both=fn=>[-1,1].map(fn).join('');
  const heart=(x,y,s,c,stroke='none')=>g(`translate(${x} ${y}) scale(${s})`,
    path('M0-3C-6-13-17-2 0 9C17-2 6-13 0-3Z',c,stroke,1.3));
  const star=(x,y,s,c,stroke='none')=>g(`translate(${x} ${y}) scale(${s})`,
    path('M0-9L3-3L9-2L5 2L6 8L0 5L-6 8L-5 2L-9-2L-3-3Z',c,stroke,1.2));
  const color=(v,d)=>/^#[\da-f]{6}$/i.test(v)?v:d;
  const size=(v,lo=75,hi=125)=>Math.min(hi,Math.max(lo,+v||100))/100;
  const poses=['idle','sit','walk','run','jump','sleep','love','play','eat'];
  window.duskCritter=function(p={},pose='idle'){
    if(!poses.includes(pose))pose='idle';
    const id='dc'+(++serial)+'-';
    const defs=[];
    function pigment(k,colors,cx=.36,cy=.18,r=.86){
      defs.push(`<radialGradient id="${id+k}" cx="${cx}" cy="${cy}" r="${r}">${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</radialGradient>`);
      return `url(#${id+k})`;
    }
    const cat=p.animal==='cat',panda=p.animal==='panda',bear=p.animal==='bear',rabbit=p.animal==='rabbit',dog=p.animal==='dog';
    const fox=!(cat||panda||bear||rabbit||dog);
    const sleep=pose==='sleep',love=pose==='love',play=pose==='play',jump=pose==='jump',eat=pose==='eat',running=pose==='run',moving=running||pose==='walk';
    const sitting=love||pose==='sit'||pose==='idle',low=play||eat;
    const main=color(p.fur,'#e88a4a'),cream=color(p.bib,'#ffeed3'),spot=color(p.mark,'#843e36');
    const accent=color(p.accent,'#3a9891'),jewel=color(p.metal,'#f8bb5d'),hat=color(p.hatColor,'#cb586e');
    const ear=color(p.ear,'#fc9c8b'),left=color(p.eyes,'#a9653f'),right=color(p.eye2,left);
    const ink=dusk(main,.74),fine=dusk(cream,.39),black='#251725',ivory='#fff5dc';
    const shade=dusk(main,.32),sun=pale(main,.58),outline=dusk(spot,.61);
    const coat=pigment('coat',[sun,main,shade,dusk(main,.58)],.43,.14,1.04);
    const face=pigment('face',[pale(main,.46),main,shade],.43,.25,.78);
    const patch=pigment('mark',[pale(spot,.27),spot,dusk(spot,.32)]);
    const bib=pigment('bib',[pale(cream,.72),cream,dusk(cream,.27)],.46,.12,1);
    const velvet=pigment('inner',[dusk(ear,.35),ear,pale(ear,.35)],.5,.14,.9);
    const warm=pigment('cheek',['#ff706c','#ff807300'],.5,.5,.5);
    const metal=pigment('metal',[pale(jewel,.92),jewel,dusk(jewel,.46)],.31,.18,.84);
    const fabric=pigment('fabric',[pale(accent,.45),accent,dusk(accent,.47)]);
    const satin=pigment('satin',[pale(hat,.61),hat,dusk(hat,.38)]);
    const seam=dusk(accent,.65),hem=dusk(hat,.65),gold=dusk(jewel,.61);
    const shadow=pigment('shadow',['#100919ad','#190f25a3','#190d2400'],.5,.5,.5);
    const stripes=p.pattern==='stripe',tux=p.pattern==='tuxedo';
    const glow=(x,y,n=1)=>g(`translate(${x} ${y}) scale(${n})`,path('M0-6Q1-1 5 0Q1 1 0 6Q-1 1-5 0Q-1-1 0-6',ivory));

    function tail(){
      let art='';
      if(bear||panda||rabbit){
        art=path('M1-9Q-6-19-14-14Q-23-15-24-6Q-30 1-23 8Q-20 17-11 14Q-2 16 3 6Z',panda?patch:rabbit?bib:coat,ink)+
          line('M-22-4Q-23-12-15-11Q-10-16-4-11',ivory,2,.54);
      }else if(cat){
        art=path('M6 7C-20 16-35-2-31-22C-30-33-18-44-27-53C-34-63-20-71-14-60C0-38-28-26-17-11Q-12-4 3-8Z',coat,ink,1.8)+
          path('M-28-54Q-34-65-23-65Q-14-64-12-52L-18-54L-19-49L-23-53L-25-49Z',stripes?patch:bib)+
          (stripes?path('M-18-43L-12-41L-15-34L-22-38ZM-26-32L-18-28L-20-21L-30-24ZM-31-18L-20-16L-19-11L-30-11Z',patch):'')+
          line('M-27-58Q-28-64-22-63M-24-31Q-35-14-23-2',sun,1.9);
      }else if(dog){
        art=path('M5 12C-21 22-46-4-35-23Q-30-35-18-35Q-19-38-22-39Q-1-39-1-22Q4-8-9-6Q-19-7-16-17Q-24-18-21-9Q-14 1 2-6Z',coat,ink,1.8)+
          path('M-31-27Q-26-34-16-34L-18-38Q0-36-2-21Q2-8-9-7Q-16-8-15-17Q-24-19-24-12L-27-18L-31-14L-29-22L-34-20Z',bib)+
          line('M-28-27Q-16-40-7-29',ivory,1.8,.8);
      }else{
        art=path('M8 14Q-25 24-34-4L-36 0Q-45-15-39-38Q-37-47-41-52Q-16-44-9-27L-10-31Q1-24 2-10L8-13Q12-4 8 14Z',coat,ink,1.8)+
          path('M-39-50Q-36-44-39-34Q-42-26-40-17L-34-22L-32-13L-27-19L-21-11L-20-21L-12-17L-16-27L-10-25Q-16-40-39-50Z',bib)+
          line('M-35-46Q-18-38-14-29M-37-30L-37-23',ivory,2,.8)+line('M-28-8L-24-3M-27-2L-23 2',sun,1.5,.53);
      }
      const anchor=sitting?[59,111]:jump?[56,75]:[57,91];
      const angle=sitting?-11:jump?-8:play?13:0;
      return at(...anchor,joint('tail',g(`rotate(${angle}) scale(${size(p.tailSize)*.89})`,art)));
    }
    function earArt(side){
      let art='';
      if(bear||panda)art=oval(1,-6,13,14,panda?patch:coat,1,ink,1.9)+oval(1,-5,8,9,velvet)+line('M-9-12Q-3-22 6-17',ivory,1.6,.52);
      else if(dog)art=path('M-10 2Q-4-15 9-10Q18-8 21 5Q28 30 19 34Q9 41 4 28Q0 21-10 2Z',patch,outline,1.7)+
        line('M-3-4Q13-18 18 5M21 14L21 19',pale(spot),2,.68)+line('M8 20Q9 29 16 31',outline,1.5,.44);
      else if(rabbit)art=path('M-11 3C-14-11-15-43-2-45C10-48 14-23 7 2Z',coat,ink,1.8)+
        path('M-7-2Q-11-38-2-39Q5-42 4-21L2-2Z',velvet)+line('M-10-28Q-6-48 1-42',sun,2.2,.92);
      else if(cat)art=path('M-15-2Q-5-16 11-22Q18-25 14 10Z',face,ink,1.7)+path('M-7-4L10-17L10 4Z',velvet)+
        line('M1-14L10-19M7-4L12-5M6 0L12 0',sun,1.5);
      else art=path('M-16-2Q-7-23 8-32Q15-36 14-13L10 9Z',coat,ink,1.9)+
        path('M-5-19Q2-28 9-31Q15-33 13-13L9-19L4-14L3-21Z',patch)+
        path('M-9-2Q-3-14 8-22L7 3Z',velvet)+path('M-7-2L-4-10L0-6L4-13L5-4L10-5L9 5Z',bib)+line('M-6-19Q4-30 9-30',ivory,1.5,.65);
      const rot=rabbit?(sleep?51:jump?38:side<0?27:8):cat?-5:dog?0:7;
      const length=size(p.earSize)*(rabbit?.89:1);
      return at(side*(dog?27:bear||panda?27:rabbit?17:23),dog?-20:-18,
        g(`scale(${side} 1)`,joint(side<0?'ear':'farEar',g(`rotate(${rot}) scale(${Math.sqrt(length)} ${length})`,art))));
    }
    function eye(x,c,k){
      const iris=pigment('eye'+k,[pale(c,.68),c,dusk(c,.79)],.46,.9,.74);
      const open=oval(0,0,7.1,9.3,iris,1,black,1.65)+oval(.3,-1.2,5.3,6.7,dusk(c,.87))+
        line('M-5 4Q0 10 5 4',pale(c,.45),1.35,.86)+oval(-2.1,-4.2,2.55,2.85,'#fffdf5')+
        oval(3,.2,1.22,1.3,ivory,.98);
      const closed=line(love?'M-7 2Q0-8 7 2':'M-7 0Q0 7 7 0',black,2.6)+
        line(love?'M-6 5Q0-3 6 5':'M-6 3Q0 8 6 3',ivory,1,.48);
      return at(x,4,g(`scale(${size(p.eyeSize,80,120)})`,sleep||love?closed:joint('eye',open)));
    }
    function glasses(){
      if(!['round','heart','sun'].includes(p.glasses))return '';
      const sun=p.glasses==='sun';
      const rims=both(side=>at(side*18,4,
        p.glasses==='heart'?heart(0,1,1.6,hat+'37',jewel):
          oval(0,0,13,12,sun?'#271f40f1':'#ddedff26',1,gold,2.8)+oval(0,0,13,12,'none',1,jewel,1.8)));
      return line('M-5 2Q0-2 5 2M-31 3L-39-3M31 3L37-3',gold,3)+
        line('M-5 2Q0-2 5 2M-31 3L-39-3M31 3L37-3',jewel,1.6)+rims+
        both(side=>at(side*18,4,line('M-8-4L-5-7M-8 0L-2-7',ivory,1.8,.72)));
    }
    function headwear(){
      const top=(x,y,a,art)=>g(`translate(${x} ${y}) rotate(${a})`,art);
      switch(p.headwear){
        case 'bow':return top(-20,-25,-24,bow(satin,hem,metal,.93));
        case 'flower':return top(-23,-22,-16,
          path('M-4 0Q-21-7-19 8Q-6 10-4 0M2 0Q7-18 18-13Q17-1 2 0','#77b388','#34585b',1.3)+
          Array.from({length:6},(_,i)=>g(`rotate(${60*i})`,oval(0,-7.5,4.7,7,satin,1,hem,1.2))).join('')+
          oval(0,0,5,5,metal,1,gold,1.2)+glow(-1,-1,.58));
        case 'sprout':return top(-2,-30,-9,
          line('M0 0Q0-12 4-18',hem,3.8)+line('M0 0Q0-12 4-18',hat,2.2)+
          path('M1-8Q-14-7-17-21Q-3-24 1-8M2-13Q4-27 20-25Q17-11 2-13Z',satin,hem)+
          line('M4-15L14-22M-2-11L-12-18',pale(hat,.7),1.4));
        case 'crown':return top(0,-28,-5,
          path('M-16-15L-6-8L0-20L7-8L17-15L13 1Q-1-2-13 1Z',metal,gold)+
          path('M-13-5Q0-8 14-5L13 1Q0-1-13 1Z',satin,gold,1.1)+
          both(d=>oval(16*d,-15,2.5,2.5,metal,1,gold,1))+oval(0,-20,3,3,metal,1,gold,1)+star(0,-4,.58,metal,gold)+glow(-6,-8,.6));
        case 'beret':return top(-3,-29,-11,
          line('M-2-13L0-19',hem,5)+line('M-2-13L0-19',hat,3)+
          path('M-22 0Q-35-10-17-15Q0-22 16-14Q28-6 20 0Z',satin,hem)+
          path('M-21-3Q-1-7 20-3L19 3Q-1 0-21 4Z',satin,hem,1.3)+
          line('M-21-10Q-13-16-4-15',pale(hat,.65),2)+star(11,-6,.63,metal,gold));
        case 'wizard':return top(0,-28,-5,
          path('M-17-3Q-24-29-3-30L8-29Q-2-24 18-3Z',satin,hem)+
          path('M-17-9Q-1-12 15-9L18-2H-18Z',metal,gold,1)+
          path('M-16-4Q-34-4-26 3Q-16 1-3 2Q19 6 24 3Q33-1 14-4Z',satin,hem)+
          star(9,-29,.68,metal,gold)+star(-9,-18,.54,metal)+glow(1,-24,.6));
        case 'halo':return top(0,-44,8,
          oval(0,0,24,6,'none',.24,hat,8)+oval(0,0,24,6,'none',1,gold,4)+oval(0,0,24,6,'none',1,metal,2.8)+glow(19,-4,1.3)+glow(-17,4,.9));
        default:return '';
      }
    }
    function bow(fill,border,center,scale){
      return g(`scale(${scale})`,
        path('M-1-2Q-19-17-16-3Q-20 13-3 4L2 4Q20 13 16-3Q19-17 1-2Z',fill,border,1.6)+
        line('M-10-3L-4 0L-11 3M10-3L4 0L11 3',border,1.3,.61)+
        oval(0,0,4.8,5.1,center,1,border,1.2)+oval(-1,-1.8,2,1.2,ivory,.74));
    }
    function markings(){
      const base=panda?both(s=>g(`translate(${s*18} 5) rotate(${s*30})`,oval(0,0,12,17,patch))):'';
      switch(p.pattern){
        case 'stripe':return base+path('M-17-29L-10-15L-8-31ZM-5-31L0-10L5-31ZM9-31L11-16L17-28ZM-40-3L-29 1L-41 2ZM-40 5L-29 8L-40 10ZM35-3L28 1L36 2ZM36 6L27 8L35 10Z',patch);
        case 'patch':return base+path('M-31-19Q-19-30-10-23Q-4-19-6-9Q-3 3-11 12Q-24 21-34 11Q-42-1-31-19Z',patch);
        case 'freckles':return base+both(s=>oval(s*29,10,2,2,spot)+oval(s*24,14,1.6,1.6,spot)+oval(s*31,15,1.2,1.2,spot));
        case 'heart':return base+heart(-3,-18,1,patch);
        case 'star':return base+star(-2,-18,.99,patch);
        case 'tuxedo':return base+path('M-5-28Q-4-6-26 15L26 15Q3-5 0-28L-2-24Z',bib);
        default:return base;
      }
    }
    function head(){
      const x=sleep?114:sitting?103:low?121:119;
      const y=sleep?97:eat?98:play?90:love?74:jump?70:running?78:72;
      const tilt=sleep?8:love?-11:pose==='idle'?-4:eat?10:play?6:jump?-7:0;
      const offset=sitting?0:sleep?2:6;
      const profile=fox?'M-40-4Q-32-32-6-32L-9-35Q25-35 39-4L45-8L43 1L48 0Q42 18 27 23L31 24Q5 41-28 24L-25 23Q-40 19-48 1L-42 3L-45-8Z':
        'M-42 0Q-39-28-9-32L-12-35Q27-38 39-11Q51 16 27 27Q1 40-27 28Q-46 21-42 0Z';
      const muzzle=fox?'M-44 4L-34 9L-35 4Q-19 5-6 13Q3 17 13 11Q27 4 34 4L33 10L45 3Q39 17 23 22L26 23Q5 38-25 24L-21 22Q-39 17-44 4Z':
        cat||rabbit?'M-36 16Q-28 8-14 13Q0 16 14 12Q26 8 36 15Q29 33 0 32Q-31 33-36 16Z':'M-22 18Q-21 4 2 6Q23 5 23 19Q21 32 0 32Q-23 31-22 18Z';
      const smile=path('M-5 12Q0 10 5 12Q6 14 0 17Q-6 14-5 12Z',rabbit?'#ba5662':black)+line('M-3 12L0 12',ivory,1,.7)+
        (dog&&!sleep||love?path('M-5 21Q-4 31 2 28Q6 28 6 21L0 18Z','#fa8381',black,1.3):'')+
        line('M0 16V18Q-4 24-8 20M0 18Q4 24 8 20',black,1.75);
      const brows=both(s=>g(`scale(${s} 1)`,line('M13-9Q18-12 22-10',pale(cream,.85),2.4,.84)));
      const fringe=p.whiskers?both(s=>g(`scale(${s} 1)`,line('M23 15L44 12M22 19L43 23',ink,1.4,.87))):'';
      const features=at(offset,0,markings()+brows+
        (p.blush?both(s=>oval(s*25,12,11,7,warm,.87)+g(`translate(${s*25} 12)`,line('M-2-1L-4 2M2-1L0 2',ivory,1.2,.86))):'')+
        eye(-18,left,0)+eye(18,right,1)+smile+fringe+glasses());
      return at(x,y,joint('head',g(`rotate(${tilt}) scale(${sleep||low?.9:jump?.92:1})`,
        (dog?'':earArt(-1))+earArt(1)+path(profile,face,ink,1.9)+
        line('M-31-19Q-21-29-8-30M-5-33Q12-34 24-24',sun,2.3,.86)+
        line('M-30-15L-24-19M17-23L21-21',ivory,1.35,.52)+
        at(fox?0:offset*.6,0,path(muzzle,bib))+(dog?earArt(-1):'')+features+headwear())));
    }
    function neck(){
      const center=sleep?[75,98,66]:sitting?[103,101,0]:low?[93,103,42]:[105,98,24];
      const stripe=path('M-26-8Q0-1 26-8L24 2Q2 11-25 2Z',fabric,seam,1.4)+line('M-22 0Q1 6 22 0',pale(accent,.63),1.7,.75);
      const charm=oval(0,11,7.5,7.5,metal,1,gold)+oval(0,13,2.3,2.3,gold)+line('M0 14V18M-7 10H7',gold,1.1)+glow(-3,8,.65);
      let item='';
      switch(p.accessory){
        case 'bell':item=stripe+charm;break;
        case 'star':item=stripe+star(0,10,1.08,metal,gold)+glow(-3,8,.68);break;
        case 'bowtie':item=stripe+at(0,6,bow(fabric,seam,metal,.96));break;
        case 'pearls':item=Array.from({length:9},(_,i)=>oval((i-4)*5.8,6-(i-4)**2*.44,3.65,3.65,i%2?fabric:metal,1,seam,.95)).join('')+star(0,12,.68,metal,gold);break;
        case 'scarf':item=path('M-17-2Q-24 16-43 13L-41 20Q-27 27-14 7L-21 24L-11 23L-8 1Z',fabric,seam)+
          line('M-38 13L-36 21M-34 13L-32 20M-19 20L-11 19',jewel,2)+stripe+oval(-17,2,7,6,fabric,1,seam);break;
        case 'bandana':item=path('M-27-7Q0 0 26-8Q20 7 1 21Q-18 10-27-7Z',fabric,seam)+
          line('M-22-2L1 16L21-3',pale(accent,.77),1.3,.85)+star(0,6,.56,metal,gold);break;
      }
      return g(`translate(${center[0]} ${center[1]}) rotate(${center[2]})`,item);
    }
    function coatDetails(x,y){
      let art='';
      switch(p.pattern){
        case 'stripe':art=path('M-16 4L-7 18L-9 1ZM-4 0L3 20L5 0ZM9 1L13 14L16 3Z',patch);break;
        case 'heart':art=heart(-3,17,1.06,patch);break;
        case 'star':art=star(-2,15,1.14,patch);break;
        case 'patch':art=path('M-10 4C3-4 20 10 11 20Q4 29-7 24Q-22 17-10 4Z',patch);break;
        case 'freckles':art=oval(-6,11,3,3,spot)+oval(2,16,2.5,2.5,spot)+oval(-8,20,2,2,spot);break;
      }
      return at(x,y,art);
    }
    function toes(x,y,w=1,c=bib){
      return g(`translate(${x} ${y}) scale(${w} 1)`,path('M-10-1Q-10-10 0-9Q12-9 12-1Q11 4-1 4Q-12 4-10-1Z',c,ink,1.5)+
        line('M3 3Q2-1 4-2M7 2Q6 0 8-1',c===bib?fine:ink,1.3,.87));
    }
    function leg(x,y,front,far){
      const hair=panda?patch:far?shade:coat;
      const foot=panda?patch:bib;
      const angle=jump?(front?far?-39:-58:far?27:52):moving?0:front?-8:6;
      const legArt=path(front?'M-9-3Q-9 14-6 33L8 34Q10 16 9-3':'M-11-3Q-16 8-8 21L-9 33L7 34L10 16Q18 0 5-4',hair,ink)+
        toes(1,33,1,foot)+(far?oval(0,15,9,20,'#201128',.17):'');
      const jointName=front===far?'legA':'legB';
      return at(x,y,g(`rotate(${angle})`,joint(jointName,legArt)));
    }
    function seated(){
      const foot=panda?patch:bib;
      return path('M85 66Q55 77 47 107Q40 131 74 131H119Q142 89 113 71Z',coat,ink,1.9)+
        path('M79 88Q70 120 95 129L119 127L127 88Z',bib)+
        path('M57 128Q40 96 68 93Q87 94 83 122L72 129Z',coat,ink)+coatDetails(68,94)+
        line('M50 111Q51 97 65 95',sun,2,.89)+toes(70,128,1.18,foot)+
        (love?both(s=>at(101+s*19,119,joint('hug',g(`rotate(${-s*42})`,
          path('M-9 4L-10-11Q-1-25 9-13L9 4',coat,ink)+oval(0,-13,10,9,foot,1,ink)+
          oval(0,-11,5,3.8,ear)+oval(0,-17,1.6,1.6,ear)+oval(-5,-15,1.6,1.6,ear)+oval(5,-15,1.6,1.6,ear))))):
          both(s=>at(103+s*13,126,path('M-9-34L-8 2L7 2L10-35',panda?patch:coat,ink)+toes(0,3,1,foot))));
    }
    function upright(){
      const center=jump?79:95;
      const lift=jump?-16:0;
      const body=at(0,lift,joint('back',
        path(low?'M48 89Q54 54 90 76Q113 96 133 97L122 119Q78 108 61 111Q43 111 48 89Z':
          'M47 90Q52 63 89 71Q118 62 131 88Q138 119 92 115Q42 120 47 90Z',coat,ink,1.9)+
        line('M51 88Q56 69 78 72',sun,2,.74)+
        coatDetails(71,71)+
        path(low?'M85 92Q98 97 125 97L121 119Q89 115 85 92Z':'M89 84Q105 77 126 81Q141 116 98 114Q90 104 89 84Z',panda?patch:bib)));
      const bat=at(102,112,joint('bat',path('M0-8Q17 3 40-3L57 0L54 12Q12 19-2 8Z',panda?patch:coat,ink)+toes(56,6,1.08,panda?patch:bib)));
      return leg(77,center-3,false,true)+leg(low?121:124,center-3,true,true)+body+
        leg(62,center,false,false)+(play?bat:leg(103,center,true,false));
    }
    function curled(){
      const wrap=cat||fox||dog;
      return joint('back',path('M28 98Q28 61 67 57Q105 49 129 94Q143 131 99 132H51Q20 129 28 98Z',coat,ink,1.8)+
        line('M31 92Q38 61 68 59',sun,2.5)+coatDetails(66,58)+
        path('M28 114Q31 84 54 90Q76 94 65 123L41 130Z',coat,ink)+
        line('M32 103Q41 83 59 94',sun,1.8))+
        (wrap?'':at(37,108,g(`scale(${size(p.tailSize)})`,oval(-8,0,16,16,panda?patch:bib,1,ink))))+
        toes(99,130)+toes(121,130)+neck()+head()+
        (wrap?at(29,99,g(`scale(${.45+size(p.tailSize)*.55} 1)`,
          path('M0-3Q5 18 41 15Q78 12 92 33Q72 30 59 35Q-11 45 0-3Z',coat,ink,1.8)+
          path('M44 16Q75 15 89 32Q70 28 59 34L42 36L52 29L41 27L48 21Z',cat&&stripes?patch:bib)+
          line('M11 12Q24 19 41 17',sun,2))):'');
    }
    const effects=sleep&&p.bubbles!==false?
      at(36,40,joint('dream',path('M0 0H9L0 11H10M13-19H26L13-3H27', 'none',ivory,3)+glow(-5,-8,.9))):
      love&&(!p.effect||p.effect==='hearts')?[[-5,4,.78],[16,-15,1.08],[13,16,.6]].map(([x,y,s],i)=>at(32+x,43+y,joint('heart'+i,heart(0,0,s,'#ff8491','#ffe2b9')+glow(-3,-2,.44)))).join(''):
      eat?at(133,130,joint('crumbs',oval(0,0,2.5,2,metal)+oval(9,1,1.6,1.6,jewel)+glow(17,-4,1))):'';
    const art=oval(90,131,jump?53:85,12,shadow,jump?.36:.96)+
      (sleep?curled():tail()+(sitting?seated():upright())+neck()+head())+effects;
    return `<svg xmlns="http://www.w3.org/2000/svg" class="duskCritter dc-${pose}" viewBox="0 0 180 145" aria-hidden="true" focusable="false" fill="none" stroke-linecap="round" stroke-linejoin="round"><defs>${defs.join('')}</defs>${art}</svg>`;
  };
})();

