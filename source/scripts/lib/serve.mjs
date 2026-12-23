// Serve the exported site (repository root) for browser tests.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, extname } from 'node:path';
import { chromium } from 'playwright-core';

export const ROOT = new URL('../../../', import.meta.url).pathname;
const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2', '.xml': 'application/xml' };

export async function serve(port) {
  const server = createServer(async (req, res) => {
    let f = join(ROOT, decodeURIComponent(new URL(req.url, 'http://x').pathname));
    try { if ((await stat(f)).isDirectory()) f = join(f, 'index.html'); res.writeHead(200, { 'content-type': types[extname(f)] || '' }).end(await readFile(f)); }
    catch { res.writeHead(404).end(); }
  });
  await new Promise((r) => server.listen(port, r));
  return { base: `http://localhost:${port}`, close: () => server.close() };
}

export const launch = () => chromium.launch({ executablePath: process.env.PW_CHROMIUM || '/opt/pw-browsers/chromium' });

export function checker() {
  const fails = [];
  const ok = (c, m) => { if (!c) fails.push(m); else console.log('  ✓', m); };
  const done = (name) => { console.log(fails.length ? `\n✗ ${fails.length} ${name} failure(s):\n- ${fails.join('\n- ')}` : `\n✓ All ${name} checks passed`); process.exit(fails.length ? 1 : 0); };
  return { ok, done };
}

export const noConsent = () => localStorage.setItem('drveno_consent', JSON.stringify({ analytics: false, marketing: false, v: 1 }));
