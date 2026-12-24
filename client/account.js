// A visitor has a server identity before opening this panel. Registration
// attaches credentials to that visitor. Switching players reopens the right vault.
window.DuskAccount=function(ctx){
'use strict';
const {show,close,icon,esc,flash,flush}=ctx;
const online=document.documentElement.hasAttribute('data-street');
const $=selector=>document.querySelector(selector);
const sheet=$('#sheet');
let session=null,channel,notice='',busy=false,leaving=false,checking=false,stale=false;
let mailLink=null;
const formTokens=new WeakMap();
const open=()=>sheet.open&&sheet.dataset.modal==='account';
const nick=s=>s?.username||'Traveler '+s?.id;
const known={google:'Google',apple:'Apple',password:'Email and password'};
const messages={
 created:'Your guest progress is now part of your account.',
 reset:'Password updated. Sign in with your new password.',
 'signed-in':'Welcome back. Your guest is saved in this browser.',
 linked:'Your new sign-in method is ready.',
 unavailable:'This sign-in method is unavailable. Try another way to continue.',
 'already-linked':'That sign-in belongs to another traveler. Choose Sign in to switch players.',
 'not-found':'No traveler found for that sign-in. Create an account to keep this guest.',
 failed:'Couldn’t finish signing in. Your progress is safe. Please try again.'
};
function headers(){
 return {'Content-Type':'application/json','X-Dusk-Player':String(session.id)}
}
async function request(path,body){
 const options={cache:'no-store',signal:AbortSignal.timeout(18000)};
 if(body)Object.assign(options,{method:'POST',headers:headers(),body:JSON.stringify(body)});
 const response=await fetch('/auth/'+path,options);
 const data=await response.json().catch(()=>null);
 if(data?.switched)changedPlayer(true);
 if(!response.ok||!data)throw Error(data?.error||'Dusk couldn’t reach your account. Try again in a moment.');
 return data
}
async function street(payload,options={}){
 if(stale)throw Error('Reload Dusk to reconnect your traveler.');
 const response=await fetch('/dusk/street',{...options,method:'POST',headers:headers(),body:JSON.stringify(payload)});
 if(response.status===409&&!options.keepalive&&!busy){
  const problem=await response.clone().json().catch(()=>null);
  if(problem?.switched)changedPlayer(true)
 }
 return response
}
function chip(){
 if(!online||!session)return '';
 const guest=session.guest;
 return '<button type="button" data-q="account" id="daChip" title="Account &amp; profile">'+
   icon(guest?'BookmarkPlus':'BadgeCheck',21)+'<span><small>'+(guest?'Guest':esc(window.duskCloud?.label||'Account'))+'</small><b>'+
   esc(guest?'Save progress':nick(session))+'</b></span></button>'
}
function update(s){
 session=s;
 const old=$('#daChip');
 if(old)old.outerHTML=chip()
}
function notify(){
 channel?.postMessage('update')
}
function recovery(unsaved){
 draw('Reopen Dusk', '<p class="daHint">'+(stale?'This tab’s account is no longer active. Allow cookies for Dusk and reload to reconnect. ':'')+
  (unsaved?'Your latest changes couldn’t be saved in this tab. Finish any edits or download a private backup before reloading. It includes your journal and drafts in readable form.':'')+'</p>'+
  (unsaved?button('backup','Download private backup','Download'):'')+
  '<div class="daLine">'+button('done','Go back')+button('reload','Reload Dusk','RefreshCw','daPrimary')+'</div>')
}
async function changedPlayer(rejected=false){
 if(leaving||stale)return;
 stale=true;
 leaving=true;
 // Let the app finish writing the old local save. The server also rejects
 // actions from this player if another tab has changed the session.
 const saved=await flush();
 // A missing or rejected cookie also causes a 409. An automatic reload there
 // would keep creating fresh guest records on browsers that block cookies.
 if(saved&&!rejected){location.reload();return}
 leaving=false;
 recovery(!saved)
}
async function refresh(){
 if(!session||document.hidden||leaving||stale||busy||checking)return;
 checking=true;
 try{
  const next=await request('session');
  if(next.saveKey!==session.saveKey||next.id!==session.id||next.guest!==session.guest)return changedPlayer();
  const wasVerified=session.verified;
  update(next);
  if(open()&&wasVerified!==next.verified&&$('.daPrivate'))home()
 }catch{/* Do not discard a playable local scene on a transient disconnect. */}
 finally{checking=false}
}
// Keep single-use secrets out of navigation history, form markup and API URLs.
// The link only opens a confirmation screen. No token is redeemed on a GET.
function takeMailLink(){
 const url=new URL(location.href);
 if(!/^#(?:verify|reset)=/.test(url.hash))return false;
 const params=new URLSearchParams(url.hash.slice(1)),action=params.keys().next().value;
 url.hash='';
 history.replaceState(history.state,'',url);
 const token=params.get(action);
 mailLink={action,token:params.size===1&&/^[a-zA-Z0-9_-]{24,160}$/.test(token)?token:''};
 return true
}
async function start(){
 if(!online)return null;
 takeMailLink();
 if(navigator.cookieEnabled===false)throw Error('Dusk needs cookies.');
 // Serialize initial cookie creation across first-time tabs where available.
 const load=()=>request('session');
 const initial=navigator.locks?await navigator.locks.request('dusk.session',load):await load();
 if(!initial.saveKey||!initial.id)throw Error('Account unavailable');
 session=initial;
 if('BroadcastChannel' in window){
  channel=new BroadcastChannel('dusk.account');
  channel.onmessage=refresh
 }
 document.addEventListener('visibilitychange',refresh);
 window.addEventListener('pageshow',e=>{if(e.persisted)refresh()});
 const url=new URL(location.href),result=url.searchParams.get('account');
 if(result){
  url.searchParams.delete('account');history.replaceState(null,'',url);
  if(Object.hasOwn(messages,result))notice=messages[result];
  notify()
 }
 return session
}
function ready(){
 if(!online)return;
 window.addEventListener('hashchange',()=>{
  if(takeMailLink()&&!busy&&!leaving)mailScreen()
 });
 if(mailLink)mailScreen();
 else if(notice){
  if(notice===messages.reset&&session.guest)credentials('login',notice);
  else home(notice)
 }
 notice=''
}
function button(key,label,img='',style=''){
 return '<button type="button" class="daAction '+style+'" data-da="'+key+'">'+(img?icon(img,17):'')+esc(label)+'</button>'
}
function draw(title,html,message=''){
 show('account',title,'<div class="daPanel">'+(message?'<p class="daNotice" role="status">'+esc(message)+'</p>':'')+
  html+'<div class="daError" role="alert"></div></div>')
}
function error(message){
 const label=open()&&$('.daError');
 if(!label){flash(message,true);return}
 label.textContent=message;label.scrollIntoView({block:'nearest'})
}
function portrait(s,look=s===session?ctx.look():null){
 const title=nick(s);
 return '<section class="daPortrait"><div class="daSky" aria-hidden="true"><i></i><i></i><i></i></div>'+
  '<div class="daFace dwActor">'+(look?window.DuskWalker(look):icon('HouseHeart',34))+'</div><div class="daIdentity"><small>'+
  (s===session?(s.guest?'Guest':'Dusk account'):'Lantern Quay')+' · #'+s.id+'</small><h3>'+esc(title)+'</h3>'+
  (s.bio?'<p>'+esc(s.bio)+'</p>':'')+'</div></section>'
}
function providerForms(mode){
 const linked=session.linked||[];
 const available=['google','apple'].filter(k=>session.providers?.includes(k)&&!linked.includes(k));
 if(!available.length)return '';
 const prompt=mode==='link'?'Link ':'Continue with ';
 return (mode==='link'?'<h3>Add a sign-in method</h3>':'<div class="daOr">or</div>')+
  '<div class="daProviders">'+available.map(k=>'<form method="post" action="/auth/'+k+'/start" data-da-form="provider">'+
  '<input type="hidden" name="mode" value="'+mode+'"><input type="hidden" name="player" value="'+session.id+'">'+
  '<button type="submit" class="daAction">'+prompt+known[k]+'</button></form>').join('')+'</div>'
}
const submit=(label,sym)=>'<button class="daAction daPrimary" type="submit">'+icon(sym,18)+label+'</button>';
function username(){
 return '<label>Public username<input name="username" autocomplete="nickname" maxlength="24" minlength="3" placeholder="Choose a name for the market" required value="'+esc(session.username)+'"></label>'
}
function emailInput(value=''){
 return '<label>Email<input type="email" name="email" autocomplete="username" autocapitalize="none" spellcheck="false" required maxlength="254" placeholder="you@example.com" value="'+esc(value)+'"></label>'
}
function passwordInput(label,create=false,name='password'){
 return '<label>'+label+'<span class="daSecret"><input name="'+name+'" type="password" required autocomplete="'+(create?'new-password':'current-password')+'" '+
  (create?'minlength="12" maxlength="128" placeholder="At least 12 characters"':'placeholder="Your password"')+'>'+
  '<button type="button" data-da="reveal" aria-label="Show password">'+icon('Eye',20)+'</button></span></label>'
}
function credentials(mode,message=''){
 const signup=mode==='signup';
 draw('Account & profile',portrait(session)+
  '<div class="daChoice">'+button('signup','Create account','',signup?'daSelected':'')+button('login','Sign in','',signup?'':'daSelected')+'</div>'+
  '<p class="daHint">'+(signup?'Keep this traveler and sync your rooms, companion, outfits and designs across devices. Your journal stays here unless you choose to sync it.':'Switch to an existing account. Sign out on this browser to return to this guest. The two players stay separate.')+'</p>'+
  '<form data-da-form="'+mode+'" class="daForm">'+(signup?username():'')+emailInput()+passwordInput('Password',signup)+
  submit(signup?'Save guest progress':'Sign in',signup?'BookmarkPlus':'LockKeyholeOpen')+'</form>'+
  (signup?'':'<div class="daLinks daForgot">'+button('forgot','Forgot password?')+'</div>')+
  providerForms(mode)+'<div class="daLinks">'+button('edit','Edit guest profile','Pencil')+button('done','Keep playing as guest')+'</div>',message)
}
function emailDetails(){
 if(!session.email)return '';
 return '<div class="daAddress"><b>'+esc(session.email)+'</b>'+
  (session.verified?'<span class="daVerified">'+icon('BadgeCheck',16)+'Verified</span>':'<span>'+icon('Mail',16)+'Unverified</span>')+'</div>'+
  (!session.mailEnabled?'<p>Email delivery is off. Save recovery codes now so you can reset your password later.</p>':
   !session.verified?'<p>Verify your email to enable password resets by email.</p>':'')+
  '<div class="daLine">'+(session.mailEnabled&&!session.verified?
    '<form data-da-form="resend">'+submit('Resend link','Send')+'</form>':'')+
    button('codes','Recovery codes','ShieldCheck')+'</div>'
}
function home(message=''){
 if(!session)return;
 if(stale)return recovery(true);
 if(session.guest)return credentials('signup',message);
 const methods=(session.linked||[]).filter(k=>Object.hasOwn(known,k)).map(k=>known[k]).join(' · ');
 draw('Account & profile',portrait(session)+
  '<div class="daLine">'+button('edit','Edit public profile','Pencil','daPrimary')+button('done','Back to Dusk','MoonStar')+'</div>'+
  '<div class="daPrivate"><h3>'+icon('LockKeyhole',16)+'Private account details</h3>'+
  '<p>Sign-in methods · '+esc(methods)+'</p>'+emailDetails()+'</div>'+
  providerForms('link')+
  button('sync','Cloud saves · '+(window.duskCloud?.label||'Account'),'CloudMoon','daSync')+
  '<p class="daHint">Your game syncs across devices. Manage private journal sync in Cloud saves.</p>'+
  '<div class="daLinks">'+button('signout','Sign out','Lock')+'</div>',message)
}
function edit(){
 draw('Public profile',portrait(session)+'<p class="daHint">Other travelers can see your username and bio. Keep contact details private.</p>'+
 '<form class="daForm" data-da-form="profile">'+username()+
 '<small>3–24 letters, numbers, spaces, underscores or hyphens</small>'+
 '<label>Bio<textarea rows="3" maxlength="120" placeholder="What brings you to the quay?" name="bio">'+esc(session.bio)+'</textarea></label>'+
 '<div class="daLine">'+button('home','Cancel')+submit('Save profile','Check')+'</div></form>')
}
async function profile(id,look){
 draw('Traveler profile','<p>Opening profile…</p>');
 const frame=$('.daPanel');
 try{
  const user=await request('profile?id='+encodeURIComponent(id));
  if(open()&&frame.isConnected){
   draw('Traveler profile',portrait(user,look)+'<div class="daLine">'+
    (look?'<button class="daAction" data-q="person" data-value="'+id+'">'+icon('ChevronLeft',16)+'Back to traveler</button>':'')+
    button('done','Done','Check','daPrimary')+'</div>')
  }
 }catch(err){if(open()&&frame.isConnected)error(err.message)}
}
const newPassword=()=>passwordInput('New password',true)+passwordInput('Repeat new password',true,'repeat');
function forgot(message=''){
 draw('Recover your account',
   (session.mailEnabled?'<form class="daForm" data-da-form="forgot"><p>Enter your verified email to request a 30-minute reset link.</p>'+emailInput()+submit('Send reset link','Send')+'</form><div class="daOr">or</div>':'<p>Email delivery is off. Enter a recovery code saved from your account.</p>')+
   button('use-code','Use a recovery code','ShieldCheck')+button('login','Back to sign in','ChevronLeft'),message)
}
function resetByCode(){
 draw('Use a recovery code','<form class="daForm" data-da-form="reset">'+emailInput()+
  '<label>Recovery code<input name="code" autocomplete="off" autocapitalize="none" spellcheck="false" required maxlength="40"></label>'+
  newPassword()+'<p>Resetting signs out all devices and retires all previous codes.</p>'+submit('Change password','Lock')+'</form>'+button('forgot','Go back'))
}
function mailScreen(needsPassword=false){
 const {action,token}=mailLink;
 if(!token)return draw('Invalid link','<p>Open the complete link in your email or ask for a fresh link.</p>'+button('home','Back to account'));
 const reset=action==='reset';
 draw(reset?'Reset your password':'Verify your email',
  '<form class="daForm" data-da-form="'+action+'">'+
  (reset?newPassword()+'<p>This signs out every device and retires all recovery codes. Your progress stays with your account.</p>':
    '<p>Confirm this address only if you requested the link from Dusk.</p>'+(needsPassword?passwordInput('Password for the account in the email'):''))+
  submit(reset?'Change password':'Verify email',reset?'Lock':'BadgeCheck')+'</form>'+button('done','Cancel'));
 formTokens.set($('.daForm'),token)
}
function codes(){
 draw('Recovery codes','<p>Keep a set of six codes somewhere private. Each code can reset your password without access to your inbox.</p>'+
  '<form class="daForm" data-da-form="recovery">'+passwordInput('Current password')+
  '<p>Generating a set replaces your old codes. Codes expire after one year.</p>'+submit('Generate new codes','ShieldCheck')+'</form>'+button('home','Back to account'))
}
function showCodes(codes){
 draw('Save these codes','<p>Only shown once. Save them in a password manager or print a copy. Using any one of them retires the entire set.</p>'+
   '<pre class="daCodes">'+esc(codes.join('\n'))+'</pre>'+
   '<div class="daLine">'+button('download-codes','Download codes','Download','daPrimary')+button('home','Done','Check')+'</div>')
}
function downloadCodes(){
 const a=document.createElement('a');
 a.href=URL.createObjectURL(new Blob(['Dusk recovery codes · '+new Date().toLocaleDateString()+'\n'+$('.daCodes').textContent+'\nKeep private. All expire after a year or one password reset.'],{type:'text/plain'}));
 a.download='Dusk-recovery-codes.txt';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
function signout(){
 draw('Sign out?',portrait(session)+'<p class="daHint">Your account will keep your online progress. Dusk will reopen your previous guest on this browser, or create a new guest if there isn’t one.</p>'+
 '<form class="daLine" data-da-form="logout">'+button('home','Stay signed in')+submit('Sign out','Lock')+'</form>')
}
async function send(form){
 if(busy||leaving)return;
 const mode=form.dataset.daForm,body=Object.fromEntries(new FormData(form));
 if(mode==='signup')body.bio=session.bio||'';
 if(body.username)body.username=body.username.trim();
 if(body.email)body.email=body.email.trim();
 busy=true;
 const panel=$('.daPanel');
 panel.setAttribute('aria-busy','true');
 const controls=Array.from(sheet.querySelectorAll('button'));
 controls.forEach(b=>b.disabled=true);$('.daError').textContent='';
 try{
  if(!await flush())return recovery(true);
  if(!open()||!form.isConnected)return;
  if(mode==='reset'){
   if(body.password!==body.repeat)throw Error('The two passwords must match.');
   delete body.repeat
  }
  if(formTokens.has(form))body.token=formTokens.get(form);
  if(['login','logout','provider'].includes(mode)&&window.duskCloud&&!await window.duskCloud.beforeSwitch())
    if(mode!=='logout'||!confirm('Your latest changes are saved only on this browser. Sign out anyway? Return on this device to sync them.'))
     throw Error('Your progress is saved here but hasn’t synced yet. Open Cloud saves to review.');
  if(mode==='provider'){form.submit();return}
  const next=await request(mode,body);
  if(mode==='forgot')return forgot('If this address is verified, a reset link will arrive shortly. Check your spam folder too.');
  if(mode==='recovery')return showCodes(next.codes);
  if(mode==='resend')return home('New verification link sent. It expires in 24 hours.');
  if(mode==='verify'){
   if(next.needsPassword)return mailScreen(true);
   mailLink=null;
   if(next.current)update({...session,verified:true});
   notify();return home('Email verified. You can now reset your password by email.')
  }
  notify();
  if(mode==='reset'){
   mailLink=null;
   if(next.signedOut){leaving=true;location.replace('/?account=reset');return}
   return session.guest?credentials('login',messages.reset):home('Password updated.')
  }
  if(mode==='login'||mode==='logout'||next.id!==session.id||next.saveKey!==session.saveKey){
   leaving=true;location.reload();return
  }
  update(next);
  if(mode==='signup')await window.duskCloud?.registered(next);
  const text=mode==='signup'?'Account created. '+(next.verificationSent?'Check your email to verify your address.':next.mailEnabled?'Couldn’t send your link. Try Resend link.':'Keep recovery codes for password resets.'):'Public profile updated.';
  if(open())home(text);else flash(text)
 }catch(e){
  error(e.name==='TimeoutError'||e.name==='TypeError'?'Dusk couldn’t reach your account. Check your connection and try again.':e.message)
 }finally{
  busy=false;panel.removeAttribute('aria-busy');controls.forEach(b=>b.disabled=false)
 }
}
sheet.addEventListener('submit',event=>{
 if(!event.target.matches('[data-da-form]'))return;
 event.preventDefault();send(event.target)
});
sheet.addEventListener('cancel',e=>{if(busy&&open()){e.preventDefault();e.stopImmediatePropagation()}},{capture:true});
sheet.addEventListener('click',e=>{if(busy&&open()&&e.target===sheet)e.stopImmediatePropagation()},{capture:true});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-da]');if(!b||busy||leaving)return;
 switch(b.dataset.da){
 case 'backup':ctx.backup();break;
 case 'reload':location.reload();break;
 case 'done':close();break;
 case 'home':home();break;
 case 'signup':case 'login':credentials(b.dataset.da);break;
 case 'edit':edit();break;
 case 'signout':signout();break;
 case 'sync':window.duskCloud.open();break;
 case 'forgot':forgot();break;
 case 'use-code':resetByCode();break;
 case 'codes':codes();break;
 case 'download-codes':downloadCodes();break;
 case 'reveal':{
  const input=b.previousElementSibling,visible=input.type==='password';
  input.type=visible?'text':'password';b.ariaLabel=visible?'Hide password':'Show password';
  b.innerHTML=icon(visible?'EyeOff':'Eye',20);break
 }
 }
});
return {get session(){return session},get online(){return online},flushLocal:flush,game:ctx.game,draw,button,flash,start,ready,home,profile,chip,street};
};
