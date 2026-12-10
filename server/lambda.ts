// Lambda entry point: wires the pure handler (./contact.ts) to Amazon SES.
// The AWS SDK v3 is part of the Lambda Node.js runtime, so esbuild leaves it out of the bundle.
import { SESv2Client, SendEmailCommand } from '@aws-sdk/client-sesv2';
import { type ApiEvent, makeContactHandler } from './contact';

const ses = new SESv2Client({});
const contactEmail = process.env['CONTACT_EMAIL'] ?? '';

const run = makeContactHandler({
  contactEmail,
  originSecret: process.env['ORIGIN_SECRET'] ?? '',
  send: async (mail) => {
    await ses.send(
      new SendEmailCommand({
        FromEmailAddress: `RocketWeb űrlap <${contactEmail}>`,
        Destination: { ToAddresses: [mail.to] },
        ReplyToAddresses: [mail.replyTo],
        Content: {
          Simple: {
            Subject: { Data: mail.subject, Charset: 'UTF-8' },
            Body: { Text: { Data: mail.text, Charset: 'UTF-8' } },
          },
        },
      }),
    );
  },
});

export const handler = (event: ApiEvent) => run(event);
