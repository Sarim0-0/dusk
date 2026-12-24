// Pattern pieces are rendered by the same artist in the studio, on the shop floor and on a traveler.
(() => {
'use strict';
let dispose;
const plain='0'.repeat(144);
const defaultInk=['#fff1bf','#ee866e','#72beb2','#ffcb58','#bd4272','#372744'];
const roots={base:'#2a8282',arm:'#2a8282',trim:'#f7c56d'};
const fabrics=[
 ['Lagoon','27777e','215b67','ffd18b'],['Clover','587c60','415548','eccf87'],
 ['Blossom','c56080','873952','ffd1a9'],['Plum','745486','543663','f9c3be'],
 ['Harbor','436da1','33425d','f1e9d4'],['Chai','bd6d43','743f38','ffdb92'],
 ['Frost','bed8dc','638290','f8f3e2'],['Midnight','302b45','221f35','deae65']
];
const swatches='fff6d6 f6ddae f5bd64 e58731 d95140 9b383f f7acac d27496 a34670 653c73 947abc b9b2dd 8ccfda 3979a8 29406b 2a8685 205657 86aa6e 496745 3c3336 20202d'.split(' ').map(x=>'#'+x);
const motifs=[
 ['Heart',['055505550','512555225','522222225','522222225','052222250','005222500','000525000','000050000']],
 ['Daisy',['00011000','01011010','01111110','00144100','11144111','01111110','01011010','00011000']],
 ['Moon',['000444400','004440000','044400010','044400111','044400010','044440000','004444004','000444440']],
 ['Sprout',['330000033','333000333','033303330','003333300','000030000','000030000','000030000','001111100']],
 ['Cat',['660000066','626000626','621666126','611111116','616111616','611151116','061111160','006666600']],
 ['Wave',['0000111000','0001333100','0013310000','0133300001','1133310013','3333331133','3333333333']],
 ['Cherry',['000003330','000030003','000330000','000303000','005550555','052250522','052250522','005500055']],
 ['Ribbon',['110000011','121000121','122141221','122444221','122141221','110121011','001202100','012000210']]
].map(([name,rows])=>{
 const a=plain.split('');
 rows.forEach((row,y)=>[...row].forEach((v,x)=>a[(y+Math.floor((12-rows.length)/2))*12+x+Math.floor((12-row.length)/2)]=v));
 return [name,a.join('')]
});
function dotArt(p,ink){
 const dots=[...p].map((x,i)=>x==='0'?'':'<rect x="'+(i%12)+'" y="'+Math.floor(i/12)+'" width="1" height="1" fill="'+ink[x-1]+'"/>').join('');
 return '<svg viewBox="0 0 12 12" shape-rendering="crispEdges" aria-hidden="true">'+dots+'</svg>'
}
const thread='<svg aria-hidden="true" viewBox="0 0 36 36" width="31" height="31" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M7 8C7 5 24 5 24 8V11L22 12V24L24 25V28C21 30 10 30 7 28V25L9 24V12L7 11Z" fill="#b67754" stroke="#ffda9d" stroke-width="1.7"/><path d="M7 13Q15 15 24 13V23Q15 25 7 23Z" fill="#da7383" stroke="#ffc4a5" stroke-width="1.4"/><path d="M9 16L22 18M9 18L22 20M8 20L22 22M7 9Q15 11 24 9M7 26Q15 28 24 26" stroke="#ffdda6" stroke-width="1.4"/><path d="M15 20C33 21 33 35 26 30C20 26 36 26 29 16" stroke="#fbb4bc" stroke-width="1.5"/><path d="M25 24L32 5Q34 2 34 6Z" fill="#fff7e2" stroke="#fff7e2"/></svg>';
window.DuskLoomEditor=function(ctx){
 dispose?.();
 const {show,esc,icon,save,cancel,look,initial={}}=ctx;
 const options=window.DuskLoomOptions,source=initial?.design||{};
 const safe=(v,d)=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v)?v.toLowerCase():d;
 const partNames={cut:'Cut',sleeve:'Sleeves',neck:'Collar',hem:'Hem',detail:'Details'};
 const fabricNames={base:'Fabric',arm:'Sleeves',trim:'Trim'};
 const valid=v=>/^[0-6]{144}$/.test(v);
 let g={ink:defaultInk.map((v,i)=>safe(source.ink?.[i],v)),pixels:valid(source.pixels)?source.pixels:plain};
 for(const [k,v] of Object.entries(roots))g[k]=safe(source[k],v);
 for(const k of [...Object.keys(partNames),'repeat'])g[k]=Number.isInteger(source[k])&&options[k][source[k]]!=null?source[k]:0;
 const start=JSON.stringify(g),first=String(initial?.name||'').slice(0,28),cost=Math.max(1,Math.min(5,Math.round(+initial?.price||1)));
 let tab='cut',part='cut',view='form',tone='base',ink=1,tool='pen',mirror=false,stroke=null,keyCell=0,frame=0,leave=false;
 const ctrl=new AbortController(),undo=[],redo=[];
 const sheet=document.querySelector('#sheet'),$=q=>sheet.querySelector(q),all=q=>Array.from(sheet.querySelectorAll(q));
 const btn=(key,label,symbol='',v='',pressed,css='')=>'<button type="button" data-loom="'+key+'" data-val="'+esc(String(v))+'" class="'+css+'" title="'+esc(label)+'" aria-label="'+esc(label)+'"'+(pressed===undefined?'':' aria-pressed="'+pressed+'"')+'>'+(symbol?icon(symbol,18):'')+(css.includes('leIcon')?'':'<span>'+esc(label)+'</span>')+'</button>';
 const small=(key,label,symbol,v='',pressed)=>btn(key,label,symbol,v,pressed,'leIcon');
 function buttons(k,entries,active){
  return entries.map(([v,t,s])=>btn(k,t,s,v,v===active)).join('')
 }
 show('loomEditor','Design studio',
  '<div class="leStudio"><div class="leStage"><div class="leArch"></div><div class="leDais"></div><div class="leItem"></div>'+
  '<div class="leViews">'+buttons('preview',[['form','Mannequin'],['piece','Flat lay'],['wear','Try on']],view)+'</div></div>'+
  '<div class="leWork"><div class="leTabs">'+buttons('tab',[['cut','Cut & sew','Layers'],['colors','Fabric','Palette'],['print','Embroidery','Grid3X3']],tab)+'</div><div class="leScroll"></div></div>'+
  '<div class="leFooter"><label class="leName">Design name<input id="loomName" maxlength="28" placeholder="Name your design" autocomplete="off" value="'+esc(first)+'"></label>'+
  '<div class="lePrice"><label for="loomPrice">Price in stamps</label><div>'+small('minus','Lower price','Minus')+'<input type="number" min="1" max="5" step="1" id="loomPrice" value="'+cost+'">'+small('plus','Raise price','Plus')+'</div></div>'+
  btn('save','Save design','Check')+'</div>'+
  '<div class="leStatus" hidden role="status"></div><div class="leExit" hidden><div role="dialog" aria-modal="true" aria-label="Discard this draft?"><h3>Leave the studio?</h3><p>You’ll lose any changes you haven’t saved.</p><div>'+btn('stay','Keep editing')+btn('discard','Discard changes')+'</div></div></div></div>');
 const root=$('.leStudio'),pane=$('.leScroll'),nameField=$('#loomName'),priceField=$('#loomPrice');
 $('.sheetHead h2').insertAdjacentHTML('beforebegin',thread);
 $('.sheetHead h2').insertAdjacentHTML('afterend','<div class="leHistory">'+small('undo','Undo','Undo2')+small('redo','Redo','Redo2')+'</div>');
 const current=()=>sheet.open&&sheet.contains(root);
 let timeout;
 const watch=new MutationObserver(()=>{if(!current())stop()});
 function stop(){
  ctrl.abort();watch.disconnect();clearTimeout(timeout);cancelAnimationFrame(frame);
  if(dispose===stop)dispose=null
 }
 dispose=stop;watch.observe(sheet,{childList:true,attributes:true,attributeFilter:['open']});
 const on=(key,cb)=>sheet.addEventListener(key,e=>{if(current())cb(e);else stop()},{signal:ctrl.signal,capture:true});
 const mark=(k,v)=>all('[data-loom="'+k+'"]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.val===String(v)));
 function note(text){
  const el=$('.leStatus');el.hidden=false;el.textContent=text;clearTimeout(timeout);timeout=setTimeout(()=>el.hidden=true,2700)
 }
 function preview(){
  const holder=$('.leItem');holder.className='leItem leMode-'+view+(view==='wear'?' dwActor':'');
  holder.innerHTML=view==='wear'?window.DuskWalker(window.DuskFit(look,g)):window.DuskGarment(g,view);
  holder.setAttribute('aria-label',options.cut[g.cut]+' preview');
  if(view==='wear'){
   const avatar=holder.querySelector('svg');
   avatar.setAttribute('viewBox','-16 -30 152 186');avatar.setAttribute('preserveAspectRatio','xMidYMax meet')
  }
 }
 function schedule(){
  if(!frame)frame=requestAnimationFrame(()=>{frame=0;if(current())preview()})
 }
 function setHistory(){
  $('[data-loom=undo]').disabled=!undo.length;$('[data-loom=redo]').disabled=!redo.length
 }
 function remember(previous){
  if(previous===g||JSON.stringify(previous)===JSON.stringify(g))return;
  undo.push(previous);if(undo.length>100)undo.shift();redo.length=0;setHistory()
 }
 function change(patch,rebuild=true){
  const previous=g;g={...g,...patch};remember(previous);schedule();
  if(rebuild)panel()
 }
 function navigate(src,dest){
  if(!src.length)return;
  dest.push(g);g=src.pop();setHistory();panel();schedule()
 }
 function pieces(){
  return '<div class="leRow leParts">'+buttons('part',Object.entries(partNames),part)+'</div><div class="lePieces">'+options[part].map((label,i)=>{
   const design={...g,[part]:i};
   return '<button type="button" data-loom="pick" data-val="'+i+'" aria-pressed="'+(i===g[part])+'"><span>'+window.DuskGarment(design,'piece')+'</span><b>'+esc(label)+'</b>'+icon('Check',16)+'</button>'
  }).join('')+'</div>'
 }
 function colorControls(c,label){
  return '<div class="leCustom"><label title="Choose a custom color"><i style="background:'+c+'"></i>'+icon('Droplet',18)+'<input type="color" id="loomColor" value="'+c+'" aria-label="'+label+' color"></label><input id="loomHex" value="'+c+'" maxlength="7" spellcheck="false" autocomplete="off" aria-label="'+label+' hex code"></div>'
 }
 function swatch(k,i,c,selected,label){
  return '<button type="button" data-loom="'+k+'" data-val="'+i+'" aria-label="'+esc(label)+'" title="'+esc(label)+'" aria-pressed="'+selected+'" style="--thread:'+c+'"></button>'
 }
 function colorPage(){
  return '<div class="leRow leTones">'+Object.entries(fabricNames).map(([k,v])=>'<button type="button" data-loom="tone" data-val="'+k+'" aria-pressed="'+(tone===k)+'"><i style="background:'+g[k]+'"></i>'+v+'</button>').join('')+'</div>'+
  '<div class="leMix"><div class="leRow leMixHead"><b>Custom color</b>'+colorControls(g[tone],fabricNames[tone])+'</div><div class="leSwatches">'+swatches.map((v,i)=>swatch('swatch',i,v,g[tone]===v,v)).join('')+'</div></div>'+
  '<h3>Fabric combinations</h3><div class="leFabrics">'+fabrics.map(([t,...c],i)=>'<button type="button" data-loom="palette" data-val="'+i+'"><span>'+c.map(x=>'<i style="background:#'+x+'"></i>').join('')+'</span>'+t+'</button>').join('')+'</div>'
 }
 function canvas(){
  return '<div class="leRow leParts leRepeat">'+buttons('repeat',options.repeat.map((t,i)=>[i,t]),g.repeat)+'</div>'+
  '<div class="lePaint"><div class="leGridWrap"><div id="loomGrid" role="grid" aria-label="12 by 12 embroidery canvas" style="--fabric:'+g.base+'">'+
   [...g.pixels].map((v,i)=>'<button type="button" role="gridcell" data-cell="'+i+'" aria-label="Row '+(1+Math.floor(i/12))+', column '+(1+i%12)+'" tabindex="'+(keyCell===i?0:-1)+'"></button>').join('')+'</div></div>'+
  '<div class="leBox"><div class="leTools">'+small('tool','Pencil','Pencil','pen',tool==='pen')+small('tool','Fill','PaintBucket','fill',tool==='fill')+small('tool','Eraser','Eraser','erase',tool==='erase')+small('mirror','Mirror strokes','FlipHorizontal2','',mirror)+small('rotate','Rotate pattern','RotateCcw')+small('clear','Clear canvas','Trash2')+'</div>'+
  '<h3>Thread colors</h3><div class="leSwatches leThreads">'+g.ink.map((v,i)=>swatch('ink',i+1,v,i+1===ink,'Thread '+(i+1))).join('')+'</div>'+colorControls(g.ink[ink-1],'Thread')+
  '<p>Draw on the grid or start with a motif.</p></div></div>'+
  '<h3>Starter motifs</h3><div class="leMotifs">'+motifs.map(([title,p],i)=>'<button type="button" data-loom="motif" data-val="'+i+'" title="'+title+'" aria-label="'+title+'">'+dotArt(p,g.ink)+'</button>').join('')+'</div>'
 }
 function refreshGrid(){
  const board=$('#loomGrid');if(!board)return;
  [...board.children].forEach((cell,i)=>{
   const color=g.ink[+g.pixels[i]-1];
   cell.style.backgroundColor=color||'transparent';
   cell.setAttribute('aria-selected',!!color)
  })
 }
 function panel(top=false){
  const y=top?0:pane.scrollTop;
  pane.innerHTML=tab==='cut'?pieces():tab==='colors'?colorPage():canvas();
  mark('tab',tab);refreshGrid();pane.scrollTop=y
 }
 function tint(v){
  if(!/^#[0-9a-f]{6}$/i.test(v))return;
  const c=v.toLowerCase();
  if(tab==='print'){
   const a=g.ink.slice();a[ink-1]=c;change({ink:a},false);
   $('[data-loom=ink][data-val="'+ink+'"]').style.setProperty('--thread',c);
   all('[data-loom=motif]').forEach((b,i)=>b.innerHTML=dotArt(motifs[i][1],g.ink));refreshGrid()
  }else{
   change({[tone]:c},false);
   $('[data-loom=tone][data-val="'+tone+'"] i').style.background=c;mark('swatch',swatches.indexOf(c))
  }
  $('.leCustom i').style.background=c;$('#loomColor').value=$('#loomHex').value=c
 }
 function brush(start,end){
  const a=g.pixels.split(''),value=String(tool==='erase'?0:ink);
  function touch(i){
   const original=a[i];if(original===value)return;
   if(tool!=='fill'){a[i]=value;return}
   const queue=[i];
   while(queue.length){
    const j=queue.pop();if(a[j]!==original)continue;
    a[j]=value;
    if(j%12)queue.push(j-1);if(j%12<11)queue.push(j+1);
    if(j>=12)queue.push(j-12);if(j<132)queue.push(j+12)
   }
  }
  // Interpolate fast strokes so a quick mouse or finger sweep stays connected.
  const x=start%12,y=Math.floor(start/12),dx=end%12-x,dy=Math.floor(end/12)-y,count=Math.max(1,Math.abs(dx),Math.abs(dy));
  for(let i=0;i<=count;i++){
   const col=Math.round(x+dx*i/count),row=Math.round(y+dy*i/count);
   touch(row*12+col);if(mirror)touch(row*12+11-col)
  }
  const pixels=a.join('');if(pixels===g.pixels)return;
  g={...g,pixels};refreshGrid();schedule()
 }
 function finish(e){
  if(!stroke||e&&stroke.id!==e.pointerId)return;
  remember(stroke.initial);stroke=null
 }
 function costInput(n){
  const v=Math.min(5,Math.max(1,Math.round(+n||1)));priceField.value=v;
  $('[data-loom=minus]').disabled=v<=1;$('[data-loom=plus]').disabled=v>=5
 }
 function discard(){stop();cancel()}
 function leaving(v){
  if(v&&JSON.stringify(g)===start&&nameField.value===first&&+priceField.value===cost){discard();return}
  leave=v;$('.leExit').hidden=!v;
  for(const b of all('.sheetHead,.leStage,.leWork,.leFooter'))b.inert=v;
  if(v)$('[data-loom=stay]').focus()
 }
 function commit(){
  finish();const name=nameField.value.trim();
  if(!name){note('Give your design a name to save it.');nameField.focus();return}
  costInput(priceField.value);
  save({name,price:+priceField.value,design:{...g,ink:g.ink.slice()}});
  if(!current())stop()
 }
 function handle(k,v){
  const n=+v;finish();
  switch(k){
   case 'tab':tab=v;panel(true);break;
   case 'preview':view=v;mark(k,v);schedule();break;
   case 'part':part=v;panel(true);break;
   case 'pick':change({[part]:n},false);mark(k,v);break;
   case 'tone':tone=v;panel();break;
   case 'swatch':tint(swatches[n]);break;
   case 'palette':{
    const [,base,arm,trim]=fabrics[n];change({base:'#'+base,arm:'#'+arm,trim:'#'+trim});break
   }
   case 'repeat':change({repeat:n},false);mark(k,v);break;
   case 'motif':change({pixels:motifs[n][1]});break;
   case 'ink':ink=n;if(tool==='erase')tool='pen';panel();break;
   case 'tool':tool=v;mark(k,v);break;
   case 'mirror':mirror=!mirror;$('[data-loom=mirror]').setAttribute('aria-pressed',mirror);break;
   case 'clear':change({pixels:plain});break;
   case 'rotate':change({pixels:[...g.pixels].map((_,i)=>g.pixels[12*(i%12)+11-Math.floor(i/12)]).join('')});break;
   case 'undo':navigate(undo,redo);break;
   case 'redo':navigate(redo,undo);break;
   case 'minus':case 'plus':costInput(+priceField.value+(k==='plus'?1:-1));break;
   case 'save':commit();break;
   case 'stay':leaving(false);break;
   case 'discard':discard();break
  }
 }
 on('pointerdown',e=>{
  const cell=e.target.closest('[data-cell]');
  if(!cell||stroke||e.button!==0)return;
  e.preventDefault();const i=+cell.dataset.cell;
  stroke={initial:g,id:e.pointerId,last:i};
  $('#loomGrid').setPointerCapture(e.pointerId);brush(i,i)
 });
 on('pointermove',e=>{
  if(!stroke||stroke.id!==e.pointerId||tool==='fill')return;
  const r=$('#loomGrid').getBoundingClientRect();
  const x=Math.floor(12*(e.clientX-r.left)/r.width),y=Math.floor(12*(e.clientY-r.top)/r.height);
  if(x<0||x>11||y<0||y>11||stroke.last===y*12+x)return;
  const i=y*12+x;brush(stroke.last,i);stroke.last=i
 });
 for(const key of ['pointerup','pointercancel','lostpointercapture'])on(key,finish);
 on('keydown',e=>{
  if(leave)return;
  if(e.target.matches('input')){
   if(e.key==='Enter'){e.preventDefault();e.target.blur()}
   return
  }
  if((e.ctrlKey||e.metaKey)&&['z','y'].includes(e.key.toLowerCase())){
   e.preventDefault();handle(e.shiftKey||e.key.toLowerCase()==='y'?'redo':'undo');return
  }
  if(!e.target.hasAttribute('data-cell'))return;
  const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-12,ArrowDown:12}[e.key];
  if(d){
   e.preventDefault();keyCell=Math.max(0,Math.min(143,+e.target.dataset.cell+d));
   e.target.tabIndex=-1;const next=$('#loomGrid').children[keyCell];next.tabIndex=0;next.focus()
  }
 });
 on('click',e=>{
  if(e.target.closest('.sheetHead button:not([data-loom])')||e.target===sheet){
   e.preventDefault();e.stopImmediatePropagation();leaving(!leave);return
  }
  const b=e.target.closest('[data-loom]');
  if(b){e.stopPropagation();handle(b.dataset.loom,b.dataset.val);return}
  if(e.detail===0&&e.target.hasAttribute('data-cell')){
   const prev=g,i=+e.target.dataset.cell;brush(i,i);remember(prev)
  }
 });
 on('cancel',e=>{if(e.target===sheet){e.preventDefault();e.stopImmediatePropagation();leaving(!leave)}});
 on('input',e=>{
  const t=e.target;
  if(t.id==='loomColor')tint(t.value);
  if(t.id==='loomHex')tint('#'+t.value.replace(/^#/,''))
 });
 on('change',e=>{
  const t=e.target;if(t.id==='loomHex')t.value=$('#loomColor').value;
  if(t===priceField)costInput(t.value)
 });
 costInput(cost);setHistory();panel();preview()
};
})();
