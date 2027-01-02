// Sends one e-mail through Amazon SES. Shared by both Lambdas.
// The AWS SDK v3 is part of the Lambda Node.js runtime, so esbuild leaves it out of the bundle.
import { SESv2Client, SendEmailCommand } from '@aws-sdk/client-sesv2';
import type { ContactMail } from './contact';

const ses = new SESv2Client({});

export const sesSender = (from: string, fromName = 'RocketWeb űrlap') => async (mail: ContactMail): Promise<void> => {
  await ses.send(
    new SendEmailCommand({
      FromEmailAddress: `${fromName} <${from}>`,
      Destination: { ToAddresses: [mail.to] },
      ReplyToAddresses: [mail.replyTo],
      Content: {
        Simple: {
          Subject: { Data: mail.subject, Charset: 'UTF-8' },
          Body: {
            Text: { Data: mail.text, Charset: 'UTF-8' },
            ...(mail.html ? { Html: { Data: mail.html, Charset: 'UTF-8' } } : {}),
          },
        },
      },
    }),
  );
};
