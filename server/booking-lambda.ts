// Lambda entry point for the booking: wires ./booking.ts to Google Calendar, SSM and SES.
import { GetParameterCommand, SSMClient } from '@aws-sdk/client-ssm';
import { makeBookingHandlers } from './booking';
import type { ApiEvent } from './contact';
import { type GoogleCredentials, googleCalendar } from './google-calendar';
import { sesSender } from './ses-mail';

const ssm = new SSMClient({});
const contactEmail = process.env['CONTACT_EMAIL'] ?? '';

/** The Google key is an encrypted SSM parameter, never an environment variable (those are readable in the console). */
async function credentials(): Promise<GoogleCredentials> {
  const { Parameter } = await ssm.send(
    new GetParameterCommand({ Name: process.env['GOOGLE_PARAMETER'] ?? '', WithDecryption: true }),
  );
  return JSON.parse(Parameter?.Value ?? '{}') as GoogleCredentials;
}

const { slots, book } = makeBookingHandlers({
  calendar: googleCalendar(credentials),
  contactEmail,
  originSecret: process.env['ORIGIN_SECRET'] ?? '',
  notify: sesSender(contactEmail),
});

export const handler = (event: ApiEvent & { routeKey?: string }) =>
  event.routeKey === 'GET /api/slots' ? slots(event) : book(event);
