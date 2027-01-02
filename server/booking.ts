/**
 * GET  /api/slots   → { ok: true, slots: ["2027-01-04T08:00:00.000Z", …] }
 * POST /api/booking → { ok: true } or { ok: false, error: "invalid" | "taken" | "forbidden" | "server" }
 *   Request: { start, name, email, note?, lang: "hu" | "en", consent: true, botField: "" }
 *
 * Pure logic like server/contact.ts: the calendar and the mailer are passed in, so the tests run
 * without Google and AWS. The Lambda entry point is server/booking-lambda.ts.
 */
import { type ApiEvent, type ApiResult, type ContactMail, EMAIL, cleanText, fail, fromCloudFront, json, logError, ok, parseBody } from './contact';
import type { Calendar } from './google-calendar';
import { TIME_ZONE, allSlots, freeSlots, slotEnd } from './slots';

export interface BookingDeps {
  calendar: Calendar;
  contactEmail: string;
  originSecret: string;
  /** Tells the owner about the booking (with the visitor's note). */
  notify: (mail: ContactMail) => Promise<void>;
  now?: () => Date;
}

const EVENT_TEXT = {
  hu: {
    title: 'Ingyenes konzultáció – RocketWeb',
    description:
      '30 perces online beszélgetés a leendő weboldaladról. A Google Meet linkje ebben a meghívóban van.\n\n' +
      'Ha mégsem jó az időpont, utasítsd el a meghívót, vagy válaszolj erre a levélre.',
  },
  en: {
    title: 'Free consultation – RocketWeb',
    description:
      'A 30-minute online call about your future website. The Google Meet link is in this invitation.\n\n' +
      'If the time no longer suits you, decline the invitation or reply to this email.',
  },
};

/** Only letters, spaces and - ' . (dot only before a space): a web address can't get into the invitation. */
const PLAIN_NAME = /^(?:[\p{L}\p{M}' -]|\.(?= |$)){1,60}$/u;

export function makeBookingHandlers(deps: BookingDeps) {
  const now = deps.now ?? (() => new Date());

  async function loadFree(): Promise<string[]> {
    const slots = allSlots(now());
    if (slots.length === 0) return [];
    return freeSlots(slots, await deps.calendar.busy(slots[0], slotEnd(slots[slots.length - 1])));
  }

  async function slots(event: ApiEvent): Promise<ApiResult> {
    if (!fromCloudFront(event, deps.originSecret)) return fail('forbidden');
    try {
      return json(200, { ok: true, slots: await loadFree() });
    } catch (error) {
      logError('slots', error);
      return fail('server');
    }
  }

  async function book(event: ApiEvent): Promise<ApiResult> {
    if (!fromCloudFront(event, deps.originSecret)) return fail('forbidden');

    const body = parseBody(event);
    if (!body) return fail('invalid');
    // Honeypot, same as the contact form: bots get a fake "success".
    if (typeof body['botField'] === 'string' && body['botField'] !== '') return ok();

    const name = cleanText(body['name'], 100);
    const email = cleanText(body['email'], 254);
    const rawNote = typeof body['note'] === 'string' ? body['note'].trim() : '';
    const note = rawNote ? cleanText(rawNote, 1000, true) : '';
    const start = body['start'];
    const lang = body['lang'] === 'en' ? 'en' : 'hu';
    if (!name || !email || !EMAIL.test(email) || note === null || body['consent'] !== true) return fail('invalid');
    // Must be one of our own slots: inside the opening hours, no holidays or odd minutes.
    if (typeof start !== 'string' || !allSlots(now()).includes(start)) return fail('invalid');

    const end = slotEnd(start);
    const text = EVENT_TEXT[lang];
    try {
      // The page may have been open for an hour, so ask Google again right before booking.
      if (freeSlots([start], await deps.calendar.busy(start, end)).length === 0) return fail('taken');
      const booked = await deps.calendar.book({
        start,
        end,
        summary: PLAIN_NAME.test(name) ? `${text.title} – ${name}` : text.title,
        // Google mails this to whatever address was typed in, so the visitor's note must NOT be
        // here – otherwise the form could be used to send spam to strangers.
        description: text.description,
        guestEmail: email,
      });
      if (!booked) return fail('taken');
    } catch (error) {
      logError('booking', error);
      return fail('server');
    }

    try {
      await deps.notify({
        to: deps.contactEmail,
        replyTo: email,
        subject: `RocketWeb – új foglalás: ${name}`,
        text: [
          `Időpont: ${new Date(start).toLocaleString('hu-HU', { timeZone: TIME_ZONE, dateStyle: 'full', timeStyle: 'short' })}`,
          `Név: ${name}`,
          `E-mail: ${email}`,
          ...(note ? ['', note] : []),
          '',
          '—',
          'Az esemény már bent van a Google Naptáradban, a vendég megkapta a meghívót.',
        ].join('\n'),
      });
    } catch (error) {
      // The booking itself is done, so the visitor must not see an error (and book twice).
      logError('booking-notify', error);
    }
    return ok();
  }

  return { slots, book };
}
