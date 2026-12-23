// Tests for export.mjs: managed paths are written, unmanaged paths are never touched.
// Requires a prior `astro build` (dist/).
import { execFileSync } from 'node:child_process';
import { mkdtempSync, mkdirSync, writeFileSync, existsSync, readFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import assert from 'node:assert/strict';

const out = mkdtempSync(join(tmpdir(), 'drveno-export-'));
// Sentinels that must survive
mkdirSync(join(out, 'source')); writeFileSync(join(out, 'source', 'keep.txt'), 'keep');
mkdirSync(join(out, 'docs')); writeFileSync(join(out, 'docs', 'keep.md'), 'keep');
writeFileSync(join(out, 'README.md'), 'readme');
mkdirSync(join(out, '.claude')); writeFileSync(join(out, '.claude', 'k'), 'k');
// Stale managed content that must be replaced
mkdirSync(join(out, 'en')); writeFileSync(join(out, 'en', 'stale.html'), 'stale');

execFileSync('node', ['scripts/export.mjs', out], { stdio: 'pipe' });

for (const f of ['source/keep.txt', 'docs/keep.md', 'README.md', '.claude/k'])
  assert.ok(existsSync(join(out, f)), `unmanaged ${f} must survive`);
assert.ok(!existsSync(join(out, 'en', 'stale.html')), 'stale managed file must be removed');
for (const f of ['favicon.svg', 'index.html', '404.html', 'en/index.html', 'de/fenster/index.html', 'sr/prozori/index.html', 'js/site.js', 'css/site.css', 'sitemap.xml', 'robots.txt', '_redirects', '_headers', '.nojekyll'])
  assert.ok(existsSync(join(out, f)), `managed ${f} must exist`);
assert.ok(!existsSync(join(out, '_astro')), '_astro must be renamed to assets');
const html = readFileSync(join(out, 'de/fenster/index.html'), 'utf8');
assert.ok(!/(?:href|src|srcset|action)="\/(?!\/)/.test(html), 'no root-relative URLs');
assert.ok(html.includes('src="../../js/site.js"'), 'classic script referenced relatively');
assert.ok(!html.includes('type="module" src='), 'no module scripts');
assert.ok(!readFileSync(join(out, 'css/site.css'), 'utf8').includes('/_astro/'), 'css font urls rewritten');
assert.ok(readdirSync(join(out, 'assets')).some((f) => f.endsWith('.woff2')), 'fonts in assets');
// Guard: refuses an out dir that is the source project itself
assert.throws(() => execFileSync('node', ['scripts/export.mjs', '.'], { stdio: 'pipe' }), 'must refuse exporting into source/');
console.log('✓ export tests passed');
