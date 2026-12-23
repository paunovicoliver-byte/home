// Story-telling pages (Task 4): windows, heritage, story, process, switzerland.
import { serve, launch, checker, noConsent } from './lib/serve.mjs';

const srv = await serve(4503);
const b = await launch();
const { ok, done } = checker();
const pages = {
  en: { windows: 'windows', heritage: 'heritage-restoration', story: 'our-story', process: 'how-we-work', switzerland: 'switzerland' },
  de: { windows: 'fenster', heritage: 'denkmalpflege-restaurierung', story: 'unsere-geschichte', process: 'so-arbeiten-wir', switzerland: 'schweiz' },
  sr: { windows: 'prozori', heritage: 'nasledje-restauracija', story: 'nasa-prica', process: 'kako-radimo', switzerland: 'svajcarska' },
};
const success = { en: 'We have received your request', de: 'Wir haben Ihre Anfrage erhalten', sr: 'Primili smo vaš zahtev' };

for (const [lang, map] of Object.entries(pages)) {
  for (const [key, slug] of Object.entries(map)) {
    const url = `${srv.base}/${lang}/${slug}/`;
    const ctx = await b.newContext({ viewport: { width: 1280, height: 860 } });
    await ctx.addInitScript(noConsent);
    const p = await ctx.newPage();
    await p.goto(url, { waitUntil: 'load' });
    const d = await p.evaluate(() => ({
      h1: document.querySelectorAll('h1').length,
      heroImg: (() => { const i = document.querySelector('.hero img'); return i ? [i.getAttribute('loading'), i.getAttribute('fetchpriority')] : null; })(),
      heroFull: (() => { const h = document.querySelector('.hero'); return h ? Math.round(h.getBoundingClientRect().width) : 0; })(),
      media: document.querySelectorAll('main .media img').length,
      caps: [...document.querySelectorAll('main *')].filter((e) => getComputedStyle(e).textTransform === 'uppercase' && e.textContent.trim() && !e.closest('.ba__tag')).length,
    }));
    ok(d.h1 === 1, `${lang}/${key}: one h1`);
    ok(d.heroImg && d.heroImg[0] === 'eager' && d.heroImg[1] === 'high', `${lang}/${key}: full-bleed hero image, eager + high`);
    ok(d.heroFull >= 1270, `${lang}/${key}: hero spans the page width (${d.heroFull})`);
    ok(d.media >= 1, `${lang}/${key}: at least one image section (${d.media})`);
    ok(d.caps === 0, `${lang}/${key}: no all-caps labels (${d.caps})`);
    if (key === 'heritage') ok((await p.locator('.ehh__note').count()) === 1 && (await p.locator('.ehh__note').textContent()).length > 40, `${lang}/heritage: Heritage Hub note present`);
    if (key === 'switzerland') {
      await p.route('**/*', (r) => (r.request().method() === 'POST' ? r.fulfill({ status: 200, body: '{}' }) : r.continue()));
      const f = p.locator('form[data-enquiry="consultation"]');
      await f.locator('input[name="name"]').fill('Test');
      await f.locator('input[name="email"]').fill('t@example.com');
      await f.locator('input[name="phone"]').fill('+41 79 000 00 00');
      await f.locator('input[name="privacy_consent"]').check();
      await f.locator('[data-submit]').click();
      await p.locator('[data-form-success]').waitFor({ state: 'visible', timeout: 5000 }).catch(() => {});
      ok(((await p.locator('[data-form-success]').textContent()) || '').includes(success[lang]), `${lang}/switzerland: consultation form submits with localized success`);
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
done('story-page');
