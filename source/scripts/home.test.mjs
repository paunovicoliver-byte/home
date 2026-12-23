// Homepage structure and behaviour (Task 3).
import { serve, launch, checker, noConsent } from './lib/serve.mjs';

const srv = await serve(4502);
const b = await launch();
const { ok, done } = checker();
const order = ['.hero', '.cats', '.windows-feature', '.project-strip', '.cta-band'];

for (const lang of ['en', 'de', 'sr']) {
  const url = `${srv.base}/${lang}/`;
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  await ctx.addInitScript(noConsent);
  const p = await ctx.newPage();
  await p.goto(url, { waitUntil: 'load' });

  const pos = await p.evaluate((sel) => sel.map((s) => { const el = document.querySelector(s); return el ? el.getBoundingClientRect().top + scrollY : -1; }), order);
  ok(pos.every((v) => v >= 0) && pos.every((v, i) => i === 0 || v > pos[i - 1]), `${lang}: sections in order hero → categories → windows → projects → closing (${pos.map(Math.round).join(', ')})`);

  const img = p.locator('.hero img').first();
  ok((await img.getAttribute('loading')) === 'eager' && (await img.getAttribute('fetchpriority')) === 'high', `${lang}: hero image eager + high priority`);
  ok((await p.locator('.hero .hero__bars').count()) === 1, `${lang}: hero has glazing bars`);

  const strip = p.locator('.project-strip [data-strip]');
  const sizes = await strip.evaluate((el) => [el.scrollWidth, el.clientWidth]).catch(() => [0, 0]);
  ok(sizes[0] > sizes[1], `${lang}: project strip scrolls sideways (${sizes.join(' > ')})`);
  ok((await strip.getAttribute('tabindex').catch(() => null)) === '0', `${lang}: project strip is keyboard-focusable`);
  if (sizes[0] > sizes[1]) {
    await strip.focus();
    await p.keyboard.press('ArrowRight');
    await p.waitForTimeout(600);
    ok((await strip.evaluate((el) => el.scrollLeft)) > 0, `${lang}: ArrowRight scrolls the strip`);
    await strip.scrollIntoViewIfNeeded();
    const y0 = await p.evaluate(() => scrollY);
    const box = await strip.boundingBox();
    await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
    await p.mouse.wheel(0, 400);
    await p.waitForTimeout(400);
    ok((await p.evaluate(() => scrollY)) > y0, `${lang}: vertical wheel over the strip still scrolls the page`);
  }
  await ctx.close();

  const narrow = await b.newContext({ viewport: { width: 320, height: 700 } });
  await narrow.addInitScript(noConsent);
  const q = await narrow.newPage();
  await q.goto(url, { waitUntil: 'load' });
  const [sw, iw] = await q.evaluate(() => [document.documentElement.scrollWidth, innerWidth]);
  ok(sw <= iw, `${lang}: no horizontal scroll at 320px (${sw} ≤ ${iw})`);
  await narrow.close();
}

const rm = await b.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' });
await rm.addInitScript(noConsent);
const r = await rm.newPage();
await r.goto(`${srv.base}/en/`, { waitUntil: 'load' });
const anim = await r.evaluate(() => [...document.querySelectorAll('.hero__bars, .hero__bars *')].filter((e) => getComputedStyle(e).animationName !== 'none').length);
ok(anim === 0, `reduced motion: glazing bars do not animate (${anim})`);

await b.close(); srv.close();
done('homepage');
