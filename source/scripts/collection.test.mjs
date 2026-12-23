// Collection, product, projects, project, journal, article pages (Task 5).
import { serve, launch, checker, noConsent } from './lib/serve.mjs';

const srv = await serve(4504);
const b = await launch();
const { ok, done } = checker();
const P = {
  en: { work: 'work', product: 'work/solid-oak-dining-table', projects: 'projects', project: 'projects/historic-library-windows', journal: 'journal', article: 'journal/why-we-still-build-wooden-windows', start: 'start-a-project' },
  de: { work: 'arbeiten', product: 'arbeiten/esstisch-massive-eiche', projects: 'projekte', project: 'projekte/fenster-historische-bibliothek', journal: 'journal', article: 'journal/warum-wir-noch-holzfenster-bauen', start: 'projekt-starten' },
  sr: { work: 'radovi', product: 'radovi/trpezarijski-sto-od-masivnog-hrasta', projects: 'projekti', project: 'projekti/prozori-istorijske-biblioteke', journal: 'iz-radionice', article: 'iz-radionice/zasto-i-dalje-pravimo-drvene-prozore', start: 'pokrenite-projekat' },
};
const events = (p) => p.evaluate(() => window.dataLayer.filter((e) => e && e.event).map((e) => e.event));

for (const [lang, m] of Object.entries(P)) {
  for (const key of ['work', 'product', 'projects', 'project', 'journal', 'article']) {
    const url = `${srv.base}/${lang}/${m[key]}/`;
    const ctx = await b.newContext({ viewport: { width: 1280, height: 860 } });
    await ctx.addInitScript(noConsent);
    const p = await ctx.newPage();
    await p.goto(url, { waitUntil: 'load' });
    const d = await p.evaluate(() => ({
      h1: document.querySelectorAll('h1').length,
      lcp: (() => { const i = document.querySelector('main img'); return i ? [i.getAttribute('loading'), i.getAttribute('fetchpriority')] : null; })(),
      caps: [...document.querySelectorAll('main *')].filter((e) => getComputedStyle(e).textTransform === 'uppercase' && e.textContent.trim() && !e.closest('.ba__tag')).length,
    }));
    ok(d.h1 === 1, `${lang}/${key}: one h1`);
    ok(d.lcp && d.lcp[0] === 'eager' && d.lcp[1] === 'high', `${lang}/${key}: first image is eager + high priority (${d.lcp})`);
    ok(d.caps === 0, `${lang}/${key}: no all-caps labels (${d.caps})`);

    if (key === 'work') {
      ok((await events(p)).includes('view_item_list'), `${lang}/work: view_item_list pushed`);
      await p.evaluate(() => { const o = window.dataLayer.push.bind(window.dataLayer); window.dataLayer.push = (e) => { if (e?.event === 'select_item') sessionStorage.setItem('si', '1'); return o(e); }; });
      await p.locator('a[data-track="select_item"]').first().click();
      await p.waitForLoadState('load');
      ok((await p.evaluate(() => sessionStorage.getItem('si'))) === '1', `${lang}/work: select_item pushed on click`);
    }
    if (key === 'product') {
      const info = await p.evaluate(() => ({ text: document.querySelector('main').innerText, quote: [...document.querySelectorAll('main a')].map((a) => a.getAttribute('href')).filter((h) => /type=table&piece=solid-oak-dining-table/.test(h || '')).length }));
      ok(info.quote >= 2, `${lang}/product: quote + customize link to start with type and piece (${info.quote})`);
      ok((await events(p)).includes('view_item'), `${lang}/product: view_item pushed`);
      ok((await p.locator('.spec-table, .specs-short').count()) >= 1, `${lang}/product: wood/dimensions specs shown`);
    }
    if (key === 'projects') {
      await p.locator('[data-filters] button[data-filter="tables"]').click();
      const vis = await p.evaluate(() => [...document.querySelectorAll('[data-filter-tags]')].filter((e) => !e.hidden).length);
      ok(vis >= 1 && vis < 5, `${lang}/projects: filter narrows the list (${vis})`);
      ok((await events(p)).includes('portfolio_filter'), `${lang}/projects: portfolio_filter pushed`);
    }
    if (key === 'project') {
      ok((await events(p)).includes('view_project'), `${lang}/project: view_project pushed`);
    await p.waitForLoadState('networkidle');
      const pos0 = await p.locator('[data-gallery-pos]').first().textContent();
      await p.locator('[data-gallery-next]').first().click();
      await p.waitForTimeout(600);
      ok((await p.locator('[data-gallery-pos]').first().textContent()) !== pos0, `${lang}/project: gallery next works`);
    }
    await ctx.close();
    const n = await b.newContext({ viewport: { width: 320, height: 700 } });
    await n.addInitScript(noConsent);
    const q = await n.newPage();
    await q.goto(url, { waitUntil: 'load' });
    const [sw, iw] = await q.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
    ok(sw <= iw, `${lang}/${key}: no horizontal scroll at 320px (${sw})`);
    await n.close();
  }
}
await b.close(); srv.close();
done('collection');
