import { Component } from '@angular/core';
import { RevealDirective } from '../shared/reveal.directive';

/**
 * Hero – text on the left, a laptop + phone mockup on the right (from the
 * "Letisztult" artboard). The mockup is decorative (aria-hidden).
 *
 * Animations (all in this component's styles, all off with prefers-reduced-motion
 * via the global rule in styles.css):
 *  - launch: the big rocket flies in from bottom-left, then `hover` floats it
 *  - flick:  the flame flickers (scaleY from its top edge)
 *  - puff:   smoke clouds rise and fade (each with its own --dx drift and delay)
 *  - twinkle: stars pulse
 *  - parallax: laptop and phone move up at different speeds while scrolling
 *    (CSS scroll-driven animation, only where `animation-timeline` is supported)
 */
@Component({
  selector: 'app-hero',
  imports: [RevealDirective],
  template: `
    <section id="top" class="mx-auto grid max-w-page items-center gap-16 px-gutter py-section md:grid-cols-2">
      <div appReveal="left" class="flex flex-col gap-6">
        <p class="m-0 text-sm font-semibold tracking-[0.08em] text-primary uppercase">Weboldal készítés Budapest</p>
        <h1 class="m-0 text-[clamp(2.25rem,3.5vw,3.25rem)] font-bold">
          Weboldal, ami <mark class="bg-blush/70 px-1 text-inherit">ügyfelet hoz</mark> a vállalkozásodnak.
        </h1>
        <p class="m-0 max-w-[520px] text-[19px] text-muted">
          Gyors, mobilbarát és a Google-ben is megtalálható oldalak kis- és középvállalkozásoknak. Fix ár, két hét alatt élesben.
        </p>
        <div class="flex flex-wrap gap-3">
          <a href="#kapcsolat" class="rounded-[10px] bg-primary px-6 py-4 font-semibold text-on-primary no-underline">Foglalj konzultációt</a>
          <a href="#csomagok" class="rounded-[10px] border-[1.5px] border-text px-6 py-[15px] font-semibold text-text no-underline">Csomagok és árak</a>
        </div>
        <p class="m-0 text-sm text-subtle">Vagy hívj: <a href="tel:+36000000000" class="font-semibold text-text">[TELEFONSZÁM]</a></p>
      </div>

      <!-- Mockup: laptop + phone with the animated rocket. Purely decorative. -->
      <div class="relative h-[360px] sm:h-[440px]" aria-hidden="true">
        <!-- Laptop / browser window -->
        <div class="px-slow absolute inset-[0_60px_40px_0] overflow-hidden rounded-card border border-line bg-surface shadow-[0_24px_48px_-24px_rgba(11,42,51,0.25)]">
          <div class="flex h-9 items-center gap-1.5 border-b border-line bg-soft px-3.5">
            <span class="size-2.5 rounded-full bg-line-strong"></span>
            <span class="size-2.5 rounded-full bg-line-strong"></span>
            <span class="size-2.5 rounded-full bg-line-strong"></span>
          </div>
          <div class="relative h-[calc(100%-36px)] overflow-hidden bg-soft">
            <!-- dotted flight path -->
            <svg class="absolute inset-0 size-full" viewBox="0 0 500 360" preserveAspectRatio="none">
              <path d="M30 350 C 120 300 180 240 240 175" fill="none" stroke="var(--primary)" stroke-width="3"
                    stroke-dasharray="2 12" stroke-linecap="round" opacity=".5" />
            </svg>
            <!-- planets -->
            <div class="absolute -right-[50px] -bottom-[50px] size-[170px] rounded-full border-2 border-berry bg-berry/10"></div>
            <div class="absolute top-6 right-[30px] size-10 rounded-full border-2 border-primary bg-primary/15"></div>
            <!-- stars -->
            <span class="star bg-primary" style="left: 10%; top: 14%"></span>
            <span class="star bg-berry" style="left: 36%; top: 8%; animation-delay: -0.8s"></span>
            <span class="star bg-primary" style="left: 66%; top: 34%; animation-delay: -1.6s"></span>
            <span class="star bg-berry" style="left: 16%; top: 50%; animation-delay: -0.4s"></span>
            <!-- smoke -->
            <span class="puff" style="--dx: -30px; left: 24%; width: 48px; height: 48px"></span>
            <span class="puff" style="--dx: -10px; left: 31%; width: 38px; height: 38px; animation-delay: -1s"></span>
            <span class="puff" style="--dx: -50px; left: 18%; width: 32px; height: 32px; animation-delay: -2s"></span>
            <!-- the rocket -->
            <svg class="big-rocket" viewBox="0 0 64 64">
              <g transform="rotate(45 32 32)">
                <path class="flame" d="M27 43 Q32 62 37 43 Z" fill="var(--blush)" />
                <path d="M24 35 L16 46 L25 43 Z M40 35 L48 46 L39 43 Z" fill="var(--berry)" />
                <path d="M32 8 C41 17 43 30 40 43 L24 43 C21 30 23 17 32 8 Z" fill="var(--primary)" />
                <circle cx="32" cy="25" r="5" fill="var(--surface)" />
                <path d="M26 38h12" stroke="var(--surface)" stroke-width="1.5" opacity=".6" />
              </g>
            </svg>
          </div>
        </div>

        <!-- Phone -->
        <div class="px-fast absolute right-0 bottom-0 h-[280px] w-[145px] rounded-[28px] bg-band p-2 shadow-[0_24px_48px_-20px_rgba(11,42,51,0.35)] sm:h-[330px] sm:w-[170px]">
          <div class="flex size-full flex-col gap-2.5 overflow-hidden rounded-[22px] bg-bg px-3 py-3.5 text-left">
            <div class="flex items-center justify-between">
              <span class="flex items-center gap-1 font-display text-[11px] font-bold text-text">
                <svg width="16" height="16" viewBox="0 0 64 64">
                  <rect width="64" height="64" rx="16" fill="var(--primary)" />
                  <g transform="rotate(45 32 32)"><path d="M32 8 C41 17 43 30 40 43 L24 43 C21 30 23 17 32 8 Z" fill="#fff" /></g>
                </svg>
                Rocket<span class="text-primary">Web</span>
              </span>
              <span class="flex flex-col gap-[3px]">
                <span class="h-0.5 w-3.5 bg-text"></span><span class="h-0.5 w-3.5 bg-text"></span><span class="h-0.5 w-3.5 bg-text"></span>
              </span>
            </div>
            <span class="font-display text-[15px] leading-[1.1] font-bold text-text sm:text-[17px]">
              Weboldal, ami <span class="bg-blush/70 px-0.5">ügyfelet hoz</span>.
            </span>
            <span class="block h-[5px] w-[90%] rounded-[3px] bg-line-strong"></span>
            <span class="block h-[5px] w-[70%] rounded-[3px] bg-line-strong"></span>
            <span class="self-start rounded-md bg-primary px-2.5 py-1.5 text-[10px] font-semibold text-on-primary">Foglalj konzultációt</span>
            <div class="relative grow overflow-hidden rounded-[14px] bg-soft">
              <span class="star bg-berry" style="left: 14%; top: 18%; width: 5px; height: 5px"></span>
              <span class="star bg-primary" style="left: 74%; top: 26%; width: 5px; height: 5px; animation-delay: -1s"></span>
              <span class="puff" style="--dx: -12px; left: 26%; bottom: 10px; width: 22px; height: 22px"></span>
              <span class="puff" style="--dx: -4px; left: 36%; bottom: 10px; width: 16px; height: 16px; animation-delay: -1.4s"></span>
              <svg class="big-rocket small" viewBox="0 0 64 64">
                <g transform="rotate(45 32 32)">
                  <path class="flame" d="M27 43 Q32 62 37 43 Z" fill="var(--blush)" />
                  <path d="M24 35 L16 46 L25 43 Z M40 35 L48 46 L39 43 Z" fill="var(--berry)" />
                  <path d="M32 8 C41 17 43 30 40 43 L24 43 C21 30 23 17 32 8 Z" fill="var(--primary)" />
                  <circle cx="32" cy="25" r="5" fill="var(--surface)" />
                </g>
              </svg>
            </div>
            <div class="flex gap-1.5">
              <span class="h-[34px] flex-1 rounded-lg bg-primary/15"></span>
              <span class="h-[34px] flex-1 rounded-lg bg-berry/10"></span>
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: `
    .big-rocket {
      position: absolute;
      left: 50%;
      top: 50%;
      width: 170px;
      height: 170px;
      margin: -100px 0 0 -85px;
      animation:
        launch 1.4s cubic-bezier(0.2, 0.8, 0.2, 1) both,
        hover 3s ease-in-out 1.4s infinite;
    }
    .big-rocket.small {
      width: 70px;
      height: 70px;
      margin: -42px 0 0 -35px;
      animation-delay: 0.3s, 1.9s;
    }
    .flame {
      transform-box: fill-box;
      transform-origin: 50% 0;
      animation: flick 0.12s ease-in-out infinite alternate;
    }
    .star {
      position: absolute;
      width: 7px;
      height: 7px;
      border-radius: 50%;
      animation: twinkle 2.4s ease-in-out infinite alternate;
    }
    .puff {
      position: absolute;
      bottom: 40px;
      border-radius: 50%;
      background: var(--surface);
      opacity: 0;
      animation: puff 3s ease-out infinite;
    }

    @keyframes launch {
      from { transform: translate(-140px, 160px); opacity: 0; }
      to { transform: none; opacity: 1; }
    }
    @keyframes hover {
      50% { transform: translate(6px, -10px); }
    }
    @keyframes flick {
      from { transform: scaleY(0.6); opacity: 0.6; }
      to { transform: scaleY(1.25); opacity: 1; }
    }
    @keyframes twinkle {
      to { opacity: 0.2; transform: scale(0.5); }
    }
    @keyframes puff {
      0% { opacity: 0.9; transform: scale(0.3); }
      100% { opacity: 0; transform: translate(var(--dx), -50px) scale(1.7); }
    }

    /* Parallax on scroll – progressive enhancement, no JavaScript. */
    @supports (animation-timeline: scroll()) {
      .px-slow, .px-fast {
        animation-timeline: scroll(root);
        animation-range: 0 700px;
        animation-timing-function: linear;
        animation-fill-mode: both;
      }
      .px-slow { animation-name: px-slow; }
      .px-fast { animation-name: px-fast; }
      @keyframes px-slow { to { transform: translateY(-30px); } }
      @keyframes px-fast { to { transform: translateY(-80px); } }
    }

    @media (prefers-reduced-motion: reduce) {
      .big-rocket, .flame, .star { animation: none; }
      .puff { display: none; }
    }
  `,
})
export class Hero {}
