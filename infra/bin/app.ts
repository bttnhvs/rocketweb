/**
 * CDK app for RocketWeb. One stack: RocketWebSite (S3 + CloudFront).
 * It goes to the region the AWS CLI is logged in to (eu-north-1 for this account).
 * See infra/README.md.
 */
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import cdk from 'aws-cdk-lib';
import { SiteStack } from '../lib/site-stack.ts';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');

const app = new cdk.App();
new SiteStack(app, 'RocketWebSite', {
  env: {
    account: process.env['CDK_DEFAULT_ACCOUNT'],
    region: process.env['CDK_DEFAULT_REGION'] ?? 'eu-north-1',
  },
  repoRoot,
});
