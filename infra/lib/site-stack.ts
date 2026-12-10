/**
 * RocketWeb on AWS: the prerendered static site in a private S3 bucket, served by CloudFront
 * on its own address (https://dxxxx.cloudfront.net) – no domain, certificate or backend yet.
 *
 * Why this shape:
 * - S3 stays private (BLOCK_ALL); only CloudFront may read it (Origin Access Control).
 * - A CloudFront Function maps clean URLs to the prerendered files: /arak → /arak/index.html.
 * - X-Robots-Tag: noindex while the site still has placeholders ([TELJES NÉV]…) and no own
 *   domain – the canonical URLs point to rocketweb.hu. Remove it when going live on the domain.
 * - Everything is deleted with `npx cdk destroy` (bucket included).
 */
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import cdk from 'aws-cdk-lib';
import cloudfront from 'aws-cdk-lib/aws-cloudfront';
import origins from 'aws-cdk-lib/aws-cloudfront-origins';
import s3 from 'aws-cdk-lib/aws-s3';
import s3deploy from 'aws-cdk-lib/aws-s3-deployment';
import type { Construct } from 'constructs';

export interface SiteStackProps extends cdk.StackProps {
  /** Repository root (the build is read from dist/rocketweb/browser). */
  repoRoot: string;
}

export class SiteStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: SiteStackProps) {
    super(scope, id, props);

    const bucket = new s3.Bucket(this, 'Site', {
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      encryption: s3.BucketEncryption.S3_MANAGED,
      enforceSSL: true,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
    });

    // Clean URLs: /arak and /arak/ → /arak/index.html (files with an extension pass through).
    const rewrite = new cloudfront.Function(this, 'Rewrite', {
      runtime: cloudfront.FunctionRuntime.JS_2_0,
      code: cloudfront.FunctionCode.fromInline(`
function handler(event) {
  var req = event.request;
  if (req.uri.endsWith('/')) req.uri += 'index.html';
  else if (!req.uri.split('/').pop().includes('.')) req.uri += '/index.html';
  return req;
}`),
    });

    const headers = new cloudfront.ResponseHeadersPolicy(this, 'Headers', {
      securityHeadersBehavior: {
        contentTypeOptions: { override: true },
        frameOptions: { frameOption: cloudfront.HeadersFrameOption.DENY, override: true },
        referrerPolicy: {
          referrerPolicy: cloudfront.HeadersReferrerPolicy.STRICT_ORIGIN_WHEN_CROSS_ORIGIN,
          override: true,
        },
        strictTransportSecurity: { accessControlMaxAge: cdk.Duration.days(365), override: true },
      },
      customHeadersBehavior: {
        customHeaders: [{ header: 'X-Robots-Tag', value: 'noindex, nofollow', override: true }],
      },
    });

    const distribution = new cloudfront.Distribution(this, 'Cdn', {
      comment: 'rocketweb – static site',
      httpVersion: cloudfront.HttpVersion.HTTP2_AND_3,
      priceClass: cloudfront.PriceClass.PRICE_CLASS_100, // Europe + North America: cheapest
      defaultRootObject: 'index.html',
      defaultBehavior: {
        origin: origins.S3BucketOrigin.withOriginAccessControl(bucket),
        viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
        cachePolicy: cloudfront.CachePolicy.CACHING_OPTIMIZED,
        responseHeadersPolicy: headers,
        functionAssociations: [{ function: rewrite, eventType: cloudfront.FunctionEventType.VIEWER_REQUEST }],
      },
      // A missing file comes back from S3 as 403 (private bucket): show the home page instead.
      errorResponses: [
        { httpStatus: 403, responseHttpStatus: 404, responsePagePath: '/index.html', ttl: cdk.Duration.minutes(5) },
      ],
    });

    const dist = join(props.repoRoot, 'dist', 'rocketweb', 'browser');
    if (!existsSync(dist)) {
      throw new Error(`No build found (${dist}). Run "npm run build" in the repository root first.`);
    }
    new s3deploy.BucketDeployment(this, 'Upload', {
      sources: [s3deploy.Source.asset(dist)],
      destinationBucket: bucket,
      memoryLimit: 512,
      // While the site changes often, every deploy should show up at once.
      cacheControl: [s3deploy.CacheControl.fromString('no-cache')],
      distribution,
      distributionPaths: ['/*'],
    });

    new cdk.CfnOutput(this, 'Url', { value: `https://${distribution.distributionDomainName}` });
  }
}
