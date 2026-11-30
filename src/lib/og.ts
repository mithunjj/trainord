/**
 * Build-time OG images (1200x630) with Satori + resvg-wasm. Runs during prerender in Node
 * (adapter prerenderEnvironment: 'node'), so it reads fonts and the wasm binary from disk.
 */
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import { initWasm, Resvg } from '@resvg/resvg-wasm';
import satori from 'satori';
import { logoSvg } from './logo-paths';

const require = createRequire(import.meta.url);
const fontDir = join(process.cwd(), 'src/assets/fonts/og');

let ready: Promise<void> | undefined;
const init = () =>
  (ready ??= initWasm(readFileSync(require.resolve('@resvg/resvg-wasm/index_bg.wasm'))).catch((e: unknown) => {
    // initWasm throws if called twice in one process (e.g. dev reloads); that is fine.
    if (!String(e).includes('Already initialized')) throw e;
  }));

const fonts = () => [
  {
    name: 'Jakarta',
    data: readFileSync(join(fontDir, 'plus-jakarta-sans-latin-800-normal.woff')),
    weight: 800 as const,
    style: 'normal' as const,
  },
  {
    name: 'Inter',
    data: readFileSync(join(fontDir, 'inter-latin-500-normal.woff')),
    weight: 500 as const,
    style: 'normal' as const,
  },
  {
    name: 'Inter',
    data: readFileSync(join(fontDir, 'inter-latin-600-normal.woff')),
    weight: 600 as const,
    style: 'normal' as const,
  },
];

type Node = { type: string; props: Record<string, unknown> & { style?: Record<string, unknown>; children?: unknown } };
const h = (
  type: string,
  style: Record<string, unknown>,
  children?: unknown,
  extra: Record<string, unknown> = {},
): Node => ({
  type,
  props: { style, children, ...extra },
});

export async function renderOg(opts: { title: string; eyebrow?: string; footer?: string }): Promise<Uint8Array> {
  await init();
  const logo = `data:image/svg+xml;base64,${Buffer.from(logoSvg('#FFFFFF', '#E3F27A')).toString('base64')}`;
  const titleSize = opts.title.length > 70 ? 54 : opts.title.length > 45 ? 62 : 72;

  // Satori drops the last row when the root combines padding with space-between, so the
  // spacing comes from a margin on an inner column instead.
  const inner = h(
    'div',
    { display: 'flex', flexDirection: 'column', justifyContent: 'space-between', flexGrow: 1, margin: '72px 80px' },
    [
      h('img', { width: 296, height: 60 }, undefined, { src: logo, width: 296, height: 60 }),
      h(
        'div',
        { display: 'flex', flexDirection: 'column', gap: 24 },
        [
          opts.eyebrow
            ? h(
                'div',
                { fontSize: 24, fontWeight: 600, letterSpacing: 2, textTransform: 'uppercase', color: '#7FA39A' },
                opts.eyebrow,
              )
            : null,
          h(
            'div',
            {
              fontFamily: 'Jakarta',
              fontWeight: 800,
              fontSize: titleSize,
              lineHeight: 1.08,
              letterSpacing: -1.5,
              maxWidth: 900,
            },
            opts.title,
          ),
        ].filter(Boolean),
      ),
      h('div', { display: 'flex', alignItems: 'center', gap: 16, fontSize: 24, fontWeight: 500, color: '#B8C7C2' }, [
        h('div', { width: 48, height: 8, borderRadius: 4, backgroundColor: '#E3F27A' }),
        opts.footer ?? 'trainord.com',
      ]),
    ],
  );
  const tree = h(
    'div',
    { width: 1200, height: 630, display: 'flex', backgroundColor: '#0B2A24', fontFamily: 'Inter', color: '#FFFFFF' },
    [inner],
  );

  const svg = await satori(tree as unknown as Parameters<typeof satori>[0], {
    width: 1200,
    height: 630,
    fonts: fonts(),
  });
  return new Resvg(svg, { fitTo: { mode: 'width', value: 1200 } }).render().asPng();
}
