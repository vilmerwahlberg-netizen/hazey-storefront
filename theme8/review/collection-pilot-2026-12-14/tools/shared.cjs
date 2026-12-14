'use strict';
const fs = require('node:fs'), path = require('node:path');
const {chromium,webkit} = require(require.resolve('playwright',{paths:[process.cwd()]}));
const root = process.cwd();
const out = process.env.HAZEY_AUDIT || (path.basename(__dirname)==='tools'?path.join(root,'scratchpad','collection-review'):path.resolve(__dirname,'..'));
const base='https://hazeyse.nyehandel.se';
const paths={home:'/',all:'/sv/categories/alla-produkter',vapes:'/sv/categories/alla-vapes',buds:'/sv/categories/blommor-buds',hub:'/sv/categories/magic-sauce',msbuds:'/sv/categories/ms-buds',p2:'/sv/products/vape-magic-sauce-magic-farmers-2ml',p5:'/sv/products/magic-sauce-50-5g',msvapes:'/sv/categories/ms-vapes',mscarts:'/sv/categories/ms-carts'};
const sizes={320:693,393:852,430:932,600:900,768:1024,1024:768,1180:820,1280:800,1440:1080,1512:982,1600:900,1728:1117,1800:1013,1920:1080,2560:1080,3440:1440};
const grid=':is(.hz8-series-results,.hz8-sh-shelves,.hz8-sf-variants,#category-products) .product-card';
function dir(p){fs.mkdirSync(p,{recursive:true});return p}
function save(f,data){dir(path.dirname(f));fs.writeFileSync(f,JSON.stringify(data,null,2)+'\n')}
function profile(w, engine='chromium', extra={}) {
  const mobile=w<768;
  return {viewport:{width:w,height:sizes[w]||1000},isMobile:mobile,hasTouch:mobile||w===768,deviceScaleFactor:1,locale:"sv-SE",
    ...(engine!=='webkit'?{userAgent:mobile?'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Mobile Safari/537.36':'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/128.0.0.0 Safari/537.36'}:{}),...extra};
}
function bundle(mode) {return mode==='base'?path.join(out,'original'):mode==='after'?path.join(root,'dist/theme8'):path.join(out,mode)}
const match=/^https:\/\/vilmerwahlberg-netizen\.github\.io\/hazey-storefront\/theme8\/(?:assets\/_built\/(?:build\.json|hazey-theme8-home\.(?:min\.js|css))|hazey-theme8\.(?:min\.js|css))(?:[?#].*)?$/;
async function setup(ctx,mode){
  let seen=[];
  if(mode==='live')return seen;
  const folder=bundle(mode);
  await ctx.route(match, async route=>{
    const f=new URL(route.request().url()).pathname.split('/theme8/')[1];
    if(!fs.existsSync(path.join(folder,f)))return route.abort('failed');
    seen.push(f);
    return route.fulfill({path:path.join(folder,f),headers:{'access-control-allow-origin':'*','cache-control':'no-store','timing-allow-origin':'*'}});
  });
  return seen;
}
async function ready(page,name,timeout=42000) {
  await page.waitForFunction(()=>window.__HZ8_DIAGNOSTICS__?.readyReason,null,{timeout});
  let sel=name==='home'?'.hz8-hero h1':name.startsWith('p')?'.hz8-pp__cta':name==='hub'?'.hz8-sh-shelves .product-card':name.startsWith('ms')?'.hz8-sf-variants .product-card':'.hz8-series-results .product-card';
  await page.locator(sel+':visible').first().waitFor({state:'visible',timeout:15000});
}
async function go(page,name,wait=700){
  const res=await page.goto(base+paths[name],{waitUntil:'domcontentloaded',timeout:60000});
  if(!res?.ok()) throw Error(name+' HTTP '+res?.status());
  await ready(page,name);
  const deny=page.locator('button.cc-secondary:visible,button:has-text("Neka alla"):visible').first();
  if(await deny.isVisible())await deny.click({timeout:2000}).catch(()=>{});
  await page.evaluate(()=>document.fonts.ready);
  await page.waitForTimeout(wait);
}
function monitor(p){
  const errors=[];
  p.on('pageerror', e=>errors.push(String(e.message).slice(0,200)));
  p.on('console', m=>{if(m.type()==='error'&&/Theme 8|HZ8/i.test(m.text())) errors.push(m.text().slice(0,200))});
  return errors;
}
module.exports={chromium,webkit,fs,path,root,out,base,paths,sizes,grid,dir,save,profile,bundle,setup,ready,go,monitor};
