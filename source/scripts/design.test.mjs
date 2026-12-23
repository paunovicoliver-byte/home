// Design-system checks over the exported site (served over HTTP).
import { chromium } from 'playwright-core';
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, extname } from 'node:path';

const ROOT = new URL('../../', import.meta.url).pathname;
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2' };
const server = createServer(async (req, res) => {
  let f = join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
  try { if ((await stat(f)).isDirectory()) f = join(f, 'index.html'); res.writeHead(200, { 'content-type': types[extname(f)] || '' }).end(await readFile(f)); }
  catch { res.writeHead(404).end(); }
}).listen(4501);
const B = 'http://localhost:4501';
const b = await chromium.launch({ executablePath: process.env.PW_CHROMIUM || '/opt/pw-browsers/chromium' });
const fails = [];
const ok = (c, m) => { if (!c) fails.push(m); else console.log('  ✓', m); };

const lum = ([r, g, b]) => { const f = (c) => (c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
const rgb = (s) => s.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number);
const contrast = (a, b) => { const [x, y] = [lum(rgb(a)), lum(rgb(b))].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };

const pages = ['/en/', '/de/fenster/', '/sr/nasa-prica/', '/en/work/solid-oak-dining-table/', '/de/projekt-starten/', '/sr/projekti/'];
const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
await ctx.addInitScript(() => localStorage.setItem('drveno_consent', JSON.stringify({ analytics: false, marketing: false, v: 1 })));
const p = await ctx.newPage();
for (const u of pages) {
  await p.goto(B + u, { waitUntil: 'load' });
  const d = await p.evaluate(() => {
    const cs = (el) => getComputedStyle(el);
    const h1 = document.querySelector('h1');
    return {
      header: !!document.querySelector('.site-header'), footer: !!document.querySelector('.site-footer'),
      bodyFont: cs(document.body).fontFamily, h1Font: h1 ? cs(h1).fontFamily : '',
      text: cs(document.body).color, bg: cs(document.body).backgroundColor,
      upperEyebrows: [...document.querySelectorAll('.eyebrow')].filter((e) => cs(e).textTransform === 'uppercase').length,
    };
  });
  ok(d.header && d.footer, `${u}: header and footer`);
  ok(/Golos/.test(d.bodyFont), `${u}: body set in Golos Text (${d.bodyFont.split(',')[0]})`);
  ok(/Spectral/.test(d.h1Font), `${u}: h1 set in Spectral (${d.h1Font.split(',')[0]})`);
  ok(contrast(d.text, d.bg) >= 4.5, `${u}: body contrast ${contrast(d.text, d.bg).toFixed(2)} ≥ 4.5`);
  ok(d.upperEyebrows === 0, `${u}: no all-caps eyebrow labels (${d.upperEyebrows})`);
}
// Reduced motion: every .reveal is visible and untransformed.
const rm = await b.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
const q = await rm.newPage();
await q.goto(B + '/en/', { waitUntil: 'load' });
const hidden = await q.evaluate(() => [...document.querySelectorAll('.reveal, .hero *')].filter((e) => { const s = getComputedStyle(e); return s.opacity === '0' || (s.transform !== 'none' && s.transform !== ''); }).length);
ok(hidden === 0, `reduced motion: nothing hidden or transformed (${hidden})`);
await b.close(); server.close();
console.log(fails.length ? `\n✗ ${fails.length} design failure(s):\n- ${fails.join('\n- ')}` : '\n✓ All design checks passed');
process.exit(fails.length ? 1 : 0);
