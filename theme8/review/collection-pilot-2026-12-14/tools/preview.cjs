'use strict';
/* En tom, tillfällig profil läser publika sidor. Bara temats filer hämtas
   från datorn. Blockera skrivningar och styr bort från köpresan. */
const {chromium,setup,base,paths,fs,path,bundle,ready}=require('./shared.cjs');
const check=process.argv.includes('--check');
const mode=process.argv.includes('--base')?'base':'after';
const origin=new URL(base).origin;
(async()=>{
 const folder=bundle(mode);
 const version=JSON.parse(fs.readFileSync(path.join(folder,'build.json'),'utf8')).v;
 for(const f of ['hazey-theme8.min.js','hazey-theme8.css','assets/_built/build.json'])fs.accessSync(path.join(folder,f));
 const b=await chromium.launch({headless:check});
 try{
  const c=await b.newContext({locale:'sv-SE',viewport:check?{width:1440,height:900}:null,acceptDownloads:false,serviceWorkers:'block'});
  await c.route('**/*',route=>{
    const r=route.request(),u=new URL(r.url());
    const stateRead=r.method()==='POST'&&u.origin===origin&&['/frontend-api/product/state','/frontend-api/products/filters'].includes(u.pathname);
    if(!['GET','HEAD','OPTIONS'].includes(r.method())&&!stateRead)return route.abort('blockedbyclient');
    if(u.origin===origin&&/(?:^|\/)(?:admin|checkout|cart|orders?|kassa|varukorg|account|payment|log(?:in|out))(?:\/|$)/i.test(u.pathname))return route.abort('blockedbyclient');
    if(r.isNavigationRequest()&&!r.frame().parentFrame()&&
      (u.origin!==origin||!/^\/(?:sv(?:\/(?:categories|products|page|search)(?:\/.*)?)?\/?)?$/.test(u.pathname)))
      return route.abort('blockedbyclient');
    return route.fallback();
  });
  const seen=await setup(c,mode);
  // Overlays, cookies and login state stay in this temporary profile.
  for(const key of ['hub','vapes']){
    const p=await c.newPage();
    const res=await p.goto(base+paths[key],{waitUntil:'domcontentloaded',timeout:60000});
    if(!res?.ok())throw Error('Kunde inte öppna '+paths[key]);
    await ready(p,key);
    const ok=await p.evaluate(([v,candidate])=>{
      const loaded=performance.getEntriesByType('resource').filter(r=>r.name.includes('hazey-theme8.')&&r.name.includes(v));
      return document.documentElement.classList.contains('hz8-collection')===candidate&&loaded.length>=2;
    },[version,mode==='after']);
    if(!ok||seen.length<3)throw Error('Temat kunde inte verifieras. Använd jämförelsefilen i stället.');
    await p.evaluate(label=>{document.title=label+' · '+document.title},mode==='after'?'Lokal kandidat':'Före');
    await p.bringToFront();
    console.log('OK',paths[key],version);
  }
  if(!check){
    console.log('Två flikar öppna. Jämför och testa utan att handla. Stäng fönstret för att avsluta.');
    await new Promise(resolve=>{b.once('disconnected',resolve);c.on('close',resolve);for(const tab of c.pages())tab.on('close',()=>{if(!c.pages().length)resolve()})});
  }
 } finally {await b.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1;});
