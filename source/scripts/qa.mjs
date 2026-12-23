/**
 * Static QA over the built site (run after `npm run build`):
 *  - <html lang> matches the language folder
 *  - exactly one <h1>, unique titles and meta descriptions per language
 *  - canonical points to itself; hreflang set is complete and reciprocal
 *  - JSON-LD parses and every inLanguage matches the page language
 *  - every <img> has an alt attribute and intrinsic width/height
 *  - no English interface strings on German or Serbian pages
 *  - Serbian pages contain Serbian diacritics (encoding sanity)
 *  - sitemap lists every indexable page
 */
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';

const DIST = new URL('../../', import.meta.url).pathname; // exported site at the repository root
const expectLang = { en: 'en', de: 'de-CH', sr: 'sr-Latn-RS' };
const expectInLanguage = { en: 'en', de: 'de-CH', sr: 'sr-RS' };
// English UI strings that must never appear on DE/SR pages (outside JSON payloads for other languages).
const englishLeaks = ['Start a project', 'Start your project', 'Send my idea', 'Please fill in', 'Cookie settings', 'Accept all', 'Essential only', 'Request a quote', 'Customize this piece', 'Skip to content', 'Our Story', 'Read our story', 'All projects', 'Privacy policy', 'Thank you.'];

const errors = [];
const warn = (f, m) => errors.push(`${f}: ${m}`);

async function walk(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(p)));
    else if (e.name === 'index.html') out.push(p);
  }
  return out;
}

const attr = (tag, name) => tag.match(new RegExp(`${name}="([^"]*)"`))?.[1];
const files = (await walk(DIST)).filter((f) => /^(en|de|sr)\//.test(f.slice(DIST.length)));
const pages = new Map();

for (const f of files) {
  const rel = '/' + f.slice(DIST.length).replace(/index\.html$/, '');
  const lang = rel.split('/')[1];
  const html = await readFile(f, 'utf8');
  const noindex = /<meta name="robots" content="noindex/.test(html);
  const title = html.match(/<title>([^<]*)<\/title>/)?.[1] ?? '';
  const desc = html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? '';
  const htmlLang = html.match(/<html lang="([^"]+)"/)?.[1];
  const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
  const alts = [...html.matchAll(/<link rel="alternate" hreflang="([^"]+)" href="([^"]+)"/g)].map((m) => [m[1], new URL(m[2]).pathname]);
  pages.set(rel, { lang, noindex, title, desc, alts });

  if (htmlLang !== expectLang[lang]) warn(rel, `html lang=${htmlLang}`);
  const h1s = (html.match(/<h1[\s>]/g) || []).length;
  if (h1s !== 1) warn(rel, `${h1s} <h1> elements`);
  if (!title) warn(rel, 'missing title');
  if (!desc) warn(rel, 'missing description');
  if (!noindex) {
    if (!canonical || new URL(canonical).pathname !== rel) warn(rel, `canonical ${canonical}`);
    if (!alts.some(([h]) => h === 'x-default')) warn(rel, 'missing x-default');
    if (!alts.some(([h, p]) => p === rel)) warn(rel, 'hreflang set does not include itself');
  }

  for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      const json = JSON.parse(m[1]);
      const langs = [...JSON.stringify(json).matchAll(/"inLanguage":"([^"]+)"/g)].map((x) => x[1]);
      if (!langs.length) warn(rel, 'JSON-LD without inLanguage');
      for (const l of langs) if (l !== expectInLanguage[lang]) warn(rel, `JSON-LD inLanguage ${l}`);
    } catch (e) {
      warn(rel, `invalid JSON-LD: ${e.message}`);
    }
  }

  for (const img of html.match(/<img\b[^>]*>/g) || []) {
    if (!/\salt(="|[\s>/])/.test(img)) warn(rel, `img without alt: ${img.slice(0, 80)}`);
    if (!attr(img, 'width') || !attr(img, 'height')) warn(rel, `img without dimensions: ${img.slice(0, 80)}`);
  }

  if (lang !== 'en') {
    // Remove JSON payloads (e.g. language-suggestion strings for other languages) and elements explicitly marked lang="en".
    const visible = html
      .replace(/<script[\s\S]*?<\/script>/g, '')
      .replace(/<[^>]+lang="en"[^>]*>[^<]*<\/[^>]+>/g, '');
    for (const s of englishLeaks) if (visible.includes(s)) warn(rel, `English string on ${lang} page: "${s}"`);
  }
  if (lang === 'sr' && !/[čćžšđČĆŽŠĐ]/.test(html)) warn(rel, 'no Serbian diacritics found');
  if (/Ã|â€/.test(html)) warn(rel, 'mojibake detected');
  if (html.includes('wa.me/+')) warn(rel, 'WhatsApp link has a + (wa.me needs digits only)');
  // Copy checks (unslop): em-dash budget, Swiss German spelling.
  const mainHtml = (html.match(/<main[^>]*>([\s\S]*)<\/main>/) || [, ''])[1].replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<option[^>]*>[\s\S]*?<\/option>/g, '');
  const text = mainHtml.replace(/<[^>]+>/g, ' ').replace(/&[a-z#0-9]+;/g, ' ');
  const words = text.split(/\s+/).filter(Boolean).length;
  const em = (text.match(/—/g) || []).length;
  if (lang === 'de' && em > 0) warn(rel, `German text uses ${em} em dash(es); use a spaced en dash or rephrase`);
  else if (em > Math.max(1, Math.floor(words / 500))) warn(rel, `${em} em dashes in ${words} words (budget ${Math.max(1, Math.floor(words / 500))})`);
  if (lang === 'de' && /ß/.test(html)) warn(rel, 'German page contains ß (Swiss German uses ss)');
  // Made-to-order pieces: natural variation is stated as not being a defect.
  const noFlaws = { en: /not defects/, de: /nicht als Mangel/, sr: /ne smatraju se greškom/ };
  if (/<p class="unique"/.test(html) && !noFlaws[lang].test(html)) warn(rel, 'wood-variation note lost its "not a defect" claim limit');
}

// Uniqueness of titles/descriptions within each language (indexable pages).
for (const lang of ['en', 'de', 'sr']) {
  const idx = [...pages.entries()].filter(([, p]) => p.lang === lang && !p.noindex);
  for (const key of ['title', 'desc']) {
    const seen = new Map();
    for (const [rel, p] of idx) {
      if (seen.has(p[key])) warn(rel, `duplicate ${key} with ${seen.get(p[key])}`);
      seen.set(p[key], rel);
    }
  }
}

// Reciprocal hreflang.
for (const [rel, p] of pages) {
  if (p.noindex) continue;
  for (const [h, target] of p.alts) {
    if (h === 'x-default') continue;
    const other = pages.get(target);
    if (!other) { warn(rel, `hreflang ${h} → missing page ${target}`); continue; }
    if (!other.alts.some(([, t]) => t === rel)) warn(rel, `hreflang to ${target} is not reciprocal`);
  }
}

// Sitemap coverage.
const sitemap = await readFile(join(DIST, 'sitemap.xml'), 'utf8');
const locs = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname));
for (const [rel, p] of pages) {
  if (!p.noindex && !locs.has(rel)) warn(rel, 'missing from sitemap');
  if (p.noindex && locs.has(rel)) warn(rel, 'noindex page listed in sitemap');
}

const indexable = [...pages.values()].filter((p) => !p.noindex).length;
{
  // The repository root is deployed as-is: the generator and planning docs must not be served.
  const { readFile } = await import('node:fs/promises');
  const redirects = await readFile(DIST + '_redirects', 'utf8');
  for (const dir of ['source', 'docs']) if (!new RegExp(`^/${dir}/\\*\\s+/404\\.html\\s+404!`, 'm').test(redirects)) warn('/_redirects', `does not block /${dir}/* with a forced 404`);
  const readme = await readFile(DIST + 'README.md', 'utf8');
  if (!/npm run site/.test(readme) || !/source\//.test(readme)) warn('/README.md', 'does not explain editing source/ and running npm run site');
}
console.log(`Checked ${pages.size} pages (${indexable} indexable, ${locs.size} in sitemap).`);
if (errors.length) {
  console.error(errors.join('\n'));
  console.error(`\n✗ ${errors.length} problem(s)`);
  process.exit(1);
}
console.log('✓ All static QA checks passed');
