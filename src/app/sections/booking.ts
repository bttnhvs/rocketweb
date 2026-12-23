import { Component, ElementRef, Injector, afterNextRender, computed, inject, input, signal, viewChild } from '@angular/core';
import { FormField, email, form, maxLength, required, submit, validate } from '@angular/forms/signals';
import { TIME_ZONE, addMonths, dayKey, groupByDay, monthWeeks } from '../core/booking-calendar';
import { RevealDirective } from '../shared/reveal.directive';
import { SITE } from '../core/site';

type LoadStatus = 'loading' | 'ready' | 'error';
type SendStatus = 'idle' | 'sending' | 'sent' | 'error';

/** All visible texts per language. Validation messages are keyed by the Hungarian schema message. */
const TEXT = {
  hu: {
    id: 'idopont',
    locale: 'hu-HU',
    title: 'Foglalj időpontot',
    intro: 'Válassz egy szabad időpontot egy ingyenes, 30 perces online konzultációra – átbeszéljük, milyen oldal kell a vállalkozásodnak.',
    weekdays: ['H', 'K', 'Sze', 'Cs', 'P', 'Szo', 'V'],
    weekdaysLong: ['hétfő', 'kedd', 'szerda', 'csütörtök', 'péntek', 'szombat', 'vasárnap'],
    prev: 'Előző hónap',
    next: 'Következő hónap',
    loading: 'Szabad időpontok betöltése…',
    loadError: 'A naptár most nem érhető el. Próbáld újra, vagy írj az űrlapon, és egyeztetünk egy időpontot.',
    retry: 'Újrapróbálom',
    formLink: 'Az űrlaphoz',
    formHref: '/kapcsolat#kapcsolat',
    none: 'Most nincs szabad időpont. Írj az űrlapon, és találunk egyet.',
    pickDay: 'Válassz egy napot a naptárban.',
    pickTime: 'Válassz időpontot',
    zone: 'Az időpontok budapesti idő szerint értendők.',
    change: 'Másik időpont',
    details: '30 perc · Google Meet',
    honeypot: 'Ezt hagyd üresen:',
    name: 'Név',
    email: 'E-mail',
    emailHint: 'ide küldöm a meghívót',
    note: 'Miről beszéljünk?',
    optional: '(nem kötelező)',
    consentBefore: 'Elolvastam az',
    consentLink: 'adatkezelési tájékoztatót',
    consentHref: '/adatkezeles',
    consentAfter: ', és hozzájárulok, hogy a megadott adataimat az időpont egyeztetéséhez kezeld.',
    submit: 'Lefoglalom →',
    sending: 'Foglalás…',
    taken: 'Ezt az időpontot közben lefoglalták. Válassz egy másikat!',
    error: 'Nem sikerült a foglalás. Próbáld újra, vagy írj közvetlenül:',
    sentTitle: 'Megvan az időpontod!',
    sentText: 'A meghívót a Google Meet linkjével elküldtem e-mailben. Ha nem látod, nézd meg a spam mappát is.',
    errors: {} as Record<string, string>,
  },
  en: {
    id: 'booking',
    locale: 'en-GB',
    title: 'Book a call',
    intro: 'Pick a free slot for a free 30-minute online consultation – we talk through what kind of website your business needs.',
    weekdays: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'],
    weekdaysLong: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
    prev: 'Previous month',
    next: 'Next month',
    loading: 'Loading free slots…',
    loadError: 'The calendar is not available right now. Try again, or send me a message with the form and we will find a time.',
    retry: 'Try again',
    formLink: 'Go to the form',
    formHref: '/en/contact#contact',
    none: 'There are no free slots right now. Send me a message with the form and we will find one.',
    pickDay: 'Pick a day in the calendar.',
    pickTime: 'Pick a time',
    zone: 'Times are in Budapest time (CET/CEST).',
    change: 'Choose another time',
    details: '30 minutes · Google Meet',
    honeypot: 'Leave this empty:',
    name: 'Name',
    email: 'Email',
    emailHint: 'I send the invitation here',
    note: 'What shall we talk about?',
    optional: '(optional)',
    consentBefore: 'I have read the',
    consentLink: 'privacy notice',
    consentHref: '/en/privacy',
    consentAfter: ' and agree that you handle my data to arrange the call.',
    submit: 'Book it →',
    sending: 'Booking…',
    taken: 'Somebody has just booked this slot. Please pick another one.',
    error: 'Booking failed. Please try again or write to me directly:',
    sentTitle: 'Your call is booked!',
    sentText: 'I have sent the invitation with the Google Meet link by email. If you can’t see it, check your spam folder.',
    errors: {
      'Add meg a neved.': 'Please enter your name.',
      'Add meg az e-mail-címed.': 'Please enter your email address.',
      'Ez nem tűnik érvényes e-mail-címnek.': 'This does not look like a valid email address.',
      'A foglaláshoz fogadd el az adatkezelési tájékoztatót.': 'Please accept the privacy notice to book.',
    } as Record<string, string>,
  },
};

/**
 * Online booking – our own calendar. Three steps in one card: day → time → details.
 *
 * GET /api/slots lists the free slots, POST /api/booking books one (server/booking.ts). Google
 * Calendar is only reached by the server, so the visitor's browser gets no Google cookie and
 * needs no consent banner. Locally `npm run dev:booking` answers with a fake calendar.
 *
 * Prerendering: slots change all the time, so they load only in the browser (afterNextRender);
 * the static HTML holds the "loading" state.
 */
@Component({
  selector: 'app-booking',
  imports: [FormField, RevealDirective],
  template: `
    <section [id]="t().id" class="bg-bg">
      <div class="mx-auto flex max-w-page flex-col gap-6 px-gutter py-section">
        <div class="flex flex-col gap-2">
          <h2 appReveal class="m-0 text-4xl">{{ t().title }}<span class="text-berry">.</span></h2>
          <p appReveal class="m-0 max-w-[640px] text-muted delay-120">{{ t().intro }}</p>
        </div>

        <div class="overflow-hidden rounded-card border border-line bg-surface">
          @if (send() === 'sent') {
            <div #panel tabindex="-1" role="status" class="flex min-h-[320px] flex-col items-center justify-center gap-3 p-8 text-center outline-none">
              <span aria-hidden="true" class="grid size-14 place-items-center rounded-full bg-soft text-primary">
                <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
              </span>
              <p class="m-0 font-display text-2xl font-semibold">{{ t().sentTitle }}</p>
              <p class="m-0 font-semibold text-primary">{{ slotLabel() }}</p>
              <p class="m-0 max-w-[440px] text-muted">{{ t().sentText }}</p>
            </div>
          } @else if (load() !== 'ready' || days().size === 0) {
            <div class="flex min-h-[320px] flex-col items-center justify-center gap-4 p-8 text-center">
              <p [attr.role]="load() === 'error' ? 'alert' : 'status'" class="m-0 max-w-[440px] text-muted">
                {{ load() === 'loading' ? t().loading : load() === 'error' ? t().loadError : t().none }}
              </p>
              @if (load() !== 'loading') {
                <div class="flex flex-wrap justify-center gap-3">
                  @if (load() === 'error') {
                    <button type="button" (click)="loadSlots()" class="rounded-full btn-primary px-6 py-3 font-semibold">{{ t().retry }}</button>
                  }
                  <a [href]="t().formHref" class="rounded-full btn-outline px-6 py-3 font-semibold no-underline">{{ t().formLink }}</a>
                </div>
              }
            </div>
          } @else {
            <div class="grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
              <!-- 1. Day -->
              <div class="flex flex-col gap-4 p-5 sm:p-8">
                <div class="flex items-center justify-between">
                  <p aria-live="polite" class="m-0 font-display text-xl font-semibold first-letter:uppercase">{{ monthLabel() }}</p>
                  <div class="flex gap-2">
                    <button type="button" class="grid size-10 place-items-center rounded-full btn-icon disabled:pointer-events-none disabled:opacity-35"
                            [disabled]="!canPrev()" [attr.aria-label]="t().prev" (click)="moveMonth(-1)">
                      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 5-7 7 7 7" /></svg>
                    </button>
                    <button type="button" class="grid size-10 place-items-center rounded-full btn-icon disabled:pointer-events-none disabled:opacity-35"
                            [disabled]="!canNext()" [attr.aria-label]="t().next" (click)="moveMonth(1)">
                      <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m9 5 7 7-7 7" /></svg>
                    </button>
                  </div>
                </div>
                <table class="w-full table-fixed border-collapse text-center">
                  <thead>
                    <tr>
                      @for (d of t().weekdays; track $index) {
                        <th scope="col" class="pb-2 text-xs font-semibold text-subtle"><abbr [title]="t().weekdaysLong[$index]" class="no-underline">{{ d }}</abbr></th>
                      }
                    </tr>
                  </thead>
                  <tbody>
                    @for (week of weeks(); track $index) {
                      <tr>
                        @for (cell of week; track $index) {
                          <td class="p-0.5">
                            @if (cell) {
                              @if (days().has(cell.key)) {
                                <button type="button" class="day" [attr.aria-pressed]="day() === cell.key"
                                        [attr.aria-label]="dayLabel(cell.key)" (click)="pickDay(cell.key)">{{ cell.day }}</button>
                              } @else {
                                <span class="grid h-11 place-items-center text-subtle opacity-55">{{ cell.day }}</span>
                              }
                            }
                          </td>
                        }
                      </tr>
                    }
                  </tbody>
                </table>
                <p class="m-0 text-sm text-subtle">{{ t().zone }}</p>
              </div>

              <!-- 2. Time, 3. details -->
              <div #panel tabindex="-1" class="flex flex-col gap-4 border-t border-line bg-soft/60 p-5 outline-none sm:p-8 md:border-t-0 md:border-l">
                @if (taken()) {
                  <p role="alert" class="m-0 font-semibold text-berry">{{ t().taken }}</p>
                }
                @if (slot()) {
                  <div class="step-in flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <p class="m-0 font-display text-xl font-semibold first-letter:uppercase">{{ slotLabel() }}</p>
                      <p class="m-0 text-sm text-muted">{{ t().details }}</p>
                    </div>
                    <button type="button" (click)="pickSlot(null)" class="text-sm font-semibold text-primary underline underline-offset-2">{{ t().change }}</button>
                  </div>
                  <form novalidate (submit)="onSubmit($event)" class="steps flex flex-col gap-4">
                    <p class="hidden">
                      <label>{{ t().honeypot }} <input #botField tabindex="-1" autocomplete="off" /></label>
                    </p>
                    <div class="field">
                      <label for="bk-name">{{ t().name }}</label>
                      <input id="bk-name" autocomplete="name" [formField]="bookingForm.name"
                             [attr.aria-invalid]="showError(bookingForm.name)" aria-describedby="bk-name-err" />
                      <span id="bk-name-err" class="err">{{ errorText(bookingForm.name) }}</span>
                    </div>
                    <div class="field">
                      <label for="bk-email">{{ t().email }} <span class="hint">({{ t().emailHint }})</span></label>
                      <input id="bk-email" type="email" autocomplete="email" [formField]="bookingForm.email"
                             [attr.aria-invalid]="showError(bookingForm.email)" aria-describedby="bk-email-err" />
                      <span id="bk-email-err" class="err">{{ errorText(bookingForm.email) }}</span>
                    </div>
                    <div class="field">
                      <label for="bk-note">{{ t().note }} <span class="hint">{{ t().optional }}</span></label>
                      <textarea id="bk-note" rows="2" [formField]="bookingForm.note"></textarea>
                    </div>
                    <div class="flex flex-col gap-1">
                      <label class="flex items-start gap-3 text-[13px] text-muted">
                        <input type="checkbox" [formField]="bookingForm.consent" class="mt-0.5 size-[18px] shrink-0 accent-primary"
                               [attr.aria-invalid]="showError(bookingForm.consent)" aria-describedby="bk-consent-err" />
                        <span>
                          {{ t().consentBefore }} <a [href]="t().consentHref" target="_blank" class="font-semibold text-primary underline underline-offset-2">{{ t().consentLink }}</a>{{ t().consentAfter }}
                        </span>
                      </label>
                      <span id="bk-consent-err" class="err">{{ errorText(bookingForm.consent) }}</span>
                    </div>
                    @if (send() === 'error') {
                      <p role="alert" class="m-0 text-sm text-berry">{{ t().error }} {{ site.email }}</p>
                    }
                    <button type="submit" [disabled]="send() === 'sending'" class="self-start rounded-full btn-primary px-7 py-3.5 font-semibold disabled:opacity-60">
                      {{ send() === 'sending' ? t().sending : t().submit }}
                    </button>
                  </form>
                } @else if (day()) {
                  <div>
                    <p class="m-0 font-display text-xl font-semibold first-letter:uppercase">{{ dayLabel(day()!) }}</p>
                    <p class="m-0 text-sm text-muted">{{ t().pickTime }}</p>
                  </div>
                  <ul class="m-0 grid list-none grid-cols-3 gap-2 p-0 sm:grid-cols-4">
                    <!-- Every slot is unique, so another day means new <li>s and the animation plays again. -->
                    @for (s of daySlots(); track s; let i = $index) {
                      <li class="slot-in" [style.animation-delay]="i * 35 + 'ms'"><button type="button" class="time" (click)="pickSlot(s)">{{ timeLabel(s) }}</button></li>
                    }
                  </ul>
                } @else {
                  <p class="m-0 my-auto text-center text-muted">{{ t().pickDay }}</p>
                }
              </div>
            </div>
          }
        </div>
      </div>
    </section>
  `,
  styles: `
    .day, .time {
      width: 100%;
      height: 44px; /* comfortable touch target */
      border-radius: 10px;
      font-weight: 600;
      transition: background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease;
    }
    .day { background: var(--soft); color: var(--text); }
    .day:hover { background: color-mix(in srgb, var(--primary) 22%, var(--soft)); }
    .day[aria-pressed='true'] { background: var(--primary); color: var(--on-primary); }
    .time { border: 1.5px solid var(--line-strong); background: var(--surface); color: var(--text); }
    .time:hover { border-color: var(--primary); background: var(--primary); color: var(--on-primary); }

    /*
     * Step changes: times pop up one after the other, the form slides in from the right, field by
     * field. The elements are created on each change, so plain CSS animations are enough. Fill
     * mode "backwards", not "both": it would keep holding transform and block the button's hover lift.
     * Reduced motion: switched off for the whole site in styles.css.
     */
    .slot-in { animation: slot-in 0.35s cubic-bezier(0.2, 0.75, 0.2, 1) backwards; }
    .step-in, .steps > * { animation: step-in 0.45s cubic-bezier(0.2, 0.75, 0.2, 1) backwards; }
    .steps > :nth-child(2) { animation-delay: 60ms; }
    .steps > :nth-child(3) { animation-delay: 120ms; }
    .steps > :nth-child(4) { animation-delay: 180ms; }
    .steps > :nth-child(5) { animation-delay: 240ms; }
    .steps > :last-child { animation-delay: 300ms; }
    @keyframes slot-in { from { opacity: 0; transform: translateY(12px) scale(0.92); } }
    @keyframes step-in { from { opacity: 0; transform: translateX(28px); } }

    .field { display: flex; flex-direction: column; gap: 6px; }
    .field label { font-size: 13px; font-weight: 700; }
    .hint { font-weight: 400; color: var(--muted); }
    .field input, .field textarea {
      width: 100%;
      border: 1px solid var(--line-strong);
      border-radius: 10px;
      background: var(--surface);
      color: var(--text);
      padding: 10px 14px;
      font: inherit;
      font-size: 16px; /* below 16px iPhones zoom in on focus */
    }
    .field [aria-invalid='true'] { border-color: var(--berry); }
    .err { font-size: 13px; color: var(--berry); }
    .err:empty { display: none; }
  `,
})
export class BookingSection {
  readonly lang = input<'hu' | 'en'>('hu');
  protected readonly t = computed(() => TEXT[this.lang()]);
  protected readonly site = SITE;

  // ───────────── Free slots ─────────────
  protected readonly load = signal<LoadStatus>('loading');
  private readonly slots = signal<readonly string[]>([]);
  protected readonly days = computed(() => groupByDay(this.slots()));

  // ───────────── Selection ─────────────
  private readonly month = signal('');
  protected readonly day = signal<string | null>(null);
  protected readonly slot = signal<string | null>(null);
  protected readonly daySlots = computed(() => this.days().get(this.day() ?? '') ?? []);

  protected readonly weeks = computed(() => (this.month() ? monthWeeks(this.month()) : []));
  /** Only months that have a free slot can be reached with the arrows. */
  private readonly months = computed(() => [...this.days().keys()].map((key) => key.slice(0, 7)));
  protected readonly canPrev = computed(() => this.month() > (this.months()[0] ?? ''));
  protected readonly canNext = computed(() => this.month() < (this.months().at(-1) ?? ''));

  protected readonly monthLabel = computed(() => this.format(`${this.month()}-01T12:00:00Z`, { year: 'numeric', month: 'long' }));
  protected readonly slotLabel = computed(() => {
    const slot = this.slot();
    return slot ? `${this.dayLabel(dayKey(slot))}, ${this.timeLabel(slot)}` : '';
  });

  // ───────────── Form ─────────────
  protected readonly send = signal<SendStatus>('idle');
  protected readonly taken = signal(false);
  private readonly submitted = signal(false);
  private readonly botField = viewChild<ElementRef<HTMLInputElement>>('botField');
  private readonly panel = viewChild<ElementRef<HTMLElement>>('panel');
  private readonly injector = inject(Injector);

  protected readonly model = signal({ name: '', email: '', note: '', consent: false });
  protected readonly bookingForm = form(this.model, (p) => {
    required(p.name, { message: 'Add meg a neved.' });
    // Also sets the inputs' maxlength attribute; same limits as server/booking.ts.
    maxLength(p.name, 100);
    maxLength(p.note, 1000);
    required(p.email, { message: 'Add meg az e-mail-címed.' });
    email(p.email, { message: 'Ez nem tűnik érvényes e-mail-címnek.' });
    validate(p.consent, ({ value }) =>
      value() ? undefined : { kind: 'consent', message: 'A foglaláshoz fogadd el az adatkezelési tájékoztatót.' },
    );
  });

  constructor() {
    afterNextRender(() => void this.loadSlots());
  }

  protected async loadSlots(): Promise<void> {
    this.load.set('loading');
    try {
      const response = await fetch('/api/slots');
      const data = (await response.json()) as { ok: boolean; slots: string[] };
      if (!response.ok || !data.ok) throw new Error('slots');
      this.slots.set(data.slots);
      // Open on the first month that has something free.
      if (data.slots.length) this.month.set(dayKey(data.slots[0]).slice(0, 7));
      this.load.set('ready');
    } catch {
      this.load.set('error');
    }
  }

  protected moveMonth(step: number): void {
    this.month.update((month) => addMonths(month, step));
  }

  protected pickDay(key: string): void {
    this.day.set(key);
    this.taken.set(false);
    this.pickSlot(null);
  }

  protected pickSlot(slot: string | null): void {
    this.slot.set(slot);
    this.send.set('idle');
    if (slot) this.taken.set(false);
    this.focusPanel();
  }

  /** The clicked button may disappear, so move the focus to the new step (keyboard and screen-reader users, phones). */
  private focusPanel(): void {
    afterNextRender(() => this.panel()?.nativeElement.focus(), { injector: this.injector });
  }

  private format(instant: string, options: Intl.DateTimeFormatOptions): string {
    return new Intl.DateTimeFormat(this.t().locale, { timeZone: TIME_ZONE, ...options }).format(new Date(instant));
  }
  protected dayLabel(key: string): string {
    return this.format(`${key}T12:00:00Z`, { month: 'long', day: 'numeric', weekday: 'long' });
  }
  protected timeLabel(slot: string): string {
    return this.format(slot, { hour: '2-digit', minute: '2-digit' });
  }

  /** Show an error only after the field was touched or the form submitted. */
  protected showError(field: typeof this.bookingForm.name | typeof this.bookingForm.consent): boolean {
    const state = field();
    return state.invalid() && (state.touched() || this.submitted());
  }
  protected errorText(field: typeof this.bookingForm.name | typeof this.bookingForm.consent): string {
    if (!this.showError(field)) return '';
    const message = field().errors()[0]?.message ?? '';
    return this.t().errors[message] ?? message;
  }

  protected async onSubmit(event: Event): Promise<void> {
    event.preventDefault();
    this.submitted.set(true);

    await submit(this.bookingForm, async () => {
      this.send.set('sending');
      try {
        const response = await fetch('/api/booking', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...this.model(),
            start: this.slot(),
            lang: this.lang(),
            // Humans never fill this; the server drops bookings where it has a value.
            botField: this.botField()?.nativeElement.value ?? '',
          }),
        });
        if (response.status === 409) {
          // Taken in the meantime: fresh list, same day, the typed data stays in the form.
          await this.loadSlots();
          this.pickSlot(null);
          this.taken.set(true);
          const day = this.day();
          if (day && this.days().has(day)) this.month.set(day.slice(0, 7));
          else this.day.set(null);
        } else if (response.ok) {
          this.send.set('sent');
          this.focusPanel();
        } else {
          this.send.set('error');
        }
      } catch {
        this.send.set('error');
      }
      return undefined;
    });
  }
}
