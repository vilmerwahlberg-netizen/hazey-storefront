/* node --test tests/theme8-review-archive.cjs. Endast lokala svar. */
"use strict";
const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const dir = path.join(__dirname, "../theme8");
const mod = fs.readFileSync(path.join(dir, "js/85k-review-archive.js"), "utf8");
const data = id => JSON.parse(fs.readFileSync(path.join(dir, "assets/omdomen-5g", id + ".json"), "utf8"));
const url = "https://example.test/assets/";
function api(pathname, fetch) {
  const HZ8 = {};
  vm.runInNewContext(mod, { window: { HZ8 }, location: { pathname }, fetch, AbortController, setTimeout, clearTimeout });
  return HZ8.withReviewArchive;
}
const response = body => Promise.resolve({ok:true, json:async () => body});
for (const [id, count, sum] of [[278,43,212],[281,24,113],[284,7,34],[287,8,36]]) {
  test("5 g " + id + " – en fil, rätt antal och betyg, inga personfält", async () => {
    const file = data(id);
    const calls = [];
    const read = api(file.path + "/482", (u,opts) => { calls.push([u,opts.credentials]); return response(file); });
    const merged = await read(id,url,Promise.resolve([]));
    assert.deepEqual(calls,[[url+"omdomen-5g/"+id+".json","omit"]]);
    assert.equal(merged.length,count);
    assert.equal(merged.reduce((n,r)=>n+r.rating,0),sum);
    for(const r of file.reviews)assert.deepEqual(Object.keys(r).sort(),["date","rating","strain","text"]);
    assert.ok(merged.every(r=>r.anonymous&&r.archiveStrain&&r.review.trim()));
  });
}
const file = data(278);
const newer = {rating:2,review:"Lokalt test",created_at:"2027-01-03T00:00:00Z"};
test("Dublett vid import ersätts av Nyehandels egen post och svar",async ()=>{
  const r=file.reviews[0], migrated={rating:r.rating, created_at:r.date.replace("Z",".000000Z"),review:"  "+r.text+"\n", store_reply:"Testsvar"};
  const live=[newer,migrated];
  const merged=await api(file.path,()=>response(file))(278,url,Promise.resolve(live));
  assert.equal(merged.length,44);
  assert.equal(merged[0],newer);
  assert.equal(merged.filter(r=>r.store_reply).length,1);
  assert.ok(merged.includes(migrated));
  assert.equal(live.length,2);
});
test("Samma text vid olika tidpunkter räknas separat",async ()=>{
  const copy={...newer,review:file.reviews[0].text,rating:file.reviews[0].rating};
  assert.equal((await api(file.path,()=>response(file))(278,url,Promise.resolve([copy]))).length,44);
});
test("Hoppa över andra produkter, felaktiga filer och återanvända ID:n",async ()=>{
  const live=[newer];let calls=0;
  const read=api("/sv/products/annan-produkt",()=>{calls++;return response(file)});
  assert.equal(await read(261,url,Promise.resolve(live)),live);
  assert.equal(calls,0);
  assert.equal(await read(278,url,Promise.resolve(live)),live);
  assert.equal(await api(file.path,()=>response({...file,product:281}))(278,url,Promise.resolve(live)),live);
});
test("Trasigt arkiv döljer inte nya recensioner",async ()=>{
  const live=[newer];
  for(const f of [async()=>{throw Error("offline")},async()=>({ok:false}),()=>response({}),()=>response({...file,reviews:[null,{}, {rating:0}]})]){
    assert.equal(await api(file.path,f)(278,url,Promise.resolve(live)),live);
  }
});
test("Arkiv fungerar även när plattformens läsning returnerar null",async ()=>{
  assert.equal((await api(file.path,()=>response(file))(278,url,Promise.resolve(null))).length,43);
});
