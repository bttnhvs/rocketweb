/**
 * Local stand-in for the booking API (`npm run dev:booking`), used by `npm start` through
 * proxy.conf.json. Real rules and validation, but a fake calendar in memory: trying it out
 * writes nothing to Google Calendar and sends no e-mail.
 */
import { createServer } from 'node:http';
import { makeBookingHandlers } from './booking';
import { type Busy, allSlots, slotEnd } from './slots';

const PORT = 4310;
// Every 4th slot looks busy, so the page shows gaps like a real calendar.
const busy: Busy[] = allSlots(new Date())
  .filter((_, i) => i % 4 === 1)
  .map((start) => ({ start, end: slotEnd(start) }));

const { slots, book } = makeBookingHandlers({
  calendar: {
    busy: async () => busy,
    book: async ({ start, end }) => {
      busy.push({ start, end });
      return true;
    },
  },
  contactEmail: 'owner@example.com',
  originSecret: '',
  notify: async (mail) => console.log(`\n[fake e-mail] ${mail.subject}\n${mail.text}`),
});

createServer(async (req, res) => {
  let body = '';
  for await (const chunk of req) body += chunk;
  const result = req.method === 'GET' ? await slots({}) : await book({ body });
  res.writeHead(result.statusCode, result.headers).end(result.body);
}).listen(PORT, '127.0.0.1', () => console.log(`Fake booking API: http://localhost:${PORT}`));
