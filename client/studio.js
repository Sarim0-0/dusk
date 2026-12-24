// Style studio. A draft lives only while the dialog is open. Named looks save
// independently so a player can design a whole collection before changing.
window.DuskStudio=function(ctx){
'use strict';
const {api,esc,icon,show,close,look,name,original,apply,returnToPerson,tryOn}=ctx;
const S=window.DuskStyle, {styles,scales,clean,proportions}=S;
const base=clean(look),person=!!name,defaultLook=person?clean(original):S.defaultLook;
const model=api.data;
const closet=model.walkCloset ||= [];
const sections=[
 ['Body','Shapes','build size skin'],
 ['Face','Smile','faceShape eyeShape eyes brows lashes nose mouth ears marks blush beard'],
 ['Hair','Wind','cut bangs streak hairpin'],
 ['Clothes','Layers','top outer bottom socks shoes pattern'],
 ['Extras','Gem','hat glasses earrings neck bag wrist belt badge'],
 ['Closet','Bookmark','sets saved palettes files']
];
const titles={build:'Build',size:'Proportions',skin:'Skin tone',faceShape:'Shape',eyeShape:'Eyes',eyes:'Eye details',brows:'Brows',lashes:'Lashes',nose:'Nose',mouth:'Mouth',ears:'Ears',marks:'Details',blush:'Blush',beard:'Facial hair',cut:'Style',bangs:'Bangs',streak:'Highlights',hairpin:'Pins',top:'Tops',outer:'Layers',bottom:'Bottoms',socks:'Socks',shoes:'Shoes',pattern:'Prints',hat:'Hats',glasses:'Glasses',earrings:'Earrings',neck:'Neck',bag:'Bags',wrist:'Hands',belt:'Belts',badge:'Brooches',sets:'Outfits',saved:'Saved',palettes:'Palettes',files:'Import & export'};
const channels={skin:'skin',faceShape:'skin',eyeShape:'iris iris2',eyes:'iris iris2',brows:'browColor',mouth:'lipColor',blush:'blushColor',beard:'beardColor',cut:'hair',bangs:'hair',streak:'dye hair',hairpin:'pinColor',top:'coat accent',outer:'outerColor accent',bottom:'pantsColor',socks:'sockColor',shoes:'shoeColor soleColor',pattern:'patternColor coat',hat:'hatColor hatTrim',glasses:'frameColor metalColor',earrings:'metalColor',neck:'neckColor',bag:'bagColor metalColor',wrist:'gloveColor metalColor',belt:'beltColor metalColor',badge:'metalColor accent'};
const names={skin:'Skin',hair:'Hair',coat:'Fabric',accent:'Trim',dye:'Highlight',hatColor:'Hat',hatTrim:'Hat trim',pinColor:'Pin',iris:'Left eye',iris2:'Right eye',browColor:'Brows',lipColor:'Lips',beardColor:'Beard',frameColor:'Frame',metalColor:'Metal',blushColor:'Cheeks',outerColor:'Layer',pantsColor:'Bottom',sockColor:'Socks',shoeColor:'Shoes',soleColor:'Soles',neckColor:'Neckwear',bagColor:'Bag',gloveColor:'Gloves',patternColor:'Print',beltColor:'Belt',height:'Height',width:'Build width',legLength:'Leg length',headSize:'Head size',eyeSize:'Eye size',eyeGap:'Eye spacing',eyeHeight:'Eye position'};
const swatches={
 skin:'fff0db faddc9 f3b98c e8a375 d0926f ba7651 995839 824734 683a2e 502d2a 3d2527 2a1b21',
 hair:'241a25 413041 5e3338 814434 a85c33 c38958 e7b96d fae1b0 f7ebdb a5a2b5 9f638e 4a7f83',
 iris:'382231 5d3e33 87462f c18538 52714e 397b78 3f6894 334773 855296 ac5b76 a58666 888a9a',
 coat:'3b263e 685585 a35077 c04e49 e58c78 f5b545 f6e3c0 729357 2d9092 386489 374059 26212c'
};
const groups=sections.map(s=>s[2].split(' ')),locks=new Set();
const values=k=>(channels[k]||'').split(' ').filter(Boolean);
const sizes=k=>k==='size'?['height','width','legLength','headSize']:k==='eyes'?['eyeSize','eyeGap','eyeHeight']:[];
const fields=g=>[...new Set(groups[g].flatMap(k=>[...(styles[k]?[k]:[]),...sizes(k),...values(k)]))];
let o={...base},section=2,part='cut',color='hair',pose='',back=false,zoom=false,theme=0,compare=false,linked=o.iris===o.iris2;
let before=[],after=[],editing=null,clothesOnly=false,savedPage=0,toastTimer,timer,lastKey='',lastEdit=0;
const pages=groups.map(a=>a[0]);
const btn=(k,label,sym='',v='',css='',on,only=false)=>'<button type="button" data-studio="'+k+'" data-choice="'+esc(String(v))+'" class="'+css+'" aria-label="'+esc(label)+'" title="'+esc(label)+'"'+(on==null?'':' aria-pressed="'+on+'"')+'>'+(sym?icon(sym,18):'')+(only?'':'<span>'+esc(label)+'</span>')+'</button>';
const action=(k,title,symbol,v='',on)=>btn(k,title,symbol,v,'dsRound',on,true);
const sheet=document.querySelector('#sheet');
const el=q=>sheet.querySelector(q);
const valid=()=>sheet.open&&sheet.dataset.modal==='studio'&&sheet.contains(root);
const deck=['Dusk','Dawn','Woodland','Plain'];
const poses=[['','Still'],['walking','Walk'],['waving','Wave'],['sitting','Sit'],['dancing','Dance']];
const effect=k=>'<div class="ds'+k+'"></div>';
show('studio',person?'Style '+name:'Style studio',
 '<div class="dsStudio"><div class="dsMirror">'+effect('Scene')+
 '<div class="dsStage dwActor"><div class="dsDoll"></div></div>'+
 '<div class="dsCamera">'+action('scene','Change backdrop','Sun')+'<span></span>'+action('zoom','Zoom in','ZoomIn','',false)+action('turn','Turn around','FlipHorizontal2','',false)+'</div>'+
 '<div class="dsPoses">'+poses.map(([k,t])=>btn('pose',t,'',k,'',k==='')).join('')+'</div></div>'+
 '<div class="dsEditor"><div class="dsTabs">'+sections.map(([t,s],i)=>btn('section',t,s,i,'',section===i)).join('')+'</div>'+
 effect('Parts')+'<div class="dsScroll">'+effect('Tools')+effect('Choices')+'</div></div>'+
 '<div class="dsFoot"><div>'+btn('mix','Shuffle','Shuffle')+btn('compare','Compare','Eye','','',false)+'</div><div>'+btn('save','Save look','Bookmark')+btn('wear',person?'Apply':'Wear it','Check','','dsMain')+'</div></div>'+
 '<div class="dsToast" role="status" hidden></div><div class="dsPopup" hidden></div></div>');
const root=el('.dsStudio');
el('.sheetHead h2').insertAdjacentHTML('beforebegin','<span class="dsBrand">'+icon('Palette',24)+'</span>');
el('.sheetHead h2').insertAdjacentHTML('afterend','<div class="dsHistory">'+action('undo','Undo','Undo2')+action('redo','Redo','Redo2')+action('reset','Restore original','RotateCcw')+'</div>');
const $all=q=>Array.from(sheet.querySelectorAll(q));
const pressed=(op,k)=>$all('[data-studio="'+op+'"]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.choice===String(k))));
const toggle=(op,v)=>el('[data-studio="'+op+'"]').setAttribute('aria-pressed',String(v));
const say=t=>{
 const info=el('.dsToast');if(!info)return;
 info.textContent=t;info.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>info.hidden=true,2600)
};
function portrait(v,mode='',preview=false){
 const p=proportions(v),top=p.head;
 let box='-15 -23 150 188';
 if(preview)box='-20 -27 160 190';
 if(mode==='head')box=[-3,top-3,130,106].join(' ');
 if(mode==='face')box=[10,top+22*p.scale,106,82*p.scale].join(' ');
 if(mode==='shirt')box=[-1,p.neck-9,122,Math.max(53,156-p.neck)].join(' ');
 if(mode==='legs')box=[14,p.pelvis-9,94,174-p.pelvis].join(' ');
 if(mode==='shoes')box='22 125 78 38';
 return window.DuskWalker(v).replace('viewBox="0 0 120 160"','viewBox="'+box+'"')
}
function stage(){
 const v=compare?base:o,doll=el('.dsDoll');
 const p=proportions(v);
 doll.innerHTML=portrait(v,zoom?'head':'',true);
 const a=el('.dsStage');a.className='dsStage dwActor '+pose+(back?' back':'')+(zoom?' dsZoom':'');
 if(!zoom){
  // Keep the boots on the fitting dais while the head and torso change size.
  const box=[-22,Math.min(-18,p.head-12),164,155-Math.min(-18,p.head-12)].join(' ');
  const svg=doll.firstElementChild;
  svg.setAttribute('viewBox',box);svg.setAttribute('preserveAspectRatio','xMidYMax meet')
 }
 el('[data-studio=undo]').disabled=!before.length;el('[data-studio=redo]').disabled=!after.length;
 toggle('compare',compare);toggle('turn',back);toggle('zoom',zoom);pressed('pose',pose);
 el('[data-studio=zoom]').innerHTML=icon(zoom?'ZoomOut':'ZoomIn',18);
 el('[data-studio=zoom]').title=el('[data-studio=zoom]').ariaLabel=zoom?'Zoom out':'Zoom in';
 el('.dsMirror').classList.toggle('dsComparing',compare)
}
function background(){
 el('.dsScene').innerHTML=window.DuskMirrorArt(theme);
 el('.dsCamera>span').textContent=deck[theme]
}
function colorList(k){
 const tone=['skin'].includes(k)?'skin':['hair','beardColor','browColor','dye'].includes(k)?'hair':/^iris/.test(k)?'iris':'coat';
 return swatches[tone].split(' ').map(x=>'#'+x)
}
function paintControls(){
 const keys=values(part);
 if(!keys.length)return '';
 if(!keys.includes(color))color=keys[0];
 const c=o[color];
 return '<div class="dsTints"><div class="dsInks">'+keys.map(k=>'<button data-studio="color" data-choice="'+k+'" aria-pressed="'+(color===k)+'"><i style="background:'+o[k]+'"></i>'+names[k]+'</button>').join('')+
 (keys.includes('iris2')?btn('match','Match eyes',linked?'Lock':'LockOpen','','dsLink',linked):['beardColor','browColor'].includes(color)?btn('matchhair','Match hair','Blend','','dsLink'):'')+
 '</div><div class="dsColorRow"><div class="dsSwatches">'+colorList(color).map(x=>'<button type="button" data-studio="swatch" data-choice="'+x+'" title="'+x+'" aria-label="Choose '+x+'" aria-pressed="'+(x===c)+'" style="--tint:'+x+'"></button>').join('')+
 '</div><label class="dsCustom" title="Custom color"><input aria-label="Custom '+names[color]+' color" type="color" value="'+c+'" data-dye="'+color+'">'+icon('Palette',18)+'</label>'+
 '<input aria-label="Hex color" class="dsHex" value="'+c+'" maxlength="7" spellcheck="false"></div></div>'
}
function sliders(){
 return sizes(part).map(k=>'<label class="dsSlider"><span>'+names[k]+'<output>'+o[k]+(k==='eyeHeight'?'':'%')+'</output></span><input type="range" data-scale="'+k+'" min="'+scales[k][0]+'" max="'+scales[k][1]+'" value="'+o[k]+'"></label>').join('')
}
function previewChoice(k,n){
 const v={...o,[k]:n};
 if(['top','pattern'].includes(k))delete v.garment;
 // Show the edited piece clearly even when another layer would hide it.
 if(['cut','bangs','hairpin','streak'].includes(k)){v.hat=0;if(k==='cut'&&n===19)v.bangs=0}
 if(k==='bangs'&&v.cut===19)v.cut=1;
 if(k==='streak'&&[11,19].includes(v.cut))v.cut=4;
 if(['eyeShape','brows','lashes','nose','marks'].includes(k))v.glasses=0;
 if(['pattern','top','badge','belt','wrist','neck'].includes(k)){
  v.outer=0;v.bag=1;if(k!=='neck')v.neck=1
 }
 if(k==='bottom'){v.outer=0;v.bag=1}
 if(['shoes','socks'].includes(k)){v.bottom=2;v.outer=0;v.bag=1;if(k==='socks')v.shoes=3}
 if(k==='bag'){v.outer=0;v.neck=1}
 if(section===1||section===2||['glasses','earrings','hat'].includes(k))return portrait(v,section===1||k==='glasses'||k==='earrings'?'face':'head');
 if(k==='build')return portrait(v);
 return portrait(v,k==='shoes'?'shoes':k==='bottom'||k==='socks'?'legs':'shirt')
}
function tile(action,id,title,picture,selected=false){
 return '<button class="dsTile" data-studio="'+action+'" data-choice="'+id+'" aria-label="'+esc(title)+'" aria-pressed="'+selected+'"><span class="dsArt">'+picture+'</span><span>'+esc(title)+'</span>'+icon('Check',14)+'</button>'
}
function choices(){
 const items=el('.dsChoices');
 if(section===5){collection(items);return}
 items.innerHTML=(o.garment&&section===3?'<div class="dsMode">'+btn('takeOff','Remove custom piece','Layers')+'</div>':'')+(styles[part]?'<div class="dsTiles" data-crop="'+part+'">'+styles[part].map((title,i)=>tile('pick',i,title,previewChoice(part,i),o[part]===i&&(!o.garment||!['top','pattern'].includes(part)))).join('')+'</div>':'')
}
function editor(reset=false){
 clearTimeout(timer);
 const pane=el('.dsScroll'),y=reset?0:pane.scrollTop;
 pressed('section',section);
 el('.dsParts').innerHTML='<div class="dsChips">'+groups[section].map(k=>btn('part',titles[k],'',k,'',part===k)).join('')+'</div>'+
 (section===5?'':'<div class="dsRandom">'+action('random','Randomize '+sections[section][0].toLowerCase(),'Wand2')+action('lock','Keep '+sections[section][0].toLowerCase()+' when shuffling',locks.has(section)?'Lock':'LockOpen','',locks.has(section))+'</div>');
 el('.dsTools').innerHTML=paintControls()+sliders()+
 (part==='skin'?'<p>Choose a swatch or use the palette to mix your own shade.</p>':'')+
 (sizes(part).length?btn('normal','Reset proportions','RotateCcw','','dsSoft'):'');
 choices();pane.scrollTop=y;
 const selected=el('.dsChips [aria-pressed=true]');if(selected&&el('.dsChips').scrollWidth>el('.dsChips').clientWidth)selected.scrollIntoView({inline:'nearest',block:'nearest'});
 if(reset&&!values(part).length){
  const active=el('.dsTile[aria-pressed=true]');
  if(active&&active.offsetTop+active.offsetHeight>pane.clientHeight)pane.scrollTop=Math.max(0,active.offsetTop-pane.clientHeight+active.offsetHeight+12)
 }
}
function change(patch,key=''){
 const next=clean(patch.v===2?patch:{...o,...patch});
 if(JSON.stringify(next)===JSON.stringify(o))return;
 if(!key||key!==lastKey||performance.now()-lastEdit>900){
  before.push(o);if(before.length>75)before.shift()
 }
 lastKey=key;lastEdit=performance.now();o=next;after=[];compare=false;
 if(o.iris!==o.iris2)linked=false;
 stage();
}
function paint(c,typing=false){
 if(!/^#[a-f0-9]{6}$/i.test(c))return;
 const patch={[color]:c};
 if(linked&&['iris','iris2'].includes(color))patch.iris=patch.iris2=c;
 for(const k of ['browColor','beardColor'])if(color==='hair'&&o[k]===o.hair)patch[k]=c;
 change(patch,typing?color:'');
 if(!typing){editor();return}
 el('.dsHex').value=c;el('[data-dye]').value=c;
 for(const b of $all('.dsInks i'))b.style.background=o[b.parentElement.dataset.choice];
 pressed('swatch',c);
 clearTimeout(timer);timer=setTimeout(()=>{if(valid())choices()},175)
}
function collection(items){
 if(part==='sets'){
  items.innerHTML='<div class="dsTiles dsSets">'+S.outfits.map(([label,set],i)=>tile('outfit',i,label,portrait(S.dressOnly(o,set)),JSON.stringify(S.dressOnly(o,set))===JSON.stringify(o))).join('')+'</div>';
 }else if(part==='palettes'){
  items.innerHTML='<p>Recolor your outfit, shoes and accessories together.</p><div class="dsPaletteList">'+S.palettes.map(([n,...a],i)=>'<button data-studio="palette" data-choice="'+i+'"><span>'+a.map(c=>'<i style="background:'+c+'"></i>').join('')+'</span>'+n+'</button>').join('')+'</div>';
 }else if(part==='files'){
  items.innerHTML='<div class="dsFiles"><h3>Take your look with you</h3><p>Export your current look as a Dusk file. Open it here on another device to try it on. Only the appearance is included.</p><div>'+btn('export','Export look','Download')+btn('import','Open look','Upload')+'</div><h3>Move your closet</h3><p>A closet file includes the names and designs of your saved looks. Importing adds new entries and keeps your existing collection.</p><div>'+btn('pack','Export closet','FolderOpen')+btn('unpack','Import closet','Upload')+'</div><input id="dsFile" hidden type="file" accept=".json,application/json"><h3>Character artwork</h3><p>Save a full-length transparent portrait with the current outfit. Use the turn control for a back view.</p>'+btn('png','Download PNG','ImageDown')+'</div>'
 }else{
  savedPage=Math.min(savedPage,Math.max(0,Math.ceil(closet.length/16)-1));
  const paging=closet.length>16?'<div class="dsMode">'+(savedPage?btn('page','Previous','',-1):'')+'<span>'+(savedPage+1)+' / '+Math.ceil(closet.length/16)+'</span>'+(savedPage*16+16<closet.length?btn('page','Next','',1):'')+'</div>':'';
  const mode=paging+'<div class="dsMode">'+btn('full','Full look','','','',!clothesOnly)+btn('clothes','Outfit only','','','',clothesOnly)+'</div>';
  items.innerHTML=closet.length?mode+'<div class="dsTiles dsSaves">'+closet.slice(savedPage*16,savedPage*16+16).map(({name,look},j)=>{
   const i=j+savedPage*16;
   return '<article>'+tile('load',i,name,portrait(clean(look)),JSON.stringify(clean(look))===JSON.stringify(o))+'<div>'+action('rename','Rename','Pencil',i)+action('replace','Update with current look','Save',i)+action('delete','Remove','Trash2',i)+'</div></article>'
  }).join('')+'</div>':'<div class="dsFiles"><h3>Your closet is ready</h3><p>Save a complete look, then wear it again or borrow just its outfit. Your collection stays in this browser.</p>'+btn('save','Save first look','Bookmark')+'</div>'
  if(ctx.openPieces)items.insertAdjacentHTML('afterbegin','<div class="dsMode">'+btn('pieces','Clothing shop & purchases','Layers')+'</div>')
 }
}
function popup(k,i){
 const dialog=el('.dsPopup'),item=closet[i],input=k==='save'||k==='rename';
 const [label,caption,confirm]={
  save:['Save look','Give this look a name for your closet.','Save look'],
  rename:['Rename look','Choose a new name for this look.','Rename'],
  replace:['Update look','Replace “'+item?.name+'” with the current design?','Update'],
  delete:['Remove look','Remove “'+item?.name+'” from this closet? Your current appearance stays the same.','Remove'],
  reset:['Restore original',person?'Return '+name+' to their original design?':'Return to the original Dusk traveler? You can undo this before wearing it.','Restore'],
  discard:['Leave the studio?','Your unsaved edits will be discarded. Saved looks stay in your closet.','Discard changes']
 }[k];
 editing={k,i,prior:document.activeElement};
 dialog.innerHTML='<div role="dialog" aria-modal="true" aria-label="'+esc(label)+'"><h3>'+esc(label)+'</h3><p>'+esc(caption)+'</p>'+(input?'<input id="dsName" aria-label="Look name" value="'+esc(k==='rename'?item.name:'Look '+(closet.length+1))+'" maxlength="36" autocomplete="off">':'')+'<div>'+btn('cancel','Cancel')+btn('confirm',confirm,'Check','','dsMain')+'</div></div>';
 dialog.hidden=false;
 for(const b of sheet.querySelectorAll('.sheetHead,.dsMirror,.dsEditor,.dsFoot'))b.inert=true;
 const entry=el('#dsName');(entry||el('[data-studio=cancel]')).focus();entry?.select()
}
function hide(){
 const {prior}=editing;editing=null;el('.dsPopup').hidden=true;el('.dsPopup').innerHTML='';
 for(const b of sheet.querySelectorAll('.sheetHead,.dsMirror,.dsEditor,.dsFoot'))b.inert=false;
 if(prior?.isConnected)prior.focus({preventScroll:true})
}
function confirmEdit(){
 const {k,i}=editing;
 const text=el('#dsName')?.value.trim();
 if(text===''){el('#dsName').focus();return}
 hide();
 if(k==='discard'){exit();return}
 if(k==='reset'){change(defaultLook);editor(true);return}
 if(k==='delete')closet.splice(i,1);
 if(k==='save'){closet.unshift({name:text,look:clean(o)});savedPage=0}
 if(k==='replace')closet[i].look=clean(o);
 if(k==='rename')closet[i].name=text;
 api.saveMarketNow().then(ok=>{if(ok&&valid())say(k==='delete'?'Look removed':k==='save'?'Saved “'+text+'” to your closet':'Closet updated')});
 if(part==='saved')editor()
}
const random=a=>a[Math.floor(Math.random()*a.length)];
function vary(all){
 const patch={},p=S.palette(Math.floor(Math.random()*S.palettes.length));
 const keep=new Set(Array.from(locks).flatMap(g=>fields(g)));
 for(const g of all?[0,1,2,3,4]:[section]){
  if(g===5||all&&locks.has(g))continue;
  for(const k of fields(g)){
   if(all&&keep.has(k))continue;
   if(styles[k]){
    const skip=['beard','glasses','earrings','hat','badge','pattern','outer','hairpin','belt','wrist','marks','streak'].includes(k);
    patch[k]=skip&&Math.random()<.55?0:Math.floor(Math.random()*styles[k].length)
   }else if(p[k])patch[k]=p[k];
   else if(['skin','iris','hair'].includes(k))patch[k]=random(colorList(k));
   else if(scales[k]){
    const [a,b]=scales[k];patch[k]=Math.round((a+b)/2+(Math.random()-.5)*(b-a)*.65)
   }
  }
 }
 if(patch.iris)patch.iris2=patch.iris;
 if(!keep.has('browColor')||!all&&section===1){
  if(all||section===1)patch.beardColor=patch.browColor=patch.hair||o.hair
 }
 if(patch.cut===19)patch.bangs=0;
 if(patch.top!=null)patch.garment=null;
 if(all&&locks.size===5){say('Unlock a category to shuffle');return}
 change(patch);editor(true);
 if(all&&locks.size)say('Kept '+Array.from(locks).map(k=>sections[k][0]).join(', '))
}
async function savePNG(){
 const p=proportions(o),y=Math.min(-34,p.head-10);
 const markup=window.DuskWalker(o).replace('viewBox="0 0 120 160"','viewBox="-35 '+y+' 190 '+(170-y)+'" width="1140" height="'+(170-y)*6+'"')
  .replace('<defs>', '<style>.dwHappy,.'+(back?'dwFront,.dwPouch':'dwBack')+'{display:none}</style><defs>');
 const raw=URL.createObjectURL(new Blob([markup],{type:'image/svg+xml'}));
 try{
  const img=new Image();img.src=raw;await img.decode();
  const canvas=document.createElement('canvas');canvas.width=img.width;canvas.height=img.height;canvas.getContext('2d').drawImage(img,0,0);
  canvas.toBlob(blob=>{if(blob)api.download(blob,'Dusk-traveler.png');else say('Could not save this portrait')})
 }catch{say('Could not save this portrait')}finally{URL.revokeObjectURL(raw)}
}
async function loadCloset(f){
 if(!f)return;
 try{
  if(f.size>8*1024*1024)throw Error();
  const r=JSON.parse(await f.text());
  if(!valid())return;
  if(r.format!=='DuskCloset1'||!Array.isArray(r.items)||r.items.length>5000)throw Error();
  const known=new Set(closet.map(item=>JSON.stringify([item.name,clean(item.look)]))),fresh=[];
  for(const item of r.items){
   if(typeof item?.name!=='string'||!item.name.trim()||item.name.length>36||!S.validate(item.look))throw Error();
   const name=item.name.trim(),look=clean(item.look),key=JSON.stringify([name,look]);
   if(!known.has(key))fresh.push({name,look});
   known.add(key)
  }
  if(!fresh.length){say('No new looks to add');return}
  closet.unshift(...fresh);const ok=await api.saveMarketNow();
  if(valid()&&ok)say('Added '+fresh.length+' saved '+(fresh.length===1?'look':'looks'))
 }catch{say('Choose a valid Dusk closet file.')}
}
async function loadFile(f){
 if(!f)return;
 try{
  if(f.size>24576)throw Error();
  const r=JSON.parse(await f.text());
  if(!valid())return;
  if(r.format!=='DuskLook1'||!S.validate(r.look))throw Error();
  change(r.look);say('Look imported. Save or wear it to keep it.')
 }catch{say('Choose a valid Dusk look file.')}
}
function history(undo){
 const src=undo?before:after,dest=undo?after:before;
 if(!src.length)return;dest.push(o);o=src.pop();compare=false;lastKey='';
 if(o.iris!==o.iris2)linked=false;
 stage();editor()
}
function exit(){controller.abort();if(person)returnToPerson();else close()}
function dismiss(){
 if(editing){hide();return}
 if(JSON.stringify(base)!==JSON.stringify(o))popup('discard');else exit()
}
function handle(k,v){
 const n=+v;
 switch(k){
 case 'section':section=n;part=pages[n];editor(true);break;
 case 'part':part=pages[section]=v;editor(true);break;
 case 'color':
  color=v;if(v==='iris2'&&linked)linked=false;
  editor();break;
 case 'match':linked=!linked;if(linked)change({iris2:o.iris});editor();break;
 case 'matchhair':change({[color]:o.hair});editor();break;
 case 'swatch':paint(v);break;
 case 'normal':change(Object.fromEntries(sizes(part).map(k=>[k,S.defaultLook[k]])));editor();break;
 case 'pieces':
  if(JSON.stringify(o)!==JSON.stringify(base))return say('Apply or undo changes before opening your collection.');
  controller.abort();ctx.openPieces();break;
 case 'takeOff':change({garment:null,receipt:0});editor();break;
 case 'pick':{
   const patch={[part]:n};
   const removes=o.garment&&['top','pattern'].includes(part);
   if(removes)patch.garment=null;
   if(part==='cut'&&n===19)patch.bangs=0;
   if(part==='bangs'&&n&&o.cut===19)patch.cut=1;
   if(part==='streak'&&n&&[11,19].includes(o.cut))patch.cut=4;
   if(section===2&&n!==o[part]&&[2,5,6,9,10,11,12,15,16,17].includes(o.hat))say('Try removing your hat to see more of the hair');
   change(patch);if(removes)editor();else pressed('pick',n);break
 }
 case 'outfit':change(S.dressOnly(o,S.outfits[n][1]));choices();break;
 case 'palette':change(S.palette(n));say(S.palettes[n][0]+' colors applied');break;
 case 'load':change(clothesOnly?S.dressOnly(o,closet[n].look):closet[n].look);choices();break;
 case 'page':savedPage+=n;editor(true);break;
 case 'full':case 'clothes':clothesOnly=k==='clothes';editor();break;
 case 'mix':vary(true);break;
 case 'random':vary(false);break;
 case 'lock':
  if(locks.has(section))locks.delete(section);else locks.add(section);
  say(sections[section][0]+(locks.has(section)?' protected from Shuffle':' unlocked'));editor();break;
 case 'undo':case 'redo':history(k==='undo');break;
 case 'scene':theme=(theme+1)%4;background();break;
 case 'pose':pose=v;stage();break;
 case 'zoom':zoom=!zoom;stage();break;
 case 'turn':back=!back;stage();break;
 case 'compare':compare=!compare;stage();break;
 case 'reset':case 'save':case 'rename':case 'delete':case 'replace':popup(k,n);break;
 case 'cancel':hide();break;
 case 'confirm':confirmEdit();break;
 case 'wear':
  controller.abort();apply(person&&JSON.stringify(o)===JSON.stringify(defaultLook)?null:clean(o));break;
 case 'export':api.download(new Blob([JSON.stringify({format:'DuskLook1',look:o},null,2)],{type:'application/json'}),'Dusk-look.json');break;
 case 'pack':
  if(!closet.length){say('Save a look to start a closet');break}
  api.download(new Blob([JSON.stringify({format:'DuskCloset1',items:closet})],{type:'application/json'}),'Dusk-closet.json');break;
 case 'import':case 'unpack':el('#dsFile').dataset.kind=k;el('#dsFile').value='';el('#dsFile').click();break;
 case 'png':savePNG();break
 }
}
const controller=new AbortController(),on=(event,f)=>sheet.addEventListener(event,e=>{
 if(!valid()){controller.abort();return}
 f(e)
},{capture:true,signal:controller.signal});
on('click',e=>{
 if(e.target.closest('[data-do=close]')||e.target===sheet){
  e.stopImmediatePropagation();e.preventDefault();dismiss();return
 }
 const b=e.target.closest('button[data-studio]');if(b)handle(b.dataset.studio,b.dataset.choice)
});
on('cancel',e=>{
 // Native file inputs emit a cancel event too. Keep the studio open.
 e.stopImmediatePropagation();
 if(e.target===sheet){e.preventDefault();dismiss()}
});
on('keydown',e=>{
 if(editing&&e.key==='Enter'&&e.target.id==='dsName'){e.preventDefault();confirmEdit();return}
 if(editing||e.target.matches('input'))return;
 if((e.ctrlKey||e.metaKey)&&['z','y'].includes(e.key.toLowerCase())){
  e.preventDefault();history(!e.shiftKey&&e.key.toLowerCase()==='z')
 }
});
on('input',e=>{
 const b=e.target,k=b.dataset.scale;
 if(k){change({[k]:+b.value},k);b.closest('label').querySelector('output').textContent=b.value+(k==='eyeHeight'?'':'%')}
 if(b.dataset.dye)paint(b.value,true);
 if(b.classList.contains('dsHex'))paint('#'+b.value.replace('#',''),true)
});
on('change',e=>{
 const b=e.target;
 if(b.classList.contains('dsHex'))b.value=o[color];
 if(b.id==='dsFile')(b.dataset.kind==='unpack'?loadCloset:loadFile)(b.files[0])
});
stage();background();
if(tryOn){
 change(S.dressOnly(base,clean({...tryOn,garment:null})));section=3;part='top';
 say(tryOn.garment?'Designer pieces stay with their owner. Try the other layers.':'Trying on their outfit. Choose Wear it to keep it.')
}
editor(true)
};
