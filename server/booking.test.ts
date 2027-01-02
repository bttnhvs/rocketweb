import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { type BookingDeps, makeBookingHandlers } from './booking';
import type { ApiEvent, ContactMail } from './contact';
import { type NewEvent, googleCalendar } from './google-calendar';
import type { Busy } from './slots';

const START = '2027-01-11T09:00:00.000Z';
const valid = { start: START, name: 'Kiss Anna', email: 'anna@example.com', note: 'Fodrászat', lang: 'hu', consent: true, botField: '' };

function setup(options: { busy?: Busy[]; taken?: boolean; originSecret?: string; guestMail?: BookingDeps['guestMail'] } = {}) {
  const calendar = {
    busy: vi.fn(async () => options.busy ?? []),
    book: vi.fn(async (_: NewEvent) => !options.taken),
  };
  const notify = vi.fn(async (_: ContactMail) => {});
  const handlers = makeBookingHandlers({
    calendar,
    notify,
    guestMail: options.guestMail,
    contactEmail: 'owner@example.com',
    originSecret: options.originSecret ?? '',
    now: () => new Date('2027-01-08T12:00:00Z'),
  });
  const post = async (body: unknown) => {
    const r = await handlers.book({ body: JSON.stringify(body) } as ApiEvent);
    return { status: r.statusCode, ...JSON.parse(r.body) };
  };
  return { calendar, notify, handlers, post };
}

beforeEach(() => void vi.spyOn(console, 'error').mockImplementation(() => {}));
afterEach(() => vi.restoreAllMocks());

describe('GET /api/slots', () => {
  it('lists the slots without the busy ones', async () => {
    const { handlers } = setup({ busy: [{ start: START, end: '2027-01-11T09:30:00Z' }] });
    const body = JSON.parse((await handlers.slots({})).body);
    expect(body.ok).toBe(true);
    expect(body.slots).not.toContain(START);
    expect(body.slots).toContain('2027-01-11T09:30:00.000Z');
  });

  it('answers with an error (not with "all free") when Google fails', async () => {
    const { handlers, calendar } = setup();
    calendar.busy.mockRejectedValue(new Error('down'));
    expect((await handlers.slots({})).statusCode).toBe(500);
  });

  it('refuses requests that skip CloudFront', async () => {
    const { handlers, calendar } = setup({ originSecret: 'secret' });
    expect((await handlers.slots({})).statusCode).toBe(401);
    expect((await handlers.book({ body: JSON.stringify(valid) })).statusCode).toBe(401);
    expect(calendar.busy).not.toHaveBeenCalled();
  });
});

describe('POST /api/booking', () => {
  it('creates the event and tells the owner', async () => {
    const { post, calendar, notify } = setup();
    expect(await post(valid)).toEqual({ status: 200, ok: true });
    const event = calendar.book.mock.calls[0][0];
    expect(event).toMatchObject({ start: START, end: '2027-01-11T09:30:00.000Z', guestEmail: 'anna@example.com' });
    expect(event.summary).toContain('Kiss Anna');
    const mail = notify.mock.calls[0][0];
    expect(mail.replyTo).toBe('anna@example.com');
    expect(mail.text).toContain('Fodrászat');
    expect(mail.text).toContain('10:00'); // Budapest time
  });

  it('never puts visitor-written text with a link into the invitation', async () => {
    const { post, calendar } = setup();
    await post({ ...valid, name: 'Nyertél! evil.com', note: 'https://evil.com' });
    const event = calendar.book.mock.calls[0][0];
    expect(event.summary + event.description).not.toContain('evil');
  });

  it('rejects bad data and times outside the rules', async () => {
    const { post, calendar } = setup();
    for (const change of [
      { consent: false },
      { email: 'nem-email' },
      { name: ' ' },
      { start: undefined },
      { start: '2027-01-11T09:10:00.000Z' }, // odd minute
      { start: '2027-01-12T09:00:00.000Z' }, // Tuesday 10:00, between the two periods
      { start: '2027-01-16T11:00:00.000Z' }, // Saturday noon
      { start: '2027-01-17T09:00:00.000Z' }, // Sunday
      { start: '2027-01-11T20:00:00.000Z' }, // evening
      { start: '2026-12-24T09:00:00.000Z' }, // past
    ]) {
      expect((await post({ ...valid, ...change })).status, JSON.stringify(change)).toBe(400);
    }
    expect(calendar.book).not.toHaveBeenCalled();
  });

  it('answers 409 when the slot is gone (before or during booking)', async () => {
    const before = setup({ busy: [{ start: START, end: '2027-01-11T09:30:00Z' }] });
    expect(await before.post(valid)).toEqual({ status: 409, ok: false, error: 'taken' });
    expect(before.calendar.book).not.toHaveBeenCalled();
    const during = setup({ taken: true });
    expect((await during.post(valid)).status).toBe(409);
    expect(during.notify).not.toHaveBeenCalled();
  });

  it('is still a success when only the e-mail to the owner fails', async () => {
    const { post, notify } = setup();
    notify.mockRejectedValue(new Error('ses'));
    expect((await post(valid)).status).toBe(200);
  });

  it('sends our own confirmation only when it is switched on, without the note', async () => {
    const send = vi.fn(async (_: ContactMail) => {});
    const { post } = setup({ guestMail: { siteUrl: 'https://example.com', send } });
    expect((await post({ ...valid, note: 'https://evil.com' })).status).toBe(200);
    const mail = send.mock.calls[0][0];
    expect(mail.to).toBe('anna@example.com');
    expect(mail.replyTo).toBe('owner@example.com');
    expect(mail.subject).toContain('10:00'); // Budapest time
    expect(mail.html).toContain('Szia Kiss Anna!');
    expect(mail.text + mail.html).not.toContain('evil');
    await post({ ...valid, name: '<b>evil.com</b>' });
    expect(send.mock.calls[1][0].html).toContain('Szia!');
    expect(send.mock.calls[1][0].html).not.toContain('evil');
    send.mockRejectedValue(new Error('ses'));
    expect((await post(valid)).status).toBe(200); // the booking itself is done
  });

  it('drops bots silently', async () => {
    const { post, calendar } = setup();
    expect((await post({ ...valid, botField: 'x' })).status).toBe(200);
    expect(calendar.book).not.toHaveBeenCalled();
  });
});

describe('googleCalendar', () => {
  const event: NewEvent = { start: START, end: '2027-01-11T09:30:00.000Z', summary: 's', description: 'd', guestEmail: 'a@example.com' };
  const res = (status: number, body: unknown = {}) => new Response(JSON.stringify(body), { status });

  function google(...answers: Response[]) {
    const http = vi.fn(async (_url: string, _init?: RequestInit) => answers.shift()!);
    answers.unshift(res(200, { access_token: 't', expires_in: 3600 }));
    const creds = async () => ({ clientId: 'i', clientSecret: 's', refreshToken: 'r' });
    return { http, calendar: googleCalendar(creds, http as unknown as typeof fetch) };
  }

  it('invites the guest, asks for a Meet link and uses a valid event ID', async () => {
    const { http, calendar } = google(res(200));
    expect(await calendar.book(event)).toBe(true);
    const [url, init] = http.mock.calls[1];
    expect(url).toContain('sendUpdates=all');
    expect(url).toContain('conferenceDataVersion=1');
    const body = JSON.parse(String(init?.body));
    expect(body.id).toMatch(/^[a-v0-9]{5,}$/); // the only characters Google accepts
    expect(body.attendees).toEqual([{ email: 'a@example.com' }]);
  });

  it('reports a live event with the same ID as taken', async () => {
    const { calendar } = google(res(409), res(200, { status: 'confirmed' }));
    expect(await calendar.book(event)).toBe(false);
  });

  it('reports it as taken when Google writes the same start with an offset', async () => {
    const { calendar } = google(res(409), res(200, { status: 'confirmed', start: { dateTime: '2027-01-11T10:00:00+01:00' } }));
    expect(await calendar.book(event)).toBe(false);
  });

  it('can book the old slot after the owner moved the event', async () => {
    const { calendar } = google(res(409), res(200, { status: 'confirmed', start: { dateTime: '2027-01-11T15:00:00+01:00' } }), res(200));
    expect(await calendar.book(event)).toBe(true);
  });

  it('can book a slot again after a cancellation', async () => {
    const { http, calendar } = google(res(409), res(200, { status: 'cancelled' }), res(200));
    expect(await calendar.book(event)).toBe(true);
    const ids = [1, 3].map((i) => JSON.parse(String(http.mock.calls[i][1]?.body)).id);
    expect(ids[0]).not.toBe(ids[1]);
  });

  it('throws when Google reports an error inside a 200 answer', async () => {
    const { calendar } = google(res(200, { calendars: { primary: { busy: [], errors: [{ reason: 'notFound' }] } } }));
    await expect(calendar.busy(START, event.end)).rejects.toThrow();
  });
});
