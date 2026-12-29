/* Fristående test av kampanjvyn och tillvalet. Ingen extern trafik. */
"use strict";
const assert = require("node:assert/strict");
const { chromium } = require("playwright");
const path = require("node:path");
(async () => {
  const b = await chromium.launch();
  try {
    const p = await b.newPage();
    p.setDefaultTimeout(4000);
    await p.route("**/*",route=>route.request().isNavigationRequest()
      ? route.fulfill({ contentType:"text/html", body:'<main><div class="template-components__html-editor"><div class="nh-bs-hero"><h1>Kampanjer</h1></div><div data-nh-filter="discounted" data-nh-source="/sv/categories/alla-produkter"></div><time data-hz8-offer="/sv/products/a"></time></div></main><div id="st">Produkt</div>' })
      : route.abort());
    await p.goto("https://store.invalid/sv/page/kampanjer");
    await p.clock.install();
    await p.evaluate(()=>{
      document.querySelector("time").dateTime = new Date(Date.now()+30000).toISOString();
      const card = name=>({html:'<a href="/sv/products/'+name+'"><img src="/a.png"><span class="name">'+name+' 5g</span><span class="price"><ins>100 kr</ins><del>120 kr</del></span></a>'});
      window.HZ8 = {
        packageTable:{1:{home:"/sv/products/a",packs:[{qty:3,verified:true,display:"upsell",packageId:2},{qty:5,verified:true,display:"upsell",packageId:3}]}},
        cardContent:html=>{const el=document.createElement("div");el.innerHTML=html;return el;},
        fetchPage:async()=>[card("a"),card("b"),card("c"),card("a")],
        productState:async route=>({variantList:[],inStock:!route.endsWith("c"),unitPrice:"100 kr"}),
        countLabel:n=>n+" produkter",variantOrderable:v=>v.ok,link:v=>v,esc:String,apiHeaders:()=>({}),mountOffersNewsletter:()=>false
      };
      window.fetch=async (url,opts)=>{
        const id=JSON.parse(opts.body).product_id;
        return {ok:true,json:async()=>({product:{id,is_package:id!==1,variants:[{ok:true,price:{formatted_price:[0,100,270,500][id]+" kr"}}]}})};
      };
    });
    for(const part of ["88g-offers","85g-product-pairing"])await p.addScriptTag({path:path.resolve("theme8/js/"+part+".js")});
    await p.evaluate(()=>HZ8.mountOffers(document.querySelector("main")));
    await p.locator(".hz8-of-stock:not([aria-busy])").waitFor();
    assert.equal(await p.locator("[data-deals] article").count(),2);
    assert.equal(await p.locator(".hz8-of-time").count(),1);
    assert.equal(await p.locator("#mangdrabatt article a").getAttribute("href"),"/sv/products/a?hz8-pack=3");
    assert.equal(await p.locator(".hz8-of-tools [value='5']").count(),0);
    assert(await p.locator("#nyhetsbrev").isHidden());
    await p.clock.fastForward(31000);
    assert.equal(await p.locator("[data-deals] article").count(),1);
    assert.equal(await p.locator(".hz8-of-time").count(),0);
    assert.equal(await p.locator("#mangdrabatt article").count(),1);
    await p.evaluate(()=>{
      window.IntersectionObserver=undefined;
      HZ8.isCbdBud=()=>true;
      HZ8.productState=async route=>({isPackage:false,variantId:12,variants:1,buyable:route.endsWith("b"),unitPrice:"100 kr",name:"B"});
      HZ8.addVariant=async()=>{throw {status:406};};
      HZ8.pdpPairing(document.querySelector("#st"),278,"Produkt",{budPairing:true});
    });
    assert.equal(await p.locator(".hz8-pair-item").getAttribute("href"),"/sv/products/b");
    await p.locator(".hz8-pair button").click();
    assert(await p.locator(".hz8-pair button").isDisabled());
    assert.match(await p.locator(".hz8-pair [role=status]").innerText(),/ändrats/);
    console.log("OK · rea, utgångstid, paket, lager och tillval");
  } finally { await b.close(); }
})().catch(err=>{console.error(err);process.exitCode=1;});
