'use strict';
// Run from repository root. Every request is fulfilled inside the test.
const {chromium,webkit} = require(require.resolve('playwright',{paths:[process.cwd()]}));
const assert = require('node:assert/strict');
const path = require('node:path');
async function check(engine) {
  const b = await engine.launch();
  try {
    const p = await b.newPage();
    const images = [], errors = [];
    p.on('pageerror', e => errors.push(e.message));
    await p.route('**/*', route => {
      if (route.request().isNavigationRequest()) return route.fulfill({
        contentType:'text/html',body:'<!doctype html><meta charset="utf-8"><main id="store-main"></main>'});
      images.push(new URL(route.request().url()).pathname);
      return route.fulfill({ contentType:'image/svg+xml',body:'<svg xmlns="http://www.w3.org/2000/svg" width="60" height="60"></svg>' });
    });
    await p.goto('https://shop.test/index');
    await p.evaluate(() => {
      window.HZ8 = { register(key, fn) { this[key]=fn; } };
    });
    for (const file of ['02-shared','03-product-card','04-variant-cards','07-product-rail']) {
      await p.addScriptTag({path:path.resolve('theme8/js/'+file+'.js')});
    }
    await p.evaluate(async () => {
      const h=window.HZ8, main=document.querySelector('main');
      function test(value,why) { if (!value) throw Error(why); }
      let parses=0, fetched=0;
      const parse=DOMParser.prototype.parseFromString;
      DOMParser.prototype.parseFromString=function(...args) {parses++; return parse.apply(this,args);};
      const markup='<h1>Test</h1><p id="products_count">1 produkt</p><div id="category-products"><div class="product-card"><span class="name">En</span></div></div>';
      window.fetch = async url => {
        if (url.includes('retry') && !window.retried) { window.retried=true; throw Error('temporary'); }
        fetched++;
        return {ok:true,text:async()=>markup};
      };
      const a='/sv/categories/test?order=1';
      const [info,all,filtered] = await Promise.all([h.fetchPage(a,h.categoryInfo), h.fetchPage(location.origin+a,h.categoryPageCards), h.fetchPage(a,h.categoryCards)]);
      test(info.count===1 && all.length===1 && filtered.length===1 && fetched===1 && parses===1,'shared read must fetch and parse once');
      let text = await h.fetchPage(a,{key:'mutable',run:d=>{d.querySelector('h1').remove(); return d.body.textContent;}});
      test(!text.includes('Test') && parses===2 && fetched===1,'independent extractor');
      await h.fetchPage(a+'2',h.categoryInfo);
      test(fetched===2 && parses===3,'query separation');
      let failures=await Promise.allSettled([h.fetchPage('/retry',h.categoryInfo),h.fetchPage('/retry',h.categoryCards)]);
      test(failures.every(x=>x.status==='rejected'),'propagate failures');
      test((await h.fetchPage('/retry',h.categoryCards)).length===1 && fetched===3,'retry on next read');
      DOMParser.prototype.parseFromString=parse;

      main.innerHTML='<a href="/sv/categories/thca-b">Bort</a>';
      h['retired-assortment']({page:'category'});
      const hidden=node=>node.classList.contains('hz8-retired-entry');
      const a1=main.firstChild;
      test(hidden(a1),'existing retired link');
      a1.removeAttribute('href'); await Promise.resolve();
      test(!hidden(a1),'cleared href');
      let wrap=document.createElement('section');
      wrap.innerHTML='<div><a href="/sv/categories/thca-b">Länk</a><div class="product-card"><a href="/sv/products/current"><span class="name">THCA-B</span></a></div></div>';
      main.append(wrap); await Promise.resolve();
      const card=wrap.querySelector('.product-card'), name=card.querySelector('.name');
      test(hidden(card) && hidden(wrap.querySelector('a')),'new subtree');
      name.firstChild.nodeValue='Aktiv'; await Promise.resolve();
      test(!hidden(card),'changed character data');
      name.textContent='THCaB'; await Promise.resolve();
      test(hidden(card),'replaced text');
      name.textContent='Aktiv'; card.firstChild.href='/sv/products/thca-b-series'; await Promise.resolve();
      test(hidden(card),'changed link');
      card.firstChild.href='/sv/products/active'; await Promise.resolve();
      test(!hidden(card),'restored product route');
      wrap.remove(); main.replaceChildren();

      const base = '<div id="duplicate" class="product-card"><a class="product-card__image" href="/sv/products/test"><img src="/discard.svg"></a><div class="details-wrapper"><span class="brand">M</span><span class="name">Test</span><span class="has-variants"></span><span class="price"><ins>10 kr</ins></span></div></div>';
      h.packageTable={1:{packs:[{qty:3,route:'/sv/products/pack'}]}};
      const items=[{html:base},{html:base.replace('/test','/pack')}];
      h.productState=async () => ({name:'Test',option:'Strain',variantList:[
        {id:3,name:'Tre',format:'buds',orderable:false,image:'/three.svg'},
        {id:1,name:'Ett',format:'buds',orderable:true,image:'/one.svg'},
        {id:2,name:'Två',format:'hasch',orderable:true,image:'/two.svg'}
      ]});
      const v=h.variantCards;
      for(const [opts,n] of [[{},3],[{inStockOnly:true},2],[{format:'hasch'},1],[{format:'buds'},2],[{format:'buds',inStockOnly:true},1]]) {
        const count=await v.count(items,opts), expanded=await v.expand(items,opts);
        test(count===n && count===expanded.length,'matching counts and formats '+JSON.stringify(opts));
      }
      const variants=await v.expand(items,{format:'buds'});
      test(variants.map(c=>c.variant.id).join(',')==='1,3','order and exclusions');
      const plain = {html:base.replace('has-variants','single')};
      h.productState=async()=>{throw Error('offline')};
      test(await v.count([items[0],plain])===2 && (await v.expand([items[0],plain])).length===2,'fallback');
      const f=h.cardContent(variants[0].html,true);
      test(!f.querySelector('[id]') && f.querySelector('img').getAttribute('loading')==='lazy','prepare card');
      const old=h.cardContent(variants[1].html,true);
      h.enhanceCards(old);
      test(!old.querySelector('.hz8-card-pill') && !!old.querySelector('.hz8-psold'),'sold out');
      h.enhanceCards(f); h.enhanceCards(f);
      test(f.querySelectorAll('.hz8-card-pill').length===1,'idempotent control');
      const calls=[]; h.addVariant=async id=>calls.push(id);
      f.querySelector('button').click(); f.querySelector('button').click();
      test(calls.join(',')==='1','deduplicate clicks, correct variant');
      window.readyFragment=f;
    });
    await p.waitForTimeout(120);
    assert.deepEqual(images,[], 'no images from discarded HTML');
    await p.evaluate(()=>document.querySelector('main').append(window.readyFragment));
    await p.waitForFunction(()=>document.querySelector('img')?.naturalWidth>0);
    assert.deepEqual(images,['/one.svg']);
    assert.deepEqual(errors,[]);
    console.log('PASS',engine.name(),'category reads, errors, changed links, filters, counts, order, stock, click target, image activation');
  } finally {await b.close();}
}
(async()=>{for(const engine of [chromium,webkit]) await check(engine);})().catch(err=>{console.error(err);process.exitCode=1;});
