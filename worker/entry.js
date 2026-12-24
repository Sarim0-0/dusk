import game from './index.js';
import {dispatch} from './auth.js';

const policy={
 'Cache-Control':'private, no-store',
 'X-Content-Type-Options':'nosniff',
 'X-Frame-Options':'DENY',
 'Referrer-Policy':'no-referrer',
 'Permissions-Policy':'camera=(), microphone=(), geolocation=()',
 'Content-Security-Policy':"default-src 'self'; img-src 'self' blob: data:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'; connect-src 'self'; font-src 'self' data:; media-src 'self' blob: data:; frame-ancestors 'none'; base-uri 'none'; object-src 'none'"
};
export default {
 async fetch(req,env,ctx) {
  const {pathname}=new URL(req.url);
  if((req.method==='GET'||req.method==='HEAD')&&['/','/index.html'].includes(pathname))
    return new Response(req.method==='GET'?GAME_HTML:null,{headers:{...policy,'Content-Type':'text/html; charset=utf-8'}});
  if(pathname!=='/dusk/street'&&!pathname.startsWith('/auth/'))return new Response('Not found',{status:404});
  try {
    const response=await dispatch(req,env,game,ctx);
    for(const [name,value] of Object.entries(policy)) response.headers.set(name,value);
    return response;
  } catch (e) {
    const known=Number.isInteger(e.status)&&e.status>=400&&e.status<500;
    const status=known?e.status:e instanceof SyntaxError?400:500;
    if(status===500)console.error('Dusk request failed',e.name);
    return Response.json({error:known?e.message:status===400?'Check the request.':'Could not complete the request. Try again.'},{status,headers:policy});
  }
 }
};
