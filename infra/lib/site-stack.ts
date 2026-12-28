/**
 * RocketWeb on AWS: the prerendered static site in a private S3 bucket, served by CloudFront
 * on its own address (https://dxxxx.cloudfront.net), plus the contact-form API (/api/contact →
 * API Gateway → Lambda → SES) and the booking API (/api/slots, /api/booking → Lambda → Google
 * Calendar). No own domain or certificate yet.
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
import apigw from 'aws-cdk-lib/aws-apigatewayv2';
import integrations from 'aws-cdk-lib/aws-apigatewayv2-integrations';
import cloudfront from 'aws-cdk-lib/aws-cloudfront';
import origins from 'aws-cdk-lib/aws-cloudfront-origins';
import iam from 'aws-cdk-lib/aws-iam';
import lambda from 'aws-cdk-lib/aws-lambda';
import nodejs from 'aws-cdk-lib/aws-lambda-nodejs';
import logs from 'aws-cdk-lib/aws-logs';
import s3 from 'aws-cdk-lib/aws-s3';
import s3deploy from 'aws-cdk-lib/aws-s3-deployment';
import ses from 'aws-cdk-lib/aws-ses';
import type { Construct } from 'constructs';

export interface SiteStackProps extends cdk.StackProps {
  /** Repository root (the build is read from dist/rocketweb/browser). */
  repoRoot: string;
  /** Contact-form messages go here; also the SES sender (verified by e-mail link). */
  contactEmail: string;
  /** Shared secret CloudFront → API (header x-origin-verify). From infra/.local.json. */
  originSecret: string;
}

export class SiteStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: SiteStackProps) {
    super(scope, id, props);

    // ───────────── Contact form: SES + Lambda + HTTP API ─────────────
    // No own domain yet, so SES verifies one address. In the SES sandbox mail can only go
    // to verified addresses – fine here: the form only ever writes to this one inbox.
    const identity = new ses.EmailIdentity(this, 'ContactIdentity', {
      identity: ses.Identity.email(props.contactEmail),
    });

    const contactFn = new nodejs.NodejsFunction(this, 'ContactFn', {
      functionName: 'rocketweb-contact',
      entry: join(props.repoRoot, 'server', 'lambda.ts'),
      projectRoot: props.repoRoot,
      depsLockFilePath: join(props.repoRoot, 'package-lock.json'),
      runtime: lambda.Runtime.NODEJS_24_X,
      architecture: lambda.Architecture.ARM_64,
      memorySize: 256,
      timeout: cdk.Duration.seconds(10),
      environment: { CONTACT_EMAIL: props.contactEmail, ORIGIN_SECRET: props.originSecret },
      // Only an error type is ever logged (server/contact.ts), and only for two weeks.
      logGroup: new logs.LogGroup(this, 'ContactLogs', {
        logGroupName: '/aws/lambda/rocketweb-contact',
        retention: logs.RetentionDays.TWO_WEEKS,
        removalPolicy: cdk.RemovalPolicy.DESTROY,
      }),
      bundling: { minify: true, sourceMap: false, target: 'node24', format: nodejs.OutputFormat.ESM },
    });
    // Least privilege: send mail, from this one identity only.
    contactFn.addToRolePolicy(
      new iam.PolicyStatement({
        actions: ['ses:SendEmail'],
        resources: [`arn:aws:ses:${this.region}:${this.account}:identity/${identity.emailIdentityName}`],
      }),
    );

    const api = new apigw.HttpApi(this, 'Api', { apiName: 'rocketweb', createDefaultStage: false });
    new apigw.HttpStage(this, 'ApiStage', {
      httpApi: api,
      stageName: '$default',
      autoDeploy: true,
      // Global brake against floods: a contact form never needs more than this.
      throttle: { rateLimit: 2, burstLimit: 5 },
    });
    api.addRoutes({
      path: '/api/contact',
      methods: [apigw.HttpMethod.POST],
      integration: new integrations.HttpLambdaIntegration('ContactIntegration', contactFn),
    });

    // ───────────── Booking: Lambda + Google Calendar ─────────────
    // The Google key is an encrypted SSM parameter written by `npm run google:connect`. CDK only
    // knows its name, so the secret is never in the template, the repo or an environment variable.
    const googleParameter = '/rocketweb/google-calendar';
    const bookingFn = new nodejs.NodejsFunction(this, 'BookingFn', {
      functionName: 'rocketweb-booking',
      entry: join(props.repoRoot, 'server', 'booking-lambda.ts'),
      projectRoot: props.repoRoot,
      depsLockFilePath: join(props.repoRoot, 'package-lock.json'),
      runtime: lambda.Runtime.NODEJS_24_X,
      architecture: lambda.Architecture.ARM_64,
      memorySize: 256,
      timeout: cdk.Duration.seconds(25), // several Google calls in a row; API Gateway stops at 30
      environment: {
        CONTACT_EMAIL: props.contactEmail,
        ORIGIN_SECRET: props.originSecret,
        GOOGLE_PARAMETER: googleParameter,
      },
      logGroup: new logs.LogGroup(this, 'BookingLogs', {
        logGroupName: '/aws/lambda/rocketweb-booking',
        retention: logs.RetentionDays.TWO_WEEKS,
        removalPolicy: cdk.RemovalPolicy.DESTROY,
      }),
      bundling: { minify: true, sourceMap: false, target: 'node24', format: nodejs.OutputFormat.ESM },
    });
    bookingFn.addToRolePolicy(
      new iam.PolicyStatement({
        actions: ['ses:SendEmail'],
        resources: [`arn:aws:ses:${this.region}:${this.account}:identity/${identity.emailIdentityName}`],
      }),
    );
    bookingFn.addToRolePolicy(
      new iam.PolicyStatement({
        actions: ['ssm:GetParameter'],
        resources: [`arn:aws:ssm:${this.region}:${this.account}:parameter${googleParameter}`],
      }),
    );
    const bookingIntegration = new integrations.HttpLambdaIntegration('BookingIntegration', bookingFn);
    api.addRoutes({ path: '/api/slots', methods: [apigw.HttpMethod.GET], integration: bookingIntegration });
    api.addRoutes({ path: '/api/booking', methods: [apigw.HttpMethod.POST], integration: bookingIntegration });

    // The API only needs Content-Type – no cookies, no other headers.
    const apiRequests = new cloudfront.OriginRequestPolicy(this, 'ApiRequests', {
      headerBehavior: cloudfront.OriginRequestHeaderBehavior.allowList('Content-Type'),
      queryStringBehavior: cloudfront.OriginRequestQueryStringBehavior.none(),
      cookieBehavior: cloudfront.OriginRequestCookieBehavior.none(),
    });

    // ───────────── Static site: S3 + CloudFront ─────────────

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
      additionalBehaviors: {
        // Same origin as the site → no CORS. CloudFront adds the secret header on the way.
        '/api/*': {
          origin: new origins.HttpOrigin(`${api.apiId}.execute-api.${this.region}.amazonaws.com`, {
            customHeaders: { 'x-origin-verify': props.originSecret },
          }),
          viewerProtocolPolicy: cloudfront.ViewerProtocolPolicy.HTTPS_ONLY,
          allowedMethods: cloudfront.AllowedMethods.ALLOW_ALL,
          cachePolicy: cloudfront.CachePolicy.CACHING_DISABLED,
          originRequestPolicy: apiRequests,
          responseHeadersPolicy: headers,
        },
      },
      // A missing file comes back from S3 as 403 (private bucket): show the "not found" page
      // (src/app/pages/not-found).
      // That is why the API never answers 403 (server/contact.ts).
      errorResponses: [
        { httpStatus: 403, responseHttpStatus: 404, responsePagePath: '/404/index.html', ttl: cdk.Duration.minutes(5) },
      ],
    });

    const dist = join(props.repoRoot, 'dist', 'rocketweb', 'browser');
    if (!existsSync(dist)) {
      throw new Error(`No build found (${dist}). Run "npm run build" in the repository root first.`);
    }
    // JS and CSS files have a content hash in their name: a changed file is a new file, so browsers
    // may keep them for a year. Old ones stay in the bucket (prune: false) for visitors who still
    // have an older page open – its lazy chunks keep working after a deploy.
    const hashed = ['*.js', '*.css'];
    const upload = {
      sources: [s3deploy.Source.asset(dist)],
      destinationBucket: bucket,
      memoryLimit: 512,
    };
    const assets = new s3deploy.BucketDeployment(this, 'UploadHashed', {
      ...upload,
      exclude: ['*'],
      include: hashed,
      prune: false,
      cacheControl: [s3deploy.CacheControl.fromString('public, max-age=31536000, immutable')],
    });
    // Everything else (HTML, images, fonts) is checked on every visit, so a deploy shows up at once.
    const pages = new s3deploy.BucketDeployment(this, 'Upload', {
      ...upload,
      exclude: hashed,
      cacheControl: [s3deploy.CacheControl.fromString('no-cache')],
      distribution,
      distributionPaths: ['/*'],
    });
    pages.node.addDependency(assets); // first the files, then the pages that point to them

    new cdk.CfnOutput(this, 'Url', { value: `https://${distribution.distributionDomainName}` });
  }
}
