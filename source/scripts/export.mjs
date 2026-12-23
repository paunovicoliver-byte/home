// Export the Astro build (dist/) as a plain static site into <outDir>:
// relative URLs, one classic script (js/site.js), one stylesheet (css/site.css),
// assets/ instead of _astro/. Only the managed paths below are replaced;
// everything else in <outDir> (source/, docs/, README.md, .claude/ …) is untouched.
//
//   node scripts/export.mjs ..
import { build } from 'esbuild';
import { cp, mkdir, rm, readdir, readFile, writeFile, rename, stat, mkdtemp } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import { tmpdir } from 'node:os';

const MANAGED = ['index.html', '404.html', 'favicon.svg', 'robots.txt', 'sitemap.xml', '_redirects', '_headers', '.nojekyll', 'en', 'de', 'sr', 'assets', 'css', 'js'];
const HERE = resolve(new URL('..', import.meta.url).pathname); // source/
const DIST = join(HERE, 'dist');

export function assertSafeOut(outDir) {
  const out = resolve(outDir);
  if (out === HERE || out.startsWith(HERE + sep)) throw new Error(`refusing to export into the source project: ${out}`);
  if (HERE.startsWith(out + sep) && !existsSync(join(out, 'source'))) throw new Error(`refusing: ${out} contains the source project but is not its parent repo`);
  for (const p of MANAGED) {
    const target = resolve(out, p);
    if (!target.startsWith(out + sep)) throw new Error(`managed path escapes outDir: ${p}`);
  }
  return out;
}

async function walk(dir) {
  const files = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) files.push(...(await walk(p)));
    else if (e.name.endsWith('.html')) files.push(p);
  }
  return files;
}

const toRel = (prefix, url) => {
  if (!url.startsWith('/') || url.startsWith('//')) return url;
  let u = url.replace(/^\/_astro\//, '/assets/').slice(1);
  if (u === '') u = './';
  return prefix + u;
};

async function main() {
  const outArg = process.argv[2];
  if (!outArg) throw new Error('usage: node scripts/export.mjs <outDir>');
  const OUT = assertSafeOut(outArg);
  if (!existsSync(DIST)) throw new Error('dist/ missing: run astro build first');

  // Stage in a temp dir, then swap managed paths in.
  const STAGE = await mkdtemp(join(tmpdir(), 'drveno-stage-'));
  await cp(DIST, STAGE, { recursive: true });
  await rename(join(STAGE, '_astro'), join(STAGE, 'assets'));
  for (const f of await readdir(join(STAGE, 'assets'))) if (f.endsWith('.js')) await rm(join(STAGE, 'assets', f));

  await build({
    entryPoints: [join(HERE, 'src/scripts/main.ts')],
    bundle: true, format: 'iife', minify: false, charset: 'utf8', target: ['es2020'],
    outfile: join(STAGE, 'js', 'site.js'), legalComments: 'none', logLevel: 'error',
  });

  const cssFiles = (await readdir(join(STAGE, 'assets'))).filter((f) => f.endsWith('.css'));
  if (cssFiles.length !== 1) throw new Error('expected one stylesheet, got ' + cssFiles.join(', '));
  const cssName = cssFiles[0];
  await mkdir(join(STAGE, 'css'), { recursive: true });
  await writeFile(join(STAGE, 'css', 'site.css'), (await readFile(join(STAGE, 'assets', cssName), 'utf8')).replaceAll('/_astro/', '../assets/'));
  await rm(join(STAGE, 'assets', cssName));
  await rm(join(STAGE, 'admin'), { recursive: true, force: true });

  for (const file of await walk(STAGE)) {
    const depth = relative(STAGE, file).split(sep).length - 1;
    const prefix = '../'.repeat(depth);
    let html = await readFile(file, 'utf8');
    html = html.replace(/<script type="module" src="[^"]*"><\/script>/g, `<script src="${prefix}js/site.js" defer></script>`);
    html = html.replace(/<script type="module">/g, '<script>');
    html = html.replaceAll(`/_astro/${cssName}`, '/css/site.css');
    html = html.replace(/\b(href|src|action|poster|data-webm|data-mp4)="(\/[^"]*)"/g, (_, a, u) => `${a}="${toRel(prefix, u)}"`);
    html = html.replace(/\bsrcset="([^"]*)"/g, (_, set) => `srcset="${set.split(',').map((part) => part.trim().replace(/^(\S+)/, (u) => toRel(prefix, u))).join(', ')}"`);
    html = html.replace(/"href":"(\/[^"]*)"/g, (_, u) => `"href":"${toRel(prefix, u)}"`);
    html = html.replace(/url\(\/_astro\//g, `url(${prefix}assets/`);
    html = html.replaceAll('/_astro/', '/assets/'); // absolute URLs (Open Graph, JSON-LD)
    if (/(?:href|src|srcset|action)="\/(?!\/)/.test(html)) throw new Error('root-relative URL left in ' + relative(STAGE, file));
    await writeFile(file, html);
  }

  const headers = join(STAGE, '_headers');
  await writeFile(headers, (await readFile(headers, 'utf8')).replace('/_astro/*', '/assets/*') +
    '\n/js/*\n  Cache-Control: public, max-age=3600, must-revalidate\n\n/css/*\n  Cache-Control: public, max-age=3600, must-revalidate\n');
  const robots = join(STAGE, 'robots.txt');
  await writeFile(robots, (await readFile(robots, 'utf8')).replace('Disallow: /admin/\n', ''));
  await writeFile(join(STAGE, '.nojekyll'), '');

  for (const p of MANAGED) {
    await rm(join(OUT, p), { recursive: true, force: true });
    if (existsSync(join(STAGE, p))) await cp(join(STAGE, p), join(OUT, p), { recursive: true });
  }
  await rm(STAGE, { recursive: true, force: true });
  console.log(`exported to ${OUT}`);
}

main().catch((e) => { console.error(e.message); process.exit(1); });
