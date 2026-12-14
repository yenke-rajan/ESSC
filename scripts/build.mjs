import { copyFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { build } from 'esbuild';

const out = 'public/build';
await mkdir(join(out, 'flags'), { recursive: true });

const fonts = {
  'dm-sans.woff2': 'dm-sans/files/dm-sans-latin-wght-normal.woff2',
  'manrope.woff2': 'manrope/files/manrope-latin-wght-normal.woff2',
  'noto-devanagari.woff2': 'noto-sans-devanagari/files/noto-sans-devanagari-devanagari-wght-normal.woff2',
};

await Promise.all([
  ...Object.entries(fonts).map(([name, source]) =>
    copyFile(join('node_modules/@fontsource-variable', source), join(out, name))),
  ...['gb', 'us', 'ca', 'au', 'nz', 'eu'].map(flag =>
    copyFile(join('node_modules/flag-icons/flags/4x3', flag + '.svg'), join(out, 'flags', flag + '.svg'))),
  build({
    entryPoints: ['src/client/site.js'],
    bundle: true,
    minify: true,
    legalComments: 'linked',
    target: ['es2022'],
    outfile: join(out, 'site.js'),
  }),
]);

