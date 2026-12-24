window.DuskLiveArt=function(){
 const clamp=(v,mx,Mx)=>Math.max(mx,Math.min(Mx,v));
 const gold='#ffcb6e',rim='#532d36',cream='#fff5d4';
 const path=(d,c,s=rim,w=2)=>`<path d="${d}" fill="${c}" stroke="${s}" stroke-width="${w}"/>`;
 function board(t){
  const progress=Math.min(3,t.stage-1),[base,flavor,top]=t.picks;
  const product=window.DuskGoods.draw(t.kind,t.picks,t.color,progress).replace('<svg ','<svg x="46" y="31" width="218" height="189" ');
  const tray=path('M11 186L34 158H263L289 186V200Q286 214 262 215H38Q10 214 11 200Z','#794443',rim,4)+path('M13 183L35 154Q40 147 58 147H244Q260 148 265 155L288 183Q294 201 266 201H32Q5 200 13 183Z','#d9894d')+path('M30 183L52 157H248L272 183Q273 194 254 194H46Q25 194 30 183Z','#a1543a','#ffce76',3);
  const steam=[0,1,2].map(i=>`<path class="lvSteam" style="animation-delay:-${i*.39}s" d="M${119+28*i} 104 q-14 -20 0 -32 t0 -32" fill="none" stroke="#fff5d3" stroke-width="4"/>`).join('');
  let effect='';
  if(progress&&t.kind==='florist'){
   const petal=['#ff8e8d','#fff8e3','#f47974','#ffce4d'][base];
   const leaf=`<g transform="rotate(-34)">${path('M0 0Q-11 -16 1 -26Q12 -8 0 0Z',progress===1?petal:progress===2?'#a6de8a':gold)}</g>`;
   effect=Array.from({length:8},(_,i)=>`<g transform="translate(${73+i*22} ${44+(i%3)*13})"><g class="lvSprig" style="animation-delay:-${.29*i}s">${leaf}</g></g>`).join('');
   if(progress<3)effect+=`<g class="lvClip" transform="translate(50 93)">${path('M48 110L113 83Q103 99 58 115L115 123Q89 132 48 119Z','#cfdfda')}${[107,130].map(y=>`<circle cx="42" cy="${y}" r="10" fill="none" stroke="#5e3442" stroke-width="10"/><circle cx="42" cy="${y}" r="10" fill="none" stroke="#ffce76" stroke-width="6"/>`).join('')}</g>`;
  }else if(t.kind==='bakery'&&progress===1){
   effect=steam+`<g class="lvWarm">${path('M68 116C38 89 70 87 63 67Q83 75 78 87Q87 82 84 75C113 111 83 122 68 116Z','#ff914a')}${path('M73 115Q61 103 73 90Q78 101 83 97Q87 115 73 115Z','#ffe673','none')}</g>`;
  }else if(t.kind==='bakery'&&progress===3){
    effect=Array.from({length:10},(_,i)=>`<g transform="translate(${84+i*15} ${19+i%4*7})"><rect class="lvSprig" style="animation-delay:-${i*.17}s" width="7" height="12" rx="3" fill="${[gold,cream,'#f26a95','#85e5dc'][i%4]}"/></g>`).join('');
  }else if(progress){
    const liquid=progress===1?['#bf7a4f','#784637','#9dbd65','#c08154'][base]:progress===3?cream:['#ffe5a6','#d98b3e','#eb6997','#83d8a6'][flavor];
    effect=`<g class="lvKettle">${path('M145 117Q141 88 178 61','none',rim,10)}${path('M145 117Q141 88 178 61','none',liquid,7)}
    ${path('M225 26Q291 17 272 62L241 62L241 51Q283 38 224 40Z',gold)}
    ${path('M168 64L187 25Q188 16 201 14L234 19L255 62Q241 106 198 92L185 70Z',progress===2?'#c7644b':'#9bbfbd',rim,3)}
    ${path('M187 25Q205 34 234 19L230 10L198 9Z',cream)}
    ${path('M198 43L205 77Q215 82 227 77M199 87Q238 99 251 58','none',cream,4)}
    <circle cx="227" cy="55" r="10" fill="${liquid}" stroke="${rim}" stroke-width="2"/></g>`;
  }
  return `<svg class="lvBoard" viewBox="0 0 300 225" aria-hidden="true" stroke-linecap="round" stroke-linejoin="round">${tray}${product}${effect}</svg>`;
 }
 // Game time comes from the last server sample. All viewers see the same throw and catch.
 const toys=new Map();
 function clear(){for(const v of toys.values())v.remove();toys.clear()}
 function frame(games,lookup,stamp,width,inside,dt,worldTime,layer){
   const engaged=new Set(),seen=new Set();
   for(const e of games){
    const a=lookup(e.a),b=lookup(e.b),t=(stamp-e.start)/1000;
    if(!a||!b||!e.start||t<0||t>16||engaged.has(e.a)||engaged.has(e.b))continue;
    engaged.add(e.a);engaged.add(e.b);seen.add(e.id);
    const cx=clamp((a.x+b.x)/2,inside?260:180,width-(inside?260:180));
    const cy=clamp((a.y+b.y)/2+114,inside?575:607,inside?722:709);
    let toy=toys.get(e.id);
    if(!toy){
     toy=document.createElement('div');toy.className='lvToy '+e.game;
     toy.innerHTML=e.game==='ball'?'<i></i>':e.game==='dance'?'<b>♫</b><b>♪</b><b>♫</b>':'<b>♥</b>';
     layer.append(toy);toys.set(e.id,toy)
    }
    const beat=(t-.7)/1.46,cycle=Math.max(0,beat),phase=cycle%1,dir=Math.floor(cycle)%2?1:-1;
    const z=Math.max(0,Math.min(1,(phase-.09)/.83)), arc=Math.sin(Math.PI*z);
    const angle=t*2.64,ballX=cx+dir*121*Math.cos(Math.PI*z);
    let tx=cx,ty=cy-104;
    for(const [i,friend] of [a,b].entries()){
      const p=friend.buddy,side=i?1:-1;
      let x,y;
      if(e.game==='ball'){
       x=cx+side*(110+Math.cos(2*Math.PI*phase)*11);y=cy+(side===dir?-9:10)*arc;
       tx=ballX;ty=cy-44-96*arc;
       if(z>.74&&side!==dir||z<.17&&side===dir)y-=22*Math.max(0,Math.cos(phase*6.28));
      }else if(e.game==='chase'){
       x=cx+side*129*Math.cos(angle);y=cy+side*43*Math.sin(angle);
       tx=cx+side*120*Math.cos(angle);ty=y-96;
      }else{
       x=cx+side*(75+Math.cos(t*4)*28);y=cy-46*Math.abs(Math.sin(angle*1.6));
       tx=cx;ty=y-100;
      }
      const d=Math.min(1,dt*(t<.6?6:14)),vx=(x-p.x)*d,vy=(y-p.y)*d;
      p.x+=vx;p.y+=vy;p.vx=vx/dt;p.vy=vy/dt;
      if(e.game==='dance'){p.dir=-side;p.gesture='dance';p.until=worldTime+165;p.vx=p.vy=0}
      else if(e.game==='ball'){p.dir=-side;if(Math.abs(p.vx)<80)p.vx=0}
    }
    toy.style.transform=`translate3d(${tx}px,${ty}px,0) rotate(${e.game==='ball'?cycle*415:0}deg)`;
    toy.style.zIndex=Math.ceil(cy+56);
   }
   for(const [id,el] of toys)if(!seen.has(id)){el.remove();toys.delete(id)}
   return engaged;
 }
 return {board,frame,clear}
};
