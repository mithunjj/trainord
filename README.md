# Trainord marketing site

Astro 7 + Tailwind 4 + MDX, content in Keystatic, deployed to Cloudflare Workers (static assets + on-demand `/api/*` and `/keystatic`), forms into D1 with Mailgun notifications.

Single pnpm package at the repo root (the portal lives in its own repo). Project rules: `CLAUDE.md`. Deviations: `DECISIONS.md`.

## Setup

Requirements: Node **≥ 24.16** (`.nvmrc`), pnpm 10.

```sh
pnpm install
cp .env.example .env              # public keys used at build time
cp .dev.vars.example .dev.vars    # server secrets for local Worker runtime
pnpm db:migrate:local         # create local D1 tables
pnpm dev                      # http://localhost:4321, Keystatic at /keystatic
```

For local form testing use the Turnstile test keys: site key `1x00000000000000000000AA`, secret `1x0000000000000000000000000000000AA` (always pass).

| Command | What it does |
|---|---|
| `pnpm dev` | Dev server in Node: drafts visible, Keystatic local mode at `/keystatic/`. Form API routes don't work here |
| `pnpm dev:worker` | Dev server in the Workers runtime with local D1, for testing the forms (Keystatic doesn't work here) |
| `pnpm build` | Production build |
| `pnpm build:prod` | Same as `pnpm build` (kept so existing Cloudflare build settings keep working) |
| `pnpm preview` | Serve the build in the Workers runtime (local D1) |
| `pnpm check` | `astro check` (types) |
| `pnpm lint` / `format` | ESLint / Prettier |
| `pnpm test:e2e` | Playwright smoke tests against the preview (uses installed Edge; `PW_CHANNEL=chromium` after `npx playwright install chromium`) |
| `pnpm types:cf` | Regenerate binding types after changing `wrangler.jsonc` |

## Config reference: `src/site.config.ts`

All site-specific values; components read from here only.

| Key | Use |
|---|---|
| `name`, `tagline`, `description` | Brand name, footer line, default meta description |
| `url` | Production origin (from `src/site.url.mjs`, shared with `astro.config.mjs`) |
| `locale`, `themeColor` | `en-US`, `#0E5A4A` |
| `defaultOgImage` | `/og-default.png` |
| `contactEmail` | Shown on /contact and in Organization JSON-LD (**confirm before launch**) |
| `primaryCta`, `secondaryCta` | "Join the pilot" → `/pilot/`, "See how it works" → `/how-it-works/` |
| `effortNote` | "6 questions · 2 minutes" — update if the form changes |
| `nav` | Header + phone menu links |
| `footer.columns`, `footer.disclaimer` | Footer link columns and disclaimer |
| `social` | `sameAs` links for JSON-LD (empty for now) |
| `organization` | Organization JSON-LD name + logo |
| `founderSlug` | `team` entry used for the founder block |
| `blog.pageSize` | Posts per blog index page |

Editable copy (Keystatic): homepage copy and pilot terms (`src/content/settings/*.yaml`), blog, tracks, FAQs, pages (about/privacy/terms), team, testimonials.

## Deploy (Cloudflare Workers)

The Astro Cloudflare adapter no longer supports Pages; this deploys as a Worker with static assets.

1. **D1:** `npx wrangler d1 create trainord` → paste the `database_id` into `wrangler.jsonc`, then `npx wrangler d1 migrations apply trainord --remote`.
2. **Secrets:** `npx wrangler secret put <NAME>` for `TURNSTILE_SECRET_KEY`, `MAILGUN_API_KEY`, `MAILGUN_DOMAIN`, `MAILGUN_REGION` (only `eu` for EU-region accounts), `LEAD_NOTIFY_EMAIL`, `CONTACT_NOTIFY_EMAIL` (optional), `NOTIFY_FROM` (optional), `KEYSTATIC_GITHUB_CLIENT_ID`, `KEYSTATIC_GITHUB_CLIENT_SECRET`, `KEYSTATIC_SECRET`.
3. **Build-time vars** (Workers Builds → build variables): `PUBLIC_POSTHOG_KEY`, `PUBLIC_POSTHOG_HOST`, `PUBLIC_TURNSTILE_SITE_KEY`, `PUBLIC_KEYSTATIC_GITHUB_APP_SLUG`.
4. **Workers Builds:** connect the GitHub repo; root directory `/` (repo root); build command `pnpm build`; deploy command `npx wrangler deploy`. Node version comes from `.nvmrc`.
5. **Turnstile:** create a widget for the production hostname.
6. **Mailgun:** add a sending domain (e.g. `mg.trainord.com`), add the DNS records Mailgun shows (SPF, DKIM, and the tracking CNAME if wanted) and wait until it shows "Verified". Set `MAILGUN_DOMAIN` to that domain and `NOTIFY_FROM` to an address on it (default `Trainord <notifications@<MAILGUN_DOMAIN>>`). Create a sending API key (Domain settings → Sending keys). On a Mailgun sandbox domain, recipients must be added as authorized recipients first.
7. **Keystatic GitHub mode:** set `GITHUB_REPO` in `keystatic.config.ts`, then open `/keystatic` on the deployed site and follow the GitHub App setup; edits commit to the repo and trigger a rebuild.
8. **Domain:** add the custom domain to the Worker; update `src/site.url.mjs` and `public/robots.txt` if it isn't `trainord.com`.

There is no automatic check for `[TBD]` placeholders any more. Before launch, search the content for `[TBD` (`src/content/`, `src/components/`) and audit the built pages by hand.

## Upgrading

1. Re-run Step 0 from `CLAUDE.md`: `npm view <pkg> version` for every dependency; read the official docs.
2. Read the Astro upgrade guide and changelog (content collections/loaders, Node version, config, Cloudflare adapter). Check peer ranges: `npm view <pkg> peerDependencies` (notably `@astrojs/check` and `typescript-eslint` vs TypeScript, `@keystatic/astro` vs Astro).
3. Bump with exact versions (`pnpm add -E pkg@x.y.z`), update `.nvmrc`/`engines` if required, commit the lockfile.
4. Run the full verification: `build`, `check`, `lint` (zero errors, zero deprecation warnings), `db:migrate:local`, `test:e2e`, Lighthouse mobile on `/`, `/blog/` and one post (see below), and check sitemap/RSS/JSON-LD/OG output.
5. Record any deviation in `DECISIONS.md`.

Lighthouse (uses installed Edge or Chrome):

```sh
pnpm preview &
CHROME_PATH="C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe" npx lighthouse@13 http://localhost:4321/ --view
```

## Before launch (open items)

All `[TBD]` placeholders (pilot terms, team-size range, minutes per track, reply time, after-pilot, founder block), contact email, domain, real blog posts replacing the 3 samples (and delete `draft-example.mdx`), privacy/terms text, footer disclaimer wording, final track names, trademark search. See "Open items" in `CLAUDE.md`.
