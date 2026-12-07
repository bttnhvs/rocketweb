# RocketWeb – projekt brief és döntések

## A projekt
Bettina saját bemutatkozó oldala, amellyel magyar kis- és középvállalkozásoknak (KKV) kínál weboldalkészítést. Egyben az álláskeresési portfóliója is, ezért a kód tiszta, dokumentált és nyilvános GitHub-repóba való.

## Célok
1. Ügyfélszerzés: hívás, üzenet vagy konzultációfoglalás.
2. A munkák és a csomagok bemutatása.
3. Gyors élesítés (kb. 2 hét).

## Követelmények
- Mobilbarát, gyors, akadálymentes alapok; Lighthouse 95+.
- SEO az első naptól: fő kulcsszó „weboldal készítés Budapest”; szakma szerinti aloldalak (pl. weboldal fodrásznak) és árazós aloldal; oldalanként saját title, meta leírás, H1; schema.org ProfessionalService és FAQPage; sitemap, robots.txt, kanonikus URL, Open Graph.
- Kétnyelvű (magyar + angol), hreflang címkékkel.
- GDPR: adatkezelési tájékoztató, impresszum, süti-értesítés, űrlapnál hozzájárulás.
- Titkos kulcs nem kerülhet a repóba.
- README: mi a projekt, stack, futtatás helyben, képernyőképek.

## Meghozott döntések (2026. 12. 06.)
- **Név:** RocketWeb (domain és védjegy ellenőrzése még hátra van: rocketweb.hu, SZTNH).
- **Dizájn:** „Letisztult – mindenkinek” változat; világos alapértelmezett téma + sötét téma kapcsoló (OS-beállítást követi, megjegyzi a választást). A fejléc nem sticky (görgetéskor eltűnik).
- **Színek:** petrol `#005F73` + pinkes bordó `#9D174D`, kiemelés `#F4B6CC`, Óceán háttérárnyalatok. Sárga nincs.
- **Betűk:** Space Grotesk (címek), Inter (szöveg).
- **Hero:** laptop + telefon keret, a laptopon animált rakéta-jelenet, a telefonon mini mobilnézet.
- **Rólam:** rakéta-kilövés illusztráció (később valódi fotó).
- **Csomagok (Netsegéd-modell alapján):** Start 6 900 Ft/hó vagy 59 000 Ft · Üzleti 11 900 Ft/hó vagy 89 000 Ft · Pro 18 900 Ft/hó vagy 139 000 Ft; 0 Ft induló díj, első havidíj átadás után, min. 12 hónap, 24 hónap után az oldal az ügyfélé; egyszeri díjnál +19 000 Ft/év üzemeltetés. Kiegészítők: SEO-cikk, landing, plusz nyelv, gyorsítás, felújítás, webshop.
- **Nincs Google/Facebook Ads-kezelés** (nem fejlesztői munka). Search Console minden csomagban, Google Cégprofil + Térkép az Üzletiben.
- **Referenciák:** Endrődy Hajművek (szegedi színházi parókakészítő) + egy továbbiért helyőrző.
- **Vélemények:** csak valódi, engedélyezett vélemény; addig a szekció rejtve.
- **Konzultáció:** időtartam nélkül („Foglalj konzultációt”).
- **Stílusgyakorlatok** (Neon, Gépezet, Gótikus, Űropera) a vásznon – később „Labor” aloldal lehet a portfólióban.

## Szolgáltatások
Netlify (hosting + Forms), Cal.com (foglalás), GitHub (repó), Google Search Console.
