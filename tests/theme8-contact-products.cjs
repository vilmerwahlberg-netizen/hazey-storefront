/* Kör efter npm run build:theme8. Bara publika sidor och lokal build.
   Ingen varukorg, inskickning, inloggning eller lagring av besök. */
"use strict";
const {chromium, webkit} = require("playwright");
const assert = require("node:assert/strict");
const path = require("node:path");
const base = "https://hazeyse.nyehandel.se";
const pages = "https://vilmerwahlberg-netizen.github.io/hazey-storefront/theme8/";
const bud = "/sv/products/cookies-cannabis-buds-cbd-cereal-milk-35-gram";
const cart = "/sv/products/cbd-510-cart-cookies-1ml/417";

async function check(browser, width) {
  const ctx = await browser.newContext({viewport:{width,height:width < 700 ? 852 : 1080},serviceWorkers:"block"});
  try {
    await ctx.route("**/*",r=>{
      const req=r.request(),url=new URL(req.url());
      const read=req.method()==="POST" && url.origin===base && /^\/frontend-api\/(product\/state|products\/filters)$/.test(url.pathname);
      if (!["GET","OPTIONS","HEAD"].includes(req.method()) && !read) return r.abort();
      if (url.origin===base && /\/(admin|cart|orders?|varukorg|checkout|kassa|payment|account|login|logout)\b/.test(url.pathname)) return r.abort();
      if (url.href.startsWith(pages)) {
        const name=url.pathname.slice(new URL(pages).pathname.length);
        if (/^(?:hazey-theme8\.(?:css|min\.js)|assets\/_built\/build.json)$/.test(name))
          return r.fulfill({path:path.resolve("dist/theme8",name),headers:{"access-control-allow-origin":"*"}});
      }
      return r.continue();
    });
    const page=await ctx.newPage(),errors=[];
    page.on("pageerror",err=>{if(!/approve-gdpr/.test(err.message))errors.push(err.message);}); // samtyckesanropet stoppas av testet
    const find=s=>page.locator(s);
    async function go(target) {
      await page.goto(base+target,{waitUntil:"domcontentloaded",timeout:45000});
      await page.waitForFunction(()=>window.__HZ8_DIAGNOSTICS__?.readyReason);
      const deny=find("button.cc-secondary:visible").first();
      if(await deny.isVisible())await deny.click();
    }
    await go("/sv/page/kontakt");
    const form=find(".hz8-cform");
    await form.locator("[name=topic]").selectOption({index:1});
    await form.locator("textarea").fill("Test ".repeat(120));
    await form.locator("[name=name]").focus();
    await page.keyboard.press("Tab");
    assert.equal(await page.evaluate(()=>document.activeElement.name),"email");
    const rects=await form.evaluate(el=>{
      const form=el.getBoundingClientRect();
      const fields=[...el.querySelectorAll("h2,label,select,input,textarea,button[type=submit]")]
        .filter(x=>x.offsetWidth).map(x=>x.getBoundingClientRect());
      return [fields.length,fields.every((r,i)=>r.left>=form.left-1 && r.right<=form.right+1 && (!i||r.top>=fields[i-1].bottom-1))];
    });
    assert(rects[0]>=10 && rects[1],"Kontaktfält överlappar eller sticker ut");
    for (const route of [bud,cart]) {
      await go(route);
      await find(".hz8-sorts__pick").first().waitFor();
      await find(".hz8-pcx-more__card").first().waitFor();
      await page.waitForFunction(()=>window.HZ8?.pdpProfile?.().loaded);
      assert.equal(await find("h1:visible").count(),1);
      /* Lagret är levande data: slutsåld vara visar Bevaka i stället för köpknappen. */
      const out=await page.evaluate(()=>document.documentElement.classList.contains("hz8-pp-soldout"));
      assert.equal(await find(".hz8-pp__cta:visible").count(),out?0:1);
      if(out)assert(await page.getByRole("button",{name:"Bevaka"}).first().isVisible());
      assert.equal(await find(".hz8-sorts:visible").count(),1);
      assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
      const names=await find(".hz8-dd__opt").evaluateAll(els=>els.map(e=>e.querySelector(".hz8-dd__name").firstChild.data.trim()));
      assert(names.length>=2);
      assert.deepEqual(await find(".hz8-sorts__name").allTextContents(),names);
      assert.equal(await find(".hz8-pp-theatre .thumb:visible").count(),names.length);
      const faq=find(".hz8-pcx-faq__item").first();
      await faq.locator("summary").first().focus();
      await page.keyboard.press("Enter");
      assert(await faq.evaluate(e=>e.open && /Cookies/.test(e.innerText)));
      if (route===bud) {
        const urls=s=>find(s).evaluateAll(els=>els.map(e=>e.pathname));
        const links=await urls("a.hz8-dd__opt");
        assert.equal(new Set(links).size,names.length);
        assert.deepEqual(await urls(".hz8-page-thumbs a"),links);
        assert.deepEqual(await urls(".hz8-sorts__pick"),links);
        assert.equal(await find(".hz8-dd__opt[aria-current]").evaluate(a=>a.pathname),bud);
        assert.doesNotMatch(await find(".hz8-sheet").textContent(),/Triple Scoop/);
        const other=find(".hz8-dd__opt:not([aria-current])").first(), target=await other.evaluate(a=>a.pathname);
        await find("#hz8-dd-btn").click();
        await other.click();
        await page.waitForURL(base+target);
        await find(".hz8-dd__opt[aria-current]").waitFor({state:"attached"});
        assert.equal(await find(".hz8-dd__opt[aria-current]").evaluate(a=>a.pathname),target);
        await page.goBack({waitUntil:"domcontentloaded"});
        await find(".hz8-dd__opt[aria-current]").waitFor({state:"attached"});
        assert.equal(new URL(page.url()).pathname,bud);
      } else {
        const chosen=find("#hz8-dd-btn .hz8-dd__name");
        const pick=find(".hz8-sorts__pick[aria-current]");
        await pick.waitFor();
        assert((await chosen.textContent()).endsWith(await pick.innerText()));
        assert.equal(await find(".hz8-sorts__pick[href]").count(),names.length);
        if(!out)await find(".hz8-pdp-compat").first().waitFor();
        // Testdata i den egna fliken, utan att skapa verklig historik.
        const mock=await page.evaluate(()=>{
          const rec=document.querySelector(".product-page-lists__recently-visited-products");
          if(!rec)return false;
          for(const href of [location.pathname,"/sv/products/test-a","/sv/products/test-a","/sv/products/test-b"]){
            const card=document.createElement("div");card.className="product-card";
            card.innerHTML='<a href="'+href+'"><span class="name">Test</span><img src="data:,"></a><span class="price">1 kr</span>';
            rec.appendChild(card);
          }
          return true;
        });
        if(mock){
          /* Den gemensamma mallen har bara en karusell; Senast besökta visas inte. */
          await page.waitForTimeout(500);
          assert.equal(await find(".product-page-lists__recently-visited-products:visible").count(),0);
          assert.equal(await find("#liknande h2").filter({hasText:"Senast besökta"}).count(),0);
          assert.equal(await find("#liknande").count(),1);
        }
      }
    }
    assert.deepEqual(errors,[]);
    console.log("OK",browser.browserType().name(),width);
  } finally {await ctx.close();}
}
(async()=>{
  for (const engine of [chromium,webkit]){
    const browser=await engine.launch();
    try {for(const w of engine===chromium?[1920,393]:[393])await check(browser,w);}
    finally {await browser.close();}
  }
})().catch(err=>{console.error(err);process.exitCode=1;});
