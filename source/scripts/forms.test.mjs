// Forms and system pages (Task 6): start, contact, privacy, imprint, thank-you, 404.
import { serve, launch, checker, noConsent } from './lib/serve.mjs';

const srv = await serve(4505);
const b = await launch();
const { ok, done } = checker();
const P = {
  en: ['start-a-project', 'contact', 'privacy', 'imprint', 'thank-you', '404'],
  de: ['projekt-starten', 'kontakt', 'datenschutz', 'impressum', 'danke', '404'],
  sr: ['pokrenite-projekat', 'kontakt', 'privatnost', 'impresum', 'hvala', '404'],
};
for (const [lang, slugs] of Object.entries(P)) {
  for (const slug of slugs) {
    const url = `${srv.base}/${lang}/${slug}/`;
    const ctx = await b.newContext({ viewport: { width: 1280, height: 860 } });
    await ctx.addInitScript(noConsent);
    const p = await ctx.newPage();
    await p.goto(url, { waitUntil: 'load' });
    const d = await p.evaluate(() => ({
      h1: document.querySelectorAll('h1').length,
      caps: [...document.querySelectorAll('main *')].filter((e) => getComputedStyle(e).textTransform === 'uppercase' && e.textContent.trim()).length,
    }));
    ok(d.h1 === 1, `${lang}/${slug}: one h1`);
    ok(d.caps === 0, `${lang}/${slug}: no all-caps labels (${d.caps})`);
    const fields = p.locator('form[data-enquiry] .input, form[data-enquiry] .select, form[data-enquiry] .textarea');
    const count = await fields.count();
    if (count) {
      const small = await fields.evaluateAll((els) => els.filter((e) => e.getBoundingClientRect().height < 44).length);
      ok(small === 0, `${lang}/${slug}: every field at least 44px tall (${small} smaller)`);
      let noRing = 0;
      for (let i = 0; i < count; i++) {
        await fields.nth(i).focus();
        await p.keyboard.press('Shift+Tab'); await p.keyboard.press('Tab'); // keyboard focus → :focus-visible
        const ring = await fields.nth(i).evaluate((e) => { const s = getComputedStyle(e); return (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2) || /0px 0px 0px [2-9]/.test(s.boxShadow); });
        if (!ring) noRing++;
      }
      ok(noRing === 0, `${lang}/${slug}: visible focus ring on every field (${noRing} without)`);
      const misaligned = await p.evaluate(() => [...document.querySelectorAll('form[data-enquiry] .field-row')].filter((row) => {
        const tops = [...row.children].map((f) => Math.round(f.getBoundingClientRect().top));
        return tops.length > 1 && Math.max(...tops) - Math.min(...tops) > 1;
      }).length);
      ok(misaligned === 0, `${lang}/${slug}: side-by-side fields start at the same height (${misaligned} rows off)`);
    }
    await ctx.close();
    const n = await b.newContext({ viewport: { width: 320, height: 700 } });
    await n.addInitScript(noConsent);
    const q = await n.newPage();
    await q.goto(url, { waitUntil: 'load' });
    const [sw, iw] = await q.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
    ok(sw <= iw, `${lang}/${slug}: no horizontal scroll at 320px (${sw})`);
    await n.close();
  }
}
await b.close(); srv.close();
done('forms-page');
