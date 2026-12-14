'use strict';
// Run from the repo root after build:theme8. Public read-only data, isolated
// profile, no dependency on the operator's cookies or local review files.
const assert = require('node:assert/strict');
const { chromium, webkit, go, paths, setup, profile, monitor } = require('./shared.cjs');
paths.carts = '/sv/categories/alla-cartridges';

async function check(browser, engine, width, key) {
  const ctx = await browser.newContext(profile(width, engine, {
    serviceWorkers: 'block', reducedMotion: width < 768 ? 'reduce' : 'no-preference'
  }));
  try {
    const seen = await setup(ctx, 'after');
    const page = await ctx.newPage();
    const errors = monitor(page);
    page.setDefaultTimeout(12000);
    await go(page, key);
    assert.ok(seen.length >= 3, 'Local build was not loaded');
    assert.equal(await page.locator('h1:visible').count(), 1);
    assert.equal(await page.locator('.hz8-pdecor__seal,.hz8-sh-decor__seal,.hz8-sf-seal').count(), 0);
    const guide = page.locator('.hz8-cat-guide');
    assert.deepEqual(await guide.locator('a').evaluateAll(as => as.map(a => a.pathname)),
      ['/sv/page/faq', '/sv/page/kontakt']);
    assert.equal(await guide.locator('img').getAttribute('loading'), 'lazy');

    if (key === 'carts') {
      const grid = '.hz8-series-results .product-card';
      const cards = () => page.locator(grid).evaluateAll(els => els.map(e => e.querySelector('a').pathname).sort());
      const initial = await cards();
      const cbd = initial.filter(href => href.includes('cbd-510-cart'));
      assert.ok(cbd.length > 0 && initial.length > cbd.length);
      const select = async (label, expected) => {
        await page.locator('.hz8-pfam__tab[data-fam="' + label + '"]').first().click();
        await page.waitForFunction(([s,n]) => document.querySelectorAll(s).length === n, [grid,expected.length]);
        assert.deepEqual(await cards(), expected);
      };
      await select('CBD', cbd);
      assert.equal(new URL(page.url()).searchParams.get('serie'), 'cbd');
      await select('', initial);
    }

    if (key === 'hub') {
      const btn = page.locator('.hz8-sh-more__btn').first();
      await btn.focus();
      await page.keyboard.press('Enter');
      await page.locator('.hz8-sh-more.is-open .product-card a[href*="d10"]').first().waitFor();
      await btn.focus();
      await page.keyboard.press('Space');
      assert.equal(await btn.getAttribute('aria-expanded'), 'false');
    }
    const items = page.locator('.hz8-xd .hz8-sf-serie');
    await items.first().waitFor();
    for (const link of await items.all()) {
      await link.scrollIntoViewIfNeeded();
      // WebKit can cancel an explicit decode while a lazy image is
      // entering view. Verify the actual rendered resource instead.
      const photo = await link.locator('img').elementHandle();
      await page.waitForFunction(img => img.complete && img.naturalWidth > 0, photo, { timeout: 12000 });
      assert.ok(await link.evaluate(a => {
        const arrow = a.querySelector('svg').getBoundingClientRect();
        const label = a.querySelector('.hz8-sf-serie__text').getBoundingClientRect();
        return !arrow.width || arrow.left >= label.right - 1;
      }), 'The arrow overlaps the label');
    }
    const article = page.locator('.hz8-book');
    if (key === 'vapes' || key === 'carts') {
      const summaries = article.locator('summary');
      await summaries.first().focus();
      await page.keyboard.press('Enter');
      assert.equal(await article.locator('[open]').count(), 1);
      const expand = article.locator('.hz8-book__toggle');
      await expand.click();
      assert.equal(await article.locator('[open]').count(), await summaries.count());
      assert.doesNotMatch(await article.innerText(), /\[\/?caption/);
      assert.equal(await article.locator('.editor-content > :not(.hz8-book__list,.hz8-book__intro)').count(), 0);
      assert.equal(await article.evaluate(el => Array.from(el.querySelector('.editor-content').childNodes)
        .some(n => n.nodeType === 3 && n.data.trim())), false);
      await expand.click();
      assert.equal(await article.locator('[open]').count(), 0);
    }
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);
    assert.deepEqual(errors, []);
    console.log('PASS', engine, width, key);
  } finally { await ctx.close(); }
}

(async () => {
  for (const engine of (process.argv[2] || 'chromium,webkit').split(',')) {
    const browser = await ({ chromium, webkit })[engine].launch();
    try {
      for (const width of [1440, 393]) {
        for (const key of ['vapes', 'hub', 'msbuds', 'carts']) await check(browser, engine, width, key);
      }
    } finally { await browser.close(); }
  }
})().catch(err => { console.error(err); process.exitCode = 1; });
