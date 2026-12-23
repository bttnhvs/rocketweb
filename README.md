# RocketWeb – weboldal készítés KKV-knak

A RocketWeb bemutatkozó oldala: gyors, mobilbarát weboldalakat kínál magyar kis- és középvállalkozásoknak. A projekt egyben a fejlesztői portfólióm része, ezért a kód nyilvános.

> 📸 Képernyőképek: *(ide jönnek, ha kész az első verzió – `docs/screenshots/`)*

## Stack

| Terület | Megoldás |
|---|---|
| Keretrendszer | Angular 22 – standalone komponensek, signals, zoneless |
| Renderelés | Statikus generálás (prerender, `outputMode: "static"`), backend nincs |
| Stílus | Tailwind CSS 4 + CSS-változós témák (világos / sötét) |
| Tartalom | JSON-fájlok (`src/app/data`) |
| Űrlap | Netlify Forms |
| Időpontfoglalás | Saját naptár, AWS Lambda + Google Calendar API |
| Hosting | Netlify, automatikus élesítés GitHubról |
| Tesztek | Vitest |

## Futtatás helyben

Kell hozzá: Node.js 22+ és npm.

```bash
npm install
npm start          # fejlesztői szerver: http://localhost:4200
npm run build      # éles build + prerender → dist/rocketweb/browser
npm run preview    # a kész statikus oldal kiszolgálása
npm test           # unit tesztek
```

## Felépítés

```
src/
  index.html              téma betöltése villanás nélkül, fontok, meta
  styles.css              design tokenek (színek, betűk), sötét téma, reveal animáció
  app/
    app.ts                fejléc + oldal + lábléc
    app.routes.ts         útvonalak (lazy betöltés)
    core/theme.service.ts világos/sötét téma signallal
    shared/               logó, RevealDirective
    sections/             a főoldal szekciói (egy fájl = egy szekció)
    pages/home/           a főoldal összerakva
    data/*.json           csomagok, referenciák, GYIK, lépések
    models/content.ts     a JSON-ok típusai
public/                   favicon.svg, robots.txt
docs/DESIGN.md            színek, betűk, komponensek, animációk
docs/TASKS.md             fejlesztési terv lépésenként
```

## Élesítés

A `netlify.toml` már be van állítva: a GitHub-repót összekötve a Netlify minden `main`-re pusholt commit után buildel és élesít.

## Biztonság

Titkos kulcs nem kerülhet a repóba. A Google Naptár kulcsa titkosítva az AWS SSM Parameter Store-ban van.

## Licenc

A rakéta ikon saját rajz. A Space Grotesk és az Inter betűtípus SIL Open Font License alatt használható.
