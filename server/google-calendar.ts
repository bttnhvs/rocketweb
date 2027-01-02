/**
 * The three Google Calendar calls the booking needs, with plain fetch (no Google SDK: it would
 * make the Lambda many times bigger for three requests).
 *
 * Access: an OAuth refresh token of the calendar's owner (scripts/google-connect.mjs creates it).
 * A service account would not do: it can't create Meet links or invite guests on a personal account.
 */
import type { Busy } from './slots';

export interface GoogleCredentials {
  clientId: string;
  clientSecret: string;
  refreshToken: string;
}

export interface NewEvent {
  start: string;
  end: string;
  summary: string;
  description: string;
  guestEmail: string;
}

export interface Calendar {
  busy(from: string, to: string): Promise<Busy[]>;
  /** false = somebody else took this start time a moment ago. */
  book(event: NewEvent): Promise<boolean>;
}

const API = 'https://www.googleapis.com/calendar/v3';
const EVENTS = `${API}/calendars/primary/events`;

/** Only the status goes into the message: Google's answer could repeat the guest's address. */
export class GoogleError extends Error {
  override name = 'GoogleError';
  readonly $metadata: { httpStatusCode: number };
  constructor(step: string, status: number) {
    super(`${step}: ${status}`);
    this.$metadata = { httpStatusCode: status };
  }
}

export function googleCalendar(credentials: () => Promise<GoogleCredentials>, http: typeof fetch = fetch): Calendar {
  // Kept while the Lambda stays warm, so not every visitor costs a token request.
  let token: { value: string; expires: number } | undefined;

  async function accessToken(): Promise<string> {
    if (token && token.expires > Date.now()) return token.value;
    const c = await credentials();
    const res = await http('https://oauth2.googleapis.com/token', {
      method: 'POST',
      signal: AbortSignal.timeout(5000),
      body: new URLSearchParams({
        client_id: c.clientId,
        client_secret: c.clientSecret,
        refresh_token: c.refreshToken,
        grant_type: 'refresh_token',
      }),
    });
    if (!res.ok) throw new GoogleError('token', res.status);
    const data = (await res.json()) as { access_token: string; expires_in: number };
    token = { value: data.access_token, expires: Date.now() + (data.expires_in - 60) * 1000 };
    return token.value;
  }

  async function call(url: string, body?: unknown): Promise<Response> {
    return http(url, {
      method: body ? 'POST' : 'GET',
      signal: AbortSignal.timeout(8000),
      headers: { Authorization: `Bearer ${await accessToken()}`, 'Content-Type': 'application/json' },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
  }

  return {
    async busy(from, to) {
      const res = await call(`${API}/freeBusy`, { timeMin: from, timeMax: to, items: [{ id: 'primary' }] });
      if (!res.ok) throw new GoogleError('freeBusy', res.status);
      const data = (await res.json()) as { calendars?: Record<string, { busy?: Busy[]; errors?: unknown[] }> };
      const calendar = Object.values(data.calendars ?? {})[0];
      // Google reports a calendar problem inside a 200 answer. Never treat that as "all free".
      if (!calendar?.busy || calendar.errors?.length) throw new GoogleError('freeBusy', 502);
      return calendar.busy;
    },

    async book(event) {
      // The event ID comes from the start time. Google refuses a second event with the same ID
      // (409), so two people clicking at the same moment can't both get the slot – no database needed.
      // An event keeps its ID when it is cancelled or moved to another time, so the next number is
      // used then. (Whether something else is in the slot now was already checked with freeBusy.)
      const base = `rocket${Math.floor(Date.parse(event.start) / 1000).toString(32)}`;
      for (let n = 0; n < 10; n++) {
        const id = `${base}${n}`;
        const res = await call(`${EVENTS}?conferenceDataVersion=1&sendUpdates=all`, {
          id,
          summary: event.summary,
          description: event.description,
          start: { dateTime: event.start },
          end: { dateTime: event.end },
          attendees: [{ email: event.guestEmail }],
          guestsCanInviteOthers: false,
          conferenceData: {
            createRequest: { requestId: id, conferenceSolutionKey: { type: 'hangoutsMeet' } },
          },
        });
        if (res.ok) return true;
        if (res.status !== 409) throw new GoogleError('insert', res.status);

        const existing = await call(`${EVENTS}/${id}`);
        if (!existing.ok) throw new GoogleError('get', existing.status);
        const { status, start } = (await existing.json()) as { status?: string; start?: { dateTime?: string; date?: string } };
        const startsAt = start?.dateTime ?? start?.date;
        const moved = !!startsAt && Date.parse(startsAt) !== Date.parse(event.start);
        if (status !== 'cancelled' && !moved) return false;
      }
      return false;
    },
  };
}
