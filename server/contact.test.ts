import { describe, expect, it, vi } from 'vitest';
import { type ApiEvent, type ContactMail, makeContactHandler } from './contact';

const valid = { name: 'Kiss Anna', email: 'anna@example.com', message: 'Szia!\nKérnék egy ajánlatot.', consent: true, botField: '' };

function setup(originSecret = '') {
  const sent: ContactMail[] = [];
  const send = vi.fn(async (mail: ContactMail) => {
    sent.push(mail);
  });
  const handler = makeContactHandler({ contactEmail: 'owner@example.com', originSecret, send });
  const post = (body: unknown, headers: Record<string, string> = {}): Promise<ReturnType<typeof JSON.parse>> =>
    handler({ body: JSON.stringify(body), headers } as ApiEvent).then((r) => ({ status: r.statusCode, ...JSON.parse(r.body) }));
  return { sent, send, handler, post };
}

describe('contact handler', () => {
  it('sends one e-mail to the owner with reply-to set to the visitor', async () => {
    const { post, sent } = setup();
    expect(await post(valid)).toEqual({ status: 200, ok: true });
    expect(sent).toHaveLength(1);
    expect(sent[0].to).toBe('owner@example.com');
    expect(sent[0].replyTo).toBe('anna@example.com');
    expect(sent[0].subject).toContain('Kiss Anna');
    expect(sent[0].text).toContain('Kérnék egy ajánlatot.');
  });

  it('rejects missing consent, bad e-mail and empty fields', async () => {
    const { post, send } = setup();
    for (const body of [
      { ...valid, consent: false },
      { ...valid, consent: 'true' },
      { ...valid, email: 'nem-email' },
      { ...valid, name: '   ' },
      { ...valid, message: '' },
      { ...valid, name: 'x'.repeat(101) },
    ]) {
      expect((await post(body)).status).toBe(400);
    }
    expect(send).not.toHaveBeenCalled();
  });

  it('rejects a body that is not JSON', async () => {
    const { handler } = setup();
    expect((await handler({ body: 'name=x' })).statusCode).toBe(400);
    expect((await handler({ body: null })).statusCode).toBe(400);
  });

  it('fakes success for bots (honeypot filled) but sends nothing', async () => {
    const { post, send } = setup();
    expect(await post({ ...valid, botField: 'http://spam' })).toEqual({ status: 200, ok: true });
    expect(send).not.toHaveBeenCalled();
  });

  it('strips line breaks from the name, so the subject cannot be split', async () => {
    const { post, sent } = setup();
    await post({ ...valid, name: 'Anna\r\nBcc: x@example.com' });
    expect(sent[0].subject).not.toMatch(/[\r\n]/);
  });

  it('refuses requests that did not come through CloudFront', async () => {
    const { post, send } = setup('s3cret');
    expect((await post(valid)).status).toBe(401);
    expect((await post(valid, { 'x-origin-verify': 'wrong!' })).status).toBe(401);
    expect((await post(valid, { 'x-origin-verify': 's3cret' })).status).toBe(200);
    expect(send).toHaveBeenCalledTimes(1);
  });

  it('answers 500 without leaking details when SES fails', async () => {
    const handler = makeContactHandler({
      contactEmail: 'owner@example.com',
      originSecret: '',
      send: async () => {
        throw Object.assign(new Error('anna@example.com is not verified'), { name: 'MessageRejected' });
      },
    });
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    const result = await handler({ body: JSON.stringify(valid) });
    expect(result.statusCode).toBe(500);
    expect(result.body).not.toContain('anna@');
    expect(error.mock.calls[0][0]).not.toContain('anna@');
    error.mockRestore();
  });

  it('adds an optional phone number to the e-mail', async () => {
    const { post, sent } = setup();
    expect((await post({ ...valid, phone: '+36 30 123 4567' })).status).toBe(200);
    expect(sent[0].text).toContain('Telefon: +36 30 123 4567');
    expect((await post({ ...valid, phone: '' })).status).toBe(200);
    expect(sent[1].text).not.toContain('Telefon:');
  });

  it('adds the chosen package and rejects unknown values', async () => {
    const { post, sent } = setup();
    expect((await post({ ...valid, package: 'uzleti' })).status).toBe(200);
    expect(sent[0].text).toContain('Csomag: Üzleti');
    expect((await post({ ...valid, package: '' })).status).toBe(200);
    expect(sent[1].text).not.toContain('Csomag:');
    for (const bad of ['premium', 'toString', '__proto__']) {
      expect((await post({ ...valid, package: bad })).status).toBe(400);
    }
  });

  it('rejects a phone that is not a number', async () => {
    const { post, send } = setup();
    for (const phone of ['hívj fel', '1234', '+36 30 123 4567\nBcc: x', '1'.repeat(31)]) {
      expect((await post({ ...valid, phone })).status).toBe(400);
    }
    expect(send).not.toHaveBeenCalled();
  });
});
