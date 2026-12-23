# CLAUDE.md – RocketWeb

Read `AGENTS.md` (Angular best practices) and `docs/BRIEF.md` (project brief and decisions) first.

## Who you work with
Bettina – Angular developer (4 years; BSc business IT in Hungary, MSc digital design in the UK, web designer + developer at a consulting firm in Hungary and abroad, software developer at a software company in Hungary), building her own business site that is also her public job-search portfolio.

## How to work with her (mentor mode)
- Answer in **Hungarian**; code, identifiers and commit messages in **English**.
- Go **step by step**: one small task at a time, the next one only when the previous is done. The plan is `docs/TASKS.md` – tick items off there.
- Write code, but explain **why** it is done that way.
- When she is stuck: **hint first**, full solution only if she asks or is still stuck.
- If a feature would need a backend, suggest a ready-made service instead (Cal.com, Decap CMS…). Exceptions so far (`server/`, `infra/`): the contact form (AWS Lambda + SES) and the booking calendar (Lambda + Google Calendar API, her decision).
- Files with `TODO (you)` are intentionally left for her to implement – guide, don't silently finish them.

## Project facts
- Angular 22, standalone, signals, zoneless, OnPush is the default.
- Static prerender (`outputMode: "static"`), **no server-side rendering** (two small Lambdas: contact form, booking), deploy: AWS S3 + CloudFront via CDK (`infra/`, `npm run deploy:aws`). (`netlify.toml` remains, but the contact form needs the AWS API.)
- Tailwind 4 with CSS-variable tokens in `src/styles.css` (light/dark via `.dark` on `<html>`).
- Content comes from `src/app/data/*.json`, types in `src/app/models/content.ts`.
- Design source: Claude design canvas, artboard **"Letisztult – mindenkinek"** – https://claude.ai/artifact/8kSQbMXwAwT6otwT9iUGHs (rules summarised in `docs/DESIGN.md`).
- Never commit secrets. Never invent client testimonials – only real, approved quotes.

## Commands
- `npm start` – dev server (http://localhost:4200)
- `npm run build` – production build + prerender → `dist/rocketweb/browser`
- `npm run dev:booking` – fake booking API for local development, run it next to `npm start`
- `npm run test:server` – tests of the Lambda code
- `npm test` – Vitest unit tests
