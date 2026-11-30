# Decisions

Deviations from `CLAUDE.md` and why. Newest first.

## 2026-11-30 — Removed the `[TBD]` build check
- Owner decision: the content audit is done by hand, so `scripts/check-tbd.mjs` is deleted. `pnpm build` is now plain `astro build`. `build:prod` stays as an alias so the existing Cloudflare build command keeps working. `pnpm deploy` runs `pnpm build`. CLAUDE.md no longer requires a failing build check; `[TBD]` chips still render. The 2026-11-28 "`[TBD]` build check" entry below is superseded.

## 2026-11-30 — Build-script approvals moved to `pnpm-workspace.yaml`
- Cloudflare's build failed at `pnpm install --frozen-lockfile` with `ERR_PNPM_IGNORED_BUILDS` (esbuild, workerd). `packageManager` is now pnpm 12, which ignores the `pnpm` field in `package.json`, and `pnpm-workspace.yaml` held the unanswered placeholders `esbuild: set this to true or false`. Set `allowBuilds` for `esbuild`, `sharp` and `workerd` to `true` there and removed the old `pnpm.onlyBuiltDependencies` block. This is a settings file only; the repo is still a single package, not a workspace.

## 2026-11-30 — "Join the pilot" buttons are Ink, not Evergreen
- CLAUDE.md says the primary button is Evergreen. On phones the header button, hero button and sticky bar were all Evergreen, the same as form submit buttons, so the main call to action didn't stand out. Owner decision: every "Join the pilot" link uses a new `.btn-cta` style (Ink `#0F1A24` fill, white text, hover `#1F2F3D`, 17.6:1 contrast). Form submit buttons and secondary actions stay Evergreen (`.btn-primary`); the Forest CTA band keeps Citron. No new colour token: Ink already exists.

## 2026-11-30 — Mailgun instead of Resend
- Owner uses Mailgun (briefly SendGrid the same day, replaced before deploy). `notify()` in `src/lib/forms.ts` posts form-encoded fields to Mailgun's `/v3/<domain>/messages` with Basic auth, using `fetch` (no SDK). `RESEND_API_KEY` is replaced by `MAILGUN_API_KEY`, `MAILGUN_DOMAIN` and optional `MAILGUN_REGION` (`eu` switches to `api.eu.mailgun.net`; default US). `NOTIFY_FROM` keeps the `Name <email>` format and defaults to `Trainord <notifications@<MAILGUN_DOMAIN>>`. CLAUDE.md, README and the privacy page were updated to match.
- `GITHUB_REPO` in `keystatic.config.ts` set to `mithunjj/trainord`.

## 2026-11-28 — Keystatic local mode fixes
- **`trailingSlash: 'ignore'` instead of 'always'.** Keystatic's admin calls `/api/keystatic/*` without a trailing slash, and 'always' turns those into 404 HTML pages ("Unable to load collection … not valid JSON"). Every link, canonical, sitemap and RSS URL is still written with a trailing slash, and static pages are built as directories, so Workers assets redirect `/page` to `/page/`.
- **`pnpm dev` runs in Node without the Cloudflare adapter.** Since Astro 6 the adapter runs `astro dev` inside workerd, where Keystatic's local mode can't read or write content files (it failed with "exports is not defined"). The form API routes need the Workers runtime, so they are tested with `pnpm dev:worker` (workerd + local D1) or `pnpm preview`. Builds and preview always use the adapter. The switch is in `astro.config.mjs` (`nodeDev`).
- Playwright runs the preview on port 4322, so it doesn't collide with a dev server on 4321.
- `.gitattributes` forces LF line endings. With Windows `core.autocrlf`, checked-out files became CRLF, which Prettier flags and Keystatic rewrites as LF.

## 2026-11-28 — Flattened to a single package at the repo root
- CLAUDE.md specified a pnpm workspace with the app in a `site` package. The portal will be a separate repo, so there is no second package to justify a workspace. The app now lives at the repo root: one `package.json`, plain `pnpm dev` / `npm run dev`, and no `pnpm-workspace.yaml` (`onlyBuiltDependencies` moved to `package.json` under `pnpm`). CLAUDE.md's Commands and Verification sections were updated to match. Owner decision.
- Markdown files are excluded from Prettier so CLAUDE.md, README and DECISIONS keep their hand formatting.

## 2026-11-28 — First build

### Hosting and platform
- **Cloudflare Workers with static assets, not Cloudflare Pages.** `@astrojs/cloudflare` v14 (the version for Astro 7) no longer supports Pages; its docs say to move to Workers. Static pages are still served as assets, and only `/api/*` and `/keystatic` run in the Worker. Deploy through Workers Builds (git push) or `pnpm run deploy` (plain `pnpm deploy` is a built-in pnpm command). Approved by the owner.
- **`wrangler.jsonc` instead of `wrangler.toml`.** This is the format the adapter docs use. The D1 binding `DB` is declared there.
- **`session: false` in `astro.config`.** Otherwise the adapter turns on sessions and requires a `SESSION` KV namespace. The site doesn't use sessions.
- **Prerender runs in Node (`prerenderEnvironment: 'node'`).** OG images read font files and the resvg wasm binary from disk at build time. `imageService: 'compile'` optimizes images at build time with no runtime Images binding.
- **Worker types are generated bindings-only** (`wrangler types --include-runtime=false`), and `src/env.d.ts` adds a small D1 and `cloudflare:workers` declaration. The full Workers runtime types replace DOM globals such as `Element` and `Response`, which breaks type-checking of client scripts.

### Versions (checked 2026-11-28)
- **TypeScript is pinned to 6.0.3, not 7.0.2.** `@astrojs/check` (peer `^5 || ^6`) and `typescript-eslint` (`<6.1`) don't support TS 7 yet.
- **Node: `.nvmrc` = 24 and engines `>=24.16.0`.** Astro needs ≥22.23.4, and `eslint-plugin-astro` needs ^22.22.3, ^24.16 or ≥26.3.
- **`eslint-plugin-jsx-a11y-x`** is used for a11y lint rules. The original `eslint-plugin-jsx-a11y` doesn't support ESLint 10; `eslint-plugin-astro` pulls it in as an optional peer, which causes one harmless peer warning at install.

### Design source conflicts (owner decision: CLAUDE.md and Homepage v0.2 win over Design guide v0.1)
- Side padding 24px, middle breakpoint 860px, grid minimum 240px (the track grid keeps the canvas's 250px), en-US dates ("Nov 14, 2026" instead of "14 Nov").
- Inputs use the guide's focus style (2px Evergreen border + 3px Mint ring). Everything else uses the 3px Evergreen outline with a 3px offset.
- Extra tokens taken from the canvas and added to `@theme`: `secondary-border #C9D3CF`, `hairline #EEF1F0`, `forest-text #B8C7C2`, the TBD chip colours, the S1–S3 shadows, and `dark-border`.
- The final CTA band keeps both Citron moments from v0.2 (the highlight and the button). The phone hero shows one Citron tile.

### Analytics
- **Tiny inline PostHog client (~1KB), not `posthog-js`.** The SDK is about 50KB gzipped, which would break the page JS budget of under 50KB. The client sends `$pageview` and the named events to `/e/` with an in-memory random id. It stores nothing on the device and uses `$process_person_profile: false`. There is no autocapture and no session replay. Approved by the owner.
- **UTM values are read from the URL of `/pilot/` only.** Storing them across pages would need browser storage, which conflicts with the cookieless, no-banner goal. Campaign links should point straight at `/pilot/?utm_…`.

### Forms
- **Without JS, Turnstile can't run.** A POST without a token is accepted (the honeypot still applies) and flagged `verified: no (submitted without JS)` in the notification email. A token that is present but invalid is rejected. To block all no-JS submissions instead, return a failure for `'missing'` in `src/lib/forms.ts`.
- With JS, both forms show inline success/error. Without JS, they redirect to `/pilot/thanks/` or `/contact/thanks/`, and validation errors render as a small noindex page with a link back.
- **The email API is called with `fetch`, not an SDK** (one call, no dependency; Resend at first, now Mailgun, see above). Turnstile works the same way. `NOTIFY_FROM` (optional) sets the sender.
- Country options are United States, United Kingdom, Canada, Australia and Other, as in the design guide.

### Content
- **Extra content collections `home` and `pilot`** (single YAML files in `src/content/settings/`, Keystatic singletons). They let editors change homepage copy and pilot terms without touching components.
- **`team.photo` is optional** until the real founder photo exists. `photoAlt` is still required whenever a photo is set, and the same goes for `heroImageAlt` and testimonials.
- `team` adds an optional `quote` (the founder's "why I built Trainord"). `tracks` adds `minutes`, `order` and `outcomes`.
- The `testimonials` loader is an empty inline loader while the folder has no YAML files. This avoids a build warning, and it switches to `glob` automatically once a file exists.
- A sample **draft post** (`draft-example.mdx`) checks that drafts stay out of production pages, RSS, the sitemap and OG images. Delete it any time.
- The sitemap excludes drafts by reading blog frontmatter in `src/lib/drafts.mjs`, because content collections aren't available inside `astro.config`.

### `[TBD]` build check
- `pnpm build` **warns** when `[TBD]` is in the output, and `pnpm build:prod` **fails**. The sample content is full of TBDs by design, but `build` has to pass for verification. The deploy command must be `build:prod`.

### Phone menu
- The menu button appears only when JS is running (`html.js`). Without JS, phones reach every nav link through the footer. The script is about 300 bytes inline and is not a framework island.

### OG images
- Satori + `@resvg/resvg-wasm` at build time take about 2s for 4 images. The default image is rendered by the same route (`/og/default.png`) and copied to `public/og-default.png`. Satori drops the last row when the root combines padding with `space-between`, so the layout uses an inner margin instead.
