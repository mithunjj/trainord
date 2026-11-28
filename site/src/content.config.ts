import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { existsSync, readdirSync } from 'node:fs';

// Keep in sync with keystatic.config.ts — change both together.

const hasFiles = (dir: string, re: RegExp) => existsSync(dir) && readdirSync(dir).some((f) => re.test(f));

const link = z.object({ label: z.string(), href: z.url() });

const blog = defineCollection({
  loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
  schema: ({ image }) =>
    z
      .object({
        title: z.string().min(1),
        description: z.string().min(1).max(200),
        pubDate: z.coerce.date(),
        updatedDate: z.coerce.date().optional(),
        tags: z.array(z.string()).default([]),
        heroImage: image().optional(),
        heroImageAlt: z.string().optional(),
        author: reference('team'),
        draft: z.boolean().default(false),
        canonicalUrl: z.url().optional(),
      })
      .refine((d) => !d.heroImage || !!d.heroImageAlt?.trim(), {
        error: 'heroImageAlt is required when heroImage is set',
        path: ['heroImageAlt'],
      }),
});

const team = defineCollection({
  loader: glob({ base: './src/content/team', pattern: '**/*.yaml' }),
  schema: ({ image }) =>
    z
      .object({
        name: z.string(),
        role: z.string(),
        bio: z.string(),
        // Optional until the real founder photo exists (DECISIONS.md); alt is required with it.
        photo: image().optional(),
        photoAlt: z.string().optional(),
        quote: z.string().optional(),
        links: z.array(link).default([]),
      })
      .refine((d) => !d.photo || !!d.photoAlt?.trim(), {
        error: 'photoAlt is required when photo is set',
        path: ['photoAlt'],
      }),
});

const tracks = defineCollection({
  loader: glob({ base: './src/content/tracks', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
    audience: z.string(),
    summary: z.string(),
    minutes: z.string(),
    order: z.number().int().default(0),
    outcomes: z.array(z.string()).default([]),
  }),
});

const faqs = defineCollection({
  loader: glob({ base: './src/content/faqs', pattern: '**/*.yaml' }),
  schema: z.object({
    question: z.string(),
    answer: z.string(),
    order: z.number().int().default(0),
    openByDefault: z.boolean().default(false),
  }),
});

/** Prose pages (about, privacy, terms) plus two singletons: `home` and `pilot`. */
const pages = defineCollection({
  loader: glob({ base: './src/content/pages', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    updatedDate: z.coerce.date().optional(),
  }),
});

const numbered = z.object({ title: z.string(), body: z.string() });

const home = defineCollection({
  loader: glob({ base: './src/content/settings', pattern: 'home.yaml' }),
  schema: z.object({
    pill: z.string(),
    heroTitle: z.string(),
    heroHighlight: z.string(),
    heroLead: z.string(),
    audienceLine: z.string(),
    problemTitle: z.string(),
    problems: z.array(numbered),
    getsTitle: z.string(),
    getsLead: z.string(),
    gets: z.array(numbered),
    stepsTitle: z.string(),
    steps: z.array(numbered),
    tracksTitle: z.string(),
    tracksLead: z.string(),
    finalTitle: z.string(),
    finalHighlight: z.string(),
    finalLead: z.string(),
  }),
});

const pilot = defineCollection({
  loader: glob({ base: './src/content/settings', pattern: 'pilot.yaml' }),
  schema: z.object({
    title: z.string(),
    lead: z.string(),
    terms: z.array(z.object({ label: z.string(), value: z.string() })),
    replyTime: z.string(),
    paymentNote: z.string(),
    afterPilot: z.string(),
  }),
});

const testimonials = defineCollection({
  // Stays empty until real testimonials exist. An inline empty loader avoids a build warning while the folder is empty.
  loader: hasFiles('./src/content/testimonials', /\.yaml$/)
    ? glob({ base: './src/content/testimonials', pattern: '**/*.yaml' })
    : () => [],
  schema: ({ image }) =>
    z
      .object({
        quote: z.string(),
        name: z.string(),
        role: z.string(),
        business: z.string(),
        photo: image().optional(),
        photoAlt: z.string().optional(),
      })
      .refine((d) => !d.photo || !!d.photoAlt?.trim(), {
        error: 'photoAlt is required when photo is set',
        path: ['photoAlt'],
      }),
});

export const collections = { blog, team, tracks, faqs, pages, home, pilot, testimonials };
