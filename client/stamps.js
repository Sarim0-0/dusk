// Hand-illustrated postage for the travel journal. The awning dye tints the paper and the sky.
(() => {
  'use strict';
  let issue=0;
  const ink='#372038',paper='#fff3cc',gold='#ffd27c',red='#c64150',green='#4e8b64';
  const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
  const path=(d,fill,stroke='none',w=1.5)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${w}"/>`;
  const line=(d,c=paper,w=1)=>path(d,'none',c,w);
  const oval=(x,y,a,b,c,s='none',w=1)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}" stroke="${s}" stroke-width="${w}"/>`;
  const at=(x,y,body,angle=0,scale=1)=>`<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">${body}</g>`;
  const glint=(x,y,r=1)=>at(x,y,path('M0-4Q1 0 3 0Q0 1 0 4Q-1 0-3 0Q0-1 0-4',paper),0,r);
  const badge={
    moon:'M3-11A11.5 11.5 0 1 0 11 4A10.3 10.3 0 0 1 3-11M7-9L8-6 11-5 8-4 7-1 6-4 3-5 6-6Z',
    heart:'M0 10C-22-3-7-15 0-6C7-15 22-3 0 10Z',
    star:'M0-12L3.2-4 12-3.5 5 2 7 10.5 0 6-7 10.5-5 2-12-3.5-3-4Z',
    leaf:'M-10 11L-7 5Q-13-6-2-8Q7-9 10-12Q12 6-4 7L6-7-11 13Z'
  };
  const frame='M4 4'+repeat(14,()=> 'h1.8a2.2 2.2 0 0 0 4.4 0h1.8')+
    repeat(16,()=> 'v1.9a2.2 2.2 0 0 0 0 4.4v1.95')+
    repeat(14,()=> 'h-1.8a2.2 2.2 0 0 0 -4.4 0h-1.8')+
    repeat(16,()=> 'v-1.9a2.2 2.2 0 0 0 0 -4.4v-1.95')+'Z';
  const saucer=oval(60,95,38,7,ink)+oval(60,93,38,7,gold,ink,1.8)+oval(60,92,32,5.1,paper,ink)+oval(60,92,23,3.5,'#be7558');
  function cafe(dye){
    return saucer+
      line('M80 68C105 53 106 85 75 84',ink,9)+line('M80 68C105 53 106 85 75 84',gold,5.8)+
      path('M29 64Q32 93 53 93H65Q84 93 86 64Z',paper,ink,2)+
      path('M34 70Q39 90 53 91H64Q80 92 84 68Q66 78 34 70Z','#f6b46d')+
      path('M39 75Q47 89 55 90H65Q76 88 81 74Q65 80 39 75Z',dye,ink,1)+
      oval(57.5,64,28.5,8.5,paper,ink,2)+oval(57.5,64.5,24,5.9,'#763934')+
      oval(58,64.5,20,4.9,'#be6937')+path('M58 68Q33 60 52 61L58 63L65 61Q81 60 58 68',paper)+
      line('M46 58C35 52 50 47 42 42M57 59Q62 54 57 50Q53 46 57 44M69 57C77 53 67 50 72 46',paper,1.6)+
      at(59,83,path(badge.star,gold,ink,1.9),0,.46)+line('M47 84L50 86M70 85L73 82',paper,1.8);
  }
  function florist(dye){
    const petal=(x,y,c,h,a,k)=>at(x,y,repeat(6,j=>at(0,0,oval(0,-6,4.7,6,c,ink,1.2)+line('M0-5V-9',h),60*j))+
      oval(0,0,4.8,4.8,gold,ink,1.2)+oval(-1,-1,2,2,paper),a,k);
    const leaf=(x,y,a)=>at(x,y,path('M0 0Q-12-12 0-27Q12-14 0 0',green,ink,1.4)+line('M0-1V-19M0-8L5-14','#cada80',1.4),a);
    return path('M27 67L58 103 94 67 60 53Z','#c37e5e',ink)+
      leaf(45,72,-58)+leaf(55,66,-29)+leaf(67,67,27)+leaf(75,71,61)+
      petal(41,60,'#ffb451',paper,20,.95)+petal(59,54,'#ff7483',gold,4,1.08)+
      petal(76,61,'#fce4af','#fc9e65',30,.88)+petal(54,68,'#fce4af','#fc9e65',0,.9)+petal(68,71,'#e26373',paper,15,.92)+
      path('M31 72L73 85 56 101Z',paper,ink)+path('M88 72L48 85 63 101Z',gold,ink)+
      line('M53 85L32 92M61 86L83 98',ink,4.4)+line('M53 85L32 92M61 86L83 98',dye,2.5)+
      path('M58 86Q29 68 39 89L57 87Q82 94 78 80Q76 74 58 86Z',dye,ink,1.6)+oval(58,86,4,4,gold,ink);
  }
  function bakery(dye){
    const berry=(x,y,k)=>at(x,y,path('M0 9C-21-8 1-12 1-8C20-11 5 8 0 9',red,ink)+
      path('M0-5L-8-12-1-10 1-14 4-9 10-11 5-5Z',green,ink,1)+line('M-4-3L-3-2M3-2V-1M0 2V3',gold,1.8),15,k);
    return saucer+
      path('M30 71L67 54Q81 56 88 66V89Q74 96 30 91Z','#ed9141',ink,2)+
      path('M31 76Q77 79 87 73V80Q73 86 31 82Z','#ffedbd',ink,1.3)+
      path('M31 79Q72 83 86 77V80Q74 86 31 82Z',red)+
      path('M29 67L68 49Q84 51 89 64L88 75Q84 81 81 74Q73 67 71 79Q67 85 63 78Q63 72 57 72Q45 69 43 76Q38 82 37 75Q36 71 30 73Z','#fff4d3',ink,1.8)+
      path('M35 66L67 53Q81 55 85 63Q75 70 35 66Z','#ef9b8f')+line('M47 64L69 55',paper,1.8)+
      oval(74,56,5,5,dye,ink,1.6)+oval(73,54,1.8,1.2,paper)+berry(60,54,.96)+berry(80,87,.8)+
      line('M38 87H39M46 88H47M51 85H52M61 88H62',paper,2);
  }
  window.DuskStamp=(kind,emblem,color)=>{
    const id='postage'+(++issue),dye=/^#[0-9a-f]{6}$/i.test(color)?color:'#3f6d69';
    const sun=kind==='cafe'?'#e98845':kind==='florist'?'#f88d9d':'#e7a047';
    const motif=Object.hasOwn(badge,emblem)?badge[emblem]:badge.moon;
    const fg=kind==='cafe'?cafe(dye):kind==='florist'?florist(dye):bakery(dye);
    const city=repeat(12,i=>at(18+7*i,67+((i*41)%17),path('M0 21V0L4-5 7 0V21Z',ink)+line('M2 3V6M5 3V6M3 9V12',gold,1.2)));
    const cancel=at(92,35,oval(0,0,21,21,'none',ink,1.8)+oval(0,0,17.5,17.5,'none',ink)+
      at(0,0,path(motif,ink),0,.75)+repeat(4,i=>line(`M-18 ${-7+i*5}q-6 -3-14 0t-14 0`,ink,1.6)),-24);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 140" fill="none" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
      <defs><linearGradient id="${id}" x2="0" y2="1"><stop stop-color="#291c3e"/><stop offset=".57" stop-color="${dye}"/><stop offset=".87" stop-color="${sun}"/><stop offset="1" stop-color="${gold}"/></linearGradient><clipPath id="${id}c"><path d="${frame}"/></clipPath></defs>
      ${path(frame,'#f8dfae','#c69169',.75)}
      <g clip-path="url(#${id}c)">
      ${path('M10 10H110V130H10Z',ink)+path('M13 13H107V127H13Z',dye,paper,1.4)}
      ${path('M17 103V17H103V103Z','url(#'+id+')',gold,1.3)}
      ${oval(60,34,14.8,14.8,'none',gold,.7)+at(60,34,path(motif,paper,gold,.7))}
      ${[24,34,42,72,95,84,29,97].map((x,i)=>glint(x,24+(i*17)%37,i%2?.85:.53)).join('')}
      ${line('M21 46H34M26 49H39M80 42H95M87 45H98',gold,.85)}
      ${city+path('M16 88H104V104H16Z',ink)+fg}
      ${path('M17 105H103V123H17Z',ink,gold,1.1)}
      ${glint(27,114,1.15)+glint(93,114,1.15)}
      ${line('M40 109V119H43C50 119 50 109 43 109ZM52 109V116Q52 119 55.5 119T59 116V109M70 110C64 106 60 113 67 114C74 115 69 122 63 118M74 109V119M81 109L74 115M77 113L82 119',paper,1.8)}
      <g opacity=".44">${cancel}</g></g></svg>`;
  };
})();
