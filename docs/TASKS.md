# Fejlesztési terv – lépésről lépésre

Egyszerre egy feladat. Pipáld ki, commitolj, és csak utána jöjjön a következő.
Ha elakadsz: először a fájlban lévő `TODO` tippjeit nézd meg.

## 0. Indulás (első nap)
- [x] `npm install`, `npm start` – megnyílik a http://localhost:4200
- [x] Git repó: `git init`, első commit, push egy **nyilvános** GitHub-repóba
- [x] AWS: S3 + CloudFront (`npm run deploy:aws`, leírás: `infra/README.md`) – saját domain még nincs
- [ ] Nézd meg az élő linket telefonon is

## 1. Alapok
- [x] `RevealDirective` megírása IntersectionObserverrel (`shared/reveal.directive.ts`)
- [x] Fejléc mobilmenü (1024px alatt hamburger) (`sections/site-header.ts`)
- [x] Teszt a ThemeService-hez: toggle vált-e, megjegyzi-e

## 2. Főoldal szekciói (a dizájn „Letisztult” artboardja szerint)
- [x] Hero jobb oldal: laptop + telefon keret, rakéta-animáció
- [x] Kinek szól: kártyák felváltva petrol / bordó árnyalattal
- [x] **Csomagok:** havidíjas / egyszeri kapcsoló signallal, árformázás, feltételek doboz, kiegészítők
- [x] Munkáim: böngészőkeret + képernyőkép (`NgOptimizedImage`)
- [x] Hogyan dolgozom: számozott jelvények
- [x] Rólam: saját fotó
- [x] Vélemények: csak valódi, engedélyezett vélemény – addig rejtve
- [x] GYIK: válaszok megírva (vázlat – nézd át!)
- [x] Kapcsolat: Netlify Forms űrlap + hozzájárulás checkbox, saját időpontfoglaló
- [ ] Google Naptár összekötése: `npm run google:connect` (lépések: `infra/README.md`)

## 3. SEO
- [x] `SeoService`: title, meta description, canonical, Open Graph – oldalanként
- [x] JSON-LD: `ProfessionalService` (főoldal) és `FAQPage` (a faq.json-ból)
- [x] Aloldalak: `/arak`, `/weboldal-fodrasznak`, `/weboldal-edzonek`… (saját H1, title, leírás)
- [x] `sitemap.xml` a buildben, `robots.txt` domain javítása

## 4. Jogi
- [x] `/adatkezeles`, `/impresszum` – sablon kész, **a [SZÖGLETES] adatokat neked kell kitölteni**
- [x] Süti-értesítés: már nem kell, az oldal nem használ sütit és külső beágyazást

## 5. Angol változat
- [x] Külön `/en` oldal, `hreflang` címkék

## 6. Átadás
- [ ] Lighthouse 95+ mobilon (Performance, Accessibility, Best Practices, SEO)
- [x] Képernyőképek a README-be
- [ ] Domain bekötése (rocketweb.hu)
