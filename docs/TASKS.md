# Fejlesztési terv – lépésről lépésre

Egyszerre egy feladat. Pipáld ki, commitolj, és csak utána jöjjön a következő.
Ha elakadsz: először a fájlban lévő `TODO` tippjeit nézd meg.

## 0. Indulás (első nap)
- [x] `npm install`, `npm start` – megnyílik a http://localhost:4200
- [ ] Git repó: `git init`, első commit, push egy **nyilvános** GitHub-repóba
- [ ] Netlify: „Import from GitHub” → automatikus élesítés (a `netlify.toml` kész)
- [ ] Nézd meg az élő linket telefonon is

## 1. Alapok
- [ ] `RevealDirective` megírása IntersectionObserverrel (`shared/reveal.directive.ts`)
- [ ] Fejléc mobilmenü 768px alatt (`sections/site-header.ts`)
- [ ] Teszt a ThemeService-hez: toggle vált-e, megjegyzi-e

## 2. Főoldal szekciói (a dizájn „Letisztult” artboardja szerint)
- [ ] Hero jobb oldal: laptop + telefon keret, rakéta-animáció
- [ ] Kinek szól: kártyák felváltva petrol / bordó árnyalattal
- [x] **Csomagok:** havidíjas / egyszeri kapcsoló signallal, árformázás, feltételek doboz, kiegészítők
- [ ] Munkáim: böngészőkeret + képernyőkép (`NgOptimizedImage`)
- [ ] Hogyan dolgozom: számozott jelvények
- [ ] Rólam: rakétás illusztráció (vagy saját fotó)
- [ ] Vélemények: csak valódi, engedélyezett vélemény – addig rejtve
- [ ] GYIK: a TODO válaszok megírása
- [ ] Kapcsolat: Netlify Forms űrlap + hozzájárulás checkbox, Cal.com beágyazás

## 3. SEO
- [ ] `SeoService`: title, meta description, canonical, Open Graph – oldalanként
- [ ] JSON-LD: `ProfessionalService` (főoldal) és `FAQPage` (a faq.json-ból)
- [ ] Aloldalak: `/arak`, `/weboldal-fodrasznak`, `/weboldal-edzonek`… (saját H1, title, leírás)
- [ ] `sitemap.xml` a buildben, `robots.txt` domain javítása

## 4. Jogi
- [ ] `/adatkezeles` (adatkezelési tájékoztató), `/impresszum`
- [ ] Süti-értesítés (Cal.com csak hozzájárulás után töltődjön be)

## 5. Angol változat
- [ ] Angular i18n vagy külön `/en` útvonalak, `hreflang` címkék

## 6. Átadás
- [ ] Lighthouse 95+ mobilon (Performance, Accessibility, Best Practices, SEO)
- [ ] Képernyőképek a README-be
- [ ] Domain bekötése (rocketweb.hu)
