/* Kör efter npm run build:theme8. Bara publika läsningar. Butikens
   produktlista används som facit, den lokala koden laddas i webbläsaren.
   Ingen inloggning, betalning, varukorg eller ändring av katalogen. */
"use strict";
const {chromium,webkit} = require("playwright");
const assert = require("node:assert/strict");
const path = require("node:path");
const base = "https://hazeyse.nyehandel.se";
const pages = "https://vilmerwahlberg-netizen.github.io/hazey-storefront/theme8/";
const route = "/sv/brand/magic-farmers";
const out = path.resolve("dist/theme8");
async function test(browser, width, target, failPage) {
  const ctx=await browser.newContext({viewport:{width,height:width<700?852:1080},serviceWorkers:"block"});
  try {
    await ctx.route("**/*",r=>{
      const req=r.request(),url=new URL(req.url());
      if (!["GET","OPTIONS","HEAD"].includes(req.method()) &&
          !(req.method()==="POST" && url.origin===base && /^\/frontend-api\/(product\/state|products\/filters)$/.test(url.pathname))) return r.abort();
      if (failPage && url.pathname===route && url.searchParams.get("page")==="2") return r.abort();
      if (url.href.startsWith(pages)) {
        const name=url.pathname.slice(new URL(pages).pathname.length);
        if(/^(?:hazey-theme8\.(?:css|min\.js)|assets\/(?:_built|coastal-guide)\/[\w.-]+)$/.test(name)){
          return r.fulfill({path:path.join(out,name),headers:{"access-control-allow-origin":"*"}});
        }
      }
      return r.continue();
    });
    const page=await ctx.newPage();
    await page.goto(base+target,{waitUntil:"domcontentloaded"});
    await page.waitForFunction(()=>window.__HZ8_DIAGNOSTICS__?.readyReason);
    const deny=page.locator("button.cc-secondary:visible").first();
    if(await deny.isVisible())await deny.click();
    const cards=page.locator(".hz8-inv-grid .product-card");
    if (failPage) {
      await page.locator("#category-products .product-card").first().waitFor();
      assert(await page.locator(".pagination a").count()>0);
      assert.equal(await cards.count(),0);
      return;
    }
    await cards.first().waitFor();
    assert.equal(await page.locator("h1").count(),1);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    const total=await cards.count();
    assert(total>0);
    const filters=page.locator(".hz8-inv-open");
    if(target===route) {
      assert(await page.locator(".hz8-label-series a").evaluateAll(links=>{
        const [a,b]=links.map(e=>e.getBoundingClientRect());
        return a.right<=b.left+1||a.bottom<=b.top+1;
      }));
      const expected=await page.evaluate(async route=>{
        const all=await window.HZ8.categoryInventory.load(route);
        return window.HZ8.variantCards.count(all);
      },route);
      assert.equal(total,expected);
      await filters.click();
      const dlg=page.locator(".hz8-inv-dialog");
      await dlg.locator('input[value="D10"]').check();
      await dlg.locator('input[value="vapes"]').check();
      await dlg.locator('[type="submit"]').click();
      const titles=await cards.locator(".name").evaluateAll(l=>l.map(n=>n.dataset.hz8Product||n.textContent));
      assert(titles.length>0&&titles.every(t=>/D10/i.test(t)));
      await page.goBack();
      assert.equal(await cards.count(),total);
    } else {
      const guide=page.locator(".hz8-subject-guide");
      await guide.locator(".hz8-field-read summary").click();
      const explanations=new Set();
      for(const name of ["CBD","CBN","CBG","THC-V"]) {
        await guide.getByRole("button",{name,exact:true}).click();
        assert((await guide.locator("h2").innerText()).includes(name));
        const more=guide.locator(".hz8-field-read[open]");
        const text=await more.locator("p").first().innerText();
        assert(text.length>90);
        explanations.add(text);
        assert.match(await more.locator("a").first().getAttribute("href"),/^https:/);
        if(width<600)assert(await guide.evaluate(g=>g.querySelector(".hz8-field-copy > div > p").getBoundingClientRect().width<g.clientWidth*.62));
      }
      assert.equal(explanations.size,4);
      assert.equal(await cards.count(),total);
      await page.locator(".hz8-inv-rail").getByRole("button",{name:"Carts",exact:true}).click();
      assert(await cards.count()>0 && await cards.count()<total);
    }
    await filters.click();
    await page.keyboard.press("Escape");
    assert(await filters.evaluate(e=>document.activeElement===e));
  } finally {await ctx.close();}
}
(async ()=>{
  for(const type of [chromium,webkit]){
    const browser=await type.launch();
    try {
      for(const size of type===chromium?[393,768,1440,1920]:[393]){
        for(const target of [route,"/sv/categories/cbd"])await test(browser,size,target,false);
      }
      if(type===chromium) await test(browser,393,route,true);
    } finally {await browser.close();}
  }
  console.log("OK · varumärken och CBD");
})().catch(err=>{console.error(err);process.exitCode=1;});
