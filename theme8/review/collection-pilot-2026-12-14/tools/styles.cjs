'use strict';
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),assert=require('node:assert/strict');
const root=process.cwd(), cssPath=path.join(root,'dist/theme8');
const {chromium,webkit}=require(require.resolve('playwright',{paths:[root]}));
const strip=require(path.join(root,'theme8/tools/strip-css-notes.cjs'));
const Scope=require(path.join(root,'theme8/tools/scope-sibling-cards.js'));
const bundleSource=fs.readFileSync(path.join(root,'build-theme8.js'),'utf8');
const skip=new Set(Array.from(bundleSource.slice(bundleSource.indexOf('const HOME_SKIP'),bundleSource.indexOf('function concatDir')).matchAll(/"([^"]+\.css)"/g),x=>x[1]));
assert.ok(skip.has('81b-collection.css'));
const fixture=String.raw`
/*! Keep */
/**
 @license Test
 */
@supports (color: red) {
 .a { --k: "/* abc */"; content: '\"'; } /* notes */
 /* keep inner notes */
 :where(.a)/**/.b { --name: /*k*/ "xyz"; }
 .b { background: url('assets/bg.webp'); }
}
/* remove
    two lines */
`;
assert.equal(strip(fixture),fixture.replace(/\/\* remove\n    two lines \*\//,'\n'));
assert.equal(strip('a{background:url(\n/* TEST */\n)}'),'a{background:url(\n/* TEST */\n)}');
assert.equal(strip('/* unfinished'),'/* unfinished');
assert.equal(strip('/* check */\r\nbody {}\r\n'),'\r\nbody {}\r\n');
function build(home){
 const dir=path.join(root,'theme8/css');
 return fs.readdirSync(dir).filter(f=>f.endsWith('.css')&&(!home||!skip.has(f))).sort().map(f=>{
  const s=fs.readFileSync(path.join(dir,f),'utf8');
  return Scope.FILES.includes(f)?Scope.scopeCss(s).css:s;
 }).join('\n');
}
(async()=>{
 for(const home of [false,true]){
   const src=build(home);
   const css=fs.readFileSync(path.join(cssPath,home?'hazey-theme8-home.css':'hazey-theme8.css'),'utf8');
   assert.ok(strip(src)===css,'Unexpected build output');
   assert.equal(css.split('\n').length,src.split('\n').length);
   console.log(home?'home':'common',Buffer.byteLength(src),Buffer.byteLength(css),'gzip',zlib.gzipSync(src).length,zlib.gzipSync(css).length);
   for(const engine of [chromium,webkit]){
     const b=await engine.launch();
     try{
       const p=await b.newPage();
       const {n,first}=await p.evaluate(([a,b])=>{
         function parse(text){
           const el=document.createElement('style');el.media='not all';el.textContent=text;document.head.appendChild(el);
           const arr=Array.from(el.sheet.cssRules,rule=>rule.cssText);el.remove();return arr;
         }
         const one=parse(a), two=parse(b); let first=null;
         for(let i=0;i<Math.max(one.length,two.length);i++)if(one[i]!==two[i]){first=[i,one[i]?.slice(0,200),two[i]?.slice(0,200)];break}
         return {n:one.length,first};
       },[src,css]);
       assert.ok(n>100);assert.equal(first,null,JSON.stringify(first));
       console.log(engine.name(),n,'rules, identical CSSOM');
     }finally{await b.close()}
   }
 }
})().catch(err=>{console.error(err);process.exitCode=1});
