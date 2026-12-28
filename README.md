# RocketWeb – weboldal készítés KKV-knak

[![CI](https://github.com/bttnhvs/rocketweb/actions/workflows/ci.yml/badge.svg)](https://github.com/bttnhvs/rocketweb/actions/workflows/ci.yml)

A RocketWeb bemutatkozó oldala: gyors, mobilbarát weboldalakat kínál magyar kis- és középvállalkozásoknak. A projekt egyben a fejlesztői portfólióm része, ezért a kód nyilvános.

**Élő előzetes:** https://d852mtg35xrwk.cloudfront.net (saját domain még nincs)

| Világos téma | Sötét téma |
|---|---|
| ![Főoldal világos témában](docs/screenshots/home-light.webp) | ![Főoldal sötét témában](docs/screenshots/home-dark.webp) |

![Saját időpontfoglaló naptár](docs/screenshots/booking.webp)

| Főoldal | Árak | Blog |
|---|---|---|
| ![Főoldal telefonon](docs/screenshots/home-mobile.webp) | ![Árak telefonon](docs/screenshots/pricing-mobile.webp) | ![Blog telefonon](docs/screenshots/blog-mobile.webp) |

## Amire érdemes ránézni

- **52 előre generált oldal, két nyelven.** A szakmai aloldalak és a blogcikkek JSON-fájlokból készülnek: új bejegyzés = új oldal, saját címmel, meta leírással, `hreflang` címkékkel és sitemap-sorral.
- **Saját időpontfoglaló** Google Naptárral. Csak a szerver beszél a Google-lel, így a látogató böngészője nem kap harmadik féltől sütit, és nem kell süti-értesítés. A kétszeres foglalást a naptáresemény azonosítója zárja ki. (Az éles naptár összekötése folyamatban.)
- **Gyors indulás telefonon.** A főoldal szekcióinak kódja csak akkor töltődik be, amikor a látogató közeledik hozzájuk (`@defer` + `hydrate on viewport`); a betűtípusok saját, szűkített fájlok.
- **Animációk könyvtár nélkül:** CSS (`offset-path`, `keyframes`) és IntersectionObserver; a „kevesebb mozgás” beállítást mindegyik tiszteletben tartja.
- **Infrastruktúra kódból** (AWS CDK): privát S3 bucket, CloudFront és két kis Lambda, szűkre szabott jogosultságokkal.

## Stack

| Terület | Megoldás |
|---|---|
| Keretrendszer | Angular 22 – standalone komponensek, signals, Signal Forms, zoneless |
| Renderelés | Statikus generálás (prerender, `outputMode: "static"`) |
| Stílus | Tailwind CSS 4 + CSS-változós témák (világos / sötét) |
| Tartalom | JSON-fájlok (`src/app/data`) |
| Űrlap | AWS Lambda + SES |
| Időpontfoglalás | Saját naptár, AWS Lambda + Google Calendar API |
| Hosting | AWS S3 + CloudFront, CDK-val leírva (`infra/`) |
| Tesztek | Vitest |

## Futtatás helyben

Kell hozzá: Node.js 22+ és npm.

```bash
npm install
npm start              # fejlesztői szerver: http://localhost:4200
npm run dev:booking    # próbanaptár a foglaláshoz (külön terminálban, az npm start mellé)
npm run build          # éles build + prerender → dist/rocketweb/browser
npm run preview        # a kész statikus oldal kiszolgálása
npm test               # az oldal unit tesztjei
npm run test:server    # a Lambdák tesztjei
```

Az `npm start` mellett a kapcsolatfelvételi űrlap az élő API-ra küld, a foglalás a helyi próbanaptárba.

## Felépítés

```
src/
  index.html              téma betöltése villanás nélkül, fontok, meta
  styles.css              design tokenek (színek, betűk), sötét téma, animációk
  app/
    app.ts                fejléc + oldal + lábléc
    app.routes.ts         útvonalak (lazy betöltés)
    core/                 téma, SEO, nyelvpárok, naptárszámítás, az oldal adatai (site.ts)
    shared/               logó, RevealDirective, görgetési elemek
    sections/             az oldalak szekciói (egy fájl = egy szekció)
    pages/                az oldalak a szekciókból összerakva
    data/*.json           csomagok, szakmák, referenciák, blog, GYIK (magyar + .en)
    models/content.ts     a JSON-ok típusai
server/                   a két Lambda: kapcsolatfelvétel, foglalás (tesztekkel)
infra/                    AWS CDK stack, leírás: infra/README.md
scripts/                  sitemap, betűtípusok szűkítése, megosztási kép, Google Naptár összekötése
.github/workflows/        tesztek és build minden feltöltésnél
public/                   ikonok, betűk, képek, robots.txt
docs/                     DESIGN.md (színek, betűk, animációk), BRIEF.md, TASKS.md
```

## Élesítés

```bash
npm run deploy:aws     # build + feltöltés az AWS-re
```

Az első beállítás lépései: [infra/README.md](infra/README.md).

## Biztonság

Titkos kulcs nem kerülhet a repóba. A Google Naptár kulcsa titkosítva az AWS SSM Parameter Store-ban van.

## Licenc

A rakéta ikon saját rajz. A Space Grotesk és az Inter betűtípus SIL Open Font License alatt használható.
