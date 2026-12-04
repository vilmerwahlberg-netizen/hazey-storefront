// Nyhetsbrevets tillstånd lokalt (harness). Skickar endast example.com + falsk captcha-token,
// som servern avvisar (422) -- ingen anmälan skapas.
import { launch, ctxFor, openHome, sleep } from "../../home-bestsellers-row-2026-12/lib.mjs";
const out = {};
const b = await launch();
for (const w of [393, 1440]) {
  const ctx = await ctxFor(b, w, 900); const p = await openHome(ctx);
  await p.evaluate(() => document.querySelector(".hz8-nl").scrollIntoView({ block: "center" })); await sleep(600);
  const r = { title: await p.textContent(".hz8-nl__title"), btn: await p.textContent(".hz8-nl-form__submit"), terms: await p.textContent(".hz8-nl-form__terms"), note: await p.textContent(".hz8-nl-form__note").catch(() => null), has10: (await p.textContent(".hz8-home")).includes("10 %") };
  await p.click(".hz8-nl-form__submit"); r.emptyErr = await p.textContent(".hz8-nl-form__error:not([hidden])").catch(() => null);
  await p.fill(".hz8-nl-form__input", "newsletter-probe@example.com");
  await p.waitForSelector(".hz8-nl-form__captcha:not([hidden]) iframe", { timeout: 20000 }).then(() => r.captcha = true, () => r.captcha = false);
  await p.click(".hz8-nl-form__submit"); await sleep(300);
  r.noTokenErr = await p.textContent("[id$=-captcha-err]:not([hidden])").catch(() => null);
  // Falsk token -> servern ska avvisa med sitt eget fältfel
  await p.evaluate(() => { const g = window.grecaptcha; g.getResponse = () => "invalid-test-token"; });
  const resp = p.waitForResponse(x => x.url().includes("/frontend-api/newsletter-form"));
  await p.click(".hz8-nl-form__submit"); const rs = await resp; r.serverStatus = rs.status();
  await sleep(500); r.serverErr = await p.textContent("[id$=-captcha-err]:not([hidden])").catch(() => null);
  r.status = await p.textContent(".hz8-nl-form__status"); r.btnAfter = await p.textContent(".hz8-nl-form__submit");
  r.hscroll = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  r.errors = p.errors;
  await p.screenshot({ path: `${new URL(".", import.meta.url).pathname}nl-local-${w}.png`, clip: await p.evaluate(() => { const e = document.querySelector(".hz8-nl").getBoundingClientRect(); return { x: 0, y: Math.max(0, e.top - 20), width: innerWidth, height: e.height + 40 }; }) });
  out[w] = r; await ctx.close();
}
await b.close(); console.log(JSON.stringify(out, null, 1));
