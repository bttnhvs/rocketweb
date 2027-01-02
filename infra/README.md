# Infrastruktúra (AWS CDK)

A RocketWeb statikus oldala **S3 + CloudFront**-on fut, a CloudFront saját címén (`https://dxxxx.cloudfront.net`).
Saját domain és tanúsítvány még nincs.

| Stack | Régió | Tartalom |
|---|---|---|
| `RocketWebSite` | eu-north-1 (ahová az `aws login` bejelentkezett) | privát S3 bucket, CloudFront, URL-átíró függvény, HTTP API + Lambda + SES (kapcsolati űrlap), Lambda + Google Naptár (időpontfoglalás) |

**Költség:** ekkora forgalomnál az S3 és a CloudFront ingyenes keretén belül marad (gyakorlatilag 0 Ft).

**Keresők:** a válaszokban `X-Robots-Tag: noindex` van, mert az oldalon még helykitöltők vannak, és a canonical
címek a `rocketweb.hu`-ra mutatnak. Élesítéskor (saját domainnel) ezt a sort ki kell venni a `lib/site-stack.ts`-ből.

## Telepítés / frissítés

A gyökérmappából (buildel, majd feltölt):

```powershell
npm run deploy:aws
```

A kimenet `RocketWebSite.Url` sora az oldal címe. A cím telepítésenként nem változik, csak ha a stacket törlöd.

## Törlés (minden törlődik, a bucket is)

```powershell
cd infra; npx cdk destroy RocketWebSite
```

## Kapcsolati űrlap (Lambda + SES)

Útvonal: böngésző → `POST /api/contact` → CloudFront → API Gateway → Lambda (`server/contact.ts`) → SES → e-mail.
Az üzenet **nem tárolódik**, csak egy levél megy belőle. A naplóba csak a hiba típusa kerül, 2 hétig.

- **Címzett és feladó:** az `infra/.local.json` `contactEmail` mezője (nincs a gitben). Saját domain nélkül az SES
  csak megerősített címről/címre küld: az első telepítéskor az SES megerősítő levelet küld erre a címre, abban a linkre
  kell kattintani. Amíg ez nincs meg, a küldés hibát ad.
- **Válasz:** a levél `Reply-To` mezője a látogató címe, így a „Válasz” gomb neki ír.
- **Védelem:** az API csak a CloudFronton át érkező kérést fogadja (titkos `x-origin-verify` fejléc, ezt az
  `infra/.local.json`-ba generálja az első futás); rejtett „botField” mező; API-fék (2 kérés/mp).
- **Tesztek:** `npm run test:server`.
- **Fejlesztés:** `npm start` alatt a `proxy.conf.json` az `/api/contact` kéréseket az élő CloudFront-címre küldi, így
  helyben is valódi levél megy ki.

## Időpontfoglalás (Lambda + Google Naptár)

`GET /api/slots` a szabad időpontokat adja, `POST /api/booking` lefoglal egyet. A szabályok (napok, órák, 24 óra
előre, magyar ünnepnapok, szabadságok) a `server/slots.ts` `BOOKING_RULES` részében vannak. Ami a Google Naptár fő
naptárában „Elfoglalt”, az nem foglalható. A vendég a Google-től kap meghívót Meet-linkkel.

**Összekötés, egyszer kell:**

1. https://console.cloud.google.com → új projekt (pl. „RocketWeb”).
2. **APIs & Services → Library** → *Google Calendar API* → **Enable**.
3. **Google Auth Platform** (OAuth consent screen) → app neve, saját e-mail, típus: **External**.
4. **Audience → Publish app** (*In production*). „Testing” állapotban a kulcs 7 nap után lejár!
5. **Clients → Create client** → típus: **Desktop app**. Megkapod a Client ID-t és a Client secretet.
6. A gyökérmappában: `npm run google:connect`. Beírod a két adatot, majd a böngészőben engedélyezed. A Google
   figyelmeztet, hogy az app nincs ellenőrizve: ez a saját appod, *Advanced → Go to RocketWeb*. Mindkét négyzetet pipáld be.
7. `npm run deploy:aws`.

A kulcs titkosítva az AWS SSM Parameter Store-ban van (`/rocketweb/google-calendar`); a gitbe és fájlba nem kerül.
Visszavonás: https://myaccount.google.com/permissions. A `cdk destroy` a paramétert nem törli, azt külön kell.

- **Helyben:** `npm run dev:booking` (kitalált naptár a memóriában, nem ír a Google-be) és mellette `npm start`.
- **Tesztek:** `npm run test:server`.

## Saját kinézetű visszaigazoló levél (a domain után)

A vendég most a Google meghívóját kapja, a szövege a `server/booking-mail.ts`-ben van. Ugyanott kész a RocketWeb-kinézetű
levél is. Bekapcsolás: a domain hitelesítése az SES-ben + SES „production access”, majd a `BookingFn` környezetébe
`GUEST_MAIL: 'on'` és `SITE_URL: 'https://rocketweb.hu'`, a feladó pedig a domain egyik címe legyen.

## Saját domain később

1. Domain vásárlása .hu regisztrátornál (pl. `rocketweb.hu`).
2. Route 53 hosted zone + ACM tanúsítvány (**us-east-1**, a CloudFront csak onnan fogad el tanúsítványt).
3. A regisztrátornál a névszervereket a Route 53 zónáéra állítani.
4. A CloudFront kapja meg a domaint és a tanúsítványt; a `noindex` fejléc kikerül.
