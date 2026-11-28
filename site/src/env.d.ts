/// <reference types="astro/client" />

// Bindings come from worker-configuration.d.ts (`wrangler types --include-runtime=false`).
// The full Workers runtime types are not included because they replace DOM globals (Element,
// Response…) and break type-checking of client scripts. Only what the server code uses is declared here.

interface D1Result {
  success: boolean;
  meta: Record<string, unknown>;
}
interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  run(): Promise<D1Result>;
}
interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

declare module 'cloudflare:workers' {
  export const env: Cloudflare.Env;
}

interface ImportMetaEnv {
  readonly PUBLIC_POSTHOG_KEY?: string;
  readonly PUBLIC_POSTHOG_HOST?: string;
  readonly PUBLIC_TURNSTILE_SITE_KEY?: string;
  readonly PUBLIC_KEYSTATIC_GITHUB_APP_SLUG?: string;
}
