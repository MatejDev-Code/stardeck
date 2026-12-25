// Runs on GitHub, on the schedule in .github/workflows/reminders.yml.
// It knocks on each of your devices. The knock is empty: Stardeck decides on the device what to say.
import { createPrivateKey, sign } from 'node:crypto';

const b64 = x => Buffer.from(x).toString('base64url');
let sent = 0, bad = 0;
for (const name of ['STARDECK_PHONE', 'STARDECK_COMPUTER']) {
  const code = (process.env[name] || '').trim();
  if (!code) continue;
  try {
    if (!code.startsWith('SD1.')) throw 'this is not a Stardeck reminder code. Copy it again from Settings > Reminders';
    const { e, k, u } = JSON.parse(Buffer.from(code.slice(4), 'base64'));
    const head = b64(JSON.stringify({ typ: 'JWT', alg: 'ES256' }));
    const body = b64(JSON.stringify({ aud: new URL(e).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: u }));
    const key = createPrivateKey({ key: { kty: 'EC', crv: 'P-256', ...k }, format: 'jwk' });
    const sig = b64(sign('sha256', Buffer.from(`${head}.${body}`), { key, dsaEncoding: 'ieee-p1363' }));
    const pub = b64(Buffer.concat([Buffer.from([4]), Buffer.from(k.x, 'base64url'), Buffer.from(k.y, 'base64url')]));
    const r = await fetch(e, { method: 'POST', headers: { TTL: '7200', Urgency: 'high', Topic: 'stardeck', Authorization: `vapid t=${head}.${body}.${sig}, k=${pub}` } });
    if (r.status === 404 || r.status === 410) throw 'this code has expired. Open Stardeck on that device, go to Settings > Reminders, and copy a new one';
    if (!r.ok) throw `the push service answered ${r.status} ${(await r.text()).slice(0, 120)}`;
    sent++; console.log(`${name}: sent`);
  } catch (err) { bad++; console.log(`${name}: ${typeof err === 'string' ? err : 'could not send, ' + (err.code || err.name)}`); }
}
if (!sent && !bad) { bad = 1; console.log('No reminder code yet. Add STARDECK_PHONE or STARDECK_COMPUTER under Settings > Secrets and variables > Actions.'); }
process.exit(bad ? 1 : 0);
