// Dusk owns the session. The cookie is the only bearer credential and the
// browser save namespace is neither an account identifier nor an access token.
import { randomBytes, createHash, scryptSync, timingSafeEqual } from 'node:crypto';
import { Buffer } from 'node:buffer';
import { providers, beginProvider, finishProvider } from './providers.js';

import {saves} from './saves.js';
import {mailEnabled,sendLink} from './mail.js';

const DAY = 86400;
const random = () => randomBytes(32).toString('hex');
const hash = value => createHash('sha256').update(value).digest('hex');
const failure = (status, message) => { throw Object.assign(new Error(message), {status}); };
const secure = req => new URL(req.url).protocol === 'https:';
const cookieName = req => (secure(req) ? '__Host-' : '') + 'dusk_session';
const switched = () => Response.json({switched:true,error:'Your active profile changed. Reload Dusk.'},{status:409});
const life = registered => (registered ? 30 : 365) * DAY;
function cookie(req, token, account) {
  return cookieName(req)+'='+token+'; Path=/; HttpOnly; SameSite=Lax; Max-Age='+life(account)+(secure(req)?'; Secure':'');
}
const secretOf = req => (req.headers.get('cookie') || '').split(/;\s*/)
  .find(t => t.startsWith(cookieName(req)+'='))?.split('=')[1];
const sessionQuery = `SELECT s.id AS sid, s.parked, s.expires, p.id, p.owner, p.username,
 p.bio, p.registered, p.suspended, p.email, p.verified, p.credential_version, (p.google_sub IS NOT NULL) AS google,
 (p.apple_sub IS NOT NULL) AS apple FROM dusk_sessions s JOIN players p ON p.id=s.player
 WHERE s.id=? AND s.expires>?`;
async function lookup(db, id) {
  if (!id) return null;
  const row=await db.prepare(sessionQuery).bind(id,Date.now()).first();
  if (row?.suspended) failure(403,'This profile is paused for review.');
  return row;
}
async function current(req,db) {
  const key=secretOf(req);
  return /^[0-9a-f]{64}$/.test(key||'') ? lookup(db,hash(key)) : null;
}
function info(row,env) {
  return {
    id:row.id, saveKey:hash('local:'+row.owner), guest:!row.registered,
    username:row.username||'', bio:row.bio, email:row.email||'',
    verified:!!row.verified, mailEnabled:mailEnabled(env), providers:providers(env), linked:[row.email&&'password',row.google&&'google',row.apple&&'apple'].filter(Boolean)
  };
}
function respond(env, row, setCookie, extra={}) {
  return Response.json({...info(row,env),...extra},{headers:setCookie?{'Set-Cookie':setCookie}:{}});
}
// Expiring rate buckets store neither the raw address nor the email.
async function throttle(req,db,scope,max,subject=req.headers.get('CF-Connecting-IP')||'local') {
  const now=Date.now(), period=10*60*1000;
  const bucket=hash(scope+':'+subject+':'+Math.floor(now/period));
  const {hits}=await db.prepare(`INSERT INTO auth_limits(bucket,hits,expires) VALUES(?,1,?)
    ON CONFLICT(bucket) DO UPDATE SET hits=hits+1 RETURNING hits`).bind(bucket,now+period).first();
  if (hits>max) failure(429,'Too many attempts. Please try again in a few minutes.');
}
async function guest(req,env) {
  const db=env.DB;
  await throttle(req,db,'guest',90);
  const token=random(),sid=hash(token),owner=random(),now=Date.now();
  await db.batch([
    db.prepare('DELETE FROM auth_limits WHERE expires<=?').bind(now),
    db.prepare('DELETE FROM dusk_sessions WHERE expires<=?').bind(now),
    db.prepare('INSERT INTO players(owner) VALUES(?)').bind(owner),
    db.prepare('INSERT INTO dusk_sessions(id,player,expires) SELECT ?,id,? FROM players WHERE owner=?')
      .bind(sid,now+life(false)*1000,owner)
  ]);
  return respond(env,await lookup(db,sid),cookie(req,token,false));
}
function identity(body) {
  const username=typeof body.username==='string' ? body.username.normalize('NFKC').trim().replace(/ +/g,' ') : '';
  const bio=typeof body.bio==='string' ? body.bio.trim() : '';
  if (!/^[\p{L}\p{N}][\p{L}\p{N} _-]{2,23}$/u.test(username) || /^(?:traveler *\d+|you|system|dusk|admin|moderator)$/i.test(username))
    failure(400,'Choose a name of 3 to 24 letters, numbers, spaces, dashes or underscores.');
  if (bio.length>120 || /[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u202a-\u202e\u2066-\u2069<>@]|https?:|www\.|(?:\d\D{0,2}){7}/iu.test(bio.normalize('NFKC')))
    failure(400,'Keep your bio under 121 characters and leave out links and contact info.');
  return [username,username.toLowerCase(),bio];
}
function credentials(body) {
  const email=typeof body.email==='string'? body.email.trim().toLowerCase():'';
  if (email.length>254 || !/^[^\s@<>]+@[^\s@<>.]+(?:\.[^\s@<>.]+)+$/.test(email))
    failure(400,'Enter a valid email address.');
  const password=body.password;
  if (typeof password!=='string'||password.length<12||password.length>128)
    failure(400,'Choose a password with 12 to 128 characters.');
  return {email,password};
}
// Versioned scrypt record. All costs are server constants, never client input.
function derive(password,salt) {
  return scryptSync(password,Buffer.from(salt,'hex'),32,{N:16384,r:8,p:5,maxmem:32*1024*1024});
}
function encodePassword(password) {
  const salt=randomBytes(16).toString('hex');
  return ['s1',salt,derive(password,salt).toString('hex')].join('$');
}
function matches(password,record) {
  const [version,salt,value]=(record||'').split('$');
  const actual=derive(password,salt||'0'.repeat(32));
  return version==='s1' && timingSafeEqual(actual,Buffer.from(value,'hex'));
}
const tokenDigest=(purpose,value)=>hash('dusk:'+purpose+':'+value);
async function issueLink(env,row,purpose){
  if(!mailEnabled(env))return false;
  const db=env.DB,token=random(),now=Date.now(),digest=tokenDigest(purpose,token);
  const expires=now+(purpose==='reset'?1800:DAY)*1000;
  const [,added]=await db.batch([
    db.prepare('DELETE FROM account_tokens WHERE expires<=? OR (player=? AND purpose=?)').bind(now,row.id,purpose),
    db.prepare(`INSERT INTO account_tokens(digest,player,purpose,created,expires,version)
      SELECT ?,id,?,?,?,credential_version FROM players WHERE id=? AND credential_version=? AND suspended=0`)
      .bind(digest,purpose,now,expires,row.id,row.credential_version)
  ]);
  if(!added.meta.changes)return false;
  if(await sendLink(env,row.email,purpose,token))return true;
  await db.prepare('DELETE FROM account_tokens WHERE digest=?').bind(digest).run();
  return false;
}
async function sendReset(env,email){
  const target=await env.DB.prepare(`SELECT id,email,credential_version FROM players
    WHERE email=? AND verified IS NOT NULL AND password_hash IS NOT NULL AND suspended=0`).bind(email).first();
  if(target)await issueLink(env,target,'reset');
}
async function recovery(req,env,ctx,row,action,b){
  const db=env.DB,now=Date.now();
  const q=(sql,...args)=>db.prepare(sql).bind(...args);
  const bad=()=>failure(400,'This link or code is invalid or has expired.');
  await throttle(req,db,'recovery:'+action,20);
  if(action==='resend'){
    if(!row.email||row.verified)failure(400,'Check your email verification status.');
    await throttle(req,db,'verify-mail',4,row.email);
    if(!await issueLink(env,row,'verify'))failure(400,'Email delivery is unavailable. Try again later.');
    return Response.json({sent:true});
  }
  if(action==='forgot'){
    if(!mailEnabled(env))failure(400,'Email is unavailable. Use a recovery code.');
    const {email}=credentials({email:b.email,password:'unused-value'});
    await throttle(req,db,'reset-mail',4,email);
    const pending=sendReset(env,email).catch(()=>{});
    if(ctx?.waitUntil)ctx.waitUntil(pending);
    else await pending;
    return Response.json({ok:true});
  }
  if(action==='recovery'){
    if(!row.email||!row.registered)failure(400,'Sign in with a password first.');
    await throttle(req,db,'create-codes',6,String(row.id));
    const {password}=credentials({email:row.email,password:b.password});
    const record=await q('SELECT password_hash FROM players WHERE id=? AND credential_version=?',row.id,row.credential_version).first();
    if(!matches(password,record?.password_hash))failure(401,'Check your password.');
    const codes=Array.from({length:6},()=>randomBytes(12).toString('hex'));
    const ops=[q(`DELETE FROM account_tokens WHERE player=? AND purpose='code' AND version=?`,row.id,row.credential_version)];
    for(const code of codes){
      ops.push(q(`INSERT INTO account_tokens(digest,player,purpose,created,expires,version)
        SELECT ?,id,'code',?,?,credential_version FROM players WHERE id=? AND credential_version=? AND
        EXISTS(SELECT 1 FROM dusk_sessions WHERE id=? AND player=players.id AND expires>?) RETURNING player`,
        tokenDigest('code',code),now,now+365*DAY*1000,row.id,row.credential_version,row.sid,now));
    }
    const created=await db.batch(ops);
    if(!created[1].results.length)return switched();
    return Response.json({codes:codes.map(code=>code.toUpperCase().match(/.{4}/g).join('-'))});
  }
  const code=action==='reset'&&typeof b.code==='string';
  const purpose=code?'code':action;
  const secret=code?b.code.replace(/[\s-]/g,'').toLowerCase():b.token;
  if(typeof secret!=='string'||!(code?/^[\da-f]{24}$/:/^[\da-f]{64}$/).test(secret))bad();
  const digest=tokenDigest(purpose,secret);
  const valid=`EXISTS(SELECT 1 FROM account_tokens t WHERE t.player=players.id AND t.digest=?
    AND t.purpose=? AND t.expires>? AND t.version=players.credential_version)`;
  const target=await q('SELECT id,email,credential_version,password_hash FROM players WHERE suspended=0 AND '+valid,digest,purpose,now).first();
  if(!target)bad();
  if(action==='verify'){
    // A verification opened on another device also requires the account password.
    if(target.id!==row.id){
      if(!b.password)return Response.json({needsPassword:true});
      if(!matches(credentials({email:target.email,password:b.password}).password,target.password_hash))bad();
    }
    const [verified]=await db.batch([
      q('UPDATE players SET verified=? WHERE id=? AND verified IS NULL AND '+valid+' RETURNING id',now,target.id,digest,purpose,Date.now()),
      q('DELETE FROM account_tokens WHERE digest=?',digest)
    ]);
    if(!verified.results.length)bad();
    return Response.json({verified:true,current:target.id===row.id});
  }
  const {email,password}=credentials({email:code?b.email:target.email,password:b.password});
  if(target.email!==email)bad();
  const record=encodePassword(password);
  // Consume the token and revoke every existing session in one transaction.
  // The fresh, randomized password record guards the dependent operations.
  const won='EXISTS(SELECT 1 FROM players WHERE id=? AND password_hash=?)';
  const [changed]=await db.batch([
    q('UPDATE players SET password_hash=?,credential_version=credential_version+1 WHERE id=? AND '+valid+' RETURNING id',
      record,target.id,digest,purpose,Date.now()),
    q('DELETE FROM dusk_sessions WHERE player=? AND '+won,target.id,target.id,record),
    q('DELETE FROM account_tokens WHERE player=? AND '+won,target.id,target.id,record)
  ]);
  if(!changed.results.length)bad();
  return Response.json({ok:true,signedOut:target.id===row.id});
}
const collision = e => /UNIQUE constraint failed/i.test(String(e?.message));
const providerCol = name => name==='google'?'google_sub':name==='apple'?'apple_sub':failure(400,'Unknown provider.');
// A successful change rotates the cookie. Transactions bind the old session
// to exactly one transition, even if two tabs submit simultaneously.
async function transition(req,env,row,action,args={}) {
  const db=env.DB, token=random(), sid=hash(token),now=Date.now();
  const operations=[];
  const sql=(statement,...bindings)=>operations.push(db.prepare(statement).bind(...bindings));
  let target=row.id,parked=row.parked, registered=true;
  const stillHere='EXISTS(SELECT 1 FROM dusk_sessions WHERE id=? AND player=? AND expires>?)';
  if (action==='signup'||action==='link') {
    if (action==='signup' ? !!row.registered : !row.registered||row[args.provider]) return null;
    const condition=action==='signup'?'registered IS NULL':'registered IS NOT NULL';
    if (args.provider) {
      const col=providerCol(args.provider);
      sql(`UPDATE players SET ${col}=?, registered=coalesce(registered,?) WHERE id=? AND ${col} IS NULL AND ${condition} AND ${stillHere} RETURNING id`,
          args.subject,now,row.id,row.sid,row.id,now);
    } else {
      sql(`UPDATE players SET email=?,password_hash=?,username=?,name_key=?,bio=?,registered=?
        WHERE id=? AND registered IS NULL AND ${stillHere} RETURNING id`,
          args.email,args.passwordHash,...args.identity,now,row.id,row.sid,row.id,now);
    }
  } else if (action==='login') {
    if (row.registered||!args.id) return null;
    target=args.id;parked=row.id;
  } else if (action==='logout') {
    if (!row.registered) return null;
    target=row.parked;parked=null;registered=false;
    if (!target) {
      const owner=random();
      sql(`INSERT INTO players(owner) SELECT ? WHERE ${stillHere} RETURNING id`,owner,row.sid,row.id,now);
      target=owner;
    }
  } else return null;
  const targetSql=typeof target==='string'?'(SELECT id FROM players WHERE owner=?)':'?';
  sql(`UPDATE dusk_sessions SET id=?,player=${targetSql},parked=?,expires=?
    WHERE id=? AND player=? AND expires>? ${args.passwordHash&&action==='login'?'AND EXISTS(SELECT 1 FROM players WHERE id=? AND password_hash=?)':''} RETURNING id`,
    sid,target,parked,now+life(registered)*1000,row.sid,row.id,now,...(args.passwordHash&&action==='login'?[target,args.passwordHash]:[]));
  const result=await db.batch(operations);
  if (!result.at(-1).results?.length) return null;
  const session=await lookup(db,sid);
  if (!session) return null;
  return {session,setCookie:cookie(req,token,registered)};
}
async function callback(req,env,provider) {
  const redirect=(code,setCookie)=>new Response(null,{status:303,headers:{
    Location:'/?account='+code,'Cache-Control':'no-store','Referrer-Policy':'no-referrer',
    ...(setCookie?{'Set-Cookie':setCookie}:{})
  }});
  if (!providers(env).includes(provider)) return redirect('unavailable');
  try {
    const flow=await finishProvider(req,env,provider);
    const db=env.DB, row=await lookup(db,flow.sessionId);
    if (!row) return redirect('failed');
    const col=providerCol(provider);
    const found=await db.prepare('SELECT id,suspended FROM players WHERE '+col+'=?').bind(flow.subject).first();
    if (flow.mode==='login'&&(!found||found.suspended)) return redirect('not-found');
    if (flow.mode!=='login'&&(found||row[provider])) return redirect('already-linked');
    const change=await transition(req,env,row,flow.mode,{...flow,id:found?.id});
    if(!change)return redirect('failed');
    return redirect(({login:'signed-in',signup:'created',link:'linked'})[flow.mode],change.setCookie);
  } catch(e) { return redirect(collision(e)?'already-linked':'failed'); }
}
export async function body(req,limit) {
  if (!req.body) failure(400,'A request body is required.');
  if (Number(req.headers.get('Content-Length'))>limit) failure(413,'Request too large.');
  let length=0,raw='';
  const decoder=new TextDecoder();
  for await(const chunk of req.body) {
    length+=chunk.byteLength;
    if (length>limit) failure(413,'Request too large.');
    raw+=decoder.decode(chunk,{stream:true});
  }
  return raw+decoder.decode();
}
async function jsonInput(req,limit) {
  if(req.headers.get('Content-Type')?.split(';')[0].trim()!=='application/json')failure(415,'Send JSON.');
  const data=JSON.parse(await body(req,limit));
  if(!data||Array.isArray(data)||typeof data!=='object')failure(400,'Check the request.');
  return data;
}
export async function dispatch(req,env,game,ctx) {
  const url=new URL(req.url),db=env.DB,path=url.pathname;
  const route=path.match(/^\/auth\/(google|apple)\/(start|callback)$/);
  if (route?.[2]==='callback') return callback(req,env,route[1]);
  const get=req.method==='GET';
  if((!get && (req.method!=='POST'||req.headers.get('Origin')!==url.origin)) ||
     ['cross-site','same-site'].includes(req.headers.get('sec-fetch-site')))failure(403,'Open Dusk to continue.');
  const row=await current(req,db);
  if (get&&path==='/auth/session') {
    if(!row)return guest(req,env);
    if(row.expires-Date.now()<life(row.registered)*500){
      await db.prepare('UPDATE dusk_sessions SET expires=? WHERE id=?').bind(Date.now()+life(row.registered)*1000,row.sid).run();
      return respond(env,row,cookie(req,secretOf(req),row.registered));
    }
    return respond(env,row);
  }
  if (!row) return switched();
  if (path==='/auth/save'){
    if(req.headers.get('X-Dusk-Player')!==String(row.id))return switched();
    if(!get)await throttle(req,db,'save',600,String(row.id));
    return saves(req,env,row,jsonInput);
  }
  if (get && path==='/auth/profile') {
    const id=Number(url.searchParams.get('id'));
    if (!Number.isSafeInteger(id)||id<1)failure(400,'Choose a player.');
    const profile=await db.prepare(`SELECT id,coalesce(username,'') AS username,bio FROM players
     WHERE id=? AND suspended=0 AND NOT EXISTS (SELECT 1 FROM blocks WHERE
       (actor=? AND target=?) OR (actor=? AND target=?))`).bind(id,row.id,id,id,row.id).first();
    if(!profile)failure(404,'This player is unavailable.');
    return Response.json(profile);
  }
  if (get)failure(404,'Not found.');
  if (route?.[2]==='start') {
    const provider=route[1];
    if(!providers(env).includes(provider))failure(404,'Provider unavailable.');
    if(req.headers.get('Content-Type')?.split(';')[0]!=='application/x-www-form-urlencoded')failure(415,'Use the account form.');
    const data=new URLSearchParams(await body(req,2048)),mode=data.get('mode');
    if(data.get('player')!==String(row.id)||!!row.registered!==(mode==='link'))return switched();
    await throttle(req,db,'oidc',50);
    return beginProvider(req,env,{provider,mode,sessionId:row.sid});
  }
  if (req.headers.get('X-Dusk-Player')!==String(row.id))return switched();
  if (path==='/dusk/street') {
    const b=await jsonInput(req,32000);
    if(typeof b.action!=='string')failure(400,'Check your request.');
    return Response.json(await game(db,row.owner,b));
  }
  const fields=await jsonInput(req,4096);
  const action=path.substring('/auth/'.length);
  if(['verify','resend','recovery','forgot','reset'].includes(action))return recovery(req,env,ctx,row,action,fields);
  if(!['profile','signup','login','logout'].includes(action))failure(404,'Not found.');
  try {
    if(action==='profile') {
      await throttle(req,db,'profile',30,String(row.id));
      const profile=identity(fields);
      const changed=await db.prepare(`UPDATE players SET username=?,name_key=?,bio=? WHERE id=?
        AND EXISTS(SELECT 1 FROM dusk_sessions WHERE id=? AND player=?) RETURNING id`)
        .bind(...profile,row.id,row.sid,row.id).first();
      if(!changed)return switched();
      return respond(env,{...row,username:profile[0],bio:profile[2]});
    }
    if (!!row.registered!==(action==='logout')) return switched();
    let args={};
    if (action!=='logout') {
      await throttle(req,db,'account',40);
      const {email,password}=credentials(fields);
      await throttle(req,db,'address',12,email);
      if(action==='signup') {
        const profile=identity({bio:row.bio,...fields});
        args={email,identity:profile,passwordHash:encodePassword(password)};
      } else {
        const account=await db.prepare('SELECT id,password_hash,suspended FROM players WHERE email=?').bind(email).first();
        if(!matches(password,account?.password_hash)||account?.suspended)failure(401,'The email or password did not match.');
        args={id:account.id,passwordHash:account.password_hash};
      }
    }
    const change=await transition(req,env,row,action,args);
    if(!change)return switched();
    if(action==='signup'&&mailEnabled(env)){
      const verificationSent=await issueLink(env,change.session,'verify').catch(()=>false);
      return respond(env,change.session,change.setCookie,{verificationSent});
    }
    return respond(env,change.session,change.setCookie);
  }catch(e) {
    if(collision(e))failure(409,action==='profile'?'This username is taken.':'This username or email is already in use. Sign in or choose another.');
    throw e;
  }
}
