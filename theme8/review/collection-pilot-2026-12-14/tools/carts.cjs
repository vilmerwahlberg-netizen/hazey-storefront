'use strict';
// Read-only browser smoke test on the Nyehandel test store. No purchases.
const assert = require('node:assert/strict');
const { chromium, webkit, paths, profile, setup, go, monitor } = require('./shared.cjs');
const [mode = 'after', engines = 'chromium,webkit'] = process.argv.slice(2);
paths.carts = '/sv/categories/alla-cartridges';

async function check(browser, engine, width) {
  const ctx = await browser.newContext(profile(width, engine, {serviceWorkers:'block'}));
  try {
    await setup(ctx, mode);
    const page = await ctx.newPage();
    const errors = monitor(page);
    page.setDefaultTimeout(7500);
    await go(page, 'carts');
    const q = s => page.locator(s).first();
    const click = s => q(s).click();
    const cards = '.hz8-series-results .product-card';
    const hrefs = () => page.locator(cards).evaluateAll(rows => rows.map(e => e.querySelector('a[href]')?.pathname).sort());
    assert.equal(await page.locator('h1:visible').count(), 1);
    assert.equal(await q('h1:visible').innerText(), 'Alla Carts');
    const initial = await hrefs();
    assert.ok(initial.length && initial.every(x => x && x.startsWith('/sv/products/')));
    const links = await page.locator('.hz8-xd--format a').evaluateAll(as => as.map(a => a.pathname));
    for (const slug of ['pennor','alla-liquids','alla-vapes']) assert.ok(links.includes('/sv/categories/'+slug), slug);
    const guide = '.hz8-pguide__cta';
    await q(guide).focus();
    await page.keyboard.press('Enter');
    await q('.hz8-psheet--quiz .hz8-pquiz__opt:visible').waitFor();
    await page.keyboard.press('Escape');
    await page.waitForFunction(s => document.activeElement === document.querySelector(s), guide);
    const tab = '.hz8-pfam__tab[data-fam="Magic Sauce"]';
    await click(tab);
    await page.waitForFunction(s => document.querySelector(s)?.getAttribute('aria-pressed') === 'true', tab);
    await page.waitForFunction(s => {
      const rows = [...document.querySelectorAll(s)];
      return rows.length && rows.every(e => e.querySelector('a[href]')?.pathname.includes('magic-sauce'));
    }, cards);
    await click('.hz8-pfam__tab[data-fam=""]');
    await page.waitForFunction(([s,n]) => document.querySelectorAll(s).length === n,[cards,initial.length]);
    assert.deepEqual(await hrefs(), initial);
    if (width >= 768) {
      const stock = '.hz8-ptool [data-pt=stock]';
      for (const value of ['true','false']) {
        await click(stock);
        await page.waitForFunction(([s,v]) => document.querySelector(s)?.getAttribute('aria-checked') === v,[stock,value]);
      }
      await click('.hz8-ptool [data-pt=sort]:visible');
    } else {
      await click('[data-pt=sheet]:visible');
      const sort = '#hz8-pfilter [aria-controls="hz8-pacc-sort"]';
      if (await q(sort).getAttribute('aria-expanded') !== 'true') await click(sort);
    }
    await click('.hz8-psort[data-native="Lägsta pris"]:visible');
    await page.waitForURL(u => u.searchParams.get('sort') === 'price_low');
    await page.waitForFunction(([s,n]) => document.querySelectorAll(s).length === n,[cards,initial.length]);
    assert.deepEqual(await hrefs(), initial);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth),0);
    assert.deepEqual(errors,[]);
    console.log('PASS',mode,engine,width,initial.length,'links, guide, series, filters, sort');
  } finally { await ctx.close(); }
}

(async () => {
  for (const engine of engines.split(',')) {
    const browser = await ({chromium,webkit})[engine].launch();
    try {
      for (const width of [1440,393]) {
        try { await check(browser,engine,width); }
        catch (err) { console.error(engine,width,err); process.exitCode = 1; }
      }
    } finally { await browser.close(); }
  }
})().catch(err => { console.error(err); process.exitCode = 1; });
