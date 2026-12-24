// The canonical origin is configured by the operator. Never build reset links
// using an incoming Host or forwarded host header.
export function mailEnabled(env) {
  return !!(env.MAIL_FROM && (env.RESEND_API_KEY || env.BREVO_API_KEY) &&
    /^https:\/\/[a-zA-Z0-9.-]+$/.test(env.PUBLIC_ORIGIN || ''));
}
export async function sendLink(env, address, action, token) {
  if (!mailEnabled(env)) return false;
  const reset = action === 'reset';
  const url = env.PUBLIC_ORIGIN + '/#' + action + '=' + token;
  const subject = reset ? 'Reset your Dusk password' : 'Verify your Dusk email';
  const text = [
    subject, '', 'Open this link and follow the steps in Dusk.', url, '',
    'This link can be used once and expires in '+(reset ? '30 minutes.' : '24 hours.'),
    'If you didn’t request this, ignore this email. Never share this link or a recovery code.'
  ].join('\n');
  const brevo = !!env.BREVO_API_KEY;
  const endpoint = brevo ? 'https://api.brevo.com/v3/smtp/email' : 'https://api.resend.com/emails';
  const headers = brevo ? {'api-key':env.BREVO_API_KEY} : {Authorization:'Bearer '+env.RESEND_API_KEY};
  const message = brevo
    ? {sender:{email:env.MAIL_FROM,name:'Dusk'},to:[{email:address}],subject,textContent:text}
    : {from:'Dusk <'+env.MAIL_FROM+'>',to:[address],subject,text};
  try {
    const response = await fetch(endpoint, {
      method:'POST', headers:{...headers,'Content-Type':'application/json'},
      body:JSON.stringify(message), signal:AbortSignal.timeout(7500), redirect:'error'
    });
    await response.body?.cancel();
    return response.ok;
  } catch { return false; }
}
