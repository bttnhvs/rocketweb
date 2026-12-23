// Lambda entry point: wires the pure handler (./contact.ts) to Amazon SES.
import { type ApiEvent, makeContactHandler } from './contact';
import { sesSender } from './ses-mail';

const contactEmail = process.env['CONTACT_EMAIL'] ?? '';

const run = makeContactHandler({
  contactEmail,
  originSecret: process.env['ORIGIN_SECRET'] ?? '',
  send: sesSender(contactEmail),
});

export const handler = (event: ApiEvent) => run(event);
