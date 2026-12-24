// Exercises the actual HTTP boundary and game database in a disposable process.
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
const server=spawn(process.execPath,['--no-warnings','preview.mjs','--memory','--port','0'],{
  env:{...process.env,GOOGLE_CLIENT_ID:'',APPLE_CLIENT_ID:''},windowsHide:true,stdio:['ignore','pipe','inherit']
});
try{
 const base=(await Promise.race([once(server.stdout,'data').then(([line])=>new URL(String(line).trim()).origin),
    once(server,'exit').then(()=>{throw Error('Preview failed to start')})]));
 function client(){
  let cookie='',profile;
  async function call(path,body,status=200,overrides={}){
   const headers={cookie,origin:base,'content-type':'application/json',
     'X-Dusk-Player':String(profile?.id||''),...overrides};
   const r=await fetch(base+path,{headers,method:body?'POST':'GET',body:body?JSON.stringify(body):undefined});
   assert.match(r.headers.get('content-type')||'',/application\/json/,path+' '+r.status);
   const obj=await r.json();
   assert.equal(r.status,status,path+' '+r.status+' '+(obj.error||''));
   const next=r.headers.get('set-cookie');
   if(next){
    assert.match(next,/HttpOnly/);assert.match(next,/SameSite=Lax/);
    cookie=next.split(';')[0];
   }
   if(obj.saveKey)profile=obj;
   return obj
  }
  return {call,street:(action,b={})=>call('/dusk/street',{action,...b}),
   get user(){return profile}, get cookie(){return cookie}}
 }
 const guest=client(),seller=client(),other=client();
 for(const c of [guest,seller,other]){
   await c.call('/auth/session');assert(c.user.guest);assert.deepEqual(c.user.providers,[]);
 }
 const before=guest.user,oldCookie=guest.cookie;
 assert.notEqual(other.user.saveKey,before.saveKey);
 await guest.call('/auth/profile',{username:'Cedar',bio:'Always at the flower stand'});
 await other.call('/auth/profile',{username:'cedar'},409);
 const shop={kind:'florist',name:'The Rose',tag:'Flowers',host:0,sign:'board',emblem:'star',display:[],
  weather:'rain',sky:'night',awning:'#195656',wall:'#211111',wood:'#973376',trim:'#660009'};
 const item={sku:randomUUID(),slot:0,name:'Iris',price:2,design:{cut:1,sleeve:3,neck:2,hem:3,detail:2,repeat:1,
  base:'#eeeeee',trim:'#ffbb88',arm:'#cceeff',ink:Array(6).fill('#343434'),pixels:'1'.repeat(144)}};
 await seller.street('openBoutique',{shop:{...shop,rack:[item]}});
 await guest.street('publish',{shop,mail:true});
 const bought=await guest.street('buyFashion',{...item,shop:seller.user.id});
 assert.equal(bought.balance,3);assert(bought.receipt);
 const account={username:'Cedar',email:'cedar@example.invalid',password:randomUUID()};
 await guest.call('/auth/signup',{...account,password:'short'},400);
 await guest.call('/auth/signup',account,403,{origin:'https://different.invalid'});
 const saved=await guest.call('/auth/signup',account);
 assert.equal(saved.id,before.id);assert.equal(saved.guest,false);assert.equal(saved.saveKey,before.saveKey);
 assert.equal(saved.bio,'Always at the flower stand');assert.notEqual(oldCookie,guest.cookie);
 await guest.call('/dusk/street',{action:'home'},409,{cookie:oldCookie});
 const home=await guest.street('home');
 assert.equal(home.me.shop.name,shop.name);assert.equal(home.me.balance,3);
 assert.equal((await guest.street('fashion')).purchases[0].receipt,bought.receipt);
 const pub=await other.call('/auth/profile?id='+before.id);
 assert.deepEqual(pub,{id:before.id,username:'Cedar',bio:saved.bio});
 const previous=other.user;
 await other.call('/auth/signup',{...account,username:'Spruce'},409);
 await other.call('/auth/login',{...account,password:randomUUID()},401);
 assert.equal((await other.call('/auth/session')).id,previous.id);
 const login=await other.call('/auth/login',{...account,email:account.email.toUpperCase()});
 assert.equal(login.saveKey,before.saveKey);assert.equal((await other.street('home')).me.balance,3);
 assert.equal((await other.street('fashion')).purchases[0].receipt,bought.receipt);
 await other.call('/dusk/street',{action:'close'},409,{'X-Dusk-Player':String(previous.id)});
 const loggedIn=other.cookie;
 assert.equal((await other.call('/auth/logout',{})).saveKey,previous.saveKey);
 await other.call('/dusk/street',{action:'home'},409,{cookie:loggedIn});
 assert.equal((await other.street('home')).me.balance,5);
 const fresh=await guest.call('/auth/logout',{});
 assert(fresh.guest);assert.notEqual(fresh.id,before.id);
 await guest.call('/auth/login',account);
 assert.equal(guest.user.id,before.id);
 await other.street('block',{shop:before.id});
 await other.call('/auth/profile?id='+before.id,undefined,404);
 console.log('Accounts passed. Guest shop, stamps, purchases and vault key survived upgrade and sign-in. Logout restored the parked guest.');
} finally {
 server.kill();
}
