// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import keystatic from '@keystatic/astro';
import tailwindcss from '@tailwindcss/vite';
import { siteUrl } from './src/site.url.mjs';
import { draftSlugs } from './src/lib/drafts.mjs';

const excluded = ['/404/', '/pilot/thanks/', '/contact/thanks/', '/keystatic', '/api/'];
const drafts = draftSlugs();

export default defineConfig({
  site: siteUrl,
  trailingSlash: 'always',
  build: { format: 'directory', inlineStylesheets: 'auto' },
  prefetch: { prefetchAll: false, defaultStrategy: 'hover' },
  // Node prerender: OG images (satori + resvg) read font files from disk at build time.
  adapter: cloudflare({ imageService: 'compile', prerenderEnvironment: 'node' }),
  // No sessions are used; stops the adapter from requiring a SESSION KV namespace.
  session: false,
  integrations: [
    mdx(),
    react({ include: ['**/keystatic/**', '**/node_modules/@keystatic/**'] }),
    keystatic(),
    sitemap({
      filter: (page) => {
        const path = new URL(page).pathname;
        if (excluded.some((p) => path.startsWith(p))) return false;
        return !drafts.some((slug) => path === `/blog/${slug}/`);
      },
    }),
  ],
  fonts: [
    {
      provider: fontProviders.local(),
      name: 'Inter',
      cssVariable: '--font-inter',
      fallbacks: ['system-ui', 'sans-serif'],
      options: {
        variants: [{ src: ['./src/assets/fonts/inter-latin-wght-normal.woff2'], weight: '400 600', style: 'normal' }],
      },
    },
    {
      provider: fontProviders.local(),
      name: 'Plus Jakarta Sans',
      cssVariable: '--font-jakarta',
      fallbacks: ['system-ui', 'sans-serif'],
      options: {
        variants: [
          {
            src: ['./src/assets/fonts/plus-jakarta-sans-latin-wght-normal.woff2'],
            weight: '700 800',
            style: 'normal',
          },
        ],
      },
    },
  ],
  vite: {
    plugins: [tailwindcss()],
    // The Keystatic admin bundle is large; it only loads on /keystatic, never on public pages.
    build: { chunkSizeWarningLimit: 4096 },
  },
});
