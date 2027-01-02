/**
 * What the guest reads after booking, in two forms from the same text:
 * - invitationText(): the description inside Google's own invitation. Google draws the e-mail, we
 *   can only fill in this part; it understands simple tags (<b>, <br>, <ul>).
 * - confirmationMail(): a full e-mail in RocketWeb's look, sent by SES. Off until our own domain is
 *   verified there (GUEST_MAIL in booking-lambda.ts), because SES only mails strangers after that.
 *
 * Both go to whatever address was typed in, so the visitor's note must never be in them –
 * otherwise the form could be used to send spam to strangers. The name only after PLAIN_NAME.
 */
import type { ContactMail } from './contact';
import { TIME_ZONE } from './slots';

export type Lang = 'hu' | 'en';

/** Only letters, spaces and - ' . (dot only before a space): a web address can't get through. */
export const PLAIN_NAME = /^(?:[\p{L}\p{M}' -]|\.(?= |$)){1,60}$/u;

const TEXT = {
  hu: {
    locale: 'hu-HU',
    title: 'Megvan az időpontod!',
    hello: (name: string) => (name ? `Szia ${name}!` : 'Szia!'),
    intro: 'Köszönöm, hogy időpontot foglaltál. Fél órában átbeszéljük, milyen weboldal segítene a vállalkozásodnak. A beszélgetés ingyenes, és semmire nem kötelez.',
    when: 'Mikor',
    zone: 'budapesti idő szerint',
    length: 'Mennyi ideig',
    minutes: '30 perc',
    where: 'Hol',
    meet: 'Online, a Google Meeten. A linket a naptármeghívóban találod.',
    topicsTitle: 'Miről beszélünk?',
    topics: ['mivel foglalkozol, és kik az ügyfeleid', 'mit kell tudnia az oldaladnak', 'mennyi idő alatt és mennyiért készülhet el'],
    prepareTitle: 'Készülnöd nem kell',
    prepare: 'Ha van kedved, nézz ki két-három weboldalt, ami tetszik. Sokat segít, de nélküle is boldogulunk.',
    changeTitle: 'Közbejött valami?',
    change: 'Semmi gond: válaszolj erre a levélre, és keresünk másik időpontot. Ha lemondanád, elég elutasítanod a naptármeghívót.',
    bye: 'Várom a beszélgetést!',
    role: 'RocketWeb – weboldalak kisvállalkozásoknak',
  },
  en: {
    locale: 'en-GB',
    title: 'Your call is booked!',
    hello: (name: string) => (name ? `Hi ${name},` : 'Hi,'),
    intro: 'Thank you for booking a time. In half an hour we will talk through what kind of website would help your business. The call is free, with no obligation.',
    when: 'When',
    zone: 'Budapest time',
    length: 'How long',
    minutes: '30 minutes',
    where: 'Where',
    meet: 'Online, on Google Meet. You will find the link in the calendar invitation.',
    topicsTitle: 'What will we talk about?',
    topics: ['what you do and who your customers are', 'what your website needs to do', 'how long it could take and what it could cost'],
    prepareTitle: 'No need to prepare',
    prepare: 'If you like, pick two or three websites you enjoy. It helps a lot, but we will manage without it too.',
    changeTitle: 'Something came up?',
    change: 'No problem: reply to this email and we will find another time. To cancel, simply decline the calendar invitation.',
    bye: 'Looking forward to talking to you!',
    role: 'RocketWeb – websites for small businesses',
  },
} as const;

const escapeHtml = (s: string): string =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

/** Description of the Google Calendar event; date, time and the Meet link are added by Google. */
export function invitationText(lang: Lang): string {
  const t = TEXT[lang];
  return [
    `<b>${t.title}</b>`,
    t.intro,
    `<b>${t.topicsTitle}</b><ul>${t.topics.map((x) => `<li>${x}</li>`).join('')}</ul><b>${t.prepareTitle}</b><br>${t.prepare}`,
    `<b>${t.changeTitle}</b><br>${t.change}`,
    `${t.bye}<br>Bettina<br>${t.role}`,
  ].join('<br><br>');
}

export interface ConfirmationInput {
  to: string;
  replyTo: string;
  name: string;
  start: string;
  lang: Lang;
  /** Public address of the site, without a slash at the end (for the logo and the footer link). */
  siteUrl: string;
}

export function confirmationMail({ to, replyTo, name, start, lang, siteUrl }: ConfirmationInput): ContactMail {
  const t = TEXT[lang];
  const hello = t.hello(PLAIN_NAME.test(name) ? name : '');
  const date = new Date(start);
  const day = date.toLocaleDateString(t.locale, { timeZone: TIME_ZONE, year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' });
  const time = date.toLocaleTimeString(t.locale, { timeZone: TIME_ZONE, hour: '2-digit', minute: '2-digit' });

  const text = [
    hello, '', t.intro, '',
    `${t.when}: ${day}, ${time} (${t.zone})`, `${t.length}: ${t.minutes}`, `${t.where}: ${t.meet}`, '',
    t.topicsTitle, ...t.topics.map((x) => `- ${x}`), '',
    t.prepareTitle, t.prepare, '', t.changeTitle, t.change, '', t.bye, 'Bettina', t.role, siteUrl,
  ].join('\n');

  // E-mail programs know little CSS: tables for the layout, inline styles, no web fonts.
  const font = 'font-family:Arial,Helvetica,sans-serif';
  const row = (label: string, value: string) =>
    `<tr><td style="${font};padding:6px 16px 6px 0;font-size:14px;color:#3d5a63;vertical-align:top;white-space:nowrap">${label}</td>` +
    `<td style="${font};padding:6px 0;font-size:16px;line-height:1.5;color:#0b2a33">${value}</td></tr>`;
  const heading = (s: string) => `<h2 style="${font};margin:28px 0 8px;font-size:18px;color:#005f73">${s}</h2>`;
  const p = (s: string) => `<p style="${font};margin:0;font-size:16px;line-height:1.6;color:#0b2a33">${s}</p>`;

  const html = `<!doctype html>
<html lang="${lang}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><meta name="color-scheme" content="light"><title>${t.title}</title></head>
<body style="margin:0;padding:0;background:#e3f1f3">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#e3f1f3"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden">
<tr><td style="background:#005f73;padding:28px 32px">
<table role="presentation" cellpadding="0" cellspacing="0"><tr>
<td style="padding-right:12px"><img src="${siteUrl}/apple-touch-icon.png" width="36" height="36" alt="" style="display:block;border-radius:9px"></td>
<td style="${font};font-size:20px;font-weight:bold;color:#ffffff">RocketWeb</td></tr></table>
<h1 style="${font};margin:22px 0 0;font-size:28px;line-height:1.25;color:#ffffff">${t.title}</h1>
</td></tr>
<tr><td style="height:5px;background:#9d174d;font-size:0;line-height:0">&nbsp;</td></tr>
<tr><td style="padding:28px 32px 32px">
<p style="${font};margin:0 0 10px;font-size:18px;font-weight:bold;color:#0b2a33">${escapeHtml(hello)}</p>
${p(t.intro)}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:24px;background:#f2f8f9;border:1px solid #d6e6e9;border-radius:12px"><tr><td style="padding:14px 20px">
<table role="presentation" cellpadding="0" cellspacing="0">
${row(t.when, `<strong>${day}, ${time}</strong><br><span style="font-size:14px;color:#3d5a63">${t.zone}</span>`)}
${row(t.length, t.minutes)}
${row(t.where, t.meet)}
</table></td></tr></table>
${heading(t.topicsTitle)}
<ul style="${font};margin:0;padding-left:20px;font-size:16px;line-height:1.7;color:#0b2a33">${t.topics.map((x) => `<li>${x}</li>`).join('')}</ul>
${heading(t.prepareTitle)}
${p(t.prepare)}
${heading(t.changeTitle)}
${p(t.change)}
<p style="${font};margin:28px 0 0;font-size:16px;line-height:1.6;color:#0b2a33">${t.bye}<br><strong>Bettina</strong></p>
</td></tr>
<tr><td style="${font};padding:18px 32px;border-top:1px solid #d6e6e9;font-size:13px;line-height:1.5;color:#3d5a63">${t.role}<br><a href="${siteUrl}" style="color:#005f73">${siteUrl.replace(/^https?:\/\//, '')}</a></td></tr>
</table></td></tr></table>
</body></html>`;

  return { to, replyTo, subject: `${t.title} ${day}, ${time}`, text, html };
}
