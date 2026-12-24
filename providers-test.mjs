// Offline OpenID Connect round trips against mock issuers. No accounts, network
// requests, provider credentials or test-only identity paths in the Worker.
import assert from 'node:assert/strict';
import {readFileSync, readdirSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import {createHash} from 'node:crypto';
import {exportJWK, exportPKCS8, generateKeyPair, jwtVerify, SignJWT} from 'jose';

const db = new DatabaseSync(':memory:');
const migrations = new URL('./drizzle/', import.meta.url);
for (const file of readdirSync(migrations).filter(name => name.endsWith('.sql')).sort()) {
  db.exec(readFileSync(new URL(file, migrations), 'utf8'));
}
const DB = {
  prepare(sql) {
    const statement = db.prepare(sql);
    return {bind: (...args) => ({first: () => statement.get(...args), run: () => statement.run(...args)})};
  },
  batch: statements => statements.map(s => s.run())
};

const origin = 'https://game.example', sessionId = 'test-session-hash';
const appleKey = await generateKeyPair('ES256', {extractable: true});
const env = {
  DB, PUBLIC_ORIGIN: origin,
  GOOGLE_CLIENT_ID: 'game.apps.example', GOOGLE_CLIENT_SECRET: 'local-fixture',
  APPLE_CLIENT_ID: 'web.example.game', APPLE_TEAM_ID: 'TEAMID', APPLE_KEY_ID: 'KEYID',
  APPLE_PRIVATE_KEY: (await exportPKCS8(appleKey.privateKey)).replaceAll('\n', '\\n')
};
const keys = {
  google: await generateKeyPair('RS256'),
  apple: await generateKeyPair('RS256')
};
const routes = {
  google: {issuer: 'https://accounts.google.com', id: env.GOOGLE_CLIENT_ID,
    jwks: 'https://www.googleapis.com/oauth2/v3/certs', token: 'https://oauth2.googleapis.com/token'},
  apple: {issuer: 'https://appleid.apple.com', id: env.APPLE_CLIENT_ID,
    jwks: 'https://appleid.apple.com/auth/keys', token: 'https://appleid.apple.com/auth/token'}
};
let exchanges = 0, current;
const realFetch = globalThis.fetch;
globalThis.fetch = async (input, options) => {
  for (const [provider, route] of Object.entries(routes)) {
    if (String(input) === route.jwks) {
      const jwk = await exportJWK(keys[provider].publicKey);
      return Response.json({keys: [{...jwk, kid: 'test', use: 'sig', alg: 'RS256'}]});
    }
    if (String(input) !== route.token) continue;
    exchanges++;
    const data = options.body;
    assert.equal(options.method, 'POST');
    assert.equal(options.redirect, 'error');
    assert.equal(data.get('grant_type'), 'authorization_code');
    assert.equal(data.get('code'), 'one-time-code');
    assert.equal(data.get('client_id'), route.id);
    assert.equal(data.get('redirect_uri'), origin + '/auth/' + provider + '/callback');
    if (provider === 'google') {
      assert.equal(data.get('client_secret'), env.GOOGLE_CLIENT_SECRET);
      const challenge = createHash('sha256').update(data.get('code_verifier')).digest('base64url');
      assert.equal(current.params.get('code_challenge'), challenge);
    } else {
      const client = await jwtVerify(data.get('client_secret'), appleKey.publicKey, {
        algorithms: ['ES256'], audience: route.issuer, issuer: env.APPLE_TEAM_ID, subject: route.id
      });
      assert.equal(client.protectedHeader.kid, env.APPLE_KEY_ID);
      assert.equal(client.payload.exp - client.payload.iat, 300);
    }
    const now = Math.floor(Date.now() / 1000);
    const token = await new SignJWT({
      sub: 'subject-' + provider, iss: route.issuer, aud: route.id, iat: now, exp: now + 300,
      nonce: current.params.get('nonce'), email: 'unused@example.org', ...current.claims
    }).setProtectedHeader({alg: 'RS256', kid: 'test'}).sign(keys[current.signer].privateKey);
    return Response.json({id_token: token});
  }
  throw Error('Unexpected request');
};

const {providers, beginProvider, finishProvider} = await import('./worker/providers.js');
const start = (provider, mode = 'signup', source = origin) =>
  beginProvider(new Request(origin + '/auth/' + provider + '/start', {
    method: 'POST', headers: {Origin: source}
  }), env, {provider, mode, sessionId});
async function authorize(provider, mode) {
  const response = await start(provider, mode);
  assert.equal(response.status, 303);
  const url = new URL(response.headers.get('location'));
  const params = url.searchParams;
  const cookie = response.headers.get('set-cookie');
  assert.equal(url.origin, routes[provider].issuer);
  assert.equal(params.get('scope'), 'openid');
  assert.equal(params.get('response_type'), 'code');
  assert.equal(params.get('redirect_uri'), origin + '/auth/' + provider + '/callback');
  assert.ok(params.get('nonce') && params.get('state'));
  assert.ok(!url.href.includes(sessionId));
  assert.match(cookie, /^__Host-.*; Path=\/; HttpOnly; Max-Age=600; Secure;/);
  if (provider === 'apple') {
    assert.match(cookie, /SameSite=None/);
    assert.equal(params.get('response_mode'), 'form_post');
  } else {
    assert.match(cookie, /SameSite=Lax/);
    assert.equal(params.get('code_challenge_method'), 'S256');
  }
  current = {provider, params, cookie: cookie.split(';')[0], signer: provider, claims: {}};
}
function callback(overrides = {}) {
  const {provider, cookie, params} = {...current, ...overrides};
  const data = new URLSearchParams({code: 'one-time-code', state: params.get('state'), ...overrides.fields});
  const url = origin + '/auth/' + provider + '/callback';
  const request = provider === 'google' ? new Request(url + '?' + data, {headers: {cookie}}) :
    new Request(url, {method: 'POST', headers: {cookie, Origin: routes.apple.issuer}, body: data});
  return finishProvider(request, env, provider);
}
const denied = promise => assert.rejects(promise, {status: 400});
try {
  assert.deepEqual(providers({}), []);
  assert.deepEqual(providers({...env, APPLE_KEY_ID: ''}), ['google']);
  assert.deepEqual(providers(env), ['google', 'apple']);
  await denied(start('google', 'signup', 'https://other.example'));
  await denied(start('apple', 'unknown'));
  for (const provider of ['google', 'apple']) {
    for (const mode of ['login', 'signup', 'link']) {
      await authorize(provider, mode);
      const before = exchanges;
      await denied(callback({cookie: ''}));
      await denied(callback({cookie: current.cookie.replace(/=.*/, '=' + 'z'.repeat(43))}));
      await denied(callback({fields: {state: 'x'.repeat(43)}}));
      assert.deepEqual(await callback(), {provider, sessionId, mode, subject: 'subject-' + provider});
      await denied(callback());
      assert.equal(exchanges, before + 1);
    }
    await authorize(provider, 'signup');
    const before = exchanges;
    await denied(callback({fields: {error: 'access_denied'}}));
    await denied(callback());
    await authorize(provider, 'signup');
    db.exec('UPDATE oauth_flows SET expires=0');
    await denied(callback());
    assert.equal(exchanges, before);
    for (const change of [{nonce: 'wrong'}, {iss: 'https://other.example'}, {aud: 'wrong'},
      {azp: 'wrong'}, {exp: 1}, {sub: ''}]) {
      await authorize(provider, 'login');
      current.claims = change;
      await denied(callback());
    }
    await authorize(provider, 'login');
    current.signer = provider === 'google' ? 'apple' : 'google';
    await denied(callback());
  }
  console.log('Google and Apple OIDC tests passed. Checked signup, login, link, browser binding, one-use state, token claims and signatures.');
} finally {
  globalThis.fetch = realFetch;
  db.close();
}
