// Builds index.html: the mock's own layout around the platform's real design-system components.
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = dirname(fileURLToPath(import.meta.url));
// The leopard-platform checkout: LEOPARD_REPO if set, else a sibling folder next to this one.
const REPO = process.env.LEOPARD_REPO || resolve(HERE, '../leopard-platform');
const esbuild = createRequire(REPO + '/package.json')('esbuild');
const js = await esbuild.build({
  entryPoints: [HERE + '/src/main.tsx'], bundle: true, write: false, format: 'iife', minify: true, jsx: 'automatic',
  nodePaths: [REPO + '/node_modules'], define: { 'process.env.NODE_ENV': '"production"' }, alias: { '@shell': REPO + '/apps/shell' }, loader: { '.svg': 'dataurl' },
  logLevel: 'warning',
  // The shell's real chat panel, with the few things that need a backend swapped for stand-ins.
  plugins: [{ name: 'chat-stubs', setup(build) {
    build.onResolve({ filter: /^\.\/inline-/ }, (args) => (args.importer.includes('/apps/shell/components/chat/') ? { path: HERE + '/src/stubs/inline.tsx' } : undefined));
    build.onResolve({ filter: /hooks\/use-(permissions|conversations)$/ }, () => ({ path: HERE + '/src/stubs/hooks.ts' }));
  } }],
});
execFileSync(REPO + '/node_modules/.bin/tailwindcss', ['-c', HERE + '/tailwind.config.cjs', '-i', REPO + '/apps/shell/app/globals.css', '-o', HERE + '/.out.css', '--minify'], { cwd: REPO + '/apps/shell', stdio: 'inherit' });
// THEME=figma: the Figma design system's tokens on top (src/figma/), written to index-figma.html.
const FIGMA = process.env.THEME === 'figma';
const css = readFileSync(HERE + '/.out.css', 'utf8') + readFileSync(HERE + '/src/overrides.css', 'utf8') + (FIGMA ? readFileSync(HERE + '/src/figma/tokens.css', 'utf8') : '');
const OUT = FIGMA ? 'index-figma.html' : 'index.html';
const font = FIGMA ? '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&display=swap">' : '';
const code = js.outputFiles[0].text.replace(/<\/script/g, '<\\/script');
writeFileSync(HERE + '/' + OUT, `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Record page prototype${FIGMA ? ' (Figma tokens)' : ''}</title>${font}<style>${css}</style></head><body><div id="root" style="height:100%"></div><script>${code}</script></body></html>`);
console.log('built ' + OUT, Math.round((css.length + code.length) / 1024) + ' KB');
