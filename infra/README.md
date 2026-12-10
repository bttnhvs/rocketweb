# Infrastruktúra (AWS CDK)

A RocketWeb statikus oldala **S3 + CloudFront**-on fut, a CloudFront saját címén (`https://dxxxx.cloudfront.net`).
Domain, tanúsítvány és backend még nincs.

| Stack | Régió | Tartalom |
|---|---|---|
| `RocketWebSite` | eu-north-1 (ahová az `aws login` bejelentkezett) | privát S3 bucket, CloudFront, URL-átíró függvény |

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

## Kapcsolati űrlap

Az űrlap a **Netlify Forms**-ra van megírva, ami AWS-en nem működik: a küldés hibaüzenetet ad, és felkínálja az
e-mail-címet. Ha az AWS marad, az űrlapot át kell állítani egy kész szolgáltatásra (pl. Web3Forms) vagy
Lambda + SES backendre.

## Saját domain később

1. Domain vásárlása .hu regisztrátornál (pl. `rocketweb.hu`).
2. Route 53 hosted zone + ACM tanúsítvány (**us-east-1**, a CloudFront csak onnan fogad el tanúsítványt).
3. A regisztrátornál a névszervereket a Route 53 zónáéra állítani.
4. A CloudFront kapja meg a domaint és a tanúsítványt; a `noindex` fejléc kikerül.
