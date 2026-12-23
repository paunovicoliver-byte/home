// Throttled mobile Core Web Vitals on key German pages (first visit, cold cache).
// Network: 1.6 Mbps down, 750 kbps up, 150 ms RTT. CPU: 4x slowdown.
import { serve, launch, checker } from './lib/serve.mjs';

const PAGES = ['/de/', '/de/fenster/', '/de/arbeiten/holzfenster-nach-mass/', '/de/projekte/altes-familienhaus/', '/de/projekt-starten/'];
const LCP_MAX = 2500;
const CLS_MAX = 0.1;

const { base, close } = await serve(4391);
const browser = await launch();
const { ok, done } = checker();

for (const path of PAGES) {
  const context = await browser.newContext({ viewport: { width: 412, height: 823 }, deviceScaleFactor: 1.75, isMobile: true, hasTouch: true });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.setCacheDisabled', { cacheDisabled: true });
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: (1.6 * 1024 * 1024) / 8, uploadThroughput: (750 * 1024) / 8 });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await page.addInitScript(() => {
    window.__lcp = 0; window.__cls = 0;
    new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
  });
  await page.goto(base + path, { waitUntil: 'load', timeout: 60000 });
  await page.waitForTimeout(1500);
  const { lcp, cls } = await page.evaluate(() => ({ lcp: window.__lcp, cls: window.__cls }));
  console.log(`  ${path}  LCP ${Math.round(lcp)} ms  CLS ${cls.toFixed(3)}`);
  ok(lcp > 0 && lcp <= LCP_MAX, `${path} LCP ${Math.round(lcp)} ms ≤ ${LCP_MAX}`);
  ok(cls <= CLS_MAX, `${path} CLS ${cls.toFixed(3)} ≤ ${CLS_MAX}`);
  await context.close();
}

await browser.close();
close();
done('performance');
