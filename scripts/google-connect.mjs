/**
 * One-time setup: connects the booking to the owner's Google Calendar (`npm run google:connect`).
 * Steps in Google Cloud first: infra/README.md → "Időpontfoglalás".
 *
 * 1. asks for the OAuth client ID and secret (typed here, never saved to a file),
 * 2. opens Google's own consent page; Google sends the answer back to this computer (127.0.0.1),
 * 3. checks that the calendar can be read,
 * 4. stores the key encrypted in AWS (SSM Parameter Store). Nothing secret is printed.
 */
import { execFile } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import { createServer } from 'node:http';
import { createInterface } from 'node:readline/promises';
import { PutParameterCommand, SSMClient } from '@aws-sdk/client-ssm';

const PARAMETER = '/rocketweb/google-calendar'; // same name in infra/lib/site-stack.ts
// The narrowest access that works: see busy times, and manage events on her own calendars.
const SCOPES = [
  'https://www.googleapis.com/auth/calendar.freebusy',
  'https://www.googleapis.com/auth/calendar.events.owned',
];

const rl = createInterface({ input: process.stdin, output: process.stdout });
const clientId = (await rl.question('OAuth Client ID: ')).trim();
const clientSecret = (await rl.question('OAuth Client secret: ')).trim();
rl.close();
if (!clientId.endsWith('.apps.googleusercontent.com') || !clientSecret) {
  console.error('Ez nem tűnik érvényes adatnak. A Client ID vége: .apps.googleusercontent.com');
  process.exit(1);
}

// PKCE + state: only this run can use the answer Google sends back.
const verifier = randomBytes(48).toString('base64url');
const state = randomBytes(24).toString('base64url');

const server = createServer();
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const redirectUri = `http://127.0.0.1:${server.address().port}`;

const url = `https://accounts.google.com/o/oauth2/v2/auth?${new URLSearchParams({
  client_id: clientId,
  redirect_uri: redirectUri,
  response_type: 'code',
  scope: SCOPES.join(' '),
  access_type: 'offline', // → refresh token
  prompt: 'consent',
  state,
  code_challenge: createHash('sha256').update(verifier).digest('base64url'),
  code_challenge_method: 'S256',
})}`;
console.log(`\nEngedélyezd a böngészőben. Ha nem nyílt meg magától, nyisd meg ezt:\n${url}\n`);
if (process.platform === 'win32') execFile('rundll32', ['url.dll,FileProtocolHandler', url]);

try {
  const code = await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Lejárt az idő (5 perc). Indítsd újra.')), 300_000);
    server.on('request', (req, res) => {
      const params = new URL(req.url, redirectUri).searchParams;
      if (params.get('state') !== state) return res.writeHead(404).end();
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }).end('<p>Kész, visszamehetsz a terminálba.</p>');
      clearTimeout(timer);
      const answer = params.get('code');
      if (answer) resolve(answer);
      else reject(new Error(`A Google nem adott engedélyt: ${params.get('error')}`));
    });
  });

  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    body: new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      code,
      code_verifier: verifier,
      redirect_uri: redirectUri,
      grant_type: 'authorization_code',
    }),
  });
  const token = await tokenRes.json();
  if (!tokenRes.ok || !token.refresh_token) throw new Error(`Nem jött kulcs a Google-től: ${token.error ?? tokenRes.status}`);
  const missing = SCOPES.filter((s) => !token.scope?.split(' ').includes(s));
  if (missing.length) throw new Error('A Google oldalán mindkét jelölőnégyzetet pipáld be. Indítsd újra.');

  const check = await fetch('https://www.googleapis.com/calendar/v3/freeBusy', {
    method: 'POST',
    headers: { Authorization: `Bearer ${token.access_token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      timeMin: new Date().toISOString(),
      timeMax: new Date(Date.now() + 7 * 86_400_000).toISOString(),
      items: [{ id: 'primary' }],
    }),
  });
  if (!check.ok) throw new Error(`A naptár nem olvasható (${check.status}). Be van kapcsolva a Google Calendar API?`);

  await new SSMClient({}).send(
    new PutParameterCommand({
      Name: PARAMETER,
      Type: 'SecureString',
      Overwrite: true,
      Value: JSON.stringify({ clientId, clientSecret, refreshToken: token.refresh_token }),
    }),
  );
  console.log('Kész: a naptár össze van kötve, a kulcs titkosítva az AWS-ben van.');
} catch (error) {
  console.error(`Hiba: ${error.message}`);
  process.exitCode = 1;
} finally {
  server.close();
  server.closeAllConnections();
}
