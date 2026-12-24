// OIDC authorization-code flow. The only identity returned to Dusk is the
// provider + its stable subject. Emails, names and access tokens stay out of DB.
import {base64url, createRemoteJWKSet, importPKCS8, jwtVerify, SignJWT} from 'jose';

// Pinned endpoints from each issuer's /.well-known/openid-configuration.
const issuers = {
  google: {
    required: ['GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET'],
    issuer: ['https://accounts.google.com', 'accounts.google.com'],
    authorize: 'https://accounts.google.com/o/oauth2/v2/auth',
    token: 'https://oauth2.googleapis.com/token',
    keys: createRemoteJWKSet(new URL('https://www.googleapis.com/oauth2/v3/certs'))
  },
  apple: {
    required: ['APPLE_CLIENT_ID', 'APPLE_TEAM_ID', 'APPLE_KEY_ID', 'APPLE_PRIVATE_KEY'],
    issuer: ['https://appleid.apple.com'],
    authorize: 'https://appleid.apple.com/auth/authorize',
    token: 'https://appleid.apple.com/auth/token',
    keys: createRemoteJWKSet(new URL('https://appleid.apple.com/auth/keys'))
  }
};
const lifetime = 600;
const random = () => base64url.encode(crypto.getRandomValues(new Uint8Array(32)));
const hash = async s => base64url.encode(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))));
function reject() {
  throw Object.assign(new Error('Could not finish sign-in. Start again from Dusk.'), {status: 400});
}

export function providers(env) {
  return Object.keys(issuers).filter(p => issuers[p].required.every(k =>
    typeof env[k] === 'string' && env[k].trim().length > 0));
}

function config(req, env, provider, step) {
  if (!providers(env).includes(provider)) reject();
  const url = new URL(req.url), {origin, hostname, pathname} = url;
  const secure = url.protocol === 'https:';
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(hostname);
  if ((!secure && !local) || (provider === 'apple' && (local || !secure))) reject();
  if (env.PUBLIC_ORIGIN && env.PUBLIC_ORIGIN.replace(/\/$/, '') !== origin) reject();
  if (pathname !== '/auth/' + provider + '/' + step) reject();
  return {
    origin, secure, spec: issuers[provider], clientId: env[issuers[provider].required[0]],
    cookie: (secure ? '__Host-' : '') + 'dusk_oauth_' + provider,
    redirect: origin + '/auth/' + provider + '/callback'
  };
}

// The caller supplies a validated session hash and explicitly selected intent.
// Keep a separate short-lived browser binding because Apple's cross-site POST
// will not include a normal SameSite=Lax session cookie.
export async function beginProvider(req, env, {provider, mode, sessionId}) {
  const {origin, secure, spec, clientId, cookie, redirect} = config(req, env, provider, 'start');
  if (req.method !== 'POST' || req.headers.get('Origin') !== origin || !sessionId ||
      !['signup', 'login', 'link'].includes(mode)) reject();
  const state = random(), nonce = random(), browser = random(), now = Date.now();
  const verifier = provider === 'google' ? random() : '';
  const params = new URLSearchParams({
    client_id: clientId, redirect_uri: redirect, response_type: 'code', scope: 'openid', state, nonce
  });
  if (provider === 'google') {
    params.set('code_challenge_method', 'S256');
    params.set('code_challenge', await hash(verifier));
    params.set('prompt', 'select_account');
  } else {
    params.set('response_mode', 'form_post');
  }
  await env.DB.batch([
    env.DB.prepare('DELETE FROM oauth_flows WHERE expires <= ?').bind(now),
    env.DB.prepare(`INSERT INTO oauth_flows (state, provider, mode, session_id, binding, nonce, verifier, expires)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
      .bind(state, provider, mode, sessionId, await hash(browser), nonce, verifier, now + lifetime * 1000)
  ]);
  const flags = (secure ? '; Secure' : '') + (provider === 'apple' ? '; SameSite=None' : '; SameSite=Lax');
  return new Response(null, {status: 303, headers: {
    Location: spec.authorize + '?' + params,
    'Set-Cookie': cookie + '=' + browser + '; Path=/; HttpOnly; Max-Age=' + lifetime + flags,
    'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer'
  }});
}

async function appleSecret(env) {
  const key = await importPKCS8(env.APPLE_PRIVATE_KEY.trim().replace(/\\n/g, '\n'), 'ES256');
  return new SignJWT({})
    .setProtectedHeader({alg: 'ES256', kid: env.APPLE_KEY_ID})
    .setAudience(issuers.apple.issuer[0]).setIssuer(env.APPLE_TEAM_ID)
    .setSubject(env.APPLE_CLIENT_ID).setIssuedAt().setExpirationTime('5m').sign(key);
}

async function callbackParams(req, provider) {
  if (provider === 'google') {
    if (req.method !== 'GET' || req.url.length > 16384) reject();
    return new URL(req.url).searchParams;
  }
  if (req.method !== 'POST' || !req.body ||
      req.headers.get('content-type')?.split(';')[0].trim() !== 'application/x-www-form-urlencoded') reject();
  let length = 0, body = '';
  const decoder = new TextDecoder();
  for await (const chunk of req.body) {
    length += chunk.byteLength;
    if (length > 16384) reject();
    body += decoder.decode(chunk, {stream: true});
  }
  return new URLSearchParams(body + decoder.decode());
}

// The caller must recheck the original session's validity before assigning
// the subject to an account or issuing a replacement session.
export async function finishProvider(req, env, provider) {
  const {spec, clientId, cookie, redirect} = config(req, env, provider, 'callback');
  const params = await callbackParams(req, provider);
  const state = params.get('state'), code = params.get('code');
  const binding = (req.headers.get('cookie') || '').split(/;\s*/).find(v => v.startsWith(cookie + '='))?.slice(cookie.length + 1);
  if (!binding || !state || params.getAll('state').length !== 1 || !/^[\w-]{43}$/.test(state) ||
      !/^[\w-]{43}$/.test(binding)) reject();
  const flow = await env.DB.prepare(`DELETE FROM oauth_flows
    WHERE state = ? AND provider = ? AND binding = ? AND expires > ?
    RETURNING session_id, mode, nonce, verifier`)
    .bind(state, provider, await hash(binding), Date.now()).first();
  if (!flow || !code || params.getAll('code').length !== 1 || params.has('error') ||
      (params.has('iss') && !spec.issuer.includes(params.get('iss')))) reject();

  // Never relay provider responses or signed claims to a URL, game client or log.
  try {
    const body = new URLSearchParams({
      grant_type: 'authorization_code', client_id: clientId, redirect_uri: redirect, code,
      client_secret: provider === 'apple' ? await appleSecret(env) : env.GOOGLE_CLIENT_SECRET
    });
    if (provider === 'google') body.set('code_verifier', flow.verifier);
    const response = await fetch(spec.token, {
      method: 'POST', body, redirect: 'error', signal: AbortSignal.timeout(10000),
      headers: {'Content-Type': 'application/x-www-form-urlencoded', Accept: 'application/json'}
    });
    if (!response.ok) reject();
    const {id_token} = await response.json();
    const {payload} = await jwtVerify(id_token, spec.keys, {
      issuer: spec.issuer, audience: clientId, algorithms: ['RS256'],
      requiredClaims: ['sub', 'iat', 'exp', 'nonce'], maxTokenAge: '10m', clockTolerance: 30
    });
    const multiAudience = Array.isArray(payload.aud) && payload.aud.length > 1;
    if (payload.nonce !== flow.nonce || typeof payload.sub !== 'string' || !/^[!-~]{1,255}$/.test(payload.sub) ||
        ((multiAudience || payload.azp !== undefined) && payload.azp !== clientId)) reject();
    return {provider, subject: payload.sub, sessionId: flow.session_id, mode: flow.mode};
  } catch {
    reject();
  }
}
