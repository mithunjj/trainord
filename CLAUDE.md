# Trainord marketing site

Goal: turn small-business owners and managers into pilot signups. Fast, credible, plain-spoken.

Trainord = **Training + Nord** (north: a steady direction, a guiding goal). Brand direction: **calm authority — show, don't claim.**

## Working style
- Be direct. Make decisions and state trade-offs instead of asking many questions. Stop to ask only if a choice is irreversible or materially changes scope.
- Prefer fewer dependencies. Every new dependency needs a one-line reason.
- Record every deviation from this file, with the reason, in `DECISIONS.md` (changelog style, newest first).

## Step 0: before writing code (and before any upgrade)
1. Check the latest stable version of Astro and every dependency with `npm view <pkg> version` and the official docs. Don't rely on memory for versions or APIs.
2. Read the Astro upgrade guide and changelog for breaking changes: content collections/loaders, Node version, config, adapter.
3. Pin compatible versions. Set the Node version Astro requires in `.nvmrc` and `package.json` `engines`. Commit the lockfile.
4. Confirm: Astro output/adapter config for mixed static + on-demand routes; Keystatic GitHub mode on Cloudflare; that the OG image approach builds on Cloudflare.
5. Post a short plan (file structure, dependency list with versions, trade-offs), then proceed unless something is genuinely ambiguous.

## Stack
- Astro (latest stable; static by default) + TypeScript strict
- Tailwind CSS v4 via the officially supported Vite plugin (`@tailwindcss/vite`); no component library. Chosen over plain CSS because the design tokens map directly to `@theme` and unused utilities are not shipped.
- MDX via `@astrojs/mdx`; Shiki (built in) for syntax highlighting
- Content: Astro content collections with the `glob` loader and Zod schemas, edited through Keystatic at `/keystatic`
- Hosting: Cloudflare Pages with the `@astrojs/cloudflare` adapter
  - Pages are prerendered by default; only `/api/*` and `/keystatic` render on demand
- Forms: Astro API routes → Cloudflare D1 + Mailgun notification email; Cloudflare Turnstile + honeypot for spam
- Analytics: PostHog in cookieless mode (`persistence: 'memory'`), so no consent banner
- SEO: `@astrojs/sitemap`, `@astrojs/rss`, one `<SEO />` component, JSON-LD, build-time OG images
- Quality: ESLint + Prettier (with `prettier-plugin-astro`)
- No site search (decided: not needed at launch)

## Commands (pnpm; single package at the repo root)
- `pnpm dev` — dev server in Node (Keystatic in local mode at `/keystatic/`; form API routes need `dev:worker` or `preview`)
- `pnpm dev:worker` — dev server in the workerd runtime with local D1 (for testing forms)
- `pnpm build` (warns on `[TBD]`) / `pnpm build:prod` (fails on `[TBD]`; used for deploys) / `pnpm preview`
- `pnpm check` — `astro check` (types)
- `pnpm lint` / `pnpm format`
- `pnpm test:e2e` — Playwright smoke tests

## Structure
```
src/
  site.config.ts     ALL site-specific values: name, tagline, URL, nav, footer links, social links,
                     default OG image, contact email, organization + founder info. Components read from here only.
  pages/             index, pricing, how-it-works, tracks/[slug], blog/[...page] (paginated index), blog/[slug],
                     pilot, pilot/thanks, about, contact, contact/thanks, privacy, terms, 404,
                     rss.xml.ts, og/[slug].png.ts, api/lead.ts, api/contact.ts
  layouts/           BaseLayout (head via <SEO />, analytics), ProseLayout, PostLayout
  components/        .astro components; islands only when interactive
    SEO.astro        the only place that writes <head> meta (see SEO)
    Header.astro     logo, nav, "Join the pilot"; phone menu (see Header and footer)
    Footer.astro     logo, link columns, disclaimer
  content/           collections: blog, pages, tracks, faqs, team, testimonials (stays empty until real ones exist)
  content.config.ts  collection schemas (zod) — must match keystatic.config.ts
  styles/global.css  Tailwind entry + design tokens (@theme)
  assets/brand/      trainord-wordmark.svg, trainord-wordmark-white.svg
  assets/fonts/      self-hosted variable woff2 files
keystatic.config.ts  editor schema
public/              favicon.ico, favicon.svg, apple-touch-icon.png, icon-192.png, icon-512.png,
                     icon-maskable-512.png, site.webmanifest, robots.txt, og-default.png
README.md            setup, config reference (site.config.ts), deploy, Upgrading
DECISIONS.md         deviations from this file and why
```

## Content collections
- `blog`: title, description, pubDate, updatedDate?, tags[], heroImage? + heroImageAlt (required when heroImage is set), author (reference to `team`), draft (default false), canonicalUrl? (override).
- `team`: name, role, bio, photo + photoAlt, links. Used for the founder block, About page and blog authors.
- `tracks`, `faqs`, `pages`, `testimonials`: as needed by pages; any image field has a required alt field.
- Drafts: visible in dev, excluded from production pages, RSS, sitemap and OG generation.

## Blog
- Paginated index; post page with reading time, table of contents (from h2/h3), Shiki highlighting, prev/next, related posts by shared tags, author block.
- RSS feed at `/rss.xml` with an autodiscovery `<link>` in every page head.
- Sample content: 3 blog posts on Trainord topics (safe AI use at work, writing an AI-use policy, checking AI output). They must follow the claims rules below and are replaced before launch.

## Design source of truth
- Design canvas (claude.ai): `https://claude.ai/artifact/FKkovTrGvhD9wzzwRotPhh`
  - Homepage v0.2 (header + footer included, phone menu) · Design guide v0.1 · Header/Footer reference (desktop) · Logo C refinement · Palette comparison
- Local copies: `claude-design/Claude outputs/` (`*.dc.html` are canvas source; they only render in the canvas)
- Brand files: `claude-design/Claude outputs/brand/` (SVG/PNG wordmarks, favicon set, README with `<head>` tags)
- When the canvas and this file disagree, ask. Don't guess.

## Brand

### Logo (chosen: C "Compass O", version 1 + favicon F1)
- Wordmark only, no separate symbol. The "o" in "nord" is a compass: Ink ring, Evergreen north tip.
- Outlined from Plus Jakarta Sans ExtraBold (OFL). Always use the SVG; never re-type the logo in live text.
- On dark (Forest) backgrounds: `trainord-wordmark-white.svg` (White letters, Citron tip).
- Minimum size 24px tall on screen. Below that, use the icon. Clear space = one compass width on every side.
- Icon/favicon: Evergreen rounded square, White ring, Citron tip.
- Never: Citron on white, the white logo on light backgrounds, recolouring, stretching, adding effects.
- Not final until a trademark search for the name and mark has been done in target markets.

### Colour (palette A: Evergreen + Citron)
| Token | Hex | Use |
|---|---|---|
| ink | `#0F1A24` | Headings, body text (17.6:1 on white) |
| slate | `#4A5866` | Secondary text, leads (7.3:1) |
| muted | `#5F6C78` | Captions, meta, 13px+ only (5.4:1) |
| evergreen | `#0E5A4A` | Primary buttons, links, eyebrows, icons (8.1:1 with white) |
| evergreen-deep | `#0A4639` | Hover / pressed |
| forest | `#0B2A24` | Final CTA band only |
| citron | `#E3F27A` | Highlighter, CTA button on Forest, logo tip on dark. Never text on white |
| mint | `#E6F4EE` | Tint sections, icon tiles, pills |
| mist | `#F4F6F5` | Alternate section background |
| line | `#E2E7E5` | Dividers, card borders (decoration only) |
| field | `#7D8A86` | Input/select borders (3.6:1) |
| error | `#B42318` | Errors and "overdue" only |
| dark-border | `#7FA39A` | Outline buttons on Forest |

- Citron: at most one moment per screen.
- Portal/UI note: brand green and "complete" green collide. Decide a rule before building portal status colours.

### Typography
- Plus Jakarta Sans 700/800 for headings only. Inter 400/500/600 for body, UI and forms. Both self-hosted as variable fonts (see Performance rules).
- Scale: Display 64/1.05 −2.5% (hero H1, `clamp(38px,5vw,62px)`) · H2 40/1.12 −2% (`clamp(30px,3.4vw,40px)`) · H3 22–23/1.3 · Lead 19–20/1.55 Slate · Body 17/1.6 · Small 15 · Caption 13–14 Muted · Eyebrow Inter 600 13px, uppercase, +8% tracking, Evergreen.
- Sentence case. **No full stop at the end of headings.** Body max ~68 characters per line.

### Layout, spacing, shape
- Container max 1200px, side padding 24px. Sections 96–104px vertical (64px on phones).
- Spacing scale: 4, 8, 12, 16, 24, 32, 48, 64, 96, 104, 128.
- Radius: 4 chips · 10 buttons/inputs · 16 cards · 20–24 panels · 999 pills.
- Shadows: S1 cards `0 1px 2px rgba(15,26,36,.04)` · S2 floating `0 12px 32px rgba(15,26,36,.12)` · S3 product `0 24px 60px rgba(15,26,36,.12)`.
- Breakpoints 640 / 860 / 1200. Grids use `auto-fit` with 240–340px minimums.
- **One card grid per page at most.** Vary sections with lists, timelines and product visuals.

### Tailwind tokens (`src/styles/global.css`)
```css
@theme {
  --color-ink: #0F1A24; --color-slate: #4A5866; --color-muted: #5F6C78;
  --color-evergreen: #0E5A4A; --color-evergreen-deep: #0A4639; --color-forest: #0B2A24;
  --color-citron: #E3F27A; --color-mint: #E6F4EE; --color-mist: #F4F6F5;
  --color-line: #E2E7E5; --color-field: #7D8A86; --color-error: #B42318;
  --font-display: "Plus Jakarta Sans", system-ui, sans-serif;
  --font-sans: "Inter", system-ui, sans-serif;
  --radius-btn: 10px; --radius-card: 16px; --radius-panel: 24px;
}
```

### Buttons and links
- "Join the pilot" CTA (`.btn-cta`): Ink bg, white text, so it differs from every other button. Use it for every `site.primaryCta` link on light backgrounds.
- Primary (`.btn-primary`, form submits and other actions): Evergreen bg, white text. Secondary: 1.5px `#C9D3CF` border, Ink text (or a text link with →). On Forest: Citron bg + Ink text; outline with `#7FA39A`.
- Sizes: L 52px (hero, CTA bands), M 44px (header, forms, cards). Never below 44px touch target.
- Focus: 3px Evergreen outline, 3px offset (Citron on Forest). Never remove focus styles.
- Banned labels: Get started, Sign up free, Book a demo, Learn more.

### Icons and imagery
- Lucide-style icons, 24px, 1.75 stroke, Evergreen on a 48px Mint tile. Inline SVG, no icon font.
- Show the real thing: portal screenshots (in a Mist frame, S3 shadow), the completion certificate, the starter policy template.
- Never: stock photos of people at laptops, robots/brains/sparkles/stars, gradient blobs, padlocks or shields implying security or compliance, logos of customers, carriers or regulators.
- Portal UI is still in design: use a clearly labelled placeholder until real screenshots exist.

## Homepage (v0.2 on the canvas)
Order: Hero → Problem (numbered list) → What you get (list + sample certificate & policy) → Pilot terms → How it works (numbered timeline) → Training tracks (the one card grid) → Who's behind Trainord → FAQ → Final CTA (Forest band) → Footer.
- Hero: pilot pill, H1 "Your team already uses AI. Make sure they use it well" (Citron highlight on "use it well"), lead, one-line audience ("small businesses with [TBD]–[TBD] staff, in any industry"), primary + text-link CTA, "6 questions · 2 minutes · no payment details".
- Phones: hero shows one simplified product card, not the full portal mockup; sticky bottom "Join the pilot" bar.
- FAQ: native `<details>`, custom +/× marker, heading sticky on desktop.

## Header and footer
- Header 72px, sticky, 1px Line border. Desktop: wordmark (26px) · How it works · Tracks · Pricing · Resources (= blog) · About · "Join the pilot". Nav items come from `site.config.ts`.
- Under 860px: wordmark · "Join the pilot" · menu button (`aria-expanded`, `aria-controls`) opening a full-width link panel. This is the only header island; use `client:idle` or a tiny inline script — justify the JS.
- Footer on Mist: wordmark (24px), one-line description, "Join the pilot", columns Product / Company / Legal, disclaimer, ©.

## SEO
- `site` set in `astro.config`. `trailingSlash: 'always'` with directory build output, used consistently in links, canonicals, sitemap and RSS.
- One `<SEO />` component handles: title template (`%s · Trainord`; home uses the plain title), meta description, canonical (blog `canonicalUrl` overrides), Open Graph, Twitter card, `robots` (noindex on 404, thank-you pages and drafts in preview), `theme-color` `#0E5A4A`, `lang="en-US"`. Single locale, so no hreflang until there is a second language.
- JSON-LD: `WebSite` + `Organization` (Trainord) site-wide; `Person` for blog authors and the founder; `BlogPosting` on posts; `BreadcrumbList` on posts, tracks and inner pages.
- `@astrojs/sitemap` excluding drafts, 404, `/pilot/thanks`, `/contact/thanks`, `/api/*`, `/keystatic`. `robots.txt` points to the sitemap and disallows `/keystatic` and `/api/`.
- OG images generated per post at build time with Satori (+ resvg), in brand colours and the logo. If it breaks the Cloudflare build or adds more than ~30s, fall back to `og-default.png` and record why in `DECISIONS.md`.
- Semantic HTML, one H1 per page, no skipped heading levels. Alt text is required by the schema wherever an image field exists.

## Performance rules (conversion depends on speed)
- Zero client JS by default. Islands only for real interactivity; use `client:visible` or `client:idle`, never `client:load` without a reason.
- Images through `astro:assets` (`<Image>` / `<Picture>`): AVIF/WebP, explicit width/height, `loading="lazy"` by default, `loading="eager"` + `fetchpriority="high"` on the LCP image only. Hero image ≤ 150KB.
- Self-hosted variable fonts (Inter, Plus Jakarta Sans), Latin subset, `font-display: swap`, preload only the critical file. No font CDN.
- Inline critical CSS where Astro does it sensibly (`build.inlineStylesheets: 'auto'`); no unused framework CSS.
- Astro built-in prefetch (hover/viewport). No View Transitions for now: little benefit on a marketing site and extra JS/accessibility risk. Revisit only with evidence.
- No third-party scripts except PostHog and Turnstile (Turnstile only on `/pilot` and `/contact`).
- Budgets (Lighthouse **mobile**, on home, blog index and a post): ≥ 95 in all four categories, LCP < 2.0s, CLS < 0.05, TBT ≈ 0, page JS < 50KB.

## Conversion rules
- One primary CTA per page: "Join the pilot" → `/pilot`. Secondary: "See how it works".
- Every page answers: who it's for (small-business owners and managers whose staff use AI), what they get (trained staff, a signed AI-use policy, dated proof), and what it costs / when.
- Put pilot terms (price, length, start date) high on the page, not near the end.
- Near primary CTAs, show the effort: "6 questions · 2 minutes" (update if the form changes).
- No testimonials, logos or stats exist, so trust comes from showing real artefacts and the people behind Trainord.
- Pilot form fields only: name, work email, business name, staff count (select: 1–4, 5–15, 16–50, 50+), role, country. Nothing else.
- Contact form fields only: name, email, message.
- PostHog events: `cta_clicked` {location}, `pilot_form_started`, `pilot_form_submitted`, `pilot_form_error`, `contact_form_submitted`, `contact_form_error`. snake_case; never put PII in event properties.

## Content and claims rules (legal-sensitive — follow strictly)
- Audience: small and medium businesses in developed countries (US, UK, Canada, Australia and similar), any industry. Not insurance-only.
- US English (`en-US`). Plain words, short sentences, no hype.
- Don't name third-party AI products (no ChatGPT, Copilot, Gemini, etc.). Say "AI chat or writing tools".
- Trainord is NOT a law firm or insurer. Never say the training ensures compliance, prevents claims or lawsuits, or satisfies regulatory, carrier or industry requirements.
- "Certificate" means a Trainord completion certificate. Never use "certified", "accredited", or "certification" in a way that implies a credential. Certificates carry: "Records training completed. Not a professional credential."
- The AI-use policy is a "starter policy template"; recommend review by the business's own legal adviser.
- No invented customers, logos, testimonials, stats, or pricing. Sample people in UI mockups are labelled "Sample".
- `[TBD]` placeholders for missing facts (design shows them as yellow dashed chips). Point them out. A build check must fail if `[TBD]` appears in production HTML. Never put `[TBD]` inside a heading.
- Footer disclaimer on every page: "Trainord is not a law firm or insurer. Content is general training, not legal advice." (Wording under review now the audience is wider — see Open items.)

## Keystatic
- Collections in `keystatic.config.ts` mirror the schemas in `content.config.ts`; change both together.
- Local mode in dev. GitHub mode in production: editors sign in with GitHub, edits commit to the repo, Cloudflare rebuilds.
- Editors change copy, blog posts, FAQs, track descriptions, pilot terms and team entries (founder, authors) — not layout, components or `site.config.ts`.

## Form APIs (`src/pages/api/lead.ts`, `src/pages/api/contact.ts`)
- Both: `export const prerender = false`. Validate input with zod. Verify Turnstile server-side. Silently reject if the honeypot is filled (hide it with CSS + `aria-hidden`, not `type="hidden"`). Share one helper for Turnstile, honeypot and Mailgun.
- `lead.ts` → D1 `leads`: id, created_at, name, email, business, staff_count, role, country, utm_source, utm_medium, utm_campaign, referrer. Notify `LEAD_NOTIFY_EMAIL`.
- `contact.ts` → D1 `messages`: id, created_at, name, email, message, referrer. Notify `CONTACT_NOTIFY_EMAIL` (falls back to `LEAD_NOTIFY_EMAIL`).
- Forms work without JS (normal POST → redirect to the thank-you page); with JS they show inline success/error. Submit shows "Sending…" and disables.
- Form UI: labels above fields, 48px inputs, errors in plain words below the field, validate on blur. Two columns on desktop, one under 640px.
- Leads move to the portal's Postgres later. Keep the schemas simple.

## Accessibility
- WCAG 2.1 AA: semantic HTML, one h1 per page, labels on all inputs, visible focus, text contrast ≥ 4.5:1, UI boundaries ≥ 3:1, keyboard-operable nav and menu, 44px touch targets.
- Logo SVGs: `role="img"` + `aria-label="Trainord"`, or `aria-hidden` inside a link that has its own label.

## Env vars (`.env.example`)
```
PUBLIC_POSTHOG_KEY=
PUBLIC_POSTHOG_HOST=
PUBLIC_TURNSTILE_SITE_KEY=
TURNSTILE_SECRET_KEY=
MAILGUN_API_KEY=
MAILGUN_DOMAIN=
MAILGUN_REGION=
LEAD_NOTIFY_EMAIL=
CONTACT_NOTIFY_EMAIL=
KEYSTATIC_GITHUB_CLIENT_ID=
KEYSTATIC_GITHUB_CLIENT_SECRET=
KEYSTATIC_SECRET=
PUBLIC_KEYSTATIC_GITHUB_APP_SLUG=
```
D1 binding `DB` is declared in `wrangler.toml`.

## Open items (need real values before launch)
- Pilot terms: price, length, team size, start date, number of feedback calls, reply time.
- Team-size range for the hero line; minutes per track; total time to finish.
- Founder block: photo, name, role and background, 1–2 sentence "why I built Trainord".
- Final track names (current ones are drafts).
- What happens after the pilot.
- Confirm "no payment details" on the pilot form.
- Footer disclaimer wording ("or insurer") now the audience is wider.
- Contact email address for `site.config.ts`.
- Real blog posts to replace the 3 samples.
- Trademark search for name and logo.
- Portal status colours vs brand green.
- Header/Footer reference artboards show desktop only; the phone menu lives on the homepage artboard.
- Pricing page (next).

## Deliverables for the first build
1. Working site with sample content: 3 blog posts, About and Contact pages, all other pages above.
2. `README.md`: setup, `site.config.ts` reference, deploy to Cloudflare Pages, and an "Upgrading" section (re-run Step 0, read the Astro upgrade guide, bump, run the full verification).
3. `DECISIONS.md` with every deviation from this file and why.

## Verification (before declaring any build or upgrade done)
- `pnpm build`, `check` and `lint` pass with zero errors and zero deprecation warnings.
- Run the production preview. Lighthouse CLI (mobile) against home, blog index and one post; report all four scores plus LCP, CLS, TBT.
- Validate on a sample post: sitemap (no drafts or 404), RSS (valid, drafts excluded, autodiscovery link present), JSON-LD (correct schema.org types and required properties), OG and Twitter tags, generated OG image.
- Submit both forms in the preview with and without JS (Turnstile in test mode).

## Before finishing any change
- `pnpm check` and `pnpm build` pass.
- A new page has a title, description, OG image, sitemap entry, and one primary CTA.
- No new client JS, third-party script or dependency without stating why.
- No `[TBD]` left in production output; no full stops on headings; no AI product names.
