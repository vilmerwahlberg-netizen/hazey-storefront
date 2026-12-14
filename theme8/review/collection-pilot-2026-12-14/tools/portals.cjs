'use strict';
// A synthetic storefront. No real catalogue, cookies, orders or network.
const assert = require('node:assert/strict');
const path = require('node:path');
const { chromium, webkit } = require('./shared.cjs');

async function fresh(browser, url, scripts) {
  const page = await browser.newPage({ serviceWorkers: 'block' });
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  page.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text()); });
  page.setDefaultTimeout(4000);
  await page.route('**/*', route => {
    if (!route.request().isNavigationRequest()) return route.abort();
    return route.fulfill({ contentType: 'text/html',
      body: '<!doctype html><meta charset="utf-8"><main id="store-main"></main>' });
  });
  await page.goto('https://shop.test' + url);
  await page.evaluate(() => {
    window.HZ8 = { register(name, fn) { this[name] = fn; } };
  });
  for (const script of ['02-shared', ...scripts]) {
    await page.addScriptTag({ path: path.resolve('theme8/js/' + script + '.js') });
  }
  return { page, errors };
}

async function search(browser) {
  const { page, errors } = await fresh(browser, '/sv/search?query=ett+ord', ['89-service']);
  await page.evaluate(() => {
    document.querySelector('main').innerHTML =
      '<div class="search-result__header"><p>4 st produkter hittades</p></div>' +
      '<div id="category-products"><div class="product-card"></div>' +
      '<div class="product-card hz8-retired-entry"></div>' +
      '<div class="product-card hz8-pack-card"></div><div class="product-card" hidden></div></div>' +
      '<div class="product-card"></div><a id="next" href="?query=ett+ord&page=2">Nästa</a>';
    window.HZ8.service.initSearch();
    window.HZ8.service.initSearch();
  });
  const lead = '.hz8-svc-mast__lead';
  assert.equal(await page.locator('h1').count(), 1);
  assert.equal(await page.locator(lead).innerText(), '1 produkt visas på den här sidan.');
  assert.equal(await page.locator('.search-result__header p').getAttribute('aria-hidden'), 'true');
  await page.evaluate(() => {
    const grid = document.getElementById('category-products');
    grid.innerHTML = '<div class="product-card"></div>'.repeat(2);
  });
  await page.waitForFunction(s => document.querySelector(s).innerText === '2 produkter visas på den här sidan.', lead);
  await page.evaluate(() => {
    const grid = document.getElementById('category-products');
    grid.insertAdjacentHTML('beforeend', grid.innerHTML);
  });
  await page.waitForFunction(s => document.querySelector(s).innerText === '4 produkter hittades.', lead);
  assert.equal(await page.locator('#next').getAttribute('href'), '?query=ett+ord&page=2');
  await page.locator('.hz8-sform__clear').click();
  assert.equal(await page.locator('#hz8-sform-q').inputValue(), '');
  assert.equal(await page.evaluate(() => document.activeElement.id), 'hz8-sform-q');
  assert.deepEqual(errors, []);
  await page.close();
}

async function shop(browser) {
  const { page, errors } = await fresh(browser, '/sv/page/butik', ['07-product-rail', '87-shop']);
  await page.evaluate(() => {
    const h = window.HZ8;
    window.reads = [];
    h.icon = () => '';
    h.catalog = {
      build: () => ({
        formats: [{ key: 'one', label: 'One', href: '/sv/categories/one' }],
        all: { label: 'All', href: '/sv/categories/all' },
        series: [
          { name: 'Empty', routes: {}, hub: '/sv/categories/empty' },
          { name: 'Retry', routes: {}, hub: '/sv/categories/retry' }
        ]
      }),
      formatByKey: () => null
    };
    h.productRail = opts => {
      const rail = document.createElement('section');
      rail.id = opts.id;
      h.fetchPage(opts.source, h.categoryCards).then(cards => { rail.textContent = cards.length; });
      return rail;
    };
    window.fetch = async href => {
      const url = new URL(href);
      window.reads.push(url.pathname + url.search);
      const name = url.pathname.split('/').pop();
      if (name === 'retry' && url.search) throw Error('sorted fetch failed');
      const count = name === 'empty' ? 0 : 1;
      const body = name === 'vara-bastsaljare' ? '<div data-nh-source="/sv/categories/all"></div>'
        : '<p id="products_count">' + count + '</p><div id="category-products">' +
          (count ? '<div class="product-card">Test</div>' : '') + '</div>';
      return { ok: true, text: async () => body };
    };
    h['shop-portal']({ page: 'page' });
  });
  await page.waitForFunction(() => document.querySelector('#hz8-shop-popular')?.textContent === '1' &&
    document.querySelector('.hz8-shop__stile .hz8-shop__scount')?.textContent.startsWith('1'));
  const reads = await page.evaluate(() => window.reads);
  assert.equal(reads[0], '/sv/page/vara-bastsaljare');
  assert.equal(reads[1], '/sv/categories/all?sort=popular');
  for (const name of ['all', 'one', 'empty', 'retry']) {
    assert.equal(reads.filter(r => r === '/sv/categories/' + name + '?sort=popular').length, 1);
  }
  assert.equal(reads.filter(r => r === '/sv/categories/retry').length, 1);
  assert.equal(await page.locator('#hz8-shop-popular').getAttribute('data-hz8-defer'), '');
  assert.deepEqual(await page.locator('.hz8-shop__flabel').allTextContents(), ['One', 'All']);
  assert.deepEqual(await page.locator('.hz8-shop__sname').allTextContents(), ['Retry']);
  assert.deepEqual(errors, []);
  await page.close();
}
(async () => {
  for (const engine of [chromium, webkit]) {
    const browser = await engine.launch();
    try {
      await search(browser);
      await shop(browser);
      console.log('PASS', engine.name(), 'search counts, page links, shop priority, empty categories and fallback');
    } finally { await browser.close(); }
  }
})().catch(err => { console.error(err); process.exitCode = 1; });
