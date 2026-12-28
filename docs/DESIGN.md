# RocketWeb – dizájn átadás

A vizuális forrás a dizájnvásznon a **„Letisztult – mindenkinek”** artboard. Ez a fájl a kódhoz szükséges szabályokat foglalja össze.

## Színek

Minden szín CSS-változó (`src/styles.css`), Tailwindben így éred el: `bg-surface`, `text-muted`, `border-line`, `bg-primary`…

| Token | Világos | Sötét | Mire |
|---|---|---|---|
| `bg` | `#F2F8F9` | `#071A20` | oldal háttér |
| `surface` | `#FFFFFF` | `#0D262E` | kártyák, fehér szekciók |
| `soft` | `#E3F1F3` | `#12333C` | halvány panelek, GYIK, kapcsolat |
| `line` / `line-strong` | `#D6E6E9` / `#C5DADF` | `#1E3D46` / `#2A4A54` | keretek |
| `text` | `#0B2A33` | `#E6F1F3` | fő szöveg |
| `muted` / `subtle` | `#3D5A63` / `#557078` | `#A9C3C9` / `#8FAAB1` | másodlagos szöveg |
| `band` | `#0B2A33` | `#030E12` | sötét sávok (Munkáim, lábléc) |
| `primary` | `#005F73` petrol | világosított | gombok, linkek, kiemelés |
| `berry` | `#9D174D` pinkes bordó | világosított | másodlagos kiemelés, „Legnépszerűbb” |
| `blush` | `#F4B6CC` | ugyanaz | kiemelő csík, rakétaláng |

Szabály: a kiemelőszínek felváltva jönnek (primary → berry). Sárga nincs.
Kontraszt: szöveg minimum 4,5:1. A `blush` csak kitöltés lehet, szövegszín nem (sötét háttéren igen).

## Tipográfia

- Címek: **Space Grotesk** 600–700, `letter-spacing: -0.02em`
- Szöveg: **Inter** 400–600, 17px, `line-height: 1.6`
- H1: `clamp(2.25rem, 3.5vw, 3.25rem)` (laptopon ~52px) · H2: 40px · H3: 22–26px

## Térközök, formák

- Tartalom szélesség: 1300px (`max-w-page`, a margóval együtt; 1536px-es laptopon ~1070px tartalom), oldalsó padding: `px-gutter` utility = `clamp(1.25rem, 10vw - 2.5rem, 9rem)` (mobilon 20px, 1280px-en 88px, 1536px-es laptopon ~114px, max. 144px). Felső korlát: a fejléc sorának ~960px kell, nagyobb margónál a gombok második sorba csúsznak.
- Szekciók: `py-section` utility (`src/styles.css`) = `clamp(4rem, 9vh, 6rem)` – alacsony laptopképernyőn ~64px, nagy monitoron 96px
- Kártya sarok: 16px (`rounded-card`), gombok 10px
- Fejléc: **sticky**, áttetsző háttér + `backdrop-blur`

## Komponensek

- **Gomb (fő):** `bg-primary text-on-primary`, 10px sarok, 600 súly
- **Gomb (másodlagos):** 1.5px `border-text` keret
- **Kártya:** `bg-surface border border-line rounded-card p-8`
- **Kiemelt csomag:** 2px `primary` keret + bordó „Legnépszerűbb” címke
- **Címke/chip:** `rounded-full bg-soft text-primary`

## Animációk

| Elem | Mit csinál | Hogyan |
|---|---|---|
| Aloldalak eleje | címke, cím, mondat és gombok egymás után felcsúsznak (a cím nem halványul, hogy azonnal látszódjon) | `PageIntro` + `.page-intro` |
| Szekciók | beúsznak (24–28px) görgetéskor, a cím alatti mondat kis késéssel követi | `RevealDirective` + `.reveal` / `.is-visible` |
| Hover | minden gomb, menüpont és önálló link 3 px-t emelkedik (mondaton belüli link nem) | „Hover lift” a `styles.css`-ben (`translate`) |
| Görgetés | színes haladásjelző csík felül; jobb lent rakéta visz a tetejére, kattintásra felszáll | `ScrollUi` |
| Hero laptop/telefon | enyhe parallax | `animation-timeline: scroll()` |
| Hero rakéta | berepül, lebeg, láng villog, füst | `launch`, `hover`, `flick`, `puff` keyframe |
| Blog kártyák | soronként, balról jobbra beúsznak; hover/fókusz: megemelkednek, kis rakéta repül a borítóra, borítónként más útvonalon (kettő hurokkal, egy körberepüli az ábrát) | `appReveal="rise"` (az első képernyőn csak csúszik, nem halványul) + `.cover-rocket` |
| Blogcikk | a borító beúszik, a rakéta egyszer a bolygóhoz repül, utána semmi sem mozog | `.post-cover` |
| Rólam oldal | a fotó felcsúszik; „Az utam”: a rakéta egyszer végigrepül a kártyák fölött (lg-től), a kártyák sorban követik | `appReveal="rise"`, `PathFlight` |
| Gyakori kérdések | a kérdések egymás után felcsúsznak; a kinyitott válasz mondatai egyenként tűnnek elő | `appReveal`, `.sentence` (`faq.ts`) |
| Időpontfoglaló | napválasztáskor az időpontok sorban felugranak; időpont után az űrlap egyben felcsúszik, mint a kapcsolati űrlap | `slot-in`, `step-fade`, `step-rise` keyframe (`booking.ts`) |
| Rólam rakéta | fel-le lebeg, füst „lélegzik” | `abob`, `asmoke` |

Mindegyik ki van kapcsolva `prefers-reduced-motion: reduce` esetén.

## Logó

`src/app/shared/logo.ts` – petrol lekerekített négyzet, benne 45°-ban fehér rakéta rózsaszín lánggal + „Rocket**Web**” felirat. A favicon: `public/favicon.svg`.
