/**
 * POST /api/contact – the contact form → one e-mail via Amazon SES. Nothing is stored.
 *
 * Pure logic, no AWS imports: the handler gets a `send` function, so the tests run
 * without AWS (server/contact.test.ts). The Lambda entry point is server/lambda.ts.
 *
 * Request (JSON): { name, email, phone?, package?, message, consent: true, botField: "" }
 * Response (JSON): { ok: true } or { ok: false, error: "invalid" | "forbidden" | "server" }
 */
import { timingSafeEqual } from 'node:crypto';

export interface ApiEvent {
  body?: string | null;
  isBase64Encoded?: boolean;
  headers?: Record<string, string | undefined>;
}

export interface ApiResult {
  statusCode: number;
  headers: Record<string, string>;
  body: string;
}

export interface ContactMail {
  to: string;
  replyTo: string;
  subject: string;
  text: string;
  /** Optional formatted version; `text` stays for programs that don't show HTML. */
  html?: string;
}

export interface ContactDeps {
  /** Where the messages go (CONTACT_EMAIL); also the sender – SES only sends from verified addresses. */
  contactEmail: string;
  /** CloudFront adds this header; requests that skip CloudFront are refused. Empty = no check (tests). */
  originSecret: string;
  send: (mail: ContactMail) => Promise<void>;
}

type ApiError = 'invalid' | 'forbidden' | 'taken' | 'server';

/**
 * CloudFront turns every 403 into the home page (missing S3 files, infra/lib/site-stack.ts),
 * so the API never answers 403: "forbidden" is 401.
 */
const STATUS: Record<ApiError, number> = { invalid: 400, forbidden: 401, taken: 409, server: 500 };

export const json = (statusCode: number, body: Record<string, unknown>): ApiResult => ({
  statusCode,
  headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  body: JSON.stringify(body),
});
export const ok = (): ApiResult => json(200, { ok: true });
export const fail = (error: ApiError): ApiResult => json(STATUS[error], { ok: false, error });

/** Same rule as the Angular form (Signal Forms `email` validator is looser, this is the server's last word). */
export const EMAIL = /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[^\s@<>()",;:]{2,}$/;
/** Optional phone: digits, spaces, +, -, /, ( ). Loose on purpose – people write numbers many ways. */
const PHONE = /^\+?[\d\s()\/-]{6,30}$/;
/** Optional "which package" select: only these values, shown with these labels in the e-mail. */
const PACKAGES: Record<string, string> = { unsure: 'Még nem tudom', start: 'Start', uzleti: 'Üzleti', pro: 'Pro' };

/** Trimmed text with a length limit; line breaks only where allowed (no header injection in the subject). */
export function cleanText(value: unknown, max: number, multiline = false): string | null {
  if (typeof value !== 'string') return null;
  // Drop control characters except \n (and \t) – keeps the e-mail plain and safe.
  const stripped = value.replace(multiline ? /[\u0000-\u0008\u000b-\u001f\u007f]/g : /[\u0000-\u001f\u007f]/g, '');
  const text = stripped.trim();
  return text.length > 0 && text.length <= max ? text : null;
}

export function parseBody(event: ApiEvent, maxBytes = 10_000): Record<string, unknown> | null {
  if (!event.body) return null;
  const raw = event.isBase64Encoded ? Buffer.from(event.body, 'base64').toString('utf8') : event.body;
  if (Buffer.byteLength(raw) > maxBytes) return null;
  try {
    const value: unknown = JSON.parse(raw);
    return value && typeof value === 'object' && !Array.isArray(value) ? (value as Record<string, unknown>) : null;
  } catch {
    return null;
  }
}

export function fromCloudFront(event: ApiEvent, secret: string): boolean {
  if (!secret) return true;
  const got = Buffer.from(event.headers?.['x-origin-verify'] ?? '');
  const want = Buffer.from(secret);
  return got.length === want.length && timingSafeEqual(got, want);
}

/** Only the error type goes to the log – the message itself could contain personal data. */
export function logError(fn: string, error: unknown): void {
  const e = error as { name?: string; $metadata?: { httpStatusCode?: number } };
  console.error(JSON.stringify({ fn, error: e?.name ?? 'Error', status: e?.$metadata?.httpStatusCode }));
}

export function makeContactHandler(deps: ContactDeps) {
  return async (event: ApiEvent): Promise<ApiResult> => {
    if (!fromCloudFront(event, deps.originSecret)) return fail('forbidden');

    const body = parseBody(event);
    if (!body) return fail('invalid');
    // Honeypot: humans never fill it. Bots get a fake "success" so they don't retry.
    if (typeof body['botField'] === 'string' && body['botField'] !== '') return ok();

    const name = cleanText(body['name'], 100);
    const email = cleanText(body['email'], 254);
    const message = cleanText(body['message'], 5000, true);
    // Phone is optional: missing or empty is fine, but if given it must look like a number.
    const rawPhone = typeof body['phone'] === 'string' ? body['phone'].trim() : '';
    const phone = rawPhone ? cleanText(rawPhone, 30) : '';
    if (phone === null || (phone && !PHONE.test(phone))) return fail('invalid');
    // Package is optional too; anything outside the list is rejected.
    const pkg = typeof body['package'] === 'string' ? body['package'] : '';
    if (pkg && !Object.hasOwn(PACKAGES, pkg)) return fail('invalid');
    if (!name || !email || !EMAIL.test(email) || !message || body['consent'] !== true) return fail('invalid');

    try {
      await deps.send({
        to: deps.contactEmail,
        replyTo: email,
        subject: `RocketWeb – új üzenet: ${name}`,
        text: [
          `Név: ${name}`,
          `E-mail: ${email}`,
          ...(phone ? [`Telefon: ${phone}`] : []),
          ...(pkg ? [`Csomag: ${PACKAGES[pkg]}`] : []),
          '',
          message,
          '',
          '—',
          'A küldő hozzájárult az adatkezeléshez (rocketweb kapcsolati űrlap).',
          'Válaszhoz elég a „Válasz” gomb: a levél a küldő címére megy.',
        ].join('\n'),
      });
      return ok();
    } catch (error) {
      logError('contact', error);
      return fail('server');
    }
  };
}
