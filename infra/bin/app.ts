/**
 * CDK app for RocketWeb. One stack: RocketWebSite (S3 + CloudFront + contact API).
 * It goes to the region the AWS CLI is logged in to (eu-north-1 for this account).
 *
 * Local settings live in infra/.local.json (git-ignored, never committed):
 *   { "contactEmail": "…", "originSecret": "…" }
 * - contactEmail: where contact-form messages go (CONTACT_EMAIL env var overrides it).
 * - originSecret: generated on the first run; CloudFront sends it to the API so the API
 *   accepts only requests that came through CloudFront. Lost? A new one is generated and
 *   the next deploy updates both sides.
 * See infra/README.md.
 */
import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import cdk from 'aws-cdk-lib';
import { SiteStack } from '../lib/site-stack.ts';

const infraDir = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const repoRoot = resolve(infraDir, '..');

const localFile = join(infraDir, '.local.json');
const local: { contactEmail?: string; originSecret?: string } = existsSync(localFile)
  ? JSON.parse(readFileSync(localFile, 'utf8'))
  : {};
if (!local.originSecret) {
  local.originSecret = randomBytes(32).toString('base64url');
  writeFileSync(localFile, JSON.stringify(local, null, 2) + '\n');
}
const contactEmail = process.env['CONTACT_EMAIL'] ?? local.contactEmail;
if (!contactEmail) {
  throw new Error(`Missing contact e-mail: set "contactEmail" in ${localFile} (see infra/README.md).`);
}

const app = new cdk.App();
new SiteStack(app, 'RocketWebSite', {
  env: {
    account: process.env['CDK_DEFAULT_ACCOUNT'],
    region: process.env['CDK_DEFAULT_REGION'] ?? 'eu-north-1',
  },
  repoRoot,
  contactEmail,
  originSecret: local.originSecret,
});
